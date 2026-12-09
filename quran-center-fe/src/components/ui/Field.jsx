/**
 * Uppercase micro-label above a control, with the error message beneath it.
 * `span` lets a field cross both columns of a two-column modal grid.
 */
export const Field = ({ label, hint, error, span = 1, children }) => (
    <div className="hh-field" style={{ gridColumn: `span ${span}` }}>
        {label && (
            <span className="hh-label">
                {label}
                {hint && (
                    <span style={{ textTransform: 'none', letterSpacing: 0, color: 'var(--hh-text-5)' }}>
                        {' '}{hint}
                    </span>
                )}
            </span>
        )}
        {children}
        {error && <span className="hh-field-error">{error}</span>}
    </div>
)

export const Input = ({ mono = false, invalid = false, className = '', ...rest }) => (
    <input
        className={[
            'hh-input',
            mono ? 'hh-input--mono' : '',
            invalid ? 'is-invalid' : '',
            className,
        ].filter(Boolean).join(' ')}
        {...rest}
    />
)

export const Select = ({ options = [], invalid = false, placeholder, className = '', ...rest }) => (
    <select
        className={['hh-select', invalid ? 'is-invalid' : '', className].filter(Boolean).join(' ')}
        {...rest}
    >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((o) => {
            const value = typeof o === 'object' ? o.value : o
            const label = typeof o === 'object' ? o.label : o
            return <option key={value} value={value}>{label}</option>
        })}
    </select>
)

export const Banner = ({ children }) => <div className="hh-banner">{children}</div>
