import { SupportedLanguage } from './languages.js';

// Re-export language types and configurations
export type { SupportedLanguage } from './languages.js';
export {
 SUPPORTED_LANGUAGES, LANGUAGE_CONFIGS, SupportedLanguageSchema, DEFAULT_LANGUAGE, 
} from './languages.js';

// I18n exports
export { translations } from './i18n/index.js';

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
  ttsEnabled: boolean;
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
  answer: string; // Allow any language answer (да/нет/yes/no/etc) or empty string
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


