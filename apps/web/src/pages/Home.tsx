import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import type { ExtendedRoomState } from '@20q/types';
import * as socketService from '../lib/socket';
import { RoomPanel } from '../components/RoomPanel';
import { Header } from '../components/Header';
import { WinModal } from '../components/WinModal';
import { LoseModal } from '../components/LoseModal';
import { MainContent } from '../components/MainContent';
import { LeftSidebar } from '../components/LeftSidebar';
import { TopRightDropdown } from '../components/TopRightDropdown';
import * as userService from '../services/userService';
import { useTranslation } from '../i18n/useTranslation';

const Home = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const [connected, setConnected] = useState(() => socketService.isConnected());
  const [currentRoom, setCurrentRoom] = useState<ExtendedRoomState | null>(null);
  const [question, setQuestion] = useState('');
  const [validationError, setValidationError] = useState<{ 
    error: string; 
    issues: string[]; 
  } | null>(null);
  const [gameResult, setGameResult] = useState<{ 
    type: 'win' | 'lose'; 
    winner?: string; 
    secretWord: string; 
  } | null>(null);

  useEffect(() => {
    // Initialize connection state based on current socket status
    setConnected(socketService.isConnected());

    socketService.connect({
      onConnect: () => {
        setConnected(true);
      },
      onDisconnect: () => {
        setConnected(false);
      },
      onRoomUpdate: (room) => {
        setCurrentRoom(room);
      },
      onQuestionAnswered: () => {
        setValidationError(null);
      },
      onQuestionValidationError: (data) => {
        setValidationError({
          error: data.error,
          issues: data.issues,
        });
      },
      onQuestionError: (data) => {
        setValidationError({
          error: data.error,
          issues: [],
        });
      },
      onRoundEnded: (data) => {
        if (data.result === 'win') {
          setGameResult({
            type: 'win',
            winner: data.winnerName || 'Unknown',
            secretWord: data.secretWord,
          });
        } else {
          setGameResult({
            type: 'lose',
            secretWord: data.secretWord,
          });
        }
      },
    });

    const state = location.state as { room?: ExtendedRoomState; nickname?: string; avatar?: string };

    if (state?.room) {
      setCurrentRoom(state.room);
    }
  }, [location.state]);

  const handleStartRound = async () => {
    if (!currentRoom) {
      return;
    }

    try {
      const room = await socketService.startRound(currentRoom.id);

      setCurrentRoom(room);
    } catch (error) {
      console.error('Failed to start round:', error);
    }
  };

  const handleQuestionChange = (value: string) => {
    setQuestion(value);
    if (validationError) {
      setValidationError(null);
    }
  };

  const handleQuestionSubmit = async () => {
    if (!currentRoom || !question.trim()) {
      return;
    }

    try {
      await socketService.submitQuestion(currentRoom.id, question.trim());

      setQuestion('');
    } catch (error) {
      console.error('Failed to submit question:', error);
    }
  };

  const isMyTurn = () => {
    if (!currentRoom || !currentRoom.currentRound) {
      return false;
    }

    const mySocketId = socketService.getSocket()?.id;

    return currentRoom.currentRound.turnPlayerId === mySocketId;
  };

  const handleCloseGameResult = async () => {
    if (!currentRoom) {
      setGameResult(null);

      return;
    }

    try {
      // Reset round to lobby state
      const resetRoom = await socketService.resetRound(currentRoom.id);

      setCurrentRoom(resetRoom);
      setGameResult(null);
    } catch (error) {
      console.error('Failed to reset round:', error);
      // Still close the modal even if reset fails
      setGameResult(null);
    }
  };

  const handleQuitGame = () => {
    setCurrentRoom(null);
    window.location.href = '/';
  };

  const statusSection = (
    <div className="flex flex-col flex-1 min-h-0">
      {currentRoom && (
        <RoomPanel
          show={true}
          room={currentRoom}
          question={question}
          onQuestionChange={handleQuestionChange}
          onQuestionSubmit={handleQuestionSubmit}
          onStartRound={handleStartRound}
          isMyTurn={isMyTurn}
          validationError={validationError}
          roomStatus={currentRoom.processingStatus}
        />
      )}
    </div>
  );

  return (
    <div className="h-screen bg-gradient-to-br from-blue-900 to-purple-900 overflow-hidden">
      <div className="flex h-full">
        <LeftSidebar show={currentRoom !== null} room={currentRoom} />

        <div className="flex-1 flex flex-col">
          <div className="relative flex justify-between items-start p-6">
            <div className="flex-1 flex flex-col items-center">
              <div className="flex items-center mb-2">
                <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white">{t('landing.title')} Game</h1>
                {connected ? (
                  <div className="ml-3 md:ml-4 w-2.5 h-2.5 md:w-3 md:h-3 bg-green-500 rounded-full animate-pulse"></div>
                ) : (
                  <div className="ml-3 md:ml-4 w-2.5 h-2.5 md:w-3 md:h-3 bg-red-500 rounded-full"></div>
                )}
              </div>
              <p className="text-base md:text-lg lg:text-xl text-gray-200 text-center max-w-md">
                {t('landing.challenge')}
              </p>
            </div>
            {currentRoom && userService.getCurrentUserAvatar(currentRoom) && (
              <div className="absolute top-6 right-6">
                <TopRightDropdown 
                  show={true} 
                  onQuit={handleQuitGame}
                  userAvatar={userService.getCurrentUserAvatar(currentRoom)!}
                />
              </div>
            )}
          </div>

          <MainContent>
            {currentRoom ? statusSection : <Header connected={connected} />}
          </MainContent>
        </div>
      </div>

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
    </div>
  );
};

export default Home;
