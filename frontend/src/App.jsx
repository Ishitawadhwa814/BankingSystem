
import { useState, useEffect } from 'react'
import './App.css'

import Customers from './pages/Customers'
import Dashboard from './components/Dashboard'
import Accounts from './pages/Accounts'
import Transactions from './pages/Transactions'
import FailedTransactions from './pages/FailedTransactions'
import Reports from './pages/Reports'
import CustomerDashboard from './pages/CustomerDashboard'
import SetTransactionPin from './pages/SetTransactionPin'

const ADMIN_PAGES = [
    'Dashboard',
    'Customers',
    'Accounts',
    'Transactions',
    'Failed Transactions',
    'Reports'
]

const ADMIN_PAGE_STORAGE_KEY = 'banking-admin-active-page'

function App() {
    const [activePortal, setActivePortal] = useState('Admin')
    const [adminLoggedIn, setAdminLoggedIn] = useState(false)
    const [customer, setCustomer] = useState(null)
    const [activationCustomer, setActivationCustomer] = useState(null)
    const [activePage, setActivePage] = useState('Dashboard')

    const [authStage, setAuthStage] = useState('login')

    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [accountNumber, setAccountNumber] = useState('')
    const [activationCode, setActivationCode] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')

    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [loading, setLoading] = useState(false)
    const [authChecking, setAuthChecking] = useState(true)

    useEffect(() => {
        const restoreSession = async () => {
            try {
                const response = await fetch(
                    'http://localhost:8080/api/auth/session',
                    {
                        method: 'GET',
                        credentials: 'include'
                    }
                )

                if (!response.ok) {
                    throw new Error('Unable to verify session')
                }

                const data = await response.json()

                if (!data.authenticated) {
                    setAdminLoggedIn(false)
                    setCustomer(null)
                    return
                }

                if (data.role === 'ADMIN') {
                    const savedPage = sessionStorage.getItem(
                        ADMIN_PAGE_STORAGE_KEY
                    )

                    setActivePortal('Admin')
                    setActivePage(
                        ADMIN_PAGES.includes(savedPage)
                            ? savedPage
                            : 'Dashboard'
                    )
                    setAdminLoggedIn(true)
                    setCustomer(null)
                } else if (data.role === 'CUSTOMER') {
                    setActivePortal('Customer')
                    setCustomer(data.customer)
                    setAdminLoggedIn(false)
                }
            } catch (err) {
                console.error('Session restoration error:', err)
                setAdminLoggedIn(false)
                setCustomer(null)
            } finally {
                setAuthChecking(false)
            }
        }

        restoreSession()
    }, [])

    useEffect(() => {
        if (!adminLoggedIn) {
            return
        }

        const savedPage = sessionStorage.getItem(
            ADMIN_PAGE_STORAGE_KEY
        )

        const initialPage = ADMIN_PAGES.includes(savedPage)
            ? savedPage
            : activePage

        setActivePage(initialPage)

        window.history.replaceState(
            {
                bankingAdmin: true,
                page: initialPage,
                root: true
            },
            ''
        )

        window.history.pushState(
            {
                bankingAdmin: true,
                page: initialPage,
                guard: true
            },
            ''
        )

        const handlePopState = (event) => {
            if (event.state?.bankingAdmin) {
                const page = ADMIN_PAGES.includes(event.state.page)
                    ? event.state.page
                    : 'Dashboard'

                setActivePage(page)
                sessionStorage.setItem(
                    ADMIN_PAGE_STORAGE_KEY,
                    page
                )
            } else {
                const currentPage = sessionStorage.getItem(
                    ADMIN_PAGE_STORAGE_KEY
                )

                const page = ADMIN_PAGES.includes(currentPage)
                    ? currentPage
                    : 'Dashboard'

                window.history.pushState(
                    {
                        bankingAdmin: true,
                        page,
                        guard: true
                    },
                    ''
                )

                setActivePage(page)
            }
        }

        window.addEventListener('popstate', handlePopState)

        return () => {
            window.removeEventListener('popstate', handlePopState)
        }
    }, [adminLoggedIn])

    const navigateAdminPage = (page) => {
        if (!ADMIN_PAGES.includes(page) || page === activePage) {
            return
        }

        setActivePage(page)

        sessionStorage.setItem(
            ADMIN_PAGE_STORAGE_KEY,
            page
        )

        window.history.pushState(
            {
                bankingAdmin: true,
                page
            },
            ''
        )
    }

    const handleLogin = async (e) => {
        e.preventDefault()
        setError('')
        setSuccess('')

        if (activePortal === 'Admin') {
            try {
                setLoading(true)

                const response = await fetch(
                    'http://localhost:8080/api/auth/admin-login',
                    {
                        method: 'POST',
                        credentials: 'include',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({
                            username,
                            password
                        })
                    }
                )

                const responseText = await response.text()

                if (!response.ok) {
                    throw new Error(
                        responseText || 'Invalid admin username or password'
                    )
                }

                const savedPage = sessionStorage.getItem(
                    ADMIN_PAGE_STORAGE_KEY
                )

                setActivePage(
                    ADMIN_PAGES.includes(savedPage)
                        ? savedPage
                        : 'Dashboard'
                )

                setAdminLoggedIn(true)
                setError('')
                setPassword('')
            } catch (err) {
                setError(err.message || 'Admin login failed')
            } finally {
                setLoading(false)
            }

            return
        }

        if (authStage === 'activation') {
            if (!accountNumber.trim()) {
                setError('Please enter your account number')
                return
            }

            if (!/^\d{6}$/.test(activationCode)) {
                setError('Activation code must contain exactly 6 digits')
                return
            }
        }

        if (authStage === 'createPassword') {
            if (password.length < 8) {
                setError('Password must contain at least 8 characters')
                return
            }

            if (password !== confirmPassword) {
                setError('Passwords do not match')
                return
            }
        }

        if (authStage === 'login') {
            if (!accountNumber.trim() || !password) {
                setError('Please enter your account number and password')
                return
            }
        }

        try {
            setLoading(true)

            let endpoint = ''
            let requestBody = {}

            if (authStage === 'activation') {
                endpoint = '/api/auth/activate'
                requestBody = {
                    accountNumber: accountNumber.trim(),
                    activationCode: activationCode.trim()
                }
            } else if (authStage === 'createPassword') {
                endpoint = '/api/auth/create-password'
                requestBody = {
                    password
                }
            } else {
                endpoint = '/api/auth/customer-login'
                requestBody = {
                    accountNumber: accountNumber.trim(),
                    password
                }
            }

            const response = await fetch(
                `http://localhost:8080${endpoint}`,
                {
                    method: 'POST',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(requestBody)
                }
            )

            const responseText = await response.text()

            let data = {}

            try {
                data = responseText ? JSON.parse(responseText) : {}
            } catch {
                data = { message: responseText }
            }

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    data.detail ||
                    data.error ||
                    'Something went wrong. Please try again.'
                )
            }

            if (authStage === 'activation') {
                setActivationCustomer(data)
                setAuthStage('createPassword')
                setActivationCode('')
                setPassword('')
                setConfirmPassword('')
                setSuccess('')
            } else if (authStage === 'createPassword') {
                setAuthStage('login')
                setPassword('')
                setConfirmPassword('')
                setActivationCode('')
                setSuccess('Password created successfully. Please sign in.')
            } else {
                setCustomer(data)
                setActivationCustomer(null)
                setPassword('')
                setSuccess('')
            }

        } catch (err) {
            setError(err.message || 'Something went wrong. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    const handleLogout = async () => {
        try {
            if (adminLoggedIn) {
                await fetch(
                    'http://localhost:8080/api/auth/admin-logout',
                    {
                        method: 'POST',
                        credentials: 'include'
                    }
                )
            } else if (customer || activationCustomer) {
                await fetch(
                    'http://localhost:8080/api/auth/logout',
                    {
                        method: 'POST',
                        credentials: 'include'
                    }
                )
            }
        } catch (err) {
            console.error('Logout error:', err)
        }

        sessionStorage.removeItem(ADMIN_PAGE_STORAGE_KEY)

        setAdminLoggedIn(false)
        setCustomer(null)
        setActivationCustomer(null)
        setActivePortal('Admin')
        setUsername('')
        setPassword('')
        setAccountNumber('')
        setActivationCode('')
        setConfirmPassword('')
        setAuthStage('login')
        setError('')
        setSuccess('')
        setActivePage('Dashboard')
    }

    const changePortal = (portal) => {
        setActivePortal(portal)
        setUsername('')
        setPassword('')
        setAccountNumber('')
        setActivationCode('')
        setConfirmPassword('')
        setAuthStage('login')
        setActivationCustomer(null)
        setError('')
        setSuccess('')
    }

    const changeAuthenticationMode = (stage) => {
        setAuthStage(stage)
        setPassword('')
        setConfirmPassword('')
        setActivationCode('')
        setError('')
        setSuccess('')
    }

    if (authChecking) {
        return null
    }

    if (customer && !customer.transactionPinSet) {
        return (
            <SetTransactionPin
                customerName={customer.customerName}
                onPinSet={() => {
                    setCustomer(prev => ({
                        ...prev,
                        transactionPinSet: true
                    }))
                }}
                onLogout={handleLogout}
            />
        )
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
                                : authStage === 'activation'
                                    ? 'Activate Your Account'
                                    : authStage === 'createPassword'
                                        ? 'Create Your Password'
                                        : 'Customer Login'}
                        </h2>

                        <p className="login-description">
                            {activePortal === 'Admin'
                                ? 'Sign in to manage banking operations.'
                                : authStage === 'activation'
                                    ? 'Enter your account number and activation code.'
                                    : authStage === 'createPassword'
                                        ? `Welcome ${activationCustomer?.customerName || ''}! Create a password for your account.`
                                        : 'Access your personal banking account.'}
                        </p>

                        {activePortal === 'Customer' && authStage !== 'createPassword' && (
                            <div className="login-tabs">
                                <button
                                    type="button"
                                    className={authStage === 'login' ? 'login-tab active' : 'login-tab'}
                                    onClick={() => changeAuthenticationMode('login')}
                                >
                                    Sign In
                                </button>

                                <button
                                    type="button"
                                    className={authStage === 'activation' ? 'login-tab active' : 'login-tab'}
                                    onClick={() => changeAuthenticationMode('activation')}
                                >
                                    First-Time Activation
                                </button>
                            </div>
                        )}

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
                            ) : authStage === 'activation' ? (
                                <>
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

                                    <div className="login-field">
                                        <label>Activation Code</label>
                                        <input
                                            type="text"
                                            inputMode="numeric"
                                            placeholder="Enter your 6-digit activation code"
                                            value={activationCode}
                                            onChange={(e) => setActivationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                            maxLength={6}
                                            required
                                        />
                                    </div>
                                </>
                            ) : authStage === 'createPassword' ? (
                                <>
                                    <div className="login-field">
                                        <label>Create Password</label>
                                        <input
                                            type="password"
                                            placeholder="Create a password (minimum 8 characters)"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            minLength={8}
                                            required
                                        />
                                    </div>

                                    <div className="login-field">
                                        <label>Confirm Password</label>
                                        <input
                                            type="password"
                                            placeholder="Re-enter your password"
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            minLength={8}
                                            required
                                        />
                                    </div>
                                </>
                            ) : (
                                <>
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
                            )}

                            {error && (
                                <div className="login-error">
                                    {error}
                                </div>
                            )}

                            {success && (
                                <div className="login-success">
                                    {success}
                                </div>
                            )}

                            <button
                                type="submit"
                                className="login-submit"
                                disabled={loading}
                            >
                                {loading
                                    ? 'Please Wait...'
                                    : activePortal === 'Admin'
                                        ? 'Sign In'
                                        : authStage === 'activation'
                                            ? 'Verify Activation Code'
                                            : authStage === 'createPassword'
                                                ? 'Create Password'
                                                : 'Sign In'}
                            </button>

                        </form>

                        {activePortal === 'Customer' && authStage === 'createPassword' && (
                            <button
                                type="button"
                                className="login-submit"
                                onClick={() => {
                                    setAuthStage('login')
                                    setPassword('')
                                    setConfirmPassword('')
                                    setError('')
                                    setSuccess('')
                                }}
                            >
                                Back to Login
                            </button>
                        )}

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
                    {ADMIN_PAGES.map(page => (
                        <a
                            key={page}
                            className={activePage === page ? 'active' : ''}
                            onClick={() => navigateAdminPage(page)}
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
