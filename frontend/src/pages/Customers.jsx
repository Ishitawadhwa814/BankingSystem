
import { useEffect, useState } from 'react'

function Customers() {
    const [customers, setCustomers] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const [showForm, setShowForm] = useState(false)
    const [name, setName] = useState('')
    const [contact, setContact] = useState('')
    const [message, setMessage] = useState('')
    const [messageType, setMessageType] = useState('')
    const [saving, setSaving] = useState(false)

    const [searchTerm, setSearchTerm] = useState('')

    const fetchCustomers = async () => {
        try {
            const response = await fetch(
                'http://localhost:8080/api/customers'
            )

            if (!response.ok) {
                throw new Error('Unable to fetch customers.')
            }

            const data = await response.json()
            setCustomers(data)
            setError('')
        } catch (err) {
            console.error('Fetch customers error:', err)
            setError(
                err.message || 'Something went wrong while fetching customers.'
            )
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchCustomers()
    }, [])

    const handleAddCustomer = async (e) => {
        e.preventDefault()

        setMessage('')
        setMessageType('')

        if (!name.trim()) {
            setMessage('Customer name cannot be empty.')
            setMessageType('error')
            return
        }

        if (!/^\d{10}$/.test(contact)) {
            setMessage('Contact number must be exactly 10 digits.')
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
                        name: name.trim(),
                        contact: contact
                    })
                }
            )

            if (!response.ok) {
                const errorText = await response.text()

                throw new Error(
                    errorText || `Unable to add customer. Error: ${response.status}`
                )
            }

            setName('')
            setContact('')
            setShowForm(false)

            setMessage('Customer added successfully.')
            setMessageType('success')

            await fetchCustomers()

        } catch (err) {
            console.error('Add customer error:', err)

            setMessage(
                err.message === 'Failed to fetch'
                    ? 'Unable to connect to the server. Please try again.'
                    : err.message || 'Something went wrong while adding customer.'
            )

            setMessageType('error')

        } finally {
            setSaving(false)
        }
    }

    const filteredCustomers = customers.filter((customer) => {
        const search = searchTerm.toLowerCase().trim()

        return (
            String(customer.id).toLowerCase().includes(search) ||
            (customer.name || '').toLowerCase().includes(search) ||
            (customer.contact || '').toLowerCase().includes(search)
        )
    })

    if (loading) {
        return <p>Loading customers...</p>
    }

    return (
        <div className="customers-page">

            <div className="page-heading">
                <h1>Customers</h1>
                <p>View and manage registered bank customers.</p>
            </div>

            <button
                className="add-customer-toggle"
                onClick={() => {
                    setShowForm(!showForm)
                    setMessage('')
                    setMessageType('')
                }}
            >
                {showForm ? 'Cancel' : '+ Add Customer'}
            </button>

            {showForm && (
                <form
                    onSubmit={handleAddCustomer}
                    className="add-customer-form"
                >
                    <h3>Add New Customer</h3>

                    <div className="customer-form-fields">

                        <input
                            type="text"
                            placeholder="Customer Name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />

                        <input
                            type="text"
                            placeholder="10-digit Contact Number"
                            value={contact}
                            onChange={(e) =>
                                setContact(
                                    e.target.value
                                        .replace(/\D/g, '')
                                        .slice(0, 10)
                                )
                            }
                            maxLength="10"
                            inputMode="numeric"
                            required
                        />

                        <button type="submit" disabled={saving}>
                            {saving ? 'Saving...' : 'Save Customer'}
                        </button>

                    </div>
                </form>
            )}

            {message && (
                <p className={messageType === 'success' ? 'success-message' : 'error-message'}>
                    {message}
                </p>
            )}

            {error && (
                <p className="error-message">{error}</p>
            )}

            <div className="customer-search">
                <input
                    type="text"
                    placeholder="Search by customer ID, name or contact..."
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
                        <th>Customer ID</th>
                        <th>Name</th>
                        <th>Contact</th>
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

        </div>
    )
}

export default Customers
