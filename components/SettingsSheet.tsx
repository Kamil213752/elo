import React, { useState } from 'react';
import { ModelConfig, DEFAULT_CONFIG } from '../types';
import { AVAILABLE_MODELS } from '../constants';

interface SettingsSheetProps {
  isOpen: boolean;
  onClose: () => void;
  config: ModelConfig;
  setConfig: React.Dispatch<React.SetStateAction<ModelConfig>>;
}

export const SettingsSheet: React.FC<SettingsSheetProps> = ({ isOpen, onClose, config, setConfig }) => {
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);

  // Group models by category
  const groupedModels = AVAILABLE_MODELS.reduce((acc, model) => {
    if (!acc[model.category]) acc[model.category] = [];
    acc[model.category].push(model);
    return acc;
  }, {} as Record<string, typeof AVAILABLE_MODELS>);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-[2px] transition-opacity animate-fade-in" 
        onClick={onClose}
      />

      {/* Sheet Content - iOS Style */}
      <div className="relative w-full max-w-lg bg-[#1C1C1E] border-t border-white/10 rounded-t-[20px] pb-10 shadow-2xl animate-slide-up max-h-[90vh] overflow-hidden flex flex-col">
        
        {/* Drag Handle */}
        <div className="w-full flex justify-center pt-3 pb-2" onClick={onClose}>
          <div className="w-12 h-1 bg-white/20 rounded-full" />
        </div>

        {/* Content Scroll */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 space-y-6">
            
            {/* Title */}
            <div className="text-center font-semibold text-lg pb-2">Konfiguracja AI</div>

            {/* Model Selection Group */}
            <div className="space-y-4">
                {Object.entries(groupedModels).map(([category, models]) => (
                    <div key={category}>
                        <div className="text-xs font-semibold text-gray-500 uppercase ml-4 mb-2">{category}</div>
                        <div className="bg-[#2C2C2E] rounded-xl overflow-hidden divide-y divide-white/5">
                            {models.map((model) => (
                                <button 
                                    key={model.id}
                                    onClick={() => setConfig(prev => ({ ...prev, modelName: model.id }))}
                                    className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors"
                                >
                                    <div className="flex flex-col items-start">
                                        <div className="flex items-center gap-2">
                                            <span className="font-medium text-[16px]">{model.name}</span>
                                        </div>
                                        <span className="text-xs text-gray-400">{model.desc}</span>
                                    </div>
                                    {config.modelName === model.id && (
                                        <div className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center shadow-lg shadow-blue-500/30">
                                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                                        </div>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
            
            {/* Tools Section */}
            <div>
                <div className="text-xs font-medium text-gray-500 uppercase ml-4 mb-2">Narzędzia Google</div>
                <div className="bg-[#2C2C2E] rounded-xl overflow-hidden">
                    <div className="p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="bg-blue-500/20 p-1.5 rounded-lg text-blue-400">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                            </div>
                            <span className="text-[16px]">Szukaj w Google</span>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input 
                                type="checkbox" 
                                className="sr-only peer"
                                checked={config.useGoogleSearch}
                                onChange={(e) => setConfig(prev => ({ ...prev, useGoogleSearch: e.target.checked }))}
                            />
                            <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
                        </label>
                    </div>
                </div>
            </div>

            {/* Image Settings */}
            <div>
                <div className="text-xs font-medium text-gray-500 uppercase ml-4 mb-2">Generowanie Obrazu</div>
                <div className="bg-[#2C2C2E] rounded-xl p-4">
                     <div className="mb-3 text-sm text-gray-300">Proporcje (Aspect Ratio)</div>
                     <div className="grid grid-cols-3 gap-2">
                        {['1:1', '16:9', '9:16', '4:3', '3:4'].map((ratio) => (
                            <button
                                key={ratio}
                                onClick={() => setConfig(prev => ({ ...prev, aspectRatio: ratio }))}
                                className={`py-2 rounded-lg text-sm font-medium border transition-all ${
                                    config.aspectRatio === ratio 
                                    ? 'bg-white text-black border-white' 
                                    : 'bg-transparent text-gray-400 border-white/10 hover:bg-white/5'
                                }`}
                            >
                                {ratio}
                            </button>
                        ))}
                     </div>
                </div>
            </div>

            {/* Advanced Section Toggle */}
            <button 
                onClick={() => setIsAdvancedOpen(!isAdvancedOpen)}
                className="w-full flex items-center justify-between p-4 rounded-xl bg-[#2C2C2E] text-gray-300"
            >
                <span>Zaawansowane (Temperatura, Top K/P)</span>
                <svg 
                    width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                    className={`transition-transform duration-300 ${isAdvancedOpen ? 'rotate-180' : ''}`}
                >
                    <polyline points="6 9 12 15 18 9"/>
                </svg>
            </button>

            {/* Advanced Content */}
            {isAdvancedOpen && (
                <div className="space-y-6 animate-fade-in bg-[#2C2C2E] rounded-xl p-4 mt-2">
                     {/* System Instructions */}
                    <div className="space-y-2">
                        <label className="text-xs font-semibold text-gray-400 uppercase">Instrukcje Systemowe</label>
                        <textarea
                        value={config.systemInstruction}
                        onChange={(e) => setConfig(prev => ({ ...prev, systemInstruction: e.target.value }))}
                        className="w-full bg-[#1C1C1E] rounded-lg p-3 text-white placeholder-gray-600 focus:outline-none resize-none h-24 text-sm"
                        placeholder="np. Bądź zwięzły..."
                        />
                    </div>

                    {/* Sliders */}
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <div className="flex justify-between">
                                <label className="text-xs font-semibold text-gray-400">Temperatura</label>
                                <span className="text-xs font-mono text-white">{config.temperature}</span>
                            </div>
                            <input 
                                type="range" min="0" max="2" step="0.1"
                                value={config.temperature}
                                onChange={(e) => setConfig(prev => ({ ...prev, temperature: parseFloat(e.target.value) }))}
                                className="w-full accent-white h-1 bg-white/20 rounded-lg appearance-none cursor-pointer"
                            />
                        </div>
                        
                        {(config.modelName.includes('gemini-3')) && (
                            <div className="space-y-2">
                                <div className="flex justify-between">
                                    <label className="text-xs font-semibold text-gray-400">Budżet Myślenia (Tokeny)</label>
                                    <span className="text-xs font-mono text-white">{config.thinkingBudget || 0}</span>
                                </div>
                                <input 
                                    type="range" min="0" max="32000" step="1024"
                                    value={config.thinkingBudget || 0}
                                    onChange={(e) => setConfig(prev => ({ ...prev, thinkingBudget: parseInt(e.target.value) }))}
                                    className="w-full accent-purple-400 h-1 bg-white/20 rounded-lg appearance-none cursor-pointer"
                                />
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};