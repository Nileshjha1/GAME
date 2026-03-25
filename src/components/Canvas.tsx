'use client';

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useGameStore } from '@/store/useGameStore';

interface DrawPoint {
  x: number;
  y: number;
  color: string;
  size: number;
  isDrawing: boolean;
  isStart: boolean;
}

interface CanvasProps {
  isDrawingEnabled: boolean;
  onDraw?: (point: DrawPoint) => void;
}

const Canvas: React.FC<CanvasProps> = ({ isDrawingEnabled, onDraw }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState('#000000');
  const [size, setSize] = useState(5);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Set canvas internal resolution to match displayed size
    const resizeCanvas = () => {
      const { width, height } = canvas.getBoundingClientRect();
      canvas.width = width;
      canvas.height = height;
      
      const context = canvas.getContext('2d');
      if (context) {
        context.lineCap = 'round';
        context.lineJoin = 'round';
        contextRef.current = context;
      }
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Listener for P2P draw events
    const handleP2PDraw = (e: any) => {
      const point: DrawPoint = e.detail;
      drawOnCanvas(point);
    };

    window.addEventListener('p2p_draw', handleP2PDraw);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('p2p_draw', handleP2PDraw);
    };
  }, []);

  const drawOnCanvas = useCallback((point: DrawPoint) => {
    const ctx = contextRef.current;
    if (!ctx) return;

    if (point.isStart) {
      ctx.beginPath();
      ctx.moveTo(point.x * ctx.canvas.width, point.y * ctx.canvas.height);
    } else if (point.isDrawing) {
      ctx.strokeStyle = point.color;
      ctx.lineWidth = point.size;
      ctx.lineTo(point.x * ctx.canvas.width, point.y * ctx.canvas.height);
      ctx.stroke();
    } else {
      ctx.closePath();
    }
  }, []);

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawingEnabled) return;
    
    setIsDrawing(true);
    const point = getCoordinates(e);
    
    drawOnCanvas({ ...point, color, size, isDrawing: true, isStart: true });
    onDraw?.({ ...point, color, size, isDrawing: true, isStart: true });
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing || !isDrawingEnabled) return;

    const point = getCoordinates(e);
    drawOnCanvas({ ...point, color, size, isDrawing: true, isStart: false });
    onDraw?.({ ...point, color, size, isDrawing: true, isStart: false });
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    
    drawOnCanvas({ x: 0, y: 0, color, size, isDrawing: false, isStart: false });
    onDraw?.({ x: 0, y: 0, color, size, isDrawing: false, isStart: false });
  };

  const getCoordinates = (e: React.MouseEvent | React.TouchEvent): { x: number; y: number } => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;

    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }

    // Return normalized coordinates (0-1) for resolution independence
    return {
      x: (clientX - rect.left) / rect.width,
      y: (clientY - rect.top) / rect.height
    };
  };

  return (
    <div className="relative w-full h-full bg-white rounded-xl shadow-inner cursor-crosshair overflow-hidden touch-none">
      <canvas
        ref={canvasRef}
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
        onTouchStart={startDrawing}
        onTouchMove={draw}
        onTouchEnd={stopDrawing}
        className="w-full h-full"
      />
      
      {isDrawingEnabled && (
        <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between bg-slate-100/80 backdrop-blur-md p-2 rounded-lg border border-slate-200">
          <div className="flex gap-2">
            {['#000000', '#EF4444', '#10B981', '#3B82F6', '#F59E0B', '#8B5CF6'].map(c => (
              <button
                key={c}
                onClick={() => setColor(c)}
                className={`w-6 h-6 rounded-full border-2 transition-transform ${color === c ? 'scale-125 border-slate-400' : 'border-transparent'}`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
          <input 
            type="range" 
            min="1" max="20" 
            value={size} 
            onChange={(e) => setSize(parseInt(e.target.value))}
            className="w-24 h-2 bg-slate-300 rounded-lg appearance-none cursor-pointer"
          />
          <button 
            onClick={() => {
              const ctx = contextRef.current;
              if (ctx) ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
              // In a real app, you'd broadcast a CLEAR event
            }}
            className="text-xs font-bold text-slate-500 hover:text-red-500 transition-colors"
          >
            CLEAR
          </button>
        </div>
      )}
    </div>
  );
};

export default Canvas;
