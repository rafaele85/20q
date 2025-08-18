// Agent Player - Copy frontend Home.tsx pattern exactly

import {
  getAgentPersonality,
  generateStrategicAction,
  type AgentPersonality,
  type GameStateAnalysis,
} from '@20q/llm';
import { submitQuestion, joinRoom } from './tools.js';
import type {
  QuestionAnswer,
  Player,
} from '@20q/types';
import {
  getCurrentRoom,
  getMySocketId,
  getAgentConfig,
  getCurrentPersonality,
  getTurnIsMade,
  setAgentConfig,
  setAgentPersonality,
  setTurnIsMade,
  setRoomStateChangeCallback,
  type AgentPlayerConfig,
} from './state.js';

// Generate AI name using convention: AI-PersonalityName-UniqueId
const generateAIName = (personality: AgentPersonality): string => {
  const BASE = 36;
  const START_INDEX = 2;
  const END_INDEX = 6;
  const uniqueId = Math.random()
    .toString(BASE)
    .substring(START_INDEX, END_INDEX)
    .toUpperCase();

  return `AI-${personality.name}-${uniqueId}`;
};

// ✅ Copy frontend's simple state setters
// State management functions moved to state.ts

// Initialize agent player with configuration
export const initializeAgentPlayer = (config: AgentPlayerConfig) => {
  const personality = getAgentPersonality(config.personality);
  
  // Override agentName to use AI-xxx format with unique suffix
  const aiName = generateAIName(personality);
  const updatedConfig = {
    ...config,
    agentName: aiName,
  };
  
  setAgentConfig(updatedConfig);
  setAgentPersonality(personality);
  
  // Set up the callback to handle room state changes
  setRoomStateChangeCallback(handleRoomStateChange);
  
  // Agent initialized with personality
};

// ✅ Copy frontend turn detection exactly
export const isMyTurn = (): boolean => {
  const currentRoom = getCurrentRoom();
  
  if (!currentRoom || !currentRoom.currentRound) {
    return false;
  }
  
  // ✅ EXACT same logic as frontend
  return getCurrentRoom()?.currentRound?.turnPlayerId === getMySocketId();
};

// ✅ Copy frontend condition: can only act when it's my turn AND not processing
export const canTakeAction = (): boolean => {
  // ✅ EXACT same condition as frontend RoomPanel
  return isMyTurn() && getCurrentRoom()?.processingStatus !== 'processing-question';
};

export const getCurrentTurnPlayerName = (): string => {
  const currentRoom = getCurrentRoom();
  
  if (!currentRoom || !currentRoom.currentRound) {
    return 'Unknown';
  }

  const turnPlayerId = getCurrentRoom()?.currentRound?.turnPlayerId;
  
  // ✅ EXACT same logic as frontend  
  return getCurrentRoom()?.players?.find((p: Player) => p.id === turnPlayerId)?.name || 'Unknown';
};

// ✅ Copy frontend direct access pattern
export const getQuestionHistory = (): QuestionAnswer[] => {
  // ✅ EXACT same access as frontend QuestionHistory component
  return getCurrentRoom()?.currentRound?.questionLog || [];
};

export const getAskedQuestions = (): string[] => {
  // ✅ Same filtering logic as agent's current implementation but simpler
  return getQuestionHistory().map((entry) => entry.question.toLowerCase());
};

export const hasQuestionBeenAsked = (question: string): boolean => {
  const askedQuestions = getAskedQuestions();

  return askedQuestions.includes(question.toLowerCase());
};

// Join a game room as an agent player
export const joinGameAsAgent = async () => {
  if (!getAgentConfig()) {
    throw new Error('Agent not initialized. Call initializeAgentPlayer() first');
  }
  
  try {
    // Joining room as agent
    
    // Use static import
    
    const result = await joinRoom({
      roomCode: getAgentConfig()?.roomCode || '',
      agentName: getAgentConfig()?.agentName || '',
      avatar: getAgentConfig()?.avatar || '',
    });
    
    if (!result.success) {
      throw new Error(`Failed to join room: ${result.error}`);
    }
    
    // Successfully joined room
    
    return result;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown connection error';

    // Failed to join room

    throw new Error(`Agent connection failed: ${errorMessage}`);
  }
};

// ✅ Copy frontend turn handling pattern
export const checkIfMyTurn = () => {
  if (!canTakeAction()) {
    // ✅ EXACT same condition check as frontend
    if (isMyTurn() && getCurrentRoom()?.processingStatus === 'processing-question') {
      // My turn but processing question - waiting
    }

    return; // Cannot take action, do nothing
  }

  if (!getAgentConfig()) {
    return;
  }

  // Check if turn is already made to prevent duplicate questions
  if (getTurnIsMade()) {
    return;
  }

  // Set flag IMMEDIATELY to prevent multiple scheduled calls
  setTurnIsMade(true);

  // Add minimal delay for responsiveness
  const MIN_DELAY = 500;
  const MAX_DELAY = 1000;
  const totalDelay = MIN_DELAY + Math.random() * (MAX_DELAY - MIN_DELAY);
  
  void setTimeout(() => {
    void takeTurn();
  }, totalDelay);
};

// Build game state analysis for LLM (excluding player names)
const buildGameStateAnalysis = (): GameStateAnalysis => {
  const questionHistory = getQuestionHistory();
  const MAX_QUESTIONS = 20;
  
  return {
    questionsAsked: questionHistory
      .filter((entry) => entry.answer !== '') // Only include answered questions
      .map((entry) => ({
        question: entry.question,
        answer: entry.answer as 'yes' | 'no' | 'unknown' | 'irrelevant',
        playerName: '', // Keep field for type compatibility but don't use
      })),
    questionsRemaining: MAX_QUESTIONS - questionHistory.length,
    currentTurnPlayer: '', // Not needed for strategic decisions
    roundStatus: getCurrentRoom()?.roundStatus || 'idle',
  };
};

// Get simple fallback question if LLM fails
const getSimpleFallbackQuestion = (): string => {
  const simpleQuestions = [
    'Is it alive?',
    'Is it man-made?',
    'Is it bigger than a breadbox?',
    'Is it something you can hold?',
    'Is it electronic?',
    'Is it food?',
  ];
  
  const askedQuestions = getAskedQuestions();
  const availableQuestions = simpleQuestions.filter(
    (q) => !askedQuestions.includes(q.toLowerCase()),
  );
  
  return availableQuestions[0] || 'Is it common?';
};

export const takeTurn = async () => {
  // ✅ Use EXACT same condition as frontend
  if (!canTakeAction() || !getAgentConfig()) {
    return;
  }

  // Flag already set in checkIfMyTurn() to prevent duplicate scheduling
  
  if (!getCurrentPersonality() || !getCurrentRoom()) {
    return;
  }

  try {
    // Step 1: Build game state analysis for LLM
    const gameState = buildGameStateAnalysis();
    
    // Step 2: Generate strategic action (question or guess)
    const currentPersonality = getCurrentPersonality();
    const currentRoom = getCurrentRoom();
    
    if (!currentPersonality || !currentRoom) {
      return;
    }
    
    const action = await generateStrategicAction({ 
      gameState, 
      personality: currentPersonality, 
      language: currentRoom.settings.language, 
    });
    
    let questionToAsk: string;
    
    if (action.success && action.question) {
      questionToAsk = action.question;
    } else {
      // Step 3: Fallback to simple questions if LLM fails
      questionToAsk = getSimpleFallbackQuestion();
    }

    // Step 4: Submit the question
    const roomForSubmission = getCurrentRoom();
    
    if (roomForSubmission?.id) {
      await submitQuestion(roomForSubmission.id, questionToAsk);
    }
  } catch {
    // Ultimate fallback if everything fails
    const roomForFallback = getCurrentRoom();
    
    if (roomForFallback?.id) {
      const fallbackQuestion = getSimpleFallbackQuestion();
      
      await submitQuestion(roomForFallback.id, fallbackQuestion);
    }
  }
};

// ✅ Copy frontend onRoomUpdate pattern exactly  
// This function will be called after room state updates to handle turn logic
export const handleRoomStateChange = () => {
  if (!getAgentConfig()) {
    return;
  }
  
  // ✅ Copy frontend's simple turn check
  checkIfMyTurn();
};

// Note: getAgentConfig and isAgentInitialized are now in state.ts
