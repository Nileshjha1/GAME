'use client';

import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { pusherClient } from '@/lib/pusher';
import { nanoid } from 'nanoid';

interface Message {
  id: string;
  sender: string;
  text: string;
}

export type GameType = 'hub' | 'tictactoe' | 'snake' | 'wordguess';

interface GameContextType {
  username: string;
  setUsername: (name: string) => void;
  currentGame: GameType;
  setCurrentGame: (game: GameType) => void;
  roomCode: string;
  setRoomCode: (code: string) => void;
  board: (string | null)[];
  setBoard: (board: (string | null)[]) => void;
  isMyTurn: boolean;
  setIsMyTurn: (turn: boolean) => void;
  mySymbol: 'X' | 'O' | null;
  setMySymbol: (symbol: 'X' | 'O' | null) => void;
  gameStatus: 'idle' | 'waiting' | 'playing' | 'ended';
  setGameStatus: (status: 'idle' | 'waiting' | 'playing' | 'ended') => void;
  winner: string | null;
  setWinner: (winner: string | null) => void;
  messages: Message[];
  isSinglePlayer: boolean;
  sendMessage: (text: string) => void;
  makeMove: (index: number) => void;
  joinRoom: (code: string) => void;
  createRoom: () => void;
  startSinglePlayer: () => void;
  resetGame: () => Promise<void>;
  leaveRoom: () => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export const useGame = () => {
  const context = useContext(GameContext);
  if (!context) throw new Error('useGame must be used within a GameProvider');
  return context;
};

export const GameProvider = ({ children }: { children: React.ReactNode }) => {
  const [username, setUsername] = useState('');
  const [currentGame, setCurrentGame] = useState<GameType>('hub');
  const [roomCode, setRoomCode] = useState('');
  const [board, setBoard] = useState<(string | null)[]>(Array(9).fill(null));
  const [isMyTurn, setIsMyTurn] = useState(false);
  const [mySymbol, setMySymbol] = useState<'X' | 'O' | null>(null);
  const [gameStatus, setGameStatus] = useState<'idle' | 'waiting' | 'playing' | 'ended'>('idle');
  const [winner, setWinner] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isSinglePlayer, setIsSinglePlayer] = useState(false);

  // Refs to handle stale closures in Pusher callbacks
  const gameStatusRef = useRef(gameStatus);
  const mySymbolRef = useRef(mySymbol);
  const usernameRef = useRef(username);

  useEffect(() => { gameStatusRef.current = gameStatus; }, [gameStatus]);
  useEffect(() => { mySymbolRef.current = mySymbol; }, [mySymbol]);
  useEffect(() => { usernameRef.current = username; }, [username]);

  // Cleanup game state when switching games or returning to hub
  useEffect(() => {
    if (currentGame === 'hub') {
      setRoomCode('');
      setBoard(Array(9).fill(null));
      setIsMyTurn(false);
      setMySymbol(null);
      setGameStatus('idle');
      setWinner(null);
      setMessages([]);
      setIsSinglePlayer(false);
    }
  }, [currentGame]);

  useEffect(() => {
    if (!roomCode || isSinglePlayer) return;

    const channel = pusherClient.subscribe(`room-${roomCode}`);

    channel.bind('move', (data: { index: number; symbol: string; nextTurnSymbol: string }) => {
      setBoard(prev => {
        const newBoard = [...prev];
        newBoard[data.index] = data.symbol;
        checkWinner(newBoard);
        return newBoard;
      });
      setIsMyTurn(mySymbolRef.current === data.nextTurnSymbol);
    });

    channel.bind('chat', (data: Message) => {
      setMessages(prev => [...prev, data]);
    });

    channel.bind('reset', () => {
      setBoard(Array(9).fill(null));
      setWinner(null);
      setGameStatus('playing');
      setIsMyTurn(mySymbolRef.current === 'X');
      setMessages(prev => [...prev, { id: nanoid(), sender: 'System', text: 'Game reset by opponent!' }]);
    });

    channel.bind('player-joined', (data: { username: string; hostSymbol: string }) => {
      if (gameStatusRef.current === 'waiting' && mySymbolRef.current === 'X') {
        setGameStatus('playing');
        setIsMyTurn(true);
        setMessages(prev => [...prev, { id: nanoid(), sender: 'System', text: `${data.username} joined!` }]);
        
        // Host (X) notifies Joiner (O) that they are in the game
        fetch('/api/pusher/trigger', {
          method: 'POST',
          body: JSON.stringify({
            roomCode,
            event: 'game-start',
            data: { hostName: usernameRef.current }
          })
        });
      }
    });

    channel.bind('game-start', (data: { hostName: string }) => {
      if (mySymbolRef.current === 'O') {
        setGameStatus('playing');
        setIsMyTurn(false);
        setMessages(prev => [...prev, { id: nanoid(), sender: 'System', text: `Connected to ${data.hostName}!` }]);
      }
    });

    return () => {
      pusherClient.unsubscribe(`room-${roomCode}`);
    };
  }, [roomCode, isSinglePlayer]);

  const checkWinner = (newBoard: (string | null)[]) => {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6]
    ];
    for (let i = 0; i < lines.length; i++) {
      const [a, b, c] = lines[i];
      if (newBoard[a] && newBoard[a] === newBoard[b] && newBoard[a] === newBoard[c]) {
        setWinner(newBoard[a]);
        setGameStatus('ended');
        return true;
      }
    }
    if (!newBoard.includes(null)) {
      setWinner('Draw');
      setGameStatus('ended');
      return true;
    }
    return false;
  };

  const resetGame = async () => {
    setBoard(Array(9).fill(null));
    setWinner(null);
    if (isSinglePlayer) {
      setGameStatus('playing');
      setIsMyTurn(true);
      setMessages(prev => [...prev, { id: nanoid(), sender: 'System', text: 'Game reset!' }]);
    } else {
      // In multiplayer, the host is always X and starts first
      setGameStatus('playing');
      setIsMyTurn(mySymbol === 'X');
      setMessages(prev => [...prev, { id: nanoid(), sender: 'System', text: 'You reset the game!' }]);
      
      await fetch('/api/pusher/trigger', {
        method: 'POST',
        body: JSON.stringify({
          roomCode,
          event: 'reset',
          data: {}
        })
      });
    }
  };

  const startSinglePlayer = () => {
    setIsSinglePlayer(true);
    setGameStatus('playing');
    setMySymbol('X');
    setIsMyTurn(true);
    setBoard(Array(9).fill(null));
    setWinner(null);
    setMessages([{ id: nanoid(), sender: 'System', text: 'Single player mode started! You are X.' }]);
  };

  const createRoom = () => {
    setIsSinglePlayer(false);
    const code = nanoid(6).toUpperCase();
    setRoomCode(code);
    setGameStatus('waiting');
    setMySymbol('X');
    setIsMyTurn(true);
    setBoard(Array(9).fill(null));
    setWinner(null);
    setMessages([{ id: nanoid(), sender: 'System', text: `Room created! Code: ${code}` }]);
  };

  const joinRoom = (code: string) => {
    setIsSinglePlayer(false);
    setRoomCode(code);
    setMySymbol('O');
    setIsMyTurn(false);
    setBoard(Array(9).fill(null));
    setWinner(null);
    setMessages([{ id: nanoid(), sender: 'System', text: `Joining room ${code}...` }]);
    
    // Notify host that we've joined
    fetch('/api/pusher/trigger', {
      method: 'POST',
      body: JSON.stringify({
        roomCode: code,
        event: 'player-joined',
        data: { username }
      })
    });
  };

  const makeMove = async (index: number) => {
    if (!isMyTurn || board[index] || gameStatus !== 'playing') return;

    const symbol = mySymbol!;
    const nextTurnSymbol = symbol === 'X' ? 'O' : 'X';

    const newBoard = [...board];
    newBoard[index] = symbol;
    setBoard(newBoard);
    setIsMyTurn(false);
    
    const hasWinner = checkWinner(newBoard);

    if (isSinglePlayer) {
      if (!hasWinner && newBoard.includes(null)) {
        // AI Turn
        setTimeout(() => {
          // Double check game status hasn't changed during timeout
          setBoard(currentBoard => {
            if (currentBoard[index] !== symbol || !newBoard.includes(null)) return currentBoard;
            
            const lines = [
              [0, 1, 2], [3, 4, 5], [6, 7, 8],
              [0, 3, 6], [1, 4, 7], [2, 5, 8],
              [0, 4, 8], [2, 4, 6]
            ];

            const getBestMove = (tempBoard: (string | null)[]) => {
              // 1. Try to win
              for (const line of lines) {
                const symbols = line.map(i => tempBoard[i]);
                if (symbols.filter(s => s === 'O').length === 2 && symbols.includes(null)) {
                  return line[symbols.indexOf(null)];
                }
              }
              // 2. Try to block opponent
              for (const line of lines) {
                const symbols = line.map(i => tempBoard[i]);
                if (symbols.filter(s => s === 'X').length === 2 && symbols.includes(null)) {
                  return line[symbols.indexOf(null)];
                }
              }
              // 3. Take center
              if (tempBoard[4] === null) return 4;
              // 4. Random
              const emptyIndices = tempBoard.map((v, i) => v === null ? i : null).filter(v => v !== null) as number[];
              return emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
            };

            const aiIndex = getBestMove(currentBoard);
            if (aiIndex === undefined) return currentBoard;

            const aiBoard = [...currentBoard];
            aiBoard[aiIndex] = 'O';
            checkWinner(aiBoard);
            setIsMyTurn(true);
            return aiBoard;
          });
        }, 600);
      }
    } else {
      try {
        await fetch('/api/pusher/trigger', {
          method: 'POST',
          body: JSON.stringify({
            roomCode,
            event: 'move',
            data: { index, symbol, nextTurnSymbol }
          })
        });
      } catch (err) {
        console.error('Failed to sync move:', err);
      }
    }
  };

  const sendMessage = async (text: string) => {
    const newMessage = { id: nanoid(), sender: username || 'Anonymous', text };
    setMessages(prev => [...prev, newMessage]);

    if (!isSinglePlayer && roomCode) {
      try {
        await fetch('/api/pusher/trigger', {
          method: 'POST',
          body: JSON.stringify({
            roomCode,
            event: 'chat',
            data: newMessage
          })
        });
      } catch (err) {
        console.error('Failed to send message:', err);
      }
    }
  };

  const leaveRoom = () => {
    if (roomCode) {
      pusherClient.unsubscribe(`room-${roomCode}`);
    }
    setRoomCode('');
    setBoard(Array(9).fill(null));
    setIsMyTurn(false);
    setMySymbol(null);
    setGameStatus('idle');
    setWinner(null);
    setMessages([]);
    setIsSinglePlayer(false);
    setCurrentGame('hub');
  };

  return (
    <GameContext.Provider value={{
      username, setUsername, currentGame, setCurrentGame, roomCode, setRoomCode, board, setBoard,
      isMyTurn, setIsMyTurn, mySymbol, setMySymbol, gameStatus, setGameStatus,
      winner, setWinner, messages, sendMessage, makeMove, joinRoom, createRoom,
      isSinglePlayer, startSinglePlayer, resetGame, leaveRoom
    }}>
      {children}
    </GameContext.Provider>
  );
};
