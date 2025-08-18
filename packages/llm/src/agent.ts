// Basic types for LLM Player Agent

export const DEFAULT_CONFIDENCE = 0.5;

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

// Combined result type for strategic action (question or guess)
export type StrategicActionResult = {
  success: boolean;
  actionType?: 'question' | 'guess';
  question?: string; // For both regular questions and "Is it [word]?" guesses
  reasoning?: string;
  confidence?: number; // 0-1, confidence in this action
  error?: string;
};
