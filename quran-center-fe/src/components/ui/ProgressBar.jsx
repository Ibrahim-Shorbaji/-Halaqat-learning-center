/**
 * One bar, one or more segments. Pass a single percent + colour, or
 * `segments: [{ percent, color }]` for the stacked attendance bar.
 */
const ProgressBar = ({ percent, color = 'var(--hh-green-700)', segments, height = 6, track }) => {
    const parts = segments || [{ percent, color }]

    return (
        <div className="hh-bar" style={{ height, background: track }}>
            {parts.map((s, i) => (
                <div
                    key={i}
                    className="hh-bar-fill"
                    style={{ width: `${Math.min(100, Math.max(0, s.percent || 0))}%`, background: s.color }}
                />
            ))}
        </div>
    )
}

export default ProgressBar
