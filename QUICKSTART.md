# Quick Start Guide

## Prerequisites Check
- ✅ Node.js installed (v18+)
- ✅ MongoDB running locally or MongoDB Atlas account
- ✅ npm or yarn package manager

## Step-by-Step Setup

### 1. Backend Setup (Terminal 1)

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Create .env file
# Windows PowerShell:
Copy-Item .env.example .env

# Linux/Mac:
cp .env.example .env

# Edit .env file and update:
# - MONGODB_URI (default: mongodb://localhost:27017/data-analyzer)
# - OPENAI_API_KEY (optional, leave as is if not using OpenAI)

# Start MongoDB (if running locally)
# Windows: mongod
# Mac/Linux: sudo mongod

# Start backend server
npm run dev
```

Backend should now be running on `http://localhost:5000`

### 2. Frontend Setup (Terminal 2)

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend should now be running on `http://localhost:3000`

### 3. Access the Application

Open your browser and navigate to: `http://localhost:3000`

## Testing the Application

1. **Upload a File**:
   - Go to Upload page
   - Drag & drop a CSV, XLSX, or JSON file
   - Click "Upload & Analyze"
   - Wait for analysis to complete

2. **View Dashboard**:
   - Navigate to Dashboard
   - See statistics and charts
   - Click on file cards to expand details

3. **Download Reports**:
   - Expand any file card
   - Click download buttons for JSON, CSV, or PDF reports

## Sample Test Files

You can create simple test files:

### test.csv
```csv
name,age,city
John,25,New York
Jane,30,Los Angeles
Bob,35,Chicago
```

### test.json
```json
[
  {"product": "Laptop", "price": 999, "stock": 50},
  {"product": "Mouse", "price": 25, "stock": 200},
  {"product": "Keyboard", "price": 75, "stock": 150}
]
```

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running: `mongod` or check MongoDB Atlas connection string
- Verify MONGODB_URI in backend/.env

### Port Already in Use
- Backend: Change PORT in backend/.env
- Frontend: Change port in frontend/vite.config.js

### File Upload Fails
- Check file size (max 50MB)
- Verify file format (.xlsx, .csv, .json)
- Check backend console for errors

### Frontend Can't Connect to Backend
- Verify backend is running on port 5000
- Check browser console for CORS errors
- Verify proxy settings in vite.config.js

## Next Steps

- Upload multiple files to see aggregation
- Explore different file types
- Check topic detection accuracy
- Download reports in different formats
