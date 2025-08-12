import { io } from 'socket.io-client';

console.log('🎮 Testing 20Q Game Functionality...\n');

// Create two clients to simulate multiplayer
const client1 = io('http://localhost:3000');
const client2 = io('http://localhost:3000');

let roomId;
let roomCode;

// Client 1 (Host) - Create Room
client1.on('connect', () => {
  console.log('✅ Client 1 (Host) connected:', client1.id);
  
  // Create a room
  client1.emit('room:create', { hostId: client1.id });
});

client1.on('room:created', (data) => {
  if (data.success) {
    roomId = data.room.id;
    roomCode = data.room.code;
    console.log('🏠 Room created successfully!');
    console.log(`   Room Code: ${roomCode}`);
    console.log(`   Room ID: ${roomId}`);
    console.log(`   Host: ${data.room.players[0].name} (${data.room.players[0].id})\n`);
    
    // Now connect client 2
    client2.emit('room:join', { roomCode, playerName: 'Player2' });
  } else {
    console.error('❌ Failed to create room:', data.error);
  }
});

// Client 2 - Join Room
client2.on('connect', () => {
  console.log('✅ Client 2 (Player) connected:', client2.id);
});

client2.on('room:joined', (data) => {
  if (data.success) {
    console.log('👥 Player joined room successfully!');
    console.log(`   Player: ${data.room.players.find(p => p.id === client2.id)?.name} (${client2.id})`);
    console.log(`   Total players: ${data.room.players.length}\n`);
    
    // Start the round (only host can start)
    client1.emit('round:start', { roomId });
  } else {
    console.error('❌ Failed to join room:', data.error);
  }
});

// Round started
client1.on('round:started', (data) => {
  if (data.success) {
    console.log('🎯 Round started!');
    console.log(`   Status: ${data.room.roundStatus}`);
    console.log(`   Secret Word: ${data.room.currentRound?.secretWord || 'Hidden'}`);
    console.log(`   Current Turn: ${data.room.currentRound?.turnPlayerId}\n`);
    
    // First player asks a question (should be client1 since they're first in players array)
    setTimeout(() => {
      console.log('💭 Client 1 asking: "Is it a fruit?"');
      client1.emit('question:submit', { roomId, question: 'Is it a fruit?' });
    }, 1000);
  }
});

client2.on('round:started', (data) => {
  if (data.success) {
    console.log('👀 Client 2 sees round started!');
  }
});

// Question answered
const questionHandler = (data) => {
  console.log('💬 Question answered:');
  console.log(`   Q: "${data.questionEntry.question}"`);
  console.log(`   A: "${data.questionEntry.answer}"`);
  console.log(`   By: ${data.questionEntry.playerName}`);
  console.log(`   Questions used: ${data.room.currentRound?.questionsUsed || 0}/${data.room.settings?.questionsLimit || 20}\n`);
};

client1.on('question:answered', questionHandler);
client2.on('question:answered', questionHandler);

// Turn advanced
const turnHandler = (data) => {
  console.log('🔄 Turn advanced:');
  console.log(`   Now: ${data.currentTurnPlayer.name} (${data.currentTurnPlayer.id})\n`);
  
  // If it's client2's turn, ask a winning question
  if (data.currentTurnPlayer.id === client2.id) {
    setTimeout(() => {
      console.log('💭 Client 2 asking winning question: "Is it apple?"');
      client2.emit('question:submit', { roomId, question: 'Is it apple?' });
    }, 1000);
  }
};

client1.on('turn:advanced', turnHandler);
client2.on('turn:advanced', turnHandler);

// Round ended (win/lose)
const roundEndHandler = (data) => {
  console.log('🏆 Round ended!');
  console.log(`   Result: ${data.result.toUpperCase()}`);
  console.log(`   Secret Word: ${data.secretWord}`);
  
  if (data.result === 'win') {
    console.log(`   Winner: ${data.winnerName} (${data.winnerId})`);
  }
  
  console.log('\n✅ Game flow test completed successfully!');
  
  // Cleanup
  setTimeout(() => {
    client1.disconnect();
    client2.disconnect();
    process.exit(0);
  }, 2000);
};

client1.on('round:ended', roundEndHandler);
client2.on('round:ended', roundEndHandler);

// Error handling
client1.on('error', (error) => console.error('❌ Client 1 error:', error));
client2.on('error', (error) => console.error('❌ Client 2 error:', error));

client1.on('disconnect', () => console.log('👋 Client 1 disconnected'));
client2.on('disconnect', () => console.log('👋 Client 2 disconnected'));