import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './components/layout/ProtectedRoute'
import RoleProtectedRoute from './components/layout/RoleProtectedRoute'
import AppLayout from './components/layout/AppLayout'
import { useAuth } from './store/authStore.jsx'
import { homeFor } from './lib/routes'
import LoginPage from './pages/auth/LoginPage'
import DashboardPage from './pages/dashboard/DashboardPage'
import SheikhsPage from './pages/sheikhs/SheikhsPage'
import HalqasPage from './pages/halqas/HalqasPage'
import StudentsPage from './pages/students/StudentsPage'
import HalqaDetailPage from './pages/halqas/HalqaDetailPage'
import StudentProfilePage from './pages/students/StudentProfilePage'
import AttendancePage from './pages/attendance/AttendancePage'
import StudentPortalPage from './pages/portal/StudentPortalPage'
import MyProgressPage from './pages/portal/MyProgressPage'
import MyHomeworkPage from './pages/portal/MyHomeworkPage'
import MyAttendancePage from './pages/portal/MyAttendancePage'

const Home = () => {
  const { user } = useAuth()
  return <Navigate to={homeFor(user?.role)} replace />
}

const STAFF = ['ADMIN', 'SHEIKH']

function App() {
  return (
    <Routes>
      {/* Public route */}
      <Route path="/login" element={<LoginPage />} />

      {/* Protected routes */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Home />} />

        {/* ── Staff ── */}
        <Route path="/dashboard" element={
          <RoleProtectedRoute roles={STAFF}>
            <DashboardPage />
          </RoleProtectedRoute>
        } />

        {/* Sheikhs see their own students; admins see the whole center */}
        <Route path="/students" element={
          <RoleProtectedRoute roles={STAFF}>
            <StudentsPage />
          </RoleProtectedRoute>
        } />

        <Route path="/students/:id" element={
          <RoleProtectedRoute roles={STAFF}>
            <StudentProfilePage />
          </RoleProtectedRoute>
        } />

        <Route path="/halqas" element={
          <RoleProtectedRoute roles={STAFF}>
            <HalqasPage />
          </RoleProtectedRoute>
        } />

        <Route path="/halqas/:id" element={
          <RoleProtectedRoute roles={STAFF}>
            <HalqaDetailPage />
          </RoleProtectedRoute>
        } />

        <Route path="/attendance" element={
          <RoleProtectedRoute roles={STAFF}>
            <AttendancePage />
          </RoleProtectedRoute>
        } />

        {/* ── Admin only ── */}
        <Route path="/sheikhs" element={
          <RoleProtectedRoute roles={['ADMIN']}>
            <SheikhsPage />
          </RoleProtectedRoute>
        } />

        {/* ── Student only ── */}
        <Route path="/portal" element={
          <RoleProtectedRoute roles={['STUDENT']}>
            <StudentPortalPage />
          </RoleProtectedRoute>
        } />

        <Route path="/my-progress" element={
          <RoleProtectedRoute roles={['STUDENT']}>
            <MyProgressPage />
          </RoleProtectedRoute>
        } />

        <Route path="/my-homework" element={
          <RoleProtectedRoute roles={['STUDENT']}>
            <MyHomeworkPage />
          </RoleProtectedRoute>
        } />

        <Route path="/my-attendance" element={
          <RoleProtectedRoute roles={['STUDENT']}>
            <MyAttendancePage />
          </RoleProtectedRoute>
        } />

      </Route>

      {/* Unknown URL → whichever home suits the role */}
      <Route path="*" element={<Home />} />
    </Routes>
  )
}

export default App
