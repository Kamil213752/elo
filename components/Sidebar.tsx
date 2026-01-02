import React from 'react';
import { ChatSession, Gem, AppView } from '../types';
import { ICONS, PRESET_GEMS } from '../constants';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  sessions: ChatSession[];
  currentSessionId: string | null;
  onSelectSession: (id: string) => void;
  onNewChat: () => void;
  onDeleteSession: (id: string, e: React.MouseEvent) => void;
  onSelectGem: (gem: Gem) => void;
  customGems: Gem[];
  onChangeView: (view: AppView) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  isOpen, 
  onClose, 
  sessions, 
  currentSessionId, 
  onSelectSession, 
  onNewChat,
  onDeleteSession,
  onSelectGem,
  customGems,
  onChangeView
}) => {
  const allGems = [...PRESET_GEMS, ...customGems];

  return (
    <>
      <div 
        className={`fixed inset-0 z-40 bg-black/60 backdrop-blur-[2px] transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`} 
        onClick={onClose}
      />

      <div 
        className={`fixed inset-y-0 left-0 z-50 w-[80%] max-w-[320px] bg-[#000000] border-r border-white/10 transform transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] flex flex-col ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Main Nav */}
        <div className="flex-1 overflow-y-auto no-scrollbar pt-6 pb-4">
          
          <div className="px-4 mb-6">
             <button 
               onClick={() => { onNewChat(); onClose(); }} 
               className="w-full py-3 bg-white text-black rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-gray-200 transition-colors"
             >
                {ICONS.newChat} Nowy Czat
             </button>
          </div>

          {/* Tools Menu */}
          <div className="px-4 mb-6 space-y-1">
             <div className="text-xs font-semibold text-gray-500 uppercase ml-2 mb-2">Narzędzia</div>
             <button onClick={() => { onChangeView('gallery'); onClose(); }} className="w-full text-left p-3 rounded-lg flex items-center gap-3 text-gray-300 hover:bg-[#1C1C1E]">
                <span className="text-white">{ICONS.gallery}</span> Galeria Obrazów
             </button>
             <button onClick={() => { onChangeView('agent-creator'); onClose(); }} className="w-full text-left p-3 rounded-lg flex items-center gap-3 text-gray-300 hover:bg-[#1C1C1E]">
                <span className="text-white">{ICONS.brain}</span> Stwórz Agenta
             </button>
          </div>

          {/* Gems Section */}
          <div className="px-4 mb-6">
             <div className="text-xs font-semibold text-gray-500 uppercase ml-2 mb-2">Gems (Agenci)</div>
             <div className="space-y-1">
                {allGems.map(gem => (
                   <button 
                     key={gem.id}
                     onClick={() => { onSelectGem(gem); onClose(); }}
                     className="w-full text-left p-2.5 rounded-lg flex items-center gap-3 hover:bg-[#1C1C1E] group"
                   >
                      <span className="text-lg bg-[#1C1C1E] w-8 h-8 flex items-center justify-center rounded-md group-hover:bg-black border border-white/5">{gem.icon}</span>
                      <div className="flex-1 min-w-0">
                         <div className="text-sm font-medium text-gray-200">{gem.name}</div>
                         <div className="text-[10px] text-gray-500 truncate">{gem.description}</div>
                      </div>
                   </button>
                ))}
             </div>
          </div>

          {/* Chat History */}
          <div className="px-4">
            <div className="text-xs font-semibold text-gray-500 uppercase ml-2 mb-2">Historia</div>
            <div className="space-y-1">
              {sessions.length === 0 ? (
                <div className="text-sm text-gray-600 px-2">Brak historii</div>
              ) : (
                sessions.sort((a, b) => b.updatedAt - a.updatedAt).map((session) => (
                  <button
                    key={session.id}
                    onClick={() => {
                      onSelectSession(session.id);
                      onClose();
                    }}
                    className={`w-full text-left p-3 rounded-lg flex justify-between items-center group transition-colors ${
                      currentSessionId === session.id 
                        ? 'bg-[#1C1C1E] text-white' 
                        : 'text-gray-400 hover:text-gray-200 hover:bg-[#151515]'
                    }`}
                  >
                    <div className="truncate pr-2 text-[14px]">
                      {session.title || 'Nowy Czat'}
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
        
        {/* Footer */}
        <div className="px-6 py-4 border-t border-white/5 bg-black">
            <p className="text-[10px] text-gray-600 text-center font-medium tracking-wide uppercase">
                Stworzony przez Kamil Kocoń
            </p>
        </div>
      </div>
    </>
  );
};