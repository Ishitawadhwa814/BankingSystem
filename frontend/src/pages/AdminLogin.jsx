
import { useState } from 'react'
import './AdminLogin.css'

function AdminLogin({ onLogin }) {
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const handleLogin = async (e) => {
        e.preventDefault()
        setError('')
        setLoading(true)

        try {
            const response = await fetch('http://localhost:8080/api/auth/admin-login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                credentials: 'include',
                body: JSON.stringify({ username, password })
            })

            if (!response.ok) {
                const message = await response.text()
                throw new Error(message || 'Invalid username or password')
            }

            onLogin()
        } catch (err) {
            setError(err.message || 'Unable to login. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="admin-login-container">
            <form className="admin-login-card" onSubmit={handleLogin}>
                <h1>Banking System</h1>
                <p>Administrator Portal</p>

                <h2>Admin Login</h2>

                <div className="admin-login-field">
                    <label>Username</label>
                    <input
                        type="text"
                        placeholder="Enter username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                    />
                </div>

                <div className="admin-login-field">
                    <label>Password</label>
                    <input
                        type="password"
                        placeholder="Enter password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                </div>

                {error && <div className="admin-login-error">{error}</div>}

                <button type="submit" disabled={loading}>
                    {loading ? 'Logging in...' : 'Login'}
                </button>
            </form>
        </div>
    )
}

export default AdminLogin
