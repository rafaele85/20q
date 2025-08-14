import { io, type Socket } from 'socket.io-client';
import type { MCPAgentConfig } from './types.js';
import { updateRoomState } from './tools.js';
import { updateAgentState, isAgentInitialized } from './agentPlayer.js';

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
      // eslint-disable-next-line no-console, no-undef
      console.log(`[MCP Agent ${config.name}] Connected to game server`);
      currentSocket = socket;
      currentConfig = config;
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

// Setup basic event handlers for game events
export const setupEventHandlers = (socket: Socket) => {
  // Connection events
  socket.on('disconnect', () => {
    // eslint-disable-next-line no-console, no-undef
    console.log(`[MCP Agent ${currentConfig?.name}] Disconnected from server`);
  });

  // Room events
  socket.on('room:joined', (data) => {
    // eslint-disable-next-line no-console, no-undef
    console.log(`[MCP Agent ${currentConfig?.name}] Joined room:`, data.room?.code);
    
    if (data.room) {
      updateRoomState(data.room);
    }
  });

  socket.on('room:updated', (room) => {
    // eslint-disable-next-line no-console, no-undef
    console.log(`[MCP Agent ${currentConfig?.name}] Room updated:`, room.code);
    updateRoomState(room);
    
    // Update agent player state if agent is initialized
    if (isAgentInitialized()) {
      updateAgentState(room);
    }
  });

  // Question events
  socket.on('question:answered', (data) => {
    // eslint-disable-next-line no-console, no-undef
    console.log(`[MCP Agent ${currentConfig?.name}] Question answered:`, data.questionEntry?.answer);
  });

  // Turn events
  socket.on('turn:advanced', (data) => {
    // eslint-disable-next-line no-console, no-undef
    console.log(`[MCP Agent ${currentConfig?.name}] Turn advanced to:`, data.currentTurnPlayer?.name);
  });

  // Round events
  socket.on('round:ended', (data) => {
    // eslint-disable-next-line no-console, no-undef
    console.log(`[MCP Agent ${currentConfig?.name}] Round ended:`, data.result);
  });
};

// Get current socket connection
export const getSocket = () => currentSocket;

// Get current agent configuration
export const getConfig = () => currentConfig;

// Check if agent is connected
export const isConnected = () => currentSocket?.connected ?? false;
