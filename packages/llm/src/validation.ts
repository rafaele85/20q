import OpenAI from 'openai';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const currentFile = fileURLToPath(import.meta.url);
const currentDir = dirname(currentFile);

export type QuestionValidationResult = {
  isValid: boolean;
  error?: string;
  issues?: string[];
}

// Initialize OpenAI client with API key from environment
// eslint-disable-next-line no-process-env, no-undef, dot-notation
const openai = new OpenAI({ apiKey: process.env['OPENAI_API_KEY'] });

export const validateQuestion = async (question: string): Promise<QuestionValidationResult> => {
  try {
    // Normalize question by removing trailing question marks
    const normalizedQuestion = question.trim().replace(/\?+$/, '');

    // Basic length validation
    const MIN_QUESTION_LENGTH = 3;

    if (normalizedQuestion.length < MIN_QUESTION_LENGTH) {
      return {
        isValid: false,
        error: 'Question too short',
        issues: ['Questions must be at least 3 characters long'],
      };
    }

    const MAX_QUESTION_LENGTH = 200;

    if (normalizedQuestion.length > MAX_QUESTION_LENGTH) {
      return {
        isValid: false,
        error: 'Question too long',
        issues: ['Questions must be 200 characters or less'],
      };
    }

    // Load prompt template from file
    const promptTemplate = readFileSync(
      join(currentDir, 'prompts', 'questionValidator.prompt.txt'),
      'utf-8',
    );
    
    // Replace placeholder with actual question
    const prompt = promptTemplate.replace('{question}', normalizedQuestion);

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
{
 role: 'user',
content: prompt, 
},
],
      temperature: 0.1,
      max_tokens: 200,
    });

    const content = response.choices[0]?.message?.content;

    if (!content) {
      throw new Error('No response from OpenAI');
    }

    // Debug: Log the raw LLM response
    // eslint-disable-next-line no-console, no-undef
    console.log('\n=== LLM VALIDATION DEBUG ===');
    // eslint-disable-next-line no-console, no-undef
    console.log(`Question: "${normalizedQuestion}"`);
    // eslint-disable-next-line no-console, no-undef
    console.log('Raw LLM Response:', content);

    const validation = JSON.parse(content);
    
    // eslint-disable-next-line no-console, no-undef
    console.log('Parsed JSON:', validation);
    // eslint-disable-next-line no-console, no-undef
    console.log('=== END DEBUG ===\n');
    
    if (!validation.isValid) {
      return {
        isValid: false,
        error: 'Invalid question format',
        issues: validation.issues || ['Question format is not suitable for 20 Questions'],
      };
    }

    return { isValid: true };
  } catch (error) {
    // If LLM validation fails, fall back to basic validation
    // eslint-disable-next-line no-console, no-undef
    console.error('LLM validation failed:', error);
    
    // Basic fallback validation
    const lowerQuestion = question.toLowerCase().trim();
    
    // Check for common non-yes/no question words
    const invalidStarters = [
'what',
'when',
'where',
'who',
'how',
'which',
'why',
];
    const startsWithInvalid = invalidStarters.some((word) => 
      lowerQuestion.startsWith(`${word  } `) || lowerQuestion.startsWith(`${word  }'`));

    if (startsWithInvalid) {
      return {
        isValid: false,
        error: 'Not a yes/no question',
        issues: ['Please ask yes/no questions only (avoid what/when/where/who/how/which/why)'],
      };
    }

    return { isValid: true };
  }
};
