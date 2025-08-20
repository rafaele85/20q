import { generateSpeech, type TTSRequest, type TTSResult } from '@20q/llm'
import type { ExtendedRoomState, QuestionAnswer } from '@20q/types'

/**
 * Generate text-to-speech audio for game content (internal use only)
 */
const generateTTSAudio = async (request: TTSRequest): Promise<TTSResult> => {
  try {
    return await generateSpeech(request)
  } catch (error) {
    return {
      success: false,
      id: request.id,
      error: `TTS service error: ${error instanceof Error ? error.message : String(error)}`,
      originalError: error,
    }
  }
}

/**
 * Generate TTS audio for a question-answer pair in a room
 * Returns audio data or error information to include in socket events
 */
export const generateTTSForRoom = async (params: {
  room: ExtendedRoomState
  questionEntry: QuestionAnswer
  logger?: { info: (msg: string) => void; error: (msg: string) => void }
}): Promise<{ audioData?: string; audioId?: string; ttsError?: string }> => {
  const { room, questionEntry, logger } = params
  try {
    // Check if TTS is enabled for the room
    if (!room.settings.ttsEnabled) {
      logger?.info(`TTS disabled for room ${room.code}`)
      return {}
    }

    // Skip TTS for AI agents (players with "AI-" prefix)
    if (questionEntry.playerName.startsWith('AI-')) {
      logger?.info(`Skipping TTS for AI agent: ${questionEntry.playerName}`)
      return {}
    }

    // Format TTS text: "Question? Answer, PlayerName"
    const formatTTSText = (params: { question: string, answer: string, playerName: string }): string => {
      const cleanQuestion = params.question.replace(/\?+$/, '').trim()
      return `${cleanQuestion}? ${params.answer}, ${params.playerName}`
    }

    const ttsText = formatTTSText({
      question: questionEntry.question,
      answer: questionEntry.answer,
      playerName: questionEntry.playerName,
    })

    logger?.info(`Generating TTS for room ${room.code}: "${ttsText}" (${room.settings.language})`)

    // Generate TTS audio
    const result = await generateTTSAudio({
      id: `room-${room.id}-${Date.now()}`,
      text: ttsText,
      language: room.settings.language,
    })

    if (!result.success) {
      logger?.error(`TTS generation failed for room ${room.code}: ${result.error}`)
      return { ttsError: result.error || 'TTS generation failed' }
    }

    logger?.info(`TTS generated successfully for room ${room.code}`)

    return {
      audioData: Buffer.from(result.audioBuffer).toString('base64'),
      audioId: result.id,
    }

  } catch (error) {
    logger?.error(`TTS generation error for room ${room.code}: ${String(error)}`)
    return { ttsError: error instanceof Error ? error.message : 'TTS generation failed' }
  }
}