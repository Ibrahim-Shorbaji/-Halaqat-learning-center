import { useState, useEffect, useCallback } from 'react'
import {
    getHomeworkByStudent, createHomework, markAsReviewed, deleteHomework,
} from '../../../api/homeworkApi'
import { useToast } from '../../../store/toastContext'
import useForm from '../../../lib/useForm'
import { portionLabel, shortDate } from '../../../lib/format'
import {
    Banner, Button, Card, EmptyState, Field, Input, Modal, Pill,
} from '../../../components/ui'

const today = () => new Date().toISOString().slice(0, 10)

const blank = () => ({
    fromSurah: '', fromAyah: '', toSurah: '', toAyah: '',
    dueDate: '', instructions: '',
})

const HomeworkTab = ({ studentId, student, canManage }) => {
    const [homework, setHomework] = useState([])
    const [loading, setLoading] = useState(true)
    const [formOpen, setFormOpen] = useState(false)
    const toast = useToast()

    const form = useForm({
        initialValues: blank(),
        validate: (v) => ({
            fromSurah: !v.fromSurah.trim() ? 'Say where the portion starts.' : null,
            toSurah: !v.toSurah.trim() ? 'Say where it ends.' : null,
            dueDate: !v.dueDate ? 'Pick a due date.' : null,
        }),
    })

    const fetchHomework = useCallback(async () => {
        setLoading(true)
        try {
            const res = await getHomeworkByStudent(studentId)
            setHomework(res.data)
        } catch {
            toast('Could not load homework')
        } finally {
            setLoading(false)
        }
    }, [studentId])

    useEffect(() => { fetchHomework() }, [fetchHomework])

    const onSubmit = form.handleSubmit(async (values) => {
        // The assigning sheikh is the one teaching the student's circle.
        if (!student?.sheikhId) {
            throw new Error('This student has no circle, so there is no sheikh to assign from.')
        }

        await createHomework({
            studentId: Number(studentId),
            sheikhId: student.sheikhId,
            fromSurah: values.fromSurah.trim(),
            fromAyah: values.fromAyah === '' ? null : Number(values.fromAyah),
            toSurah: values.toSurah.trim(),
            toAyah: values.toAyah === '' ? null : Number(values.toAyah),
            assignedDate: today(),
            dueDate: values.dueDate,
            instructions: values.instructions.trim() || null,
        })
        toast('Homework assigned')
        setFormOpen(false)
        form.reset(blank())
        fetchHomework()
    })

    const handleReview = async (id) => {
        try {
            await markAsReviewed(id)
            toast('Marked reviewed')
            fetchHomework()
        } catch (error) {
            toast(error.response?.data?.message || 'Could not update homework')
        }
    }

    const handleDelete = async (id) => {
        try {
            await deleteHomework(id)
            toast('Homework removed')
            fetchHomework()
        } catch (error) {
            toast(error.response?.data?.message || 'Could not remove homework')
        }
    }

    return (
        <>
            <Card style={{ maxWidth: 760 }}>
                <Card.Header
                    title="Homework"
                    action={canManage && (
                        <Button variant="secondary" size="sm" onClick={() => setFormOpen(true)}>
                            Assign homework
                        </Button>
                    )}
                />

                {loading && <EmptyState>Loading…</EmptyState>}

                {!loading && homework.length === 0 && (
                    <EmptyState>Nothing assigned yet.</EmptyState>
                )}

                {!loading && homework.map((item) => {
                    const reviewed = item.status === 'REVIEWED'
                    return (
                        <div key={item.id} className="hh-list-row">
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div className="hh-list-title">{portionLabel(item)}</div>
                                <div className="hh-list-sub">
                                    Due {shortDate(item.dueDate)}
                                    {item.instructions ? ` · ${item.instructions}` : ''}
                                </div>
                            </div>

                            <Pill tone={reviewed ? 'green' : 'gold'}>
                                {reviewed ? 'Reviewed' : 'Assigned'}
                            </Pill>

                            {canManage && (
                                <>
                                    {!reviewed && (
                                        <Button
                                            variant="soft"
                                            size="sm"
                                            onClick={() => handleReview(item.id)}
                                        >
                                            Mark reviewed
                                        </Button>
                                    )}
                                    <Button
                                        variant="danger"
                                        size="sm"
                                        onClick={() => handleDelete(item.id)}
                                    >
                                        Remove
                                    </Button>
                                </>
                            )}
                        </div>
                    )
                })}
            </Card>

            <Modal
                open={formOpen}
                onClose={() => setFormOpen(false)}
                title="Assign homework"
                sub={student?.fullName}
                width={520}
                footer={
                    <>
                        <span className="hh-count">The student sees this in their portal.</span>
                        <div style={{ display: 'flex', gap: 9 }}>
                            <Button variant="secondary" onClick={() => setFormOpen(false)}>
                                Cancel
                            </Button>
                            <Button onClick={onSubmit} disabled={form.submitting}>
                                {form.submitting ? 'Assigning…' : 'Assign'}
                            </Button>
                        </div>
                    </>
                }
            >
                <form
                    onSubmit={onSubmit}
                    noValidate
                    style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px 16px' }}
                >
                    <Field label="From surah" error={form.errors.fromSurah}>
                        <Input {...form.field('fromSurah')} placeholder="Al-Mulk" />
                    </Field>
                    <Field label="From ayah">
                        <Input {...form.field('fromAyah')} mono inputMode="numeric" placeholder="1" />
                    </Field>
                    <Field label="To surah" error={form.errors.toSurah}>
                        <Input {...form.field('toSurah')} placeholder="Al-Mulk" />
                    </Field>
                    <Field label="To ayah">
                        <Input {...form.field('toAyah')} mono inputMode="numeric" placeholder="15" />
                    </Field>
                    <Field label="Due date" error={form.errors.dueDate}>
                        <Input {...form.field('dueDate')} type="date" />
                    </Field>
                    <Field label="Instructions" hint="optional" span={2}>
                        <Input {...form.field('instructions')} placeholder="Memorize, ready for tasmee" />
                    </Field>

                    {form.error && (
                        <div style={{ gridColumn: 'span 2' }}><Banner>{form.error}</Banner></div>
                    )}
                </form>
            </Modal>
        </>
    )
}

export default HomeworkTab
