
import { useState } from 'react'

function Reports() {
    const [activeReport, setActiveReport] = useState(null)
    const [reportData, setReportData] = useState([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [minTransactions, setMinTransactions] = useState(5)
    const [searchValue, setSearchValue] = useState('')
    const [currentPage, setCurrentPage] = useState(0)

    const recordsPerPage = 10

    const reports = [
        {
            id: 1,
            title: 'Top 10 Accounts',
            description: 'Accounts ranked by transaction volume.'
        },
        {
            id: 2,
            title: 'Failed Transactions',
            description: 'Failed transactions grouped by reason.'
        },
        {
            id: 3,
            title: 'Daily Transaction Summary',
            description: 'Daily transaction amounts by type.'
        },
        {
            id: 4,
            title: 'High Activity Accounts',
            description: 'Accounts with more than a specified number of transactions.'
        },
        {
            id: 5,
            title: 'Customer Transaction History',
            description: 'Complete transaction history by Customer ID or Account Number.'
        }
    ]

    const reportTitles = {
        1: 'Top 10 Accounts by Transaction Volume',
        2: 'Failed Transactions Grouped by Reason',
        3: 'Daily Transaction Amount by Type',
        4: `Accounts with More Than ${minTransactions} Transactions`,
        5: 'Customer Transaction History'
    }

    const fetchReport = async (reportId) => {
        setActiveReport(reportId)
        setCurrentPage(0)
        setLoading(true)
        setError('')
        setReportData([])

        const endpoints = {
            1: '/top-accounts',
            2: '/failed-by-reason',
            3: '/daily-summary',
            4: `/high-activity?minTransactions=${encodeURIComponent(minTransactions)}`,
            5: `/customer-history?searchValue=${encodeURIComponent(searchValue.trim())}`
        }

        try {
            const response = await fetch(
                `http://localhost:8080/api/reports${endpoints[reportId]}`
            )

            if (!response.ok) {
                throw new Error('Failed to fetch report data.')
            }

            const data = await response.json()
            setReportData(data)

        } catch (err) {
            setError(
                err.message === 'Failed to fetch'
                    ? 'Unable to connect to the server.'
                    : err.message
            )
        } finally {
            setLoading(false)
        }
    }

    const handleViewReport = (reportId) => {
        setError('')
        setReportData([])
        setActiveReport(reportId)
        setCurrentPage(0)

        if (reportId === 4 || reportId === 5) {
            return
        }

        fetchReport(reportId)
    }

    const handleFilterSubmit = (e) => {
        e.preventDefault()

        if (activeReport === 4) {
            fetchReport(4)
        }

        if (activeReport === 5) {
            if (!searchValue.trim()) {
                setError('Please enter a Customer ID or Account Number.')
                return
            }

            fetchReport(5)
        }
    }

    const formatAmount = (amount) => {
        return `₹${Number(amount || 0).toLocaleString('en-IN')}`
    }

    const formatDate = (date) => {
        return date ? new Date(date).toLocaleString('en-IN') : 'N/A'
    }

    const getTableHeaders = () => {
        switch (activeReport) {
            case 1:
                return [
                    'Account Number',
                    'Customer Name',
                    'Transaction Count',
                    'Total Transaction Amount'
                ]
            case 2:
                return [
                    'Failure Reason',
                    'Failed Transaction Count',
                    'Total Failed Amount'
                ]
            case 3:
                return [
                    'Date',
                    'Transaction Type',
                    'Transaction Count',
                    'Total Amount'
                ]
            case 4:
                return [
                    'Account Number',
                    'Customer Name',
                    'Transaction Count'
                ]
            case 5:
                return [
                    'Customer Name',
                    'Account Number',
                    'Transaction ID',
                    'Type',
                    'Amount',
                    'Status',
                    'Failure Reason',
                    'Date & Time'
                ]
            default:
                return []
        }
    }

    const renderTableRow = (row, index) => {
        switch (activeReport) {
            case 1:
                return (
                    <tr key={index}>
                        <td>{row[0]}</td>
                        <td>{row[1]}</td>
                        <td>{row[2]}</td>
                        <td>{formatAmount(row[3])}</td>
                    </tr>
                )

            case 2:
                return (
                    <tr key={index}>
                        <td>{row[0] || 'Unknown'}</td>
                        <td>{row[1]}</td>
                        <td>{row[2] == null ? 'N/A' : formatAmount(row[2])}</td>
                    </tr>
                )

            case 3:
                return (
                    <tr key={index}>
                        <td>{row[0]}</td>
                        <td>{row[1]}</td>
                        <td>{row[2]}</td>
                        <td>{formatAmount(row[3])}</td>
                    </tr>
                )

            case 4:
                return (
                    <tr key={index}>
                        <td>{row[0]}</td>
                        <td>{row[1]}</td>
                        <td>{row[2]}</td>
                    </tr>
                )

            case 5:
                return (
                    <tr key={index}>
                        <td>{row[0]}</td>
                        <td>{row[1]}</td>
                        <td>{row[2]}</td>
                        <td>{row[3]}</td>
                        <td>{formatAmount(row[4])}</td>
                        <td>{row[5]}</td>
                        <td>{row[6] || 'N/A'}</td>
                        <td>{formatDate(row[7])}</td>
                    </tr>
                )

            default:
                return null
        }
    }

    const totalPages = Math.ceil(reportData.length / recordsPerPage)

    const currentRecords = reportData.slice(
        currentPage * recordsPerPage,
        (currentPage + 1) * recordsPerPage
    )

    return (
        <div className="reports-container">

            <h2>Reports & Analytics</h2>
            <p>View banking transaction reports and customer activity.</p>

            <div className="reports-grid">
                {reports.map((report) => (
                    <div className="report-card" key={report.id}>
                        <h3>{report.title}</h3>
                        <p>{report.description}</p>

                        <button onClick={() => handleViewReport(report.id)}>
                            View Report
                        </button>
                    </div>
                ))}
            </div>

            {activeReport === 4 && (
                <form
                    className="report-filter-form"
                    onSubmit={handleFilterSubmit}
                >
                    <label>Minimum transaction count</label>

                    <input
                        type="number"
                        min="0"
                        value={minTransactions}
                        onChange={(e) => setMinTransactions(e.target.value)}
                        required
                    />

                    <button type="submit" disabled={loading}>
                        {loading ? 'Loading...' : 'Apply Filter'}
                    </button>
                </form>
            )}

            {activeReport === 5 && (
                <form
                    className="report-filter-form"
                    onSubmit={handleFilterSubmit}
                >
                    <label>Customer ID / Account Number</label>

                    <input
                        type="text"
                        placeholder="Enter Customer ID or Account Number"
                        value={searchValue}
                        onChange={(e) => setSearchValue(e.target.value)}
                        required
                    />

                    <button type="submit" disabled={loading}>
                        {loading ? 'Loading...' : 'Search History'}
                    </button>
                </form>
            )}

            {activeReport !== null && (
                <div className="report-results">

                    <h2>{reportTitles[activeReport]}</h2>

                    {loading && <p>Loading report...</p>}

                    {error && (
                        <p className="error-message">{error}</p>
                    )}

                    {!loading && !error && reportData.length > 0 && (
                        <>
                            <div className="customer-table-container">
                                <table>
                                    <thead>
                                    <tr>
                                        {getTableHeaders().map((header) => (
                                            <th key={header}>{header}</th>
                                        ))}
                                    </tr>
                                    </thead>

                                    <tbody>
                                    {(activeReport === 1 ? reportData : currentRecords).map((row, index) =>
                                        renderTableRow(row, index)
                                    )}
                                    </tbody>
                                </table>
                            </div>

                            {activeReport !== 1 && totalPages > 1 && (
                                <div className="history-pagination">
                                    <span className="history-pagination-info">
                                        Showing {currentPage * recordsPerPage + 1}–
                                        {Math.min(
                                            (currentPage + 1) * recordsPerPage,
                                            reportData.length
                                        )} of {reportData.length} records
                                    </span>

                                    <div className="history-pagination-buttons">
                                        <button
                                            type="button"
                                            onClick={() => setCurrentPage(prev => Math.max(0, prev - 1))}
                                            disabled={currentPage === 0}
                                        >
                                            Previous
                                        </button>

                                        <span>
                                            Page {currentPage + 1} of {totalPages}
                                        </span>

                                        <button
                                            type="button"
                                            onClick={() => setCurrentPage(prev => Math.min(totalPages - 1, prev + 1))}
                                            disabled={currentPage >= totalPages - 1}
                                        >
                                            Next
                                        </button>
                                    </div>
                                </div>
                            )}
                        </>
                    )}

                    {!loading && !error && reportData.length === 0 && (
                        <p>No report data found.</p>
                    )}

                </div>
            )}

        </div>
    )
}

export default Reports
