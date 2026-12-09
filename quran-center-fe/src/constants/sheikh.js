// The riwayah a sheikh holds ijazah in. Values are the backend Riwayah enum names.

export const RIWAYAH_OPTIONS = [
    { value: 'HAFS', label: "Hafs 'an 'Asim" },
    { value: 'WARSH', label: "Warsh 'an Nafi'" },
    { value: 'QALUN', label: "Qalun 'an Nafi'" },
    { value: 'AL_DURI', label: "Al-Duri 'an Abi 'Amr" },
]

export const riwayahLabel = (riwayah) =>
    RIWAYAH_OPTIONS.find(option => option.value === riwayah)?.label || '—'

export const STANDING_OPTIONS = [
    { value: 'ACTIVE', label: 'Active' },
    { value: 'ON_LEAVE', label: 'On leave', tone: 'gold' },
]
