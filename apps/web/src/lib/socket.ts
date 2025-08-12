import { io, Socket } from 'socket.io-client';
import type { ExtendedRoomState } from '@20q/types';

class SocketService {
  private socket: Socket | null = null;

  connect() {
    if (this.socket?.connected) {
      return this.socket;
    }

    this.socket = io('http://localhost:3000');

    this.socket.on('connect', () => {
      console.log('Connected to server', this.socket?.id);
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from server');
    });

    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  ping() {
    if (this.socket) {
      const startTime = Date.now();

      this.socket.emit('ping', startTime);
      
      this.socket.once('pong', (timestamp: number) => {
        const latency = Date.now() - timestamp;

        console.log(`Ping/pong latency: ${latency}ms`);
      });
    }
  }

  async createRoom(hostId?: string) {
    if (!this.socket) {
      throw new Error('Socket not connected');
    }

    this.socket.emit('room:create', { hostId });
    
    return new Promise<ExtendedRoomState>((resolve, reject) => {
      this.socket?.once('room:created', (response) => {
        if (response.success && response.room) {
          console.log('Room created:', response.room.code);
          resolve(response.room);
        } else {
          console.error('Failed to create room:', response.error);
          reject(new Error(response.error));
        }
      });
    });
  }

  async joinRoom(roomCode: string, playerName: string) {
    if (!this.socket) {
      throw new Error('Socket not connected');
    }

    this.socket.emit('room:join', {
      roomCode,
      playerName, 
    });
    
    return new Promise<ExtendedRoomState>((resolve, reject) => {
      this.socket?.once('room:joined', (response) => {
        if (response.success && response.room) {
          console.log('Joined room:', response.room.code);
          resolve(response.room);
        } else {
          console.error('Failed to join room:', response.error);
          reject(new Error(response.error));
        }
      });
    });
  }

  async startRound(roomId: string) {
    if (!this.socket) {
      throw new Error('Socket not connected');
    }

    this.socket.emit('round:start', { roomId });
    
    return new Promise<ExtendedRoomState>((resolve, reject) => {
      this.socket?.once('round:started', (response) => {
        if (response.success && response.room) {
          console.log('Round started in room:', response.room.code);
          resolve(response.room);
        } else {
          console.error('Failed to start round:', response.error);
          reject(new Error(response.error));
        }
      });
    });
  }

  async submitQuestion(roomId: string, questionText: string) {
    if (!this.socket) {
      throw new Error('Socket not connected');
    }

    this.socket.emit('question:submit', {
      roomId,
      question: questionText,
    });
  }

  getSocket() {
    return this.socket;
  }
}

export const socketService = new SocketService();
