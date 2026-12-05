
import { useEffect, useState } from 'react'

function Customers() {
    const [customers, setCustomers] = useState([])

    const [name, setName] = useState('')
    const [contact, setContact] = useState('')

    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const [showForm, setShowForm] = useState(false)
    const [saving, setSaving] = useState(false)

    const [message, setMessage] = useState('')
    const [messageType, setMessageType] = useState('')

    const [searchTerm, setSearchTerm] = useState('')
    const [searchType, setSearchType] = useState('name')

    const [currentPage, setCurrentPage] = useState(0)
    const [totalPages, setTotalPages] = useState(0)
    const [totalElements, setTotalElements] = useState(0)

    const [createdCustomer, setCreatedCustomer] = useState(null)

    const pageSize = 10

    const fetchCustomers = async (page = currentPage) => {
        try {
            setLoading(true)

            const response = await fetch(
                `http://localhost:8080/api/customers?page=${page}&size=${pageSize}`
            )

            if (!response.ok) {
                throw new Error('Unable to fetch customers.')
            }

            const data = await response.json()

            setCustomers(data.content || [])
            setCurrentPage(data.number)
            setTotalPages(data.totalPages)
            setTotalElements(data.totalElements)
            setError('')
        } catch (err) {
            console.error('Fetch customers error:', err)
            setError(err.message || 'Unable to fetch customers.')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchCustomers(0)
    }, [])

    const filteredCustomers = customers
        .filter((customer) => {
            const search = searchTerm.trim().toLowerCase()

            if (!search) return true

            if (searchType === 'id') {
                return String(customer.id).includes(search)
            }

            if (searchType === 'name') {
                return (customer.name || '').toLowerCase().includes(search)
            }

            if (searchType === 'contact') {
                return (customer.contact || '').includes(search)
            }

            return true
        })
        .sort((a, b) => {
            const search = searchTerm.trim().toLowerCase()

            if (!search) return 0

            const getValue = (customer) => {
                if (searchType === 'id') {
                    return String(customer.id)
                }

                if (searchType === 'name') {
                    return customer.name || ''
                }

                return customer.contact || ''
            }

            return (
                Number(getValue(b).toLowerCase() === search) -
                Number(getValue(a).toLowerCase() === search)
            )
        })

    const handleAddCustomer = async (e) => {
        e.preventDefault()

        setMessage('')
        setMessageType('')
        setCreatedCustomer(null)

        const trimmedName = name.trim()

        if (!trimmedName) {
            setMessage('Please enter customer name.')
            setMessageType('error')
            return
        }

        if (!/^\d{10}$/.test(contact)) {
            setMessage('Please enter a valid 10-digit contact number.')
            setMessageType('error')
            return
        }

        setSaving(true)

        try {
            const response = await fetch(
                'http://localhost:8080/api/customers',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        name: trimmedName,
                        contact
                    })
                }
            )

            if (!response.ok) {
                const errorText = await response.text()
                throw new Error(errorText || 'Unable to create customer.')
            }

            const data = await response.json()

            setCreatedCustomer(data)

            setName('')
            setContact('')
            setShowForm(false)
            setSearchTerm('')
            setSearchType('name')

            await fetchCustomers(0)

            setMessage('Customer created successfully.')
            setMessageType('success')
        } catch (err) {
            console.error('Add customer error:', err)

            setMessage(
                err.message === 'Failed to fetch'
                    ? 'Unable to connect to the server. Please try again.'
                    : err.message || 'Something went wrong while creating the customer.'
            )

            setMessageType('error')
        } finally {
            setSaving(false)
        }
    }

    const copyText = async (value) => {
        try {
            await navigator.clipboard.writeText(String(value ?? ''))
            setMessage('Copied successfully.')
            setMessageType('success')
        } catch {
            setMessage('Unable to copy details.')
            setMessageType('error')
        }
    }

    const copyAccountDetails = async () => {
        if (!createdCustomer) return

        const details = [
            `Customer Name: ${createdCustomer.customerName}`,
            `Customer ID: ${createdCustomer.customerId}`,
            `Account Number: ${createdCustomer.accountNumber}`,
            `Activation Code: ${createdCustomer.activationCode}`
        ].join('\n')

        await copyText(details)
    }

    if (loading) {
        return <p>Loading customers...</p>
    }

    return (
        <div className="customers-page">
            <div className="page-heading">
                <h1>Customers</h1>
                <p>View and manage bank customers.</p>
            </div>

            <button
                className="add-customer-toggle"
                onClick={() => {
                    setShowForm(!showForm)
                    setMessage('')
                    setMessageType('')
                    setCreatedCustomer(null)
                }}
            >
                {showForm ? 'Cancel' : '+ Add Customer'}
            </button>

            {showForm && (
                <form
                    onSubmit={handleAddCustomer}
                    className="add-customer-form"
                >
                    <h3>Create New Customer</h3>

                    <div className="customer-form-fields">
                        <input
                            type="text"
                            placeholder="Customer Name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />

                        <input
                            type="tel"
                            placeholder="10-digit Contact Number"
                            value={contact}
                            onChange={(e) => {
                                setContact(e.target.value.replace(/\D/g, '').slice(0, 10))
                            }}
                            maxLength="10"
                            required
                        />

                        <button type="submit" disabled={saving}>
                            {saving ? 'Saving...' : 'Create Customer'}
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

            {createdCustomer && (
                <div className="created-customer-details">
                    <div className="created-details-header">
                        <div>
                            <span className="created-success-tag">
                                CUSTOMER CREATED
                            </span>
                            <h3>Customer Details</h3>
                            <p>Save these details for future reference.</p>
                        </div>

                        <button
                            className="details-close-button"
                            onClick={() => setCreatedCustomer(null)}
                        >
                            ×
                        </button>
                    </div>

                    <div className="created-customer-info">
                        <div>
                            <span>Customer Name</span>
                            <strong>{createdCustomer.customerName}</strong>
                        </div>

                        <div>
                            <span>Customer ID</span>
                            <strong>{createdCustomer.customerId}</strong>
                        </div>
                    </div>

                    <div className="credential-grid">
                        <div className="credential-card">
                            <span className="credential-label">
                                ACCOUNT NUMBER
                            </span>

                            <strong>{createdCustomer.accountNumber}</strong>

                            <button
                                onClick={() => copyText(createdCustomer.accountNumber)}
                            >
                                Copy Account Number
                            </button>
                        </div>

                        <div className="credential-card activation-code-card">
                            <span className="credential-label">
                                ACTIVATION CODE
                            </span>

                            <strong>{createdCustomer.activationCode}</strong>

                            <button
                                onClick={() => copyText(createdCustomer.activationCode)}
                            >
                                Copy Activation Code
                            </button>
                        </div>
                    </div>

                    <div className="activation-note">
                        Keep the activation code secure. It may be required when activating the customer account.
                    </div>

                    <div className="created-details-actions">
                        <button
                            className="copy-all-button"
                            onClick={copyAccountDetails}
                        >
                            Copy All Details
                        </button>

                        <button
                            className="close-details-button"
                            onClick={() => setCreatedCustomer(null)}
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}

            <div className="customer-search">
                <select
                    value={searchType}
                    onChange={(e) => {
                        setSearchType(e.target.value)
                        setSearchTerm('')
                    }}
                >
                    <option value="name">Customer Name</option>
                    <option value="id">Customer ID</option>
                    <option value="contact">Contact Number</option>
                </select>

                <input
                    type="text"
                    placeholder={`Search by ${
                        searchType === 'id'
                            ? 'Customer ID'
                            : searchType === 'name'
                                ? 'Customer Name'
                                : 'Contact Number'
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
                        <th>Customer Name</th>
                        <th>Contact Number</th>
                    </tr>
                    </thead>

                    <tbody>
                    {filteredCustomers.length > 0 ? (
                        filteredCustomers.map((customer) => (
                            <tr key={customer.id}>
                                <td>{customer.id}</td>
                                <td>{customer.name}</td>
                                <td>{customer.contact}</td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan="3">
                                No matching customers found.
                            </td>
                        </tr>
                    )}
                    </tbody>
                </table>
            </div>

            <div className="pagination">
                <button
                    onClick={() => fetchCustomers(currentPage - 1)}
                    disabled={currentPage === 0 || loading}
                >
                    Previous
                </button>

                <span>
                    Page {totalPages === 0 ? 0 : currentPage + 1} of {totalPages}
                </span>

                <button
                    onClick={() => fetchCustomers(currentPage + 1)}
                    disabled={currentPage >= totalPages - 1 || totalPages === 0 || loading}
                >
                    Next
                </button>
            </div>

            <p>Total Customers: {totalElements}</p>
        </div>
    )
}

export default Customers
