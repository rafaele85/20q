import {
  io,
  type Socket,
} from 'socket.io-client';
import type { MCPAgentConfig } from './types.js';
import {
  setSocket,
  setConfig,
  getSocket,
  setMySocketId,
  isAgentInitialized,
  updateRoomState,
} from './state.js';

// Connect to game server
export const connect = async (config: MCPAgentConfig) => {
  const connectPromise = new Promise<Socket>((resolve, reject) => {
    const socket = io(config.serverUrl, {
      transports: ['websocket'],
      timeout: 5000,
    });

    socket.on('connect', () => {
      setSocket(socket);
      setConfig(config);
      
      // ✅ Set socket ID like frontend
      if (socket.id) {
        setMySocketId(socket.id);
      }
      
      setupEventHandlers(socket);
      resolve(socket);
    });

    socket.on('connect_error', (error) => {
      reject(error);
    });
  });

  return connectPromise;
};

// Disconnect from game server
export const disconnect = () => {
  const socket = getSocket();
  
  if (socket) {
    socket.disconnect();
    setSocket(null);
    setConfig(null);
  }
};

// ✅ Copy frontend setupEventListeners pattern exactly
export const setupEventHandlers = (socket: Socket) => {
  // Connection events
  socket.on('disconnect', () => {
    // Agent disconnected
  });

  // ✅ Copy frontend socket.on pattern exactly - ALL events call updateRoomState
  socket.on('player:joined', (data) => {
    if (isAgentInitialized()) {
      updateRoomState(data.room);
    }
  });

  socket.on('player:left', (data) => {
    if (isAgentInitialized()) {
      updateRoomState(data.room);
    }
  });

  socket.on('round:started', (data) => {
    if (data.success) {
      if (isAgentInitialized()) {
        updateRoomState(data.room);
      }
    }
  });

  socket.on('room:updated', (room) => {
    if (isAgentInitialized()) {
      updateRoomState(room);
    }
  });

  socket.on('room:status_changed', (data) => {
    if (isAgentInitialized()) {
      updateRoomState(data.room);
    }
  });

  socket.on('turn:advanced', (data) => {
    if (isAgentInitialized()) {
      updateRoomState(data.room);
    }
  });

  socket.on('question:answered', (data) => {
    if (isAgentInitialized()) {
      updateRoomState(data.room);
    }
  });

  socket.on('question:validation_error', () => {
    // Question validation error handled by tools
  });

  socket.on('question:error', () => {
    // Question submission error handled by tools
  });

  socket.on('round:ended', (data) => {
    if (isAgentInitialized()) {
      updateRoomState(data.room);
    }
  });

  socket.on('round:reset', (data) => {
    if (data.success) {
      if (isAgentInitialized()) {
        updateRoomState(data.room);
      }
    }
  });

  // ✅ Set socket ID when it becomes available
  socket.on('room:joined', (data) => {
    if (data.room && isAgentInitialized()) {
      updateRoomState(data.room);
    }
  });
};

// Check if agent is connected
export const isConnected = () => getSocket()?.connected ?? false;
