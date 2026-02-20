import { useNavigate } from 'react-router-dom'
import FileUpload from '../components/FileUpload'

export default function Upload() {
  const navigate = useNavigate()

  const handleUploadSuccess = () => {
    // Navigate to dashboard after successful upload
    setTimeout(() => {
      navigate('/')
    }, 1000)
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Upload Files</h1>
        <p className="text-dark-muted">
          Upload XLSX, CSV, or JSON files for automatic analysis
        </p>
      </div>

      <FileUpload onUploadSuccess={handleUploadSuccess} />
    </div>
  )
}
