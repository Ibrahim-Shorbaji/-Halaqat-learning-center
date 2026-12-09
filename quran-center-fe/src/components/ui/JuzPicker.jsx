import JuzMap from './JuzMap'

const PRESETS = [
    { label: 'First 5', upTo: 5 },
    { label: 'First 10', upTo: 10 },
    { label: 'First 15', upTo: 15 },
    { label: 'All 30', upTo: 30 },
    { label: 'Clear', upTo: 0 },
]

const range = (upTo) => Array.from({ length: upTo }, (_, i) => i + 1)

/**
 * The juz grid as a form control — count, quick presets, and a toggleable map.
 * Shaped for AntD's <Form.Item>, which injects `value` and `onChange`.
 */
const JuzPicker = ({ value, onChange }) => {
    const picked = value || []

    return (
        <div className="hh-juz-picker">
            <div className="hh-juz-picker-head">
                <span className="hh-juz-count">
                    {picked.length ? `${picked.length} of 30 selected` : 'None selected yet'}
                </span>
                <span className="hh-juz-presets">
                    {PRESETS.map((preset) => (
                        <button
                            key={preset.label}
                            type="button"
                            className="hh-chip"
                            onClick={() => onChange(range(preset.upTo))}
                        >
                            {preset.label}
                        </button>
                    ))}
                </span>
            </div>

            <JuzMap value={picked} onChange={onChange} legend={false} bordered />
        </div>
    )
}

export default JuzPicker
