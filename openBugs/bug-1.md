# Bug #1: AI Agent Duplicates Questions Due to Missing Room State Data

## Summary
AI agents are asking duplicate questions that have already been asked by human players because they cannot access the question history from the room state.

## Current Status
**RESOLVED** - Fixed by implementing turnIsMade flag and frontend-identical logic patterns

## Reproduction Steps
1. Create a game room with room code (e.g., U27IW6)
2. Start AI agent: `npm run agent U27IW6`
3. Human player asks "Is it alive?" → gets answer "no"
4. Turn advances to AI agent
5. AI agent asks "Is it alive?" (duplicate)

## Expected Behavior
AI agent should see that "Is it alive?" was already asked and choose a different question from the available pool.

## Actual Behavior
AI agent shows:
- `Asked questions: []` (empty array)
- `hasCurrentRound: false`
- `hasQuestionLog: false` 
- `questionLogEntries: 'undefined'`

## Technical Analysis

### What We've Tried
1. ✅ **Fixed turn management** - Agent only asks when it's their turn
2. ✅ **Fixed event handling** - Agent listens to `question:answered` events for room state
3. ✅ **Fixed static imports** - Removed dynamic imports, uses stored room state
4. ✅ **Added debugging** - Comprehensive logging of room state structure

### Root Cause Hypothesis
The room state objects received by the AI agent (from ALL events) are missing the `currentRound` field, which contains the `questionLog` with the question history.

### Debug Evidence
```
[MCP Agent] Updating room state from question:answered event ✅
[MCP Agent] Using stored room state with complete data ✅
[Agent] Room state structure: {
  hasCurrentRound: false,  ❌ THIS IS THE PROBLEM
  hasQuestionLog: false,
  questionLogLength: 0,
  questionLogEntries: 'undefined'
}
```

### Event Analysis
- ✅ `question:answered` event fires and updates room state
- ✅ Agent receives and stores room state from correct event  
- ❌ **BUT** stored room state lacks `currentRound` data structure

## Investigation Required
Need to compare:
1. **Frontend room state handling** - How does the web UI successfully show question history?
2. **Server room state structure** - What does the actual room state object contain?
3. **Event data comparison** - What's different between events sent to frontend vs AI agent?

## Potential Causes
1. **Server-side**: Room state serialization issue when sending to different clients
2. **MCP module**: Room state transformation/filtering losing currentRound data
3. **Type mismatch**: ExtendedRoomState type not matching actual server data structure

## Files Involved
- `packages/mcp/src/connection.ts` - Event handling and room state updates
- `packages/mcp/src/agentPlayer.ts` - Room state conversion and question filtering
- `packages/mcp/src/tools.ts` - Room state storage and retrieval
- `apps/web/src/lib/socket.ts` - Frontend room state handling (comparison needed)
- `apps/api/src/services/socket.ts` - Server-side event emission

## Logs
See agent logs showing the room state structure debugging output when agent receives turn.

## Impact
- AI agents cannot participate in multiplayer games
- Question duplication breaks game flow  
- Mixed human-AI gameplay is unusable

## Resolution
**Fixed in commit 7303cb5** - Implemented turnIsMade flag to prevent duplicate question submissions. Major refactor to copy frontend patterns exactly:
- Added turnIsMade boolean flag to track turn completion status
- Refactored agent to use exact frontend logic patterns (ExtendedRoomState, same event handling)
- Replaced complex convertRoomToGameState() with direct access like frontend
- Implemented same turn conditions: isMyTurn() && processingStatus !== 'processing-question'
- Reset turnIsMade flag when turn advances to another player
- Agent now properly accesses question history and avoids duplicates

## Priority
**RESOLVED** - AI agents now work correctly in multiplayer games