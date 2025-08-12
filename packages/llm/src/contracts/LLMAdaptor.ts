export type LLMRequest = {
  prompt: string;
  model: string; // Required since models differ between providers
  temperature?: number;
  maxTokens?: number;
  systemPrompt?: string; // For Claude's system parameter
}

export type LLMResponse = {
  content: string;
  usage?: {
    inputTokens: number;   // Claude uses input_tokens, OpenAI uses prompt_tokens
    outputTokens: number;  // Claude uses output_tokens, OpenAI uses completion_tokens
    totalTokens: number;
  };
}

export type LLMError = {
  success: false;
  error: string;
  originalError?: unknown;
}

export type LLMSuccess = {
  success: true;
  response: LLMResponse;
}

export type LLMResult = LLMSuccess | LLMError;

export type LLMAdaptor = {
  /**
   * Generate completion from the LLM
   */
  generateCompletion: (request: LLMRequest) => Promise<LLMResult>;
  
  /**
   * Get the default model being used
   */
  getDefaultModel: () => string;
  
  /**
   * Check if the adapter is properly configured
   */
  isConfigured: () => boolean;
}
