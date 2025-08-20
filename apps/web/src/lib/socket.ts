import { io, Socket } from 'socket.io-client'
import type { ExtendedRoomState, SupportedLanguage } from '@20q/types'
import { DEFAULT_LANGUAGE } from '@20q/types'

// Socket event types
type SocketEventData = {
  'player:joined': { player: { name: string }, room: ExtendedRoomState },
  'player:left': { room: ExtendedRoomState },
  'round:started': { success: boolean, room: ExtendedRoomState },
  'room:updated': ExtendedRoomState,
  'room:status_changed': { status: string, room: ExtendedRoomState },
  'turn:advanced': { currentTurnPlayer: { name: string }, room: ExtendedRoomState },
  'question:answered': { questionEntry: { question: string, answer: string }, room: ExtendedRoomState, audioData?: string, audioId?: string },
  'question:validation_error': { error: string, issues: string[] },
  'question:error': { error: string },
  'round:ended': { result: string, winnerName?: string, secretWord: string, room: ExtendedRoomState },
  'round:reset': { success: boolean, room: ExtendedRoomState },
  'room:state': { success: boolean, room?: ExtendedRoomState, error?: string },
};

type EventCallbacks = {
  onConnect?: () => void,
  onDisconnect?: () => void,
  onRoomUpdate?: (room: ExtendedRoomState) => void,
  onQuestionAnswered?: (data: { questionEntry: { question: string, answer: string }, room: ExtendedRoomState, audioData?: string, audioId?: string }) => void,
  onQuestionValidationError?: (data: { error: string, issues: string[] }) => void,
  onQuestionError?: (data: { error: string }) => void,
  onRoundEnded?: (data: { result: string, winnerName?: string, secretWord: string, room: ExtendedRoomState }) => void,
};

// Module-level data
let socket: Socket | null = null
let callbacks: EventCallbacks = {}

const setupEventListeners = () => {
  if (!socket) {
    return
  }

  socket.on('connect', () => {
    // eslint-disable-next-line no-console
    console.log('🔌 SOCKET: Connected to server', socket?.id)
    // eslint-disable-next-line no-console
    console.trace('🔌 SOCKET: Connect trace')
    callbacks.onConnect?.()
  })

  socket.on('disconnect', () => {
    // eslint-disable-next-line no-console
    console.log('🔌 SOCKET: Disconnected from server')
    // eslint-disable-next-line no-console
    console.trace('🔌 SOCKET: Disconnect trace')
    callbacks.onDisconnect?.()
  })

  socket.on<'player:joined'>('player:joined', (data: SocketEventData['player:joined']) => {
    // eslint-disable-next-line no-console
    console.log('Player joined:', data.player.name)
    callbacks.onRoomUpdate?.(data.room)
  })

  socket.on<'player:left'>('player:left', (data: SocketEventData['player:left']) => {
    // eslint-disable-next-line no-console
    console.log('Player left')
    callbacks.onRoomUpdate?.(data.room)
  })

  socket.on<'round:started'>('round:started', (data: SocketEventData['round:started']) => {
    if (data.success) {
      // eslint-disable-next-line no-console
      console.log('Round started')
      callbacks.onRoomUpdate?.(data.room)
    }
  })

  socket.on<'room:updated'>('room:updated', (room: SocketEventData['room:updated']) => {
    // eslint-disable-next-line no-console
    console.log('🔄 FRONTEND: Room updated:', room.code)
    callbacks.onRoomUpdate?.(room)
  })

  socket.on<'room:status_changed'>('room:status_changed', (data: SocketEventData['room:status_changed']) => {
    // eslint-disable-next-line no-console
    console.log('🔄 FRONTEND: Room status changed to:', data.status, 'Room:', data.room.code)
    callbacks.onRoomUpdate?.(data.room)
  })

  socket.on<'turn:advanced'>('turn:advanced', (data: SocketEventData['turn:advanced']) => {
    // eslint-disable-next-line no-console
    console.log('Turn advanced to:', data.currentTurnPlayer.name)
    callbacks.onRoomUpdate?.(data.room)
  })

  socket.on<'question:answered'>('question:answered', (data: SocketEventData['question:answered']) => {
    // eslint-disable-next-line no-console
    console.log('Question answered:', data.questionEntry.question, '→', data.questionEntry.answer)
    if (data.audioData) {
      // eslint-disable-next-line no-console
      console.log('TTS audio data received:', data.audioId)
    }
    callbacks.onRoomUpdate?.(data.room)
    callbacks.onQuestionAnswered?.(data)
  })

  socket.on<'question:validation_error'>('question:validation_error', (data: SocketEventData['question:validation_error']) => {
    // eslint-disable-next-line no-console
    console.log('Question validation failed:', data.error, data.issues)
    callbacks.onQuestionValidationError?.(data)
  })

  socket.on<'question:error'>('question:error', (data: SocketEventData['question:error']) => {
    // eslint-disable-next-line no-console
    console.error('Question submission error:', data.error)
    callbacks.onQuestionError?.(data)
  })

  socket.on<'round:ended'>('round:ended', (data: SocketEventData['round:ended']) => {
    // eslint-disable-next-line no-console
    console.log('Round ended:', data.result, 'Secret word:', data.secretWord)
    callbacks.onRoomUpdate?.(data.room)
    callbacks.onRoundEnded?.(data)
  })

  socket.on<'round:reset'>('round:reset', (data: SocketEventData['round:reset']) => {
    if (data.success) {
      // eslint-disable-next-line no-console
      console.log('Round reset to lobby')
      callbacks.onRoomUpdate?.(data.room)
    }
  })

  socket.on<'room:state'>('room:state', (response: SocketEventData['room:state']) => {
    if (response.success && response.room) {
      // eslint-disable-next-line no-console
      console.log('🔄 FRONTEND: Room state fetched:', response.room.code)
      callbacks.onRoomUpdate?.(response.room)
    } else {
      // eslint-disable-next-line no-console
      console.error('Failed to fetch room state:', response.error)
    }
  })
}

export const connect = (newCallbacks?: EventCallbacks) => {
  // Only create socket connection once
  if (!socket) {
    socket = io('http://localhost:3000')
    setupEventListeners()
  }

  // Update callbacks (allow updating callbacks on subsequent calls)
  if (newCallbacks) {
    callbacks = {
      ...callbacks,
      ...newCallbacks,
    }
  }

  return socket
}

export const updateCallbacks = (newCallbacks: EventCallbacks) => {
  callbacks = {
    ...callbacks,
    ...newCallbacks, 
  }
}

export const disconnect = () => {
  if (socket) {
    socket.disconnect()
    socket = null
  }
}

export const createRoom = async (params: { hostNickname: string; avatar: string; hostId?: string; language?: SupportedLanguage }) => {
  const {
 hostNickname, avatar, hostId, language = DEFAULT_LANGUAGE, 
} = params

  if (!socket) {
    throw new Error('Socket not connected')
  }

  socket.emit('room:create', { 
    hostId, 
    hostNickname,
    avatar,
    language,
  })
  
  return new Promise<ExtendedRoomState>((resolve, reject) => {
    socket?.once('room:created', (response) => {
      if (response.success && response.room) {
        // eslint-disable-next-line no-console
        console.log('Room created:', response.room.code)
        resolve(response.room)
      } else {
        // eslint-disable-next-line no-console
        console.error('Failed to create room:', response.error)
        reject(new Error(response.error))
      }
    })
  })
}

export const joinRoom = async (params: { roomCode: string; playerName: string; avatar: string }) => {
  const {
 roomCode, playerName, avatar, 
} = params

  if (!socket) {
    throw new Error('Socket not connected')
  }

  socket.emit('room:join', {
    roomCode,
    playerName,
    avatar,
  })
  
  return new Promise<ExtendedRoomState>((resolve, reject) => {
    socket?.once('room:joined', (response) => {
      if (response.success && response.room) {
        // eslint-disable-next-line no-console
        console.log('Joined room:', response.room.code)
        resolve(response.room)
      } else {
        // eslint-disable-next-line no-console
        console.error('Failed to join room:', response.error)
        reject(new Error(response.error))
      }
    })
  })
}

export const startRound = async (roomId: string) => {
  if (!socket) {
    throw new Error('Socket not connected')
  }

  socket.emit('round:start', { roomId })
  
  return new Promise<ExtendedRoomState>((resolve, reject) => {
    socket?.once('round:started', (response) => {
      if (response.success && response.room) {
        // eslint-disable-next-line no-console
        console.log('Round started in room:', response.room.code)
        resolve(response.room)
      } else {
        // eslint-disable-next-line no-console
        console.error('Failed to start round:', response.error)
        reject(new Error(response.error))
      }
    })
  })
}

export const resetRound = async (roomId: string) => {
  if (!socket) {
    throw new Error('Socket not connected')
  }

  socket.emit('round:reset', { roomId })
  
  return new Promise<ExtendedRoomState>((resolve, reject) => {
    socket?.once('round:reset', (response) => {
      if (response.success && response.room) {
        // eslint-disable-next-line no-console
        console.log('Round reset to lobby in room:', response.room.code)
        resolve(response.room)
      } else {
        // eslint-disable-next-line no-console
        console.error('Failed to reset round:', response.error)
        reject(new Error(response.error))
      }
    })
  })
}

export const submitQuestion = async (roomId: string, questionText: string) => {
  if (!socket) {
    throw new Error('Socket not connected')
  }

  socket.emit('question:submit', {
    roomId,
    question: questionText,
  })
}

export const getSocket = () => {
  return socket
}

export const isConnected = () => {
  return socket ? socket.connected : false
}

export const fetchRoomState = (roomId: string) => {
  if (!socket) {
    throw new Error('Socket not connected')
  }

  // Request current room state for this room ID
  socket.emit('room:get_state', { roomId })
}

export const leaveRoom = async (roomId: string): Promise<{ success: boolean; error?: string }> => {
  if (!socket) {
    throw new Error('Socket not connected')
  }

  // Store socket reference so TypeScript knows it's not null
  const socketRef = socket

  return new Promise((resolve) => {
    // Set up one-time listener for the response
    const handleResponse = (response: { success: boolean; error?: string; message?: string }) => {
      resolve({
        success: response.success,
        ...(response.error && { error: response.error }),
      })
    }

    socketRef.once('room:left', handleResponse)

    // Emit the leave room event
    socketRef.emit('room:leave', { roomId })

    // Set a timeout in case server doesn't respond
    setTimeout(() => {
      socketRef.off('room:left', handleResponse)
      resolve({
        success: false,
        error: 'Request timeout',
      })
    }, 5000)
  })
}

// Socket will be initialized by App.tsx useEffect
