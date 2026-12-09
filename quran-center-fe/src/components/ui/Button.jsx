const Button = ({
    variant = 'primary',
    size = 'md',
    block = false,
    className = '',
    type = 'button',
    children,
    ...rest
}) => (
    <button
        type={type}
        className={[
            'hh-btn',
            `hh-btn--${variant}`,
            `hh-btn--${size}`,
            block ? 'hh-btn--block' : '',
            className,
        ].filter(Boolean).join(' ')}
        {...rest}
    >
        {children}
    </button>
)

export default Button
