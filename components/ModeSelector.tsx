import React from 'react';
import { GenerationMode } from '../types';
import { MODES } from '../constants';

interface ModeSelectorProps {
  currentMode: GenerationMode;
  onSelectMode: (mode: GenerationMode) => void;
}

export const ModeSelector: React.FC<ModeSelectorProps> = ({ currentMode, onSelectMode }) => {
  return (
    <div className="w-full overflow-x-auto no-scrollbar py-2 px-4 bg-[#1C1C1E] border-b border-white/5">
      <div className="flex gap-2 min-w-max">
        {MODES.map((mode) => (
          <button
            key={mode.id}
            onClick={() => onSelectMode(mode.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
              currentMode === mode.id
                ? 'bg-ios-blue text-white shadow-lg shadow-blue-500/20 scale-105'
                : 'bg-[#2C2C2E] text-gray-400 hover:bg-[#3A3A3C]'
            }`}
          >
            <span className={currentMode === mode.id ? 'text-white' : 'text-gray-400'}>
              {mode.icon}
            </span>
            {mode.label}
          </button>
        ))}
      </div>
    </div>
  );
};