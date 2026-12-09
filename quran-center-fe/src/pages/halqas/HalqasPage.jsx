import { useState, useEffect, useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { getAllHalqas, deleteHalqa } from '../../api/halqaApi'
import { useAuth } from '../../store/authStore.jsx'
import { useToast } from '../../store/toastContext'
import { formatSchedule, formatTime, slotToday } from '../../constants/halqaSchedule'
import { focusLabel } from '../../constants/halqa'
import useSavedRolls from '../../lib/useSavedRolls'
import {
    Button, EmptyState, Modal, Pill, ProgressBar,
} from '../../components/ui'
import HalqaForm from './HalqaForm'
import './halqasPage.css'

const HalqasPage = () => {
    const [halqas, setHalqas] = useState([])
    const [loading, setLoading] = useState(true)
    const [formOpen, setFormOpen] = useState(false)
    const [editing, setEditing] = useState(null)
    const [pendingDelete, setPendingDelete] = useState(null)

    const navigate = useNavigate()
    const [searchParams, setSearchParams] = useSearchParams()
    const { user } = useAuth()
    const toast = useToast()

    const savedRolls = useSavedRolls(halqas)

    const canManage = user?.role === 'ADMIN'
    const sheikhFilter = searchParams.get('sheikh')

    const fetchHalqas = async () => {
        setLoading(true)
        try {
            const response = await getAllHalqas()
            setHalqas(response.data)
        } catch {
            toast('Could not load halqas')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => { fetchHalqas() }, [])

    // The sheikhs page links here with ?sheikh=<name> to narrow the grid.
    const visible = useMemo(
        () => (sheikhFilter
            ? halqas.filter((h) => h.sheikhName === sheikhFilter)
            : halqas),
        [halqas, sheikhFilter],
    )

    const handleDelete = async () => {
        const halqa = pendingDelete
        setPendingDelete(null)
        try {
            await deleteHalqa(halqa.id)
            toast(`${halqa.name} deleted`)
            fetchHalqas()
        } catch (error) {
            toast(error.response?.data?.message || 'Could not delete halqa')
        }
    }

    return (
        <div className="hh-enter">
            <div className="hh-toolbar">
                <div className="hh-toolbar-group">
                    {sheikhFilter && (
                        <button
                            type="button"
                            className="hh-chip is-active"
                            onClick={() => setSearchParams({})}
                        >
                            {sheikhFilter} · clear filter ✕
                        </button>
                    )}
                </div>

                <div className="hh-toolbar-group">
                    <span className="hh-count">
                        {visible.length} {visible.length === 1 ? 'circle' : 'circles'}
                    </span>
                    {canManage && (
                        <Button onClick={() => { setEditing(null); setFormOpen(true) }}>
                            Add halqa
                        </Button>
                    )}
                </div>
            </div>

            {loading && <EmptyState>Loading…</EmptyState>}

            {!loading && visible.length === 0 && (
                <EmptyState>
                    {sheikhFilter
                        ? `${sheikhFilter} has no circles assigned.`
                        : 'No halqas yet.'}
                </EmptyState>
            )}

            <div className="hh-halqa-grid">
                {visible.map((halqa) => {
                    const today = slotToday(halqa.schedule)
                    const enrolled = halqa.currentStudents ?? 0
                    const capacity = halqa.maxStudents
                    const full = capacity && enrolled >= capacity

                    return (
                        <div key={halqa.id} className="hh-halqa-card">
                            <div className="hh-halqa-head">
                                <div>
                                    <div className="hh-halqa-name">{halqa.name}</div>
                                    <div className="hh-halqa-sheikh">
                                        {halqa.sheikhName || 'Unassigned'}
                                        {halqa.focus ? ` · ${focusLabel(halqa.focus)}` : ''}
                                    </div>
                                </div>
                                {today && savedRolls.has(halqa.id) ? (
                                    <Pill tone="green">Roll saved</Pill>
                                ) : (
                                    <Pill tone={today ? 'gold' : 'neutral'}>
                                        {today ? `Today ${formatTime(today.startTime)}` : 'Scheduled'}
                                    </Pill>
                                )}
                            </div>

                            <div className="hh-halqa-schedule">
                                {halqa.scheduleText
                                    || formatSchedule(halqa.schedule)
                                    || 'Schedule to be set'}
                            </div>

                            <div>
                                <div className="hh-halqa-meter">
                                    <span>Enrolment</span>
                                    <span>{enrolled} / {capacity ?? '∞'}</span>
                                </div>
                                <ProgressBar
                                    percent={capacity ? (enrolled / capacity) * 100 : 0}
                                    color={full ? 'var(--hh-gold)' : 'var(--hh-green-700)'}
                                />
                            </div>

                            <div className="hh-halqa-actions">
                                <Button
                                    variant="secondary"
                                    onClick={() => navigate(`/halqas/${halqa.id}`)}
                                >
                                    View circle
                                </Button>
                                {canManage && (
                                    <>
                                        <Button
                                            variant="secondary"
                                            size="sm"
                                            onClick={() => { setEditing(halqa); setFormOpen(true) }}
                                        >
                                            Edit
                                        </Button>
                                        <Button
                                            variant="danger"
                                            size="sm"
                                            onClick={() => setPendingDelete(halqa)}
                                        >
                                            Delete
                                        </Button>
                                    </>
                                )}
                            </div>
                        </div>
                    )
                })}
            </div>

            <HalqaForm
                open={formOpen}
                onClose={() => setFormOpen(false)}
                onSuccess={() => { setFormOpen(false); fetchHalqas() }}
                halqa={editing}
            />

            <Modal
                open={!!pendingDelete}
                onClose={() => setPendingDelete(null)}
                title="Delete halqa"
                sub={pendingDelete?.name}
                width={420}
                footer={
                    <>
                        <span className="hh-count">Assigned students lose their circle.</span>
                        <div style={{ display: 'flex', gap: 9 }}>
                            <Button variant="secondary" onClick={() => setPendingDelete(null)}>
                                Cancel
                            </Button>
                            <Button variant="danger" onClick={handleDelete}>Delete</Button>
                        </div>
                    </>
                }
            >
                <div className="hh-cell">
                    Delete {pendingDelete?.name}? This cannot be undone.
                </div>
            </Modal>
        </div>
    )
}

export default HalqasPage
