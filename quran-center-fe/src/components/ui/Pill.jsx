const Pill = ({ tone = 'neutral', className = '', children, ...rest }) => (
    <span className={['hh-pill', `hh-pill--${tone}`, className].filter(Boolean).join(' ')} {...rest}>
        {children}
    </span>
)

export default Pill
