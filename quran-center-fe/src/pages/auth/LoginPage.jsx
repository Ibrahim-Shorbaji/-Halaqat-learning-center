import { useNavigate, useLocation, Navigate } from 'react-router-dom'
import { useAuth } from '../../store/authStore.jsx'
import { loginApi } from '../../api/authApi'
import useForm from '../../lib/useForm'
import { Banner, Button, Field, Input } from '../../components/ui'
import { APP_NAME, CENTER_NAME } from '../../lib/brand'
import logo from '../../assets/logo.png'
import './loginPage.css'

const LoginPage = () => {
    const { login, isAuthenticated, user } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()

    const form = useForm({
        initialValues: { username: '', password: '' },
        validate: (v) => ({
            username: !v.username.trim() ? 'Enter your username.' : null,
            password: !v.password.trim() ? 'Enter your password.' : null,
        }),
    })

    // Where ProtectedRoute bounced them from, if anywhere
    const from = location.state?.from?.pathname

    // Already signed in → no reason to show the form
    if (isAuthenticated) {
        return <Navigate to={from || (user?.role === 'STUDENT' ? '/portal' : '/dashboard')} replace />
    }

    const onSubmit = form.handleSubmit(async (values) => {
        const response = await loginApi({
            username: values.username.trim(),
            password: values.password,
        })
        const { token, id, username, role, fullName } = response.data
        login({ id, username, role, fullName }, token)
        navigate(from || (role === 'STUDENT' ? '/portal' : '/dashboard'), { replace: true })
    })

    return (
        <div className="hh-login">
            <div className="hh-login-panel">
                <div className="hh-pattern" />

                <div className="hh-login-brand">
                    <div className="hh-login-mark"><img src={logo} alt="" /></div>
                    <div>
                        <div className="hh-login-name">{APP_NAME}</div>
                        <div className="hh-login-sub">{CENTER_NAME}</div>
                    </div>
                </div>

                <div className="hh-login-quote">
                    <div className="hh-arabic hh-login-arabic">خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ</div>
                    <div className="hh-login-translation">
                        “The best of you are those who learn the Qur’an and teach it.”
                        <br />— Sahih al-Bukhari 5027
                    </div>
                </div>

                <div className="hh-login-tagline">Circle management for {CENTER_NAME}</div>
            </div>

            <div className="hh-login-form-side">
                <form className="hh-login-form hh-enter" onSubmit={onSubmit} noValidate>
                    <div className="hh-login-heading">Sign in</div>
                    <div className="hh-login-lede">Sheikh and administrator access.</div>

                    {form.error && <div style={{ marginTop: 18 }}><Banner>{form.error}</Banner></div>}

                    <div className="hh-login-fields">
                        <Field label="Username" error={form.errors.username}>
                            <Input
                                {...form.field('username')}
                                autoComplete="username"
                                placeholder="e.g. ibrahim"
                            />
                        </Field>

                        <Field label="Password" error={form.errors.password}>
                            <Input
                                {...form.field('password')}
                                type="password"
                                autoComplete="current-password"
                                placeholder="••••••"
                            />
                        </Field>

                        <Button type="submit" size="lg" block disabled={form.submitting}>
                            {form.submitting ? 'Signing in…' : 'Sign in'}
                        </Button>
                    </div>

                    <div className="hh-login-note">
                        Forgot your password? Ask the center administrator to reset it.
                    </div>
                </form>
            </div>
        </div>
    )
}

export default LoginPage
