import { roomService } from './room.js';

class PlayerService {
  addPlayerToRoom({
    roomId,
    playerId,
    playerName,
    avatar,
  }: {
    roomId: string;
    playerId: string;
    playerName: string;
    avatar: string;
  }) {
    let room = roomService.getRoomById(roomId);
    
    if (!room) {
      throw new Error('Room not found');
    }

    // Check if player is already in room
    const existingPlayer = room.players.find((p) => p.id === playerId);
    if (existingPlayer) {
      // If player already exists with same socket ID, this is likely a reconnection
      // Remove the old player entry and allow re-adding with updated info
      const updatedPlayers = room.players.filter((p) => p.id !== playerId);
      room = roomService.updateRoom(roomId, { players: updatedPlayers });
      
      // Log the reconnection for debugging
      // eslint-disable-next-line no-console
      console.log(`🔄 RECONNECTION: Player ${playerId} (${playerName}) reconnecting to room ${room.code}, removed old entry (was: ${existingPlayer.name})`);
    }

    // Check room capacity
    if (room.players.length >= room.settings.maxPlayers) {
      throw new Error('Room is full');
    }

    const player = {
      id: playerId,
      name: playerName,
      isHost: playerId === room.hostId,
      avatar,
    };

    const updatedRoom = roomService.updateRoom(roomId, { players: [...room.players, player] });
    
    return updatedRoom;
  }

  removePlayerFromRoom(roomId: string, playerId: string) {
    const room = roomService.getRoomById(roomId);
    
    if (!room) {
      return null;
    }

    const playerIndex = room.players.findIndex((p) => p.id === playerId);
    
    if (playerIndex === -1) {
      return null;
    }

    const updatedPlayers = [...room.players];
    
    updatedPlayers.splice(playerIndex, 1);

    // If room is empty, delete it
    if (updatedPlayers.length === 0) {
      roomService.deleteRoom(roomId);
      
      return null;
    }
    
    const updatedRoom = roomService.updateRoom(roomId, { players: updatedPlayers });

    return updatedRoom;
  }

  getCurrentTurnPlayer(roomId: string) {
    const room = roomService.getRoomById(roomId);
    
    if (!room || !room.currentRound) {
      return null;
    }

    const currentPlayerId = room.currentRound.turnPlayerId;
    
    return room.players.find((player) => player.id === currentPlayerId) || null;
  }

  getTurnOrder(roomId: string) {
    const room = roomService.getRoomById(roomId);
    
    if (!room) {
      return [];
    }

    return room.players.map((player, index) => ({
      ...player,
      turnIndex: index,
      isCurrent: room.currentRound?.currentTurn === index,
    }));
  }

  advanceTurn(roomId: string) {
    const room = roomService.getRoomById(roomId);
    
    if (!room || !room.currentRound || room.players.length === 0) {
      throw new Error('Cannot advance turn - invalid room or round state');
    }

    const currentTurnIndex = room.currentRound.currentTurn;
    const nextTurnIndex = (currentTurnIndex + 1) % room.players.length;
    const nextPlayer = room.players[nextTurnIndex];

    if (!nextPlayer) {
      throw new Error('No next player found');
    }

    const updatedRound = {
      ...room.currentRound,
      currentTurn: nextTurnIndex,
      turnPlayerId: nextPlayer.id,
    };

    const updatedRoom = roomService.updateRoom(roomId, { currentRound: updatedRound });
    
    return {
      room: updatedRoom,
      currentTurnPlayer: nextPlayer,
    };
  }
}

export const playerService = new PlayerService();
