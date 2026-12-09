import { useMemo } from 'react'

const TOTAL_JUZ = 30

/**
 * The 30-cell memorization map. Read-only by default; pass `onChange` to let a
 * cell be toggled, which is how a juz gets marked finished — tasmee sessions
 * don't advance it.
 *
 * value: array of memorized juz numbers, e.g. [1, 2, 30]
 */
const JuzMap = ({ value, onChange, legend = true, bordered = false }) => {
    const memorized = useMemo(() => new Set(value || []), [value])
    const editable = typeof onChange === 'function'

    const toggle = (juz) => {
        const next = new Set(memorized)
        if (next.has(juz)) next.delete(juz)
        else next.add(juz)
        onChange([...next].sort((a, b) => a - b))
    }

    return (
        <div>
            {legend && (
                <div className="hh-juz-legend">
                    <span><i className="hh-juz-key is-done" />Memorized</span>
                    <span><i className="hh-juz-key" />Not yet</span>
                </div>
            )}

            <div className="hh-juz-grid">
                {Array.from({ length: TOTAL_JUZ }, (_, i) => i + 1).map((juz) => {
                    const done = memorized.has(juz)
                    const className = [
                        'hh-juz-cell',
                        done ? 'is-done' : '',
                        bordered ? 'hh-juz-cell--bordered' : '',
                    ].filter(Boolean).join(' ')
                    const label = `Juz ${juz}${done ? ' · memorized' : ''}`

                    if (!editable) {
                        return <div key={juz} className={className} title={label}>{juz}</div>
                    }

                    return (
                        <button
                            key={juz}
                            type="button"
                            className={className}
                            title={label}
                            aria-label={label}
                            aria-pressed={done}
                            onClick={() => toggle(juz)}
                        >
                            {juz}
                        </button>
                    )
                })}
            </div>
        </div>
    )
}

export default JuzMap
