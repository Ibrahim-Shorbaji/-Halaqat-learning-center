import { useState, useEffect, useMemo } from 'react'
import { getAllHalqas } from '../../api/halqaApi'
import { getStudentsByHalqa } from '../../api/studentApi'
import { recordAttendance, getHalqaRoll } from '../../api/attendanceApi'
import { useToast } from '../../store/toastContext'
import { usePageMeta } from '../../store/pageMetaContext'
import { slotToday, formatTime } from '../../constants/halqaSchedule'
import {
    Avatar, Button, EmptyState, Pill, ProgressBar, Segmented, Select,
} from '../../components/ui'
import './attendancePage.css'

// The design offers three; EXCUSED still exists on the API for back-office fixes.
const STATUSES = [
    { value: 'PRESENT', label: 'Present' },
    { value: 'LATE', label: 'Late', tone: 'gold' },
    { value: 'ABSENT', label: 'Absent', tone: 'danger' },
]

const today = () => new Date().toISOString().slice(0, 10)

const AttendancePage = () => {
    const [halqas, setHalqas] = useState([])
    const [halqaId, setHalqaId] = useState('')
    const [sessionDate, setSessionDate] = useState(today())
    const [students, setStudents] = useState([])
    const [marks, setMarks] = useState({})
    const [loading, setLoading] = useState(false)
    const [saving, setSaving] = useState(false)
    const [savedKey, setSavedKey] = useState(null)

    const toast = useToast()

    const halqa = halqas.find((h) => String(h.id) === String(halqaId))
    usePageMeta({ crumb: `Attendance · ${sessionDate}`, title: halqa?.name })

    useEffect(() => {
        getAllHalqas()
            .then((res) => {
                setHalqas(res.data)
                if (res.data.length) setHalqaId(String(res.data[0].id))
            })
            .catch(() => toast('Could not load halqas'))
    }, [])

    // Roster plus whatever was already recorded for this circle on this date, so
    // reopening a saved roll shows it rather than a blank sheet.
    useEffect(() => {
        if (!halqaId) return

        const load = async () => {
            setLoading(true)
            setMarks({})
            try {
                const roster = await getStudentsByHalqa(halqaId)
                setStudents(roster.data)
            } catch {
                toast('Could not load the roster')
                setLoading(false)
                return
            }

            try {
                const { data: roll } = await getHalqaRoll(halqaId, sessionDate)
                setMarks(Object.fromEntries(
                    (roll.entries || []).map((entry) => [entry.studentId, entry.status]),
                ))
                setSavedKey(roll.saved ? `${halqaId}:${sessionDate}` : null)
            } catch {
                // An unreadable roll shouldn't stop the roster being marked.
                setSavedKey(null)
            } finally {
                setLoading(false)
            }
        }
        load()
    }, [halqaId, sessionDate])

    const counts = useMemo(() => {
        const tally = { PRESENT: 0, LATE: 0, ABSENT: 0, NONE: 0 }
        students.forEach((s) => { tally[marks[s.id] || 'NONE'] += 1 })
        return tally
    }, [students, marks])

    const total = students.length || 1
    const marked = counts.PRESENT + counts.LATE + counts.ABSENT
    const pct = (n) => (n / total) * 100
    const isSaved = savedKey === `${halqaId}:${sessionDate}`

    const handleSave = async () => {
        if (!marked) return toast('Mark at least one student first')
        if (!halqa?.sheikhId) return toast('This circle has no sheikh assigned')

        setSaving(true)
        try {
            await recordAttendance({
                sheikhId: halqa.sheikhId,
                sessionDate,
                attendances: students
                    .filter((s) => marks[s.id])
                    .map((s) => ({ studentId: s.id, status: marks[s.id], notes: null })),
            })
            setSavedKey(`${halqaId}:${sessionDate}`)
            toast(`${halqa.name} roll ${isSaved ? 'updated' : 'saved'} · ${marked} of ${students.length} marked`)
        } catch (error) {
            toast(error.response?.data?.message || 'Could not save the roll')
        } finally {
            setSaving(false)
        }
    }

    const meetsToday = slotToday(halqa?.schedule)

    return (
        <div className="hh-enter">
            <div className="hh-att-bar">
                <div className="hh-toolbar-group">
                    <Select
                        value={halqaId}
                        onChange={(e) => setHalqaId(e.target.value)}
                        options={halqas.map((h) => ({ value: String(h.id), label: h.name }))}
                        style={{ width: 220 }}
                    />
                    <input
                        type="date"
                        className="hh-att-date"
                        value={sessionDate}
                        onChange={(e) => setSessionDate(e.target.value)}
                    />
                    {meetsToday && sessionDate === today() && (
                        <Pill tone="gold">Today {formatTime(meetsToday.startTime)}</Pill>
                    )}
                </div>

                <div className="hh-toolbar-group">
                    <Button
                        variant="secondary"
                        onClick={() => setMarks(
                            Object.fromEntries(students.map((s) => [s.id, 'PRESENT'])),
                        )}
                        disabled={!students.length}
                    >
                        Mark all present
                    </Button>
                    <Button
                        variant={isSaved ? 'soft' : 'primary'}
                        onClick={handleSave}
                        disabled={!marked || saving}
                    >
                        {saving ? 'Saving…' : isSaved ? 'Roll saved' : 'Save roll'}
                    </Button>
                </div>
            </div>

            <div className="hh-att-summary">
                <div style={{ flex: 1 }}>
                    <ProgressBar
                        height={8}
                        track="var(--hh-border)"
                        segments={[
                            { percent: pct(counts.PRESENT), color: 'var(--hh-green-700)' },
                            { percent: pct(counts.LATE), color: 'var(--hh-gold)' },
                            { percent: pct(counts.ABSENT), color: 'var(--hh-danger)' },
                        ]}
                    />
                </div>
                <div className="hh-att-counts">
                    <span style={{ color: 'var(--hh-green-700)' }}>{counts.PRESENT} present</span>
                    <span style={{ color: 'var(--hh-gold)' }}>{counts.LATE} late</span>
                    <span style={{ color: 'var(--hh-danger)' }}>{counts.ABSENT} absent</span>
                    <span style={{ color: 'var(--hh-text-4)' }}>{counts.NONE} unmarked</span>
                </div>
            </div>

            <div className="hh-att-list">
                {loading && <EmptyState>Loading roster…</EmptyState>}

                {!loading && students.length === 0 && (
                    <EmptyState>No students in this circle yet.</EmptyState>
                )}

                {!loading && students.map((student) => (
                    <div key={student.id} className="hh-att-row">
                        <Avatar name={student.fullName} size={34} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <div className="hh-person-name">{student.fullName}</div>
                            <div className="hh-person-meta">
                                Juz {student.juzMemorized?.length || 0}
                                {student.averageGrade != null
                                    ? ` · avg ${student.averageGrade.toFixed(1)}`
                                    : ''}
                            </div>
                        </div>
                        <div className="hh-att-rate">
                            {student.attendanceRate != null
                                ? `${Math.round(student.attendanceRate)}% term`
                                : '—'}
                        </div>
                        <div className="hh-att-seg">
                            <Segmented
                                options={STATUSES}
                                value={marks[student.id]}
                                onChange={(status) => setMarks(
                                    (prev) => ({ ...prev, [student.id]: status }),
                                )}
                            />
                        </div>
                    </div>
                ))}
            </div>

            <div className="hh-att-foot">
                <span className="hh-count">
                    {marked === 0
                        ? 'Nothing marked yet — tap a status for each student.'
                        : `${marked} of ${students.length} marked.`}
                </span>
                <div style={{ display: 'flex', gap: 9 }}>
                    <Button
                        variant="danger"
                        onClick={() => setMarks({})}
                        disabled={!marked}
                    >
                        Clear roll
                    </Button>
                    <Button
                        variant={isSaved ? 'soft' : 'primary'}
                        onClick={handleSave}
                        disabled={!marked || saving}
                    >
                        {saving ? 'Saving…' : isSaved ? 'Roll saved' : 'Save roll'}
                    </Button>
                </div>
            </div>
        </div>
    )
}

export default AttendancePage
