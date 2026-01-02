import React, { useState, useRef, useEffect, useCallback } from 'react';
import { DEFAULT_CONFIG, Message, Role, Attachment, ModelConfig, ChatSession, GenerationMode, Gem, AppView, AgentLog } from './types';
import { ICONS, AVAILABLE_MODELS, PRESET_GEMS } from './constants';
import { SettingsSheet } from './components/SettingsSheet';
import { MessageBubble } from './components/MessageBubble';
import { CodingView } from './components/CodingView'; 
import { Sidebar } from './components/Sidebar';
import { LiveSession } from './components/LiveSession';
import { ImageGallery } from './components/ImageGallery';
import { AgentCreator } from './components/AgentCreator';
import { streamChatResponse, generateImage, runAutonomousAgent } from './services/geminiService';

const STORAGE_KEY = 'chatgpt_clone_sessions';
const GEMS_STORAGE_KEY = 'chatgpt_clone_custom_gems';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>('chat');
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [customGems, setCustomGems] = useState<Gem[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  
  const currentSession = sessions.find(s => s.id === currentSessionId);
  const messages = currentSession?.messages || [];
  
  // Logic to determine active Gem
  const allGems = [...PRESET_GEMS, ...customGems];
  const activeGem = currentSession?.gemId ? allGems.find(g => g.id === currentSession.gemId) : null;

  const [globalConfig, setGlobalConfig] = useState<ModelConfig>(DEFAULT_CONFIG);
  
  // Dynamic Header Info
  const displayModelName = activeGem 
    ? activeGem.name 
    : (AVAILABLE_MODELS.find(m => m.id === globalConfig.modelName)?.name || 'Gemini Pro');

  const [inputText, setInputText] = useState('');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLiveOpen, setIsLiveOpen] = useState(false);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  // Persistence
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const savedGems = localStorage.getItem(GEMS_STORAGE_KEY);
      if (saved) {
        setSessions(JSON.parse(saved));
        const parsed = JSON.parse(saved);
        if (parsed.length > 0 && !currentSessionId) setCurrentSessionId(parsed[0].id);
      }
      if (savedGems) setCustomGems(JSON.parse(savedGems));
    } catch (e) { console.error(e); }
  }, []);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions)); } catch (e) {}
  }, [sessions]);

  useEffect(() => {
    try { localStorage.setItem(GEMS_STORAGE_KEY, JSON.stringify(customGems)); } catch (e) {}
  }, [customGems]);

  // Restore instructions, TOOLS and TEMPERATURE when switching sessions
  useEffect(() => {
    if (currentSession) {
      if (currentSession.gemId) {
        const gem = allGems.find(g => g.id === currentSession.gemId);
        if (gem) {
          setGlobalConfig(prev => ({ 
            ...prev, 
            systemInstruction: gem.instruction,
            modelName: gem.mode === GenerationMode.CODING ? 'gemini-3-pro-preview' : 'gemini-3-pro-preview',
            tools: gem.allowedTools || [],
            useGoogleSearch: gem.allowedTools?.includes('search') || false,
            thinkingBudget: gem.mode === GenerationMode.THINKING ? 4096 : undefined,
            temperature: gem.temperature ?? 0.7 
          }));
        }
      } else {
        if (!activeGem) {
            setGlobalConfig(prev => ({ ...prev, tools: [], temperature: DEFAULT_CONFIG.temperature }));
        }
      }
    }
  }, [currentSessionId]);

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  useEffect(() => scrollToBottom(), [messages, isLoading]);

  const createNewSession = (mode: GenerationMode = GenerationMode.CHAT, gem?: Gem) => {
    const newSession: ChatSession = {
      id: Date.now().toString(),
      title: gem ? gem.name : 'Nowy Czat',
      messages: [],
      updatedAt: Date.now(),
      mode: gem ? gem.mode : mode,
      gemId: gem?.id
    };
    
    // Configure model based on Gem or Mode right away
    if (gem) {
      setGlobalConfig(prev => ({ 
         ...prev, 
         systemInstruction: gem.instruction,
         modelName: 'gemini-3-pro-preview',
         tools: gem.allowedTools || [],
         useGoogleSearch: gem.allowedTools?.includes('search') || false,
         temperature: gem.temperature ?? 0.7
      }));
    } else {
        setGlobalConfig(DEFAULT_CONFIG);
    }

    setSessions(prev => [newSession, ...prev]);
    setCurrentSessionId(newSession.id);
    setCurrentView('chat');
  };

  const deleteSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newSessions = sessions.filter(s => s.id !== id);
    setSessions(newSessions);
    if (currentSessionId === id) {
      setCurrentSessionId(newSessions.length > 0 ? newSessions[0].id : null);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files);
      files.forEach(file => {
        const reader = new FileReader();
        reader.onload = (event) => {
          const base64String = (event.target?.result as string).split(',')[1];
          setAttachments(prev => [...prev, { mimeType: file.type, data: base64String }]);
        };
        reader.readAsDataURL(file);
      });
    }
    // Clear input to allow re-selecting same file
    e.target.value = '';
    setShowAttachMenu(false);
  };

  const triggerInput = (ref: React.RefObject<HTMLInputElement>) => {
    if (ref.current) {
        ref.current.click();
        setShowAttachMenu(false);
    }
  };

  const setModeQuickAction = (action: 'image' | 'research' | 'study' | 'code') => {
      const tempId = Date.now().toString();
      let mode = GenerationMode.CHAT;
      let newConfig = { ...DEFAULT_CONFIG };

      if (action === 'image') {
          mode = GenerationMode.IMAGE;
          setInputText("Stwórz obraz: ");
      } else if (action === 'research') {
          mode = GenerationMode.RESEARCH;
          newConfig.useGoogleSearch = true;
          newConfig.modelName = 'gemini-3-pro-preview';
          newConfig.systemInstruction = "Jesteś asystentem badawczym. Używaj Google Search do znajdowania najnowszych, weryfikowalnych informacji.";
          setInputText("Zrób research na temat: ");
      } else if (action === 'study') {
          mode = GenerationMode.THINKING;
          newConfig.modelName = 'gemini-3-pro-preview';
          newConfig.thinkingBudget = 8192; 
          newConfig.temperature = 0.7;
          newConfig.systemInstruction = "Jesteś profesorem akademickim. Twoim celem jest nauczenie użytkownika, a nie tylko podanie odpowiedzi. Używaj metody sokratejskiej.";
      } else if (action === 'code') {
          // Dedicated Coding Mode
          mode = GenerationMode.CODING;
          newConfig.modelName = 'gemini-3-pro-preview';
          newConfig.temperature = 0.2; 
          newConfig.thinkingBudget = 4096; 
          newConfig.useGoogleSearch = false; 
          newConfig.tools = ['code']; 
          // System instruction will be managed by CodingView input usually, but we set a default
          newConfig.systemInstruction = "Jesteś Senior Software Engineerem. Pisz kod najwyższej jakości (Clean Code, DRY, SOLID).";
      }

      setGlobalConfig(newConfig);

      const newSession: ChatSession = {
        id: tempId,
        title: action === 'study' ? 'Sesja Naukowa' : action === 'code' ? 'Projekt Programistyczny' : 'Nowy Czat',
        messages: [],
        updatedAt: Date.now(),
        mode: mode
      };
      
      setSessions(prev => [newSession, ...prev]);
      setCurrentSessionId(tempId);
  };

  const handleSessionRevert = (messageId: string) => {
    if (!currentSessionId) return;
    setSessions(prev => prev.map(s => {
        if (s.id === currentSessionId) {
            const index = s.messages.findIndex(m => m.id === messageId);
            if (index !== -1) {
                return { ...s, messages: s.messages.slice(0, index + 1) };
            }
        }
        return s;
    }));
  };

  // Generalized Send Handler
  const handleGeneralSend = async (text: string) => {
    if ((!text.trim() && attachments.length === 0) || isLoading) return;

    let activeSessionId = currentSessionId;
    if (!activeSessionId) {
         const tempId = Date.now().toString();
         const newSession: ChatSession = {
            id: tempId, title: 'Nowy Czat', messages: [], updatedAt: Date.now(), mode: GenerationMode.CHAT
         };
         setSessions(prev => [newSession, ...prev]);
         setCurrentSessionId(tempId);
         activeSessionId = tempId;
         if (!globalConfig.modelName) setGlobalConfig(DEFAULT_CONFIG);
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: Role.USER,
      text: text,
      attachments: [...attachments],
      timestamp: Date.now(),
    };

    setSessions(prev => prev.map(s => {
        if (s.id === activeSessionId && s.messages.length === 0 && (s.title === 'Nowy Czat' || s.title === 'Projekt Programistyczny')) {
             if (activeGem || s.mode === GenerationMode.CODING) return s;
             return { ...s, title: text.slice(0, 30) };
        }
        return s;
    }));

    setSessions(prev => prev.map(s => s.id === activeSessionId ? { ...s, messages: [...s.messages, userMessage], updatedAt: Date.now() } : s));
    setInputText('');
    setAttachments([]);
    setIsLoading(true);

    const modelMessageId = (Date.now() + 1).toString();
    const isAutonomous = activeGem?.isAutonomous;

    // Create a placeholder message for the model
    setSessions(prev => prev.map(s => s.id === activeSessionId ? { 
        ...s, 
        messages: [...s.messages, {
            id: modelMessageId, 
            role: Role.MODEL, 
            text: '', 
            thinking: isAutonomous ? "Przyjąłem zadanie. Rozpoczynam pracę..." : undefined, 
            timestamp: Date.now(),
            agentLogs: isAutonomous ? [] : undefined 
        }] 
    } : s));

    try {
      const lowerText = text.toLowerCase();
      const isImageRequest = globalConfig.modelName.includes('image') || lowerText.startsWith('stwórz obraz') || lowerText.startsWith('generuj obraz');

      if (isAutonomous) {
          // --- AUTONOMOUS AGENT LOGIC ---
          const finalResponse = await runAutonomousAgent(
            messages.concat(userMessage),
            text,
            globalConfig,
            (log: AgentLog) => {
                setSessions(prev => prev.map(s => s.id === activeSessionId ? {
                    ...s,
                    messages: s.messages.map(m => m.id === modelMessageId ? {
                        ...m,
                        agentLogs: [...(m.agentLogs || []), log]
                    } : m)
                } : s));
            },
            activeGem?.gmailAccessToken // Pass the Gmail Token if available
          );
          // Set final text
          setSessions(prev => prev.map(s => s.id === activeSessionId ? {
              ...s,
              messages: s.messages.map(m => m.id === modelMessageId ? {
                  ...m,
                  text: finalResponse,
                  thinking: undefined 
              } : m)
          } : s));

      } else if (isImageRequest) {
          const b64Image = await generateImage(text, globalConfig);
          setSessions(prev => prev.map(s => s.id === activeSessionId ? { ...s, messages: s.messages.map(m => m.id === modelMessageId ? { ...m, text: "Oto Twój obraz:", generatedImage: b64Image, thinking: undefined } : m) } : s));
      } else {
          // --- STANDARD CHAT LOGIC ---
          const currentSess = sessions.find(s => s.id === activeSessionId);
          const history = currentSess ? [...currentSess.messages, userMessage] : [userMessage];
          
          const isThinking = globalConfig.modelName.includes('gemini-3-pro') && !!globalConfig.thinkingBudget;

          await streamChatResponse(
            history,
            text,
            attachments || [],
            globalConfig,
            (streamedText) => {
              setSessions(prev => prev.map(s => s.id === activeSessionId ? { 
                  ...s, messages: s.messages.map(m => m.id === modelMessageId ? { 
                      ...m, text: streamedText, thinking: isThinking ? (streamedText.length > 50 ? "Zakończono analizę." : "Myślę...") : undefined 
                  } : m) 
              } : s));
            }
          );
      }
    } catch (error: any) {
      setSessions(prev => prev.map(s => s.id === activeSessionId ? { 
          ...s, messages: s.messages.map(m => m.id === modelMessageId ? { ...m, text: `Błąd: ${error.message}`, isError: true } : m) 
      } : s));
    } finally {
      setIsLoading(false);
    }
  };

  // --- VIEWS RENDERER ---

  if (currentView === 'gallery') {
      return <ImageGallery sessions={sessions} onClose={() => setCurrentView('chat')} />;
  }

  if (currentView === 'agent-creator') {
      return <AgentCreator onSave={(gem) => setCustomGems(prev => [...prev, gem])} onClose={() => setCurrentView('chat')} />;
  }

  // --- CODING MODE VIEW ---
  if (currentSession?.mode === GenerationMode.CODING) {
      return (
          <div className="h-full bg-[#131314]">
               <div className="absolute top-4 right-4 z-50">
                    <button onClick={() => setIsSidebarOpen(true)} className="p-2 bg-[#1E1F20] rounded-lg text-gray-400 hover:text-white">
                        {ICONS.menu}
                    </button>
               </div>
               
               <CodingView 
                 sessionMessages={messages} 
                 config={globalConfig} 
                 onUpdateConfig={(newConf) => setGlobalConfig(prev => ({...prev, ...newConf}))}
                 onSend={handleGeneralSend}
                 isLoading={isLoading}
                 onRevert={handleSessionRevert}
               />
               
               <Sidebar 
                isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} 
                sessions={sessions} currentSessionId={currentSessionId} 
                onSelectSession={(id) => { setCurrentSessionId(id); setCurrentView('chat'); }} 
                onNewChat={() => createNewSession()} onDeleteSession={deleteSession} 
                onSelectGem={(gem) => createNewSession(GenerationMode.CHAT, gem)}
                customGems={customGems}
                onChangeView={setCurrentView}
              />
          </div>
      );
  }

  // --- STANDARD CHAT VIEW ---
  return (
    <div className="flex flex-col h-[100dvh] bg-black text-white font-sans overflow-hidden">
      
      <input type="file" ref={fileInputRef} onChange={handleFileSelect} multiple style={{ display: 'none' }} />
      <input type="file" ref={galleryInputRef} onChange={handleFileSelect} accept="image/*" multiple style={{ display: 'none' }} />
      <input type="file" ref={cameraInputRef} onChange={handleFileSelect} accept="image/*" capture="environment" style={{ display: 'none' }} />

      {/* Header */}
      <header className="pt-12 pb-2 px-4 bg-black/80 backdrop-blur-md sticky top-0 z-20 flex justify-between items-center">
        <button onClick={() => setIsSidebarOpen(true)} className="p-2 -ml-2 text-gray-400 hover:text-white transition-colors">{ICONS.menu}</button>
        <button 
          onClick={() => !activeGem && setIsSettingsOpen(true)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${!activeGem ? 'hover:bg-[#202123]' : ''}`}
        >
          {activeGem ? (
             <div className="flex items-center gap-2 animate-fade-in">
                 <span className="text-xl">{activeGem.icon}</span>
                 <span className="font-semibold text-[17px] text-gray-200">{activeGem.name}</span>
                 {activeGem.isAutonomous && <span className="bg-blue-500/20 text-blue-400 text-[10px] px-1.5 py-0.5 rounded border border-blue-500/40">AUTO</span>}
             </div>
          ) : (
             <>
               <span className="font-semibold text-[17px] text-gray-200">{displayModelName}</span>
               <span className="text-gray-500 transform scale-75">{ICONS.chevronDown}</span>
             </>
          )}
        </button>
        <button onClick={() => createNewSession()} className="p-2 -mr-2 text-gray-400 hover:text-white">{ICONS.newChat}</button>
      </header>

      {/* Main Chat */}
      <main className="flex-1 overflow-y-auto no-scrollbar w-full">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center px-6 pb-20 animate-fade-in">
             {/* Dynamic Empty State */}
             {activeGem ? (
                 <div className="flex flex-col items-center text-center space-y-4 max-w-xs animate-slide-up">
                    <div className="w-24 h-24 bg-[#1C1C1E] border border-white/10 rounded-full flex items-center justify-center text-6xl shadow-2xl shadow-blue-900/10 mb-2 relative">
                        {activeGem.icon}
                        {activeGem.isAutonomous && <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full border-4 border-black"></div>}
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-white">{activeGem.name}</h2>
                        {activeGem.isAutonomous && <p className="text-xs text-blue-400 font-medium tracking-widest uppercase mt-1">Agent Autonomiczny</p>}
                    </div>
                    <p className="text-sm text-gray-400 leading-relaxed">{activeGem.description}</p>
                 </div>
             ) : (
                /* Standard Empty State */
                <>
                   <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-black mb-6 opacity-90">
                       {ICONS.gptLogo}
                   </div>
                   {/* Quick Actions */}
                   {attachments.length === 0 && (
                      <div className="grid grid-cols-2 gap-3 w-full max-w-sm">
                         <button onClick={() => setModeQuickAction('image')} className="p-4 bg-[#1C1C1E] rounded-xl border border-white/5 hover:bg-[#2C2C2E] flex flex-col items-center gap-2 transition-transform active:scale-95">
                            <span className="text-blue-400">{ICONS.sparkles}</span> <span className="text-sm font-medium">Twórz Obrazy</span>
                         </button>
                         <button onClick={() => setModeQuickAction('research')} className="p-4 bg-[#1C1C1E] rounded-xl border border-white/5 hover:bg-[#2C2C2E] flex flex-col items-center gap-2 transition-transform active:scale-95">
                            <span className="text-green-400">{ICONS.search}</span> <span className="text-sm font-medium">Deep Research</span>
                         </button>
                         <button onClick={() => setModeQuickAction('study')} className="p-4 bg-[#1C1C1E] rounded-xl border border-white/5 hover:bg-[#2C2C2E] flex flex-col items-center gap-2 transition-transform active:scale-95">
                            <span className="text-purple-400">{ICONS.brain}</span> <span className="text-sm font-medium">Nauka</span>
                         </button>
                         <button onClick={() => setModeQuickAction('code')} className="p-4 bg-[#1C1C1E] rounded-xl border border-white/5 hover:bg-[#2C2C2E] flex flex-col items-center gap-2 transition-transform active:scale-95">
                            <span className="text-orange-400">{ICONS.code}</span> <span className="text-sm font-medium">Programowanie</span>
                         </button>
                      </div>
                   )}
                </>
             )}
          </div>
        ) : (
          <div className="max-w-3xl mx-auto pt-4 pb-2">
            {messages.map((msg, index) => {
                // SPECIAL RENDER FOR AUTONOMOUS LOGS (TIMELINE)
                if (msg.role === Role.MODEL && msg.agentLogs && msg.agentLogs.length > 0) {
                    return (
                        <div key={msg.id} className="mb-8 px-4 animate-fade-in">
                            <div className="flex gap-4">
                                <div className="mt-1 flex-shrink-0">
                                     <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-sm shadow-lg shadow-blue-500/20 z-10 relative">{activeGem?.icon || '🤖'}</div>
                                     {/* Vertical line connector */}
                                     <div className="w-0.5 bg-white/10 absolute left-[30px] top-10 bottom-4 -z-0"></div>
                                </div>
                                <div className="flex-1 space-y-4">
                                    
                                    {/* LOGS AS TIMELINE */}
                                    <div className="space-y-4 pt-1">
                                        {msg.agentLogs.map((log, i) => (
                                            <div key={log.id} className="relative pl-6 animate-slide-up">
                                                {/* Timeline Dot */}
                                                <div className={`absolute left-[-25px] top-1.5 w-3 h-3 rounded-full border-2 border-[#1C1C1E] z-10 ${
                                                    log.type === 'action' ? 'bg-blue-500' :
                                                    log.type === 'error' ? 'bg-red-500' :
                                                    log.type === 'output' ? 'bg-green-500' :
                                                    'bg-gray-600'
                                                }`}></div>
                                                
                                                {/* Content */}
                                                <div className={`text-sm ${
                                                    log.type === 'thought' ? 'text-gray-500 italic' : 'text-gray-200'
                                                }`}>
                                                    {log.content}
                                                </div>

                                                {/* SPECIAL EMAIL CARD RENDER */}
                                                {log.metadata && log.metadata.tool === 'email' && (
                                                    <div className="mt-3 bg-[#1C1C1E] border border-white/10 rounded-xl overflow-hidden shadow-lg max-w-sm">
                                                        <div className="bg-[#2C2C2E] px-4 py-2 border-b border-white/5 flex items-center justify-between">
                                                            <div className="flex items-center gap-2">
                                                                <div className="w-6 h-6 bg-red-500/10 rounded flex items-center justify-center">
                                                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#EA4335" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                                                                </div>
                                                                <span className="text-xs font-bold text-gray-300">Gmail</span>
                                                            </div>
                                                            <span className="text-[10px] text-green-400 font-medium px-2 py-0.5 bg-green-500/10 rounded">WYSŁANO</span>
                                                        </div>
                                                        <div className="p-4 space-y-2">
                                                            <div className="text-xs text-gray-500">Do: <span className="text-gray-300">{log.metadata.recipient}</span></div>
                                                            <div className="text-sm font-semibold text-white">{log.metadata.subject}</div>
                                                            <div className="text-xs text-gray-400 border-l-2 border-white/10 pl-2 py-1 mt-2 line-clamp-3">
                                                                {log.metadata.body}
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                        
                                        {/* Loading Indicator at end of timeline */}
                                        {isLoading && index === messages.length - 1 && (
                                            <div className="relative pl-6">
                                                <div className="absolute left-[-25px] top-1.5 w-3 h-3 rounded-full bg-gray-600 animate-pulse"></div>
                                                <span className="text-xs text-gray-500 animate-pulse">Przetwarzanie...</span>
                                            </div>
                                        )}
                                    </div>

                                    {/* FINAL RESULT */}
                                    {msg.text && (
                                        <div className="mt-4 bg-[#1C1C1E] p-4 rounded-xl border border-white/10 text-gray-200 shadow-xl relative z-10">
                                            <div className="text-[10px] font-bold text-green-500 mb-2 uppercase tracking-wider flex items-center gap-2">
                                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>
                                                Zadanie Zakończone
                                            </div>
                                            {msg.text}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                }
                return (
                    <MessageBubble 
                        key={msg.id} 
                        message={msg} 
                        isThinking={isLoading && index === messages.length - 1 && msg.role === Role.MODEL && !msg.text && !msg.generatedImage && !msg.isError} 
                    />
                );
            })}
            <div ref={messagesEndRef} className="h-4" />
          </div>
        )}
      </main>

      {/* Input Area */}
      <div 
        className="w-full bg-black pt-2 px-4 sticky bottom-0 z-30"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 1rem)' }}
      >
        
        {attachments.length > 0 && (
          <div className="flex gap-3 mb-2 px-2 max-w-3xl mx-auto">
            {attachments.map((att, i) => (
              <div key={i} className="relative group">
                  {att.mimeType.startsWith('image/') ? (
                    <img src={`data:${att.mimeType};base64,${att.data}`} className="h-14 w-14 rounded-lg border border-white/10 object-cover" alt="prev"/>
                  ) : (
                    <div className="h-14 w-14 rounded-lg border border-white/10 bg-[#2C2C2E] flex items-center justify-center text-gray-400">
                        {ICONS.file}
                    </div>
                  )}
                  <button onClick={() => setAttachments(prev => prev.filter((_, idx) => idx !== i))} className="absolute -top-2 -right-2 bg-gray-700 rounded-full p-1 shadow-md hover:bg-gray-600 transition-colors">
                      <svg width="10" height="10" viewBox="0 0 24 24" stroke="white" strokeWidth="3" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                  </button>
              </div>
            ))}
          </div>
        )}

        {/* Attachment Menu Popover */}
        {showAttachMenu && (
             <div className="absolute bottom-24 left-4 bg-[#1C1C1E]/90 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/10 overflow-hidden animate-slide-up flex flex-col w-64 z-50 transform origin-bottom-left transition-all">
                <button onClick={() => triggerInput(cameraInputRef)} className="w-full text-left p-4 hover:bg-white/10 flex items-center gap-4 transition-colors border-b border-white/5 group">
                    <div className="p-2.5 rounded-full bg-blue-500/10 text-blue-400 group-hover:bg-blue-500 group-hover:text-white transition-all">
                        {ICONS.camera}
                    </div>
                    <div>
                        <div className="text-sm font-semibold text-white">Aparat</div>
                        <div className="text-[11px] text-gray-400">Zrób nowe zdjęcie</div>
                    </div>
                </button>
                <button onClick={() => triggerInput(galleryInputRef)} className="w-full text-left p-4 hover:bg-white/10 flex items-center gap-4 transition-colors border-b border-white/5 group">
                    <div className="p-2.5 rounded-full bg-green-500/10 text-green-400 group-hover:bg-green-500 group-hover:text-white transition-all">
                        {ICONS.gallery}
                    </div>
                    <div>
                         <div className="text-sm font-semibold text-white">Zdjęcia</div>
                         <div className="text-[11px] text-gray-400">Wybierz z biblioteki</div>
                    </div>
                </button>
                <button onClick={() => triggerInput(fileInputRef)} className="w-full text-left p-4 hover:bg-white/10 flex items-center gap-4 transition-colors group">
                     <div className="p-2.5 rounded-full bg-orange-500/10 text-orange-400 group-hover:bg-orange-500 group-hover:text-white transition-all">
                        {ICONS.file}
                    </div>
                    <div>
                         <div className="text-sm font-semibold text-white">Pliki</div>
                         <div className="text-[11px] text-gray-400">Dokumenty i inne</div>
                    </div>
                </button>
            </div>
        )}

        <div className="max-w-3xl mx-auto relative flex items-end gap-2 bg-[#2F2F2F] rounded-[26px] p-2 pr-3 transition-colors focus-within:bg-[#424242]">
          
          <button onClick={() => setShowAttachMenu(!showAttachMenu)} className="p-2 h-10 w-10 flex items-center justify-center rounded-full text-gray-300 bg-[#3F3F3F] ml-0.5 shrink-0 hover:bg-[#4F4F4F]">
            {ICONS.plus}
          </button>

          <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleGeneralSend(inputText); } }}
              placeholder={activeGem?.isAutonomous ? `Zleć zadanie dla ${activeGem.name}...` : (activeGem ? `Napisz do ${activeGem.name}...` : "Message")}
              rows={1}
              className="flex-1 bg-transparent text-white placeholder-gray-400 focus:outline-none text-[16px] py-2.5 max-h-32 resize-none leading-5"
              style={{ minHeight: '40px' }}
          />

          {inputText.trim() || attachments.length > 0 ? (
             <button onClick={() => handleGeneralSend(inputText)} className="p-2 h-10 w-10 flex items-center justify-center bg-white rounded-full shrink-0 transition-transform active:scale-90">
               {ICONS.send}
             </button>
          ) : (
             <button onClick={() => setIsLiveOpen(true)} className="p-2 h-10 w-10 flex items-center justify-center text-white shrink-0">
               {ICONS.headphones}
             </button>
          )}
        </div>
      </div>

      <SettingsSheet isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} config={globalConfig} setConfig={setGlobalConfig} />
      <Sidebar 
        isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} 
        sessions={sessions} currentSessionId={currentSessionId} 
        onSelectSession={(id) => { setCurrentSessionId(id); setCurrentView('chat'); }} 
        onNewChat={() => createNewSession()} onDeleteSession={deleteSession} 
        onSelectGem={(gem) => createNewSession(GenerationMode.CHAT, gem)}
        customGems={customGems}
        onChangeView={setCurrentView}
      />
      <LiveSession isOpen={isLiveOpen} onClose={() => setIsLiveOpen(false)} />
    </div>
  );
};

export default App;