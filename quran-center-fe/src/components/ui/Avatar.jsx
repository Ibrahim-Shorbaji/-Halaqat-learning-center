import { initials as toInitials } from '../../lib/format'

const Avatar = ({ name, size = 30, tone = 'cream', onClick }) => (
    <div
        className={`hh-avatar${tone === 'gold' ? ' hh-avatar--gold' : ''}`}
        onClick={onClick}
        style={{
            width: size,
            height: size,
            fontSize: Math.round(size * 0.38),
            cursor: onClick ? 'pointer' : undefined,
        }}
    >
        {toInitials(name)}
    </div>
)

export default Avatar
