// Agent Player - Copy frontend Home.tsx pattern exactly

import {
  getAgentPersonality,
  type AgentPersonality,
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

// ✅ Simple question pool for agent
const getAvailableQuestions = (): string[] => {
  const simpleQuestions = [
    'Is it alive?',
    'Is it man-made?',
    'Is it bigger than a breadbox?',
    'Is it something you can hold?',
    'Is it used indoors?',
    'Is it electronic?',
    'Is it food?',
    'Is it made of metal?',
    'Is it round?',
    'Is it apple?', // Simple guess attempt
  ];
  
  // Pick next question based on what hasn't been asked  
  const askedQuestions = getAskedQuestions();
  
  return simpleQuestions.filter(
    (q) => !askedQuestions.includes(q.toLowerCase()),
  );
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

  // Add natural delay with personality-based timing
  const AGGRESSIVE_DELAY = 1500;
  const CONSERVATIVE_DELAY = 3000;
  const DEFAULT_DELAY = 2500;
  const RANDOM_MAX = 1000;
  const personalityDelay = agentPersonality?.style === 'aggressive' ? AGGRESSIVE_DELAY : 
                          agentPersonality?.style === 'conservative' ? CONSERVATIVE_DELAY : DEFAULT_DELAY;
  const randomDelay = Math.random() * RANDOM_MAX;
  const totalDelay = personalityDelay + randomDelay;
  
  void setTimeout(() => {
    void takeTurn();
  }, totalDelay);
};

export const takeTurn = async () => {
  // ✅ Use EXACT same condition as frontend
  if (!canTakeAction() || !agentConfig) {
    return;
  }

  // Set flag to prevent duplicate turns
  turnIsMade = true;
  
  // ✅ Debug room state like the bug report
  getQuestionHistory();

  // ✅ Copy frontend's question selection logic (simplified)
  const availableQuestions = getAvailableQuestions();

  // Available questions for agent
  
  if (availableQuestions.length === 0) {
    return;
  }

  const [question] = availableQuestions;

  if (!question) {
    return;
  }
  
  // Asking question

  try {
    // ✅ Copy frontend submitQuestion exactly
    if (currentRoom?.id) {
      await submitQuestion(currentRoom.id, question);
    }
  } catch {
    // Failed to submit question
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
