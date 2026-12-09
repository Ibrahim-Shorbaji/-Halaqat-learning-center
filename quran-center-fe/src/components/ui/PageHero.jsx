/**
 * The dark, full-bleed banner that opens a detail screen — halqa detail and
 * the student profile both use it.
 *
 * It cancels the layout's content padding with negative margins so it can run
 * edge to edge; when `.hh-content` stops padding, drop that from the CSS.
 */
const PageHero = ({ back, avatar, title, meta, actions, stats = [] }) => (
    <div className="hh-hero">
        <div className="hh-pattern" style={{ opacity: .1 }} />

        <div className="hh-hero-top">
            {back && (
                <>
                    <button type="button" className="hh-hero-back" onClick={back.onClick}>
                        ← {back.label}
                    </button>
                    <span className="hh-hero-divider" />
                </>
            )}

            {avatar}

            <div className="hh-hero-titles">
                <div className="hh-hero-title">{title}</div>
                {meta && <div className="hh-hero-meta">{meta}</div>}
            </div>

            {actions && <div className="hh-hero-actions">{actions}</div>}
        </div>

        {stats.length > 0 && (
            <div className="hh-hero-stats">
                {stats.map((stat) => (
                    <div key={stat.label}>
                        <div className="hh-hero-stat-label">{stat.label}</div>
                        <div className="hh-hero-stat-value">{stat.value}</div>
                    </div>
                ))}
            </div>
        )}
    </div>
)

export default PageHero
