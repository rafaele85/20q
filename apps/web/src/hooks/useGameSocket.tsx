import { useEffect, useState } from 'react'
import type { ExtendedRoomState } from '@20q/types'
import * as socketService from '../lib/socket'
import { useLanguageNavigation } from '../lib/languageRouting'

type SocketCallbacks = {
  onRoomUpdate?: (room: ExtendedRoomState) => void,
  onQuestionAnswered?: (data: { questionEntry: { question: string, answer: string }, room: ExtendedRoomState, audioData?: string, audioId?: string }) => void,
  onQuestionValidationError?: (data: { error: string, issues: string[] }) => void,
  onQuestionError?: (data: { error: string }) => void,
  onRoundEnded?: (data: { result: string, winnerName?: string, secretWord: string, room: ExtendedRoomState }) => void,
};

export const useGameSocket = (callbacks?: SocketCallbacks) => {
  const { navigateWithLanguage } = useLanguageNavigation()
  const [connected, setConnected] = useState(() => socketService.isConnected())
  const [currentRoom, setCurrentRoom] = useState<ExtendedRoomState | null>(null)

  useEffect(() => {
    // Build callbacks object with required and optional callbacks
    const callbacksToUpdate = {
      onConnect: () => {
        setConnected(true)
      },
      onDisconnect: () => {
        setConnected(false)
      },
      onRoomUpdate: (room: ExtendedRoomState) => {
        setCurrentRoom(room)
        callbacks?.onRoomUpdate?.(room)
      },
      ...(callbacks?.onQuestionAnswered && { onQuestionAnswered: callbacks.onQuestionAnswered }),
      ...(callbacks?.onQuestionValidationError && { onQuestionValidationError: callbacks.onQuestionValidationError }),
      ...(callbacks?.onQuestionError && { onQuestionError: callbacks.onQuestionError }),
      ...(callbacks?.onRoundEnded && { onRoundEnded: callbacks.onRoundEnded }),
    }

    socketService.updateCallbacks(callbacksToUpdate)
  }, [callbacks])

  const handleQuitGame = async () => {
    if (currentRoom) {
      try {
        // Notify server that we're leaving the room
        await socketService.leaveRoom(currentRoom.id)
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error('Failed to leave room:', error)
        // Continue with navigation even if server call fails
      }
    }
    
    // Clear local state and navigate away
    setCurrentRoom(null)
    navigateWithLanguage('')
  }

  return {
    connected,
    currentRoom,
    setCurrentRoom,
    handleQuitGame,
  }
}
