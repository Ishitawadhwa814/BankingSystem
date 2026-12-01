
import { useState } from 'react'
import './App.css'

import Customers from './pages/Customers'
import Dashboard from './components/Dashboard'
import Accounts from './pages/Accounts'
import Transactions from './pages/Transactions'
import FailedTransactions from './pages/FailedTransactions'
import Reports from './pages/Reports'
import CustomerDashboard from './pages/CustomerDashboard'

function App() {
    const [activePortal, setActivePortal] = useState('Admin')
    const [adminLoggedIn, setAdminLoggedIn] = useState(false)
    const [customer, setCustomer] = useState(null)
    const [activePage, setActivePage] = useState('Dashboard')

    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [customerName, setCustomerName] = useState('')
    const [accountNumber, setAccountNumber] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const handleLogin = async (e) => {
        e.preventDefault()
        setError('')

        if (activePortal === 'Admin') {
            if (username === 'admin' && password === 'admin123') {
                setAdminLoggedIn(true)
            } else {
                setError('Invalid username or password')
            }
            return
        }

        try {
            setLoading(true)

            const params = new URLSearchParams({
                customerName: customerName,
                accountNumber: accountNumber
            })

            const response = await fetch(
                `http://localhost:8080/api/auth/customer-login?${params.toString()}`,
                {
                    method: 'POST'
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(
                    data.message || data.detail || 'Invalid customer name or account number'
                )
            }

            setCustomer(data)
        } catch (err) {
            setError(err.message || 'Unable to login. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    const handleLogout = () => {
        setAdminLoggedIn(false)
        setCustomer(null)
        setActivePortal('Admin')
        setUsername('')
        setPassword('')
        setCustomerName('')
        setAccountNumber('')
        setError('')
        setActivePage('Dashboard')
    }

    const changePortal = (portal) => {
        setActivePortal(portal)
        setUsername('')
        setPassword('')
        setCustomerName('')
        setAccountNumber('')
        setError('')
    }

    if (customer) {
        return (
            <CustomerDashboard
                customerId={customer.customerId}
                customerName={customer.customerName}
                onLogout={handleLogout}
            />
        )
    }

    if (!adminLoggedIn) {
        return (
            <div className="login-page">
                <div className="login-card">
                    <div className="login-brand">
                        <div className="login-logo">B</div>
                        <h1>Banking System</h1>
                        <p>Banking Operations & Account Management</p>
                    </div>

                    <div className="login-tabs">
                        <button
                            className={activePortal === 'Admin' ? 'login-tab active' : 'login-tab'}
                            onClick={() => changePortal('Admin')}
                        >
                            Admin
                        </button>

                        <button
                            className={activePortal === 'Customer' ? 'login-tab active' : 'login-tab'}
                            onClick={() => changePortal('Customer')}
                        >
                            Customer
                        </button>
                    </div>

                    <div className="login-content">
                        <h2>
                            {activePortal === 'Admin'
                                ? 'Administrator Login'
                                : 'Customer Login'}
                        </h2>

                        <p className="login-description">
                            {activePortal === 'Admin'
                                ? 'Sign in to manage banking operations.'
                                : 'Access your personal banking account.'}
                        </p>

                        <form onSubmit={handleLogin}>
                            {activePortal === 'Admin' ? (
                                <>
                                    <div className="login-field">
                                        <label>Username</label>
                                        <input
                                            type="text"
                                            placeholder="Enter your username"
                                            value={username}
                                            onChange={(e) => setUsername(e.target.value)}
                                            required
                                        />
                                    </div>

                                    <div className="login-field">
                                        <label>Password</label>
                                        <input
                                            type="password"
                                            placeholder="Enter your password"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            required
                                        />
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="login-field">
                                        <label>Customer Name</label>
                                        <input
                                            type="text"
                                            placeholder="Enter your full name"
                                            value={customerName}
                                            onChange={(e) => setCustomerName(e.target.value)}
                                            required
                                        />
                                    </div>

                                    <div className="login-field">
                                        <label>Account Number</label>
                                        <input
                                            type="text"
                                            placeholder="Enter your account number"
                                            value={accountNumber}
                                            onChange={(e) => setAccountNumber(e.target.value)}
                                            required
                                        />
                                    </div>
                                </>
                            )}

                            {error && <div className="login-error">{error}</div>}

                            <button
                                type="submit"
                                className="login-submit"
                                disabled={loading}
                            >
                                {loading ? 'Signing In...' : 'Sign In'}
                            </button>
                        </form>
                    </div>

                    <div className="login-footer">
                        © 2026 Banking System. All rights reserved.
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="admin-container">
            <aside className="sidebar">
                <div className="brand">
                    <h2>Banking</h2>
                    <span>OPERATIONS PORTAL</span>
                </div>

                <nav>
                    {['Dashboard', 'Customers', 'Accounts', 'Transactions', 'Failed Transactions', 'Reports'].map(page => (
                        <a
                            key={page}
                            className={activePage === page ? 'active' : ''}
                            onClick={() => setActivePage(page)}
                        >
                            {page}
                        </a>
                    ))}
                </nav>

                <div className="sidebar-footer">
                    <strong>Administrator</strong>
                    <span>System Admin</span>
                    <button onClick={handleLogout}>Logout</button>
                </div>
            </aside>

            <main className="main-content">
                <header className="topbar">
                    <span>Banking / {activePage}</span>
                    <span>Administrator</span>
                </header>

                {activePage === 'Dashboard' && <Dashboard />}
                {activePage === 'Customers' && <Customers />}
                {activePage === 'Accounts' && <Accounts />}
                {activePage === 'Transactions' && <Transactions />}
                {activePage === 'Failed Transactions' && <FailedTransactions />}
                {activePage === 'Reports' && <Reports />}
            </main>
        </div>
    )
}

export default App
