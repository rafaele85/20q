export { 
  generateSecretWord, 
} from './wordGeneration.js';

export { 
  answerQuestion, 
} from './gamemaster.js';

export {
  getAgentPersonality,
  DEFAULT_CONFIDENCE,
  AGENT_PERSONALITIES,
} from './agent.js';

export type {
  AgentPersonality,
  GameStateAnalysis,
} from './agent.js';

export { generateStrategicAction } from './strategicAction.js';

export { 
  generateSpeech,
  formatQuestionAnswerTTS,
  isTTSConfigured,
} from './textToSpeech.js';

export type {
  TTSVoice,
  TTSLanguage,
  TTSRequest,
  TTSResult,
} from './textToSpeech.js';
