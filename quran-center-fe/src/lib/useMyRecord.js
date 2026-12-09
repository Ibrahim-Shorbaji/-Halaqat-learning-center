import { useEffect, useState } from 'react'
import { getMyProfile } from '../api/authApi'
import { getStudentById } from '../api/studentApi'
import { getHalqaById } from '../api/halqaApi'
import { getReportsByStudent } from '../api/tasmeeApi'
import { getHomeworkByStudent } from '../api/homeworkApi'
import { getAttendanceByStudent } from '../api/attendanceApi'

const EMPTY = {
    loading: true,
    error: false,
    student: null,
    halqa: null,
    reports: [],
    homework: [],
    attendance: [],
}

// One failed list shouldn't blank the whole portal; it just shows as empty.
const settle = (request) => request.then((res) => res.data).catch(() => null)

/**
 * Everything the signed-in student may see about themselves. Each of these
 * endpoints is self-scoped on the server, so a student only ever gets their own.
 *
 * - student: the profile merged with the stats record (juz, average grade, attendance rate, sheikh)
 * - halqa: their circle, for its schedule — null when not enrolled in one
 * - reports / homework / attendance: newest first, as the API returns them
 */
const useMyRecord = () => {
    const [state, setState] = useState(EMPTY)

    useEffect(() => {
        let cancelled = false

        const load = async () => {
            try {
                const { data: profile } = await getMyProfile()
                const [stats, reports, homework, attendance, halqa] = await Promise.all([
                    settle(getStudentById(profile.id)),
                    settle(getReportsByStudent(profile.id)),
                    settle(getHomeworkByStudent(profile.id)),
                    settle(getAttendanceByStudent(profile.id)),
                    profile.halqaId ? settle(getHalqaById(profile.halqaId)) : null,
                ])
                if (cancelled) return

                setState({
                    loading: false,
                    error: false,
                    student: { ...profile, ...(stats || {}) },
                    halqa,
                    reports: reports || [],
                    homework: homework || [],
                    attendance: attendance || [],
                })
            } catch {
                if (!cancelled) setState({ ...EMPTY, loading: false, error: true })
            }
        }

        load()
        return () => { cancelled = true }
    }, [])

    return state
}

export default useMyRecord
