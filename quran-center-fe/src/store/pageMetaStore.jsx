import { useMemo, useState } from 'react'
import { PageMetaContext } from './pageMetaContext'

export const PageMetaProvider = ({ children }) => {
    const [meta, setMeta] = useState(null)
    const value = useMemo(() => ({ meta, setMeta }), [meta])

    return (
        <PageMetaContext.Provider value={value}>
            {children}
        </PageMetaContext.Provider>
    )
}
