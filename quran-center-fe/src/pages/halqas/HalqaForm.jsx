import { useEffect, useState } from 'react'
import { createHalqa, updateHalqa } from '../../api/halqaApi'
import { getAllSheikhs } from '../../api/sheikhApi'
import { useToast } from '../../store/toastContext'
import useForm from '../../lib/useForm'
import { DAY_OPTIONS, TIME_OPTIONS, sortDays } from '../../constants/halqaSchedule'
import { DEFAULT_FOCUS, FOCUS_OPTIONS } from '../../constants/halqa'
import {
    Banner, Button, Field, Input, Modal, Segmented, Select,
} from '../../components/ui'

const blank = () => ({
    name: '',
    sheikhId: '',
    focus: DEFAULT_FOCUS,
    maxStudents: '16',
    // One row per meeting day: { day, startTime, endTime }
    slots: [{ day: 'SATURDAY', startTime: '16:30', endTime: '18:00' }],
})

const HalqaForm = ({ open, onClose, onSuccess, halqa }) => {
    const [sheikhs, setSheikhs] = useState([])
    const isEdit = !!halqa
    const toast = useToast()

    const form = useForm({
        initialValues: blank(),
        validate: (v) => {
            const days = v.slots.map((s) => s.day)
            const duplicate = days.find((day, i) => days.indexOf(day) !== i)
            const capacity = parseInt(v.maxStudents, 10)
            const dupLabel = DAY_OPTIONS.find((d) => d.value === duplicate)?.label

            return {
                name: !v.name.trim() ? 'Give the halqa a name.' : null,
                sheikhId: !v.sheikhId ? 'Choose a sheikh.' : null,
                maxStudents: Number.isNaN(capacity) || capacity < 1 || capacity > 60
                    ? 'Capacity must be between 1 and 60.'
                    : null,
                slots: !v.slots.length
                    ? 'Add at least one meeting day.'
                    : duplicate
                        ? `${dupLabel} is listed twice — one row per day.`
                        : v.slots.some((s) => s.endTime <= s.startTime)
                            ? 'Each end time must be after its start time.'
                            : null,
            }
        },
    })

    const { reset, values, setValue } = form

    useEffect(() => {
        getAllSheikhs()
            .then((res) => setSheikhs(res.data))
            .catch(() => toast('Could not load sheikhs'))
    }, [])

    useEffect(() => {
        if (!open) return
        reset(halqa
            ? {
                name: halqa.name || '',
                sheikhId: halqa.sheikhId ? String(halqa.sheikhId) : '',
                focus: halqa.focus || DEFAULT_FOCUS,
                maxStudents: halqa.maxStudents != null ? String(halqa.maxStudents) : '',
                slots: (halqa.schedule || []).map((s) => ({ ...s })),
            }
            : blank())
    }, [open, halqa, reset])

    const setSlot = (index, key, value) => setValue(
        'slots',
        values.slots.map((slot, i) => (i === index ? { ...slot, [key]: value } : slot)),
    )

    const addSlot = () => {
        const used = values.slots.map((s) => s.day)
        const next = DAY_OPTIONS.find((d) => !used.includes(d.value))
        if (!next) return
        setValue('slots', [
            ...values.slots,
            { day: next.value, startTime: '16:30', endTime: '18:00' },
        ])
    }

    const removeSlot = (index) =>
        setValue('slots', values.slots.filter((_, i) => i !== index))

    const onSubmit = form.handleSubmit(async (v) => {
        const payload = {
            name: v.name.trim(),
            sheikhId: Number(v.sheikhId),
            focus: v.focus,
            maxStudents: parseInt(v.maxStudents, 10),
            schedule: sortDays(v.slots.map((s) => s.day))
                .map((day) => v.slots.find((s) => s.day === day)),
        }

        if (isEdit) {
            await updateHalqa(halqa.id, payload)
            toast(`${payload.name} updated`)
        } else {
            await createHalqa(payload)
            toast(`${payload.name} created · assign students next`)
        }
        onSuccess()
    })

    return (
        <Modal
            open={open}
            onClose={onClose}
            title={isEdit ? 'Edit halqa' : 'Add halqa'}
            sub={isEdit
                ? 'Saved rolls and enrolled students are kept.'
                : 'Creates a circle you can then assign students to.'}
            width={560}
            footer={
                <>
                    <span className="hh-count">One row per day the circle meets.</span>
                    <div style={{ display: 'flex', gap: 9 }}>
                        <Button variant="secondary" onClick={onClose}>Cancel</Button>
                        <Button onClick={onSubmit} disabled={form.submitting}>
                            {form.submitting ? 'Saving…' : isEdit ? 'Save changes' : 'Create halqa'}
                        </Button>
                    </div>
                </>
            }
        >
            <form onSubmit={onSubmit} noValidate className="hh-form-grid">
                <Field label="Halqa name" error={form.errors.name} span={2}>
                    <Input {...form.field('name')} placeholder="An-Nur" />
                </Field>

                <Field label="Sheikh" error={form.errors.sheikhId}>
                    <Select
                        {...form.field('sheikhId')}
                        placeholder="Select a sheikh"
                        // On-leave sheikhs can't take a circle, but one already
                        // running this circle stays listed so editing doesn't drop him.
                        options={sheikhs
                            .filter((s) => !s.onLeave || s.id === halqa?.sheikhId)
                            .map((s) => ({
                                value: String(s.id),
                                label: s.onLeave ? `${s.fullName} (on leave)` : s.fullName,
                            }))}
                    />
                </Field>

                <Field label="Capacity" error={form.errors.maxStudents}>
                    <Input {...form.field('maxStudents')} mono inputMode="numeric" placeholder="16" />
                </Field>

                <Field label="Focus">
                    <Segmented
                        options={FOCUS_OPTIONS}
                        value={values.focus}
                        onChange={(focus) => setValue('focus', focus)}
                    />
                </Field>

                <div style={{ gridColumn: 'span 2' }}>
                    <Field label="Meeting days" error={form.errors.slots}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                            {values.slots.map((slot, index) => (
                                <div key={index} className="hh-slot-row">
                                    <Select
                                        value={slot.day}
                                        onChange={(e) => setSlot(index, 'day', e.target.value)}
                                        options={DAY_OPTIONS.map(({ value, label }) => ({ value, label }))}
                                    />
                                    <Select
                                        value={slot.startTime}
                                        onChange={(e) => setSlot(index, 'startTime', e.target.value)}
                                        options={TIME_OPTIONS}
                                        invalid={slot.endTime <= slot.startTime}
                                    />
                                    <span className="hh-slot-dash">–</span>
                                    <Select
                                        value={slot.endTime}
                                        onChange={(e) => setSlot(index, 'endTime', e.target.value)}
                                        options={TIME_OPTIONS}
                                        invalid={slot.endTime <= slot.startTime}
                                    />
                                    <button
                                        type="button"
                                        className="hh-slot-remove"
                                        onClick={() => removeSlot(index)}
                                        aria-label="Remove this day"
                                    >
                                        ✕
                                    </button>
                                </div>
                            ))}

                            {values.slots.length < DAY_OPTIONS.length && (
                                <button type="button" className="hh-slot-add" onClick={addSlot}>
                                    {values.slots.length ? 'Add another day' : 'Add a day'}
                                </button>
                            )}
                        </div>
                    </Field>
                </div>

                {form.error && (
                    <div style={{ gridColumn: 'span 2' }}><Banner>{form.error}</Banner></div>
                )}
            </form>
        </Modal>
    )
}

export default HalqaForm
