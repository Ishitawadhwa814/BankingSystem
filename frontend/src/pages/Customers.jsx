
import { useEffect, useState } from 'react'

function Customers() {
    const [customers, setCustomers] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        fetch('http://localhost:8080/api/customers')
            .then((response) => {
                if (!response.ok) {
                    throw new Error('Unable to fetch customers')
                }
                return response.json()
            })
            .then((data) => {
                setCustomers(data)
            })
            .catch((err) => {
                setError(err.message)
            })
            .finally(() => {
                setLoading(false)
            })
    }, [])

    if (loading) return <p>Loading customers...</p>
    if (error) return <p>{error}</p>

    return (
        <div className="customers-page">
            <div className="page-heading">
                <h1>Customers</h1>
                <p>View and manage registered bank customers.</p>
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
                    {customers.length > 0 ? (
                        customers.map((customer) => (
                            <tr key={customer.id}>
                                <td>{customer.id}</td>
                                <td>{customer.name}</td>
                                <td>{customer.contact}</td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan="3">No customers found.</td>
                        </tr>
                    )}
                    </tbody>
                </table>
            </div>
        </div>
    )
}

export default Customers
