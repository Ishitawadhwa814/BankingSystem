
import { useState } from 'react'

function SetTransactionPin({ customerName, onPinSet, onLogout }) {

    const [pin, setPin] = useState('')
    const [confirmPin, setConfirmPin] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')

        if (!/^\d{6}$/.test(pin)) {
            setError('PIN must contain exactly 6 digits.')
            return
        }

        if (pin !== confirmPin) {
            setError('PINs do not match.')
            return
        }

        setLoading(true)

        try {
            const response = await fetch(
                'http://localhost:8080/api/auth/set-transaction-pin',
                {
                    method: 'POST',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        transactionPin: pin
                    })
                }
            )

            const responseText = await response.text()

            if (!response.ok) {
                let message = 'Unable to set transaction PIN.'

                try {
                    const data = JSON.parse(responseText)
                    message = data.message || data.detail || message
                } catch {
                    message = responseText || message
                }

                throw new Error(message)
            }

            setPin('')
            setConfirmPin('')
            onPinSet()

        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="login-page">
            <div className="login-card">

                <div className="login-brand">
                    <div className="login-logo">B</div>
                    <h1>Banking System</h1>
                    <p>Secure Transaction Setup</p>
                </div>

                <div className="login-content">
                    <h2>Set Transaction PIN</h2>

                    <p className="login-description">
                        Welcome {customerName}! Create your 6-digit
                        transaction PIN to access your dashboard.
                    </p>

                    <form onSubmit={handleSubmit}>

                        <div className="login-field">
                            <label>Create 6-Digit Transaction PIN</label>
                            <input
                                type="password"
                                inputMode="numeric"
                                maxLength={6}
                                placeholder="Enter 6-digit PIN"
                                value={pin}
                                onChange={(e) =>
                                    setPin(e.target.value.replace(/\D/g, ''))
                                }
                                required
                            />
                        </div>

                        <div className="login-field">
                            <label>Confirm Transaction PIN</label>
                            <input
                                type="password"
                                inputMode="numeric"
                                maxLength={6}
                                placeholder="Re-enter your PIN"
                                value={confirmPin}
                                onChange={(e) =>
                                    setConfirmPin(e.target.value.replace(/\D/g, ''))
                                }
                                required
                            />
                        </div>

                        {error && (
                            <div className="login-error">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="login-submit"
                            disabled={loading}
                        >
                            {loading ? 'Setting PIN...' : 'Set Transaction PIN'}
                        </button>

                    </form>

                    <button type="button" onClick={onLogout}>
                        Logout
                    </button>
                </div>
            </div>
        </div>
    )
}

export default SetTransactionPin
