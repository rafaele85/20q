import { io, type Socket } from 'socket.io-client';
import type { MCPAgentConfig } from './types.js';
import { updateAgentState, isAgentInitialized, setMySocketId } from './agentPlayer.js';

// Module state - private to this module
let currentSocket: Socket | null = null;
let currentConfig: MCPAgentConfig | null = null;

// Connect to game server
export const connect = async (config: MCPAgentConfig) => {
  const connectPromise = new Promise<Socket>((resolve, reject) => {
    const socket = io(config.serverUrl, {
      transports: ['websocket'],
      timeout: 5000,
    });

    socket.on('connect', () => {
      console.log(`[MCP Agent ${config.name}] Connected to game server`);
      currentSocket = socket;
      currentConfig = config;
      
      // ✅ Set socket ID like frontend
      if (socket.id) {
        setMySocketId(socket.id);
      }
      
      setupEventHandlers(socket);
      resolve(socket);
    });

    socket.on('connect_error', (error) => {
      // eslint-disable-next-line no-console, no-undef
      console.error(`[MCP Agent ${config.name}] Connection failed:`, error);
      reject(error);
    });
  });

  return connectPromise;
};

// Disconnect from game server
export const disconnect = () => {
  if (currentSocket) {
    // eslint-disable-next-line no-console, no-undef
    console.log(`[MCP Agent ${currentConfig?.name}] Disconnecting from server`);
    currentSocket.disconnect();
    currentSocket = null;
    currentConfig = null;
  }
};

// ✅ Copy frontend setupEventListeners pattern exactly
export const setupEventHandlers = (socket: Socket) => {
  // Connection events
  socket.on('disconnect', () => {
    console.log(`[MCP Agent ${currentConfig?.name}] Disconnected from server`);
  });

  // ✅ Copy frontend socket.on pattern exactly - ALL events call updateAgentState
  socket.on('player:joined', (data) => {
    console.log(`[MCP Agent ${currentConfig?.name}] Player joined:`, data.player.name);
    if (isAgentInitialized()) {
      updateAgentState(data.room);
    }
  });

  socket.on('player:left', (data) => {
    console.log(`[MCP Agent ${currentConfig?.name}] Player left`);
    if (isAgentInitialized()) {
      updateAgentState(data.room);
    }
  });

  socket.on('round:started', (data) => {
    if (data.success) {
      console.log(`[MCP Agent ${currentConfig?.name}] Round started`);
      if (isAgentInitialized()) {
        updateAgentState(data.room);
      }
    }
  });

  socket.on('room:updated', (room) => {
    console.log(`[MCP Agent ${currentConfig?.name}] Room updated:`, room.code);
    if (isAgentInitialized()) {
      updateAgentState(room);
    }
  });

  socket.on('room:status_changed', (data) => {
    console.log(`[MCP Agent ${currentConfig?.name}] Room status changed to:`, data.status);
    if (isAgentInitialized()) {
      updateAgentState(data.room);
    }
  });

  socket.on('turn:advanced', (data) => {
    console.log(`[MCP Agent ${currentConfig?.name}] Turn advanced to:`, data.currentTurnPlayer.name);
    if (isAgentInitialized()) {
      updateAgentState(data.room);
    }
  });

  socket.on('question:answered', (data) => {
    console.log(`[MCP Agent ${currentConfig?.name}] Question answered:`, data.questionEntry.question, '→', data.questionEntry.answer);
    if (isAgentInitialized()) {
      updateAgentState(data.room);
    }
  });

  socket.on('question:validation_error', (data) => {
    console.log(`[MCP Agent ${currentConfig?.name}] Question validation failed:`, data.error, data.issues);
  });

  socket.on('question:error', (data) => {
    console.error(`[MCP Agent ${currentConfig?.name}] Question submission error:`, data.error);
  });

  socket.on('round:ended', (data) => {
    console.log(`[MCP Agent ${currentConfig?.name}] Round ended:`, data.result, 'Secret word:', data.secretWord);
    if (isAgentInitialized()) {
      updateAgentState(data.room);
    }
  });

  socket.on('round:reset', (data) => {
    if (data.success) {
      console.log(`[MCP Agent ${currentConfig?.name}] Round reset to lobby`);
      if (isAgentInitialized()) {
        updateAgentState(data.room);
      }
    }
  });

  // ✅ Set socket ID when it becomes available
  socket.on('room:joined', (data) => {
    console.log(`[MCP Agent ${currentConfig?.name}] Joined room:`, data.room?.code);
    if (data.room && isAgentInitialized()) {
      updateAgentState(data.room);
    }
  });
};

// Get current socket connection
export const getSocket = () => currentSocket;

// Get current agent configuration
export const getConfig = () => currentConfig;

// Check if agent is connected
export const isConnected = () => currentSocket?.connected ?? false;
