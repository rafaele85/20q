import { z } from 'zod';

// Basic MCP Agent Configuration
export type MCPAgentConfig = {
  id: string;
  name: string;
  serverUrl: string;
};

// MCP Tool Argument Types
export type JoinRoomArgs = {
  roomCode: string;
  agentName: string;
  avatar: string;
};

export type AskQuestionArgs = {
  roomId: string;
  question: string;
};

export type GetGameStateArgs = {
  roomId: string;
};

// MCP Tool Result Types
export type JoinRoomResult = {
  success: boolean;
  playerId?: string;
  error?: string;
};

export type AskQuestionResult = {
  success: boolean;
  answer?: 'yes' | 'no' | 'unknown' | 'irrelevant';
  error?: string;
};

export type GameStateResult = {
  success: boolean;
  roomState?: {
    id: string;
    code: string;
    players: Array<{
      id: string;
      name: string;
      isHost: boolean;
      avatar: string;
    }>;
    currentTurn?: string;
    questionsRemaining?: number;
    roundStatus: 'idle' | 'active' | 'concluded';
  };
  error?: string;
};

// Zod Validation Schemas
export const JoinRoomArgsSchema = z.object({
  roomCode: z.string().min(1, 'Room code is required'),
  agentName: z.string().min(1, 'Agent name is required'),
  avatar: z.string().min(1, 'Avatar is required'),
});

export const AskQuestionArgsSchema = z.object({
  roomId: z.string().min(1, 'Room ID is required'),
  question: z.string().min(1, 'Question is required'),
});

export const GetGameStateArgsSchema = z.object({ roomId: z.string().min(1, 'Room ID is required') });
