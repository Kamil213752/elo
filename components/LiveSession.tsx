import React, { useEffect, useRef } from 'react';
import { LiveClient } from '../services/geminiService';
import { ICONS } from '../constants';

interface LiveSessionProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LiveSession: React.FC<LiveSessionProps> = ({ isOpen, onClose }) => {
  const clientRef = useRef<LiveClient | null>(null);

  useEffect(() => {
    if (isOpen) {
      const client = new LiveClient();
      clientRef.current = client;
      client.connect(onClose).catch(err => {
        console.error("Connection failed", err);
        onClose();
      });
    } else {
      clientRef.current?.disconnect();
      clientRef.current = null;
    }
    return () => {
      clientRef.current?.disconnect();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] bg-black flex flex-col items-center justify-between py-12 animate-fade-in">
      
      {/* Top Bar */}
      <div className="w-full px-6 flex justify-between items-center text-white/50">
        <div className="flex items-center gap-2">
            <span>Gemini Live</span>
            <span className="bg-green-500 w-1.5 h-1.5 rounded-full animate-pulse"></span>
        </div>
        <button onClick={onClose} className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors">
            {ICONS.x}
        </button>
      </div>

      {/* Visualizer / Center */}
      <div className="flex-1 flex items-center justify-center w-full">
         <div className="relative w-64 h-64 flex items-center justify-center">
             {/* Abstract Orb Animation */}
             <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full blur-3xl opacity-20 animate-pulse-slow"></div>
             <div className="w-48 h-48 bg-black rounded-full border border-white/10 flex items-center justify-center relative overflow-hidden shadow-2xl shadow-blue-900/40">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-500/10 animate-spin-slow"></div>
                <div className="w-32 h-32 bg-white rounded-full opacity-90 blur-xl animate-pulse"></div>
                <div className="w-24 h-24 bg-white rounded-full mix-blend-overlay"></div>
             </div>
         </div>
      </div>

      {/* Controls */}
      <div className="w-full px-8 flex justify-center gap-8 items-center">
         <button className="p-6 rounded-full bg-[#1C1C1E] text-white/50 hover:text-white transition-colors">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>
         </button>
         <button onClick={onClose} className="p-8 rounded-full bg-red-500/90 text-white hover:bg-red-500 transition-colors shadow-lg shadow-red-900/40 transform active:scale-95">
             {ICONS.x}
         </button>
         <button className="p-6 rounded-full bg-[#1C1C1E] text-white/50 hover:text-white transition-colors">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
         </button>
      </div>

      <div className="text-white/30 text-sm mt-8">Słucham...</div>
    </div>
  );
};