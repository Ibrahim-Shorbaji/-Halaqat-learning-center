import useMyRecord from '../../lib/useMyRecord'
import { shortDate, weekdayOf } from '../../lib/format'
import { Card, EmptyState, Pill, StatTile } from '../../components/ui'
import '../dashboard/dashboardPage.css'
import './portal.css'

const TONE = {
    PRESENT: { pill: 'green', dot: 'var(--hh-green-700)', label: 'Present' },
    LATE: { pill: 'gold', dot: 'var(--hh-gold)', label: 'Late' },
    ABSENT: { pill: 'danger', dot: 'var(--hh-danger)', label: 'Absent' },
    EXCUSED: { pill: 'neutral', dot: 'var(--hh-text-4)', label: 'Excused' },
}

const MyAttendancePage = () => {
    const { loading, error, student, attendance } = useMyRecord()

    if (loading) return <EmptyState>Loading…</EmptyState>
    if (error) return <EmptyState>Your attendance couldn’t be loaded. Try again in a moment.</EmptyState>

    const countOf = (status) => attendance.filter((s) => s.status === status).length

    const stats = [
        {
            label: 'Attendance',
            value: student.attendanceRate != null ? `${Math.round(student.attendanceRate)}%` : '—',
            sub: 'present or late',
            tone: 'var(--hh-green-700)',
        },
        { label: 'Sessions', value: attendance.length, sub: 'recorded so far' },
        { label: 'Late', value: countOf('LATE'), sub: 'arrived after the start', tone: 'var(--hh-gold-text)' },
        { label: 'Absent', value: countOf('ABSENT'), sub: 'missed', tone: countOf('ABSENT') ? 'var(--hh-danger)' : 'var(--hh-text)' },
    ]

    return (
        <div className="hh-dash hh-enter">
            <div className="hh-dash-stats">
                {stats.map((stat) => <StatTile key={stat.label} {...stat} />)}
            </div>

            <Card style={{ maxWidth: 760 }}>
                <Card.Header title="Every session" />

                {attendance.length > 0 && (
                    <div className="hh-portal-tally">
                        {['PRESENT', 'LATE', 'ABSENT', 'EXCUSED']
                            .filter((status) => status !== 'EXCUSED' || countOf(status))
                            .map((status) => (
                                <span key={status}>
                                    <i className="hh-portal-dot" style={{ background: TONE[status].dot }} />
                                    {countOf(status)} {TONE[status].label.toLowerCase()}
                                </span>
                            ))}
                    </div>
                )}

                {attendance.length === 0
                    ? <EmptyState>No sessions recorded yet — your sheikh takes the roll at each circle.</EmptyState>
                    : attendance.map((session) => {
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
        </div>
    )
}

export default MyAttendancePage
