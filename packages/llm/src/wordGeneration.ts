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

// Word validation constants
const MAX_WORD_LENGTH = 50;
const PROMPT_PREVIEW_LENGTH = 100;

const debugLog = (message: string) => {
  const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
  
  // eslint-disable-next-line no-console
  console.log(`[${timestamp}] ${message}`);
};

export const generateSecretWord = async (params: { language: string }): Promise<WordGenerationResponse> => {
  const { language } = params;

  try {
    debugLog('🧠 LLM START: Secret word generation request');
    debugLog(`🧠 WORD GEN DEBUG: Language parameter received: "${language}"`);
    
    // Validate language parameter
    if (!language || language === 'undefined' || language.trim() === '') {
      const errorMessage = `🚨 WORD GEN ERROR: Invalid language parameter: "${language}". Language cannot be undefined, null, or empty.`;

      debugLog(errorMessage);
      
      return {
        success: false,
        error: `Invalid language parameter: "${language}". Expected valid language code (e.g., "en", "ru").`,
      };
    }
    
    // Construct prompt filename based on language
    const promptFile = `secretWordGenerator.${language}.prompt.txt`;

    debugLog(`🧠 WORD GEN DEBUG: Using prompt file: "${promptFile}"`);
    
    const promptTemplate = loadPrompt(promptFile);

    debugLog(`🧠 WORD GEN DEBUG: Prompt loaded successfully, length: ${promptTemplate.length} chars`);
    debugLog(`🧠 WORD GEN DEBUG: Prompt file used: "${promptFile}"`);
    debugLog(`🧠 WORD GEN DEBUG: Prompt content preview: "${promptTemplate.substring(0, PROMPT_PREVIEW_LENGTH)}..."`);
    debugLog(`🧠 WORD GEN DEBUG: Full prompt content:\n${promptTemplate}`);

    const adapter = getLLMAdapter();
    
    debugLog('🧠 LLM CALL DEBUG: About to send prompt to LLM');
    debugLog(`🧠 LLM CALL DEBUG: Model: ${adapter.getDefaultModel()}`);
    debugLog(`🧠 LLM CALL DEBUG: Exact prompt being sent to LLM:\n==== PROMPT START ====\n${promptTemplate}\n==== PROMPT END ====`);
    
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
