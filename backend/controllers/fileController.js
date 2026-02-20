import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { FileAnalyzer } from '../services/fileAnalyzer.js';
import FileAnalysis from '../models/FileAnalysis.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = ['.xlsx', '.csv', '.json'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowedTypes.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only .xlsx, .csv, and .json files are allowed.'), false);
  }
};

export const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
  fileFilter
});

export const uploadFiles = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    const openaiApiKey = process.env.OPENAI_API_KEY;
    const analyzer = new FileAnalyzer(openaiApiKey);
    const results = [];

    for (const file of req.files) {
      try {
        const fileType = path.extname(file.originalname).toLowerCase().substring(1);
        const analysis = await analyzer.analyzeFile(
          file.path,
          file.originalname,
          fileType
        );

        // Save to database
        const savedAnalysis = await FileAnalysis.create(analysis);

        // Clean up uploaded file
        fs.unlinkSync(file.path);

        results.push(savedAnalysis);
      } catch (error) {
        console.error(`Error analyzing ${file.originalname}:`, error);
        // Clean up file even on error
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }
      }
    }

    res.json({
      success: true,
      message: `Successfully analyzed ${results.length} file(s)`,
      data: results
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getAllAnalyses = async (req, res) => {
  try {
    const analyses = await FileAnalysis.find().sort({ uploadTime: -1 });
    res.json(analyses);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getAnalysisById = async (req, res) => {
  try {
    const analysis = await FileAnalysis.findById(req.params.id);
    if (!analysis) {
      return res.status(404).json({ error: 'Analysis not found' });
    }
    res.json(analysis);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteAnalysis = async (req, res) => {
  try {
    const analysis = await FileAnalysis.findByIdAndDelete(req.params.id);
    if (!analysis) {
      return res.status(404).json({ error: 'Analysis not found' });
    }
    res.json({ message: 'Analysis deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getDashboardStats = async (req, res) => {
  try {
    const totalFiles = await FileAnalysis.countDocuments();
    const fileTypes = await FileAnalysis.aggregate([
      {
        $group: {
          _id: '$fileType',
          count: { $sum: 1 }
        }
      }
    ]);

    const totalRows = await FileAnalysis.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: '$totalRows' }
        }
      }
    ]);

    const topics = await FileAnalysis.aggregate([
      {
        $group: {
          _id: '$topic',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      totalFiles,
      fileTypeDistribution: fileTypes,
      totalRows: totalRows[0]?.total || 0,
      topicDistribution: topics
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
