import { io, Socket } from 'socket.io-client';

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

  getSocket() {
    return this.socket;
  }
}

export const socketService = new SocketService();
