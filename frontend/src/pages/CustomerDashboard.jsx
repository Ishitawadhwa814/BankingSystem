
import { useEffect, useState, useRef } from 'react'
import './CustomerDashboard.css'

const getApiErrorMessage = async (response, fallbackMessage) => {
    const responseText = await response.text()

    if (!responseText) return fallbackMessage

    try {
        const data = JSON.parse(responseText)
        return data.detail || data.message || data.error || data.title || fallbackMessage
    } catch {
        return responseText
    }
}

function CustomerDashboard({ customerId, customerName, onLogout }) {
    const [accounts, setAccounts] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [activePage, setActivePage] = useState('Overview')
    const [selectedAccountId, setSelectedAccountId] = useState('')

    const [depositAmount, setDepositAmount] = useState('')
    const [depositPin, setDepositPin] = useState('')
    const [showDepositPin, setShowDepositPin] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [successMessage, setSuccessMessage] = useState('')
    const [depositError, setDepositError] = useState('')
    const depositTransactionId = useRef(null)

    const [withdrawalAmount, setWithdrawalAmount] = useState('')
    const [withdrawalPin, setWithdrawalPin] = useState('')
    const [showWithdrawalPin, setShowWithdrawalPin] = useState(false)
    const [withdrawalError, setWithdrawalError] = useState('')
    const [withdrawalSuccess, setWithdrawalSuccess] = useState('')
    const [withdrawing, setWithdrawing] = useState(false)

    const [transactions, setTransactions] = useState([])
    const [historyLoading, setHistoryLoading] = useState(false)
    const [historyError, setHistoryError] = useState('')
    const [transactionTypeFilter, setTransactionTypeFilter] = useState('ALL')

    const [receiverAccountNumber, setReceiverAccountNumber] = useState('')
    const [receiverAccount, setReceiverAccount] = useState(null)
    const [transferAmount, setTransferAmount] = useState('')
    const [transferPin, setTransferPin] = useState('')
    const [showTransferPin, setShowTransferPin] = useState(false)
    const [transferring, setTransferring] = useState(false)
    const [verifyingReceiver, setVerifyingReceiver] = useState(false)
    const [transferError, setTransferError] = useState('')
    const [transferSuccess, setTransferSuccess] = useState('')

    const clearTransactionPins = () => {
        setDepositPin('')
        setWithdrawalPin('')
        setTransferPin('')
        setShowDepositPin(false)
        setShowWithdrawalPin(false)
        setShowTransferPin(false)
    }

    useEffect(() => {
        clearTransactionPins()
    }, [activePage])

    const fetchAccounts = async () => {
        try {
            const response = await fetch(
                `http://localhost:8080/api/accounts/customer/${customerId}`,
                { credentials: 'include' }
            )

            const responseText = await response.text()

            if (!response.ok) {
                let message = 'Unable to load your accounts.'

                if (responseText) {
                    try {
                        const data = JSON.parse(responseText)
                        message = data.detail || data.message || data.error || data.title || message
                    } catch {
                        message = responseText
                    }
                }

                throw new Error(`Unable to load accounts. Status: ${response.status}. ${message}`)
            }

            const data = responseText ? JSON.parse(responseText) : []

            if (!Array.isArray(data)) {
                throw new Error('Invalid account data received from the server.')
            }

            setAccounts(data)

            setSelectedAccountId(previousId => {
                const previousAccount = data.find(
                    account =>
                        String(account.id) === previousId &&
                        account.status?.toUpperCase() === 'ACTIVE'
                )

                if (previousAccount) return previousId

                const firstActive = data.find(
                    account => account.status?.toUpperCase() === 'ACTIVE'
                )

                return firstActive ? String(firstActive.id) : ''
            })

            setError('')
        } catch (error) {
            console.error('Account loading error:', error)
            setError(error.message)
        } finally {
            setLoading(false)
        }
    }

    const fetchTransactionHistory = async accountId => {
        if (!accountId) {
            setTransactions([])
            setHistoryError('')
            return
        }

        setHistoryLoading(true)
        setHistoryError('')

        try {
            const response = await fetch(
                `http://localhost:8080/api/transactions/account/${accountId}`,
                { credentials: 'include' }
            )

            if (!response.ok) {
                throw new Error('Unable to load transaction history.')
            }

            const data = await response.json()
            setTransactions(data)
        } catch (error) {
            setHistoryError(error.message)
        } finally {
            setHistoryLoading(false)
        }
    }

    useEffect(() => {
        fetchAccounts()
    }, [])

    const totalBalance = accounts.reduce(
        (total, account) => total + Number(account.balance || 0),
        0
    )

    const activeAccounts = accounts.filter(
        account => account.status?.toUpperCase() === 'ACTIVE'
    ).length

    const formatAmount = amount =>
        new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 2
        }).format(amount)

    const selectedAccount = accounts.find(
        account => String(account.id) === selectedAccountId
    )

    const filteredTransactions = transactions.filter(transaction => {
        if (transactionTypeFilter === 'ALL') return true

        return transaction.type?.toUpperCase() === transactionTypeFilter
    })

    const handleDeposit = async event => {
        event.preventDefault()
        setSuccessMessage('')
        setDepositError('')

        const amount = Number(depositAmount)

        if (!selectedAccountId) {
            setDepositError('Please select an account.')
            return
        }

        if (selectedAccount?.status?.toUpperCase() !== 'ACTIVE') {
            setDepositError('This account is not active.')
            return
        }

        if (!Number.isFinite(amount) || amount <= 0) {
            setDepositError('Please enter a valid amount greater than zero.')
            return
        }

        if (!showDepositPin) {
            setShowDepositPin(true)
            return
        }

        if (!/^\d{6}$/.test(depositPin)) {
            setDepositError('Please enter your 6-digit transaction PIN.')
            return
        }

        setSubmitting(true)

        if (!depositTransactionId.current) {
            depositTransactionId.current = `DEP-${crypto.randomUUID()}`
        }

        try {
            const response = await fetch(
                `http://localhost:8080/api/transactions/${selectedAccountId}/deposit`,
                {
                    method: 'POST',
                    credentials: 'include',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        transactionId: depositTransactionId.current,
                        amount,
                        transactionPin: depositPin
                    })
                }
            )

            if (!response.ok) {
                throw new Error(
                    await getApiErrorMessage(response, 'Deposit failed. Please try again.')
                )
            }

            setSuccessMessage(
                `Successfully deposited ${formatAmount(amount)} into ${selectedAccount.accountNumber}.`
            )

            setDepositAmount('')
            setDepositPin('')
            setShowDepositPin(false)
            depositTransactionId.current = null

            await fetchAccounts()
        } catch (error) {
            setDepositError(error.message)
        } finally {
            setSubmitting(false)
            setDepositPin('')
        }
    }

    const handleWithdrawal = async event => {
        event.preventDefault()
        setWithdrawalError('')
        setWithdrawalSuccess('')

        const amount = Number(withdrawalAmount)

        if (!selectedAccountId) {
            setWithdrawalError('Please select an account.')
            return
        }

        if (selectedAccount?.status?.toUpperCase() !== 'ACTIVE') {
            setWithdrawalError('This account is not active.')
            return
        }

        if (!Number.isFinite(amount) || amount <= 0) {
            setWithdrawalError('Please enter a valid amount greater than zero.')
            return
        }

        if (!showWithdrawalPin) {
            setShowWithdrawalPin(true)
            return
        }

        if (!/^\d{6}$/.test(withdrawalPin)) {
            setWithdrawalError('Please enter your 6-digit transaction PIN.')
            return
        }

        setWithdrawing(true)

        try {
            const response = await fetch(
                `http://localhost:8080/api/transactions/${selectedAccountId}/withdrawal`,
                {
                    method: 'POST',
                    credentials: 'include',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        transactionId: `WD-${crypto.randomUUID()}`,
                        amount,
                        transactionPin: withdrawalPin
                    })
                }
            )

            if (!response.ok) {
                throw new Error(
                    await getApiErrorMessage(response, 'Withdrawal failed. Please try again.')
                )
            }

            setWithdrawalSuccess(
                `Successfully withdrew ${formatAmount(amount)} from ${selectedAccount.accountNumber}.`
            )

            setWithdrawalAmount('')
            setWithdrawalPin('')
            setShowWithdrawalPin(false)

            await fetchAccounts()
        } catch (error) {
            setWithdrawalError(error.message)
        } finally {
            setWithdrawing(false)
            setWithdrawalPin('')
        }
    }

    const handleVerifyReceiver = async () => {
        setTransferError('')
        setTransferSuccess('')
        setReceiverAccount(null)
        setTransferPin('')
        setShowTransferPin(false)

        const accountNumber = receiverAccountNumber.trim()

        if (!accountNumber) {
            setTransferError('Please enter the receiver account number.')
            return
        }

        setVerifyingReceiver(true)

        try {
            const response = await fetch(
                `http://localhost:8080/api/accounts/number/${encodeURIComponent(accountNumber)}`,
                { credentials: 'include' }
            )

            if (!response.ok) {
                throw new Error(
                    await getApiErrorMessage(response, 'Receiver account not found.')
                )
            }

            const data = await response.json()

            if (String(data.id) === selectedAccountId) {
                throw new Error('You cannot transfer money to the same account.')
            }

            if (data.status?.toUpperCase() !== 'ACTIVE') {
                throw new Error('Receiver account is not active.')
            }

            setReceiverAccount(data)
        } catch (error) {
            setTransferError(error.message)
        } finally {
            setVerifyingReceiver(false)
        }
    }

    const handleTransfer = async event => {
        event.preventDefault()
        setTransferError('')
        setTransferSuccess('')

        const amount = Number(transferAmount)

        const senderAccount = accounts.find(
            account => String(account.id) === selectedAccountId
        )

        if (!senderAccount) {
            setTransferError('Please select a sender account.')
            return
        }

        if (senderAccount.status?.toUpperCase() !== 'ACTIVE') {
            setTransferError('Sender account is not active.')
            return
        }

        if (!receiverAccount) {
            setTransferError('Please verify the receiver account first.')
            return
        }

        if (String(senderAccount.id) === String(receiverAccount.id)) {
            setTransferError('You cannot transfer money to the same account.')
            return
        }

        if (!Number.isFinite(amount) || amount <= 0) {
            setTransferError('Please enter a valid amount greater than zero.')
            return
        }

        if (!showTransferPin) {
            setShowTransferPin(true)
            return
        }

        if (!/^\d{6}$/.test(transferPin)) {
            setTransferError('Please enter your 6-digit transaction PIN.')
            return
        }

        setTransferring(true)

        try {
            const response = await fetch(
                'http://localhost:8080/api/transactions/transfer',
                {
                    method: 'POST',
                    credentials: 'include',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        transactionId: `TR-${crypto.randomUUID()}`,
                        senderId: Number(senderAccount.id),
                        receiverId: Number(receiverAccount.id),
                        amount,
                        transactionPin: transferPin
                    })
                }
            )

            if (!response.ok) {
                throw new Error(
                    await getApiErrorMessage(response, 'Transfer failed. Please try again.')
                )
            }

            setTransferSuccess(
                `Successfully transferred ${formatAmount(amount)} to ${receiverAccount.accountNumber}.`
            )

            setTransferAmount('')
            setReceiverAccountNumber('')
            setReceiverAccount(null)
            setTransferPin('')
            setShowTransferPin(false)

            await fetchAccounts()
        } catch (error) {
            setTransferError(error.message)
        } finally {
            setTransferring(false)
            setTransferPin('')
        }
    }

    if (loading) {
        return <div className="customer-loading">Loading your accounts...</div>
    }

    if (error) {
        return <div className="customer-error">{error}</div>
    }

    return (
        <div className="customer-layout">
            <aside className="customer-sidebar">
                <div className="customer-brand">
                    <div className="brand-icon">N</div>
                    <div>
                        <h2>BANK</h2>
                        <span>PERSONAL BANKING</span>
                    </div>
                </div>

                <div className="sidebar-label">YOUR BANKING</div>

                <button
                    type="button"
                    className={`customer-nav ${activePage === 'Overview' ? 'active' : ''}`}
                    onClick={() => setActivePage('Overview')}
                >
                    <span>⌂</span>
                    Overview
                </button>

                <button
                    type="button"
                    className={`customer-nav ${activePage === 'Deposit' ? 'active' : ''}`}
                    onClick={() => {
                        setActivePage('Deposit')
                        setSuccessMessage('')
                        setDepositError('')
                    }}
                >
                    <span>＋</span>
                    Deposit Money
                </button>

                <button
                    type="button"
                    className={`customer-nav ${activePage === 'Withdraw' ? 'active' : ''}`}
                    onClick={() => {
                        setActivePage('Withdraw')
                        setWithdrawalSuccess('')
                        setWithdrawalError('')
                    }}
                >
                    <span>−</span>
                    Withdraw Money
                </button>

                <button
                    type="button"
                    className={`customer-nav ${activePage === 'Transfer' ? 'active' : ''}`}
                    onClick={() => {
                        setActivePage('Transfer')
                        setTransferError('')
                        setTransferSuccess('')
                    }}
                >
                    <span>⇄</span>
                    Transfer Money
                </button>

                <button
                    type="button"
                    className={`customer-nav ${activePage === 'History' ? 'active' : ''}`}
                    onClick={() => {
                        setActivePage('History')
                        setTransactionTypeFilter('ALL')
                        fetchTransactionHistory(selectedAccountId)
                    }}
                >
                    <span>↻</span>
                    Transaction History
                </button>

                <div className="customer-sidebar-footer">
                    <button
                        type="button"
                        onClick={onLogout}
                        className="customer-logout-button"
                    >
                        <span>↪</span>
                        Logout
                    </button>
                </div>
            </aside>

            <main className="customer-main">
                <header className="customer-topbar">
                    <span>My Banking / {activePage}</span>

                    <div className="customer-profile">
                        <div className="profile-avatar">
                            {customerName?.charAt(0).toUpperCase() || 'C'}
                        </div>
                        <span>{customerName}</span>
                    </div>
                </header>

                {activePage === 'Overview' && (
                    <>
                        <section className="welcome-section">
                            <div>
                                <span className="welcome-tag">YOUR BANKING OVERVIEW</span>
                                <h1>Welcome back!</h1>
                                <p>Here's what's happening with your accounts today.</p>
                            </div>
                        </section>

                        <section className="balance-card">
                            <div>
                                <span className="balance-label">TOTAL AVAILABLE BALANCE</span>
                                <h2>{formatAmount(totalBalance)}</h2>
                                <p>Combined balance across your accounts</p>
                            </div>
                            <div className="balance-symbol">₹</div>
                        </section>

                        <section className="customer-stats">
                            <div className="customer-stat-card">
                                <div className="stat-icon">▣</div>
                                <div>
                                    <span>My Accounts</span>
                                    <h3>{accounts.length}</h3>
                                </div>
                            </div>

                            <div className="customer-stat-card">
                                <div className="stat-icon">✓</div>
                                <div>
                                    <span>Active Accounts</span>
                                    <h3>{activeAccounts}</h3>
                                </div>
                            </div>
                        </section>

                        <section className="accounts-section">
                            <div className="section-heading">
                                <div>
                                    <h2>My Accounts</h2>
                                    <p>Here's a breakdown of your bank accounts.</p>
                                </div>
                                <span className="account-count">{accounts.length} Accounts</span>
                            </div>

                            {accounts.length === 0 ? (
                                <div className="empty-accounts">No accounts found.</div>
                            ) : (
                                <div className="account-grid">
                                    {accounts.map(account => (
                                        <div className="account-card" key={account.id}>
                                            <div className="account-card-top">
                                                <span className="account-type">ACCOUNT DETAILS</span>
                                                <span className="account-symbol">₹</span>
                                            </div>
                                            <p className="account-number">{account.accountNumber}</p>
                                            <span className="account-balance-label">Available Balance</span>
                                            <h3>{formatAmount(Number(account.balance))}</h3>
                                            <div className="account-card-footer">
                                                <span>Account Status</span>
                                                <span className={
                                                          account.status?.toUpperCase() === 'ACTIVE'
                                                              ? 'status-active'
                                                              : 'status-inactive'
                                                      }>
                                                    ● {account.status}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    </>
                )}

                {activePage === 'Deposit' && (
                    <section className="deposit-section">
                        <div className="deposit-heading">
                            <span className="welcome-tag">ADD MONEY</span>
                            <h1>Deposit Money</h1>
                            <p>Choose one of your accounts and enter the amount.</p>
                        </div>

                        <form className="deposit-form" onSubmit={handleDeposit}>
                            <label htmlFor="deposit-account">Select Account</label>

                            <select
                                id="deposit-account"
                                value={selectedAccountId}
                                onChange={event => {
                                    setSelectedAccountId(event.target.value)
                                    setDepositPin('')
                                    setShowDepositPin(false)
                                }}
                                required
                            >
                                <option value="">Choose an account</option>
                                {accounts.map(account => (
                                    <option
                                        key={account.id}
                                        value={account.id}
                                        disabled={account.status?.toUpperCase() !== 'ACTIVE'}
                                    >
                                        {account.accountNumber} - {formatAmount(Number(account.balance))}
                                    </option>
                                ))}
                            </select>

                            {selectedAccount && (
                                <div className="selected-account-info">
                                    <span>Current balance</span>
                                    <strong>{formatAmount(Number(selectedAccount.balance))}</strong>
                                </div>
                            )}

                            <label htmlFor="deposit-amount">Deposit Amount (₹)</label>

                            <input
                                id="deposit-amount"
                                type="number"
                                min="0.01"
                                step="0.01"
                                placeholder="Enter amount"
                                value={depositAmount}
                                onChange={event => setDepositAmount(event.target.value)}
                                required
                            />

                            {showDepositPin && (
                                <>
                                    <label htmlFor="deposit-pin">Transaction PIN</label>
                                    <input
                                        id="deposit-pin"
                                        type="password"
                                        inputMode="numeric"
                                        maxLength={6}
                                        pattern="[0-9]{6}"
                                        placeholder="Enter your 6-digit PIN"
                                        value={depositPin}
                                        onChange={event => setDepositPin(event.target.value.replace(/\D/g, ''))}
                                        required
                                    />
                                </>
                            )}

                            {successMessage && <div className="deposit-success">{successMessage}</div>}
                            {depositError && <div className="deposit-error">{depositError}</div>}

                            <button
                                type="submit"
                                className="deposit-submit"
                                disabled={submitting || !accounts.some(account => account.status?.toUpperCase() === 'ACTIVE')}
                            >
                                {submitting
                                    ? 'Processing...'
                                    : showDepositPin
                                        ? 'Confirm Deposit'
                                        : 'Continue'}
                            </button>
                        </form>
                    </section>
                )}

                {activePage === 'Withdraw' && (
                    <section className="deposit-section">
                        <div className="deposit-heading">
                            <span className="welcome-tag">TAKE OUT MONEY</span>
                            <h1>Withdraw Money</h1>
                            <p>Select your account and enter the amount you want to withdraw.</p>
                        </div>

                        <form className="deposit-form" onSubmit={handleWithdrawal}>
                            <label htmlFor="withdraw-account">Select Account</label>

                            <select
                                id="withdraw-account"
                                value={selectedAccountId}
                                onChange={event => {
                                    setSelectedAccountId(event.target.value)
                                    setWithdrawalPin('')
                                    setShowWithdrawalPin(false)
                                }}
                                required
                            >
                                <option value="">Choose an account</option>
                                {accounts.map(account => (
                                    <option
                                        key={account.id}
                                        value={account.id}
                                        disabled={account.status?.toUpperCase() !== 'ACTIVE'}
                                    >
                                        {account.accountNumber} - {formatAmount(Number(account.balance))}
                                    </option>
                                ))}
                            </select>

                            {selectedAccount && (
                                <div className="selected-account-info">
                                    <span>Available balance</span>
                                    <strong>{formatAmount(Number(selectedAccount.balance))}</strong>
                                </div>
                            )}

                            <label htmlFor="withdraw-amount">Withdrawal Amount (₹)</label>

                            <input
                                id="withdraw-amount"
                                type="number"
                                min="0.01"
                                step="0.01"
                                placeholder="Enter amount"
                                value={withdrawalAmount}
                                onChange={event => setWithdrawalAmount(event.target.value)}
                                required
                            />

                            {showWithdrawalPin && (
                                <>
                                    <label htmlFor="withdraw-pin">Transaction PIN</label>
                                    <input
                                        id="withdraw-pin"
                                        type="password"
                                        inputMode="numeric"
                                        maxLength={6}
                                        pattern="[0-9]{6}"
                                        placeholder="Enter your 6-digit PIN"
                                        value={withdrawalPin}
                                        onChange={event => setWithdrawalPin(event.target.value.replace(/\D/g, ''))}
                                        required
                                    />
                                </>
                            )}

                            {withdrawalSuccess && <div className="deposit-success">{withdrawalSuccess}</div>}
                            {withdrawalError && <div className="deposit-error">{withdrawalError}</div>}

                            <button
                                type="submit"
                                className="deposit-submit"
                                disabled={withdrawing || !accounts.some(account => account.status?.toUpperCase() === 'ACTIVE')}
                            >
                                {withdrawing
                                    ? 'Processing...'
                                    : showWithdrawalPin
                                        ? 'Confirm Withdrawal'
                                        : 'Continue'}
                            </button>
                        </form>
                    </section>
                )}

                {activePage === 'Transfer' && (
                    <section className="deposit-section">
                        <div className="deposit-heading">
                            <span className="welcome-tag">SEND MONEY</span>
                            <h1>Transfer Money</h1>
                            <p>Transfer money securely from your account to another account.</p>
                        </div>

                        <form className="deposit-form" onSubmit={handleTransfer}>
                            <label htmlFor="transfer-sender">Select Sender Account</label>

                            <select
                                id="transfer-sender"
                                value={selectedAccountId}
                                onChange={event => {
                                    setSelectedAccountId(event.target.value)
                                    setReceiverAccount(null)
                                    setTransferPin('')
                                    setShowTransferPin(false)
                                    setTransferError('')
                                    setTransferSuccess('')
                                }}
                                required
                            >
                                <option value="">Choose your account</option>
                                {accounts.map(account => (
                                    <option
                                        key={account.id}
                                        value={account.id}
                                        disabled={account.status?.toUpperCase() !== 'ACTIVE'}
                                    >
                                        {account.accountNumber} - {formatAmount(Number(account.balance))}
                                    </option>
                                ))}
                            </select>

                            {selectedAccount && (
                                <div className="selected-account-info">
                                    <span>Available balance</span>
                                    <strong>{formatAmount(Number(selectedAccount.balance))}</strong>
                                </div>
                            )}

                            <label htmlFor="receiver-account">Receiver Account Number</label>

                            <input
                                id="receiver-account"
                                type="text"
                                placeholder="Enter receiver account number"
                                value={receiverAccountNumber}
                                onChange={event => {
                                    setReceiverAccountNumber(event.target.value)
                                    setReceiverAccount(null)
                                    setTransferPin('')
                                    setShowTransferPin(false)
                                    setTransferError('')
                                    setTransferSuccess('')
                                }}
                                required
                            />

                            <button
                                type="button"
                                className="verify-account-button"
                                onClick={handleVerifyReceiver}
                                disabled={verifyingReceiver || !receiverAccountNumber.trim()}
                            >
                                {verifyingReceiver ? 'Verifying...' : 'Verify Account'}
                            </button>

                            {receiverAccount && (
                                <div className="receiver-account-info">
                                    <strong>Receiver verified ✓</strong>
                                    <span>Account Number: {receiverAccount.accountNumber}</span>
                                    <span>Status: {receiverAccount.status}</span>
                                </div>
                            )}

                            <label htmlFor="transfer-amount">Transfer Amount (₹)</label>

                            <input
                                id="transfer-amount"
                                type="number"
                                min="0.01"
                                step="0.01"
                                placeholder="Enter amount"
                                value={transferAmount}
                                onChange={event => setTransferAmount(event.target.value)}
                                required
                            />

                            {showTransferPin && (
                                <>
                                    <label htmlFor="transfer-pin">Transaction PIN</label>
                                    <input
                                        id="transfer-pin"
                                        type="password"
                                        inputMode="numeric"
                                        maxLength={6}
                                        pattern="[0-9]{6}"
                                        placeholder="Enter your 6-digit PIN"
                                        value={transferPin}
                                        onChange={event => setTransferPin(event.target.value.replace(/\D/g, ''))}
                                        required
                                    />
                                </>
                            )}

                            {transferSuccess && <div className="deposit-success">{transferSuccess}</div>}
                            {transferError && <div className="deposit-error">{transferError}</div>}

                            <button
                                type="submit"
                                className="deposit-submit"
                                disabled={
                                    transferring ||
                                    !selectedAccountId ||
                                    !receiverAccount ||
                                    !accounts.some(account => account.status?.toUpperCase() === 'ACTIVE')
                                }
                            >
                                {transferring
                                    ? 'Processing Transfer...'
                                    : showTransferPin
                                        ? 'Confirm Transfer'
                                        : 'Continue'}
                            </button>
                        </form>
                    </section>
                )}

                {activePage === 'History' && (
                    <section className="deposit-section">
                        <div className="deposit-heading">
                            <span className="welcome-tag">ACCOUNT ACTIVITY</span>
                            <h1>Transaction History</h1>
                            <p>View all deposits, withdrawals and transfers for your account.</p>
                        </div>

                        <div className="history-account-select">
                            <label htmlFor="history-account">Select Account</label>
                            <select
                                id="history-account"
                                value={selectedAccountId}
                                onChange={event => {
                                    const accountId = event.target.value
                                    setSelectedAccountId(accountId)
                                    setTransactionTypeFilter('ALL')
                                    fetchTransactionHistory(accountId)
                                }}
                            >
                                <option value="">Choose an account</option>
                                {accounts.map(account => (
                                    <option key={account.id} value={account.id}>
                                        {account.accountNumber}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="history-filter-buttons">
                            {['ALL', 'DEPOSIT', 'WITHDRAWAL', 'TRANSFER'].map(type => (
                                <button
                                    key={type}
                                    type="button"
                                    className={`history-filter-button ${
                                        transactionTypeFilter === type ? 'active' : ''
                                    }`}
                                    onClick={() => setTransactionTypeFilter(type)}
                                >
                                    {type === 'ALL'
                                        ? 'All'
                                        : type.charAt(0) + type.slice(1).toLowerCase()}
                                </button>
                            ))}
                        </div>

                        {historyLoading ? (
                            <div className="history-message">Loading transaction history...</div>
                        ) : historyError ? (
                            <div className="deposit-error">{historyError}</div>
                        ) : transactions.length === 0 ? (
                            <div className="history-empty">
                                <div className="history-empty-icon">↻</div>
                                <h3>No transactions found</h3>
                                <p>Your transaction history will appear here.</p>
                            </div>
                        ) : (
                            <div className="transaction-table-wrapper">
                                <table className="transaction-table">
                                    <thead>
                                    <tr>
                                        <th>Transaction ID</th>
                                        <th>Type</th>
                                        <th>Amount</th>
                                        <th>Direction</th>
                                        <th>Date & Time</th>
                                        <th>Status</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {filteredTransactions.length > 0 ? (
                                        filteredTransactions.map((transaction, index) => (
                                            <tr key={`${transaction.transactionId}-${index}`}>
                                                <td className="transaction-id">{transaction.transactionId}</td>
                                                <td>{transaction.type}</td>
                                                <td className="transaction-amount">
                                                    {formatAmount(Number(transaction.amount))}
                                                </td>
                                                <td>
                                                        <span className={
                                                                  transaction.debitOrCredit?.toUpperCase() === 'CREDIT'
                                                                      ? 'transaction-credit'
                                                                      : transaction.debitOrCredit?.toUpperCase() === 'DEBIT'
                                                                          ? 'transaction-debit'
                                                                          : ''
                                                              }>
                                                            {transaction.debitOrCredit || '-'}
                                                        </span>
                                                </td>
                                                <td>
                                                    {transaction.time
                                                        ? new Date(transaction.time).toLocaleString('en-IN')
                                                        : '-'}
                                                </td>
                                                <td>
                                                        <span className={`transaction-status ${transaction.status?.toLowerCase() || ''}`}>
                                                            {transaction.status}
                                                        </span>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="6">No matching transactions found.</td>
                                        </tr>
                                    )}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                )}
            </main>
        </div>
    )
}

export default CustomerDashboard
