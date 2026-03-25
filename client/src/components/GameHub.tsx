'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useGame, GameType } from '@/context/GameContext';
import { Grid3X3, Zap, Hash, Search, Trophy, Settings, User } from 'lucide-react';

const GameHub = () => {
  const { username, setUsername, setCurrentGame } = useGame();

  const games = [
    {
      id: 'tictactoe' as GameType,
      title: 'Tic Tac Toe',
      description: 'Classic 3x3 multiplayer battle',
      icon: <Grid3X3 className="w-8 h-8" />,
      color: 'bg-blue-600',
      shadow: 'shadow-blue-600/20'
    },
    {
      id: 'snake' as GameType,
      title: 'Snake Pro',
      description: 'Single player arcade classic',
      icon: <Zap className="w-8 h-8" />,
      color: 'bg-emerald-600',
      shadow: 'shadow-emerald-600/20'
    },
    {
      id: 'wordguess' as GameType,
      title: 'Word Guess',
      description: 'Guess the hidden words',
      icon: <Search className="w-8 h-8" />,
      color: 'bg-rose-600',
      shadow: 'shadow-rose-600/20'
    }
  ];

  return (
    <div className="min-h-screen bg-[#0f172a] p-4 md:p-8 lg:p-12 overflow-x-hidden">
      <div className="max-w-7xl mx-auto space-y-8 md:space-y-12">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-3 text-center lg:text-left">
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-black text-white tracking-tighter leading-none">
              Game <span className="text-blue-600">Hub</span>
            </h1>
            <p className="text-slate-400 font-medium text-lg md:text-xl">Premium Arcade Collection</p>
          </div>
          
          <div className="flex items-center gap-4 bg-[#1e293b] p-3 pr-6 rounded-3xl border border-white/5 self-center lg:self-auto shadow-2xl">
            <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-600/20">
              <User className="w-7 h-7" />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Active Profile</span>
              <input 
                type="text" 
                value={username} 
                onChange={e => setUsername(e.target.value)}
                placeholder="Guest Player"
                className="bg-transparent text-white text-lg font-bold outline-none border-none p-0 focus:ring-0 w-36 md:w-48 placeholder:text-slate-600"
              />
            </div>
          </div>
        </div>

        {/* Game Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {games.map((game, index) => (
            <motion.button
              key={game.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1, type: "spring", stiffness: 100 }}
              onClick={() => setCurrentGame(game.id)}
              className="group relative bg-[#1e293b] p-8 md:p-10 rounded-[2.5rem] md:rounded-[3rem] border border-white/5 hover:border-blue-500/30 transition-all duration-500 text-left overflow-hidden shadow-2xl hover:shadow-blue-500/10 hover:-translate-y-2"
            >
              <div className={`w-20 h-20 ${game.color} rounded-2xl md:rounded-3xl flex items-center justify-center text-white mb-8 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 ${game.shadow}`}>
                {React.cloneElement(game.icon as React.ReactElement, { className: "w-10 h-10" })}
              </div>
              <div className="space-y-3 relative z-10">
                <h3 className="text-3xl font-black text-white tracking-tight">{game.title}</h3>
                <p className="text-slate-400 font-medium text-base leading-relaxed line-clamp-2">{game.description}</p>
              </div>
              
              <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-bl-[6rem] -mr-12 -mt-12 group-hover:bg-blue-500/10 transition-all duration-500" />
              <div className="absolute bottom-6 right-8 opacity-0 group-hover:opacity-100 transition-all duration-500 transform translate-x-4 group-hover:translate-x-0">
                <div className="bg-white/10 px-4 py-2 rounded-xl text-white text-xs font-black uppercase tracking-widest">Play Now</div>
              </div>
            </motion.button>
          ))}
        </div>

        {/* Footer Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 pt-12 border-t border-white/5">
          <div className="flex items-center gap-4 bg-[#1e293b]/30 p-4 rounded-2xl border border-white/5">
            <Trophy className="w-6 h-6 text-amber-500" />
            <div className="flex flex-col">
              <span className="text-white font-black text-sm">1,248 Online</span>
              <span className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Active Battles</span>
            </div>
          </div>
          <div className="flex items-center gap-4 bg-[#1e293b]/30 p-4 rounded-2xl border border-white/5">
            <Settings className="w-6 h-6 text-slate-500" />
            <div className="flex flex-col">
              <span className="text-white font-black text-sm">Global Ranking</span>
              <span className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Updated Live</span>
            </div>
          </div>
          <div className="hidden lg:flex items-center gap-4 bg-[#1e293b]/30 p-4 rounded-2xl border border-white/5 sm:col-span-2 lg:col-span-1">
            <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
            <div className="flex flex-col">
              <span className="text-white font-black text-sm">Servers Healthy</span>
              <span className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Latency: 24ms</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GameHub;
