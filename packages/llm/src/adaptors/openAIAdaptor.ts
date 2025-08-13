import OpenAI from 'openai';
import type {
 LLMAdaptor, LLMRequest, LLMResult, LLMResponse, 
} from '../contracts/LLMAdaptor.js';

// Lazy initialize OpenAI client
let client: OpenAI | null = null;

const getClient = (): OpenAI => {
  if (!client) {
    // eslint-disable-next-line no-process-env, no-undef, dot-notation
    client = new OpenAI({ apiKey: process.env['OPENAI_API_KEY'] });
  }

  return client;
};

// Get model from environment or use default
const getModel = (): string => {
  // eslint-disable-next-line no-process-env, no-undef, dot-notation
  return process.env['OPENAI_MODEL'] || 'gpt-5';
};

// GPT-5 uses default settings only - no custom temperature or token limits supported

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

    const response = await getClient().chat.completions.create({
      model: request.model,
      messages,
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

const getDefaultModel = (): string => getModel();

const isConfigured = (): boolean => {
  // eslint-disable-next-line no-process-env, no-undef, dot-notation
  return Boolean(process.env['OPENAI_API_KEY']);
};

export const openAIAdaptor: LLMAdaptor = {
  generateCompletion,
  getDefaultModel,
  isConfigured,
};
