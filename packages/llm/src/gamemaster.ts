import { getLLMAdapter } from './utils/adapterSelector.js';
import { loadPrompt } from './utils/promptLoader.js';
import { normalizeAnswerToEnglish } from './utils/i18nUtils.js';

type GameMasterResponse = {
  isValid: boolean;
  answer?: 'yes' | 'no' | 'unknown' | 'irrelevant';
  reasoning?: string;
  error?: string;
  issues?: string[];
}

export type AnswerQuestionResult = {
  success: boolean;
  // If validation fails
  isValid?: boolean;
  error?: string;
  issues?: string[];
  // If validation passes and answer is provided
  result?: {
    answer: string; // Allow any language answer (да/нет/yes/no/etc)
    reasoning: string;
  };
}

const debugLog = (message: string) => {
  const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
  
  // eslint-disable-next-line no-console
  console.log(`[${timestamp}] ${message}`);
};

export async function answerQuestion(params: {
  secretWord: string;
  question: string;
  language: string;
}): Promise<AnswerQuestionResult> {
  const {
 secretWord, question, language, 
} = params;

  try {
    debugLog('🧠 LLM START: Question answering request');
    
    // Construct prompt filename based on language
    const promptFile = `answerQuestion.${language}.prompt.txt`;
    const promptTemplate = loadPrompt(promptFile);
    
    // Replace placeholders in the prompt (replaceAll to handle multiple occurrences)
    const prompt = promptTemplate
      .replaceAll('{secretWord}', secretWord)
      .replaceAll('{question}', question);

    // Debug logging
    debugLog('🧠 ANSWER DEBUG: Prompt file used: ' + `"${promptFile}"`);
    debugLog(`🧠 ANSWER DEBUG: Prompt template length: ${promptTemplate.length} chars`);
    debugLog('🧠 ANSWER DEBUG: Full prompt content:');
    debugLog('==== PROMPT START ====');
    debugLog(prompt);
    debugLog('==== PROMPT END ====');

    const adapter = getLLMAdapter();
    const response = await adapter.generateCompletion({
      prompt,
      model: adapter.getDefaultModel(),
    });

    debugLog('🧠 LLM COMPLETE: Question answering response received');

    if (!response.success) {
      debugLog('🧠 LLM ERROR: Question answering failed');
      
      return {
        success: false,
        error: response.error,
      };
    }

    // Debug: Log the raw LLM response
    debugLog('\n=== GAME MASTER DEBUG ===');
    debugLog(`Secret Word: "${secretWord}"`);
    debugLog(`Question: "${question}"`);
    debugLog(`Raw LLM Response: ${response.response.content}`);

    // Parse the JSON response
    let parsedResponse: GameMasterResponse;

    try {
      parsedResponse = JSON.parse(response.response.content.trim());
      debugLog(`Parsed JSON: ${JSON.stringify(parsedResponse)}`);
      debugLog('=== END GAME MASTER DEBUG ===\n');
    } catch {
      debugLog('JSON PARSE ERROR');
      debugLog('=== END GAME MASTER DEBUG ===\n');

      return {
        success: false,
        error: 'Invalid JSON response from LLM',
      };
    }

    // Check if question is invalid
    if (parsedResponse.isValid === false) {
      return {
        success: false,
        isValid: false,
        error: parsedResponse.error || 'Invalid question',
        issues: parsedResponse.issues || [],
      };
    }

    // Question is valid, check for game master response
    if (!parsedResponse.answer || !parsedResponse.reasoning) {
      return {
        success: false,
        error: 'Missing required fields in LLM response',
      };
    }

    // Keep the LLM response in original language for frontend display
    // Validate answer type by normalizing for validation only
    const normalizedForValidation = normalizeAnswerToEnglish(parsedResponse.answer, language);
    
    const validAnswers = [
      'yes',
      'no',
      'unknown',
      'irrelevant',
    ];

    if (!validAnswers.includes(normalizedForValidation)) {
      return {
        success: false,
        error: `Invalid answer type: ${parsedResponse.answer} (normalized: ${normalizedForValidation})`,
      };
    }

    return {
      success: true,
      isValid: true,
      result: {
        answer: parsedResponse.answer, // Keep original language answer
        reasoning: parsedResponse.reasoning,
      },
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
}
