import { getSocket } from './connection.js';
import type {
  JoinRoomArgs,
  JoinRoomResult,
  AskQuestionArgs,
  AskQuestionResult,
  GetGameStateArgs,
  GameStateResult,
} from './types.js';

// Timeout constants
const JOIN_ROOM_TIMEOUT = 10000; // 10 seconds
const QUESTION_TIMEOUT = 30000; // 30 seconds

// ✅ Copy frontend submitQuestion exactly
export const submitQuestion = async (roomId: string, questionText: string) => {
  const socket = getSocket();
  if (!socket) {
    throw new Error('Socket not connected');
  }

  // ✅ EXACT same emit as frontend
  socket.emit('question:submit', {
    roomId,
    question: questionText,
  });

  // ✅ Simple Promise like frontend (no complex timeout handling for now)
  console.log(`[Agent Tools] Question submitted: "${questionText}"`);
};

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

// ✅ Removed complex room state tracking - using agentPlayer.ts state instead

// Get current game state - simplified since we have direct access now
export const getGameState = async (args: GetGameStateArgs): Promise<GameStateResult> => {
  // Import here to avoid circular dependency
  const { getCurrentRoom } = await import('./agentPlayer.js');
  const currentRoom = getCurrentRoom();
  
  if (!currentRoom || currentRoom.id !== args.roomId) {
    return { 
      success: false, 
      error: 'No game state available for the specified room', 
    };
  }

  return {
    success: true,
    roomState: currentRoom,
  };
};
