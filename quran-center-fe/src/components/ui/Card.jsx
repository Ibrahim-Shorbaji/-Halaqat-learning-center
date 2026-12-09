const Card = ({ padded = false, className = '', children, ...rest }) => (
    <div
        className={['hh-card', padded ? 'hh-card--padded' : '', className].filter(Boolean).join(' ')}
        {...rest}
    >
        {children}
    </div>
)

// Title on the left, optional action on the right, separated by a hairline rule.
const CardHeader = ({ title, action }) => (
    <div className="hh-card-head">
        <div className="hh-card-title">{title}</div>
        {action}
    </div>
)

Card.Header = CardHeader

export default Card
