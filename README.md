# AI Data File Analyzer Dashboard

A full-stack web application that automatically analyzes XLSX, CSV, and JSON files, detects their structure, metadata, and topics, and displays everything in a modern dark-themed dashboard.

## Features

- **File Upload**: Drag & drop or browse to upload multiple files (XLSX, CSV, JSON)
- **Automatic Analysis**: Detects file structure, data types, missing values, duplicates
- **Topic Detection**: Automatically identifies dataset topics (ecommerce, finance, healthcare, etc.)
- **Real-time Dashboard**: Live updates with charts and statistics
- **Report Downloads**: Export analysis as JSON, CSV, or PDF
- **Modern UI**: Dark theme with glassmorphism design

## Tech Stack

### Backend
- Node.js + Express
- MongoDB
- Multer (file uploads)
- XLSX (Excel parsing)
- csv-parser (CSV parsing)
- jsonfile (JSON parsing)
- PDFKit (PDF generation)
- OpenAI API (optional, for enhanced topic detection)

### Frontend
- React 18
- Vite
- Tailwind CSS
- Recharts
- Axios
- React Router

## Installation

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

4. Update `.env` with your configuration:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/data-analyzer
OPENAI_API_KEY=your_openai_api_key_here
NODE_ENV=development
```

5. Make sure MongoDB is running:
```bash
# If using local MongoDB
mongod

# Or use MongoDB Atlas connection string in MONGODB_URI
```

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

## Running the Application

### Development Mode

1. Start the backend server:
```bash
cd backend
npm run dev
```
Backend will run on `http://localhost:5000`

2. Start the frontend development server (in a new terminal):
```bash
cd frontend
npm run dev
```
Frontend will run on `http://localhost:3000`

### Production Build

1. Build the frontend:
```bash
cd frontend
npm run build
```

2. Start the backend in production mode:
```bash
cd backend
npm start
```

## Project Structure

```
datasheet_tool/
├── backend/
│   ├── controllers/
│   │   └── fileController.js
│   ├── models/
│   │   └── FileAnalysis.js
│   ├── routes/
│   │   ├── fileRoutes.js
│   │   └── reportRoutes.js
│   ├── services/
│   │   └── fileAnalyzer.js
│   ├── utils/
│   │   ├── dataTypeDetector.js
│   │   └── topicDetector.js
│   ├── uploads/
│   ├── server.js
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Layout.jsx
│   │   │   ├── FileUpload.jsx
│   │   │   ├── FileCard.jsx
│   │   │   └── StatsCard.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   └── Upload.jsx
│   │   ├── utils/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## API Endpoints

### File Operations
- `POST /api/files/upload` - Upload and analyze files
- `GET /api/files/analyses` - Get all analyses
- `GET /api/files/analyses/:id` - Get analysis by ID
- `DELETE /api/files/analyses/:id` - Delete analysis
- `GET /api/files/dashboard/stats` - Get dashboard statistics

### Reports
- `GET /api/reports/json/:id` - Download JSON report
- `GET /api/reports/csv/:id` - Download CSV summary
- `GET /api/reports/pdf/:id` - Download PDF report

## Usage

1. **Upload Files**: Navigate to the Upload page and drag & drop or select files
2. **View Dashboard**: See all analyses with statistics and charts
3. **Explore Details**: Click on any file card to expand and see column structure and sample data
4. **Download Reports**: Use the download buttons to export analysis reports

## Features Explained

### File Analysis
- Detects column names and data types (string, number, boolean, date, mixed)
- Calculates missing values per column
- Identifies duplicate rows
- Categorizes columns as numeric or categorical

### Topic Detection
Uses keyword matching on column names and sample data to detect topics:
- Ecommerce (product, price, customer, order)
- Education (student, marks, grade, course)
- Finance (stock, profit, revenue, transaction)
- Healthcare (patient, disease, diagnosis, treatment)
- And more...

Optional: Uses OpenAI API for enhanced topic detection if API key is provided.

### Data Quality Score
Calculated based on:
- Column completeness (1 - missing percentage)
- Data uniqueness (unique values / total rows)
- Average across all columns

## Environment Variables

- `PORT`: Backend server port (default: 5000)
- `MONGODB_URI`: MongoDB connection string
- `OPENAI_API_KEY`: Optional OpenAI API key for enhanced topic detection
- `NODE_ENV`: Environment (development/production)

## Limitations

- Maximum file size: 50MB
- Supported formats: .xlsx, .csv, .json
- Sample data preview: First 20 rows
- Column preview in tables: First 10 columns

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running
- Check MONGODB_URI in .env file
- Verify network connectivity if using MongoDB Atlas

### File Upload Fails
- Check file size (max 50MB)
- Verify file format (.xlsx, .csv, .json)
- Check backend logs for errors

### Frontend Not Connecting to Backend
- Verify backend is running on port 5000
- Check proxy configuration in vite.config.js
- Ensure CORS is enabled in backend

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
