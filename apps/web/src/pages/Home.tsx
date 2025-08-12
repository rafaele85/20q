import { useEffect, useState } from 'react';
import type {
  RoomState,
  ExtendedRoomState,
  Player,
} from '@20q/types';
import { socketService } from '../lib/socket';
import ConnectionStatus from '../components/ConnectionStatus';
import RoomPanel from '../components/RoomPanel';
import JoinRoomForm from '../components/JoinRoomForm';

const Home = () => {
  const [connected, setConnected] = useState(false);
  const [currentRoom, setCurrentRoom] = useState<ExtendedRoomState | null>(null);
  const [joinCode, setJoinCode] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [question, setQuestion] = useState('');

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

    socket.on('turn:advanced', (data) => {
      console.log('Turn advanced to:', data.currentTurnPlayer.name);
      setCurrentRoom(data.room);
    });

    socket.on('question:answered', (data) => {
      console.log('Question answered:', data.questionEntry.question, '→', data.questionEntry.answer);
      setCurrentRoom(data.room);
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

  const mockRoom: RoomState = {
    id: 'test-room',
    code: 'ABC123', 
    isPublic: true,
    hostId: 'host-1',
    players: [],
    spectators: [],
    settings: {
      category: 'Animals',
      difficulty: 1,
      maxPlayers: 8,
      questionsLimit: 20,
    },
    createdAt: new Date().toISOString(),
  };

  console.log('Shared types test:', mockRoom);

  const getCurrentTurnPlayerName = () => {
    if (!currentRoom || !currentRoom.currentRound) {
      return 'Unknown';
    }

    const turnPlayerId = currentRoom.currentRound?.turnPlayerId;

    return currentRoom.players.find((p: Player) => p.id === turnPlayerId)?.name || 'Unknown';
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

  // JSX variables for cleaner conditional rendering
  const header = (
    <>
      <h1 className="text-6xl font-bold text-white mb-8">
        20Q Game
      </h1>
      <p className="text-xl text-gray-200 mb-8">
        Challenge the AI Game Master with yes/no questions
      </p>
    </>
  );

  const statusSection = (
    <div className="mb-8 space-y-4">
      <ConnectionStatus connected={connected} />
      {currentRoom && (
        <RoomPanel
          room={currentRoom}
          question={question}
          onQuestionChange={setQuestion}
          onQuestionSubmit={handleQuestionSubmit}
          onStartRound={handleStartRound}
          getCurrentTurnPlayerName={getCurrentTurnPlayerName}
          isMyTurn={isMyTurn}
        />
      )}
    </div>
  );

  const actionButtons = (
    <div className="space-x-4">
      <button 
        onClick={handleCreateRoom}
        disabled={!connected}
        className="bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white font-bold py-3 px-8 rounded-lg text-lg transition-colors"
      >
        Create Room
      </button>
      <button 
        onClick={handlePing}
        disabled={!connected}
        className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white font-bold py-3 px-8 rounded-lg text-lg transition-colors"
      >
        Test Ping
      </button>
    </div>
  );

  const lobbyView = !currentRoom && (
    <div className="space-y-6">
      {actionButtons}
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
        {header}
        {statusSection}
        {lobbyView}
      </div>
    </div>
  );
};

export default Home;
