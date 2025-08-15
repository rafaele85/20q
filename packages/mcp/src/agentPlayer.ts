// Agent Player - Copy frontend Home.tsx pattern exactly

import {
  getAgentPersonality,
  type AgentPersonality,
} from '@20q/llm';
import { submitQuestion } from './tools.js';
import type { ExtendedRoomState, QuestionAnswer, Player } from '@20q/types';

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
  const uniqueId = Math.random().toString(36).substring(2, 6).toUpperCase();

  return `AI-${personality.name}-${uniqueId}`;
};

// ✅ Copy frontend's simple state setters
export const setCurrentRoom = (room: ExtendedRoomState) => {
  currentRoom = room;
  console.log(`[Agent] Room updated: ${room.code}, Round status: ${room.roundStatus}`);
};

export const setMySocketId = (socketId: string) => {
  mySocketId = socketId;
  console.log(`[Agent] Socket ID set: ${socketId}`);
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
  
  console.log(`[Agent ${aiName}] Initialized with ${personality.name} personality`);
  console.log(`[Agent ${aiName}] Style: ${personality.style}, Risk: ${personality.riskTolerance}`);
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
    console.log(`[Agent ${agentConfig.agentName}] Joining room ${agentConfig.roomCode}...`);
    
    // Import here to avoid circular dependency
    const { joinRoom } = await import('./tools.js');
    
    const result = await joinRoom({
      roomCode: agentConfig.roomCode,
      agentName: agentConfig.agentName,
      avatar: agentConfig.avatar,
    });
    
    if (!result.success) {
      throw new Error(`Failed to join room: ${result.error}`);
    }
    
    console.log(`[Agent ${agentConfig.agentName}] Successfully joined room`);
    
    return result;
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown connection error';

    console.error(`[Agent ${agentConfig.agentName}] Failed to join room:`, errorMessage);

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
      console.log('[Agent] My turn but processing question - waiting...');
    }

    return; // Cannot take action, do nothing
  }

  if (!agentConfig) {
    console.log('[Agent] Cannot take turn - not initialized');

    return;
  }

  // Check if turn is already made to prevent duplicate questions
  if (turnIsMade) {
    console.log(`[Agent ${agentConfig.agentName}] Turn already made, skipping...`);

    return;
  }

  console.log(`[Agent ${agentConfig.agentName}] It's my turn and ready! Taking turn...`);
  
  // Add natural delay with personality-based timing
  const personalityDelay = agentPersonality?.style === 'aggressive' ? 1500 : 
                          agentPersonality?.style === 'conservative' ? 3000 : 2500;
  const randomDelay = Math.random() * 1000;
  const totalDelay = personalityDelay + randomDelay;
  
  console.log(`[Agent ${agentConfig.agentName}] Thinking for ${(totalDelay / 1000).toFixed(1)} seconds...`);
  
  setTimeout(() => {
    takeTurn();
  }, totalDelay);
};

export const takeTurn = async () => {
  // ✅ Use EXACT same condition as frontend
  if (!canTakeAction() || !agentConfig) {
    console.log('[Agent] Cannot take turn - conditions not met');

    return;
  }

  // Set flag to prevent duplicate turns
  turnIsMade = true;
  console.log(`[Agent ${agentConfig.agentName}] Taking turn...`);
  
  // ✅ Debug room state like the bug report
  const questionHistory = getQuestionHistory();

  console.log(`[Agent] Room state analysis:`, {
    hasCurrentRound: !!currentRoom?.currentRound,
    hasQuestionLog: !!currentRoom?.currentRound?.questionLog,
    questionLogLength: questionHistory.length,
    askedQuestions: getAskedQuestions(),
  });

  // ✅ Copy frontend's question selection logic (simplified)
  const availableQuestions = getAvailableQuestions();

  console.log(`[Agent ${agentConfig.agentName}] Available questions:`, availableQuestions);
  
  if (availableQuestions.length === 0) {
    console.log('[Agent] No available questions');

    return;
  }

  const question = availableQuestions[0];

  if (!question) {
    console.log('[Agent] No valid question available');

    return;
  }
  
  console.log(`[Agent ${agentConfig.agentName}] Asking: "${question}"`);

  try {
    // ✅ Copy frontend submitQuestion exactly
    if (currentRoom?.id) {
      await submitQuestion(currentRoom.id as string, question);
      console.log(`[Agent ${agentConfig?.agentName}] Question submitted successfully`);
    } else {
      console.error(`[Agent ${agentConfig?.agentName}] Cannot submit question - no room ID`);
    }
  } catch (error) {
    console.error(`[Agent ${agentConfig?.agentName}] Failed to submit question:`, error);
  }
};

// ✅ Copy frontend onRoomUpdate pattern exactly  
export const updateAgentState = (roomState: ExtendedRoomState) => {
  if (!agentConfig) {
    console.warn('[Agent] Cannot update state: Agent not initialized');

    return;
  }
  
  // Reset turnIsMade flag when it's no longer my turn (same as disabling input box)
  const wasMyTurn = currentRoom?.currentRound?.turnPlayerId === mySocketId;
  const isNowMyTurn = roomState.currentRound?.turnPlayerId === mySocketId;
  
  if (wasMyTurn && !isNowMyTurn) {
    turnIsMade = false;
    console.log('[Agent] Turn ended, resetting turnIsMade flag');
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