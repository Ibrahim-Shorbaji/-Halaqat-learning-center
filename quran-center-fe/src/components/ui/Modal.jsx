import { useEffect } from 'react'

const Modal = ({ open, onClose, title, sub, width = 560, footer, children }) => {
    // Escape closes, and the page behind must not scroll while we're open.
    useEffect(() => {
        if (!open) return

        const onKey = (e) => { if (e.key === 'Escape') onClose() }
        const previousOverflow = document.body.style.overflow

        document.addEventListener('keydown', onKey)
        document.body.style.overflow = 'hidden'

        return () => {
            document.removeEventListener('keydown', onKey)
            document.body.style.overflow = previousOverflow
        }
    }, [open, onClose])

    if (!open) return null

    return (
        <div className="hh-modal-overlay" onClick={onClose}>
            <div className="hh-modal" style={{ maxWidth: width }} onClick={(e) => e.stopPropagation()}>
                <div className="hh-modal-head">
                    <div className="hh-modal-title">{title}</div>
                    {sub && <div className="hh-modal-sub">{sub}</div>}
                </div>
                <div className="hh-modal-body">{children}</div>
                {footer && <div className="hh-modal-foot">{footer}</div>}
            </div>
        </div>
    )
}

export default Modal
