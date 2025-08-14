// Agent Player - Connects LLM Agent logic to MCP interface for real gameplay

import {
  getAgentPersonality,
  analyzeGameState,
  type AgentPersonality,
  type GameStateAnalysis,
  type QuestionHistoryEntry,
} from '@20q/llm';
import { joinRoom, askQuestion, getGameState } from './tools.js';
import type { ExtendedRoomState } from '@20q/types';

// Agent player configuration
export type AgentPlayerConfig = {
  agentName: string;
  personality: string; // 'sherlock', 'maverick', 'sage'
  serverUrl: string;
  roomCode: string;
  avatar: string;
};

// Agent player state
export type AgentPlayerState = {
  config: AgentPlayerConfig;
  personality: AgentPersonality;
  roomId?: string;
  playerId?: string;
  isMyTurn: boolean;
  gameState?: GameStateAnalysis;
  isProcessingTurn?: boolean; // Prevent duplicate turn processing
};

// Module state
let currentAgentState: AgentPlayerState | null = null;

// Generate AI name using convention: AI-PersonalityName-UniqueId
const generateAIName = (personality: AgentPersonality): string => {
  const uniqueId = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `AI-${personality.name}-${uniqueId}`;
};

// Initialize agent player with configuration
export const initializeAgentPlayer = (config: AgentPlayerConfig) => {
  const personality = getAgentPersonality(config.personality);
  
  // Override agentName to use AI-xxx format with unique suffix
  const aiName = generateAIName(personality);
  const updatedConfig = {
    ...config,
    agentName: aiName,
  };
  
  currentAgentState = {
    config: updatedConfig,
    personality,
    isMyTurn: false,
    isProcessingTurn: false,
  };
  
  console.log(`[Agent ${aiName}] Initialized with ${personality.name} personality`);
  console.log(`[Agent ${aiName}] Style: ${personality.style}, Risk: ${personality.riskTolerance}`);
};

// Convert room state to game state analysis format
const convertRoomToGameState = (roomState: ExtendedRoomState): GameStateAnalysis => {
  const questionsAsked: QuestionHistoryEntry[] = [];
  
  // Debug: Log the room state structure
  console.log(`[Agent] Room state structure:`, {
    hasCurrentRound: !!roomState.currentRound,
    hasQuestionLog: !!roomState.currentRound?.questionLog,
    questionLogLength: roomState.currentRound?.questionLog?.length || 0,
    questionLogEntries: roomState.currentRound?.questionLog || 'undefined'
  });
  
  // Extract question history from room state
  if (roomState.currentRound?.questionLog) {
    for (const entry of roomState.currentRound.questionLog) {
      console.log(`[Agent] Processing question log entry:`, entry);
      if (entry.answer === 'yes' || entry.answer === 'no' || 
          entry.answer === 'unknown' || entry.answer === 'irrelevant') {
        questionsAsked.push({
          question: entry.question,
          answer: entry.answer,
          playerName: entry.playerName,
        });
      }
    }
  } else {
    console.log(`[Agent] No question log found in room state`);
  }
  
  // Find current turn player name
  const currentTurnPlayerId = roomState.currentRound?.turnPlayerId;
  const currentTurnPlayer = currentTurnPlayerId 
    ? roomState.players.find((p) => p.id === currentTurnPlayerId)?.name || ''
    : '';
  
  return {
    questionsAsked,
    questionsRemaining: roomState.currentRound?.questionsRemaining || 20,
    currentTurnPlayer,
    roundStatus: roomState.roundStatus,
  };
};

// Join a game room as an agent player
export const joinGameAsAgent = async () => {
  if (!currentAgentState) {
    throw new Error('Agent not initialized. Call initializeAgentPlayer() first');
  }
  
  const { config } = currentAgentState;
  
  try {
    console.log(`[Agent ${config.agentName}] Joining room ${config.roomCode}...`);
    
    const result = await joinRoom({
      roomCode: config.roomCode,
      agentName: config.agentName,
      avatar: config.avatar,
    });
    
    if (!result.success) {
      throw new Error(`Failed to join room: ${result.error}`);
    }
    
    if (result.playerId) {
      currentAgentState.playerId = result.playerId;
    }
    console.log(`[Agent ${config.agentName}] Successfully joined room`);
    
    return result;
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown connection error';
    console.error(`[Agent ${config.agentName}] Failed to join room:`, errorMessage);
    throw new Error(`Agent connection failed: ${errorMessage}`);
  }
};

// Take a turn - decide whether to ask question or make guess
export const takeTurn = async () => {
  if (!currentAgentState) {
    throw new Error('Agent not initialized');
  }
  
  if (!currentAgentState.roomId) {
    throw new Error('Agent not in a room');
  }
  
  const roomId = currentAgentState.roomId;
  
  console.log(`[Agent ${currentAgentState.config.agentName}] Taking turn...`);
  
  // Get current game state
  const gameStateResult = await getGameState({
    roomId,
  });
  
  if (!gameStateResult.success || !gameStateResult.roomState) {
    throw new Error(`Failed to get game state: ${gameStateResult.error}`);
  }
  
  // Convert to analysis format
  const gameState = convertRoomToGameState(gameStateResult.roomState as ExtendedRoomState);
  currentAgentState.gameState = gameState;
  
  // Analyze game state
  const insights = analyzeGameState(gameState);
  
  console.log(`[Agent ${currentAgentState.config.agentName}] Game analysis:`);
  console.log(`  Questions asked: ${insights.totalQuestionsAsked}`);
  console.log(`  Questions remaining: ${insights.questionsRemaining}`);
  console.log(`  Yes answers: ${insights.yesAnswers}, No answers: ${insights.noAnswers}`);
  console.log(`  Game phase: ${insights.isEarlyGame ? 'Early' : insights.isMidGame ? 'Mid' : 'Late'}`);
  
  // For now, just ask a simple question (Step 6 basic implementation)
  // TODO: In future iterations, integrate LLM-powered strategic question generation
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
  const askedQuestions = gameState.questionsAsked.map((q) => q.question.toLowerCase());
  console.log(`[Agent ${currentAgentState.config.agentName}] Asked questions:`, askedQuestions);
  
  const availableQuestions = simpleQuestions.filter(
    (q) => !askedQuestions.includes(q.toLowerCase()),
  );
  console.log(`[Agent ${currentAgentState.config.agentName}] Available questions:`, availableQuestions);
  
  if (availableQuestions.length === 0) {
    throw new Error('No more questions available');
  }
  
  const nextQuestion = availableQuestions[0];
  if (!nextQuestion) {
    throw new Error('Next question is undefined');
  }
  
  console.log(`[Agent ${currentAgentState.config.agentName}] Asking: "${nextQuestion}"`);
  
  // Submit the question
  const questionResult = await askQuestion({
    roomId,
    question: nextQuestion,
  });
  
  if (!questionResult.success) {
    throw new Error(`Failed to ask question: ${questionResult.error}`);
  }
  
  console.log(`[Agent ${currentAgentState.config.agentName}] Answer received: ${questionResult.answer || 'No answer'}`);
  
  return questionResult;
};

// Update agent state when room state changes
export const updateAgentState = (roomState: ExtendedRoomState) => {
  if (!currentAgentState) {
    console.warn('[Agent] Cannot update state: Agent not initialized');
    return;
  }
  
  try {
  
  // Update room ID
  currentAgentState.roomId = roomState.id;
  
  // Check if it's agent's turn
  const agentName = currentAgentState.config.agentName;
  const currentTurnPlayerId = roomState.currentRound?.turnPlayerId;
  const currentTurnPlayer = currentTurnPlayerId 
    ? roomState.players.find((p) => p.id === currentTurnPlayerId)?.name
    : undefined;
  currentAgentState.isMyTurn = currentTurnPlayer === agentName;
  
  if (currentAgentState.isMyTurn && !currentAgentState.isProcessingTurn) {
    console.log(`[Agent ${agentName}] It's my turn!`);
    
    // Mark as processing to prevent duplicate turns
    currentAgentState.isProcessingTurn = true;
    
    // Add natural delay before AI takes turn, adjusted by personality
    const personality = currentAgentState.personality;
    let baseDelay = 2000; // 2 seconds default
    
    // Adjust delay based on personality style
    if (personality.style === 'aggressive') {
      baseDelay = 1500; // Faster for aggressive agents
    } else if (personality.style === 'conservative') {
      baseDelay = 3000; // Slower for conservative agents
    } else if (personality.style === 'analytical') {
      baseDelay = 2500; // Moderate for analytical agents
    }
    
    const randomDelay = Math.random() * 1500; // 0-1.5 seconds additional randomness
    const totalDelay = baseDelay + randomDelay;
    
    console.log(`[Agent ${agentName}] Thinking for ${(totalDelay / 1000).toFixed(1)} seconds...`);
    
    setTimeout(async () => {
      try {
        await takeTurn();
      } catch (error) {
        console.error(`[Agent ${agentName}] Error taking turn:`, error instanceof Error ? error.message : 'Unknown error');
      } finally {
        // Reset processing flag after turn attempt
        if (currentAgentState) {
          currentAgentState.isProcessingTurn = false;
        }
      }
    }, totalDelay);
  } else if (currentAgentState.isMyTurn && currentAgentState.isProcessingTurn) {
    console.log(`[Agent ${agentName}] Already processing my turn, skipping duplicate`);
  }
  
  } catch (error) {
    console.error('[Agent] Error updating agent state:', error instanceof Error ? error.message : 'Unknown error');
    // Continue execution - don't let state update errors break the agent
  }
};

// Get current agent state (for debugging/monitoring)
export const getAgentState = () => currentAgentState;

// Check if agent is initialized
export const isAgentInitialized = () => currentAgentState !== null;