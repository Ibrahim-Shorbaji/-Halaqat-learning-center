import StaffDashboard from './StaffDashboard'

// /dashboard is staff-only — students are routed to /portal instead.
const DashboardPage = () => <StaffDashboard />

export default DashboardPage
