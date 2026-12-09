import { useEffect, useState } from 'react'
import { createReport } from '../../api/tasmeeApi'
import { getAllSheikhs } from '../../api/sheikhApi'
import { useToast } from '../../store/toastContext'
import useForm from '../../lib/useForm'
import { Banner, Button, Field, Input, Modal, Select } from '../../components/ui'

const today = () => new Date().toISOString().slice(0, 10)

const blank = () => ({
    sheikhId: '',
    sessionDate: today(),
    fromSurah: '',
    fromAyah: '',
    toSurah: '',
    toAyah: '',
    grade: '',
    mistakes: '',
    sheikhNotes: '',
})

/**
 * The design types the portion as one free-text line; our model keeps the four
 * surah/ayah columns, so the fields are structured and the display string is
 * composed for reading (see `portionLabel`).
 */
const RecordTasmeeModal = ({ open, onClose, onSaved, student }) => {
    const [sheikhs, setSheikhs] = useState([])
    const toast = useToast()

    const form = useForm({
        initialValues: blank(),
        validate: (v) => ({
            sheikhId: !v.sheikhId ? 'Choose the sheikh who heard it.' : null,
            sessionDate: !v.sessionDate ? 'Pick the session date.' : null,
            fromSurah: !v.fromSurah.trim() ? 'Say where the recitation started.' : null,
            toSurah: !v.toSurah.trim() ? 'Say where it ended.' : null,
            grade: v.grade === '' || Number.isNaN(Number(v.grade))
                || Number(v.grade) < 0 || Number(v.grade) > 10
                ? 'Grade must be a number between 0 and 10.'
                : null,
        }),
    })

    const { reset } = form

    // The student carries their circle's sheikh, so this defaults without a lookup.
    useEffect(() => {
        if (!open) return
        let cancelled = false

        getAllSheikhs()
            .then((res) => {
                if (cancelled) return
                setSheikhs(res.data)
                reset({
                    ...blank(),
                    sheikhId: student?.sheikhId ? String(student.sheikhId) : '',
                })
            })
            .catch(() => toast('Could not load sheikhs'))

        return () => { cancelled = true }
    }, [open, student?.sheikhId])

    const onSubmit = form.handleSubmit(async (values) => {
        await createReport({
            studentId: Number(student.id),
            sheikhId: Number(values.sheikhId),
            sessionDate: values.sessionDate,
            fromSurah: values.fromSurah.trim(),
            fromAyah: values.fromAyah === '' ? null : Number(values.fromAyah),
            toSurah: values.toSurah.trim(),
            toAyah: values.toAyah === '' ? null : Number(values.toAyah),
            grade: Number(values.grade),
            mistakes: values.mistakes.trim() || null,
            sheikhNotes: values.sheikhNotes.trim() || null,
        })
        toast(`Tasmee saved for ${student.fullName} · ${values.grade} / 10`)
        onSaved?.()
        onClose()
    })

    return (
        <Modal
            open={open}
            onClose={onClose}
            title="Record tasmee"
            sub={student ? `${student.fullName}${student.halqaName ? ` · ${student.halqaName}` : ''}` : ''}
            width={520}
            footer={
                <>
                    <span className="hh-count">Grades run 0–10.</span>
                    <div style={{ display: 'flex', gap: 9 }}>
                        <Button variant="secondary" onClick={onClose}>Cancel</Button>
                        <Button onClick={onSubmit} disabled={form.submitting}>
                            {form.submitting ? 'Saving…' : 'Save session'}
                        </Button>
                    </div>
                </>
            }
        >
            <form onSubmit={onSubmit} noValidate style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px 16px' }}>
                <Field label="Sheikh" error={form.errors.sheikhId}>
                    <Select
                        {...form.field('sheikhId')}
                        placeholder="Select a sheikh"
                        options={sheikhs.map((s) => ({ value: String(s.id), label: s.fullName }))}
                    />
                </Field>

                <Field label="Session date" error={form.errors.sessionDate}>
                    <Input {...form.field('sessionDate')} type="date" />
                </Field>

                <Field label="From surah" error={form.errors.fromSurah}>
                    <Input {...form.field('fromSurah')} placeholder="Al-Kahf" />
                </Field>

                <Field label="From ayah">
                    <Input {...form.field('fromAyah')} mono inputMode="numeric" placeholder="1" />
                </Field>

                <Field label="To surah" error={form.errors.toSurah}>
                    <Input {...form.field('toSurah')} placeholder="Al-Kahf" />
                </Field>

                <Field label="To ayah">
                    <Input {...form.field('toAyah')} mono inputMode="numeric" placeholder="20" />
                </Field>

                <Field label="Grade" error={form.errors.grade}>
                    <Input {...form.field('grade')} mono inputMode="decimal" placeholder="9" />
                </Field>

                <Field label="Mistakes" hint="optional">
                    <Input {...form.field('mistakes')} placeholder="Two slips in tajweed" />
                </Field>

                <Field label="Notes" hint="optional" span={2}>
                    <Input {...form.field('sheikhNotes')} placeholder="Revise the last five ayat" />
                </Field>

                {form.error && (
                    <div style={{ gridColumn: 'span 2' }}><Banner>{form.error}</Banner></div>
                )}
            </form>
        </Modal>
    )
}

export default RecordTasmeeModal
