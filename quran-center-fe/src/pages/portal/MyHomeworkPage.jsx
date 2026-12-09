import useMyRecord from '../../lib/useMyRecord'
import { portionLabel, shortDate } from '../../lib/format'
import { Card, EmptyState, Pill } from '../../components/ui'
import { dueTone, pendingHomework, reviewedHomework } from './portalHelpers'
import '../dashboard/dashboardPage.css'

const HomeworkRow = ({ item, pill }) => (
    <div className="hh-list-row">
        <div style={{ flex: 1, minWidth: 0 }}>
            <div className="hh-list-title">{portionLabel(item)}</div>
            <div className="hh-list-sub">
                {[
                    item.instructions,
                    item.sheikhName ? `from ${item.sheikhName}` : null,
                    item.assignedDate ? `set ${shortDate(item.assignedDate)}` : null,
                ].filter(Boolean).join(' · ')}
            </div>
        </div>
        <Pill tone={pill.pill}>{pill.label}</Pill>
    </div>
)

const MyHomeworkPage = () => {
    const { loading, error, homework } = useMyRecord()

    if (loading) return <EmptyState>Loading…</EmptyState>
    if (error) return <EmptyState>Your homework couldn’t be loaded. Try again in a moment.</EmptyState>

    const todo = pendingHomework(homework)
    const done = reviewedHomework(homework)

    return (
        <div className="hh-dash hh-enter" style={{ maxWidth: 760 }}>
            <Card>
                <Card.Header title={`To do · ${todo.length}`} />
                {todo.length === 0
                    ? <EmptyState>Nothing due — well done.</EmptyState>
                    : todo.map((item) => (
                        <HomeworkRow key={item.id} item={item} pill={dueTone(item.dueDate)} />
                    ))}
            </Card>

            <Card>
                <Card.Header title={`Reviewed · ${done.length}`} />
                {done.length === 0
                    ? <EmptyState>Homework your sheikh has checked will appear here.</EmptyState>
                    : done.map((item) => (
                        <HomeworkRow key={item.id} item={item} pill={{ pill: 'green', label: 'Reviewed' }} />
                    ))}
            </Card>
        </div>
    )
}

export default MyHomeworkPage
