# Player Disconnect & Rejoin Bug

**Bug ID**: DISC-001  
**Severity**: High  
**Status**: Open  
**Reporter**: User testing  
**Date Created**: 2025-08-19  

## 🐛 **Bug Description**

When players quit or disconnect from a game room, they remain visually present in the room and continue to receive turns. Additionally, the same player cannot rejoin the room due to "player already in room" errors with the same socket ID.

## 🔍 **Symptoms**

1. **Ghost Players**: When a player clicks "Quit Game", they disappear from their own view but remain visible to other players in the room
2. **Turn Assignment**: Disconnected players still receive turns in the turn rotation
3. **Rejoin Failure**: Same player attempting to rejoin gets "Player already in room" error
4. **Game Blocking**: Game can get stuck waiting for disconnected player's turn

## 🚨 **Impact**

- **User Experience**: Confusing game state with "ghost" players
- **Gameplay**: Games can become unplayable when stuck on disconnected player turns
- **Multiplayer Flow**: Players cannot rejoin after accidentally disconnecting
- **Room Management**: Rooms don't properly clean up disconnected players

## 🔬 **Root Cause Analysis**

### **Issue 1: Incomplete Quit Implementation**
```typescript
// Current handleQuitGame() - apps/web/src/hooks/useGameSocket.tsx:41-44
const handleQuitGame = () => {
  setCurrentRoom(null);           // Only client-side cleanup
  navigateWithLanguage('');       // Navigate away
};
```
**Problem**: No server notification that player is leaving

### **Issue 2: Socket Disconnect vs Quit Game**
- **Server disconnect handler works correctly** (`apps/api/src/services/socket.ts:39-64`)
- **But "Quit Game" doesn't trigger socket disconnect**
- **Result**: Server never knows player intentionally left

### **Issue 3: Socket ID Reuse Conflict**
```typescript
// apps/api/src/services/player.ts:22-24
if (room.players.find((p) => p.id === playerId)) {
  throw new Error('Player already in room');
}
```
**Problem**: Same browser tab = same socket ID = cannot rejoin

### **Issue 4: Turn Rotation Doesn't Validate Connections**
```typescript
// apps/api/src/services/player.ts:106-107
const nextTurnIndex = (currentTurnIndex + 1) % room.players.length;
const nextPlayer = room.players[nextTurnIndex];
```
**Problem**: No check if `nextPlayer` is actually connected

## 🧪 **Reproduction Steps**

### **Scenario 1: Quit and Rejoin**
1. Create a room with 2 players
2. Player 1 clicks "Quit Game"
3. Player 1 tries to rejoin the same room
4. **Expected**: Player rejoins successfully
5. **Actual**: "Player already in room" error

### **Scenario 2: Ghost Player in Turn Rotation**
1. Create a room with 3 players
2. Start a round
3. Player 2 closes browser tab (network disconnect)
4. Continue playing until it's Player 2's turn
5. **Expected**: Turn skips to Player 3
6. **Actual**: Game waits for Player 2 indefinitely

### **Scenario 3: Visual State Inconsistency**
1. Create a room with 2 players
2. Player 2 clicks "Quit Game"
3. Check Player 1's view
4. **Expected**: Player 2 disappears from player list
5. **Actual**: Player 2 still visible in player list

## 🛠️ **Implementation Plan**

### **Phase 1: Add Proper Room Leaving**
1. **Add server `room:leave` event handler**
   - Location: `apps/api/src/services/socket.ts`
   - Action: Remove player from room, broadcast update
   
2. **Add client `leaveRoom()` function**
   - Location: `apps/web/src/lib/socket.ts`
   - Action: Emit `room:leave` event to server

3. **Update `handleQuitGame()` behavior**
   - Location: `apps/web/src/hooks/useGameSocket.tsx`
   - Action: Call `leaveRoom()` before navigation

### **Phase 2: Fix Rejoin Logic**
1. **Modify `addPlayerToRoom()` for socket ID reuse**
   - Location: `apps/api/src/services/player.ts:22-24`
   - Options:
     - Remove existing player with same socket ID first
     - Allow socket ID reuse with proper cleanup
     - Generate new logical player ID while keeping socket ID

2. **Add rejoin validation**
   - Check if player was previously in room
   - Handle graceful reconnection scenarios

### **Phase 3: Improve Turn Rotation**
1. **Track active connections**
   - Add `isConnected` flag to player objects
   - Update on connect/disconnect events

2. **Skip disconnected players in `advanceTurn()`**
   - Location: `apps/api/src/services/player.ts:98-125`
   - Check player connection status before assignment
   - Skip to next connected player

3. **Handle current turn player disconnect**
   - Automatically advance turn when current player disconnects
   - Broadcast turn change to all players

### **Phase 4: UI State Synchronization**
1. **Update player lists on disconnect**
   - Remove disconnected players from UI immediately
   - Mark players as "disconnected" if needed for context

2. **Handle edge cases**
   - Host disconnect (transfer host or close room)
   - All players disconnect (cleanup room)
   - Reconnection during active turn

### **Phase 5: Comprehensive Testing**
1. **Automated tests**
   - Quit → Rejoin scenario
   - Network disconnect → Reconnect
   - Turn rotation with disconnected players
   - Multiple players disconnect/rejoin

2. **Manual testing**
   - Cross-browser testing
   - Network interruption simulation
   - Edge case validation

## 📁 **Files to Modify**

### **Backend Changes**
- `apps/api/src/services/socket.ts` - Add `room:leave` handler
- `apps/api/src/services/player.ts` - Fix rejoin logic, improve turn rotation
- `apps/api/src/services/room.ts` - Add room cleanup utilities

### **Frontend Changes**
- `apps/web/src/lib/socket.ts` - Add `leaveRoom()` function
- `apps/web/src/hooks/useGameSocket.tsx` - Update `handleQuitGame()`
- Player list components - Handle disconnect states

### **Testing**
- Add comprehensive disconnect/rejoin test suite
- Add turn rotation edge case tests

## ✅ **Acceptance Criteria**

1. **Quit Functionality**
   - ✅ Player clicking "Quit Game" is immediately removed from room
   - ✅ Other players see disconnected player disappear from UI
   - ✅ Server removes player from room data

2. **Rejoin Functionality**
   - ✅ Same player can rejoin room immediately after quitting
   - ✅ Player reconnects to correct room state
   - ✅ No "Player already in room" errors

3. **Turn Rotation**
   - ✅ Turn rotation skips disconnected players automatically
   - ✅ Game never gets stuck on disconnected player's turn
   - ✅ Current turn advances immediately when active player disconnects

4. **UI Consistency**
   - ✅ Player lists accurately reflect connected players
   - ✅ No "ghost players" visible in any game state
   - ✅ Connection status clear to all players

## 🔗 **Related Issues**

- General multiplayer stability
- Socket connection management
- Room lifecycle management
- Turn-based game flow reliability

## 📝 **Notes**

This bug affects core multiplayer functionality and should be prioritized for the next release. The fix requires careful coordination between client and server socket management to ensure consistent game state across all connected players.