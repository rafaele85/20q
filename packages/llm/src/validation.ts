import { openAIAdaptor } from './adaptors/openAIAdaptor.js';
import { loadPrompt } from './utils/promptLoader.js';

export type QuestionValidationResult = {
  isValid: boolean;
  error?: string;
  issues?: string[];
}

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
    const promptTemplate = loadPrompt('questionValidator.prompt.txt');
    
    // Replace placeholder with actual question
    const prompt = promptTemplate.replace('{question}', normalizedQuestion);

    const result = await openAIAdaptor.generateCompletion({
      prompt,
      model: openAIAdaptor.getDefaultModel(),
      temperature: 0.1,
      maxTokens: 200,
    });

    if (!result.success) {
      throw new Error(result.error);
    }

    const { content } = result.response;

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
