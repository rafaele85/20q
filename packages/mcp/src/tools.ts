import { getSocket } from './connection.js';
import type {
  JoinRoomArgs,
  JoinRoomResult,
  AskQuestionArgs,
  AskQuestionResult,
  GetGameStateArgs,
  GameStateResult,
} from './types.js';
import type { ExtendedRoomState } from '@20q/types';

// Timeout constants
const JOIN_ROOM_TIMEOUT = 10000; // 10 seconds
const QUESTION_TIMEOUT = 30000; // 30 seconds

// Join a game room as an MCP agent
export const joinRoom = async (args: JoinRoomArgs): Promise<JoinRoomResult> => {
  const socket = getSocket();
  
  if (!socket) {
    return {
 success: false,
error: 'Not connected to server', 
};
  }

  const joinPromise = new Promise<JoinRoomResult>((resolve) => {
    // eslint-disable-next-line no-undef
    const timeout = setTimeout(() => {
      resolve({
 success: false,
error: 'Join room timeout after 10 seconds', 
});
    }, JOIN_ROOM_TIMEOUT);

    socket.once('room:joined', (response) => {
      // eslint-disable-next-line no-undef
      clearTimeout(timeout);
      
      if (response.success) {
        resolve({
          success: true,
          playerId: response.playerId,
        });
      } else {
        resolve({
          success: false,
          error: response.error || 'Failed to join room',
        });
      }
    });

    socket.emit('room:join', {
      roomCode: args.roomCode,
      playerName: args.agentName,
      avatar: args.avatar,
    });
  });

  return joinPromise;
};

// Ask a question in the current game
export const askQuestion = async (args: AskQuestionArgs): Promise<AskQuestionResult> => {
  const socket = getSocket();
  
  if (!socket) {
    return {
 success: false,
error: 'Not connected to server', 
};
  }

  const questionPromise = new Promise<AskQuestionResult>((resolve) => {
    // eslint-disable-next-line no-undef
    const timeout = setTimeout(() => {
      resolve({
 success: false,
error: 'Question submission timeout after 30 seconds', 
});
    }, QUESTION_TIMEOUT); // Longer timeout for LLM processing

    socket.once('question:answered', (response) => {
      // eslint-disable-next-line no-undef
      clearTimeout(timeout);
      resolve({
        success: true,
        answer: response.questionEntry?.answer,
      });
    });

    socket.once('question:validation_error', (response) => {
      // eslint-disable-next-line no-undef
      clearTimeout(timeout);
      resolve({
        success: false,
        error: response.error || 'Question validation failed',
      });
    });

    socket.once('question:error', (response) => {
      // eslint-disable-next-line no-undef
      clearTimeout(timeout);
      resolve({
        success: false,
        error: response.error || 'Question submission failed',
      });
    });

    socket.emit('question:submit', {
      roomId: args.roomId,
      question: args.question,
    });
  });

  return questionPromise;
};

// Module state for tracking current room
let currentRoomState: ExtendedRoomState | null = null;

// Update room state (called internally by connection events)
export const updateRoomState = (roomState: ExtendedRoomState) => {
  currentRoomState = roomState;
};

// Get current room state (for AI agent to access complete room data)
export const getCurrentRoomState = () => {
  return currentRoomState;
};

// Get current game state
export const getGameState = async (args: GetGameStateArgs): Promise<GameStateResult> => {
  const socket = getSocket();
  
  if (!socket) {
    return {
 success: false,
error: 'Not connected to server', 
};
  }

  if (!currentRoomState || currentRoomState.id !== args.roomId) {
    return { 
      success: false, 
      error: 'No game state available for the specified room', 
    };
  }

  // Extract relevant game state information
  const currentTurnPlayerId = currentRoomState.currentRound?.turnPlayerId;
  const questionsRemaining = currentRoomState.currentRound?.questionsRemaining;
  
  const gameState = {
    id: currentRoomState.id,
    code: currentRoomState.code,
    players: currentRoomState.players || [],
    ...(currentTurnPlayerId && { currentTurn: currentTurnPlayerId }),
    ...(questionsRemaining !== undefined && { questionsRemaining }),
    roundStatus: currentRoomState.roundStatus || 'idle',
  };

  return {
    success: true,
    roomState: gameState,
  };
};
