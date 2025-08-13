import { config } from 'dotenv';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { validateQuestion, answerQuestion } from '../packages/llm/src/llmIndex.js';

// Get current directory for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load .env file from project root
config({ path: join(__dirname, '..', '.env') });

async function quickTest() {
  console.log('🧪 Quick LLM Test - Key Issues from BUGS.txt');
  console.log('===============================================\n');

  const testCases = [
    { question: "Is it a fruit?", expectedAnswer: "no", secretWord: "key" },
    { question: "is it edible", expectedAnswer: "no", secretWord: "key" },
    { question: "Is it green?", expectedAnswer: "irrelevant", secretWord: "key" },
  ];

  for (const testCase of testCases) {
    console.log(`❓ Question: "${testCase.question}"`);
    console.log(`📋 Expected: ${testCase.expectedAnswer}`);
    
    // Test validation
    const validation = await validateQuestion(testCase.question);
    console.log(`🔒 Validation: ${validation.isValid ? 'ACCEPTED' : 'REJECTED'}`);
    
    if (validation.isValid) {
      // Test Game Master
      const gmResult = await answerQuestion(testCase.secretWord, testCase.question);
      if (gmResult.success && gmResult.result) {
        const isCorrect = gmResult.result.answer === testCase.expectedAnswer;
        console.log(`🤖 LLM Answer: ${gmResult.result.answer}`);
        console.log(`💭 LLM Reasoning: ${gmResult.result.reasoning}`);
        console.log(`${isCorrect ? '✅ PASS' : '❌ FAIL'} ${isCorrect ? 'Correct!' : `Expected "${testCase.expectedAnswer}"`}`);
      } else {
        console.log(`❌ Game Master Error: ${gmResult.error}`);
      }
    } else {
      console.log(`❌ Validation failed: ${validation.error}`);
    }
    
    console.log('-'.repeat(60));
  }
}

quickTest().catch(console.error);