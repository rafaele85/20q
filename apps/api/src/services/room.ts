import { randomUUID } from 'crypto';
import type { RoomState, RoundState } from '@20q/types';

type RoundStatus = 'idle' | 'active' | 'concluded';

export type InMemoryRoom = {
  currentRound: RoundState | null;
  roundStatus: RoundStatus;
  processingStatus: 'idle' | 'generating-word' | 'processing-question';
} & RoomState

export class RoomService {
  private static readonly ROOM_CODE_LENGTH = 6; // eslint-disable-line no-magic-numbers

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
    const roomId = randomUUID();
    
    const room: InMemoryRoom = {
      id: roomId,
      code,
      isPublic: true,
      hostId,
      players: [
        {
          id: hostId,
          name: 'Host', // Default name, can be updated later
          isHost: true,
        },
      ],
      spectators: [],
      settings: {
        maxPlayers: 8,
        questionsLimit: 20,
      },
      createdAt: new Date().toISOString(),
      currentRound: null,
      roundStatus: 'idle',
      processingStatus: 'idle',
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

  updateRoom(roomId: string, updates: Partial<InMemoryRoom>) {
    const room = this.rooms.get(roomId);
    
    if (!room) {
      throw new Error('Room not found');
    }

    Object.assign(room, updates);
    
    return room;
  }

  deleteRoom(id: string) {
    return this.rooms.delete(id);
  }

  getAllRooms() {
    return Array.from(this.rooms.values());
  }

  resetRoom(roomId: string) {
    const room = this.rooms.get(roomId);
    
    if (!room) {
      throw new Error('Room not found');
    }

    room.currentRound = null;
    room.roundStatus = 'idle';
    room.processingStatus = 'idle';
    
    return room;
  }
}

export const roomService = new RoomService();
