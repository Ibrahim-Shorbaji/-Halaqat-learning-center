import { useState, useEffect } from 'react'
import { getAttendanceByStudent } from '../../../api/attendanceApi'
import { useToast } from '../../../store/toastContext'
import { shortDate, weekdayOf } from '../../../lib/format'
import { Card, EmptyState, Pill } from '../../../components/ui'

const WINDOW = 12

const TONE = {
    PRESENT: { pill: 'green', dot: 'var(--hh-green-700)', label: 'Present' },
    LATE: { pill: 'gold', dot: 'var(--hh-gold)', label: 'Late' },
    ABSENT: { pill: 'danger', dot: 'var(--hh-danger)', label: 'Absent' },
    EXCUSED: { pill: 'neutral', dot: 'var(--hh-text-4)', label: 'Excused' },
}

const AttendanceTab = ({ studentId }) => {
    const [sessions, setSessions] = useState([])
    const [loading, setLoading] = useState(true)
    const toast = useToast()

    useEffect(() => {
        const load = async () => {
            setLoading(true)
            try {
                const res = await getAttendanceByStudent(studentId)
                // The endpoint returns newest first, so the window is just the head.
                setSessions(res.data.slice(0, WINDOW))
            } catch {
                toast('Could not load attendance')
            } finally {
                setLoading(false)
            }
        }
        load()
    }, [studentId])

    const countOf = (status) => sessions.filter((s) => s.status === status).length
    const presentish = countOf('PRESENT')
    const rate = sessions.length
        ? `${Math.round((presentish / sessions.length) * 100)}%`
        : '—'

    return (
        <Card style={{ maxWidth: 640 }}>
            <Card.Header
                title={`Attendance · last ${WINDOW} sessions`}
                action={
                    <span
                        className="hh-cell-mono"
                        style={{ fontSize: 16, color: 'var(--hh-green-700)' }}
                    >
                        {rate}
                    </span>
                }
            />

            {sessions.length > 0 && (
                <div style={{
                    display: 'flex',
                    gap: 18,
                    padding: '12px 18px',
                    borderBottom: '1px solid var(--hh-border-soft)',
                    background: 'var(--hh-hover)',
                }}>
                    {['PRESENT', 'LATE', 'ABSENT'].map((status) => (
                        <span
                            key={status}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 7,
                                font: '500 12px var(--hh-font-sans)',
                                color: 'var(--hh-text-2)',
                            }}
                        >
                            <i style={{
                                width: 9,
                                height: 9,
                                borderRadius: '50%',
                                background: TONE[status].dot,
                                display: 'block',
                            }} />
                            {countOf(status)} {TONE[status].label.toLowerCase()}
                        </span>
                    ))}
                </div>
            )}

            {loading && <EmptyState>Loading…</EmptyState>}

            {!loading && sessions.length === 0 && (
                <EmptyState>
                    No sessions recorded yet — take the roll to start this student’s record.
                </EmptyState>
            )}

            {!loading && sessions.map((session) => {
                const tone = TONE[session.status] || TONE.EXCUSED
                return (
                    <div key={session.id} className="hh-list-row">
                        <span className="hh-list-sub" style={{ width: 40, flex: 'none' }}>
                            {weekdayOf(session.sessionDate)}
                        </span>
                        <span className="hh-cell-muted" style={{ width: 70, flex: 'none' }}>
                            {shortDate(session.sessionDate)}
                        </span>
                        <span className="hh-list-sub" style={{ flex: 1, minWidth: 0 }}>
                            {session.notes || ''}
                        </span>
                        <Pill tone={tone.pill}>{tone.label}</Pill>
                    </div>
                )
            })}
        </Card>
    )
}

export default AttendanceTab
