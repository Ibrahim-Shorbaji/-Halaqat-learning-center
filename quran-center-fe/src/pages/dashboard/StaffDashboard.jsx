import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getAdminDashboard, getSheikhDashboard } from '../../api/dashboardApi'
import { getAllHalqas } from '../../api/halqaApi'
import { useAuth } from '../../store/authStore.jsx'
import { useToast } from '../../store/toastContext'
import { formatTime, slotToday } from '../../constants/halqaSchedule'
import { focusLabel } from '../../constants/halqa'
import useSavedRolls from '../../lib/useSavedRolls'
import { Button, Card, EmptyState, Pill, StatTile } from '../../components/ui'
import './dashboardPage.css'


const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`
const StaffDashboard = () => {
    const { user } = useAuth()
    const navigate = useNavigate()
    const toast = useToast()

    const [summary, setSummary] = useState(null)
    const [halqas, setHalqas] = useState([])
    const [loading, setLoading] = useState(true)
    const savedRolls = useSavedRolls(halqas)

    const isAdmin = user?.role === 'ADMIN'

    useEffect(() => {
        const load = async () => {
            setLoading(true)
            try {
                const [summaryRes, halqaRes] = await Promise.all([
                    isAdmin ? getAdminDashboard() : getSheikhDashboard(),
                    getAllHalqas(),
                ])
                setSummary(summaryRes.data)
                setHalqas(halqaRes.data)
            } catch {
                toast('Could not load the dashboard')
            } finally {
                setLoading(false)
            }
        }
        load()
    }, [isAdmin])

    // Derived here rather than from the dashboard payload: the halqa list already
    // carries the structured slots, so this knows the actual start time today.
    const todaysCircles = halqas
        .filter((h) => h.active !== false && slotToday(h.schedule))
        .map((h) => ({ ...h, slot: slotToday(h.schedule) }))
        .sort((a, b) => a.slot.startTime.localeCompare(b.slot.startTime))

    const rate = summary?.attendanceRateThisMonth

    const stats = isAdmin
        ? [
            { label: 'Students', value: summary?.totalStudents ?? '—', sub: `${plural(summary?.totalHalqas ?? 0, 'circle')} in the centre` },
            { label: 'Sheikhs', value: summary?.totalSheikhs ?? '—', sub: 'teaching staff' },
            { label: 'Circles today', value: todaysCircles.length, sub: `of ${halqas.length} total` },
            { label: 'Attendance', value: rate != null ? `${rate}%` : '—', sub: 'this month', tone: 'var(--hh-green-700)' },
        ]
        : [
            { label: 'My students', value: summary?.totalStudents ?? '—', sub: `${plural(summary?.totalHalqas ?? 0, 'circle')} I teach` },
            { label: 'Circles today', value: todaysCircles.length, sub: 'on my schedule' },
            { label: 'Homework to review', value: summary?.pendingHomeworkCount ?? '—', sub: summary?.pendingHomeworkCount ? 'waiting on you' : 'queue clear', tone: summary?.pendingHomeworkCount ? 'var(--hh-danger)' : 'var(--hh-green-700)' },
            { label: 'Attendance', value: rate != null ? `${rate}%` : '—', sub: 'this month', tone: 'var(--hh-green-700)' },
        ]

    if (loading) return <EmptyState>Loading…</EmptyState>

    return (
        <div className="hh-dash hh-enter">
            <div className="hh-dash-stats">
                {stats.map((stat) => (
                    <StatTile key={stat.label} {...stat} />
                ))}
            </div>

            <div className="hh-dash-cols">
                <Card>
                    <Card.Header
                        title="Today’s circles"
                        action={
                            <Button variant="secondary" size="sm" onClick={() => navigate('/halqas')}>
                                All halqas
                            </Button>
                        }
                    />

                    {todaysCircles.length === 0
                        ? <EmptyState>No circles meet today.</EmptyState>
                        : todaysCircles.map((halqa) => (
                            <div key={halqa.id} className="hh-circle-row">
                                <div className="hh-circle-time">
                                    {formatTime(halqa.slot.startTime)}
                                </div>
                                <div className="hh-circle-main">
                                    <div className="hh-list-title">{halqa.name}</div>
                                    <div className="hh-list-sub">
                                        {plural(halqa.currentStudents ?? 0, 'student')}
                                        {halqa.focus ? ` · ${focusLabel(halqa.focus)}` : ''}
                                        {halqa.sheikhName ? ` · ${halqa.sheikhName}` : ''}
                                    </div>
                                </div>
                                {savedRolls.has(halqa.id)
                                    ? <Pill tone="green">Roll saved</Pill>
                                    : <Pill tone="gold">Due today</Pill>}
                                <Button size="sm" onClick={() => navigate('/attendance')}>
                                    Take attendance
                                </Button>
                            </div>
                        ))}
                </Card>

                <Card>
                    <Card.Header title="Needs your review" />
                    <EmptyState>
                        Homework to review shows up on each student’s profile,
                        under the Homework tab.
                    </EmptyState>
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

export default StaffDashboard
