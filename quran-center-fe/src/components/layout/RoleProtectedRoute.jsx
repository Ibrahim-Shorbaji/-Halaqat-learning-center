import { Navigate } from 'react-router-dom'
import { useAuth } from '../../store/authStore.jsx'
import { homeFor } from '../../lib/routes'

const RoleProtectedRoute = ({ children, roles }) => {
    const { user } = useAuth()

    // If user's role is not in allowed roles → send them to their own home
    if (!roles.includes(user?.role)) {
        return <Navigate to={homeFor(user?.role)} replace />
    }

    return children
}

export default RoleProtectedRoute
