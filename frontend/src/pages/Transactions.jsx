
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

    useEffect(() => {
        const controller = new AbortController()

        const fetchTransactions = async () => {
            try {

                const params = new URLSearchParams({
                    page: currentPage,
                    size: pageSize,
                    search: searchTerm.trim(),
                    status: statusFilter
                })

                const response = await fetch(
                    `http://localhost:8080/api/transactions?${params}`,
                    { signal: controller.signal }
                )

                if (!response.ok) {
                    throw new Error('Unable to fetch transactions')
                }

                const data = await response.json()

                setTransactions(data.content || [])
                setCurrentPage(data.number ?? 0)
                setTotalPages(data.totalPages ?? 0)
                setTotalElements(data.totalElements ?? 0)
                setError('')
            } catch (err) {
                if (err.name !== 'AbortError') {
                    setError(err.message || 'Something went wrong')
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false)
                }
            }
        }

        const timer = setTimeout(fetchTransactions, 300)

        return () => {
            clearTimeout(timer)
            controller.abort()
        }
    }, [currentPage, searchTerm, statusFilter])

    const handleSearchChange = (e) => {
        setSearchTerm(e.target.value)
        setCurrentPage(0)
    }

    const handleStatusChange = (e) => {
        setStatusFilter(e.target.value)
        setCurrentPage(0)
    }

    const handleClear = () => {
        setSearchTerm('')
        setStatusFilter('ALL')
        setCurrentPage(0)
    }

    if (loading && transactions.length === 0) {
        return <p>Loading transactions...</p>
    }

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
                    onChange={handleSearchChange}
                />

                <select
                    value={statusFilter}
                    onChange={handleStatusChange}
                >
                    <option value="ALL">All Transactions</option>
                    <option value="SUCCESS">Successful</option>
                    <option value="FAILED">Failed</option>
                </select>

                {(searchTerm || statusFilter !== 'ALL') && (
                    <button onClick={handleClear}>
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
                    {transactions.length > 0 ? (
                        transactions.map((transaction) => (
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
                                    {transaction.time
                                        ? new Date(transaction.time).toLocaleString('en-IN')
                                        : 'N/A'}
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan="6">
                                No matching transactions found.
                            </td>
                        </tr>
                    )}
                    </tbody>
                </table>
            </div>

            <div className="pagination">
                <button
                    onClick={() => setCurrentPage(p => p - 1)}
                    disabled={currentPage === 0 || loading}
                >
                    Previous
                </button>

                <span>
                    Page {totalPages === 0 ? 0 : currentPage + 1} of {totalPages}
                </span>

                <button
                    onClick={() => setCurrentPage(p => p + 1)}
                    disabled={currentPage >= totalPages - 1 || loading}
                >
                    Next
                </button>
            </div>

            <p className="transaction-count">
                Showing {transactions.length} on this page of {totalElements} matching transactions
            </p>
        </div>
    )
}

export default Transactions
