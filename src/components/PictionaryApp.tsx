'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useP2P } from '@/hooks/useP2P';
import { useGameStore } from '@/store/useGameStore';
import { useRouter } from 'next/navigation';
import { Paintbrush, Play, LogIn, Users, Link as LinkIcon, CheckCircle2, MessageSquare, Send, Clock, Trophy } from 'lucide-react';
import Canvas from '@/components/Canvas';

export default function PictionaryApp() {
  const router = useRouter();
  const { createRoom, joinRoom, sendDrawData, sendMessage, broadcast, startGame } = useP2P();
  const { 
    gameStatus, 
    myId, 
    roomId, 
    isHost, 
    players, 
    messages, 
    currentDrawer, 
    currentWord, 
    timer,
    round,
    totalRounds,
    setGameState 
  } = useGameStore();

  const [name, setName] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [copied, setCopied] = useState(false);

  const handleCreate = () => {
    if (name.trim()) createRoom(name);
  };

  const handleJoin = () => {
    if (name.trim() && joinCode.trim()) joinRoom(joinCode, name);
  };

  const handleStartGame = () => {
    if (isHost) {
      startGame();
    }
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (chatInput.trim()) {
      sendMessage(chatInput, name);
      setChatInput('');
    }
  };

  const copyRoomId = () => {
    navigator.clipboard.writeText(roomId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // 1. Landing Page
  if (gameStatus === 'idle') {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full bg-slate-800 rounded-3xl shadow-2xl p-10 space-y-8 border border-slate-700"
        >
          <div className="text-center space-y-4">
            <motion.div 
              animate={{ rotate: [0, 10, -10, 0] }} 
              transition={{ repeat: Infinity, duration: 2 }}
              className="w-20 h-20 bg-blue-500 rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-blue-500/20"
            >
              <Paintbrush className="w-10 h-10 text-white" />
            </motion.div>
            <h1 className="text-4xl font-black text-white tracking-tight">Doodle Dash</h1>
            <p className="text-slate-400 font-medium">Real-time P2P drawing battle</p>
          </div>

          <div className="space-y-4">
            <input 
              type="text" 
              value={name} 
              onChange={(e) => setName(e.target.value)}
              className="w-full px-6 py-4 bg-slate-900 border-2 border-slate-700 rounded-2xl text-white font-bold focus:border-blue-500 outline-none transition-all placeholder:text-slate-600"
              placeholder="Your Name"
            />
            
            <div className="grid grid-cols-2 gap-4">
              <button 
                onClick={handleCreate}
                className="py-4 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-2xl transition-all shadow-xl shadow-blue-600/20 flex items-center justify-center gap-2"
              >
                <Play className="w-5 h-5" />
                Host
              </button>
              <button 
                onClick={() => setGameState({ gameStatus: 'lobby' })} // Trigger join input visibility
                className="py-4 bg-slate-700 hover:bg-slate-600 text-white font-black rounded-2xl transition-all flex items-center justify-center gap-2"
              >
                <LogIn className="w-5 h-5" />
                Join
              </button>
            </div>

            {/* Simple conditional for join code input */}
            <AnimatePresence>
              {gameStatus === 'idle' && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                   <input 
                    type="text" 
                    value={joinCode} 
                    onChange={(e) => setJoinCode(e.target.value)}
                    className="w-full px-6 py-4 bg-slate-900 border-2 border-slate-700 rounded-2xl text-white font-mono focus:border-emerald-500 outline-none transition-all mt-2"
                    placeholder="Enter Room Code"
                  />
                  <button 
                    onClick={handleJoin}
                    className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-2xl transition-all shadow-xl shadow-emerald-600/20 flex items-center justify-center gap-2 mt-2"
                  >
                    Connect
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    );
  }

  // 2. Lobby Page
  if (gameStatus === 'lobby') {
    return (
      <div className="min-h-screen bg-slate-900 p-8">
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="md:col-span-2 space-y-6"
          >
            <div className="bg-slate-800 rounded-3xl p-8 border border-slate-700 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-3xl font-black text-white">Lobby</h2>
                <span className="px-4 py-2 bg-blue-500/10 text-blue-400 rounded-full text-sm font-bold border border-blue-500/20 flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  {players.length} Joined
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {players.map((p) => (
                  <motion.div 
                    layout
                    key={p.id}
                    className="flex items-center gap-4 p-4 bg-slate-900 rounded-2xl border border-slate-700"
                  >
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-white ${p.isHost ? 'bg-amber-500' : 'bg-slate-700'}`}>
                      {p.name.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <div className="text-white font-bold">{p.name}</div>
                      <div className="text-xs text-slate-500">{p.isHost ? 'Room Host' : 'Player'}</div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="bg-blue-600/10 border-2 border-blue-600/20 rounded-3xl p-6 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-blue-400 uppercase tracking-widest mb-1">Room Code</div>
                <div className="text-white font-mono font-bold text-xl">{roomId || 'Generating...'}</div>
              </div>
              <button 
                onClick={copyRoomId}
                className="p-4 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl transition-all shadow-lg shadow-blue-600/20 flex items-center gap-2 font-bold"
              >
                {copied ? <CheckCircle2 className="w-5 h-5" /> : <LinkIcon className="w-5 h-5" />}
                {copied ? 'Copied!' : 'Copy Link'}
              </button>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="bg-slate-800 rounded-3xl p-8 border border-slate-700 h-full flex flex-col justify-between">
              <div className="text-center space-y-4">
                <div className="w-20 h-20 bg-slate-900 rounded-2xl flex items-center justify-center mx-auto border border-slate-700">
                  <Play className="w-10 h-10 text-blue-500" />
                </div>
                <h3 className="text-xl font-bold text-white">Ready to Dash?</h3>
                <p className="text-slate-400 text-sm">Waiting for the host to start the round...</p>
              </div>

              {isHost && (
                <button 
                  onClick={handleStartGame}
                  className="w-full py-5 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-2xl transition-all shadow-xl shadow-emerald-600/20 text-lg"
                >
                  Start Game
                </button>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  // 3. Game Page
  if (gameStatus === 'playing') {
    const isMyTurn = currentDrawer === myId;

    return (
      <div className="min-h-screen bg-slate-900 p-4 sm:p-8 flex flex-col">
        {/* Header */}
        <div className="max-w-7xl mx-auto w-full mb-6 flex items-center justify-between bg-slate-800 p-4 rounded-3xl border border-slate-700">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3 bg-blue-500/10 px-4 py-2 rounded-2xl border border-blue-500/20">
              <Clock className="w-5 h-5 text-blue-400" />
              <span className="text-blue-400 font-black text-xl">{timer}</span>
            </div>
            <div className="text-white">
              <div className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Round {round} / {totalRounds}</div>
              <div className="text-xl font-black">{isMyTurn ? currentWord : '???????'}</div>
            </div>
          </div>
          
          <div className="flex -space-x-3">
            {players.map((p, i) => (
              <div 
                key={p.id} 
                className={`w-12 h-12 rounded-2xl border-4 border-slate-800 flex items-center justify-center text-xs text-white font-black uppercase transition-all shadow-xl
                  ${i === 0 ? 'bg-blue-500 z-30' : i === 1 ? 'bg-emerald-500 z-20' : 'bg-amber-500 z-10'}
                `}
                title={`${p.name}: ${p.score}`}
              >
                {p.name.substring(0, 2)}
              </div>
            ))}
          </div>
        </div>

        {/* Main Board */}
        <div className="max-w-7xl mx-auto w-full flex-1 grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Scoreboard */}
          <div className="hidden lg:flex flex-col gap-4">
            <div className="bg-slate-800 rounded-3xl p-6 border border-slate-700 flex-1 overflow-y-auto">
              <div className="flex items-center gap-2 mb-6 text-amber-500">
                <Trophy className="w-5 h-5" />
                <h3 className="font-black uppercase tracking-widest text-sm">Scoreboard</h3>
              </div>
              <div className="space-y-3">
                {players.sort((a, b) => b.score - a.score).map((p, i) => (
                  <motion.div 
                    layout
                    key={p.id}
                    className="flex items-center justify-between p-3 bg-slate-900 rounded-2xl border border-slate-700/50"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-slate-600 font-black">{i + 1}</span>
                      <span className="text-white font-bold">{p.name}</span>
                    </div>
                    <span className="text-blue-400 font-black">{p.score}</span>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          {/* Canvas */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            <div className="flex-1 bg-white rounded-[2.5rem] shadow-2xl overflow-hidden relative">
              <Canvas isDrawingEnabled={isMyTurn} onDraw={sendDrawData} />
              {!isMyTurn && (
                <div className="absolute top-6 left-1/2 -translate-x-1/2 px-6 py-2 bg-slate-900/80 backdrop-blur-md rounded-full border border-white/10 text-white text-xs font-bold uppercase tracking-widest">
                  Watching {players.find(p => p.id === currentDrawer)?.name} draw...
                </div>
              )}
            </div>
          </div>

          {/* Chat */}
          <div className="flex flex-col gap-4">
            <div className="flex-1 bg-slate-800 rounded-3xl p-6 border border-slate-700 flex flex-col overflow-hidden">
              <div className="flex items-center gap-2 mb-4 text-blue-500">
                <MessageSquare className="w-5 h-5" />
                <h3 className="font-black uppercase tracking-widest text-sm">Real-time Guess</h3>
              </div>
              <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2 custom-scrollbar">
                {messages.map((m) => (
                  <motion.div 
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    key={m.id} 
                    className={`flex flex-col ${m.type === 'system' ? 'items-center' : m.sender === name ? 'items-end' : 'items-start'}`}
                  >
                    <div className={`px-4 py-2 rounded-2xl max-w-[90%] break-words text-sm font-medium ${m.type === 'system' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' : m.sender === name ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-slate-700 text-slate-200 rounded-tl-none'}`}>
                      {m.text}
                    </div>
                    {m.type !== 'system' && (
                      <span className="text-[10px] font-bold text-slate-600 mt-1 uppercase tracking-tighter">{m.sender}</span>
                    )}
                  </motion.div>
                ))}
              </div>
              <form onSubmit={handleSendChat} className="relative">
                <input 
                  type="text" 
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  className="w-full bg-slate-900 border-2 border-slate-700 rounded-2xl px-4 py-3 text-white text-sm focus:border-blue-500 outline-none transition-all pr-12"
                  placeholder="Guess the word..."
                />
                <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-blue-500 hover:text-blue-400 transition-colors">
                  <Send className="w-5 h-5" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 4. Final Scoreboard
  if (gameStatus === 'round_end') {
    const winner = [...players].sort((a, b) => b.score - a.score)[0];

    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-2xl w-full bg-slate-800 rounded-[2.5rem] shadow-2xl p-12 text-center border border-slate-700"
        >
          <Trophy className="w-24 h-24 text-amber-500 mx-auto mb-6" />
          <h1 className="text-4xl font-black text-white mb-2">Game Over!</h1>
          <p className="text-slate-400 text-lg mb-8">The ultimate champion is <span className="text-amber-500 font-bold">{winner?.name}</span>!</p>

          <div className="space-y-4 mb-10">
            {players.sort((a, b) => b.score - a.score).map((p, i) => (
              <div key={p.id} className="flex items-center justify-between p-4 bg-slate-900 rounded-2xl border border-slate-700">
                <div className="flex items-center gap-4">
                  <span className={`w-10 h-10 rounded-xl flex items-center justify-center font-black ${i === 0 ? 'bg-amber-500 text-white' : 'bg-slate-800 text-slate-500'}`}>
                    {i + 1}
                  </span>
                  <span className="text-white font-bold">{p.name}</span>
                </div>
                <span className="text-blue-400 font-black text-xl">{p.score}</span>
              </div>
            ))}
          </div>

          <button 
            onClick={() => window.location.reload()}
            className="px-12 py-5 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-2xl transition-all shadow-xl shadow-blue-600/20 text-lg"
          >
            Back to Home
          </button>
        </motion.div>
      </div>
    );
  }

  return null;
}
