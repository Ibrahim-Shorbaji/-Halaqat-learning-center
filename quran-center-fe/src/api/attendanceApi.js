import axiosInstance from './axiosInstance'

export const recordAttendance = (data) =>
    axiosInstance.post('/attendance', data)

export const getAttendanceByStudent = (studentId) =>
    axiosInstance.get(`/attendance/student/${studentId}`)

// The saved roll for one circle on one date — `saved` is false when none was taken.
export const getHalqaRoll = (halqaId, date) =>
    axiosInstance.get(`/attendance/halqa/${halqaId}`, { params: { date } })
