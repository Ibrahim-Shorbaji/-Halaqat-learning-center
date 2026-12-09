const StatTile = ({ label, value, sub, tone = 'var(--hh-text)' }) => (
    <div className="hh-stat">
        <div className="hh-label">{label}</div>
        <div className="hh-stat-value" style={{ color: tone }}>{value}</div>
        {sub && <div className="hh-stat-sub">{sub}</div>}
    </div>
)

export default StatTile
