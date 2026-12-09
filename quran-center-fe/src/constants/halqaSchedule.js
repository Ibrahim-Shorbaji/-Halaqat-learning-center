// The backend stores a halqa schedule as a list of { day, startTime, endTime }
// slots, where `day` is the WeekDay enum name and the times are "HH:mm" (24h).
// Every day carries its own times, e.g. Mon 12:00-15:00 and Sat 17:00-18:30.
// These helpers translate between that shape and what the form/table display.

export const DAY_OPTIONS = [
    { value: 'SATURDAY', label: 'Saturday', short: 'Sat' },
    { value: 'SUNDAY', label: 'Sunday', short: 'Sun' },
    { value: 'MONDAY', label: 'Monday', short: 'Mon' },
    { value: 'TUESDAY', label: 'Tuesday', short: 'Tue' },
    { value: 'WEDNESDAY', label: 'Wednesday', short: 'Wed' },
    { value: 'THURSDAY', label: 'Thursday', short: 'Thu' },
    { value: 'FRIDAY', label: 'Friday', short: 'Fri' },
]

const DAY_ORDER = DAY_OPTIONS.map(d => d.value)

export const sortDays = (days) =>
    [...(days || [])].sort((a, b) => DAY_ORDER.indexOf(a) - DAY_ORDER.indexOf(b))

export const dayShortLabel = (day) =>
    DAY_OPTIONS.find(d => d.value === day)?.short || day

// "17:30" -> "5:30 PM"
export const formatTime = (time) => {
    if (!time) return ''
    const [hourStr, minute] = time.split(':')
    const hour24 = Number(hourStr)
    const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12
    const period = hour24 < 12 ? 'AM' : 'PM'
    return `${hour12}:${minute} ${period}`
}

// 6:00 AM -> 10:00 PM in 30 minute steps, values in "HH:mm"
export const TIME_OPTIONS = (() => {
    const options = []
    for (let minutes = 6 * 60; minutes <= 22 * 60; minutes += 30) {
        const value = `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
        options.push({ value, label: formatTime(value) })
    }
    return options
})()

// [{ day: 'SATURDAY', startTime: '17:00', endTime: '18:30' }] -> "Sat 5:00 PM - 6:30 PM"
// The backend already sends this as `scheduleText`; this is the fallback for
// responses that only carry the raw slots.
export const formatSchedule = (slots) => {
    if (!slots?.length) return ''
    return slots
        .map(slot => `${dayShortLabel(slot.day)} ${formatTime(slot.startTime)} - ${formatTime(slot.endTime)}`)
        .join(', ')
}

// JS getDay() is Sunday-first; the backend enum is named by day.
const JS_DAY_TO_ENUM = [
    'SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY',
]

export const todayDay = () => JS_DAY_TO_ENUM[new Date().getDay()]

/** The slot a halqa meets in today, or undefined if it doesn't meet today. */
export const slotToday = (slots) =>
    (slots || []).find(slot => slot.day === todayDay())

const minutesOf = (time) => {
    const [h, m] = (time || '0:0').split(':').map(Number)
    return h * 60 + m
}

/**
 * The circle's next meeting from `now`: { slot, daysAway, inProgress }.
 * A meeting already running today counts (inProgress); one that has ended
 * today rolls on to the next slot, which can be the same day next week.
 */
export const nextMeeting = (slots, now = new Date()) => {
    if (!slots?.length) return null
    const nowMinutes = now.getHours() * 60 + now.getMinutes()

    for (let daysAway = 0; daysAway <= 7; daysAway += 1) {
        const day = JS_DAY_TO_ENUM[(now.getDay() + daysAway) % 7]
        const slot = slots.find((s) => s.day === day)
        if (!slot) continue
        if (daysAway === 0 && nowMinutes >= minutesOf(slot.endTime)) continue
        return {
            slot,
            daysAway,
            inProgress: daysAway === 0 && nowMinutes >= minutesOf(slot.startTime),
        }
    }
    return null
}
