/**
 * options: [{ value, label, tone }] — tone tints the active segment
 * ('green' by default, plus 'gold' and 'danger' for the attendance roll).
 */
const Segmented = ({ options, value, onChange, className = '' }) => (
    <div className={['hh-seg', className].filter(Boolean).join(' ')}>
        {options.map((opt) => (
            <button
                key={opt.value}
                type="button"
                data-tone={opt.tone}
                className={`hh-seg-opt${value === opt.value ? ' is-active' : ''}`}
                onClick={() => onChange(opt.value)}
            >
                {opt.label}
            </button>
        ))}
    </div>
)

export default Segmented
