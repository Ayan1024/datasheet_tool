import express from 'express';
import FileAnalysis from '../models/FileAnalysis.js';
import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Download JSON report
router.get('/json/:id', async (req, res) => {
  try {
    const analysis = await FileAnalysis.findById(req.params.id);
    if (!analysis) {
      return res.status(404).json({ error: 'Analysis not found' });
    }

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="${analysis.fileName}_report.json"`);
    res.json(analysis);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Download CSV summary report
router.get('/csv/:id', async (req, res) => {
  try {
    const analysis = await FileAnalysis.findById(req.params.id);
    if (!analysis) {
      return res.status(404).json({ error: 'Analysis not found' });
    }

    let csv = 'Column Name,Data Type,Total Values,Missing Values,Missing %,Unique Values\n';
    
    for (const col of analysis.columns) {
      csv += `${col.name},${col.dataType},${col.totalValues},${col.missingValues},${col.missingPercentage}%,${col.uniqueValues}\n`;
    }

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${analysis.fileName}_summary.csv"`);
    res.send(csv);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Download PDF report
router.get('/pdf/:id', async (req, res) => {
  try {
    const analysis = await FileAnalysis.findById(req.params.id);
    if (!analysis) {
      return res.status(404).json({ error: 'Analysis not found' });
    }

    const doc = new PDFDocument();
    const filename = `${analysis.fileName}_report.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    doc.pipe(res);

    // Header
    doc.fontSize(20).text('Data File Analysis Report', { align: 'center' });
    doc.moveDown();

    // File Metadata
    doc.fontSize(16).text('File Metadata', { underline: true });
    doc.fontSize(12);
    doc.text(`File Name: ${analysis.fileName}`);
    doc.text(`File Type: ${analysis.fileType.toUpperCase()}`);
    doc.text(`File Size: ${(analysis.fileSize / 1024).toFixed(2)} KB`);
    doc.text(`Upload Time: ${new Date(analysis.uploadTime).toLocaleString()}`);
    doc.text(`Total Rows: ${analysis.totalRows}`);
    doc.text(`Total Columns: ${analysis.totalColumns}`);
    doc.moveDown();

    // Topic
    doc.fontSize(16).text('Detected Topic', { underline: true });
    doc.fontSize(12).text(`Topic: ${analysis.topic.charAt(0).toUpperCase() + analysis.topic.slice(1)}`);
    doc.moveDown();

    // Statistics
    doc.fontSize(16).text('Summary Statistics', { underline: true });
    doc.fontSize(12);
    doc.text(`Duplicate Rows: ${analysis.statistics.duplicateRows}`);
    doc.text(`Numeric Columns: ${analysis.statistics.numericColumnsCount}`);
    doc.text(`Categorical Columns: ${analysis.statistics.categoricalColumnsCount}`);
    doc.text(`Total Missing Values: ${analysis.statistics.totalMissingValues}`);
    doc.text(`Data Quality Score: ${analysis.statistics.dataQualityScore}%`);
    doc.moveDown();

    // Column Structure
    doc.fontSize(16).text('Column Structure', { underline: true });
    doc.fontSize(12);
    
    let y = doc.y;
    doc.fontSize(10);
    
    // Table header
    doc.text('Column Name', 50, y);
    doc.text('Data Type', 200, y);
    doc.text('Missing %', 280, y);
    doc.text('Unique', 350, y);
    
    y += 20;
    doc.moveTo(50, y).lineTo(550, y).stroke();
    y += 10;

    // Table rows
    for (const col of analysis.columns) {
      if (y > 700) {
        doc.addPage();
        y = 50;
      }
      doc.text(col.name.substring(0, 20), 50, y);
      doc.text(col.dataType, 200, y);
      doc.text(`${col.missingPercentage}%`, 280, y);
      doc.text(col.uniqueValues.toString(), 350, y);
      y += 15;
    }

    doc.end();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
