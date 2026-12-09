import { useEffect, useState } from 'react'
import { getHalqaRoll } from '../api/attendanceApi'
import { slotToday } from '../constants/halqaSchedule'

const today = () => new Date().toISOString().slice(0, 10)

// Ids of the circles meeting today whose roll is already saved. Only today's
// circles are asked about, so this is one request per circle in session.
const useSavedRolls = (halqas) => {
    const [saved, setSaved] = useState(() => new Set())

    useEffect(() => {
        const due = halqas.filter((h) => h.active !== false && slotToday(h.schedule))
        if (!due.length) return undefined

        let cancelled = false
        const date = today()
        Promise.allSettled(due.map((h) => getHalqaRoll(h.id, date)))
            .then((results) => {
                if (cancelled) return
                setSaved(new Set(results
                    .filter((r) => r.status === 'fulfilled' && r.value.data.saved)
                    .map((r) => r.value.data.halqaId)))
            })
        return () => { cancelled = true }
    }, [halqas])

    return saved
}

export default useSavedRolls
