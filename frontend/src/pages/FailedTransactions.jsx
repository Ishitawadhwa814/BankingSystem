
import { useEffect, useState } from 'react'

function FailedTransactions() {
    const [transactions, setTransactions] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        fetch('http://localhost:8080/api/failed-transactions')
            .then((response) => {
                if (!response.ok) {
                    throw new Error('Unable to fetch failed transactions')
                }
                return response.json()
            })
            .then((data) => {
                setTransactions(data)
            })
            .catch((err) => {
                setError(err.message)
            })
            .finally(() => {
                setLoading(false)
            })
    }, [])

    if (loading) return <p>Loading failed transactions...</p>
    if (error) return <p>{error}</p>

    return (
        <div className="customers-page">
            <div className="page-heading">
                <h1>Failed Transactions</h1>
                <p>View unsuccessful banking transactions.</p>
            </div>

            <div className="customer-table-container">
                <table>
                    <thead>
                    <tr>
                        <th>ID</th>
                        <th>Request Transaction ID</th>
                        <th>Error</th>
                        <th>Reason</th>
                        <th>Date & Time</th>
                    </tr>
                    </thead>

                    <tbody>
                    {transactions.map((transaction) => (
                        <tr key={transaction.id}>
                            <td>{transaction.id}</td>
                            <td>{transaction.requestTransactionId || 'N/A'}</td>
                            <td>{transaction.error}</td>
                            <td>{transaction.reason}</td>
                            <td>
                                {transaction.time
                                    ? new Date(transaction.time).toLocaleString('en-IN')
                                    : 'N/A'}
                            </td>
                        </tr>
                    ))}

                    {transactions.length === 0 && (
                        <tr>
                            <td colSpan="5">No failed transactions found.</td>
                        </tr>
                    )}
                    </tbody>
                </table>
            </div>
        </div>
    )
}

export default FailedTransactions
