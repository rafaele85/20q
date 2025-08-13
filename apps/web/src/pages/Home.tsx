import { useEffect, useState } from 'react';
import type {
  ExtendedRoomState,
  Player,
} from '@20q/types';
import { socketService } from '../lib/socket';
import { ConnectionStatus } from '../components/ConnectionStatus';
import { RoomPanel } from '../components/RoomPanel';
import { JoinRoomForm } from '../components/JoinRoomForm';
import { Header } from '../components/Header';
import { ActionButtons } from '../components/ActionButtons';
import { GameResultModal } from '../components/GameResultModal';

const Home = () => {
  const [connected, setConnected] = useState(false);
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
    const socket = socketService.connect();

    socket.on('connect', () => {
      setConnected(true);
      console.log('Connected to server');
    });

    socket.on('disconnect', () => {
      setConnected(false);
      console.log('Disconnected from server');
    });

    socket.on('player:joined', (data) => {
      console.log('Player joined:', data.player.name);
      setCurrentRoom(data.room);
    });

    socket.on('player:left', (data) => {
      console.log('Player left');
      setCurrentRoom(data.room);
    });

    socket.on('round:started', (data) => {
      if (data.success) {
        console.log('Round started');
        setCurrentRoom(data.room);
      }
    });

    socket.on('room:status_changed', (data) => {
      console.log('🔄 FRONTEND: Room status changed to:', data.status, 'Room:', data.room.code);
      setCurrentRoom(data.room);
    });

    socket.on('turn:advanced', (data) => {
      console.log('Turn advanced to:', data.currentTurnPlayer.name);
      setCurrentRoom(data.room);
    });

    socket.on('question:answered', (data) => {
      console.log('📡 FRONTEND RECEIVED: question:answered event');
      console.log('Question answered:', data.questionEntry.question, '→', data.questionEntry.answer);
      setCurrentRoom(data.room);
      setValidationError(null);
      console.log('📡 FRONTEND UPDATED: Room state updated in UI');
    });

    socket.on('question:validation_error', (data) => {
      console.log('Question validation failed:', data.error, data.issues);
      setValidationError({
        error: data.error,
        issues: data.issues,
      });
    });

    socket.on('question:error', (data) => {
      console.error('Question submission error:', data.error);
      setValidationError({
        error: data.error,
        issues: [],
      });
    });

    socket.on('round:ended', (data) => {
      console.log('Round ended:', data.result, 'Secret word:', data.secretWord);
      setCurrentRoom(data.room);
      
      if (data.result === 'win') {
        setGameResult({
          type: 'win',
          winner: data.winnerName,
          secretWord: data.secretWord,
        });
      } else {
        setGameResult({
          type: 'lose',
          secretWord: data.secretWord,
        });
      }
    });

    return () => {
      socketService.disconnect();
    };
  }, []);

  const handlePing = () => {
    socketService.ping();
  };

  const handleCreateRoom = async () => {
    try {
      const room = await socketService.createRoom();

      setCurrentRoom(room);
    } catch (error) {
      console.error('Failed to create room:', error);
    }
  };

  const handleJoinRoom = async () => {
    if (!joinCode.trim() || !playerName.trim()) {
      return;
    }

    try {
      const room = await socketService.joinRoom(joinCode.trim(), playerName.trim());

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
    // Clear validation errors when user starts typing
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
      setValidationError(null);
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

  const statusSection = (
    <div className="mb-8 space-y-4">
      <ConnectionStatus connected={connected} />
      {currentRoom && (
        <RoomPanel
          room={currentRoom}
          question={question}
          onQuestionChange={handleQuestionChange}
          onQuestionSubmit={handleQuestionSubmit}
          onStartRound={handleStartRound}
          getCurrentTurnPlayerName={getCurrentTurnPlayerName}
          isMyTurn={isMyTurn}
          validationError={validationError}
          roomStatus={currentRoom.processingStatus}
        />
      )}
    </div>
  );

  const lobbyView = !currentRoom && (
    <div className="space-y-6">
      <ActionButtons 
        connected={connected}
        onCreateRoom={handleCreateRoom}
        onPing={handlePing}
      />
      <JoinRoomForm
        playerName={playerName}
        joinCode={joinCode}
        connected={connected}
        onPlayerNameChange={setPlayerName}
        onJoinCodeChange={setJoinCode}
        onSubmit={handleJoinRoom}
      />
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 to-purple-900 flex items-center justify-center">
      <div className="text-center">
        <Header />
        {statusSection}
        {lobbyView}
      </div>
      <GameResultModal 
        gameResult={gameResult}
        onClose={handleCloseGameResult}
      />
    </div>
  );
};

export default Home;
