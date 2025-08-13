import { config } from 'dotenv';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

// Get current directory for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load .env file from project root
config({ path: join(__dirname, '..', '.env') });

console.log('🔍 Debug Test');
console.log('API Key loaded:', Boolean(process.env.OPENAI_API_KEY));
console.log('API Key length:', process.env.OPENAI_API_KEY?.length || 0);
console.log('Model:', process.env.OPENAI_MODEL);

// Try importing the LLM module
try {
  console.log('📦 Importing LLM module...');
  const { validateQuestion } = await import('../packages/llm/src/llmIndex.js');
  console.log('✅ LLM module imported successfully');
  
  console.log('🧪 Testing simple validation...');
  const result = await validateQuestion('Is it alive?');
  console.log('Result:', result);
  
} catch (error) {
  console.error('❌ Error:', error);
}