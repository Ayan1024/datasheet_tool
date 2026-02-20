import { useState, useEffect } from 'react'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { Database, FileText, TrendingUp, BarChart3 } from 'lucide-react'
import { getAllAnalyses, getDashboardStats } from '../utils/api'
import FileCard from '../components/FileCard'
import StatsCard from '../components/StatsCard'

const COLORS = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444', '#ec4899']

export default function Dashboard() {
  const [analyses, setAnalyses] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchData = async () => {
    try {
      const [analysesRes, statsRes] = await Promise.all([
        getAllAnalyses(),
        getDashboardStats()
      ])
      setAnalyses(analysesRes.data)
      setStats(statsRes.data)
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
    // Poll for updates every 5 seconds
    const interval = setInterval(fetchData, 5000)
    return () => clearInterval(interval)
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-dark-muted">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  const fileTypeData = stats?.fileTypeDistribution?.map(item => ({
    name: item._id.toUpperCase(),
    value: item.count
  })) || []

  const topicData = stats?.topicDistribution?.map(item => ({
    name: item._id.charAt(0).toUpperCase() + item._id.slice(1),
    value: item.count
  })) || []

  // Data type distribution
  const dataTypeCounts = {}
  analyses.forEach(analysis => {
    analysis.columns.forEach(col => {
      dataTypeCounts[col.dataType] = (dataTypeCounts[col.dataType] || 0) + 1
    })
  })

  const dataTypeData = Object.entries(dataTypeCounts).map(([name, value]) => ({
    name,
    value
  }))

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
        <p className="text-dark-muted">AI-powered data file analysis overview</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Files"
          value={stats?.totalFiles || 0}
          icon={FileText}
          color="blue"
        />
        <StatsCard
          title="Total Rows"
          value={(stats?.totalRows || 0).toLocaleString()}
          icon={Database}
          color="green"
        />
        <StatsCard
          title="File Types"
          value={stats?.fileTypeDistribution?.length || 0}
          icon={BarChart3}
          color="purple"
        />
        <StatsCard
          title="Topics Detected"
          value={stats?.topicDistribution?.length || 0}
          icon={TrendingUp}
          color="yellow"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* File Type Distribution */}
        <div className="glass rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-4">File Type Distribution</h3>
          {fileTypeData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={fileTypeData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {fileTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-dark-muted text-center py-12">No data available</p>
          )}
        </div>

        {/* Topic Distribution */}
        <div className="glass rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-4">Topic Distribution</h3>
          {topicData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={topicData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e2742" />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#151932',
                    border: '1px solid #1e2742',
                    borderRadius: '8px'
                  }}
                />
                <Bar dataKey="value" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-dark-muted text-center py-12">No data available</p>
          )}
        </div>

        {/* Data Type Distribution */}
        <div className="glass rounded-xl p-6 lg:col-span-2">
          <h3 className="text-lg font-semibold mb-4">Data Type Distribution</h3>
          {dataTypeData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={dataTypeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e2742" />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#151932',
                    border: '1px solid #1e2742',
                    borderRadius: '8px'
                  }}
                />
                <Bar dataKey="value" fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-dark-muted text-center py-12">No data available</p>
          )}
        </div>
      </div>

      {/* File Analyses List */}
      <div>
        <h2 className="text-2xl font-bold mb-6">File Analyses</h2>
        {analyses.length === 0 ? (
          <div className="glass rounded-xl p-12 text-center">
            <FileText className="w-16 h-16 mx-auto mb-4 text-dark-muted" />
            <p className="text-dark-muted text-lg">No files analyzed yet</p>
            <p className="text-dark-muted mt-2">Upload files to get started</p>
          </div>
        ) : (
          <div className="space-y-4">
            {analyses.map((analysis) => (
              <FileCard
                key={analysis._id}
                analysis={analysis}
                onDelete={fetchData}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
