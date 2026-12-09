import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getAllSheikhs, deleteSheikh } from '../../api/sheikhApi'
import { useAuth } from '../../store/authStore.jsx'
import { useToast } from '../../store/toastContext'
import { shortDate } from '../../lib/format'
import { riwayahLabel } from '../../constants/sheikh'
import {
    Avatar, Button, DataTable, EmptyState, Modal, Pill,
} from '../../components/ui'
import SheikhForm from './SheikhForm'

const SheikhsPage = () => {
    const [sheikhs, setSheikhs] = useState([])
    const [loading, setLoading] = useState(true)
    const [formOpen, setFormOpen] = useState(false)
    const [editing, setEditing] = useState(null)
    const [pendingDelete, setPendingDelete] = useState(null)

    const navigate = useNavigate()
    const { user } = useAuth()
    const toast = useToast()

    const fetchSheikhs = async () => {
        setLoading(true)
        try {
            const response = await getAllSheikhs()
            setSheikhs(response.data)
        } catch {
            toast('Could not load sheikhs')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => { fetchSheikhs() }, [])

    const handleDelete = async () => {
        const sheikh = pendingDelete
        setPendingDelete(null)
        try {
            await deleteSheikh(sheikh.id)
            toast(`${sheikh.fullName} removed`)
            fetchSheikhs()
        } catch (error) {
            toast(error.response?.data?.message || 'Could not delete sheikh')
        }
    }

    const columns = [
        { key: 'sheikh', label: 'Sheikh', width: '1.45fr' },
        { key: 'halqas', label: 'Halqas', width: '1fr' },
        { key: 'riwayah', label: 'Riwayah', width: '1fr' },
        { key: 'students', label: 'Students', width: '78px' },
        { key: 'standing', label: 'Standing', width: '96px' },
        { key: 'actions', label: '', width: '128px' },
    ]

    const totalHalqas = sheikhs.reduce((sum, s) => sum + (s.halqaCount || 0), 0)

    return (
        <div className="hh-enter">
            <div className="hh-toolbar">
                <span className="hh-count">
                    {sheikhs.length} sheikhs · {totalHalqas} circles covered
                </span>
                <Button onClick={() => { setEditing(null); setFormOpen(true) }}>
                    Add sheikh
                </Button>
            </div>

            <DataTable
                columns={columns}
                empty={!loading && sheikhs.length === 0 && (
                    <EmptyState>No sheikhs yet.</EmptyState>
                )}
            >
                {loading
                    ? <EmptyState>Loading…</EmptyState>
                    : sheikhs.map((sheikh) => {
                        const isYou = sheikh.userId === user?.id
                        const hasHalqas = (sheikh.halqaCount || 0) > 0

                        return (
                            <DataTable.Row
                                key={sheikh.id}
                                onClick={hasHalqas
                                    ? () => navigate(`/halqas?sheikh=${encodeURIComponent(sheikh.fullName)}`)
                                    : undefined}
                            >
                                <div className="hh-person">
                                    <Avatar name={sheikh.fullName} tone={isYou ? 'gold' : 'cream'} size={34} />
                                    <div className="hh-person-text">
                                        <div className="hh-person-name">{sheikh.fullName}</div>
                                        <div className="hh-person-meta">
                                            {sheikh.phone || 'no phone'}
                                            {sheikh.createdAt ? ` · since ${shortDate(sheikh.createdAt)}` : ''}
                                        </div>
                                    </div>
                                </div>

                                <div className="hh-cell">
                                    {hasHalqas
                                        ? sheikh.halqaNames?.join(', ')
                                            || `${sheikh.halqaCount} ${sheikh.halqaCount === 1 ? 'halqa' : 'halqas'}`
                                        : 'Unassigned'}
                                </div>

                                <div className="hh-cell">{riwayahLabel(sheikh.ijazah)}</div>
                                <div className="hh-cell-mono">{sheikh.studentCount ?? '—'}</div>

                                <div>
                                    <Pill tone={isYou ? 'gold' : sheikh.onLeave ? 'neutral' : 'green'}>
                                        {isYou ? 'You' : sheikh.onLeave ? 'On leave' : 'Active'}
                                    </Pill>
                                </div>

                                <div
                                    className="hh-cell-actions"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <Button
                                        variant="secondary"
                                        size="sm"
                                        onClick={() => { setEditing(sheikh); setFormOpen(true) }}
                                    >
                                        Edit
                                    </Button>
                                    <Button
                                        variant="danger"
                                        size="sm"
                                        onClick={() => setPendingDelete(sheikh)}
                                    >
                                        Delete
                                    </Button>
                                </div>
                            </DataTable.Row>
                        )
                    })}
            </DataTable>

            <SheikhForm
                open={formOpen}
                onClose={() => setFormOpen(false)}
                onSuccess={() => { setFormOpen(false); fetchSheikhs() }}
                sheikh={editing}
            />

            <Modal
                open={!!pendingDelete}
                onClose={() => setPendingDelete(null)}
                title="Remove sheikh"
                sub={pendingDelete?.fullName}
                width={420}
                footer={
                    <>
                        <span className="hh-count">Their circles become unassigned.</span>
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
                    Remove {pendingDelete?.fullName} from the teaching staff? This cannot be undone.
                </div>
            </Modal>
        </div>
    )
}

export default SheikhsPage
