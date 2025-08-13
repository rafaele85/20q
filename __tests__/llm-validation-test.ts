#!/usr/bin/env tsx

import { config } from 'dotenv';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { validateQuestion, answerQuestion } from '../packages/llm/src/llmIndex.js';

// Get current directory for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load .env file from project root
config({ path: join(__dirname, '..', '.env') });

// Load test dataset
const testDataPath = join(__dirname, 'llm-test-dataset.json');
const testData = JSON.parse(readFileSync(testDataPath, 'utf-8'));

interface TestCase {
  question: string;
  expectedAnswer: string;
  currentIssue: string;
  category: string;
}

interface TestResults {
  total: number;
  passed: number;
  failed: number;
  validationErrors: number;
  gamemasterErrors: number;
}

async function runValidationTest(question: string): Promise<{ isValid: boolean; error?: string }> {
  try {
    const result = await validateQuestion(question);
    return result;
  } catch (error) {
    return {
      isValid: false,
      error: error instanceof Error ? error.message : 'Unknown validation error'
    };
  }
}

async function runGameMasterTest(secretWord: string, question: string): Promise<{ answer?: string; reasoning?: string; error?: string }> {
  try {
    const result = await answerQuestion(secretWord, question);
    if (result.success && result.result) {
      return {
        answer: result.result.answer,
        reasoning: result.result.reasoning
      };
    } else {
      return {
        error: result.error || 'Unknown game master error'
      };
    }
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : 'Unknown game master error'
    };
  }
}

function formatResult(isCorrect: boolean): string {
  return isCorrect ? '✅ PASS' : '❌ FAIL';
}

async function runTests(): Promise<void> {
  console.log('🧪 Starting LLM Validation Tests');
  console.log('================================\n');
  
  // Debug: Check if API key is loaded
  console.log('🔑 Checking environment...');
  // eslint-disable-next-line no-process-env, no-undef, dot-notation
  const hasApiKey = Boolean(process.env['OPENAI_API_KEY']);
  console.log(`API Key loaded: ${hasApiKey ? '✅' : '❌'}`);
  if (!hasApiKey) {
    console.error('❌ OPENAI_API_KEY not found in environment');
    return;
  }

  const results: TestResults = {
    total: 0,
    passed: 0,
    failed: 0,
    validationErrors: 0,
    gameasterErrors: 0
  };

  for (const testGroup of testData.testCases) {
    const { secretWord, description, cases } = testGroup;
    
    console.log(`📝 ${description}`);
    console.log(`🔑 Secret Word: "${secretWord}"`);
    console.log('-'.repeat(80));

    for (const testCase of cases as TestCase[]) {
      results.total++;
      const { question, expectedAnswer, category } = testCase;

      console.log(`\n❓ Question: "${question}"`);
      console.log(`📋 Expected: ${expectedAnswer}`);
      console.log(`🏷️  Category: ${category}`);

      // Step 1: Test question validation
      const validationResult = await runValidationTest(question);
      
      if (!validationResult.isValid) {
        console.log(`🔒 Validation: REJECTED - ${validationResult.error}`);
        if (category !== 'validation_error') {
          console.log(`${formatResult(false)} Question should be valid but was rejected`);
          results.failed++;
          results.validationErrors++;
          continue;
        } else {
          console.log(`${formatResult(true)} Expected validation failure (known bug)`);
          results.passed++;
          continue;
        }
      } else {
        console.log(`✅ Validation: ACCEPTED`);
        if (category === 'validation_error') {
          console.log(`${formatResult(true)} Validation fixed! (was previously rejected)`);
        }
      }

      // Step 2: Test Game Master answer (only if validation passed)
      const gameMasterResult = await runGameMasterTest(secretWord, question);
      
      if (gameMasterResult.error) {
        console.log(`💥 Game Master Error: ${gameMasterResult.error}`);
        console.log(`${formatResult(false)} Failed to get answer from Game Master`);
        results.failed++;
        results.gameasterErrors++;
        continue;
      }

      const actualAnswer = gameMasterResult.answer;
      const reasoning = gameMasterResult.reasoning;

      console.log(`🤖 LLM Answer: ${actualAnswer}`);
      console.log(`💭 LLM Reasoning: ${reasoning}`);

      // Check if answer matches expected
      const isCorrect = actualAnswer === expectedAnswer;
      console.log(`${formatResult(isCorrect)} ${isCorrect ? 'Correct!' : `Expected "${expectedAnswer}" but got "${actualAnswer}"`}`);

      if (isCorrect) {
        results.passed++;
      } else {
        results.failed++;
        results.gameasterErrors++;
      }
    }

    console.log('\n' + '='.repeat(80) + '\n');
  }

  // Print summary
  console.log('📊 TEST SUMMARY');
  console.log('===============');
  console.log(`Total Tests: ${results.total}`);
  console.log(`✅ Passed: ${results.passed}`);
  console.log(`❌ Failed: ${results.failed}`);
  console.log(`🔒 Validation Errors: ${results.validationErrors}`);
  console.log(`🤖 Game Master Errors: ${results.gameasterErrors}`);
  console.log(`📈 Success Rate: ${((results.passed / results.total) * 100).toFixed(1)}%`);

  // Print category breakdown
  console.log('\n📋 CATEGORY BREAKDOWN');
  console.log('=====================');
  const categories = testData.metadata.categories;
  for (const [category, count] of Object.entries(categories)) {
    console.log(`${category}: ${count} tests`);
  }
}

// Run the tests
if (import.meta.url === `file://${process.argv[1]}`) {
  runTests().catch((error) => {
    console.error('💥 Test runner failed:', error);
    process.exit(1);
  });
}

export { runTests };