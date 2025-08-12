import OpenAI from 'openai';
import type {
 LLMAdaptor, LLMRequest, LLMResult, LLMResponse, 
} from '../contracts/LLMAdaptor.js';

// Initialize OpenAI client
// eslint-disable-next-line no-process-env, no-undef, dot-notation
const client = new OpenAI({ apiKey: process.env['OPENAI_API_KEY'] });

// Get model from environment or use default
// eslint-disable-next-line no-process-env, no-undef, dot-notation
const defaultModel = process.env['OPENAI_MODEL'] || 'gpt-3.5-turbo';

// Default LLM settings
const DEFAULT_TEMPERATURE = 0.7;
const DEFAULT_MAX_TOKENS = 500;

const generateCompletion = async (request: LLMRequest): Promise<LLMResult> => {
  try {
    const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [];

    // Add system message if provided
    if (request.systemPrompt) {
      messages.push({
        role: 'system',
        content: request.systemPrompt,
      });
    }

    // Add user prompt
    messages.push({
      role: 'user',
      content: request.prompt,
    });

    const response = await client.chat.completions.create({
      model: request.model,
      messages,
      temperature: request.temperature ?? DEFAULT_TEMPERATURE,
      max_tokens: request.maxTokens ?? DEFAULT_MAX_TOKENS,
    });

    const content = response.choices[0]?.message?.content;

    if (!content) {
      return {
        success: false,
        error: 'No content in OpenAI response',
      };
    }

    const responseObj: LLMResponse = { content };

    if (response.usage) {
      responseObj.usage = {
        inputTokens: response.usage.prompt_tokens,
        outputTokens: response.usage.completion_tokens,
        totalTokens: response.usage.total_tokens,
      };
    }

    return {
      success: true,
      response: responseObj,
    };
  } catch (error) {
    return {
      success: false,
      error: `OpenAI API error: ${error instanceof Error ? error.message : String(error)}`,
      originalError: error,
    };
  }
};

const getDefaultModel = (): string => defaultModel;

const isConfigured = (): boolean => {
  // eslint-disable-next-line no-process-env, no-undef, dot-notation
  return Boolean(process.env['OPENAI_API_KEY']);
};

export const openAIAdaptor: LLMAdaptor = {
  generateCompletion,
  getDefaultModel,
  isConfigured,
};
