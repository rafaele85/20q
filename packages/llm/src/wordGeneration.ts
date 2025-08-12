import { openAIAdaptor } from './adaptors/openAIAdaptor.js';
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

export const generateSecretWord = async (): Promise<WordGenerationResponse> => {
  try {
    // Load prompt template from file
    const promptTemplate = loadPrompt('secretWordGenerator.prompt.txt');

    const result = await openAIAdaptor.generateCompletion({
      prompt: promptTemplate,
      model: openAIAdaptor.getDefaultModel(),
      temperature: 0.8, // Higher temperature for more variety in word selection
      maxTokens: 150,
    });

    if (!result.success) {
      return {
        success: false,
        error: `LLM generation failed: ${result.error}`,
      };
    }

    const { content } = result.response;

    // Debug: Log the raw LLM response
    // eslint-disable-next-line no-console, no-undef
    console.log('\n=== SECRET WORD GENERATION DEBUG ===');
    // eslint-disable-next-line no-console, no-undef
    console.log('Raw LLM Response:', content);

    const wordResult = JSON.parse(content) as SecretWordResult;

    // eslint-disable-next-line no-console, no-undef
    console.log('Parsed Result:', wordResult);
    // eslint-disable-next-line no-console, no-undef
    console.log('=== END DEBUG ===\n');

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
    // eslint-disable-next-line no-console, no-undef
    console.error('Secret word generation failed:', error);

    return {
      success: false,
      error: `Failed to generate secret word: ${error instanceof Error ? error.message : String(error)}`,
    };
  }
};
