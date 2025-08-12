import { useEffect, useState } from 'react';
import type {
  RoomState,
  ExtendedRoomState,
  Player,
} from '@20q/types';
import { socketService } from '../lib/socket';

const Home = () => {
  const [connected, setConnected] = useState(false);
  const [roomCode, setRoomCode] = useState<string | null>(null);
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

      setRoomCode(room.code);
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

      setRoomCode(room.code);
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 to-purple-900 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-white mb-8">
          20Q Game
        </h1>
        <p className="text-xl text-gray-200 mb-8">
          Challenge the AI Game Master with yes/no questions
        </p>
        
        <div className="mb-8 space-y-4">
          <div className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium ${
            connected 
              ? 'bg-green-600 text-white' 
              : 'bg-red-600 text-white'
          }`}>
            <div className={`w-2 h-2 rounded-full mr-2 ${
              connected ? 'bg-green-300' : 'bg-red-300'
            }`} />
            {connected ? 'Connected to server' : 'Disconnected'}
          </div>

          {roomCode && (
            <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-lg p-4 space-y-3">
              <div>
                <p className="text-white text-sm mb-2">Room: {roomCode}</p>
                {currentRoom && (
                  <>
                    <p className="text-white text-sm">
                      Players: {currentRoom.players.length}/{currentRoom.settings.maxPlayers}
                    </p>
                    {currentRoom.currentRound && (
                      <div className="mt-2 p-2 bg-blue-600 bg-opacity-50 rounded">
                        <p className="text-white text-sm font-semibold">Round Active</p>
                        {currentRoom.currentRound.turnPlayerId && (
                          <p className="text-white text-xs">
                            Current turn: {getCurrentTurnPlayerName()}
                          </p>
                        )}
                        {isMyTurn() && (
                          <div className="mt-3 space-y-2">
                            <input
                              type="text"
                              placeholder="Ask your question (e.g., Is it alive?)"
                              value={question}
                              onChange={(e) => setQuestion(e.target.value)}
                              onKeyPress={(e) => e.key === 'Enter' && handleQuestionSubmit()}
                              className="w-full px-3 py-2 rounded bg-white bg-opacity-20 border border-white border-opacity-30 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm"
                              maxLength={200}
                            />
                            <button
                              onClick={handleQuestionSubmit}
                              disabled={!question.trim()}
                              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white font-bold py-2 px-4 rounded text-sm transition-colors"
                            >
                              Ask Question
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>

              {currentRoom && !currentRoom.currentRound && (
                <>
                  <div className="text-white text-sm">
                    <p className="font-semibold mb-1">Turn Order:</p>
                    <div className="space-y-1">
                      {currentRoom.players.map((player: Player, index: number) => (
                        <div key={player.id} className="flex items-center space-x-2">
                          <span className="w-5 h-5 bg-blue-500 text-white text-xs rounded-full flex items-center justify-center">
                            {index + 1}
                          </span>
                          <span className="text-xs">
                            {player.name} {player.isHost && '(Host)'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {currentRoom.hostId === socketService.getSocket()?.id && (
                    <button
                      onClick={handleStartRound}
                      disabled={!connected || currentRoom.players.length === 0}
                      className="w-full bg-orange-600 hover:bg-orange-700 disabled:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition-colors"
                    >
                      Start Round
                    </button>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        {!currentRoom && (
          <div className="space-y-6">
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

            <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-lg p-6 max-w-md mx-auto">
              <h3 className="text-white text-lg font-semibold mb-4">Join Existing Room</h3>
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Your name"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg bg-white bg-opacity-20 border border-white border-opacity-30 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
                <input
                  type="text"
                  placeholder="Room code (e.g. ABC123)"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  maxLength={6}
                  className="w-full px-4 py-2 rounded-lg bg-white bg-opacity-20 border border-white border-opacity-30 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
                <button
                  onClick={handleJoinRoom}
                  disabled={!connected || !joinCode.trim() || !playerName.trim()}
                  className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 text-white font-bold py-3 rounded-lg transition-colors"
                >
                  Join Room
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
