import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getHalqaById } from '../../api/halqaApi'
import { getStudentsByHalqa } from '../../api/studentApi'
import { formatSchedule } from '../../constants/halqaSchedule'
import { focusLabel } from '../../constants/halqa'
import { usePageMeta } from '../../store/pageMetaContext'
import { useToast } from '../../store/toastContext'
import { gradeTone } from '../../lib/format'
import {
    Avatar, Button, DataTable, EmptyState, PageHero,
} from '../../components/ui'

const average = (rows, pick) => {
    const values = rows.map(pick).filter((v) => v != null)
    if (!values.length) return null
    return values.reduce((a, b) => a + b, 0) / values.length
}

const HalqaDetailPage = () => {
    const { id } = useParams()
    const navigate = useNavigate()
    const toast = useToast()

    const [halqa, setHalqa] = useState(null)
    const [students, setStudents] = useState([])
    const [loading, setLoading] = useState(true)

    usePageMeta({ crumb: 'Circle', title: halqa?.name })

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true)
            try {
                const [halqaRes, studentsRes] = await Promise.all([
                    getHalqaById(id),
                    getStudentsByHalqa(id),
                ])
                setHalqa(halqaRes.data)
                setStudents(studentsRes.data)
            } catch {
                toast('Could not load this halqa')
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [id])

    const schedule = halqa?.scheduleText || formatSchedule(halqa?.schedule) || 'Schedule to be set'
    const meta = [halqa?.sheikhName || 'Unassigned', schedule, focusLabel(halqa?.focus)]
        .filter((part) => part && part !== '—')
        .join(' · ')

    // Until B6 lands these are computed from the roster the page already has.
    const avgGrade = average(students, (s) => s.averageGrade)
    const avgRate = average(students, (s) => s.attendanceRate)

    const columns = [
        { key: 'student', label: 'Student', width: '1.6fr' },
        { key: 'juz', label: 'Juz', width: '64px' },
        { key: 'avg', label: 'Avg', width: '58px' },
        { key: 'rate', label: 'Attendance', width: '92px' },
        { key: 'action', label: '', width: '96px' },
    ]

    return (
        <div className="hh-enter">
            <PageHero
                back={{ label: 'Halqas', onClick: () => navigate('/halqas') }}
                title={halqa?.name || '—'}
                meta={meta}
                actions={
                    <Button variant="gold" onClick={() => navigate('/attendance')}>
                        Take attendance
                    </Button>
                }
                stats={[
                    {
                        label: 'Enrolled',
                        value: `${students.length} / ${halqa?.maxStudents ?? '∞'}`,
                    },
                    {
                        label: 'Avg grade',
                        value: avgGrade != null ? avgGrade.toFixed(1) : '—',
                    },
                    {
                        label: 'Avg attendance',
                        value: avgRate != null ? `${Math.round(avgRate)}%` : '—',
                    },
                ]}
            />

            <div className="hh-after-hero">
                <DataTable
                    columns={columns}
                    empty={!loading && students.length === 0 && (
                        <EmptyState>No students in this circle yet.</EmptyState>
                    )}
                >
                    {loading
                        ? <EmptyState>Loading…</EmptyState>
                        : students.map((student) => (
                            <DataTable.Row key={student.id}>
                                <div
                                    className="hh-person"
                                    style={{ cursor: 'pointer' }}
                                    onClick={() => navigate(`/students/${student.id}`)}
                                >
                                    <Avatar name={student.fullName} />
                                    <div className="hh-person-text">
                                        <div className="hh-person-name">{student.fullName}</div>
                                    </div>
                                </div>

                                <div className="hh-cell-mono">{student.juzMemorized?.length || 0}</div>

                                <div
                                    className="hh-cell-mono"
                                    style={{ color: gradeTone(student.averageGrade) }}
                                >
                                    {student.averageGrade != null
                                        ? student.averageGrade.toFixed(1)
                                        : '—'}
                                </div>

                                <div className="hh-cell-muted">
                                    {student.attendanceRate != null
                                        ? `${Math.round(student.attendanceRate)}%`
                                        : '—'}
                                </div>

                                <div>
                                    <Button
                                        variant="secondary"
                                        size="sm"
                                        onClick={() => navigate(`/students/${student.id}`)}
                                    >
                                        Tasmee
                                    </Button>
                                </div>
                            </DataTable.Row>
                        ))}
                </DataTable>
            </div>
        </div>
    )
}

export default HalqaDetailPage
