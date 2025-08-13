import { io, Socket } from 'socket.io-client';
import type { ExtendedRoomState } from '@20q/types';

type EventCallbacks = {
  onConnect?: () => void;
  onDisconnect?: () => void;
  onRoomUpdate?: (room: ExtendedRoomState) => void;
  onQuestionAnswered?: (data: { questionEntry: { question: string; answer: string }; room: ExtendedRoomState }) => void;
  onQuestionValidationError?: (data: { error: string; issues: string[] }) => void;
  onQuestionError?: (data: { error: string }) => void;
  onRoundEnded?: (data: { result: string; winnerName?: string; secretWord: string; room: ExtendedRoomState }) => void;
};

class SocketService {
  private socket: Socket | null = null;
  private callbacks: EventCallbacks = {};

  connect(callbacks?: EventCallbacks) {
    if (this.socket?.connected) {
      return this.socket;
    }

    this.socket = io('http://localhost:3000');

    // Store callbacks
    this.callbacks = callbacks || {};

    // Set up event listeners
    this.setupEventListeners();

    return this.socket;
  }

  private setupEventListeners() {
    if (!this.socket) {
return;
}

    this.socket.on('connect', () => {
      console.log('Connected to server', this.socket?.id);
      this.callbacks.onConnect?.();
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from server');
      this.callbacks.onDisconnect?.();
    });

    this.socket.on('player:joined', (data) => {
      console.log('Player joined:', data.player.name);
      this.callbacks.onRoomUpdate?.(data.room);
    });

    this.socket.on('player:left', (data) => {
      console.log('Player left');
      this.callbacks.onRoomUpdate?.(data.room);
    });

    this.socket.on('round:started', (data) => {
      if (data.success) {
        console.log('Round started');
        this.callbacks.onRoomUpdate?.(data.room);
      }
    });

    this.socket.on('room:status_changed', (data) => {
      console.log('🔄 FRONTEND: Room status changed to:', data.status, 'Room:', data.room.code);
      this.callbacks.onRoomUpdate?.(data.room);
    });

    this.socket.on('turn:advanced', (data) => {
      console.log('Turn advanced to:', data.currentTurnPlayer.name);
      this.callbacks.onRoomUpdate?.(data.room);
    });

    this.socket.on('question:answered', (data) => {
      console.log('📡 FRONTEND RECEIVED: question:answered event');
      console.log('Question answered:', data.questionEntry.question, '→', data.questionEntry.answer);
      this.callbacks.onRoomUpdate?.(data.room);
      this.callbacks.onQuestionAnswered?.(data);
      console.log('📡 FRONTEND UPDATED: Room state updated in UI');
    });

    this.socket.on('question:validation_error', (data) => {
      console.log('Question validation failed:', data.error, data.issues);
      this.callbacks.onQuestionValidationError?.(data);
    });

    this.socket.on('question:error', (data) => {
      console.error('Question submission error:', data.error);
      this.callbacks.onQuestionError?.(data);
    });

    this.socket.on('round:ended', (data) => {
      console.log('Round ended:', data.result, 'Secret word:', data.secretWord);
      this.callbacks.onRoomUpdate?.(data.room);
      this.callbacks.onRoundEnded?.(data);
    });
  }

  updateCallbacks(callbacks: EventCallbacks) {
    this.callbacks = {
 ...this.callbacks,
...callbacks, 
};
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
