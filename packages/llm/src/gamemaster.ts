import { openAIAdaptor } from './adaptors/openAIAdaptor.js';
import { loadPrompt } from './utils/promptLoader.js';

export type GameMasterResponse = {
  answer: 'yes' | 'no' | 'unknown' | 'irrelevant';
  reasoning: string;
}

export type AnswerQuestionResult = {
  success: boolean;
  result?: GameMasterResponse;
  error?: string;
}

export async function answerQuestion(
  secretWord: string,
  question: string,
): Promise<AnswerQuestionResult> {
  try {
    const promptTemplate = loadPrompt('answerQuestion.prompt.txt');
    
    // Replace placeholders in the prompt
    const prompt = promptTemplate
      .replace('{secretWord}', secretWord)
      .replace('{question}', question);

    const response = await openAIAdaptor.generateCompletion({
      prompt,
      model: openAIAdaptor.getDefaultModel(),
    });

    if (!response.success) {
      return {
        success: false,
        error: response.error,
      };
    }

    // Debug: Log the raw LLM response
    // eslint-disable-next-line no-console, no-undef
    console.log('\n=== GAME MASTER DEBUG ===');
    // eslint-disable-next-line no-console, no-undef
    console.log(`Secret Word: "${secretWord}"`);
    // eslint-disable-next-line no-console, no-undef
    console.log(`Question: "${question}"`);
    // eslint-disable-next-line no-console, no-undef
    console.log('Raw LLM Response:', response.response.content);

    // Parse the JSON response
    let parsedResponse: GameMasterResponse;

    try {
      parsedResponse = JSON.parse(response.response.content.trim());
      // eslint-disable-next-line no-console, no-undef
      console.log('Parsed JSON:', parsedResponse);
      // eslint-disable-next-line no-console, no-undef
      console.log('=== END GAME MASTER DEBUG ===\n');
    } catch {
      // eslint-disable-next-line no-console, no-undef
      console.log('JSON PARSE ERROR');
      // eslint-disable-next-line no-console, no-undef
      console.log('=== END GAME MASTER DEBUG ===\n');

      return {
        success: false,
        error: 'Invalid JSON response from LLM',
      };
    }

    // Validate the response structure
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
      result: parsedResponse,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
}
