'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '@/context/GameContext';
import { Trophy, RefreshCw, Home, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Zap, Play, Pause } from 'lucide-react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };

const Snake = () => {
  const { setCurrentGame } = useGame();
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [food, setFood] = useState({ x: 5, y: 5 });
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [isPaused, setIsPaused] = useState(true);
  const [lastDirection, setLastDirection] = useState(INITIAL_DIRECTION);
  const directionRef = useRef(INITIAL_DIRECTION);
  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);

  const generateFood = useCallback(() => {
    let newFood;
    let attempts = 0;
    while (attempts < 100) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE)
      };
      const isColliding = snake.some(segment => segment.x === newFood!.x && segment.y === newFood!.y);
      if (!isColliding) return newFood;
      attempts++;
    }
    return { x: -1, y: -1 }; // Should not happen in normal gameplay
  }, [snake]);

  const moveSnake = useCallback(() => {
    if (gameOver || isPaused) return;

    setSnake(prevSnake => {
      const head = prevSnake[0];
      const currentDir = directionRef.current;
      const newHead = {
        x: (head.x + currentDir.x + GRID_SIZE) % GRID_SIZE,
        y: (head.y + currentDir.y + GRID_SIZE) % GRID_SIZE
      };

      // Check self collision (skip tail as it will move)
      if (prevSnake.slice(0, -1).some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
        setGameOver(true);
        setIsPaused(true);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Check food collision
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore(s => s + 10);
        const nextFood = generateFood();
        if (nextFood.x === -1) {
          setGameOver(true); // Board full!
        } else {
          setFood(nextFood);
        }
      } else {
        newSnake.pop();
      }

      setLastDirection(currentDir);
      return newSnake;
    });
  }, [food, gameOver, isPaused, generateFood]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (gameOver) return;
      
      const updateDir = (newDir: {x: number, y: number}) => {
        // Prevent 180 degree turns by checking against last processed direction
        if (newDir.x !== 0 && lastDirection.x === 0) directionRef.current = newDir;
        if (newDir.y !== 0 && lastDirection.y === 0) directionRef.current = newDir;
      };

      switch (e.key) {
        case 'ArrowUp': 
        case 'w':
        case 'W':
          updateDir({ x: 0, y: -1 });
          break;
        case 'ArrowDown': 
        case 's':
        case 'S':
          updateDir({ x: 0, y: 1 });
          break;
        case 'ArrowLeft': 
        case 'a':
        case 'A':
          updateDir({ x: -1, y: 0 });
          break;
        case 'ArrowRight': 
        case 'd':
        case 'D':
          updateDir({ x: 1, y: 0 });
          break;
        case ' ': 
          setIsPaused(p => !p); 
          break;
      }
    };
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [lastDirection, gameOver]);

  useEffect(() => {
    const speed = Math.max(150 - Math.floor(score / 50) * 10, 60);
    gameLoopRef.current = setInterval(moveSnake, speed);
    return () => { if (gameLoopRef.current) clearInterval(gameLoopRef.current); };
  }, [moveSnake, score]);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    directionRef.current = INITIAL_DIRECTION;
    setLastDirection(INITIAL_DIRECTION);
    setScore(0);
    setGameOver(false);
    setIsPaused(false);
    setFood({ x: 5, y: 5 });
  };

  useEffect(() => {
    const saved = localStorage.getItem('snake_highscore');
    if (saved) setHighScore(parseInt(saved));
  }, []);

  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem('snake_highscore', score.toString());
    }
  }, [score, highScore]);

  const handleControl = (dir: {x: number, y: number}) => {
    if (gameOver) return;
    if (isPaused) setIsPaused(false);
    
    if (dir.x !== 0 && lastDirection.x === 0) directionRef.current = dir;
    if (dir.y !== 0 && lastDirection.y === 0) directionRef.current = dir;
  };

  return (
    <div className="min-h-screen bg-[#0f172a] p-4 md:p-8 flex flex-col items-center justify-center lg:flex-row lg:items-start lg:justify-center gap-8 max-w-7xl mx-auto overflow-hidden">
      
      {/* Sidebar Panel */}
      <motion.div 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="w-full lg:w-72 space-y-6 z-10"
      >
        <div className="bg-[#1e293b] p-6 rounded-[2.5rem] border border-white/5 shadow-2xl space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-emerald-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-600/20">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-white tracking-tight">Snake Pro</h1>
              <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Arcade Edition</p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="bg-[#0f172a] p-4 rounded-2xl border border-white/5">
              <span className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Score</span>
              <span className="text-2xl font-black text-emerald-500">{score}</span>
            </div>
            <div className="bg-[#0f172a] p-4 rounded-2xl border border-white/5">
              <span className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Best</span>
              <span className="text-2xl font-black text-white">{highScore}</span>
            </div>
          </div>
        </div>

        <div className="hidden lg:grid grid-cols-1 gap-3">
          <button onClick={() => setCurrentGame('hub')} className="group w-full py-4 bg-white/5 hover:bg-white/10 text-white font-black rounded-2xl transition-all border border-white/5 flex items-center justify-center gap-3">
            <Home className="w-5 h-5 text-slate-400 group-hover:text-white transition-colors" /> 
            <span>Exit to Hub</span>
          </button>
          <button onClick={resetGame} className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black rounded-2xl transition-all shadow-xl shadow-emerald-600/20 flex items-center justify-center gap-3">
            <RefreshCw className="w-5 h-5" /> 
            <span>Restart Game</span>
          </button>
        </div>
      </motion.div>

      {/* Main Game Area */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative group"
      >
        <div className="bg-[#1e293b] p-3 md:p-6 rounded-[2.5rem] md:rounded-[3rem] border border-white/10 shadow-2xl relative overflow-hidden">
          {/* Subtle Grid Background */}
          <div className="absolute inset-0 opacity-5 pointer-events-none" 
            style={{ 
              backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', 
              backgroundSize: 'min(4.5vw, 25px) min(4.5vw, 25px)' 
            }} 
          />
          
          <div 
            className="relative bg-[#0f172a] rounded-2xl md:rounded-[2rem] border-4 border-[#1e293b] shadow-inner overflow-hidden"
            style={{ 
              display: 'grid', 
              gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
              width: 'min(85vw, 480px)',
              aspectRatio: '1/1',
            }}
          >
            {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
              const x = i % GRID_SIZE;
              const y = Math.floor(i / GRID_SIZE);
              const isSnakeHead = snake[0].x === x && snake[0].y === y;
              const snakeIndex = snake.findIndex(s => s.x === x && s.y === y);
              const isSnakeBody = snakeIndex > 0;
              const isFood = food.x === x && food.y === y;

              return (
                <div key={i} className="relative flex items-center justify-center">
                  {isFood && (
                    <motion.div 
                      layoutId="food"
                      className="w-3/4 h-3/4 bg-rose-500 rounded-full shadow-[0_0_15px_rgba(244,63,94,0.6)]"
                      animate={{ scale: [0.8, 1.1, 0.8] }}
                      transition={{ repeat: Infinity, duration: 1.5 }}
                    />
                  )}
                  {isSnakeHead && (
                    <div className="w-full h-full bg-emerald-400 rounded-sm z-20 shadow-[0_0_20px_rgba(52,211,153,0.5)] flex items-center justify-center">
                       <div className="w-1/2 h-1/2 bg-white/20 rounded-full blur-[2px]" />
                    </div>
                  )}
                  {isSnakeBody && (
                    <div 
                      className="w-[90%] h-[90%] bg-emerald-600 rounded-[2px] z-10"
                      style={{ 
                        opacity: 1 - (snakeIndex / snake.length) * 0.6,
                        scale: 1 - (snakeIndex / snake.length) * 0.1
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>

          {/* Overlays */}
          <AnimatePresence>
            {isPaused && !gameOver && (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                exit={{ opacity: 0 }} 
                className="absolute inset-0 bg-[#0f172a]/70 backdrop-blur-md z-30 flex flex-col items-center justify-center p-8 text-center"
              >
                 <motion.button 
                   whileHover={{ scale: 1.05 }}
                   whileTap={{ scale: 0.95 }}
                   onClick={() => setIsPaused(false)} 
                   className="w-24 h-24 bg-emerald-500 hover:bg-emerald-400 text-[#0f172a] rounded-full shadow-2xl shadow-emerald-500/40 flex items-center justify-center mb-6"
                 >
                    <Play className="w-10 h-10 fill-current ml-1" />
                 </motion.button>
                 <h2 className="text-2xl font-black text-white uppercase tracking-tighter">Ready?</h2>
                 <p className="text-slate-400 font-bold mt-2">Press Space or Tap Play</p>
              </motion.div>
            )}

            {gameOver && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }} 
                animate={{ opacity: 1, scale: 1 }} 
                className="absolute inset-0 bg-rose-600/95 backdrop-blur-xl z-40 flex flex-col items-center justify-center gap-6 p-8 text-center m-3 md:m-6 rounded-[2rem] md:rounded-[2.5rem]"
              >
                 <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center shadow-2xl rotate-12">
                    <Trophy className="w-10 h-10 text-rose-600" />
                 </div>
                 <div className="text-white">
                    <h2 className="text-5xl font-black tracking-tighter uppercase mb-2">Game Over</h2>
                    <p className="text-white/80 font-black text-xl">Score: {score}</p>
                 </div>
                 <div className="flex flex-col sm:flex-row gap-4 w-full max-w-xs">
                    <button onClick={resetGame} className="flex-1 py-4 bg-white text-rose-600 font-black rounded-2xl hover:bg-slate-100 transition-all shadow-xl text-lg uppercase">Retry</button>
                    <button onClick={() => setCurrentGame('hub')} className="flex-1 py-4 bg-black/20 text-white font-black rounded-2xl hover:bg-black/30 transition-all border border-white/20 text-lg uppercase">Home</button>
                 </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Control Panel (Mobile/Tablet Only) */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full lg:hidden flex flex-col items-center gap-8 pb-8"
      >
        <div className="relative w-56 h-56 grid grid-cols-3 grid-rows-3 gap-2 p-2">
          <div />
          <button 
            onClick={() => handleControl({ x: 0, y: -1 })}
            className="bg-[#1e293b] active:bg-emerald-500 active:scale-95 rounded-2xl border border-white/5 shadow-xl flex items-center justify-center transition-all"
          >
            <ArrowUp className="w-8 h-8 text-white" />
          </button>
          <div />
          
          <button 
            onClick={() => handleControl({ x: -1, y: 0 })}
            className="bg-[#1e293b] active:bg-emerald-500 active:scale-95 rounded-2xl border border-white/5 shadow-xl flex items-center justify-center transition-all"
          >
            <ArrowLeft className="w-8 h-8 text-white" />
          </button>
          
          <button 
            onClick={() => setIsPaused(p => !p)}
            className="bg-emerald-600 active:scale-90 rounded-2xl shadow-lg shadow-emerald-600/30 flex items-center justify-center transition-all"
          >
            {isPaused ? <Play className="w-8 h-8 text-white fill-current" /> : <Pause className="w-8 h-8 text-white fill-current" />}
          </button>
          
          <button 
            onClick={() => handleControl({ x: 1, y: 0 })}
            className="bg-[#1e293b] active:bg-emerald-500 active:scale-95 rounded-2xl border border-white/5 shadow-xl flex items-center justify-center transition-all"
          >
            <ArrowRight className="w-8 h-8 text-white" />
          </button>
          
          <div />
          <button 
            onClick={() => handleControl({ x: 0, y: 1 })}
            className="bg-[#1e293b] active:bg-emerald-500 active:scale-95 rounded-2xl border border-white/5 shadow-xl flex items-center justify-center transition-all"
          >
            <ArrowDown className="w-8 h-8 text-white" />
          </button>
          <div />
        </div>

        <div className="flex gap-4 w-full max-w-md px-4">
           <button onClick={() => setCurrentGame('hub')} className="flex-1 py-4 bg-white/5 text-slate-400 font-black rounded-2xl border border-white/5 flex items-center justify-center gap-2 uppercase tracking-tighter text-xs">
              <Home className="w-4 h-4" /> Hub
           </button>
           <button onClick={resetGame} className="flex-1 py-4 bg-white/5 text-slate-400 font-black rounded-2xl border border-white/5 flex items-center justify-center gap-2 uppercase tracking-tighter text-xs">
              <RefreshCw className="w-4 h-4" /> Reset
           </button>
        </div>
      </motion.div>
    </div>
  );
};

export default Snake;
