import express from 'express';
import {
  uploadFiles,
  getAllAnalyses,
  getAnalysisById,
  deleteAnalysis,
  getDashboardStats,
  upload
} from '../controllers/fileController.js';

const router = express.Router();

router.post('/upload', upload.array('files', 10), uploadFiles);
router.get('/analyses', getAllAnalyses);
router.get('/analyses/:id', getAnalysisById);
router.delete('/analyses/:id', deleteAnalysis);
router.get('/dashboard/stats', getDashboardStats);

export default router;
