import { getLLMAdapter } from './utils/adapterSelector.js';
import { loadPrompt } from './utils/promptLoader.js';

export type GameMasterResponse = {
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
    answer: 'yes' | 'no' | 'unknown' | 'irrelevant';
    reasoning: string;
  };
}

const debugLog = (message: string) => {
  const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
  
  // eslint-disable-next-line no-console
  console.log(`[${timestamp}] ${message}`);
};

export async function answerQuestion(
  secretWord: string,
  question: string,
): Promise<AnswerQuestionResult> {
  try {
    debugLog('🧠 LLM START: Question answering request');
    
    const promptTemplate = loadPrompt('answerQuestion.prompt.txt');
    
    // Replace placeholders in the prompt
    const prompt = promptTemplate
      .replace('{secretWord}', secretWord)
      .replace('{question}', question);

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

    // Validate answer type
    const validAnswers = [
      'yes',
      'no',
      'unknown',
      'irrelevant',
    ];

    if (!validAnswers.includes(parsedResponse.answer)) {
      return {
        success: false,
        error: `Invalid answer type: ${parsedResponse.answer}`,
      };
    }

    return {
      success: true,
      isValid: true,
      result: {
        answer: parsedResponse.answer,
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
