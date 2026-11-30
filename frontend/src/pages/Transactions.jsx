
import { useEffect, useState } from 'react'

function Transactions() {
    const [transactions, setTransactions] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        fetch('http://localhost:8080/api/transactions')
            .then((response) => {
                if (!response.ok) {
                    throw new Error('Unable to fetch transactions')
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

    if (loading) return <p>Loading transactions...</p>
    if (error) return <p>{error}</p>

    return (
        <div className="customers-page">
            <div className="page-heading">
                <h1>Transactions</h1>
                <p>View all banking transactions.</p>
            </div>

            <div className="customer-table-container">
                <table>
                    <thead>
                    <tr>
                        <th>Transaction ID</th>
                        <th>Account Number</th>
                        <th>Type</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Date & Time</th>
                    </tr>
                    </thead>

                    <tbody>
                    {transactions.map((transaction) => (
                        <tr key={transaction.transactionId}>
                            <td>{transaction.transactionId}</td>
                            <td>{transaction.accountNumber}</td>
                            <td>{transaction.type}</td>
                            <td>
                                ₹{Number(transaction.amount).toLocaleString('en-IN')}
                            </td>
                            <td>
                                    <span className={`status ${
                                        transaction.status?.toUpperCase() === 'SUCCESS'
                                            ? 'success'
                                            : 'failed'
                                    }`}>
                                        {transaction.status}
                                    </span>
                            </td>
                            <td>
                                {new Date(transaction.time).toLocaleString('en-IN')}
                            </td>
                        </tr>
                    ))}

                    {transactions.length === 0 && (
                        <tr>
                            <td colSpan="6">No transactions found.</td>
                        </tr>
                    )}
                    </tbody>
                </table>
            </div>
        </div>
    )
}

export default Transactions
