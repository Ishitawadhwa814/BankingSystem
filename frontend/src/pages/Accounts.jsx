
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
    const [updatingAccountId, setUpdatingAccountId] = useState(null)

    const [searchTerm, setSearchTerm] = useState('')
    const [searchType, setSearchType] = useState('accountNumber')
    const [statusFilter, setStatusFilter] = useState('ALL')

    const [currentPage, setCurrentPage] = useState(0)
    const [totalPages, setTotalPages] = useState(0)
    const [totalElements, setTotalElements] = useState(0)

    const pageSize = 10

    const fetchAccounts = async (page = currentPage) => {
        try {
            const params = new URLSearchParams({
                page: String(page),
                size: String(pageSize),
                search: searchTerm.trim(),
                searchType,
                statusFilter
            })

            const response = await fetch(
                `http://localhost:8080/api/accounts?${params.toString()}`,
                {
                    credentials: 'include'
                }
            )

            if (!response.ok) {
                const errorText = await response.text()
                throw new Error(`Status: ${response.status} - ${errorText}`)
            }

            const data = await response.json()

            setAccounts(data.content || [])
            setCurrentPage(data.number ?? page)
            setTotalPages(data.totalPages ?? 0)
            setTotalElements(data.totalElements ?? 0)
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
            'http://localhost:8080/api/customers?page=0&size=1000',
            {
                credentials: 'include'
            }
        )

        if (!response.ok) {
            throw new Error('Unable to fetch customers.')
        }

        const data = await response.json()
        setCustomers(data.content || [])
    }

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchAccounts(currentPage)
        }, 300)

        return () => clearTimeout(timer)
    }, [currentPage, searchTerm, searchType, statusFilter])

    useEffect(() => {
        const loadCustomers = async () => {
            try {
                await fetchCustomers()
            } catch (err) {
                console.error('Loading customers error:', err)
                setError(err.message || 'Unable to fetch customers.')
            }
        }

        loadCustomers()
    }, [])

    const filteredCustomers = customers
        .filter((customer) => {
            const search = customerSearch.trim().toLowerCase()

            if (!search) return true

            return (
                String(customer.id).includes(search) ||
                (customer.name || '').toLowerCase().includes(search)
            )
        })
        .sort((a, b) => {
            const search = customerSearch.trim().toLowerCase()

            const aExactId = String(a.id) === search
            const bExactId = String(b.id) === search

            return Number(bExactId) - Number(aExactId)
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
                    method: 'POST',
                    credentials: 'include'
                }
            )

            if (!response.ok) {
                const errorText = await response.text()
                throw new Error(
                    errorText || `Unable to create account. Error: ${response.status}`
                )
            }

            setCustomerId('')
            setCustomerSearch('')
            setShowForm(false)
            setCurrentPage(0)

            await fetchAccounts(0)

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

    const handleToggleStatus = async (account) => {
        const newStatus =
            account.status?.toUpperCase() === 'ACTIVE'
                ? 'INACTIVE'
                : 'ACTIVE'

        setUpdatingAccountId(account.id)
        setMessage('')
        setMessageType('')

        try {
            const response = await fetch(
                `http://localhost:8080/api/accounts/admin/${account.id}/status?status=${newStatus}`,
                {
                    method: 'PUT',
                    credentials: 'include'
                }
            )

            if (!response.ok) {
                const errorText = await response.text()
                throw new Error(errorText || 'Unable to update account status.')
            }

            const updatedAccount = await response.json()

            if (statusFilter === 'ALL' || updatedAccount.status?.toUpperCase() === statusFilter) {
                setAccounts((previousAccounts) =>
                    previousAccounts.map((item) =>
                        item.id === account.id ? updatedAccount : item
                    )
                )
            } else {
                await fetchAccounts(currentPage)
            }

            setMessage(`Account ${newStatus.toLowerCase()} successfully.`)
            setMessageType('success')
        } catch (err) {
            console.error('Update account status error:', err)
            setMessage(err.message || 'Unable to update account status.')
            setMessageType('error')
        } finally {
            setUpdatingAccountId(null)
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
                    value={statusFilter}
                    onChange={(e) => {
                        setStatusFilter(e.target.value)
                        setCurrentPage(0)
                    }}
                >
                    <option value="ALL">All Accounts</option>
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                </select>

                <select
                    value={searchType}
                    onChange={(e) => {
                        setSearchType(e.target.value)
                        setSearchTerm('')
                        setCurrentPage(0)
                    }}
                >
                    <option value="accountNumber">Account Number</option>
                    <option value="id">Account ID</option>
                </select>

                <input
                    type="text"
                    placeholder={`Search by ${
                        searchType === 'id'
                            ? 'Account ID'
                            : 'Account Number'
                    }...`}
                    value={searchTerm}
                    onChange={(e) => {
                        setSearchTerm(e.target.value)
                        setCurrentPage(0)
                    }}
                />

                {searchTerm && (
                    <button
                        onClick={() => {
                            setSearchTerm('')
                            setCurrentPage(0)
                        }}
                    >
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
                        <th>Action</th>
                    </tr>
                    </thead>

                    <tbody>
                    {accounts.length > 0 ? (
                        accounts.map((account) => (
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
                                <td>
                                    <button
                                        className="status-toggle-button"
                                        onClick={() => handleToggleStatus(account)}
                                        disabled={updatingAccountId === account.id}
                                    >
                                        {updatingAccountId === account.id
                                            ? 'Updating...'
                                            : account.status?.toUpperCase() === 'ACTIVE'
                                                ? 'Deactivate'
                                                : 'Activate'}
                                    </button>
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan="6">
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
