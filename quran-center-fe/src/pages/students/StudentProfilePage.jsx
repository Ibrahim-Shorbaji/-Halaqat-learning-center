import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getStudentById } from '../../api/studentApi'
import { getReportsByStudent } from '../../api/tasmeeApi'
import { useAuth } from '../../store/authStore.jsx'
import { useToast } from '../../store/toastContext'
import { usePageMeta } from '../../store/pageMetaContext'
import { initials, shortDate } from '../../lib/format'
import { Button, EmptyState, PageHero } from '../../components/ui'
import RecordTasmeeModal from './RecordTasmeeModal'
import ProgressTab from './tabs/ProgressTab'
import HomeworkTab from './tabs/HomeworkTab'
import AttendanceTab from './tabs/AttendanceTab'

const TABS = ['Progress', 'Homework', 'Attendance', 'Guardian']

const titleCase = (status) =>
    status ? status[0] + status.slice(1).toLowerCase() : '—'

const StudentProfilePage = () => {
    const { id } = useParams()
    const navigate = useNavigate()
    const { user } = useAuth()
    const toast = useToast()

    const [student, setStudent] = useState(null)
    const [reports, setReports] = useState([])
    const [tab, setTab] = useState('Progress')
    const [tasmeeOpen, setTasmeeOpen] = useState(false)
    const [loading, setLoading] = useState(true)
    const [forbidden, setForbidden] = useState(false)

    const isAdmin = user?.role === 'ADMIN'
    const isStaff = isAdmin || user?.role === 'SHEIKH'

    usePageMeta({ crumb: 'Student record', title: student?.fullName })

    const loadStudent = useCallback(async () => {
        const res = await getStudentById(id)
        setStudent(res.data)
    }, [id])

    const loadReports = useCallback(async () => {
        const res = await getReportsByStudent(id)
        setReports(res.data)
    }, [id])

    useEffect(() => {
        const load = async () => {
            setLoading(true)
            try {
                await Promise.all([loadStudent(), loadReports()])
            } catch (error) {
                // 403: a sheikh opened a student outside their circles.
                setForbidden(error.response?.status === 403)
                if (error.response?.status !== 403) toast('Could not load this student')
            } finally {
                setLoading(false)
            }
        }
        load()
    }, [loadStudent, loadReports])

    if (loading) return <EmptyState>Loading…</EmptyState>
    if (forbidden) return <EmptyState>This student isn't in one of your circles.</EmptyState>
    if (!student) return <EmptyState>Student not found.</EmptyState>

    const meta = [
        student.age ? `${student.age} years` : null,
        student.halqaName,
        student.sheikhName,
        student.createdAt ? `enrolled ${shortDate(student.createdAt)}` : null,
    ].filter(Boolean).join(' · ')

    return (
        <div className="hh-enter">
            <PageHero
                back={{ label: 'Students', onClick: () => navigate('/students') }}
                avatar={<div className="hh-hero-avatar">{initials(student.fullName)}</div>}
                title={student.fullName}
                meta={meta}
                actions={isStaff && (
                    <Button variant="gold" onClick={() => setTasmeeOpen(true)}>
                        Record tasmee
                    </Button>
                )}
                stats={[
                    { label: 'Memorized', value: `${student.juzMemorized?.length || 0} juz` },
                    {
                        label: 'Attendance',
                        value: student.attendanceRate != null
                            ? `${Math.round(student.attendanceRate)}%`
                            : '—',
                    },
                    {
                        label: 'Avg grade',
                        value: student.averageGrade != null
                            ? student.averageGrade.toFixed(1)
                            : '—',
                    },
                    { label: 'Status', value: titleCase(student.enrollmentStatus) },
                ]}
            />

            <div className="hh-tabs">
                {TABS.map((label) => (
                    <button
                        key={label}
                        type="button"
                        className={`hh-tab${tab === label ? ' is-active' : ''}`}
                        onClick={() => setTab(label)}
                    >
                        {label}
                    </button>
                ))}
            </div>

            <div className="hh-tab-body">
                {tab === 'Progress' && (
                    <ProgressTab
                        studentId={id}
                        student={student}
                        reports={reports}
                        canEdit={isAdmin}
                        canDelete={isStaff}
                        onSaved={loadStudent}
                        onReportsChanged={loadReports}
                    />
                )}

                {tab === 'Homework' && (
                    <HomeworkTab studentId={id} student={student} canManage={isStaff} />
                )}

                {tab === 'Attendance' && <AttendanceTab studentId={id} />}

                {tab === 'Guardian' && (
                    <div className="hh-card hh-card--padded hh-detail-grid">
                        <div>
                            <div className="hh-label">Guardian</div>
                            <div className="hh-detail-value">{student.guardianName || '—'}</div>
                        </div>
                        <div>
                            <div className="hh-label">Guardian phone</div>
                            <div className="hh-detail-value hh-detail-value--mono">
                                {student.guardianPhone || '—'}
                            </div>
                        </div>
                        <div>
                            <div className="hh-label">Student phone</div>
                            <div className="hh-detail-value hh-detail-value--mono">
                                {student.phone || '—'}
                            </div>
                        </div>
                        <div>
                            <div className="hh-label">Username</div>
                            <div className="hh-detail-value">{student.username || '—'}</div>
                        </div>
                        <div>
                            <div className="hh-label">Address</div>
                            <div className="hh-detail-value">{student.address || '—'}</div>
                        </div>
                        <div>
                            <div className="hh-label">Date of birth</div>
                            <div className="hh-detail-value">{student.dateOfBirth || '—'}</div>
                        </div>
                    </div>
                )}
            </div>

            <RecordTasmeeModal
                open={tasmeeOpen}
                onClose={() => setTasmeeOpen(false)}
                // The hero's average grade comes from the student record, so reload both.
                onSaved={() => Promise.all([loadStudent(), loadReports()])}
                student={student}
            />
        </div>
    )
}

export default StudentProfilePage
