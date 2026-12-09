// Small display helpers shared across the console.

/** "Yusuf Al-Amin" → "YA". Strips the "Sh." honorific so sheikhs read as "IS", not "SI". */
export const initials = (name) =>
    (name || '')
        .replace(/^Sh\.\s*/i, '')
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word[0].toUpperCase())
        .join('')

/** Usernames are all we get from the JWT today — "abu.yusuf" → "Abu Yusuf". */
export const humanizeUsername = (username) =>
    (username || '')
        .split(/[._-]+/)
        .filter(Boolean)
        .map((part) => part[0].toUpperCase() + part.slice(1))
        .join(' ')

const DAY_MONTH = { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' }

/** "Monday · 16 Safar 1448 · 10 Aug 2026" — the dashboard breadcrumb. */
export const fullDateLine = (date = new Date()) => {
    const gregorian = new Intl.DateTimeFormat('en-GB', DAY_MONTH).format(date)
    const [weekday, rest] = gregorian.split(/,\s*/)

    let hijri = null
    try {
        hijri = new Intl.DateTimeFormat('en-u-ca-islamic', {
            day: 'numeric', month: 'long', year: 'numeric',
        }).format(date).replace(/\s*AH$/, '')
    } catch {
        // Older engines without the islamic calendar — drop that segment.
    }

    return [weekday, hijri, rest].filter(Boolean).join(' · ')
}

/** Grades run 0–10; the design colours them in three bands. */
export const gradeTone = (grade) => {
    if (grade === null || grade === undefined || grade === '') return 'var(--hh-text-5)'
    if (grade >= 9) return 'var(--hh-green-700)'
    if (grade >= 8) return 'var(--hh-gold-text)'
    return 'var(--hh-danger)'
}

/** The four surah/ayah columns as one readable line. */
export const portionLabel = ({ fromSurah, fromAyah, toSurah, toAyah } = {}) => {
    if (!fromSurah && !toSurah) return '—'
    const from = [fromSurah, fromAyah].filter((p) => p != null && p !== '').join(' ')
    const to = [toSurah, toAyah].filter((p) => p != null && p !== '').join(' ')
    if (!to || to === from) return from
    return `${from} – ${to}`
}

/** "2026-08-24" or an ISO timestamp → "24 Aug". */
export const shortDate = (value) => {
    if (!value) return '—'
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return String(value)
    return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }).format(date)
}

export const weekdayOf = (value) => {
    if (!value) return ''
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return ''
    return new Intl.DateTimeFormat('en-GB', { weekday: 'short' }).format(date)
}
