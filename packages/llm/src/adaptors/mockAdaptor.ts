import type {
  LLMAdaptor, LLMRequest, LLMResult, LLMResponse, 
} from '../contracts/LLMAdaptor.js';

const debugLog = (message: string) => {
  const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
  
  // eslint-disable-next-line no-console
  console.log(`[${timestamp}] ${message}`);
};

// Default delay for simulating network latency
const DEFAULT_MOCK_DELAY = 100;

// Simulate network delay for more realistic testing
const simulateDelay = async (ms: number = DEFAULT_MOCK_DELAY) => {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
};

// Generate mock responses based on prompt content analysis
const generateMockResponse = (request: LLMRequest): string => {
  const promptLower = request.prompt.toLowerCase();
  
  // Question validation mock response - matches questionValidator.prompt.txt
  if (promptLower.includes('strict validator') || promptLower.includes('validation rules') || promptLower.includes('analyze this question')) {
    return JSON.stringify({
      isValid: true,
      issues: [],
    });
  }
  
  // Secret word generation mock response - matches secretWordGenerator.prompt.txt  
  if (promptLower.includes('generate a secret word') || promptLower.includes('concrete noun') || promptLower.includes('good examples:')) {
    return JSON.stringify({
      word: 'apple',
      reasoning: 'Classic 20Q word perfect for testing - concrete, familiar object with clear yes/no properties',
    });
  }
  
  // Game master question answering mock response - matches answerQuestion.prompt.txt
  if (promptLower.includes('game master') || promptLower.includes('your role is to answer') || promptLower.includes('never reveal the secret word')) {
    return JSON.stringify({
      answer: 'yes',
      reasoning: 'Mock response for debugging - always returns yes to simplify testing',
    });
  }
  
  // Agent strategic action generation (combined question/guess decision)
  if (promptLower.includes('strategic') && (promptLower.includes('action') || promptLower.includes('decide whether'))) {
    // Count questions asked and analyze context
    const questionCount = (request.prompt.match(/Q\d+:/g) || []).length;
    const LATE_GAME_THRESHOLD = 15;
    const MID_GAME_THRESHOLD = 5;
    const isLateGame = questionCount >= LATE_GAME_THRESHOLD;
    const isMidGame = questionCount >= MID_GAME_THRESHOLD;
    
    // Check what questions have already been asked to avoid duplicates
    const askedQuestions = (request.prompt.match(/Q\d+: "(.+?)" →/g) || [])
      .map((q) => q.replace(/Q\d+: "(.+?)" →/, '$1').toLowerCase());
    
    // Late game with strong evidence - make a guess
    if (isLateGame && promptLower.includes('food') && promptLower.includes('fruit')) {
      return JSON.stringify({
        actionType: 'guess',
        question: 'Is it apple?',
        reasoning: 'Late game with strong evidence pointing to apple: food, fruit, common',
        confidence: 0.85,
      });
    }
    
    // Choose different questions based on what's been asked
    const strategicQuestions = [
      'Is it alive?',
      'Is it man-made?', 
      'Is it bigger than a breadbox?',
      'Is it electronic?',
      'Is it food?',
      'Can you hold it in your hand?',
    ];
    
    // Find first unasked question
    const availableQuestions = strategicQuestions.filter((q) => 
      !askedQuestions.some((asked) => asked.includes(q.toLowerCase().replace('?', ''))));
    
    const questionToAsk = availableQuestions[0] || 'Is it common?';
    
    return JSON.stringify({
      actionType: 'question',
      question: questionToAsk,
      reasoning: isMidGame ? 
        'Building on previous answers to narrow down possibilities' : 
        'Strategic broad category question to start narrowing down possibilities',
      confidence: 0.8,
    });
  }
  
  // Legacy support for old strategic question format
  if (promptLower.includes('strategic question') || promptLower.includes('what question should')) {
    return JSON.stringify({
      question: 'Is it alive?',
      reasoning: 'Strategic broad category question to start narrowing down possibilities',
      confidence: 0.8,
      shouldGuess: false,
    });
  }
  
  // Legacy support for old guess decision format
  if (promptLower.includes('should make a guess') || promptLower.includes('guess decision')) {
    return JSON.stringify({
      shouldMakeGuess: false,
      confidence: 0.6,
      likelyAnswer: 'apple',
      reasoning: 'Not enough information yet to make a confident guess',
    });
  }
  
  // Default fallback response
  return JSON.stringify({
    response: 'Mock LLM response for debugging',
    note: 'This is a mock response to avoid token consumption during development',
  });
};

const generateCompletion = async (request: LLMRequest): Promise<LLMResult> => {
  try {
    debugLog('🎭 MOCK LLM START: Processing request (no tokens consumed)');
    
    // Simulate realistic API delay
    const REALISTIC_API_DELAY = 150;

    await simulateDelay(REALISTIC_API_DELAY);
    
    const content = generateMockResponse(request);
    
    debugLog('🎭 MOCK LLM COMPLETE: Generated mock response');
    
    const response: LLMResponse = {
      content,
      usage: {
        inputTokens: 0,
        outputTokens: 0,
        totalTokens: 0,
      },
    };

    return {
      success: true,
      response,
    };
  } catch (error) {
    debugLog('🎭 MOCK LLM ERROR: Mock adapter failed');
    
    return {
      success: false,
      error: `Mock LLM error: ${error instanceof Error ? error.message : String(error)}`,
      originalError: error,
    };
  }
};

const getDefaultModel = (): string => 'mock-gpt-test';

const isConfigured = (): boolean => true; // Mock adapter is always "configured"

export const mockAdaptor: LLMAdaptor = {
  generateCompletion,
  getDefaultModel,
  isConfigured,
};
