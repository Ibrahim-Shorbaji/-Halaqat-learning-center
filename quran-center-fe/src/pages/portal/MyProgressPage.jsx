import useMyRecord from '../../lib/useMyRecord'
import { gradeTone, portionLabel, shortDate } from '../../lib/format'
import { Card, EmptyState, JuzMap, ProgressBar, StatTile } from '../../components/ui'
import '../dashboard/dashboardPage.css'
import './portal.css'

const MyProgressPage = () => {
    const { loading, error, student, reports } = useMyRecord()

    if (loading) return <EmptyState>Loading…</EmptyState>
    if (error) return <EmptyState>Your progress couldn’t be loaded. Try again in a moment.</EmptyState>

    const juz = student.juzMemorized || []
    const grades = reports.map((r) => r.grade).filter((g) => g != null)
    const best = grades.length ? Math.max(...grades) : null

    const stats = [
        { label: 'Juz memorized', value: `${juz.length} / 30`, sub: `${Math.round((juz.length / 30) * 100)}% of the Qur’an` },
        { label: 'Tasmee sessions', value: reports.length, sub: reports.length ? `last on ${shortDate(reports[0].sessionDate)}` : 'none yet' },
        {
            label: 'Average grade',
            value: student.averageGrade != null ? student.averageGrade.toFixed(1) : '—',
            sub: 'out of 10',
            tone: gradeTone(student.averageGrade),
        },
        { label: 'Best grade', value: best ?? '—', sub: 'out of 10', tone: gradeTone(best) },
    ]

    return (
        <div className="hh-dash hh-enter">
            <div className="hh-dash-stats">
                {stats.map((stat) => <StatTile key={stat.label} {...stat} />)}
            </div>

            <Card padded>
                <div style={{
                    display: 'flex',
                    alignItems: 'baseline',
                    justifyContent: 'space-between',
                    marginBottom: 10,
                }}>
                    <div className="hh-card-title">Juz map</div>
                    <div className="hh-cell-mono" style={{ color: 'var(--hh-text-3)' }}>
                        {juz.length} / 30
                    </div>
                </div>
                <div style={{ marginBottom: 16 }}>
                    <ProgressBar
                        height={6}
                        track="var(--hh-border)"
                        segments={[{ percent: (juz.length / 30) * 100, color: 'var(--hh-green-700)' }]}
                    />
                </div>
                <JuzMap value={juz} />
                <div className="hh-count" style={{ marginTop: 14 }}>
                    Highlighted juz are memorized. The centre updates this as you complete each one.
                </div>
            </Card>

            <Card>
                <Card.Header title="All tasmee" />
                {reports.length === 0
                    ? <EmptyState>No tasmee yet — your sheikh records each one you recite.</EmptyState>
                    : reports.map((report) => (
                        <div key={report.id} className="hh-list-row">
                            <div className="hh-cell-muted" style={{ width: 56, flex: 'none' }}>
                                {shortDate(report.sessionDate)}
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div className="hh-list-title">{portionLabel(report)}</div>
                                <div className="hh-list-sub">
                                    {[
                                        report.sheikhName,
                                        report.mistakes ? `Mistakes: ${report.mistakes}` : null,
                                        report.sheikhNotes,
                                    ].filter(Boolean).join(' · ')}
                                </div>
                            </div>
                            <div
                                className="hh-cell-mono"
                                style={{ color: gradeTone(report.grade), width: 34, textAlign: 'right' }}
                            >
                                {report.grade ?? '—'}
                            </div>
                        </div>
                    ))}
            </Card>
        </div>
    )
}

export default MyProgressPage
