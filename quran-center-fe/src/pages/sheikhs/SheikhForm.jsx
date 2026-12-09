import { useEffect } from 'react'
import { createSheikh, updateSheikh } from '../../api/sheikhApi'
import { useToast } from '../../store/toastContext'
import useForm from '../../lib/useForm'
import { Banner, Button, Field, Input, Modal } from '../../components/ui'

const blank = () => ({
    fullName: '', username: '', password: '', phone: '', email: '',
})

const SheikhForm = ({ open, onClose, onSuccess, sheikh }) => {
    const isEdit = !!sheikh
    const toast = useToast()

    const form = useForm({
        initialValues: blank(),
        validate: (v) => ({
            fullName: !v.fullName.trim() ? 'Full name is required.' : null,
            // Credentials are set once, at creation.
            username: !isEdit && !v.username.trim() ? 'A username is required — they sign in with it.' : null,
            password: !isEdit && v.password.trim().length < 6 ? 'Password must be at least 6 characters.' : null,
        }),
    })

    const { reset } = form

    useEffect(() => {
        if (!open) return
        reset(sheikh
            ? { ...blank(), fullName: sheikh.fullName || '', phone: sheikh.phone || '', email: sheikh.email || '' }
            : blank())
    }, [open, sheikh, reset])

    const onSubmit = form.handleSubmit(async (values) => {
        const payload = {
            fullName: values.fullName.trim(),
            phone: values.phone.trim() || null,
            email: values.email.trim() || null,
            ...(isEdit ? {} : {
                username: values.username.trim(),
                password: values.password,
            }),
        }

        if (isEdit) {
            await updateSheikh(sheikh.id, payload)
            toast(`${payload.fullName} updated`)
        } else {
            await createSheikh(payload)
            toast(`${payload.fullName} added to the teaching staff`)
        }
        onSuccess()
    })

    return (
        <Modal
            open={open}
            onClose={onClose}
            title={isEdit ? 'Edit sheikh' : 'Add sheikh'}
            sub={isEdit
                ? 'Credentials are set once, when the account is created.'
                : 'Creates a sheikh account with teaching permissions.'}
            width={520}
            footer={
                <>
                    <span className="hh-count">They sign in with the username and password.</span>
                    <div style={{ display: 'flex', gap: 9 }}>
                        <Button variant="secondary" onClick={onClose}>Cancel</Button>
                        <Button onClick={onSubmit} disabled={form.submitting}>
                            {form.submitting ? 'Saving…' : isEdit ? 'Save changes' : 'Add sheikh'}
                        </Button>
                    </div>
                </>
            }
        >
            <form onSubmit={onSubmit} noValidate className="hh-form-grid">
                <Field label="Full name" error={form.errors.fullName} span={2}>
                    <Input {...form.field('fullName')} placeholder="Ibrahim Shorbaji" />
                </Field>

                {!isEdit && (
                    <>
                        <Field label="Username" error={form.errors.username}>
                            <Input {...form.field('username')} autoComplete="off" placeholder="ibrahim" />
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

                <Field label="Email">
                    <Input {...form.field('email')} type="email" placeholder="sheikh@center.com" />
                </Field>

                {form.error && (
                    <div style={{ gridColumn: 'span 2' }}><Banner>{form.error}</Banner></div>
                )}
            </form>
        </Modal>
    )
}

export default SheikhForm
