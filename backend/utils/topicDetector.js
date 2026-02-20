/**
 * Detects dataset topic based on column names and sample values
 */
export function detectTopic(columns, sampleData) {
  const columnNames = columns.map(col => col.name.toLowerCase());
  const allText = columnNames.join(' ') + ' ' + 
    JSON.stringify(sampleData).toLowerCase();

  // Topic keywords mapping
  const topicKeywords = {
    ecommerce: ['product', 'price', 'customer', 'order', 'cart', 'payment', 'shipping', 'inventory', 'sku', 'revenue', 'sales'],
    education: ['student', 'marks', 'grade', 'course', 'teacher', 'school', 'university', 'exam', 'assignment', 'gpa', 'attendance'],
    finance: ['stock', 'profit', 'revenue', 'expense', 'transaction', 'account', 'balance', 'investment', 'portfolio', 'dividend', 'market'],
    healthcare: ['patient', 'disease', 'diagnosis', 'treatment', 'hospital', 'doctor', 'medication', 'symptom', 'appointment', 'medical'],
    hr: ['employee', 'salary', 'department', 'hire', 'performance', 'manager', 'team', 'position', 'recruitment'],
    marketing: ['campaign', 'lead', 'conversion', 'advertisement', 'click', 'impression', 'engagement', 'social', 'email'],
    realestate: ['property', 'house', 'apartment', 'rent', 'lease', 'location', 'sqft', 'bedroom', 'bathroom'],
    logistics: ['shipment', 'delivery', 'warehouse', 'supplier', 'tracking', 'freight', 'transport'],
    analytics: ['metric', 'kpi', 'dashboard', 'report', 'analytics', 'measurement', 'indicator'],
    retail: ['store', 'retail', 'merchandise', 'inventory', 'shelf', 'checkout', 'cashier']
  };

  let maxScore = 0;
  let detectedTopic = 'general';

  for (const [topic, keywords] of Object.entries(topicKeywords)) {
    let score = 0;
    
    for (const keyword of keywords) {
      // Check column names (higher weight)
      const columnMatches = columnNames.filter(name => name.includes(keyword)).length;
      score += columnMatches * 3;
      
      // Check sample data (lower weight)
      const dataMatches = (allText.match(new RegExp(keyword, 'gi')) || []).length;
      score += dataMatches;
    }

    if (score > maxScore) {
      maxScore = score;
      detectedTopic = topic;
    }
  }

  // If no strong match, try to infer from common patterns
  if (maxScore < 2) {
    if (columnNames.some(name => name.includes('id') || name.includes('key'))) {
      detectedTopic = 'general';
    }
  }

  return detectedTopic;
}

/**
 * Enhanced topic detection using OpenAI API (optional)
 */
export async function detectTopicWithAI(columns, sampleData, openaiApiKey) {
  if (!openaiApiKey || openaiApiKey === 'your_openai_api_key_here') {
    return detectTopic(columns, sampleData);
  }

  try {
    const { default: OpenAI } = await import('openai');
    const openai = new OpenAI({ apiKey: openaiApiKey });

    const columnNames = columns.map(col => `${col.name} (${col.dataType})`).join(', ');
    const sampleRows = sampleData.slice(0, 5).map(row => 
      Object.entries(row).slice(0, 5).map(([k, v]) => `${k}: ${v}`).join(', ')
    ).join('\n');

    const prompt = `Analyze this dataset and determine its topic/domain. 
Column names: ${columnNames}
Sample data:
${sampleRows}

Respond with only one word from: ecommerce, education, finance, healthcare, hr, marketing, realestate, logistics, analytics, retail, general`;

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 10,
      temperature: 0.3
    });

    const aiTopic = response.choices[0].message.content.trim().toLowerCase();
    return aiTopic || detectTopic(columns, sampleData);
  } catch (error) {
    console.error('OpenAI API error:', error.message);
    return detectTopic(columns, sampleData);
  }
}
