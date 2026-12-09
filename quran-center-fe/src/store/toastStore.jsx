import { useCallback, useEffect, useRef, useState } from 'react'
import { ToastContext } from './toastContext'

const DURATION = 2600

// Replaces the old message API — one bottom-centre pill at a time, as in the design.
export const ToastProvider = ({ children }) => {
    const [toast, setToast] = useState(null)
    const timer = useRef(null)

    const show = useCallback((text) => {
        clearTimeout(timer.current)
        setToast(text)
        timer.current = setTimeout(() => setToast(null), DURATION)
    }, [])

    useEffect(() => () => clearTimeout(timer.current), [])

    return (
        <ToastContext.Provider value={show}>
            {children}
            {toast && <div className="hh-toast">{toast}</div>}
        </ToastContext.Provider>
    )
}
