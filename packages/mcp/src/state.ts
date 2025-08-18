// Centralized state management for MCP agent
import type { Socket } from 'socket.io-client';
import type { ExtendedRoomState } from '@20q/types';
import type { AgentPersonality } from '@20q/llm';
import type { MCPAgentConfig } from './types.js';

// Agent player configuration
export type AgentPlayerConfig = {
  agentName: string;
  personality: string; // 'sherlock', 'maverick', 'sage'
  serverUrl: string;
  roomCode: string;
  avatar: string;
};

// Centralized state
let currentSocket: Socket | null = null;
let currentConfig: MCPAgentConfig | null = null;
let currentRoom: ExtendedRoomState | null = null;
let mySocketId: string | null = null;
let agentConfig: AgentPlayerConfig | null = null;
let agentPersonality: AgentPersonality | null = null;
let turnIsMade: boolean = false;

// Socket state management
export const setSocket = (socket: Socket | null) => {
  currentSocket = socket;
};

export const getSocket = () => currentSocket;

export const setConfig = (config: MCPAgentConfig | null) => {
  currentConfig = config;
};

export const getConfig = () => currentConfig;

// Agent state management
export const setMySocketId = (socketId: string) => {
  mySocketId = socketId;
};

export const getMySocketId = () => mySocketId;

export const setCurrentRoom = (roomState: ExtendedRoomState | null) => {
  currentRoom = roomState;
};

export const getCurrentRoom = () => currentRoom;

export const setAgentConfig = (config: AgentPlayerConfig | null) => {
  agentConfig = config;
};

export const getAgentConfig = () => agentConfig;

export const setAgentPersonality = (personality: AgentPersonality | null) => {
  agentPersonality = personality;
};

export const getCurrentPersonality = () => agentPersonality;

export const setTurnIsMade = (made: boolean) => {
  turnIsMade = made;
};

export const getTurnIsMade = () => turnIsMade;

export const isAgentInitialized = () => agentConfig !== null;

// Callback for when room state changes
let roomStateChangeCallback: (() => void) | null = null;

export const setRoomStateChangeCallback = (callback: (() => void) | null) => {
  roomStateChangeCallback = callback;
};

// Simple state update function (complex logic handled elsewhere)
export const updateRoomState = (roomState: ExtendedRoomState) => {
  currentRoom = roomState;
  
  // Reset turn flag when new room state arrives  
  turnIsMade = false;
  
  // Call the callback if it exists
  if (roomStateChangeCallback) {
    roomStateChangeCallback();
  }
};
