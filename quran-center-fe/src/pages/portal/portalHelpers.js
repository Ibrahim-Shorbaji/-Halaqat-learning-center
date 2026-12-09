import { shortDate } from '../../lib/format'

// Local calendar date as "YYYY-MM-DD", to compare with the API's LocalDate strings.
const localToday = () => {
    const now = new Date()
    const pad = (n) => String(n).padStart(2, '0')
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

const byDueDate = (a, b) => (a.dueDate || '9999').localeCompare(b.dueDate || '9999')

/** Homework still to do, soonest due first. */
export const pendingHomework = (homework) =>
    homework.filter((item) => item.status === 'PENDING').sort(byDueDate)

/** Reviewed homework, most recently due first. */
export const reviewedHomework = (homework) =>
    homework.filter((item) => item.status === 'REVIEWED').sort((a, b) => byDueDate(b, a))

/** Pill tone and wording for a pending item's due date. */
export const dueTone = (dueDate) => {
    if (!dueDate) return { pill: 'neutral', label: 'No due date' }
    const today = localToday()
    if (dueDate < today) return { pill: 'danger', label: `Overdue · ${shortDate(dueDate)}` }
    if (dueDate === today) return { pill: 'gold', label: 'Due today' }
    return { pill: 'neutral', label: `Due ${shortDate(dueDate)}` }
}
