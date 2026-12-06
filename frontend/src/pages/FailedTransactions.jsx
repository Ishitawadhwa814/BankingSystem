
import { useEffect, useState } from 'react'

function FailedTransactions() {
    const [transactions, setTransactions] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const [searchTerm, setSearchTerm] = useState('')
    const [reasonFilter, setReasonFilter] = useState('ALL')

    const [currentPage, setCurrentPage] = useState(0)
    const [totalPages, setTotalPages] = useState(0)
    const [totalElements, setTotalElements] = useState(0)

    const pageSize = 10

    const reasons = [
        'DUPLICATE_TRANSACTION_ID',
        'PIN_VALIDATION_FAILED',
        'ACCOUNT_NOT_FOUND',
        'ACCOUNT_INACTIVE',
        'INVALID_AMOUNT',
        'INSUFFICIENT_BALANCE',
        'SAME_ACCOUNT_NUMBER'
    ]

    useEffect(() => {
        const controller = new AbortController()

        const timer = setTimeout(async () => {
            try {
                setError('')

                const params = new URLSearchParams({
                    page: String(currentPage),
                    size: String(pageSize),
                    search: searchTerm.trim(),
                    reason: reasonFilter
                })

                const response = await fetch(
                    `http://localhost:8080/api/failed-transactions?${params.toString()}`,
                    { signal: controller.signal }
                )

                if (!response.ok) {
                    throw new Error('Unable to fetch failed transactions')
                }

                const data = await response.json()

                setTransactions(data.content || [])
                setTotalPages(data.totalPages || 0)
                setTotalElements(data.totalElements || 0)
                setCurrentPage(data.number || 0)

            } catch (err) {
                if (err.name !== 'AbortError') {
                    setError(err.message)
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false)
                }
            }
        }, 300)

        return () => {
            clearTimeout(timer)
            controller.abort()
        }
    }, [currentPage, searchTerm, reasonFilter])

    const clearFilters = () => {
        setSearchTerm('')
        setReasonFilter('ALL')
        setCurrentPage(0)
    }

    return (
        <div className="customers-page">
            <div className="page-heading">
                <h1>Failed Transactions</h1>
                <p>View unsuccessful banking transactions.</p>
            </div>

            <div className="transaction-filters">
                <input
                    type="text"
                    placeholder="Search by ID, transaction ID, error or reason..."
                    value={searchTerm}
                    onChange={(e) => {
                        setSearchTerm(e.target.value)
                        setCurrentPage(0)
                    }}
                />

                <select
                    value={reasonFilter}
                    onChange={(e) => {
                        setReasonFilter(e.target.value)
                        setCurrentPage(0)
                    }}
                >
                    <option value="ALL">All Failure Reasons</option>

                    {reasons.map((reason) => (
                        <option key={reason} value={reason}>
                            {reason.replaceAll('_', ' ')}
                        </option>
                    ))}
                </select>

                {(searchTerm || reasonFilter !== 'ALL') && (
                    <button onClick={clearFilters}>
                        Clear
                    </button>
                )}
            </div>

            {error && (
                <p className="error-message">{error}</p>
            )}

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
                    {loading ? (
                        <tr>
                            <td colSpan="5">
                                Loading failed transactions...
                            </td>
                        </tr>
                    ) : transactions.length > 0 ? (
                        transactions.map((transaction) => (
                            <tr key={transaction.id}>
                                <td>{transaction.id}</td>
                                <td>{transaction.requestTransactionId || 'N/A'}</td>
                                <td>{transaction.error || 'N/A'}</td>
                                <td>{transaction.reason || 'N/A'}</td>
                                <td>
                                    {transaction.time
                                        ? new Date(transaction.time).toLocaleString('en-IN')
                                        : 'N/A'}
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan="5">
                                No matching failed transactions found.
                            </td>
                        </tr>
                    )}
                    </tbody>
                </table>
            </div>

            <p className="transaction-count">
                Showing {transactions.length} of {totalElements} failed transactions
            </p>

            <div className="pagination-controls">
                <button
                    onClick={() => setCurrentPage(page => page - 1)}
                    disabled={currentPage === 0 || loading}
                >
                    Previous
                </button>

                <span>
                    Page {totalPages === 0 ? 0 : currentPage + 1} of {totalPages}
                </span>

                <button
                    onClick={() => setCurrentPage(page => page + 1)}
                    disabled={currentPage >= totalPages - 1 || totalPages === 0 || loading}
                >
                    Next
                </button>
            </div>
        </div>
    )
}

export default FailedTransactions
