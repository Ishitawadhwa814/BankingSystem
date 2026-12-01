
import { useEffect, useState } from 'react'

function Transactions() {
    const [transactions, setTransactions] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const [searchTerm, setSearchTerm] = useState('')
    const [statusFilter, setStatusFilter] = useState('ALL')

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

    const filteredTransactions = transactions.filter((transaction) => {
        const search = searchTerm.trim().toLowerCase()

        const matchesSearch =
            (transaction.transactionId || '').toLowerCase().includes(search) ||
            (transaction.accountNumber || '').toLowerCase().includes(search) ||
            (transaction.type || '').toLowerCase().includes(search) ||
            (transaction.status || '').toLowerCase().includes(search)

        const matchesStatus =
            statusFilter === 'ALL' ||
            transaction.status?.toUpperCase() === statusFilter

        return matchesSearch && matchesStatus
    })

    if (loading) return <p>Loading transactions...</p>
    if (error) return <p>{error}</p>

    return (
        <div className="customers-page">
            <div className="page-heading">
                <h1>Transactions</h1>
                <p>View and manage banking transactions.</p>
            </div>

            <div className="transaction-filters">
                <input
                    type="text"
                    placeholder="Search by transaction ID, account number or type..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />

                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                >
                    <option value="ALL">All Transactions</option>
                    <option value="SUCCESS">Successful</option>
                    <option value="FAILED">Failed</option>
                </select>

                {(searchTerm || statusFilter !== 'ALL') && (
                    <button
                        onClick={() => {
                            setSearchTerm('')
                            setStatusFilter('ALL')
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
                        <th>Transaction ID</th>
                        <th>Account Number</th>
                        <th>Type</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Date & Time</th>
                    </tr>
                    </thead>

                    <tbody>
                    {filteredTransactions.length > 0 ? (
                        filteredTransactions.map((transaction) => (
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
                        ))
                    ) : (
                        <tr>
                            <td colSpan="6">No matching transactions found.</td>
                        </tr>
                    )}
                    </tbody>
                </table>
            </div>

            <p className="transaction-count">
                Showing {filteredTransactions.length} of {transactions.length} transactions
            </p>
        </div>
    )
}

export default Transactions
