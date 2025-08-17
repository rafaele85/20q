import { z } from 'zod';
import { SupportedLanguage, SupportedLanguageSchema } from './languages';

// Re-export language types and configurations
export type { SupportedLanguage, LanguageConfig } from './languages';
export {
 SUPPORTED_LANGUAGES, LANGUAGE_CONFIGS, SupportedLanguageSchema, getLanguageConfig, DEFAULT_LANGUAGE, 
} from './languages';

// Core game entities
export type Player = {
  id: string;
  name: string;
  isHost: boolean;
  avatar: string;
}

export type RoomSettings = {
  maxPlayers: number;
  questionsLimit: number;
  language: SupportedLanguage;
}

export type RoomState = {
  id: string;
  code: string;
  isPublic: boolean;
  hostId: string;
  players: Player[];
  spectators: Player[];
  settings: RoomSettings;
  createdAt: string;
}

export type ExtendedRoomState = RoomState & {
  currentRound: RoundState | null;
  roundStatus: 'idle' | 'active' | 'concluded';
  processingStatus: 'idle' | 'generating-word' | 'processing-question';
}

export type QuestionAnswer = {
  id: string;
  question: string;
  answer: 'yes' | 'no' | 'unknown' | 'irrelevant' | '';
  note?: string;
  playerId: string;
  playerName: string;
  timestamp: string;
}

export type RoundState = {
  id: string;
  roomId: string;
  wordId: string;
  secretWord: string;
  status: 'idle' | 'preloading' | 'active' | 'concluded';
  currentTurn: number;
  turnPlayerId: string | null;
  questionsUsed: number;
  questionsRemaining: number;
  questionLog: QuestionAnswer[];
  guesses: string[];
  startedAt: string | null;
  endedAt: string | null;
  winnerUserId: string | null;
}

export type Word = {
  id: string;
  text: string;
  sourceUrl?: string;
  facts: Record<string, unknown>;
  snippet?: string;
}

// Zod schemas for validation
export const PlayerSchema = z.object({
  id: z.string(),
  name: z.string(),
  isHost: z.boolean(),
  avatar: z.string(),
});

export const RoomSettingsSchema = z.object({
  maxPlayers: z.number(),
  questionsLimit: z.number(),
  language: SupportedLanguageSchema,
});

export const RoomStateSchema = z.object({
  id: z.string(),
  code: z.string(),
  isPublic: z.boolean(),
  hostId: z.string(),
  players: z.array(PlayerSchema),
  spectators: z.array(PlayerSchema),
  settings: RoomSettingsSchema,
  createdAt: z.string(),
});

export const QuestionAnswerSchema = z.object({
  id: z.string(),
  question: z.string(),
  answer: z.enum([
    'yes',
    'no',
    'unknown',
    'irrelevant',
    '',
  ]),
  note: z.string().optional(),
  playerId: z.string(),
  playerName: z.string(),
  timestamp: z.string(),
});

export const RoundStateSchema = z.object({
  id: z.string(),
  roomId: z.string(),
  wordId: z.string(),
  secretWord: z.string(),
  status: z.enum([
    'idle',
    'preloading',
    'active',
    'concluded',
  ]),
  currentTurn: z.number(),
  turnPlayerId: z.string().nullable(),
  questionsUsed: z.number(),
  questionsRemaining: z.number(),
  questionLog: z.array(QuestionAnswerSchema),
  guesses: z.array(z.string()),
  startedAt: z.string().nullable(),
  endedAt: z.string().nullable(),
  winnerUserId: z.string().nullable(),
});

// WebSocket event schemas
export const WSJoinRoomSchema = z.object({
  event: z.literal('room.join'),
  data: z.object({
    roomCode: z.string(),
    playerName: z.string(),
  }),
});

export const WSQuestionSubmitSchema = z.object({
  event: z.literal('question.submit'),
  data: z.object({
    question: z.string(),
    playerId: z.string(),
  }),
});

export const WSGuessSubmitSchema = z.object({
  event: z.literal('guess.submit'),
  data: z.object({
    guess: z.string(),
    playerId: z.string(),
  }),
});

export const WSRoundStartSchema = z.object({
  event: z.literal('round.start'),
  data: z.object({ settings: RoomSettingsSchema }),
});

// WebSocket event types
export type WSJoinRoom = z.infer<typeof WSJoinRoomSchema>;
export type WSQuestionSubmit = z.infer<typeof WSQuestionSubmitSchema>;
export type WSGuessSubmit = z.infer<typeof WSGuessSubmitSchema>;
export type WSRoundStart = z.infer<typeof WSRoundStartSchema>;

export type WSClientEvent = WSJoinRoom | WSQuestionSubmit | WSGuessSubmit | WSRoundStart;
