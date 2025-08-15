import { getLLMAdapter } from './utils/adapterSelector.js';
import { loadPrompt } from './utils/promptLoader.js';

export type SecretWordResult = {
  word: string;
  reasoning: string;
}

export type WordGenerationError = {
  success: false;
  error: string;
}

export type WordGenerationSuccess = {
  success: true;
  result: SecretWordResult;
}

export type WordGenerationResponse = WordGenerationSuccess | WordGenerationError;

const debugLog = (message: string) => {
  const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
  
  // eslint-disable-next-line no-console
  console.log(`[${timestamp}] ${message}`);
};

export const generateSecretWord = async (): Promise<WordGenerationResponse> => {
  try {
    debugLog('🧠 LLM START: Secret word generation request');
    
    // Load prompt template from file
    const promptTemplate = loadPrompt('secretWordGenerator.prompt.txt');

    const adapter = getLLMAdapter();
    const result = await adapter.generateCompletion({
      prompt: promptTemplate,
      model: adapter.getDefaultModel(),
    });

    debugLog('🧠 LLM COMPLETE: Secret word generation response received');

    if (!result.success) {
      debugLog('🧠 LLM ERROR: Secret word generation failed');
      
      return {
        success: false,
        error: `LLM generation failed: ${result.error}`,
      };
    }

    const { content } = result.response;

    // Debug: Log the raw LLM response
    debugLog('\n=== SECRET WORD GENERATION DEBUG ===');
    debugLog(`Raw LLM Response: ${content}`);

    const wordResult = JSON.parse(content) as SecretWordResult;

    debugLog(`Parsed Result: ${JSON.stringify(wordResult)}`);
    debugLog('=== END DEBUG ===\n');

    // Basic validation of the result
    if (!wordResult.word || !wordResult.reasoning) {
      return {
        success: false,
        error: 'Invalid response format from LLM - missing word or reasoning',
      };
    }

    // Limit word length to maximum allowed characters
    const MAX_WORD_LENGTH = 50;

    if (wordResult.word.length > MAX_WORD_LENGTH) {
      return {
        success: false,
        error: `Generated word is too long (over ${MAX_WORD_LENGTH} characters)`,
      };
    }

    return {
      success: true,
      result: wordResult,
    };
  } catch (error) {
    debugLog(`Secret word generation failed: ${error instanceof Error ? error.message : String(error)}`);

    return {
      success: false,
      error: `Failed to generate secret word: ${error instanceof Error ? error.message : String(error)}`,
    };
  }
};
