import mongoose from 'mongoose';

const fileAnalysisSchema = new mongoose.Schema({
  fileName: {
    type: String,
    required: true
  },
  fileType: {
    type: String,
    required: true,
    enum: ['xlsx', 'csv', 'json']
  },
  fileSize: {
    type: Number,
    required: true
  },
  uploadTime: {
    type: Date,
    default: Date.now
  },
  totalRows: {
    type: Number,
    required: true
  },
  totalColumns: {
    type: Number,
    required: true
  },
  columns: [{
    name: String,
    dataType: String,
    totalValues: Number,
    missingValues: Number,
    missingPercentage: String,
    uniqueValues: Number,
    isNumeric: Boolean,
    isCategorical: Boolean
  }],
  topic: {
    type: String,
    required: true
  },
  statistics: {
    duplicateRows: Number,
    numericColumnsCount: Number,
    categoricalColumnsCount: Number,
    totalMissingValues: Number,
    dataQualityScore: String
  },
  sampleData: {
    type: Array,
    default: []
  }
}, {
  timestamps: true
});

export default mongoose.model('FileAnalysis', fileAnalysisSchema);
