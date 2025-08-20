import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { ActiveRound } from '../components/ActiveRound'
import { GameLayout } from '../components/GameLayout'
import { useGameSocket } from '../hooks/useGameSocket'
import { WinModal } from '../components/WinModal'
import { LoseModal } from '../components/LoseModal'
import { useTTS } from '../hooks/useTTS'
import * as socketService from '../lib/socket'
import * as userService from '../services/userService'
import { useLanguageNavigation } from '../lib/languageRouting'
import { useTranslation } from '../i18n/useTranslation'

export const ActiveGamePage = () => {
  const { t } = useTranslation()
  const params = useParams<{ roomId: string }>()
  const { navigateWithLanguage } = useLanguageNavigation()
  const [question, setQuestion] = useState('')
  const [validationError, setValidationError] = useState<{ 
    error: string; 
    issues: string[]; 
  } | null>(null)
  const [gameResult, setGameResult] = useState<{ 
    type: 'win' | 'lose'; 
    winner?: string; 
    secretWord: string; 
  } | null>(null)

  const { playTTSAudio } = useTTS()
  
  const handleTTSPlayback = async (audioData: string) => {
    try {
      await playTTSAudio(audioData)
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Failed to play TTS audio:', error)
    }
  }
  
  const {
 connected, currentRoom, handleQuitGame, 
} = useGameSocket({
    onRoomUpdate: (room) => {
      // Navigate back to lobby if round ends
      if (!room.currentRound) {
        navigateWithLanguage(`room/${room.id}/lobby`)
      }
    },
    onQuestionAnswered: (data) => {
      setValidationError(null)
      
      // Play TTS audio if available
      if (data.audioData) {
        handleTTSPlayback(data.audioData)
      }
    },
    onQuestionValidationError: (data) => {
      setValidationError({
        error: data.error,
        issues: data.issues,
      })
    },
    onQuestionError: (data) => {
      setValidationError({
        error: data.error,
        issues: [],
      })
    },
    onRoundEnded: (data) => {
      if (data.result === 'win') {
        setGameResult({
          type: 'win',
          winner: data.winnerName || 'Unknown',
          secretWord: data.secretWord,
        })
      } else {
        setGameResult({
          type: 'lose',
          secretWord: data.secretWord,
        })
      }
    },
  })

  useEffect(() => {
    // Fetch room state from backend using roomId from URL
    if (params.roomId && !currentRoom) {
      socketService.fetchRoomState(params.roomId)
    }
  }, [
params.roomId,
currentRoom,
])

  const handleQuestionChange = (value: string) => {
    setQuestion(value)
    if (validationError) {
      setValidationError(null)
    }
  }

  const handleQuestionSubmit = async () => {
    if (!currentRoom || !question.trim()) {
      return
    }

    try {
      await socketService.submitQuestion(currentRoom.id, question.trim())
      setQuestion('')
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Failed to submit question:', error)
    }
  }

  const isMyTurn = () => {
    if (!currentRoom || !currentRoom.currentRound) {
      return false
    }

    const mySocketId = socketService.getSocket()?.id

    return currentRoom.currentRound.turnPlayerId === mySocketId
  }

  const handleCloseGameResult = async () => {
    if (!currentRoom) {
      setGameResult(null)

      return
    }

    try {
      // Reset round to lobby state
      await socketService.resetRound(currentRoom.id)
      setGameResult(null)
      // Navigation to lobby will happen via onRoomUpdate
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Failed to reset round:', error)
      // Still close the modal even if reset fails
      setGameResult(null)
    }
  }

  if (!currentRoom) {
    return (
      <GameLayout
        currentRoom={null}
        connected={connected}
        onQuit={handleQuitGame}
        showSidebar={false}
      >
        <div className="flex-1 flex items-center justify-center">
          <div className="text-white text-xl">{t('lobby.loadingRoom')}</div>
        </div>
      </GameLayout>
    )
  }

  return (
    <>
      <GameLayout
        currentRoom={currentRoom}
        connected={connected}
        onQuit={handleQuitGame}
        showSidebar={true}
      >
        <ActiveRound
          room={currentRoom}
          question={question}
          onQuestionChange={handleQuestionChange}
          onQuestionSubmit={handleQuestionSubmit}
          isMyTurn={isMyTurn}
          validationError={validationError}
          roomStatus={currentRoom.processingStatus}
        />
      </GameLayout>

      <WinModal
        isOpen={gameResult?.type === 'win'}
        secretWord={gameResult?.secretWord || ''}
        winnerName={gameResult?.winner || ''}
        isCurrentPlayerWinner={gameResult?.winner === userService.getCurrentUserName(currentRoom)}
        onContinue={handleCloseGameResult}
      />
      
      <LoseModal
        isOpen={gameResult?.type === 'lose'}
        secretWord={gameResult?.secretWord || ''}
        onContinue={handleCloseGameResult}
      />
    </>
  )
}
