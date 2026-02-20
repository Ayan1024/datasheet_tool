import { Link, useLocation } from 'react-router-dom'
import { LayoutDashboard, Upload, Database } from 'lucide-react'

export default function Layout({ children }) {
  const location = useLocation()

  return (
    <div className="min-h-screen bg-dark-bg">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-64 glass border-r border-dark-border p-6">
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <Database className="w-8 h-8 text-blue-400" />
            <h1 className="text-xl font-bold text-white">AI Data Analyzer</h1>
          </div>
          <p className="text-sm text-dark-muted">File Analysis Dashboard</p>
        </div>

        <nav className="space-y-2">
          <Link
            to="/"
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              location.pathname === '/'
                ? 'bg-blue-600 text-white'
                : 'text-dark-muted hover:bg-dark-card hover:text-white'
            }`}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span>Dashboard</span>
          </Link>
          <Link
            to="/upload"
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              location.pathname === '/upload'
                ? 'bg-blue-600 text-white'
                : 'text-dark-muted hover:bg-dark-card hover:text-white'
            }`}
          >
            <Upload className="w-5 h-5" />
            <span>Upload Files</span>
          </Link>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="ml-64 p-8">
        {children}
      </main>
    </div>
  )
}
