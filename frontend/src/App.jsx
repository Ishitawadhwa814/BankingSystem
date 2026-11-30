
import { useState } from 'react'
import './App.css'

import Customers from './pages/Customers'
import Dashboard from './components/Dashboard'
import Accounts from './pages/Accounts'
import Transactions from './pages/Transactions'
import FailedTransactions from './pages/FailedTransactions'

function App() {
  const [activePortal, setActivePortal] = useState('Admin')
  const [activePage, setActivePage] = useState('Dashboard')

  return (
      <div>
        <div style={{ padding: '10px 20px', display: 'flex', gap: '10px' }}>
          <button onClick={() => setActivePortal('Admin')}>
            Admin Portal
          </button>

          <button onClick={() => setActivePortal('Customer')}>
            Customer Portal
          </button>
        </div>

        {activePortal === 'Admin' ? (
            <div className="admin-container">
              <aside className="sidebar">
                <div className="brand">
                  <h2>Banking</h2>
                  <span>OPERATIONS PORTAL</span>
                </div>

                <nav>
                  {['Dashboard', 'Customers', 'Accounts',
                    'Transactions', 'Failed Transactions'].map(page => (
                      <a
                          key={page}
                          className={activePage === page ? 'active' : ''}
                          onClick={() => setActivePage(page)}
                      >
                        {page}
                      </a>
                  ))}
                </nav>

                <div className="sidebar-footer">
                  <strong>Administrator</strong>
                  <span>System Admin</span>
                </div>
              </aside>

              <main className="main-content">
                <header className="topbar">
                  <span>Banking / {activePage}</span>
                  <span>Administrator</span>
                </header>

                {activePage === 'Customers' && <Customers />}
                {activePage === 'Dashboard' && <Dashboard />}
                {activePage === 'Accounts' && <Accounts />}
                {activePage === 'Transactions' && <Transactions />}
                {activePage === 'Failed Transactions' && <FailedTransactions />}
              </main>
            </div>
        ) : (
            <div>
              <h1>Customer Portal</h1>
              <p>Welcome to your banking dashboard.</p>
              <p>Customer features will be added here.</p>
            </div>
        )}
      </div>
  )
}

export default App
