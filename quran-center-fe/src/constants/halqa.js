// A halqa's teaching focus. Values are the backend HalqaFocus enum names.

export const FOCUS_OPTIONS = [
    { value: 'HIFZ', label: 'Hifz' },
    { value: 'TAJWEED', label: 'Tajweed' },
]

export const DEFAULT_FOCUS = 'HIFZ'

export const focusLabel = (focus) =>
    FOCUS_OPTIONS.find(option => option.value === focus)?.label || '—'
