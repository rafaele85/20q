import { getLLMAdapter } from './utils/adapterSelector.js';
import { loadPrompt } from './utils/promptLoader.js';

export type QuestionValidationResult = {
  isValid: boolean;
  error?: string;
  issues?: string[];
}

const debugLog = (message: string) => {
  const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
  
  // eslint-disable-next-line no-console
  console.log(`[${timestamp}] ${message}`);
};

export const validateQuestion = async (question: string): Promise<QuestionValidationResult> => {
  try {
    debugLog('🧠 LLM START: Question validation request');
    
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
    const promptTemplate = loadPrompt('questionValidator.prompt.txt');
    
    // Replace placeholder with actual question
    const prompt = promptTemplate.replace('{question}', normalizedQuestion);

    const adapter = getLLMAdapter();
    const result = await adapter.generateCompletion({
      prompt,
      model: adapter.getDefaultModel(),
    });

    debugLog('🧠 LLM COMPLETE: Question validation response received');

    if (!result.success) {
      debugLog('🧠 LLM ERROR: Question validation failed');
      
      throw new Error(result.error);
    }

    const { content } = result.response;

    // Debug: Log the raw LLM response
    debugLog('\n=== LLM VALIDATION DEBUG ===');
    debugLog(`Question: "${normalizedQuestion}"`);
    debugLog(`Raw LLM Response: ${content}`);

    const validation = JSON.parse(content);
    
    debugLog(`Parsed JSON: ${JSON.stringify(validation)}`);
    debugLog('=== END DEBUG ===\n');
    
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
    debugLog(`LLM validation failed: ${error instanceof Error ? error.message : error}`);
    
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
