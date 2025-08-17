// Basic types for LLM Player Agent

// Question history entry from game state
export type QuestionHistoryEntry = {
  question: string;
  answer: 'yes' | 'no' | 'unknown' | 'irrelevant';
  playerName: string;
};

// Game state analysis structure
export type GameStateAnalysis = {
  questionsAsked: QuestionHistoryEntry[];
  questionsRemaining: number;
  currentTurnPlayer: string;
  roundStatus: 'idle' | 'active' | 'concluded';
};

// Agent personality configuration
export type AgentPersonality = {
  name: string;
  style: 'aggressive' | 'conservative' | 'analytical';
  riskTolerance: number; // 0-1, higher = more willing to guess early
  questionStrategy: 'broad_to_narrow' | 'category_focused' | 'elimination';
};

// Pre-defined agent personalities
export const AGENT_PERSONALITIES: Record<string, AgentPersonality> = {
  sherlock: {
    name: 'Sherlock',
    style: 'analytical',
    riskTolerance: 0.3,
    questionStrategy: 'broad_to_narrow',
  },
  maverick: {
    name: 'Maverick',
    style: 'aggressive',
    riskTolerance: 0.8,
    questionStrategy: 'elimination',
  },
  sage: {
    name: 'Sage',
    style: 'conservative',
    riskTolerance: 0.2,
    questionStrategy: 'category_focused',
  },
};

// Get agent personality by name, with fallback to default
export const getAgentPersonality = (name: string): AgentPersonality => {
  const personality = AGENT_PERSONALITIES[name.toLowerCase()];

  if (!personality) {
    // Return default analytical personality if not found
    const defaultPersonality = AGENT_PERSONALITIES['sherlock'];

    if (!defaultPersonality) {
      throw new Error('Default sherlock personality not found');
    }
    
    return defaultPersonality;
  }
  
  return personality;
};

// Game state insights for decision making
export type GameStateInsights = {
  totalQuestionsAsked: number;
  questionsRemaining: number;
  yesAnswers: number;
  noAnswers: number;
  unknownAnswers: number;
  irrelevantAnswers: number;
  isEarlyGame: boolean;
  isMidGame: boolean;
  isLateGame: boolean;
  progressRatio: number; // 0-1, how far through the game
};

// Analyze game state to extract strategic insights
export const analyzeGameState = (gameState: GameStateAnalysis): GameStateInsights => {
  const totalQuestionsAsked = gameState.questionsAsked.length;
  const yesAnswers = gameState.questionsAsked.filter((q) => q.answer === 'yes').length;
  const noAnswers = gameState.questionsAsked.filter((q) => q.answer === 'no').length;
  const unknownAnswers = gameState.questionsAsked.filter((q) => q.answer === 'unknown').length;
  const irrelevantAnswers = gameState.questionsAsked.filter((q) => q.answer === 'irrelevant').length;
  
  const progressRatio = totalQuestionsAsked / 20; // Assuming 20 question limit
  
  return {
    totalQuestionsAsked,
    questionsRemaining: gameState.questionsRemaining,
    yesAnswers,
    noAnswers,
    unknownAnswers,
    irrelevantAnswers,
    isEarlyGame: totalQuestionsAsked < 5,
    isMidGame: totalQuestionsAsked >= 5 && totalQuestionsAsked < 15,
    isLateGame: totalQuestionsAsked >= 15,
    progressRatio,
  };
};

// Get all questions that received "yes" answers
export const getYesAnswers = (gameState: GameStateAnalysis): string[] => {
  return gameState.questionsAsked
    .filter((entry) => entry.answer === 'yes')
    .map((entry) => entry.question);
};

// Get all questions that received "no" answers
export const getNoAnswers = (gameState: GameStateAnalysis): string[] => {
  return gameState.questionsAsked
    .filter((entry) => entry.answer === 'no')
    .map((entry) => entry.question);
};

// Result type for strategic question generation
export type StrategicQuestionResult = {
  success: boolean;
  question?: string;
  reasoning?: string;
  confidence?: number; // 0-1, how confident the agent is in this question
  shouldGuess?: boolean; // true if agent thinks it should make a guess instead
  error?: string;
};

// Result type for guess decision analysis
export type GuessDecisionResult = {
  success: boolean;
  shouldMakeGuess: boolean;
  confidence?: number; // 0-1, confidence in making a guess
  likelyAnswer?: string; // the word the agent thinks it is
  reasoning?: string;
  error?: string;
};

// Combined result type for strategic action (question or guess)
export type StrategicActionResult = {
  success: boolean;
  actionType?: 'question' | 'guess';
  question?: string; // For both regular questions and "Is it [word]?" guesses
  reasoning?: string;
  confidence?: number; // 0-1, confidence in this action
  error?: string;
};

// Calculate if agent should guess based on confidence and risk tolerance
export const shouldMakeGuess = (
  confidence: number,
  personality: AgentPersonality,
  insights: GameStateInsights,
): boolean => {
  // Convert risk tolerance to confidence threshold
  // Higher risk tolerance = lower confidence threshold needed
  const confidenceThreshold = 1.0 - personality.riskTolerance;
  
  // Adjust threshold based on game phase
  let adjustedThreshold = confidenceThreshold;
  
  if (insights.isLateGame) {
    // In late game, lower threshold (more willing to guess)
    adjustedThreshold = confidenceThreshold * 0.7;
  } else if (insights.isEarlyGame) {
    // In early game, raise threshold (less willing to guess)
    adjustedThreshold = Math.min(confidenceThreshold * 1.3, 0.95);
  }
  
  return confidence >= adjustedThreshold;
};

// Get the confidence threshold for a personality (for reference/debugging)
export const getConfidenceThreshold = (
  personality: AgentPersonality,
  gamePhase: 'early' | 'mid' | 'late' = 'mid',
): number => {
  const baseThreshold = 1.0 - personality.riskTolerance;
  
  if (gamePhase === 'late') {
    return baseThreshold * 0.7;
  } else if (gamePhase === 'early') {
    return Math.min(baseThreshold * 1.3, 0.95);
  }
  
  return baseThreshold;
};
