import type { RoomState } from '@20q/types';

type InMemoryRoom = {
  // Add any server-side specific fields if needed
} & RoomState

class RoomService {
  private static readonly ROOM_CODE_LENGTH = 6; // eslint-disable-line no-magic-numbers
  private static readonly ROOM_ID_SUFFIX_LENGTH = 9; // eslint-disable-line no-magic-numbers
  private static readonly RANDOM_BASE = 36; // eslint-disable-line no-magic-numbers

  private rooms = new Map<string, InMemoryRoom>();

  generateRoomCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    
    for (let i = 0; i < RoomService.ROOM_CODE_LENGTH; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    
    // Ensure uniqueness
    if (this.rooms.has(result)) {
      return this.generateRoomCode();
    }
    
    return result;
  }

  createRoom(hostId: string) {
    const code = this.generateRoomCode();
    const roomId = `room_${Date.now()}_${Math.random().toString(RoomService.RANDOM_BASE)
      .substr(2, RoomService.ROOM_ID_SUFFIX_LENGTH)}`;
    
    const room: InMemoryRoom = {
      id: roomId,
      code,
      isPublic: true,
      hostId,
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

    this.rooms.set(roomId, room);
    
    return room;
  }

  getRoomByCode(code: string) {
    for (const room of this.rooms.values()) {
      if (room.code === code) {
        return room;
      }
    }
    
    return null;
  }

  getRoomById(id: string) {
    return this.rooms.get(id) || null;
  }

  deleteRoom(id: string) {
    return this.rooms.delete(id);
  }

  getAllRooms() {
    return Array.from(this.rooms.values());
  }
}

export const roomService = new RoomService();
