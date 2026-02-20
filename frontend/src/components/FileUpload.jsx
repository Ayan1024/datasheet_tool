import { useState, useCallback } from 'react'
import { Upload, X, File, Loader } from 'lucide-react'
import { uploadFiles } from '../utils/api'

export default function FileUpload({ onUploadSuccess }) {
  const [files, setFiles] = useState([])
  const [isDragging, setIsDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState({})

  const handleDragOver = useCallback((e) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setIsDragging(false)
    
    const droppedFiles = Array.from(e.dataTransfer.files).filter(file => {
      const ext = file.name.split('.').pop().toLowerCase()
      return ['xlsx', 'csv', 'json'].includes(ext)
    })
    
    setFiles(prev => [...prev, ...droppedFiles])
  }, [])

  const handleFileSelect = (e) => {
    const selectedFiles = Array.from(e.target.files).filter(file => {
      const ext = file.name.split('.').pop().toLowerCase()
      return ['xlsx', 'csv', 'json'].includes(ext)
    })
    setFiles(prev => [...prev, ...selectedFiles])
  }

  const removeFile = (index) => {
    setFiles(prev => prev.filter((_, i) => i !== index))
  }

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
  }

  const handleUpload = async () => {
    if (files.length === 0) return

    setUploading(true)
    try {
      const response = await uploadFiles(files)
      
      if (response.data.success) {
        setFiles([])
        if (onUploadSuccess) {
          onUploadSuccess()
        }
      }
    } catch (error) {
      console.error('Upload error:', error)
      alert('Upload failed: ' + (error.response?.data?.error || error.message))
    } finally {
      setUploading(false)
      setUploadProgress({})
    }
  }

  return (
    <div className="space-y-6">
      {/* Drop Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-xl p-12 text-center transition-all ${
          isDragging
            ? 'border-blue-500 bg-blue-500/10'
            : 'border-dark-border glass'
        }`}
      >
        <Upload className={`w-16 h-16 mx-auto mb-4 ${isDragging ? 'text-blue-400' : 'text-dark-muted'}`} />
        <h3 className="text-xl font-semibold mb-2">
          {isDragging ? 'Drop files here' : 'Drag & drop files here'}
        </h3>
        <p className="text-dark-muted mb-4">
          or click to browse (XLSX, CSV, JSON)
        </p>
        <input
          type="file"
          multiple
          accept=".xlsx,.csv,.json"
          onChange={handleFileSelect}
          className="hidden"
          id="file-input"
        />
        <label
          htmlFor="file-input"
          className="inline-block px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer transition-colors"
        >
          Select Files
        </label>
      </div>

      {/* File List */}
      {files.length > 0 && (
        <div className="glass rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-4">Selected Files ({files.length})</h3>
          <div className="space-y-3">
            {files.map((file, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-4 bg-dark-card rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <File className="w-5 h-5 text-blue-400" />
                  <div>
                    <p className="font-medium">{file.name}</p>
                    <p className="text-sm text-dark-muted">{formatFileSize(file.size)}</p>
                  </div>
                </div>
                <button
                  onClick={() => removeFile(index)}
                  className="p-2 hover:bg-dark-border rounded-lg transition-colors"
                  disabled={uploading}
                >
                  <X className="w-5 h-5 text-red-400" />
                </button>
              </div>
            ))}
          </div>
          <button
            onClick={handleUpload}
            disabled={uploading}
            className="mt-6 w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
          >
            {uploading ? (
              <>
                <Loader className="w-5 h-5 animate-spin" />
                <span>Uploading...</span>
              </>
            ) : (
              <span>Upload & Analyze</span>
            )}
          </button>
        </div>
      )}
    </div>
  )
}
