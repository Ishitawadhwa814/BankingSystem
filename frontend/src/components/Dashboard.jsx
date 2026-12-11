import { useCallback, useEffect, useState } from 'react'

function Dashboard() {
    const [stats, setStats] = useState({
        totalCustomers: 0,
        totalAccounts: 0,
        totalTransactions: 0,
        failedTransactions: 0
    })

    const [loading, setLoading] = useState(true)
    const [refreshing, setRefreshing] = useState(false)
    const [hasLoaded, setHasLoaded] = useState(false)
    const [error, setError] = useState('')

    const fetchStats = useCallback(async (isRefresh = false) => {
        if (isRefresh) {
            setRefreshing(true)
        } else {
            setLoading(true)
        }

        setError('')

        try {
            const response = await fetch(
                'http://localhost:8080/api/dashboard/stats',
                {
                    credentials: 'include'
                }
            )

            if (!response.ok) {
                throw new Error('Unable to fetch dashboard statistics')
            }

            const data = await response.json()

            setStats({
                totalCustomers: Number(data.totalCustomers) || 0,
                totalAccounts: Number(data.totalAccounts) || 0,
                totalTransactions: Number(data.totalTransactions) || 0,
                failedTransactions: Number(data.failedTransactions) || 0
            })

            setHasLoaded(true)

        } catch (err) {
            setError(
                err.message || 'Something went wrong. Please try again.'
            )
        } finally {
            setLoading(false)
            setRefreshing(false)
        }
    }, [])

    useEffect(() => {
        fetchStats()
    }, [fetchStats])

    const cards = [
        {
            title: 'Total Customers',
            value: stats.totalCustomers,
            className: 'customers'
        },
        {
            title: 'Total Accounts',
            value: stats.totalAccounts,
            className: 'accounts'
        },
        {
            title: 'Total Transactions',
            value: stats.totalTransactions,
            className: 'transactions'
        },
        {
            title: 'Failed Transactions',
            value: stats.failedTransactions,
            className: 'failed'
        }
    ]

    if (loading && !hasLoaded) {
        return (
            <div className="dashboard-message" role="status">
                Loading dashboard statistics...
            </div>
        )
    }

    if (error && !hasLoaded) {
        return (
            <div className="dashboard-error">
                <p>{error}</p>
                <button onClick={() => fetchStats()}>
                    Retry
                </button>
            </div>
        )
    }

    return (
        <div className="dashboard-page">
            <div className="dashboard-heading">
                <div className="page-heading">
                    <h1>Dashboard</h1>
                    <p>Overview of banking operations.</p>
                </div>

                <button
                    className="refresh-button"
                    onClick={() => fetchStats(true)}
                    disabled={refreshing}
                >
                    {refreshing ? 'Refreshing...' : 'Refresh'}
                </button>
            </div>

            {error && (
                <div className="error-message" role="alert">
                    {error}. Showing previously loaded statistics.
                </div>
            )}

            <div className="stats">
                {cards.map((card) => (
                    <div
                        className={`stat-card ${card.className}`}
                        key={card.title}
                    >
                        <h3>{card.title}</h3>
                        <h1>
                            {card.value.toLocaleString('en-IN')}
                        </h1>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default Dashboard