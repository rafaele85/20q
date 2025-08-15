import type { LLMAdaptor } from '../contracts/LLMAdaptor.js';
import { openAIAdaptor } from '../adaptors/openAIAdaptor.js';
import { mockAdaptor } from '../adaptors/mockAdaptor.js';

const debugLog = (message: string) => {
  const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
  
  // eslint-disable-next-line no-console
  console.log(`[${timestamp}] ${message}`);
};

// Check if mock mode is enabled via environment variable
const isMockMode = (): boolean => {
  // eslint-disable-next-line no-process-env, dot-notation
  const mockEnv = process.env['MOCK_LLM'];
  
  return mockEnv === 'true' || mockEnv === '1';
};

// Get the appropriate LLM adapter based on environment configuration
export const getLLMAdapter = (): LLMAdaptor => {
  const useMock = isMockMode();
  
  if (useMock) {
    debugLog('🎭 Using MOCK LLM adapter - no tokens will be consumed');
    
    return mockAdaptor;
  }
  
  debugLog('🧠 Using OpenAI adapter - tokens will be consumed');
  
  return openAIAdaptor;
};

// Helper to check if currently using mock mode
export const isUsingMockLLM = (): boolean => isMockMode();

// Helper to get current adapter name for debugging
export const getCurrentAdapterName = (): string => {
  return isMockMode() ? 'Mock' : 'OpenAI';
};
