'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '@/context/GameContext';
import { Send, MessageSquare, User, Grid3X3, Trophy, RefreshCw, LogIn, PlusCircle, HelpCircle, UserCheck, Home } from 'lucide-react';

const TicTacToe = () => {
  const { 
    username, setUsername, 
    currentGame, setCurrentGame,
    roomCode, setRoomCode, 
    board, makeMove, 
    isMyTurn, mySymbol, 
    gameStatus, setGameStatus, winner, 
    messages, sendMessage,
    createRoom, joinRoom,
    startSinglePlayer,
    resetGame,
    leaveRoom
  } = useGame();

  const [inputRoom, setInputRoom] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [showTutorial, setShowTutorial] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleCreate = () => {
    if (!username.trim()) {
      alert("Please enter your name first!");
      return;
    }
    createRoom();
  };

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      alert("Please enter your name first!");
      return;
    }
    if (inputRoom.trim()) joinRoom(inputRoom.toUpperCase());
  };

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (chatInput.trim()) {
      sendMessage(chatInput);
      setChatInput('');
    }
  };

  if (gameStatus === 'idle') {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="max-w-md w-full bg-[#1e293b] p-10 rounded-[2.5rem] border border-white/5 shadow-2xl space-y-8">
          <div className="text-center space-y-4">
            <div className="w-20 h-20 bg-blue-600 rounded-3xl flex items-center justify-center mx-auto shadow-xl shadow-blue-600/20">
              <Grid3X3 className="w-12 h-12 text-white" />
            </div>
            <h1 className="text-4xl font-black text-white tracking-tighter">Tic Tac Toe</h1>
            <p className="text-slate-400 font-medium">Serverless Real-time Battle</p>
          </div>
          <div className="space-y-4">
            <input type="text" placeholder="Your Name" value={username} onChange={e => setUsername(e.target.value)} className="w-full px-6 py-4 bg-[#0f172a] border-2 border-white/5 rounded-2xl text-white font-bold outline-none focus:border-blue-500 transition-all" />
            
            <div className="grid grid-cols-2 gap-4">
              <button onClick={handleCreate} className="py-4 bg-blue-600 hover:bg-blue-500 text-white font-black rounded-2xl transition-all shadow-xl shadow-blue-600/20 flex items-center justify-center gap-2">
                <PlusCircle className="w-5 h-5" /> Host
              </button>
              <button onClick={() => setGameStatus('waiting')} className="py-4 bg-white/5 hover:bg-white/10 text-white font-black rounded-2xl transition-all border border-white/5 flex items-center justify-center gap-2">
                <LogIn className="w-5 h-5" /> Join
              </button>
            </div>

            <button 
              onClick={() => {
                if (!username.trim()) {
                  alert("Please enter your name first!");
                  return;
                }
                startSinglePlayer();
              }} 
              className="w-full py-4 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-500 font-black rounded-2xl transition-all border border-emerald-500/20 flex items-center justify-center gap-2"
            >
              <UserCheck className="w-5 h-5" /> Single Player
            </button>

            <button onClick={() => setShowTutorial(true)} className="w-full py-3 text-slate-500 font-bold hover:text-slate-300 transition-all flex items-center justify-center gap-2">
              <HelpCircle className="w-4 h-4" /> How to Play
            </button>

            <button onClick={() => setCurrentGame('hub')} className="w-full py-3 text-blue-500 font-bold hover:text-blue-400 transition-all flex items-center justify-center gap-2">
              <Home className="w-4 h-4" /> Back to Hub
            </button>
          </div>
        </motion.div>

        <AnimatePresence>
          {showTutorial && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => setShowTutorial(false)}
            >
              <motion.div 
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                className="max-w-lg w-full bg-[#1e293b] rounded-[2.5rem] p-8 border border-white/10 shadow-2xl space-y-6"
                onClick={e => e.stopPropagation()}
              >
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-black text-white flex items-center gap-2">
                    <HelpCircle className="text-blue-500" /> Tutorial
                  </h2>
                  <button onClick={() => setShowTutorial(false)} className="text-slate-500 hover:text-white transition-colors text-2xl">×</button>
                </div>

                <div className="space-y-6 overflow-y-auto max-h-[60vh] pr-2 custom-scrollbar">
                  <section className="space-y-3">
                    <h3 className="text-emerald-400 font-black uppercase tracking-wider text-sm">Single Player</h3>
                    <p className="text-slate-300 text-sm leading-relaxed">
                      Battle against our AI! You'll play as <span className="text-blue-500 font-bold">X</span> and move first. 
                      Try to align three of your marks horizontally, vertically, or diagonally to win.
                    </p>
                  </section>

                  <section className="space-y-3">
                    <h3 className="text-blue-400 font-black uppercase tracking-wider text-sm">Multiplayer</h3>
                    <div className="space-y-2">
                      <div className="flex gap-3">
                        <div className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-500 flex items-center justify-center flex-shrink-0 text-xs font-bold">1</div>
                        <p className="text-slate-300 text-sm"><span className="text-white font-bold">Host a Game:</span> Click Host to generate a unique Room Code.</p>
                      </div>
                      <div className="flex gap-3">
                        <div className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-500 flex items-center justify-center flex-shrink-0 text-xs font-bold">2</div>
                        <p className="text-slate-300 text-sm"><span className="text-white font-bold">Invite:</span> Share the 6-digit code with your friend.</p>
                      </div>
                      <div className="flex gap-3">
                        <div className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-500 flex items-center justify-center flex-shrink-0 text-xs font-bold">3</div>
                        <p className="text-slate-300 text-sm"><span className="text-white font-bold">Join:</span> Your friend clicks Join and enters the code.</p>
                      </div>
                    </div>
                  </section>

                  <section className="space-y-3 bg-[#0f172a] p-4 rounded-2xl border border-white/5">
                    <h3 className="text-white font-black text-sm flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-blue-500" /> Real-time Features
                    </h3>
                    <ul className="text-slate-400 text-xs space-y-1 list-disc pl-4">
                      <li>Instant move synchronization across devices.</li>
                      <li>Live chat to communicate with your opponent.</li>
                      <li>Smart turn management (Host starts as X).</li>
                    </ul>
                  </section>
                </div>

                <button 
                  onClick={() => setShowTutorial(false)}
                  className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-black rounded-2xl transition-all shadow-xl shadow-blue-600/20"
                >
                  Got it!
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  if (gameStatus === 'waiting' && !roomCode) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-md w-full bg-[#1e293b] p-10 rounded-[2.5rem] border border-white/5 shadow-2xl space-y-8 text-center">
          <h2 className="text-3xl font-black text-white">Join a Game</h2>
          <form onSubmit={handleJoin} className="space-y-4">
            <input type="text" placeholder="Enter Room Code" value={inputRoom} onChange={e => setInputRoom(e.target.value.toUpperCase())} className="w-full px-6 py-4 bg-[#0f172a] border-2 border-white/5 rounded-2xl text-white font-mono font-bold text-center text-2xl outline-none focus:border-emerald-500 transition-all" />
            <button type="submit" className="w-full py-5 bg-emerald-600 hover:bg-emerald-500 text-white font-black rounded-2xl transition-all shadow-xl shadow-emerald-600/20 text-lg">Connect</button>
          </form>
          <button onClick={() => setGameStatus('idle')} className="text-slate-500 font-bold hover:text-slate-400 transition-colors uppercase tracking-widest text-xs">Back</button>
        </motion.div>
      </div>
    );
  }

  if (gameStatus === 'waiting' && roomCode) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-md w-full bg-[#1e293b] p-12 rounded-[3rem] border border-white/5 shadow-2xl text-center space-y-8">
          <div className="animate-spin-slow w-20 h-20 bg-blue-600/10 rounded-full flex items-center justify-center mx-auto border-2 border-dashed border-blue-500">
            <RefreshCw className="w-10 h-10 text-blue-500 animate-spin" />
          </div>
          <div>
            <h2 className="text-3xl font-black text-white mb-2">Waiting for Player 2</h2>
            <p className="text-slate-400 font-medium">Share this code with your opponent</p>
          </div>
          <div className="py-6 bg-[#0f172a] rounded-3xl border border-white/5">
            <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Room Code</div>
            <div className="text-5xl font-black text-white font-mono tracking-tighter">{roomCode}</div>
          </div>
          <button onClick={() => setGameStatus('idle')} className="text-slate-500 font-bold hover:text-slate-400 transition-colors uppercase tracking-widest text-xs">Cancel</button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f172a] p-2 sm:p-4 md:p-8 flex items-center justify-center overflow-x-hidden">
      <div className="max-w-7xl w-full grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-8 items-start">
        {/* Game Info - Side on Large, Top on Mobile */}
        <div className="lg:col-span-3 space-y-4 md:space-y-6 order-2 lg:order-1">
          <div className="bg-[#1e293b] p-5 md:p-6 rounded-[2rem] border border-white/5 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-blue-500">
              <User className="w-5 h-5" />
              <h3 className="font-black uppercase tracking-widest text-[10px]">Active Players</h3>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between p-3 bg-[#0f172a] rounded-2xl border border-white/5">
                <span className="text-white font-bold truncate max-w-[120px]">{username || 'You'}</span>
                <span className="text-blue-500 font-black text-xl">{mySymbol || 'X'}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-white/5 rounded-2xl border border-white/5 opacity-50">
                <span className="text-slate-400 font-bold">Opponent</span>
                <span className="text-slate-600 font-black text-xl">{mySymbol === 'X' ? 'O' : 'X'}</span>
              </div>
            </div>
          </div>
          
          <div className="bg-[#1e293b] p-5 md:p-6 rounded-[2rem] border border-white/5 shadow-2xl text-center">
             <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Turn Indicator</div>
             <div className={`text-xl md:text-2xl font-black transition-colors ${isMyTurn ? 'text-emerald-500' : 'text-slate-500'}`}>
                {isMyTurn ? "Your Turn" : "Opponent's Turn"}
             </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-1 gap-3">
            <button 
              onClick={leaveRoom}
              className="w-full py-4 bg-white/5 hover:bg-white/10 text-slate-400 font-black rounded-2xl transition-all border border-white/5 flex items-center justify-center gap-2 text-xs uppercase tracking-widest"
            >
              <Home className="w-4 h-4" /> Hub
            </button>
            <button 
              onClick={leaveRoom}
              className="w-full py-4 bg-white/5 hover:bg-white/10 text-slate-400 font-black rounded-2xl transition-all border border-white/5 flex items-center justify-center gap-2 text-xs uppercase tracking-widest"
            >
              Leave
            </button>
          </div>
        </div>

        {/* Board - Center */}
        <div className="lg:col-span-6 flex flex-col items-center gap-6 md:gap-8 order-1 lg:order-2">
           <div className="bg-[#1e293b] p-3 md:p-5 rounded-[2.5rem] md:rounded-[3rem] border border-white/5 shadow-2xl aspect-square w-full max-w-[450px] relative">
              <div className="grid grid-cols-3 gap-2 md:gap-4 h-full">
                {board.map((cell, i) => (
                  <button
                    key={i}
                    onClick={() => makeMove(i)}
                    disabled={!isMyTurn || !!cell || gameStatus !== 'playing'}
                    className={`relative bg-[#0f172a] rounded-2xl md:rounded-[2rem] flex items-center justify-center text-5xl md:text-7xl font-black transition-all border-2 border-transparent
                      ${!cell && isMyTurn && gameStatus === 'playing' ? 'hover:border-blue-500/30 hover:bg-[#1e293b]' : ''}
                      ${cell === 'X' ? 'text-blue-500 shadow-[inset_0_0_20px_rgba(59,130,246,0.1)]' : 'text-emerald-500 shadow-[inset_0_0_20px_rgba(16,185,129,0.1)]'}
                      ${!isMyTurn && !cell ? 'opacity-40' : ''}
                    `}
                  >
                    <AnimatePresence mode="wait">
                      {cell && (
                        <motion.span 
                          initial={{ scale: 0.5, opacity: 0, rotate: -20 }} 
                          animate={{ scale: 1, opacity: 1, rotate: 0 }} 
                          transition={{ type: "spring", stiffness: 400, damping: 25 }}
                        >
                          {cell}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </button>
                ))}
              </div>
           </div>

           <AnimatePresence>
             {gameStatus === 'ended' && (
               <motion.div 
                 initial={{ opacity: 0, y: 20, scale: 0.9 }} 
                 animate={{ opacity: 1, y: 0, scale: 1 }} 
                 className="w-full max-w-[450px] bg-blue-600 p-6 rounded-[2.5rem] shadow-2xl text-center space-y-4"
               >
                 <Trophy className="w-12 h-12 text-white mx-auto drop-shadow-lg" />
                 <h2 className="text-3xl font-black text-white uppercase tracking-tighter">
                   {winner === 'Draw' ? "It's a Draw!" : `${winner === mySymbol ? 'Victory!' : 'Defeat!'}`}
                 </h2>
                 <div className="flex gap-3 justify-center">
                   <button onClick={resetGame} className="flex-1 py-4 bg-white text-blue-600 font-black rounded-2xl hover:bg-slate-100 transition-all shadow-xl uppercase text-sm tracking-widest">Rematch</button>
                   <button onClick={leaveRoom} className="flex-1 py-4 bg-blue-700 text-white font-black rounded-2xl hover:bg-blue-800 transition-all shadow-xl uppercase text-sm tracking-widest">Hub</button>
                 </div>
               </motion.div>
             )}
           </AnimatePresence>
        </div>

        {/* Chat - Side on Large, Bottom on Mobile */}
        <div className="lg:col-span-3 bg-[#1e293b] rounded-[2.5rem] p-5 md:p-6 border border-white/5 shadow-2xl flex flex-col h-[400px] lg:h-[550px] order-3">
           <div className="flex items-center gap-2 text-blue-500 mb-4">
              <MessageSquare className="w-5 h-5" />
              <h3 className="font-black uppercase tracking-widest text-[10px]">Battle Logs</h3>
           </div>
           <div className="flex-1 overflow-y-auto space-y-3 mb-4 pr-2 custom-scrollbar">
              {messages.map((m) => (
                <div key={m.id} className={`flex flex-col ${m.sender === 'System' ? 'items-center' : m.sender === username ? 'items-end' : 'items-start'}`}>
                   <div className={`px-4 py-2 rounded-2xl max-w-[90%] break-words text-sm font-bold shadow-md
                     ${m.sender === 'System' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20 text-[10px] italic py-1' : 
                       m.sender === username ? 'bg-blue-600 text-white rounded-tr-none' : 
                       'bg-[#0f172a] text-slate-200 rounded-tl-none border border-white/5'}
                   `}>
                     {m.text}
                   </div>
                </div>
              ))}
              <div ref={chatEndRef} />
           </div>
           <form onSubmit={handleChatSubmit} className="relative mt-auto">
              <input 
                type="text" 
                value={chatInput} 
                onChange={e => setChatInput(e.target.value)} 
                className="w-full bg-[#0f172a] border-2 border-white/5 rounded-2xl px-4 py-3 text-white text-sm font-bold focus:border-blue-500 outline-none transition-all pr-12" 
                placeholder="Send message..." 
              />
              <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-blue-500 hover:text-blue-400">
                <Send className="w-4 h-4" />
              </button>
           </form>
        </div>
      </div>
    </div>
  );
};

export default TicTacToe;
