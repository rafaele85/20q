import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import type {
  ExtendedRoomState,
  Player,
} from '@20q/types';
import * as socketService from '../lib/socket';
import { ConnectionStatus } from '../components/ConnectionStatus';
import { RoomPanel } from '../components/RoomPanel';
import { Header } from '../components/Header';
import { GameResultModal } from '../components/GameResultModal';
import { MainContent } from '../components/MainContent';
import { LeftSidebar } from '../components/LeftSidebar';
import { TopRightDropdown } from '../components/TopRightDropdown';
import { LobbyView } from '../components/LobbyView';
import * as userService from '../services/userService';

const Home = () => {
  const location = useLocation();
  const [connected, setConnected] = useState(() => socketService.isConnected());
  const [currentRoom, setCurrentRoom] = useState<ExtendedRoomState | null>(null);
  const [joinCode, setJoinCode] = useState('');
  const [playerName, setPlayerName] = useState('');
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

  const handlePing = () => {
    socketService.ping();
  };

  const handleCreateRoom = async (hostNickname: string, avatar: string) => {
    try {
      const room = await socketService.createRoom(hostNickname, avatar);

      setCurrentRoom(room);
    } catch (error) {
      console.error('Failed to create room:', error);
    }
  };

  const handleJoinRoom = async (avatar: string) => {
    if (!joinCode.trim() || !playerName.trim()) {
      return;
    }

    try {
      const room = await socketService.joinRoom(joinCode.trim(), playerName.trim(), avatar);

      setCurrentRoom(room);
    } catch (error) {
      console.error('Failed to join room:', error);
    }
  };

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

  const getCurrentTurnPlayerName = () => {
    if (!currentRoom || !currentRoom.currentRound) {
      return 'Unknown';
    }

    const turnPlayerId = currentRoom.currentRound?.turnPlayerId;

    return currentRoom.players.find((p: Player) => p.id === turnPlayerId)?.name || 'Unknown';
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

  const handleCloseGameResult = () => {
    setGameResult(null);
  };

  const handleQuitGame = () => {
    setCurrentRoom(null);
    window.location.href = '/';
  };

  const statusSection = (
    <div className="mb-8 space-y-4">
      <ConnectionStatus connected={connected} />
      <RoomPanel
        show={currentRoom !== null}
        room={currentRoom}
        question={question}
        onQuestionChange={handleQuestionChange}
        onQuestionSubmit={handleQuestionSubmit}
        onStartRound={handleStartRound}
        getCurrentTurnPlayerName={getCurrentTurnPlayerName}
        isMyTurn={isMyTurn}
        validationError={validationError}
        roomStatus={currentRoom?.processingStatus || 'idle'}
      />
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 to-purple-900">
      <div className="flex h-screen">
        <LeftSidebar show={currentRoom !== null} room={currentRoom} />

        <div className="flex-1 flex flex-col">
          <TopRightDropdown 
            show={currentRoom !== null} 
            onQuit={handleQuitGame}
            userAvatar={userService.getCurrentUserAvatar(currentRoom)}
          />

          <MainContent>
            <Header />
            {statusSection}
            <LobbyView
              show={currentRoom === null}
              connected={connected}
              playerName={playerName}
              joinCode={joinCode}
              onPlayerNameChange={setPlayerName}
              onJoinCodeChange={setJoinCode}
              onCreateRoom={handleCreateRoom}
              onJoinRoom={handleJoinRoom}
              onPing={handlePing}
            />
          </MainContent>
        </div>
      </div>

      <GameResultModal 
        gameResult={gameResult}
        onClose={handleCloseGameResult}
      />
    </div>
  );
};

export default Home;
