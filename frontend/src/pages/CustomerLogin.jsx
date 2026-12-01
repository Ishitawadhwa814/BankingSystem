
import { useState } from 'react'
import './AdminLogin.css'

function AdminLogin({ onLogin }) {
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')

    const handleLogin = (e) => {
        e.preventDefault()

        if (username === 'admin' && password === 'admin123') {
            setError('')
            onLogin()
        } else {
            setError('Invalid username or password')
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

                <button type="submit">Login</button>
            </form>
        </div>
    )
}

export default AdminLogin
