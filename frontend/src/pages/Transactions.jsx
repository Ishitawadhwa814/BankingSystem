
import { useEffect, useState } from 'react'

function Transactions() {
    const [transactions, setTransactions] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const [searchTerm, setSearchTerm] = useState('')
    const [statusFilter, setStatusFilter] = useState('ALL')

    const [currentPage, setCurrentPage] = useState(0)
    const [totalPages, setTotalPages] = useState(0)
    const [totalElements, setTotalElements] = useState(0)

    const pageSize = 10

    const fetchTransactions = async (page = 0) => {
        try {
            setLoading(true)

            const response = await fetch(
                `http://localhost:8080/api/transactions?page=${page}&size=${pageSize}`
            )

            if (!response.ok) {
                throw new Error('Unable to fetch transactions')
            }

            const data = await response.json()

            setTransactions(data.content || [])
            setCurrentPage(data.number)
            setTotalPages(data.totalPages)
            setTotalElements(data.totalElements)
            setError('')
        } catch (err) {
            setError(err.message || 'Something went wrong')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchTransactions(0)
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
                                    {transaction.time ? new Date(transaction.time).toLocaleString('en-IN') : 'N/A'}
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

            <div className="pagination">
                <button
                    onClick={() => fetchTransactions(currentPage - 1)}
                    disabled={currentPage === 0 || loading}
                >
                    Previous
                </button>

                <span>
                    Page {totalPages === 0 ? 0 : currentPage + 1} of {totalPages}
                </span>

                <button
                    onClick={() => fetchTransactions(currentPage + 1)}
                    disabled={currentPage >= totalPages - 1 || loading}
                >
                    Next
                </button>
            </div>

            <p className="transaction-count">
                Showing {filteredTransactions.length} of {totalElements} transactions
            </p>
        </div>
    )
}

export default Transactions
