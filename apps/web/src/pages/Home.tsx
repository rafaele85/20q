import type { RoomState } from '@20q/types';

const Home = () => {
  // Test that we can use shared types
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 to-purple-900 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-white mb-8">
          20Q Game
        </h1>
        <p className="text-xl text-gray-200 mb-8">
          Challenge the AI Game Master with yes/no questions
        </p>
        <button className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-8 rounded-lg text-lg transition-colors">
          Start Game
        </button>
      </div>
    </div>
  );
};

export default Home;
