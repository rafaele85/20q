// Agent Player - Copy frontend Home.tsx pattern exactly

import {
  getAgentPersonality,
  generateStrategicAction,
  type AgentPersonality,
  type GameStateAnalysis,
} from '@20q/llm';
import { submitQuestion, joinRoom } from './tools.js';
import type {
  ExtendedRoomState,
  QuestionAnswer,
  Player,
} from '@20q/types';

// Agent player configuration
export type AgentPlayerConfig = {
  agentName: string;
  personality: string; // 'sherlock', 'maverick', 'sage'
  serverUrl: string;
  roomCode: string;
  avatar: string;
};

// ✅ SINGLE state like frontend - no complex conversions
let currentRoom: ExtendedRoomState | null = null;
let mySocketId: string | null = null;
let agentConfig: AgentPlayerConfig | null = null;
let agentPersonality: AgentPersonality | null = null;
let turnIsMade: boolean = false;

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
export const setCurrentRoom = (room: ExtendedRoomState) => {
  currentRoom = room;
};

export const setMySocketId = (socketId: string) => {
  mySocketId = socketId;
};

export const getCurrentRoom = () => currentRoom;

// Initialize agent player with configuration
export const initializeAgentPlayer = (config: AgentPlayerConfig) => {
  const personality = getAgentPersonality(config.personality);
  
  // Override agentName to use AI-xxx format with unique suffix
  const aiName = generateAIName(personality);
  const updatedConfig = {
    ...config,
    agentName: aiName,
  };
  
  agentConfig = updatedConfig;
  agentPersonality = personality;
  
  // Agent initialized with personality
};

// ✅ Copy frontend turn detection exactly
export const isMyTurn = (): boolean => {
  if (!currentRoom || !currentRoom.currentRound) {
    return false;
  }
  
  // ✅ EXACT same logic as frontend
  return currentRoom.currentRound.turnPlayerId === mySocketId;
};

// ✅ Copy frontend condition: can only act when it's my turn AND not processing
export const canTakeAction = (): boolean => {
  // ✅ EXACT same condition as frontend RoomPanel
  return isMyTurn() && currentRoom?.processingStatus !== 'processing-question';
};

export const getCurrentTurnPlayerName = (): string => {
  if (!currentRoom || !currentRoom.currentRound) {
    return 'Unknown';
  }

  const turnPlayerId = currentRoom.currentRound?.turnPlayerId;
  
  // ✅ EXACT same logic as frontend  
  return currentRoom.players.find((p: Player) => p.id === turnPlayerId)?.name || 'Unknown';
};

// ✅ Copy frontend direct access pattern
export const getQuestionHistory = (): QuestionAnswer[] => {
  // ✅ EXACT same access as frontend QuestionHistory component
  return currentRoom?.currentRound?.questionLog || [];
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
  if (!agentConfig) {
    throw new Error('Agent not initialized. Call initializeAgentPlayer() first');
  }
  
  try {
    // Joining room as agent
    
    // Use static import
    
    const result = await joinRoom({
      roomCode: agentConfig.roomCode,
      agentName: agentConfig.agentName,
      avatar: agentConfig.avatar,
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
    if (isMyTurn() && currentRoom?.processingStatus === 'processing-question') {
      // My turn but processing question - waiting
    }

    return; // Cannot take action, do nothing
  }

  if (!agentConfig) {
    return;
  }

  // Check if turn is already made to prevent duplicate questions
  if (turnIsMade) {
    return;
  }

  // Set flag IMMEDIATELY to prevent multiple scheduled calls
  turnIsMade = true;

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
    roundStatus: currentRoom?.roundStatus || 'idle',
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
  if (!canTakeAction() || !agentConfig) {
    return;
  }

  // Flag already set in checkIfMyTurn() to prevent duplicate scheduling
  
  if (!agentPersonality) {
    return;
  }

  try {
    // Step 1: Build game state analysis for LLM
    const gameState = buildGameStateAnalysis();
    
    // Step 2: Generate strategic action (question or guess)
    const action = await generateStrategicAction(gameState, agentPersonality);
    
    let questionToAsk: string;
    
    if (action.success && action.question) {
      questionToAsk = action.question;
    } else {
      // Step 3: Fallback to simple questions if LLM fails
      questionToAsk = getSimpleFallbackQuestion();
    }

    // Step 4: Submit the question
    if (currentRoom?.id) {
      await submitQuestion(currentRoom.id, questionToAsk);
    }
  } catch {
    // Ultimate fallback if everything fails
    if (currentRoom?.id) {
      const fallbackQuestion = getSimpleFallbackQuestion();
      
      await submitQuestion(currentRoom.id, fallbackQuestion);
    }
  }
};

// ✅ Copy frontend onRoomUpdate pattern exactly  
export const updateAgentState = (roomState: ExtendedRoomState) => {
  if (!agentConfig) {
    return;
  }
  
  // Reset turnIsMade flag when it's no longer my turn (same as disabling input box)
  const wasMyTurn = currentRoom?.currentRound?.turnPlayerId === mySocketId;
  const isNowMyTurn = roomState.currentRound?.turnPlayerId === mySocketId;
  
  // Debug turn changes
  if (wasMyTurn !== isNowMyTurn) {
    const debugLog = (message: string) => {
      const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
      // eslint-disable-next-line no-console
      console.log(`[${timestamp}] ${message}`);
    };
    debugLog(`🔄 Turn change detected: wasMyTurn=${wasMyTurn}, isNowMyTurn=${isNowMyTurn}`);
  }
  
  if (wasMyTurn && !isNowMyTurn) {
    turnIsMade = false;
  }
  
  // ✅ EXACT same as frontend: setCurrentRoom(room)
  setCurrentRoom(roomState);
  
  // ✅ Copy frontend's simple turn check
  checkIfMyTurn();
};

// Get current agent config (for debugging/monitoring)
export const getAgentConfig = () => agentConfig;

// Check if agent is initialized
export const isAgentInitialized = () => agentConfig !== null;
