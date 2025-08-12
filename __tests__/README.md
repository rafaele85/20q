# 20Q Test Suite

This directory contains test utilities and scripts for the 20Q game.

## Utils

### `utils/game-flow-test.js`

A comprehensive integration test that verifies the complete game flow:

- **Room Creation**: Tests room generation with unique codes
- **Player Management**: Tests joining rooms and player tracking  
- **Round Lifecycle**: Tests starting/ending rounds
- **Turn System**: Tests player turn rotation
- **Question/Answer Flow**: Tests question submission and response
- **Win Conditions**: Tests winning by guessing the secret word
- **Socket.IO Events**: Tests real-time communication

**Usage:**
```bash
# Start the API server first
cd apps/api && npm run dev

# Then run the test (from project root)
node __tests__/utils/game-flow-test.js
```

**Expected Output:**
```
🎮 Testing 20Q Game Functionality...

✅ Client 1 (Host) connected: [socket-id]
🏠 Room created successfully!
   Room Code: ABCD12
   ...
🎯 Round started!
💭 Client 1 asking: "Is it a fruit?"
💬 Question answered: "no"
🔄 Turn advanced: Now Player2
💭 Client 2 asking winning question: "Is it apple?"
🏆 Round ended! Result: WIN
✅ Game flow test completed successfully!
```

This test validates that the service architecture refactoring maintains full game functionality.