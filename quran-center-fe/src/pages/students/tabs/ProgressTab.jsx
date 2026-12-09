import { useEffect, useState } from 'react'
import { Button, Card, EmptyState, JuzMap } from '../../../components/ui'
import { updateStudent } from '../../../api/studentApi'
import { deleteReport } from '../../../api/tasmeeApi'
import { useToast } from '../../../store/toastContext'
import { gradeTone, portionLabel, shortDate } from '../../../lib/format'

const sameSet = (a, b) => a.length === b.length && a.every((juz, i) => juz === b[i])

/**
 * Memorization map plus the recent tasmee list. Only admins may edit the map —
 * PUT /students/{id} is @PreAuthorize("hasRole('ADMIN')").
 */
const ProgressTab = ({ studentId, student, reports, canEdit, canDelete, onSaved, onReportsChanged }) => {
    const saved = student?.juzMemorized || []
    const [draft, setDraft] = useState(saved)
    const [saving, setSaving] = useState(false)
    const toast = useToast()

    useEffect(() => { setDraft(student?.juzMemorized || []) }, [student])

    const dirty = !sameSet(draft, saved)

    const handleSave = async () => {
        setSaving(true)
        try {
            // Every field on UpdateStudentRequest is null-guarded, so sending
            // only juzMemorized leaves the rest of the record untouched.
            await updateStudent(studentId, { juzMemorized: draft })
            toast(`Progress saved · ${draft.length} of 30 juz`)
            onSaved?.()
        } catch (error) {
            toast(error.response?.data?.message || 'Could not save progress')
        } finally {
            setSaving(false)
        }
    }

    const handleDeleteReport = async (id) => {
        try {
            await deleteReport(id)
            toast('Session removed')
            onReportsChanged?.()
        } catch (error) {
            toast(error.response?.data?.message || 'Could not remove the session')
        }
    }

    return (
        <div style={{ display: 'grid', gap: 20, maxWidth: 760 }}>
            <Card padded>
                <div style={{
                    display: 'flex',
                    alignItems: 'baseline',
                    justifyContent: 'space-between',
                    marginBottom: 14,
                }}>
                    <div className="hh-card-title">Juz map</div>
                    <div className="hh-cell-mono" style={{ color: 'var(--hh-text-3)' }}>
                        {draft.length} / 30
                    </div>
                </div>

                <JuzMap value={draft} onChange={canEdit ? setDraft : undefined} />

                {canEdit && (
                    <div style={{ display: 'flex', gap: 9, marginTop: 18 }}>
                        <Button onClick={handleSave} disabled={!dirty || saving}>
                            {saving ? 'Saving…' : 'Save progress'}
                        </Button>
                        <Button
                            variant="secondary"
                            onClick={() => setDraft(saved)}
                            disabled={!dirty || saving}
                        >
                            Reset
                        </Button>
                    </div>
                )}

                <div className="hh-count" style={{ marginTop: 14 }}>
                    {canEdit
                        ? 'Tap a juz to mark it memorized. Recording a tasmee does not change this.'
                        : 'Only an administrator can change memorization progress.'}
                </div>
            </Card>

            <Card>
                <Card.Header title="Recent tasmee" />
                {reports.length === 0
                    ? <EmptyState>No sessions recorded yet — record the first tasmee.</EmptyState>
                    : reports.slice(0, 8).map((report) => (
                        <div key={report.id} className="hh-list-row">
                            <div className="hh-cell-muted" style={{ width: 60, flex: 'none' }}>
                                {shortDate(report.sessionDate)}
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div className="hh-list-title">{portionLabel(report)}</div>
                                {report.sheikhNotes && (
                                    <div className="hh-list-sub">{report.sheikhNotes}</div>
                                )}
                            </div>
                            <div
                                className="hh-cell-mono"
                                style={{ color: gradeTone(report.grade), width: 34, textAlign: 'right' }}
                            >
                                {report.grade ?? '—'}
                            </div>
                            {canDelete && (
                                <Button
                                    variant="danger"
                                    size="sm"
                                    onClick={() => handleDeleteReport(report.id)}
                                >
                                    Remove
                                </Button>
                            )}
                        </div>
                    ))}
            </Card>
        </div>
    )
}

export default ProgressTab
