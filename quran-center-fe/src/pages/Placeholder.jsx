import { EmptyState } from '../components/ui'

/**
 * Temporary stand-in so the student nav has no dead links while the shell is
 * reviewed. Replaced by the real screens in Group 4 of the redesign plan.
 */
const Placeholder = ({ screen }) => (
    <EmptyState>{screen} is not built yet.</EmptyState>
)

export default Placeholder
