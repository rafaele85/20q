import OpenAI from 'openai';

// Re-use the OpenAI client initialization pattern from openAIAdaptor
let client: OpenAI | null = null;

const getClient = (): OpenAI => {
  if (!client) {
    client = new OpenAI({ apiKey: process.env['OPENAI_API_KEY'] });
  }
  return client;
};

export type TTSVoice = 'alloy' | 'echo' | 'fable' | 'onyx' | 'nova' | 'shimmer';
export type TTSLanguage = 'en' | 'ru';

export type TTSRequest = {
  id: string;
  text: string;
  voice?: TTSVoice;
  language?: TTSLanguage;
};

export type TTSResult = {
  success: true;
  id: string;
  audioBuffer: ArrayBuffer;
} | {
  success: false;
  id: string;
  error: string;
  originalError?: unknown;
};

/**
 * Generate speech audio using OpenAI's Text-to-Speech API
 */
export const generateSpeech = async (request: TTSRequest): Promise<TTSResult> => {
  try {
    // Select appropriate voice based on language
    const voice = request.voice || getDefaultVoiceForLanguage(request.language || 'en');
    
    const response = await getClient().audio.speech.create({
      model: 'tts-1', // Use standard quality for POC
      voice,
      input: request.text,
      response_format: 'mp3',
    });

    // Convert response to ArrayBuffer
    const arrayBuffer = await response.arrayBuffer();

    return {
      success: true,
      id: request.id,
      audioBuffer: arrayBuffer,
    };
  } catch (error) {
    return {
      success: false,
      id: request.id,
      error: `OpenAI TTS API error: ${error instanceof Error ? error.message : String(error)}`,
      originalError: error,
    };
  }
};

/**
 * Get default voice optimized for the specified language
 */
const getDefaultVoiceForLanguage = (language: TTSLanguage): TTSVoice => {
  switch (language) {
    case 'ru':
      return 'nova'; // Nova has good multilingual support
    case 'en':
    default:
      return 'alloy'; // Clear, neutral English voice
  }
};

/**
 * Format question and answer for TTS playback
 * Format: "[Question]? [Answer], [PlayerName]"
 */
export const formatQuestionAnswerTTS = (params: {
  question: string,
  answer: string,
  playerName: string,
}): string => {
  // Remove trailing question marks and normalize
  const cleanQuestion = params.question.replace(/\?+$/, '').trim();
  
  // Ensure we have a question mark
  return `${cleanQuestion}? ${params.answer}, ${params.playerName}`;
};

/**
 * Check if TTS is properly configured
 */
export const isTTSConfigured = (): boolean => {
  return Boolean(process.env['OPENAI_API_KEY']);
};