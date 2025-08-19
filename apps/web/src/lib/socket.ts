import { io, Socket } from 'socket.io-client';
import type { ExtendedRoomState, SupportedLanguage } from '@20q/types';
import { DEFAULT_LANGUAGE } from '@20q/types';

type EventCallbacks = {
  onConnect?: () => void;
  onDisconnect?: () => void;
  onRoomUpdate?: (room: ExtendedRoomState) => void;
  onQuestionAnswered?: (data: { questionEntry: { question: string; answer: string }; room: ExtendedRoomState }) => void;
  onQuestionValidationError?: (data: { error: string; issues: string[] }) => void;
  onQuestionError?: (data: { error: string }) => void;
  onRoundEnded?: (data: { result: string; winnerName?: string; secretWord: string; room: ExtendedRoomState }) => void;
};

// Module-level data
let socket: Socket | null = null;
let callbacks: EventCallbacks = {};

const setupEventListeners = () => {
  if (!socket) {
    return;
  }

  socket.on('connect', () => {
    // eslint-disable-next-line no-console
    console.log('🔌 SOCKET: Connected to server', socket?.id);
    // eslint-disable-next-line no-console
    console.trace('🔌 SOCKET: Connect trace');
    callbacks.onConnect?.();
  });

  socket.on('disconnect', () => {
    // eslint-disable-next-line no-console
    console.log('🔌 SOCKET: Disconnected from server');
    // eslint-disable-next-line no-console
    console.trace('🔌 SOCKET: Disconnect trace');
    callbacks.onDisconnect?.();
  });

  socket.on('player:joined', (data) => {
    // eslint-disable-next-line no-console
    console.log('Player joined:', data.player.name);
    callbacks.onRoomUpdate?.(data.room);
  });

  socket.on('player:left', (data) => {
    // eslint-disable-next-line no-console
    console.log('Player left');
    callbacks.onRoomUpdate?.(data.room);
  });

  socket.on('round:started', (data) => {
    if (data.success) {
      // eslint-disable-next-line no-console
      console.log('Round started');
      callbacks.onRoomUpdate?.(data.room);
    }
  });

  socket.on('room:updated', (room) => {
    // eslint-disable-next-line no-console
    console.log('🔄 FRONTEND: Room updated:', room.code);
    callbacks.onRoomUpdate?.(room);
  });

  socket.on('room:status_changed', (data) => {
    // eslint-disable-next-line no-console
    console.log('🔄 FRONTEND: Room status changed to:', data.status, 'Room:', data.room.code);
    callbacks.onRoomUpdate?.(data.room);
  });

  socket.on('turn:advanced', (data) => {
    // eslint-disable-next-line no-console
    console.log('Turn advanced to:', data.currentTurnPlayer.name);
    callbacks.onRoomUpdate?.(data.room);
  });

  socket.on('question:answered', (data) => {
    // eslint-disable-next-line no-console
    console.log('📡 FRONTEND RECEIVED: question:answered event');
    // eslint-disable-next-line no-console
    console.log('Question answered:', data.questionEntry.question, '→', data.questionEntry.answer);
    callbacks.onRoomUpdate?.(data.room);
    callbacks.onQuestionAnswered?.(data);
    // eslint-disable-next-line no-console
    console.log('📡 FRONTEND UPDATED: Room state updated in UI');
  });

  socket.on('question:validation_error', (data) => {
    // eslint-disable-next-line no-console
    console.log('Question validation failed:', data.error, data.issues);
    callbacks.onQuestionValidationError?.(data);
  });

  socket.on('question:error', (data) => {
    // eslint-disable-next-line no-console
    console.error('Question submission error:', data.error);
    callbacks.onQuestionError?.(data);
  });

  socket.on('round:ended', (data) => {
    // eslint-disable-next-line no-console
    console.log('Round ended:', data.result, 'Secret word:', data.secretWord);
    callbacks.onRoomUpdate?.(data.room);
    callbacks.onRoundEnded?.(data);
  });

  socket.on('round:reset', (data) => {
    if (data.success) {
      // eslint-disable-next-line no-console
      console.log('Round reset to lobby');
      callbacks.onRoomUpdate?.(data.room);
    }
  });

  socket.on('room:state', (response) => {
    if (response.success && response.room) {
      // eslint-disable-next-line no-console
      console.log('🔄 FRONTEND: Room state fetched:', response.room.code);
      callbacks.onRoomUpdate?.(response.room);
    } else {
      // eslint-disable-next-line no-console
      console.error('Failed to fetch room state:', response.error);
    }
  });
};

export const connect = (newCallbacks?: EventCallbacks) => {
  // Only create socket connection once
  if (!socket) {
    socket = io('http://localhost:3000');
    setupEventListeners();
  }

  // Update callbacks (allow updating callbacks on subsequent calls)
  if (newCallbacks) {
    callbacks = {
      ...callbacks,
      ...newCallbacks,
    };
  }

  return socket;
};

export const updateCallbacks = (newCallbacks: EventCallbacks) => {
  callbacks = {
    ...callbacks,
    ...newCallbacks, 
  };
};

export const disconnect = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const createRoom = async (params: { hostNickname: string; avatar: string; hostId?: string; language?: SupportedLanguage }) => {
  const {
 hostNickname, avatar, hostId, language = DEFAULT_LANGUAGE, 
} = params;

  if (!socket) {
    throw new Error('Socket not connected');
  }

  socket.emit('room:create', { 
    hostId, 
    hostNickname,
    avatar,
    language,
  });
  
  return new Promise<ExtendedRoomState>((resolve, reject) => {
    socket?.once('room:created', (response) => {
      if (response.success && response.room) {
        // eslint-disable-next-line no-console
        console.log('Room created:', response.room.code);
        resolve(response.room);
      } else {
        // eslint-disable-next-line no-console
        console.error('Failed to create room:', response.error);
        reject(new Error(response.error));
      }
    });
  });
};

export const joinRoom = async (params: { roomCode: string; playerName: string; avatar: string }) => {
  const {
 roomCode, playerName, avatar, 
} = params;

  if (!socket) {
    throw new Error('Socket not connected');
  }

  socket.emit('room:join', {
    roomCode,
    playerName,
    avatar,
  });
  
  return new Promise<ExtendedRoomState>((resolve, reject) => {
    socket?.once('room:joined', (response) => {
      if (response.success && response.room) {
        // eslint-disable-next-line no-console
        console.log('Joined room:', response.room.code);
        resolve(response.room);
      } else {
        // eslint-disable-next-line no-console
        console.error('Failed to join room:', response.error);
        reject(new Error(response.error));
      }
    });
  });
};

export const startRound = async (roomId: string) => {
  if (!socket) {
    throw new Error('Socket not connected');
  }

  socket.emit('round:start', { roomId });
  
  return new Promise<ExtendedRoomState>((resolve, reject) => {
    socket?.once('round:started', (response) => {
      if (response.success && response.room) {
        // eslint-disable-next-line no-console
        console.log('Round started in room:', response.room.code);
        resolve(response.room);
      } else {
        // eslint-disable-next-line no-console
        console.error('Failed to start round:', response.error);
        reject(new Error(response.error));
      }
    });
  });
};

export const resetRound = async (roomId: string) => {
  if (!socket) {
    throw new Error('Socket not connected');
  }

  socket.emit('round:reset', { roomId });
  
  return new Promise<ExtendedRoomState>((resolve, reject) => {
    socket?.once('round:reset', (response) => {
      if (response.success && response.room) {
        // eslint-disable-next-line no-console
        console.log('Round reset to lobby in room:', response.room.code);
        resolve(response.room);
      } else {
        // eslint-disable-next-line no-console
        console.error('Failed to reset round:', response.error);
        reject(new Error(response.error));
      }
    });
  });
};

export const submitQuestion = async (roomId: string, questionText: string) => {
  if (!socket) {
    throw new Error('Socket not connected');
  }

  socket.emit('question:submit', {
    roomId,
    question: questionText,
  });
};

export const getSocket = () => {
  return socket;
};

export const isConnected = () => {
  return socket ? socket.connected : false;
};

export const fetchRoomState = (roomId: string) => {
  if (!socket) {
    throw new Error('Socket not connected');
  }

  // Request current room state for this room ID
  socket.emit('room:get_state', { roomId });
};

export const leaveRoom = async (roomId: string): Promise<{ success: boolean; error?: string }> => {
  if (!socket) {
    throw new Error('Socket not connected');
  }

  // Store socket reference so TypeScript knows it's not null
  const socketRef = socket;

  return new Promise((resolve) => {
    // Set up one-time listener for the response
    const handleResponse = (response: { success: boolean; error?: string; message?: string }) => {
      resolve({
        success: response.success,
        ...(response.error && { error: response.error }),
      });
    };

    socketRef.once('room:left', handleResponse);

    // Emit the leave room event
    socketRef.emit('room:leave', { roomId });

    // Set a timeout in case server doesn't respond
    setTimeout(() => {
      socketRef.off('room:left', handleResponse);
      resolve({
        success: false,
        error: 'Request timeout',
      });
    }, 5000);
  });
};

// Socket will be initialized by App.tsx useEffect
