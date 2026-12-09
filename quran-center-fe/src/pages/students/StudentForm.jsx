import { useEffect, useState } from 'react'
import { createStudent, updateStudent } from '../../api/studentApi'
import { getAllHalqas } from '../../api/halqaApi'
import { useToast } from '../../store/toastContext'
import useForm from '../../lib/useForm'
import {
    Banner, Button, Field, Input, JuzPicker, Modal, Segmented, Select,
} from '../../components/ui'

const STATUS_OPTIONS = [
    { value: 'ACTIVE', label: 'Active' },
    { value: 'INACTIVE', label: 'Inactive' },
    { value: 'SUSPENDED', label: 'Suspended' },
]

const blank = () => ({
    fullName: '', username: '', password: '', phone: '',
    age: '', dateOfBirth: '', address: '',
    guardianName: '', guardianPhone: '',
    halqaId: '', enrollmentStatus: 'ACTIVE', juzMemorized: [],
})

const StudentForm = ({ open, onClose, onSuccess, student }) => {
    const [halqas, setHalqas] = useState([])
    const isEdit = !!student
    const toast = useToast()

    const form = useForm({
        initialValues: blank(),
        validate: (v) => {
            const age = parseInt(v.age, 10)
            return {
                fullName: !v.fullName.trim() ? 'Full name is required.' : null,
                // Credentials are set once, at creation.
                username: !isEdit && !v.username.trim()
                    ? 'A username is required — the student signs in with it.'
                    : null,
                password: !isEdit && v.password.trim().length < 6
                    ? 'Password must be at least 6 characters.'
                    : null,
                age: v.age && (Number.isNaN(age) || age < 4 || age > 80)
                    ? 'Age must be a number between 4 and 80.'
                    : null,
            }
        },
    })

    const { reset, values, setValue } = form

    useEffect(() => {
        getAllHalqas()
            .then((res) => setHalqas(res.data))
            .catch(() => toast('Could not load halqas'))
    }, [])

    useEffect(() => {
        if (!open) return
        reset(student
            ? {
                ...blank(),
                fullName: student.fullName || '',
                phone: student.phone || '',
                age: student.age != null ? String(student.age) : '',
                dateOfBirth: student.dateOfBirth || '',
                address: student.address || '',
                guardianName: student.guardianName || '',
                guardianPhone: student.guardianPhone || '',
                halqaId: student.halqaId ? String(student.halqaId) : '',
                enrollmentStatus: student.enrollmentStatus || 'ACTIVE',
                juzMemorized: student.juzMemorized || [],
            }
            : blank())
    }, [open, student, reset])

    const onSubmit = form.handleSubmit(async (v) => {
        const payload = {
            fullName: v.fullName.trim(),
            phone: v.phone.trim() || null,
            age: v.age === '' ? null : parseInt(v.age, 10),
            dateOfBirth: v.dateOfBirth || null,
            address: v.address.trim() || null,
            guardianName: v.guardianName.trim() || null,
            guardianPhone: v.guardianPhone.trim() || null,
            halqaId: v.halqaId ? Number(v.halqaId) : null,
            enrollmentStatus: v.enrollmentStatus,
            juzMemorized: v.juzMemorized,
            ...(isEdit ? {} : {
                username: v.username.trim(),
                password: v.password,
            }),
        }

        if (isEdit) {
            await updateStudent(student.id, payload)
            toast(`${payload.fullName} updated`)
        } else {
            await createStudent(payload)
            toast(`${payload.fullName} enrolled`)
        }
        onSuccess()
    })

    return (
        <Modal
            open={open}
            onClose={onClose}
            title={isEdit ? 'Edit student' : 'Add student'}
            sub={isEdit
                ? 'Credentials are set once, when the account is created.'
                : 'Creates the student account and enrols them in a circle.'}
            width={580}
            footer={
                <>
                    <span className="hh-count">
                        {isEdit
                            ? 'Username and password stay as they are.'
                            : 'They sign in with the username and password.'}
                    </span>
                    <div style={{ display: 'flex', gap: 9 }}>
                        <Button variant="secondary" onClick={onClose}>Cancel</Button>
                        <Button onClick={onSubmit} disabled={form.submitting}>
                            {form.submitting ? 'Saving…' : isEdit ? 'Save changes' : 'Enrol student'}
                        </Button>
                    </div>
                </>
            }
        >
            <form onSubmit={onSubmit} noValidate className="hh-form-grid">
                <Field label="Full name" error={form.errors.fullName} span={2}>
                    <Input {...form.field('fullName')} placeholder="Yusuf Kareem Al-Amin" />
                </Field>

                {!isEdit && (
                    <>
                        <Field label="Username" error={form.errors.username}>
                            <Input {...form.field('username')} autoComplete="off" placeholder="yusuf.alamin" />
                        </Field>

                        <Field label="Temporary password" error={form.errors.password}>
                            <Input
                                {...form.field('password')}
                                type="password"
                                autoComplete="new-password"
                                placeholder="at least 6 characters"
                            />
                        </Field>
                    </>
                )}

                <Field label="Phone">
                    <Input {...form.field('phone')} mono placeholder="+962 79 000 0000" />
                </Field>

                <Field label="Age" error={form.errors.age}>
                    <Input {...form.field('age')} mono inputMode="numeric" placeholder="14" />
                </Field>

                <Field label="Date of birth">
                    <Input {...form.field('dateOfBirth')} type="date" />
                </Field>

                <Field label="Halqa">
                    <Select
                        {...form.field('halqaId')}
                        placeholder="No circle yet"
                        options={halqas.map((h) => ({ value: String(h.id), label: h.name }))}
                    />
                </Field>

                <Field label="Guardian name">
                    <Input {...form.field('guardianName')} placeholder="Kareem Al-Amin" />
                </Field>

                <Field label="Guardian phone">
                    <Input {...form.field('guardianPhone')} mono placeholder="+962 79 000 0000" />
                </Field>

                <Field label="Address" span={2}>
                    <Input {...form.field('address')} placeholder="Sweifieh, Amman" />
                </Field>

                <Field label="Enrolment status">
                    <Segmented
                        options={STATUS_OPTIONS}
                        value={values.enrollmentStatus}
                        onChange={(status) => setValue('enrollmentStatus', status)}
                    />
                </Field>

                <div style={{ gridColumn: 'span 2' }}>
                    <Field label="Juz already memorized">
                        <JuzPicker
                            value={values.juzMemorized}
                            onChange={(juz) => setValue('juzMemorized', juz)}
                        />
                    </Field>
                </div>

                {form.error && (
                    <div style={{ gridColumn: 'span 2' }}><Banner>{form.error}</Banner></div>
                )}
            </form>
        </Modal>
    )
}

export default StudentForm
