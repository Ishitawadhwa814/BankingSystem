
import { useEffect, useState } from 'react'

function Accounts() {
    const [accounts, setAccounts] = useState([])
    const [customers, setCustomers] = useState([])

    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const [showForm, setShowForm] = useState(false)
    const [customerSearch, setCustomerSearch] = useState('')
    const [customerId, setCustomerId] = useState('')

    const [message, setMessage] = useState('')
    const [messageType, setMessageType] = useState('')
    const [saving, setSaving] = useState(false)

    const [searchTerm, setSearchTerm] = useState('')

    const fetchAccounts = async () => {
        const response = await fetch('http://localhost:8080/api/accounts')

        if (!response.ok) {
            throw new Error('Unable to fetch accounts.')
        }

        const data = await response.json()
        setAccounts(data)
    }

    const fetchCustomers = async () => {
        const response = await fetch('http://localhost:8080/api/customers')

        if (!response.ok) {
            throw new Error('Unable to fetch customers.')
        }

        const data = await response.json()
        setCustomers(data)
    }

    useEffect(() => {
        const loadData = async () => {
            try {
                await Promise.all([
                    fetchAccounts(),
                    fetchCustomers()
                ])
            } catch (err) {
                console.error('Loading error:', err)
                setError(err.message)
            } finally {
                setLoading(false)
            }
        }

        loadData()
    }, [])

    const filteredCustomers = customers.filter((customer) => {
        const search = customerSearch.trim().toLowerCase()

        return (
            customer.name?.toLowerCase().includes(search) ||
            String(customer.id).includes(search)
        )
    })

    const filteredAccounts = accounts.filter((account) => {
        const search = searchTerm.trim().toLowerCase()

        return (
            String(account.id).toLowerCase().includes(search) ||
            (account.accountNumber || '').toLowerCase().includes(search) ||
            (account.customer?.name || '').toLowerCase().includes(search)
        )
    })

    const handleAddAccount = async (e) => {
        e.preventDefault()

        setMessage('')
        setMessageType('')

        if (!customerId) {
            setMessage('Please select a customer.')
            setMessageType('error')
            return
        }

        setSaving(true)

        try {
            const response = await fetch(
                `http://localhost:8080/api/accounts?customerId=${encodeURIComponent(customerId)}`,
                {
                    method: 'POST'
                }
            )

            if (!response.ok) {
                const errorText = await response.text()

                throw new Error(
                    errorText || `Unable to create account. Error: ${response.status}`
                )
            }

            await fetchAccounts()

            setCustomerId('')
            setCustomerSearch('')
            setShowForm(false)

            setMessage('Account created successfully.')
            setMessageType('success')

        } catch (err) {
            console.error('Add account error:', err)

            setMessage(
                err.message === 'Failed to fetch'
                    ? 'Unable to connect to the server. Please try again.'
                    : err.message || 'Something went wrong while creating the account.'
            )

            setMessageType('error')

        } finally {
            setSaving(false)
        }
    }

    if (loading) {
        return <p>Loading accounts...</p>
    }

    return (
        <div className="customers-page">

            <div className="page-heading">
                <h1>Accounts</h1>
                <p>View and manage bank accounts.</p>
            </div>

            <button
                className="add-customer-toggle"
                onClick={() => {
                    setShowForm(!showForm)
                    setMessage('')
                    setMessageType('')
                }}
            >
                {showForm ? 'Cancel' : '+ Add Account'}
            </button>

            {showForm && (
                <form
                    onSubmit={handleAddAccount}
                    className="add-customer-form"
                >
                    <h3>Create New Account</h3>

                    <div className="customer-form-fields">
                        <div className="customer-search-field">
                            <input
                                type="text"
                                placeholder="Search customer by name or ID"
                                value={customerSearch}
                                onChange={(e) => {
                                    setCustomerSearch(e.target.value)
                                    setCustomerId('')
                                }}
                            />

                            <select
                                value={customerId}
                                onChange={(e) => {
                                    setCustomerId(e.target.value)
                                }}
                                required
                            >
                                <option value="">Select Customer</option>

                                {filteredCustomers.map((customer) => (
                                    <option
                                        key={customer.id}
                                        value={customer.id}
                                    >
                                        {customer.name} (ID: {customer.id})
                                    </option>
                                ))}
                            </select>

                            {customerSearch && !customerId && filteredCustomers.length === 0 && (
                                <p className="error-message">
                                    No matching customers found.
                                </p>
                            )}
                        </div>

                        <button type="submit" disabled={saving}>
                            {saving ? 'Saving...' : 'Create Account'}
                        </button>
                    </div>
                </form>
            )}

            {message && (
                <p className={
                       messageType === 'success'
                           ? 'success-message'
                           : 'error-message'
                   }>
                    {message}
                </p>
            )}

            {error && (
                <p className="error-message">{error}</p>
            )}

            <div className="customer-search">
                <input
                    type="text"
                    placeholder="Search by account ID, account number or customer name..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />

                {searchTerm && (
                    <button onClick={() => setSearchTerm('')}>
                        Clear
                    </button>
                )}
            </div>

            <div className="customer-table-container">
                <table>
                    <thead>
                    <tr>
                        <th>ID</th>
                        <th>Account Number</th>
                        <th>Customer</th>
                        <th>Balance</th>
                        <th>Status</th>
                    </tr>
                    </thead>

                    <tbody>
                    {filteredAccounts.length > 0 ? (
                        filteredAccounts.map((account) => (
                            <tr key={account.id}>
                                <td>{account.id}</td>
                                <td>{account.accountNumber}</td>
                                <td>{account.customer?.name ?? 'N/A'}</td>
                                <td>
                                    ₹{Number(account.balance).toLocaleString('en-IN')}
                                </td>
                                <td>
                                        <span className={`status ${
                                            account.status?.toUpperCase() === 'ACTIVE'
                                                ? 'success'
                                                : 'pending'
                                        }`}>
                                            {account.status}
                                        </span>
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan="5">
                                No matching accounts found.
                            </td>
                        </tr>
                    )}
                    </tbody>
                </table>
            </div>

        </div>
    )
}

export default Accounts
