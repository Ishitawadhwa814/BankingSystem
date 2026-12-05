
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
    const [searchType, setSearchType] = useState('accountNumber')

    const [currentPage, setCurrentPage] = useState(0)
    const [totalPages, setTotalPages] = useState(0)
    const [totalElements, setTotalElements] = useState(0)

    const pageSize = 10

    const fetchAccounts = async (page = currentPage) => {
        try {
            setLoading(true)

            const response = await fetch(
                `http://localhost:8080/api/accounts?page=${page}&size=${pageSize}`
            )

            if (!response.ok) {
                throw new Error('Unable to fetch accounts.')
            }

            const data = await response.json()

            setAccounts(data.content || [])
            setCurrentPage(data.number)
            setTotalPages(data.totalPages)
            setTotalElements(data.totalElements)
            setError('')
        } catch (err) {
            console.error('Fetch accounts error:', err)
            setError(err.message || 'Unable to fetch accounts.')
        } finally {
            setLoading(false)
        }
    }

    const fetchCustomers = async () => {
        const response = await fetch(
            'http://localhost:8080/api/customers?page=0&size=1000'
        )

        if (!response.ok) {
            throw new Error('Unable to fetch customers.')
        }

        const data = await response.json()
        setCustomers(data.content || [])
    }

    useEffect(() => {
        const loadData = async () => {
            try {
                await Promise.all([
                    fetchAccounts(0),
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

    const filteredCustomers = customers
        .filter((customer) => {
            const search = customerSearch.trim().toLowerCase()

            if (!search) return true

            return (
                String(customer.id) === search ||
                (customer.name || '').toLowerCase().includes(search)
            )
        })
        .sort((a, b) => {
            const search = customerSearch.trim().toLowerCase()

            const aExactId = String(a.id) === search
            const bExactId = String(b.id) === search

            return Number(bExactId) - Number(aExactId)
        })

    const filteredAccounts = accounts
        .filter((account) => {
            const search = searchTerm.trim().toLowerCase()

            if (!search) return true

            if (searchType === 'id') {
                return String(account.id).includes(search)
            }

            if (searchType === 'accountNumber') {
                return (account.accountNumber || '')
                    .toLowerCase()
                    .includes(search)
            }

            if (searchType === 'customerName') {
                return (account.customer?.name || '')
                    .toLowerCase()
                    .includes(search)
            }

            return true
        })
        .sort((a, b) => {
            const search = searchTerm.trim().toLowerCase()

            if (!search) return 0

            const getValue = (account) => {
                if (searchType === 'id') {
                    return String(account.id)
                }

                if (searchType === 'accountNumber') {
                    return account.accountNumber || ''
                }

                return account.customer?.name || ''
            }

            return (
                Number(getValue(b).toLowerCase() === search) -
                Number(getValue(a).toLowerCase() === search)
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

            await fetchAccounts(0)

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

                            {customerSearch && !customerId &&
                                filteredCustomers.length === 0 && (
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
                <select
                    value={searchType}
                    onChange={(e) => {
                        setSearchType(e.target.value)
                        setSearchTerm('')
                    }}
                >
                    <option value="accountNumber">Account Number</option>
                    <option value="id">Account ID</option>
                    <option value="customerName">Customer Name</option>
                </select>

                <input
                    type="text"
                    placeholder={`Search by ${
                        searchType === 'id'
                            ? 'Account ID'
                            : searchType === 'accountNumber'
                                ? 'Account Number'
                                : 'Customer Name'
                    }...`}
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

            <div className="pagination">
                <button
                    onClick={() => fetchAccounts(currentPage - 1)}
                    disabled={currentPage === 0 || loading}
                >
                    Previous
                </button>

                <span>
                    Page {totalPages === 0 ? 0 : currentPage + 1} of {totalPages}
                </span>

                <button
                    onClick={() => fetchAccounts(currentPage + 1)}
                    disabled={currentPage >= totalPages - 1 || totalPages === 0 || loading}
                >
                    Next
                </button>
            </div>

            <p>Total Accounts: {totalElements}</p>
        </div>
    )
}

export default Accounts
