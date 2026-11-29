
import './App.css'
import Customers from './pages/Customers'

function App() {
  return (
      <div className="admin-container">
        <aside className="sidebar">
          <div className="brand">
            <h2>Banking</h2>
            <span>OPERATIONS PORTAL</span>
          </div>

          <nav>
            <a className="active">Dashboard</a>
            <a>Customers</a>
            <a>Accounts</a>
            <a>Transactions</a>
            <a>Failed Transactions</a>
          </nav>

          <div className="sidebar-footer">
            <strong>Administrator</strong>
            <span>System Admin</span>
          </div>
        </aside>

        <main className="main-content">
          <header className="topbar">
            <span>Banking / Customers</span>
            <span>Administrator</span>
          </header>

          <Customers />
        </main>
      </div>
  )
}

export default App
