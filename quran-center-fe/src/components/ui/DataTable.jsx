import { createContext, useContext } from 'react'

// Rows are CSS grids, not <table> — the design aligns a header strip and each
// row to one shared column template, which this context carries down.
const TemplateContext = createContext('1fr')

/** columns: [{ key, label, width }] — width is any grid track ('1.5fr', '74px'). */
const DataTable = ({ columns, children, empty }) => {
    const template = columns.map((c) => c.width || '1fr').join(' ')

    return (
        <div className="hh-card">
            <div className="hh-dt-head" style={{ gridTemplateColumns: template }}>
                {columns.map((c) => <div key={c.key}>{c.label}</div>)}
            </div>
            <TemplateContext.Provider value={template}>
                {children}
            </TemplateContext.Provider>
            {empty}
        </div>
    )
}

const Row = ({ onClick, children }) => {
    const template = useContext(TemplateContext)

    return (
        <div
            className={`hh-dt-row${onClick ? ' is-clickable' : ''}`}
            style={{ gridTemplateColumns: template }}
            onClick={onClick}
        >
            {children}
        </div>
    )
}

DataTable.Row = Row

export default DataTable
