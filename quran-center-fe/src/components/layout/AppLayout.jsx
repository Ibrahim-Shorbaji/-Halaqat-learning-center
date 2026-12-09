import { useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../store/authStore.jsx'
import { PageMetaProvider } from '../../store/pageMetaStore.jsx'
import { usePageMetaValue } from '../../store/pageMetaContext'
import { fullDateLine, humanizeUsername, initials } from '../../lib/format'
import { APP_NAME, CENTER_NAME } from '../../lib/brand'
import { getAllStudents } from '../../api/studentApi'
import { getAllSheikhs } from '../../api/sheikhApi'
import { getAllHalqas } from '../../api/halqaApi'
import { onRosterChange } from '../../api/axiosInstance'
import logo from '../../assets/logo.png'
import './appLayout.css'

const NAV = {
    ADMIN: [
        { to: '/dashboard', label: 'Dashboard' },
        { to: '/students', label: 'Students', count: 'students' },
        { to: '/sheikhs', label: 'Sheikhs', count: 'sheikhs' },
        { to: '/halqas', label: 'Halqas', count: 'halqas' },
        { to: '/attendance', label: 'Attendance' },
    ],
    SHEIKH: [
        { to: '/dashboard', label: 'Dashboard' },
        { to: '/students', label: 'My students', count: 'students' },
        { to: '/halqas', label: 'My halqas', count: 'halqas' },
        { to: '/attendance', label: 'Attendance' },
    ],
    STUDENT: [
        { to: '/portal', label: 'Home' },
        { to: '/my-progress', label: 'My progress' },
        { to: '/my-homework', label: 'Homework' },
        { to: '/my-attendance', label: 'Attendance' },
    ],
}

const ROLE_LABEL = { ADMIN: 'Administrator', SHEIKH: 'Sheikh', STUDENT: 'Student' }

// A detail route keeps its parent's nav row lit — /students/12 is still "Students".
const isNavActive = (pathname, to) => pathname === to || pathname.startsWith(`${to}/`)

const routeMeta = (pathname, role, name) => {
    const scope = role === 'SHEIKH' ? 'My circles' : 'Center'
    const mine = role === 'SHEIKH'

    if (pathname.startsWith('/students/')) return { crumb: 'Student record', title: 'Student' }
    if (pathname.startsWith('/halqas/')) return { crumb: scope, title: 'Circle' }

    switch (pathname) {
        case '/dashboard': return { crumb: fullDateLine(), title: `As-salamu alaykum, ${name}` }
        case '/portal': return { crumb: fullDateLine(), title: `As-salamu alaykum, ${name}` }
        case '/students': return { crumb: `${scope} · students`, title: mine ? 'My students' : 'Students' }
        case '/sheikhs': return { crumb: 'Teaching staff', title: 'Sheikhs' }
        case '/halqas': return { crumb: scope, title: mine ? 'My halqas' : 'Halqas' }
        case '/attendance': return { crumb: `Attendance · ${fullDateLine()}`, title: 'Attendance' }
        case '/my-progress': return { crumb: 'My Qur’an journey', title: 'My progress' }
        case '/my-homework': return { crumb: 'Assigned by my sheikh', title: 'My homework' }
        case '/my-attendance': return { crumb: 'My record', title: 'My attendance' }
        default: return { crumb: scope, title: '' }
    }
}

const Shell = () => {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const { pathname } = useLocation()
    const [searchParams] = useSearchParams()
    const override = usePageMetaValue()

    const [counts, setCounts] = useState({})

    const role = user?.role
    // Sessions saved before fullName was added to the login response fall back
    // to a name derived from the username.
    const displayName = user?.fullName || humanizeUsername(user?.username)
    const items = NAV[role] || []
    const { crumb, title } = override || routeMeta(pathname, role, displayName)

    // Nav badges. The endpoints scope themselves per role (B12), and any roster
    // write anywhere in the app triggers a reload, so the numbers stay current.
    useEffect(() => {
        if (!role || role === 'STUDENT') return

        const load = async () => {
            const requests = [getAllStudents(), getAllHalqas()]
            if (role === 'ADMIN') requests.push(getAllSheikhs())

            const [students, halqas, sheikhs] = await Promise.all(
                requests.map((r) => r.catch(() => null)),
            )
            setCounts({
                students: students?.data.length,
                halqas: halqas?.data.length,
                sheikhs: sheikhs?.data.length,
            })
        }
        load()
        return onRosterChange(load)
    }, [role])

    const handleSearch = (e) => {
        const q = e.target.value
        navigate(q ? `/students?q=${encodeURIComponent(q)}` : '/students', {
            replace: pathname === '/students',
        })
    }

    const handleLogout = () => {
        logout()
        navigate('/login')
    }

    return (
        <div className="hh-shell">
            <aside className="hh-sidebar">
                <div className="hh-pattern" style={{ opacity: .08 }} />

                <div className="hh-brand">
                    <div className="hh-brand-mark">
                        <img src={logo} alt="" />
                    </div>
                    <div>
                        <div className="hh-brand-name">{APP_NAME}</div>
                        <div className="hh-brand-sub">{CENTER_NAME}</div>
                    </div>
                </div>

                <nav className="hh-nav">
                    {items.map((item) => (
                        <button
                            key={item.to}
                            type="button"
                            className={`hh-nav-row${isNavActive(pathname, item.to) ? ' is-active' : ''}`}
                            onClick={() => navigate(item.to)}
                        >
                            <span>{item.label}</span>
                            {counts[item.count] != null && (
                                <span className="hh-nav-badge">{counts[item.count]}</span>
                            )}
                        </button>
                    ))}
                </nav>

                <div className="hh-side-foot">
                    <div className="hh-side-rule" />
                    <div className="hh-side-user">
                        <div className="hh-side-avatar">{initials(displayName)}</div>
                        <div className="hh-side-identity">
                            <div className="hh-side-name">{displayName}</div>
                            <div className="hh-side-role">{ROLE_LABEL[role] || ''}</div>
                        </div>
                        <button type="button" className="hh-side-exit" onClick={handleLogout}>Exit</button>
                    </div>
                </div>
            </aside>

            <div className="hh-main">
                <header className="hh-topbar">
                    <div className="hh-topbar-titles">
                        <div className="hh-crumb">{crumb}</div>
                        <div className="hh-page-title">{title}</div>
                    </div>
                    {role !== 'STUDENT' && (
                        <input
                            className="hh-topbar-search"
                            defaultValue={searchParams.get('q') || ''}
                            onChange={handleSearch}
                            placeholder="Search students…"
                        />
                    )}
                </header>

                <main className="hh-content">
                    <Outlet />
                </main>
            </div>
        </div>
    )
}

const AppLayout = () => (
    <PageMetaProvider>
        <Shell />
    </PageMetaProvider>
)

export default AppLayout
