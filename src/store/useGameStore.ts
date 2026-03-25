import { create } from 'zustand';
import type Peer from 'peerjs';

interface Message {
  id: string;
  sender: string;
  text: string;
  type: 'chat' | 'system' | 'guess';
}

interface Player {
  id: string;
  name: string;
  score: number;
  isHost: boolean;
}

interface GameState {
  peer: Peer | null;
  myId: string;
  roomId: string;
  isHost: boolean;
  players: Player[];
  messages: Message[];
  gameStatus: 'idle' | 'lobby' | 'playing' | 'round_end';
  currentDrawer: string | null;
  currentWord: string | null;
  timer: number;
  round: number;
  totalRounds: number;
  drawerIndex: number;
  
  // Actions
  setPeer: (peer: Peer | null) => void;
  setMyId: (id: string) => void;
  setRoomId: (id: string) => void;
  setIsHost: (isHost: boolean) => void;
  addPlayer: (player: Player) => void;
  removePlayer: (playerId: string) => void;
  updatePlayerScore: (playerId: string, points: number) => void;
  addMessage: (msg: Message) => void;
  setGameStatus: (status: GameState['gameStatus']) => void;
  setGameState: (state: Partial<GameState>) => void;
  resetGame: () => void;
  nextRound: () => void;
}

export const useGameStore = create<GameState>((set) => ({
  peer: null,
  myId: '',
  roomId: '',
  isHost: false,
  players: [],
  messages: [],
  gameStatus: 'idle',
  currentDrawer: null,
  currentWord: null,
  timer: 0,
  round: 1,
  totalRounds: 3,
  drawerIndex: 0,

  setPeer: (peer) => set({ peer }),
  setMyId: (myId) => set({ myId }),
  setRoomId: (roomId) => set({ roomId }),
  setIsHost: (isHost) => set({ isHost }),
  addPlayer: (player) => set((state) => ({ 
    players: state.players.some(p => p.id === player.id) 
      ? state.players 
      : [...state.players, player] 
  })),
  removePlayer: (playerId) => set((state) => ({ 
    players: state.players.filter(p => p.id !== playerId) 
  })),
  updatePlayerScore: (playerId, points) => set((state) => ({
    players: state.players.map(p => p.id === playerId ? { ...p, score: p.score + points } : p)
  })),
  addMessage: (msg) => set((state) => ({ messages: [...state.messages, msg] })),
  setGameStatus: (status) => set({ gameStatus: status }),
  setGameState: (newState) => set((state) => ({ ...state, ...newState })),
  resetGame: () => set({ 
    players: [], 
    messages: [], 
    gameStatus: 'idle', 
    currentDrawer: null, 
    currentWord: null, 
    timer: 0,
    round: 1,
    drawerIndex: 0
  }),
  nextRound: () => set((state) => ({ 
    round: state.round + 1,
    drawerIndex: 0
  })),
}));
