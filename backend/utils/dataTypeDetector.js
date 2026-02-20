/**
 * Detects data types in a column based on sample values
 */
export function detectColumnType(values) {
  if (!values || values.length === 0) return 'string';

  const nonNullValues = values.filter(v => v !== null && v !== undefined && v !== '');
  if (nonNullValues.length === 0) return 'string';

  let numberCount = 0;
  let booleanCount = 0;
  let dateCount = 0;
  let stringCount = 0;

  const sampleSize = Math.min(nonNullValues.length, 100);

  for (let i = 0; i < sampleSize; i++) {
    const value = nonNullValues[i];
    const strValue = String(value).trim();

    // Check for boolean
    if (strValue.toLowerCase() === 'true' || strValue.toLowerCase() === 'false' || 
        strValue === '1' || strValue === '0' || strValue === 'yes' || strValue === 'no') {
      booleanCount++;
    }
    // Check for number
    else if (!isNaN(value) && !isNaN(parseFloat(value)) && isFinite(value)) {
      numberCount++;
    }
    // Check for date
    else if (isValidDate(value) || isValidDate(strValue)) {
      dateCount++;
    }
    // Default to string
    else {
      stringCount++;
    }
  }

  const threshold = sampleSize * 0.7; // 70% threshold

  if (numberCount >= threshold) return 'number';
  if (booleanCount >= threshold) return 'boolean';
  if (dateCount >= threshold) return 'date';
  if (numberCount > 0 && stringCount > 0) return 'mixed';
  
  return 'string';
}

function isValidDate(value) {
  if (value instanceof Date) return true;
  
  const dateStr = String(value);
  // Try common date formats
  const datePatterns = [
    /^\d{4}-\d{2}-\d{2}$/,
    /^\d{2}\/\d{2}\/\d{4}$/,
    /^\d{4}\/\d{2}\/\d{2}$/,
    /^\d{2}-\d{2}-\d{4}$/,
  ];

  if (datePatterns.some(pattern => pattern.test(dateStr))) {
    const parsed = new Date(value);
    return !isNaN(parsed.getTime());
  }

  return false;
}

export function countMissingValues(values) {
  return values.filter(v => 
    v === null || 
    v === undefined || 
    v === '' || 
    String(v).trim() === ''
  ).length;
}

export function detectNumericColumns(columns) {
  return columns.filter(col => 
    col.dataType === 'number' || col.dataType === 'mixed'
  );
}

export function detectCategoricalColumns(columns) {
  return columns.filter(col => 
    col.dataType === 'string' && col.uniqueValues <= 50
  );
}
