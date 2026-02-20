import { useState } from 'react'
import { ChevronDown, ChevronUp, FileText, Download, Trash2, Database } from 'lucide-react'
import { deleteAnalysis, downloadJSONReport, downloadCSVReport, downloadPDFReport } from '../utils/api'

export default function FileCard({ analysis, onDelete }) {
  const [expanded, setExpanded] = useState(false)

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this analysis?')) {
      try {
        await deleteAnalysis(analysis._id)
        if (onDelete) onDelete()
      } catch (error) {
        console.error('Delete error:', error)
        alert('Failed to delete analysis')
      }
    }
  }

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
  }

  const formatDate = (date) => {
    return new Date(date).toLocaleString()
  }

  const getTopicColor = (topic) => {
    const colors = {
      ecommerce: 'bg-purple-500/20 text-purple-300',
      education: 'bg-blue-500/20 text-blue-300',
      finance: 'bg-green-500/20 text-green-300',
      healthcare: 'bg-red-500/20 text-red-300',
      hr: 'bg-yellow-500/20 text-yellow-300',
      marketing: 'bg-pink-500/20 text-pink-300',
      general: 'bg-gray-500/20 text-gray-300'
    }
    return colors[topic] || colors.general
  }

  return (
    <div className="glass rounded-xl p-6 glass-hover">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <FileText className="w-6 h-6 text-blue-400" />
            <h3 className="text-xl font-semibold">{analysis.fileName}</h3>
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getTopicColor(analysis.topic)}`}>
              {analysis.topic}
            </span>
          </div>
          <div className="flex items-center gap-4 text-sm text-dark-muted">
            <span>{analysis.fileType.toUpperCase()}</span>
            <span>•</span>
            <span>{formatFileSize(analysis.fileSize)}</span>
            <span>•</span>
            <span>{formatDate(analysis.uploadTime)}</span>
          </div>
        </div>
        <button
          onClick={() => setExpanded(!expanded)}
          className="p-2 hover:bg-dark-border rounded-lg transition-colors"
        >
          {expanded ? (
            <ChevronUp className="w-5 h-5" />
          ) : (
            <ChevronDown className="w-5 h-5" />
          )}
        </button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-4 gap-4 mb-4">
        <div className="bg-dark-card rounded-lg p-4">
          <p className="text-sm text-dark-muted mb-1">Rows</p>
          <p className="text-2xl font-bold">{analysis.totalRows.toLocaleString()}</p>
        </div>
        <div className="bg-dark-card rounded-lg p-4">
          <p className="text-sm text-dark-muted mb-1">Columns</p>
          <p className="text-2xl font-bold">{analysis.totalColumns}</p>
        </div>
        <div className="bg-dark-card rounded-lg p-4">
          <p className="text-sm text-dark-muted mb-1">Missing Values</p>
          <p className="text-2xl font-bold">{analysis.statistics.totalMissingValues}</p>
        </div>
        <div className="bg-dark-card rounded-lg p-4">
          <p className="text-sm text-dark-muted mb-1">Quality Score</p>
          <p className="text-2xl font-bold">{analysis.statistics.dataQualityScore}%</p>
        </div>
      </div>

      {/* Expanded Details */}
      {expanded && (
        <div className="mt-6 space-y-6 border-t border-dark-border pt-6">
          {/* Column Structure */}
          <div>
            <h4 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Database className="w-5 h-5" />
              Column Structure
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-dark-border">
                    <th className="text-left p-3 text-sm font-semibold">Column Name</th>
                    <th className="text-left p-3 text-sm font-semibold">Data Type</th>
                    <th className="text-left p-3 text-sm font-semibold">Missing %</th>
                    <th className="text-left p-3 text-sm font-semibold">Unique Values</th>
                  </tr>
                </thead>
                <tbody>
                  {analysis.columns.map((col, idx) => (
                    <tr key={idx} className="border-b border-dark-border/50">
                      <td className="p-3 text-sm">{col.name}</td>
                      <td className="p-3 text-sm">
                        <span className={`px-2 py-1 rounded text-xs ${
                          col.dataType === 'number' ? 'bg-green-500/20 text-green-300' :
                          col.dataType === 'date' ? 'bg-blue-500/20 text-blue-300' :
                          col.dataType === 'boolean' ? 'bg-purple-500/20 text-purple-300' :
                          'bg-gray-500/20 text-gray-300'
                        }`}>
                          {col.dataType}
                        </span>
                      </td>
                      <td className="p-3 text-sm">{col.missingPercentage}%</td>
                      <td className="p-3 text-sm">{col.uniqueValues}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Sample Data Preview */}
          {analysis.sampleData && analysis.sampleData.length > 0 && (
            <div>
              <h4 className="text-lg font-semibold mb-4">Sample Data (First 20 rows)</h4>
              <div className="overflow-x-auto max-h-96">
                <table className="w-full text-sm">
                  <thead className="sticky top-0 bg-dark-card">
                    <tr className="border-b border-dark-border">
                      {Object.keys(analysis.sampleData[0]).slice(0, 10).map((key) => (
                        <th key={key} className="text-left p-2 font-semibold">{key}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {analysis.sampleData.slice(0, 20).map((row, idx) => (
                      <tr key={idx} className="border-b border-dark-border/30">
                        {Object.keys(row).slice(0, 10).map((key) => (
                          <td key={key} className="p-2 text-dark-muted">
                            {String(row[key] || '').substring(0, 30)}
                            {String(row[key] || '').length > 30 ? '...' : ''}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-4 pt-4 border-t border-dark-border">
            <h4 className="text-lg font-semibold">Download Reports:</h4>
            <a
              href={downloadJSONReport(analysis._id)}
              download
              className="flex items-center gap-2 px-4 py-2 bg-dark-card hover:bg-dark-border rounded-lg transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>JSON</span>
            </a>
            <a
              href={downloadCSVReport(analysis._id)}
              download
              className="flex items-center gap-2 px-4 py-2 bg-dark-card hover:bg-dark-border rounded-lg transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>CSV</span>
            </a>
            <a
              href={downloadPDFReport(analysis._id)}
              download
              className="flex items-center gap-2 px-4 py-2 bg-dark-card hover:bg-dark-border rounded-lg transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>PDF</span>
            </a>
            <button
              onClick={handleDelete}
              className="ml-auto flex items-center gap-2 px-4 py-2 bg-red-600/20 hover:bg-red-600/30 text-red-400 rounded-lg transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
