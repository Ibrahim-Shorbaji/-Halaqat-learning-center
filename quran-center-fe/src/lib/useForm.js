import { useCallback, useState } from 'react'

/**
 * Minimal form state, replacing antd's <Form>. Covers what our four forms need:
 * controlled values, a synchronous validator, and server-side field errors.
 *
 *   const form = useForm({
 *     initialValues: { name: '' },
 *     validate: (v) => (!v.name.trim() ? { name: 'Name is required' } : {}),
 *   })
 *
 *   <form onSubmit={form.handleSubmit(async (values) => { ... })}>
 *
 * The submit handler may throw an axios error; `{ fields: {...} }` in the
 * response body is mapped onto the matching inputs, anything else onto
 * `form.error` for a banner.
 */
const useForm = ({ initialValues = {}, validate }) => {
    const [values, setValues] = useState(initialValues)
    const [errors, setErrors] = useState({})
    const [error, setError] = useState(null)
    const [submitting, setSubmitting] = useState(false)

    // Clearing the field's error as it is edited keeps stale messages off screen.
    const setValue = useCallback((name, value) => {
        setValues((prev) => ({ ...prev, [name]: value }))
        setErrors((prev) => (name in prev ? { ...prev, [name]: undefined } : prev))
        setError(null)
    }, [])

    const reset = useCallback((next = initialValues) => {
        setValues(next)
        setErrors({})
        setError(null)
    }, [initialValues])

    const handleSubmit = (onValid) => async (event) => {
        event?.preventDefault()

        const found = validate ? validate(values) || {} : {}
        const failed = Object.keys(found).filter((k) => found[k])
        if (failed.length) return setErrors(found)

        setErrors({})
        setError(null)
        setSubmitting(true)
        try {
            await onValid(values)
        } catch (err) {
            const data = err?.response?.data
            if (data?.fields) setErrors(data.fields)
            // A locally thrown Error has no response — keep its message rather
            // than replacing it with the generic fallback.
            else setError(data?.message || err?.message || 'Something went wrong. Please try again.')
        } finally {
            setSubmitting(false)
        }
    }

    // Spread onto an input: <Input {...form.field('name')} />
    const field = (name) => ({
        value: values[name] ?? '',
        onChange: (e) => setValue(name, e.target.value),
        invalid: !!errors[name],
    })

    return {
        values, errors, error, submitting,
        setValue, setValues, setErrors, setError, reset, handleSubmit, field,
    }
}

export default useForm
