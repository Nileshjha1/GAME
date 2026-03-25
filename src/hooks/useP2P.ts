'use client';

import { useEffect, useRef } from 'react';
import type Peer from 'peerjs';
import type { DataConnection } from 'peerjs';
import { useGameStore } from '@/store/useGameStore';
import { nanoid } from 'nanoid';
import { getRandomWord } from '@/utils/words';

export const useP2P = () => {
  const { peer, setPeer, myId, setMyId, roomId, setRoomId, isHost, setIsHost, addPlayer, removePlayer, addMessage, players, setGameState, gameStatus, currentWord, updatePlayerScore } = useGameStore();
  const connections = useRef<Map<string, DataConnection>>(new Map());
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize Peer
  useEffect(() => {
    if (typeof window === 'undefined' || peer) return;

    import('peerjs').then(({ default: Peer }) => {
      const newPeer = new Peer();

      newPeer.on('open', (id) => {
        setMyId(id);
        console.log('My Peer ID:', id);
      });

      newPeer.on('connection', (conn) => {
        handleIncomingConnection(conn);
      });

      setPeer(newPeer);
    });

    return () => {
      if (peer) {
        peer.destroy();
        setPeer(null);
      }
    };
  }, []);

  const handleIncomingConnection = (conn: DataConnection) => {
    conn.on('open', () => {
      console.log('Connected to:', conn.peer);
      connections.current.set(conn.peer, conn);
      
      // If I'm host, I need to send current game state to new peer
      if (isHost) {
        conn.send({ type: 'INIT_STATE', state: { players, gameStatus } });
      }
    });

    conn.on('data', (data: any) => {
      handleIncomingData(data, conn.peer);
    });

    conn.on('close', () => {
      console.log('Connection closed:', conn.peer);
      connections.current.delete(conn.peer);
      removePlayer(conn.peer);
    });
  };

  const handleIncomingData = (data: any, senderId: string) => {
    switch (data.type) {
      case 'JOIN':
        addPlayer({ id: senderId, name: data.name, score: 0, isHost: false });
        if (isHost) {
          broadcast({ type: 'PLAYER_JOINED', player: { id: senderId, name: data.name, score: 0, isHost: false } });
        }
        break;
      case 'INIT_STATE':
        setGameState(data.state);
        break;
      case 'PLAYER_JOINED':
        addPlayer(data.player);
        break;
      case 'CHAT':
        if (isHost && data.text.toLowerCase() === currentWord?.toLowerCase()) {
          handleCorrectGuess(senderId, data.sender);
        } else {
          addMessage({ id: nanoid(), sender: data.sender, text: data.text, type: 'chat' });
          if (isHost) broadcast(data, senderId);
        }
        break;
      case 'DRAW_DATA':
        window.dispatchEvent(new CustomEvent('p2p_draw', { detail: data.draw }));
        break;
      case 'GAME_START':
        setGameState({ gameStatus: 'playing' });
        break;
      case 'SYNC_STATE':
        setGameState(data.state);
        break;
      case 'SYSTEM_MESSAGE':
        addMessage({ id: nanoid(), sender: 'System', text: data.text, type: 'system' });
        break;
    }
  };

  const handleCorrectGuess = (playerId: string, playerName: string) => {
    if (!isHost) return;
    
    updatePlayerScore(playerId, 100);
    const systemMsg = `${playerName} guessed the word!`;
    addMessage({ id: nanoid(), sender: 'System', text: systemMsg, type: 'system' });
    broadcast({ type: 'SYSTEM_MESSAGE', text: systemMsg });
    
    broadcast({ type: 'SYNC_STATE', state: { players: useGameStore.getState().players } });
  };

  const startRoundTimer = () => {
    if (!isHost) return;
    if (timerRef.current) clearInterval(timerRef.current);

    let timeLeft = 60;
    setGameState({ timer: timeLeft });

    timerRef.current = setInterval(() => {
      timeLeft--;
      setGameState({ timer: timeLeft });
      broadcast({ type: 'SYNC_STATE', state: { timer: timeLeft } });

      if (timeLeft <= 0) {
        if (timerRef.current) clearInterval(timerRef.current);
        handleTurnEnd();
      }
    }, 1000);
  };

  const handleTurnEnd = () => {
    if (!isHost) return;
    const { drawerIndex, players, round, totalRounds } = useGameStore.getState();
    
    let nextDrawerIndex = drawerIndex + 1;
    let nextRound = round;

    if (nextDrawerIndex >= players.length) {
      nextDrawerIndex = 0;
      nextRound++;
    }

    if (nextRound > totalRounds) {
      setGameState({ gameStatus: 'round_end' });
      broadcast({ type: 'SYNC_STATE', state: { gameStatus: 'round_end' } });
    } else {
      const nextWord = getRandomWord();
      const nextDrawer = players[nextDrawerIndex].id;
      
      setGameState({ 
        drawerIndex: nextDrawerIndex, 
        round: nextRound, 
        currentDrawer: nextDrawer, 
        currentWord: nextWord 
      });
      
      broadcast({ 
        type: 'SYNC_STATE', 
        state: { 
          drawerIndex: nextDrawerIndex, 
          round: nextRound, 
          currentDrawer: nextDrawer,
          currentWord: null 
        } 
      });

      const drawerConn = connections.current.get(nextDrawer);
      if (drawerConn) {
        drawerConn.send({ type: 'SYNC_STATE', state: { currentWord: nextWord } });
      }

      startRoundTimer();
    }
  };

  const broadcast = (data: any, excludeId?: string) => {
    connections.current.forEach((conn, id) => {
      if (id !== excludeId) {
        conn.send(data);
      }
    });
  };

  const createRoom = (name: string) => {
    setIsHost(true);
    setRoomId(myId);
    addPlayer({ id: myId, name, score: 0, isHost: true });
    setGameState({ gameStatus: 'lobby' });
  };

  const joinRoom = (targetRoomId: string, name: string) => {
    if (!peer) return;
    setIsHost(false);
    setRoomId(targetRoomId);
    
    const conn = peer.connect(targetRoomId);
    handleIncomingConnection(conn);
    
    conn.on('open', () => {
      conn.send({ type: 'JOIN', name });
      addPlayer({ id: myId, name, score: 0, isHost: false });
      setGameState({ gameStatus: 'lobby' });
    });
  };

  const sendDrawData = (drawData: any) => {
    broadcast({ type: 'DRAW_DATA', draw: drawData });
  };

  const sendMessage = (text: string, senderName: string) => {
    const msg = { type: 'CHAT', sender: senderName, text };
    addMessage({ id: nanoid(), sender: senderName, text, type: 'chat' });
    
    if (isHost) {
      broadcast(msg);
    } else {
      const hostConn = connections.current.get(roomId);
      if (hostConn) hostConn.send(msg);
    }
  };

  const startGame = () => {
    if (!isHost) return;
    const firstWord = getRandomWord();
    const firstDrawer = myId;
    
    setGameState({ 
      gameStatus: 'playing', 
      currentDrawer: firstDrawer, 
      currentWord: firstWord,
      drawerIndex: 0,
      round: 1
    });

    broadcast({ 
      type: 'SYNC_STATE', 
      state: { 
        gameStatus: 'playing', 
        currentDrawer: firstDrawer, 
        currentWord: null,
        drawerIndex: 0,
        round: 1
      } 
    });

    startRoundTimer();
  };

  return { createRoom, joinRoom, sendDrawData, sendMessage, broadcast, startGame };
};
