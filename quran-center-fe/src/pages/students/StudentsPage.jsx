import { useState, useEffect, useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { getAllStudents, deleteStudent } from '../../api/studentApi'
import { useAuth } from '../../store/authStore.jsx'
import { useToast } from '../../store/toastContext'
import { gradeTone } from '../../lib/format'
import {
    Avatar, Button, DataTable, EmptyState, Modal, Pill,
} from '../../components/ui'
import StudentForm from './StudentForm'

const FILTERS = ['All', 'Active', 'Inactive', 'Suspended']

const STATUS_TONE = { ACTIVE: 'green', INACTIVE: 'neutral', SUSPENDED: 'danger' }

const titleCase = (status) =>
    status ? status[0] + status.slice(1).toLowerCase() : '—'

const StudentsPage = () => {
    const [students, setStudents] = useState([])
    const [loading, setLoading] = useState(true)
    const [statusFilter, setStatusFilter] = useState('All')
    const [editing, setEditing] = useState(null)
    const [formOpen, setFormOpen] = useState(false)
    const [pendingDelete, setPendingDelete] = useState(null)

    const navigate = useNavigate()
    const [searchParams] = useSearchParams()
    const { user } = useAuth()
    const toast = useToast()

    const canManage = user?.role === 'ADMIN'
    const query = (searchParams.get('q') || '').trim().toLowerCase()

    const fetchStudents = async () => {
        setLoading(true)
        try {
            const response = await getAllStudents()
            setStudents(response.data)
        } catch {
            toast('Could not load students')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => { fetchStudents() }, [])

    // The topbar search writes ?q=, so filtering lives here rather than in the shell.
    const visible = useMemo(() => students.filter((s) => {
        const matchesStatus = statusFilter === 'All'
            || s.enrollmentStatus === statusFilter.toUpperCase()
        const matchesQuery = !query
            || s.fullName?.toLowerCase().includes(query)
            || s.halqaName?.toLowerCase().includes(query)
        return matchesStatus && matchesQuery
    }), [students, statusFilter, query])

    const handleDelete = async () => {
        const student = pendingDelete
        setPendingDelete(null)
        try {
            await deleteStudent(student.id)
            toast(`${student.fullName} removed`)
            fetchStudents()
        } catch (error) {
            toast(error.response?.data?.message || 'Could not delete student')
        }
    }

    const columns = [
        { key: 'student', label: 'Student', width: '1.5fr' },
        { key: 'halqa', label: 'Halqa', width: '1fr' },
        { key: 'juz', label: 'Juz', width: '64px' },
        { key: 'avg', label: 'Avg', width: '58px' },
        { key: 'rate', label: 'Attendance', width: '92px' },
        { key: 'status', label: 'Status', width: '96px' },
        ...(canManage ? [{ key: 'actions', label: '', width: '128px' }] : []),
    ]

    return (
        <div className="hh-enter">
            <div className="hh-toolbar">
                <div className="hh-toolbar-group">
                    {FILTERS.map((label) => (
                        <button
                            key={label}
                            type="button"
                            className={`hh-chip${statusFilter === label ? ' is-active' : ''}`}
                            onClick={() => setStatusFilter(label)}
                        >
                            {label}
                        </button>
                    ))}
                </div>

                <div className="hh-toolbar-group">
                    <span className="hh-count">
                        {visible.length} of {students.length} students
                    </span>
                    {canManage && (
                        <Button onClick={() => { setEditing(null); setFormOpen(true) }}>
                            Add student
                        </Button>
                    )}
                </div>
            </div>

            <DataTable
                columns={columns}
                empty={!loading && visible.length === 0 && (
                    <EmptyState>
                        {query
                            ? `No students match “${searchParams.get('q')}”.`
                            : students.length
                                ? `No ${statusFilter.toLowerCase()} students.`
                                : 'No students yet.'}
                    </EmptyState>
                )}
            >
                {loading
                    ? <EmptyState>Loading…</EmptyState>
                    : visible.map((student) => (
                        <DataTable.Row
                            key={student.id}
                            onClick={() => navigate(`/students/${student.id}`)}
                        >
                            <div className="hh-person">
                                <Avatar name={student.fullName} />
                                <div className="hh-person-text">
                                    <div className="hh-person-name">{student.fullName}</div>
                                    <div className="hh-person-meta">
                                        {student.age ? `${student.age} yrs` : 'age —'}
                                        {student.guardianName ? ` · guardian ${student.guardianName}` : ''}
                                    </div>
                                </div>
                            </div>

                            <div className="hh-cell">{student.halqaName || '—'}</div>

                            <div className="hh-cell-mono">{student.juzMemorized?.length || 0}</div>

                            <div
                                className="hh-cell-mono"
                                style={{ color: gradeTone(student.averageGrade) }}
                            >
                                {student.averageGrade != null
                                    ? student.averageGrade.toFixed(1)
                                    : '—'}
                            </div>

                            <div className="hh-cell-muted">
                                {student.attendanceRate != null
                                    ? `${Math.round(student.attendanceRate)}%`
                                    : '—'}
                            </div>

                            <div>
                                <Pill tone={STATUS_TONE[student.enrollmentStatus] || 'neutral'}>
                                    {titleCase(student.enrollmentStatus)}
                                </Pill>
                            </div>

                            {canManage && (
                                // Row click opens the profile, so these must not bubble.
                                <div
                                    className="hh-cell-actions"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <Button
                                        variant="secondary"
                                        size="sm"
                                        onClick={() => { setEditing(student); setFormOpen(true) }}
                                    >
                                        Edit
                                    </Button>
                                    <Button
                                        variant="danger"
                                        size="sm"
                                        onClick={() => setPendingDelete(student)}
                                    >
                                        Delete
                                    </Button>
                                </div>
                            )}
                        </DataTable.Row>
                    ))}
            </DataTable>

            <StudentForm
                open={formOpen}
                onClose={() => setFormOpen(false)}
                onSuccess={() => { setFormOpen(false); fetchStudents() }}
                student={editing}
            />

            <Modal
                open={!!pendingDelete}
                onClose={() => setPendingDelete(null)}
                title="Remove student"
                sub={pendingDelete?.fullName}
                width={420}
                footer={
                    <>
                        <span className="hh-count">This also removes their records.</span>
                        <div style={{ display: 'flex', gap: 9 }}>
                            <Button variant="secondary" onClick={() => setPendingDelete(null)}>
                                Cancel
                            </Button>
                            <Button variant="danger" onClick={handleDelete}>Remove</Button>
                        </div>
                    </>
                }
            >
                <div className="hh-cell">
                    Remove {pendingDelete?.fullName} from the centre? This cannot be undone.
                </div>
            </Modal>
        </div>
    )
}

export default StudentsPage
