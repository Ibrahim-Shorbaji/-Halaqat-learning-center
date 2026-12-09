import { createContext, useContext, useEffect } from 'react'

export const PageMetaContext = createContext(null)

/**
 * The topbar shows a breadcrumb and title derived from the route, but detail
 * screens only know theirs after they load (a student's name, a halqa's name).
 * They call usePageMeta() to override; the layout falls back to route defaults.
 *
 *   usePageMeta({ crumb: 'Student record', title: student?.fullName })
 */
export const usePageMeta = ({ crumb, title } = {}) => {
    const setMeta = useContext(PageMetaContext)?.setMeta

    useEffect(() => {
        if (!setMeta) return
        // Only override once the page actually has a title to show.
        if (title) setMeta({ crumb, title })
        return () => setMeta(null)
    }, [setMeta, crumb, title])
}

export const usePageMetaValue = () => useContext(PageMetaContext)?.meta ?? null
