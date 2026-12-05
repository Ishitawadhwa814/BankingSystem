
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

    useEffect(() => {
        setLoading(true)
        setError('')

        fetch(`http://localhost:8080/api/failed-transactions?page=${currentPage}&size=${pageSize}`)
            .then((response) => {
                if (!response.ok) {
                    throw new Error('Unable to fetch failed transactions')
                }
                return response.json()
            })
            .then((data) => {
                setTransactions(data.content || [])
                setTotalPages(data.totalPages || 0)
                setTotalElements(data.totalElements || 0)
            })
            .catch((err) => {
                setError(err.message)
            })
            .finally(() => {
                setLoading(false)
            })
    }, [currentPage])

    const filteredTransactions = transactions.filter((transaction) => {
        const search = searchTerm.trim().toLowerCase()

        const isNumericSearch = /^\d+$/.test(search)

        const matchesSearch = search === ''
            ? true
            : isNumericSearch
                ? String(transaction.id) === search
                : (
                    (transaction.requestTransactionId || '').toLowerCase().includes(search) ||
                    (transaction.error || '').toLowerCase().includes(search) ||
                    (transaction.reason || '').toLowerCase().includes(search)
                )

        const matchesReason =
            reasonFilter === 'ALL' ||
            transaction.reason === reasonFilter

        return matchesSearch && matchesReason
    })

    const reasons = [
        ...new Set(
            transactions
                .map((transaction) => transaction.reason)
                .filter(Boolean)
        )
    ]

    if (loading) return <p>Loading failed transactions...</p>
    if (error) return <p>{error}</p>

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
                    onChange={(e) => setSearchTerm(e.target.value)}
                />

                <select
                    value={reasonFilter}
                    onChange={(e) => setReasonFilter(e.target.value)}
                >
                    <option value="ALL">All Failure Reasons</option>

                    {reasons.map((reason) => (
                        <option key={reason} value={reason}>
                            {reason}
                        </option>
                    ))}
                </select>

                {(searchTerm || reasonFilter !== 'ALL') && (
                    <button
                        onClick={() => {
                            setSearchTerm('')
                            setReasonFilter('ALL')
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
                        <th>Request Transaction ID</th>
                        <th>Error</th>
                        <th>Reason</th>
                        <th>Date & Time</th>
                    </tr>
                    </thead>

                    <tbody>
                    {filteredTransactions.length > 0 ? (
                        filteredTransactions.map((transaction) => (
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
                Showing {filteredTransactions.length} of {totalElements} failed transactions
            </p>

            <div className="pagination-controls">
                <button
                    onClick={() => setCurrentPage((page) => page - 1)}
                    disabled={currentPage === 0}
                >
                    Previous
                </button>

                <span>
                    Page {totalPages === 0 ? 0 : currentPage + 1} of {totalPages}
                </span>

                <button
                    onClick={() => setCurrentPage((page) => page + 1)}
                    disabled={currentPage >= totalPages - 1 || totalPages === 0}
                >
                    Next
                </button>
            </div>
        </div>
    )
}

export default FailedTransactions
