import XLSX from 'xlsx';
import csv from 'csv-parser';
import fs from 'fs';
import { createReadStream } from 'fs';
import { promisify } from 'util';
import jsonfile from 'jsonfile';
import path from 'path';
import { detectColumnType, countMissingValues, detectNumericColumns, detectCategoricalColumns } from '../utils/dataTypeDetector.js';
import { detectTopicWithAI } from '../utils/topicDetector.js';

const readFile = promisify(fs.readFile);
const unlink = promisify(fs.unlink);

class FileAnalyzer {
  constructor(openaiApiKey) {
    this.openaiApiKey = openaiApiKey;
  }

  async analyzeFile(filePath, fileName, fileType) {
    try {
      let data = [];
      let columns = [];

      // Parse file based on type
      switch (fileType) {
        case 'xlsx':
          data = await this.parseXLSX(filePath);
          break;
        case 'csv':
          data = await this.parseCSV(filePath);
          break;
        case 'json':
          data = await this.parseJSON(filePath);
          break;
        default:
          throw new Error(`Unsupported file type: ${fileType}`);
      }

      if (!data || data.length === 0) {
        throw new Error('File is empty or could not be parsed');
      }

      // Analyze structure
      columns = this.analyzeColumns(data);
      
      // Detect topic
      const sampleData = data.slice(0, 100);
      const topic = await detectTopicWithAI(columns, sampleData, this.openaiApiKey);

      // Calculate statistics
      const stats = this.calculateStatistics(data, columns);

      return {
        fileName,
        fileType,
        fileSize: fs.statSync(filePath).size,
        uploadTime: new Date(),
        totalRows: data.length,
        totalColumns: columns.length,
        columns,
        topic,
        statistics: stats,
        sampleData: data.slice(0, 20) // First 20 rows for preview
      };
    } catch (error) {
      throw new Error(`Analysis failed: ${error.message}`);
    }
  }

  async parseXLSX(filePath) {
    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet);
    return data;
  }

  async parseCSV(filePath) {
    return new Promise((resolve, reject) => {
      const results = [];
      createReadStream(filePath)
        .pipe(csv())
        .on('data', (data) => results.push(data))
        .on('end', () => resolve(results))
        .on('error', reject);
    });
  }

  async parseJSON(filePath) {
    const data = await jsonfile.readFile(filePath);
    if (Array.isArray(data)) {
      return data;
    } else if (typeof data === 'object') {
      return [data];
    }
    throw new Error('Invalid JSON structure');
  }

  analyzeColumns(data) {
    if (data.length === 0) return [];

    const columnNames = Object.keys(data[0]);
    const columns = [];

    for (const colName of columnNames) {
      const values = data.map(row => row[colName]);
      const nonNullValues = values.filter(v => v !== null && v !== undefined && v !== '');
      const uniqueValues = new Set(nonNullValues.map(v => String(v))).size;
      const missingCount = countMissingValues(values);
      
      // Get sample values for type detection
      const sampleValues = values.slice(0, Math.min(100, values.length));
      const dataType = detectColumnType(sampleValues);

      columns.push({
        name: colName,
        dataType,
        totalValues: values.length,
        missingValues: missingCount,
        missingPercentage: ((missingCount / values.length) * 100).toFixed(2),
        uniqueValues,
        isNumeric: dataType === 'number',
        isCategorical: dataType === 'string' && uniqueValues <= 50
      });
    }

    return columns;
  }

  calculateStatistics(data, columns) {
    const duplicateRows = this.countDuplicateRows(data);
    const numericColumns = detectNumericColumns(columns);
    const categoricalColumns = detectCategoricalColumns(columns);

    return {
      duplicateRows,
      numericColumnsCount: numericColumns.length,
      categoricalColumnsCount: categoricalColumns.length,
      totalMissingValues: columns.reduce((sum, col) => sum + col.missingValues, 0),
      dataQualityScore: this.calculateDataQualityScore(columns, data.length)
    };
  }

  countDuplicateRows(data) {
    const seen = new Set();
    let duplicates = 0;

    for (const row of data) {
      const rowStr = JSON.stringify(row);
      if (seen.has(rowStr)) {
        duplicates++;
      } else {
        seen.add(rowStr);
      }
    }

    return duplicates;
  }

  calculateDataQualityScore(columns, totalRows) {
    if (columns.length === 0 || totalRows === 0) return 0;

    let totalScore = 0;
    for (const col of columns) {
      const completeness = 1 - (col.missingValues / totalRows);
      const uniqueness = Math.min(1, col.uniqueValues / totalRows);
      const columnScore = (completeness + uniqueness) / 2;
      totalScore += columnScore;
    }

    return ((totalScore / columns.length) * 100).toFixed(2);
  }
}

export { FileAnalyzer };
