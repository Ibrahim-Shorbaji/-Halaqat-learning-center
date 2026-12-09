import { useNavigate } from 'react-router-dom'
import useMyRecord from '../../lib/useMyRecord'
import { gradeTone, portionLabel, shortDate } from '../../lib/format'
import { DAY_OPTIONS, formatTime, nextMeeting } from '../../constants/halqaSchedule'
import { focusLabel } from '../../constants/halqa'
import { Button, Card, EmptyState, Pill, StatTile } from '../../components/ui'
import { dueTone, pendingHomework } from './portalHelpers'
import '../dashboard/dashboardPage.css'
import './portal.css'

const dayLabel = (day) => DAY_OPTIONS.find((d) => d.value === day)?.label || day

const whenLabel = ({ slot, daysAway, inProgress }) => {
    const span = `${formatTime(slot.startTime)} – ${formatTime(slot.endTime)}`
    if (inProgress) return { when: 'In session now', time: `until ${formatTime(slot.endTime)}` }
    if (daysAway === 0) return { when: 'Today', time: span }
    if (daysAway === 1) return { when: 'Tomorrow', time: span }
    return { when: dayLabel(slot.day), time: span }
}

const NextCircle = ({ student, halqa }) => {
    if (!student.halqaId) {
        return <EmptyState>You’re not in a circle yet — the centre will place you in one.</EmptyState>
    }

    const next = nextMeeting(halqa?.schedule)
    const label = next && whenLabel(next)

    return (
        <div className="hh-portal-next">
            <div style={{ flex: 1, minWidth: 0 }}>
                <div className="hh-label">{label ? label.when : 'No meetings scheduled'}</div>
                {label && <div className="hh-portal-next-time">{label.time}</div>}
                <div className="hh-list-sub" style={{ marginTop: 6 }}>
                    {[
                        student.halqaName,
                        student.sheikhName,
                        halqa?.focus ? focusLabel(halqa.focus) : null,
                    ].filter(Boolean).join(' · ')}
                </div>
            </div>
            {next?.inProgress && <Pill tone="green">Now</Pill>}
            {next && !next.inProgress && next.daysAway === 0 && <Pill tone="gold">Today</Pill>}
            {halqa?.scheduleText && (
                <div className="hh-count hh-portal-next-week">Meets {halqa.scheduleText}</div>
            )}
        </div>
    )
}

const StudentPortalPage = () => {
    const navigate = useNavigate()
    const { loading, error, student, halqa, reports, homework } = useMyRecord()

    if (loading) return <EmptyState>Loading…</EmptyState>
    if (error) return <EmptyState>Your record couldn’t be loaded. Try again in a moment.</EmptyState>

    const due = pendingHomework(homework)
    const juz = student.juzMemorized?.length || 0

    const stats = [
        {
            label: 'Juz memorized',
            value: `${juz} / 30`,
            sub: juz ? `${Math.round((juz / 30) * 100)}% of the Qur’an` : 'your journey starts here',
        },
        {
            label: 'Average grade',
            value: student.averageGrade != null ? student.averageGrade.toFixed(1) : '—',
            sub: reports.length ? `over ${reports.length} tasmee` : 'no tasmee yet',
            tone: gradeTone(student.averageGrade),
        },
        {
            label: 'Attendance',
            value: student.attendanceRate != null ? `${Math.round(student.attendanceRate)}%` : '—',
            sub: 'present or late',
            tone: 'var(--hh-green-700)',
        },
        {
            label: 'Homework due',
            value: due.length,
            sub: due.length ? 'waiting for you' : 'all caught up',
            tone: due.length ? 'var(--hh-gold-text)' : 'var(--hh-green-700)',
        },
    ]

    return (
        <div className="hh-dash hh-enter">
            <div className="hh-dash-stats">
                {stats.map((stat) => <StatTile key={stat.label} {...stat} />)}
            </div>

            <div className="hh-dash-cols">
                <div className="hh-dash">
                    <Card>
                        <Card.Header title="My circle" />
                        <NextCircle student={student} halqa={halqa} />
                    </Card>

                    <Card>
                        <Card.Header
                            title="Homework due"
                            action={
                                <Button variant="secondary" size="sm" onClick={() => navigate('/my-homework')}>
                                    All homework
                                </Button>
                            }
                        />
                        {due.length === 0
                            ? <EmptyState>Nothing due — well done.</EmptyState>
                            : due.slice(0, 3).map((item) => {
                                const tone = dueTone(item.dueDate)
                                return (
                                    <div key={item.id} className="hh-list-row">
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <div className="hh-list-title">{portionLabel(item)}</div>
                                            {item.instructions && (
                                                <div className="hh-list-sub">{item.instructions}</div>
                                            )}
                                        </div>
                                        <Pill tone={tone.pill}>{tone.label}</Pill>
                                    </div>
                                )
                            })}
                    </Card>
                </div>

                <Card>
                    <Card.Header
                        title="Recent tasmee"
                        action={
                            <Button variant="secondary" size="sm" onClick={() => navigate('/my-progress')}>
                                My progress
                            </Button>
                        }
                    />
                    {reports.length === 0
                        ? <EmptyState>No tasmee yet — your sheikh records each one you recite.</EmptyState>
                        : reports.slice(0, 5).map((report) => (
                            <div key={report.id} className="hh-list-row">
                                <div className="hh-cell-muted" style={{ width: 56, flex: 'none' }}>
                                    {shortDate(report.sessionDate)}
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div className="hh-list-title">{portionLabel(report)}</div>
                                    {report.sheikhNotes && (
                                        <div className="hh-list-sub">{report.sheikhNotes}</div>
                                    )}
                                </div>
                                <div className="hh-cell-mono" style={{ color: gradeTone(report.grade) }}>
                                    {report.grade ?? '—'}
                                </div>
                            </div>
                        ))}
                </Card>
            </div>

            <div className="hh-ayah">
                <div className="hh-pattern" style={{ opacity: .1 }} />
                <div className="hh-ayah-text">وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا</div>
                <div className="hh-ayah-ref">Al-Muzzammil 73:4</div>
            </div>
        </div>
    )
}

export default StudentPortalPage
