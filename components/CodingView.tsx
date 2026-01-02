import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Message, ModelConfig, Role } from '../types';
import { ICONS } from '../constants';

interface CodingViewProps {
  sessionMessages: Message[];
  config: ModelConfig;
  onUpdateConfig: (newConfig: Partial<ModelConfig>) => void;
  onSend: (text: string) => void;
  isLoading: boolean;
  onRevert: (messageId: string) => void;
}

const compileCode = (messages: Message[]) => {
    let html = '';
    let css = '';
    let js = '';

    const codeBlockRegex = /```(\w*)\s*([\s\S]*?)```/g;

    messages.forEach(msg => {
        if (msg.role === Role.MODEL) {
            const text = msg.text;
            let match;
            codeBlockRegex.lastIndex = 0;

            while ((match = codeBlockRegex.exec(text)) !== null) {
                const lang = match[1].toLowerCase().trim();
                const content = match[2];

                if (lang === 'html' || lang === 'xml') {
                    if (content.includes('<!DOCTYPE') || content.includes('<html')) {
                        html = content;
                    } else {
                        html += content;
                    }
                } else if (lang === 'css') {
                    css += '\n' + content;
                } else if (lang === 'js' || lang === 'javascript' || lang === 'ts' || lang === 'typescript') {
                    js += '\n' + content;
                } else if (lang === '') {
                    if (content.trim().startsWith('<')) {
                        html += content;
                    }
                }
            }
        }
    });

    if (!html && !css && !js) {
        return `<!-- Brak wygenerowanego kodu -->
<html>
  <body style="background-color: #131314; color: #888; font-family: sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0;">
    <div style="text-align: center;">
       <h2 style="color: #eee; margin-bottom: 10px; font-weight: 500;">Oczekiwanie na kod...</h2>
       <p style="font-size: 14px;">Wpisz polecenie, aby wygenerować aplikację.</p>
    </div>
  </body>
</html>`;
    }

    // Wrap in standard structure if missing
    const hasDocStructure = html.includes('<!DOCTYPE') || html.includes('<html');
    const hasBody = html.includes('<body');

    let fullHtml = html;

    if (!hasDocStructure) {
        if (!hasBody) {
             fullHtml = `<body>${html}</body>`;
        }
        fullHtml = `
<!DOCTYPE html>
<html>
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <style>
            body { background-color: white; color: black; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; margin: 0; padding: 0; }
        </style>
    </head>
    ${fullHtml}
</html>`;
    }

    if (css) {
        if (fullHtml.includes('</head>')) {
            fullHtml = fullHtml.replace('</head>', `<style>${css}</style></head>`);
        } else {
            fullHtml = fullHtml.replace('<body>', `<body><style>${css}</style>`);
        }
    }

    if (js) {
        if (fullHtml.includes('</body>')) {
            fullHtml = fullHtml.replace('</body>', `<script>(function(){ try { ${js} } catch(e){ console.error(e); } })();</script></body>`);
        } else {
             fullHtml += `<script>(function(){ try { ${js} } catch(e){ console.error(e); } })();</script>`;
        }
    }

    return fullHtml;
};

interface CodeVersion {
    id: string; // The ID of the model message
    prompt: string; // The user prompt that triggered this
    timestamp: number;
    previewCode: string;
}

export const CodingView: React.FC<CodingViewProps> = ({ 
  sessionMessages, 
  config, 
  onUpdateConfig, 
  onSend,
  isLoading,
  onRevert
}) => {
  const [input, setInput] = useState('');
  const [isSystemExpanded, setIsSystemExpanded] = useState(false);
  const [viewMode, setViewMode] = useState<'code' | 'preview' | 'source'>('code');
  const [historyOpen, setHistoryOpen] = useState(false);
  const [activeVersionId, setActiveVersionId] = useState<string | null>(null);

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (viewMode === 'code') {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [sessionMessages, isLoading, viewMode]);

  const handleRun = () => {
    if (!input.trim() && !isLoading) return;
    onSend(input);
    setInput('');
    setViewMode('code');
    setActiveVersionId(null); // Reset to latest on new run
  };

  // Calculate History Versions
  const versions: CodeVersion[] = useMemo(() => {
      const vs: CodeVersion[] = [];
      sessionMessages.forEach((msg, idx) => {
          if (msg.role === Role.MODEL && !msg.isError && msg.text.includes('```')) {
              // Find preceding user prompt
              const prevMsg = sessionMessages[idx - 1];
              const prompt = prevMsg && prevMsg.role === Role.USER ? prevMsg.text : "Initial Code";
              
              // Compile code up to this point
              // Optimization: We could memoize this further, but for session length < 100 it's fine.
              const subMessages = sessionMessages.slice(0, idx + 1);
              const code = compileCode(subMessages);
              
              vs.push({
                  id: msg.id,
                  prompt: prompt.length > 40 ? prompt.substring(0, 40) + '...' : prompt,
                  timestamp: msg.timestamp,
                  previewCode: code
              });
          }
      });
      return vs.reverse(); // Newest first
  }, [sessionMessages]);

  const activeSrc = useMemo(() => {
      if (activeVersionId) {
          const v = versions.find(v => v.id === activeVersionId);
          return v ? v.previewCode : compileCode(sessionMessages);
      }
      return compileCode(sessionMessages);
  }, [sessionMessages, activeVersionId, versions]);

  const renderCodeBlock = (text: string) => {
    const parts = text.split(/(```[\s\S]*?```)/g);
    return parts.map((part, index) => {
      if (part.startsWith('```')) {
        const content = part.replace(/```[a-z]*\n?/, '').replace(/```$/, '');
        const lang = part.match(/```([a-z]*)/)?.[1] || 'text';
        return (
          <div key={index} className="my-4 rounded-md border border-white/10 overflow-hidden bg-[#0d0d0d] font-mono text-sm shadow-lg">
            <div className="flex justify-between items-center px-4 py-2 bg-[#1e1e1e] border-b border-white/5">
                <span className="text-xs text-gray-400 font-medium uppercase">{lang}</span>
                <button 
                  onClick={() => navigator.clipboard.writeText(content)}
                  className="text-xs text-blue-400 hover:text-blue-300 font-medium"
                >
                  Copy
                </button>
            </div>
            <div className="p-4 overflow-x-auto text-gray-300 leading-relaxed">
               <pre>{content}</pre>
            </div>
          </div>
        );
      }
      return (
        <div key={index} className="prose prose-invert max-w-none text-gray-300 leading-7">
           {part.split('\n').map((line, i) => (
             <p key={i} className="min-h-[1em] mb-2">{line}</p>
           ))}
        </div>
      );
    });
  };

  const handleRevertClick = (id: string) => {
      onRevert(id);
      setActiveVersionId(null);
      setHistoryOpen(false);
      setViewMode('code');
  };

  return (
    <div className="flex flex-col h-full bg-[#131314] text-gray-200 font-sans relative">
      
      {/* Top Bar: Parameters & Toggle */}
      <div className="h-16 border-b border-white/10 flex items-center justify-between px-4 bg-[#1E1F20] shrink-0 z-30 relative">
        
        {/* Toggle Switch */}
        <div className="flex bg-black/40 p-1 rounded-lg border border-white/5">
            <button 
                onClick={() => setViewMode('code')}
                className={`px-3 sm:px-4 py-1.5 rounded-md text-xs sm:text-sm font-medium transition-all ${
                    viewMode === 'code' 
                    ? 'bg-[#424242] text-white shadow-sm' 
                    : 'text-gray-400 hover:text-gray-200'
                }`}
            >
                Prompt
            </button>
            <button 
                onClick={() => setViewMode('preview')}
                className={`px-3 sm:px-4 py-1.5 rounded-md text-xs sm:text-sm font-medium transition-all ${
                    viewMode === 'preview' 
                    ? 'bg-[#424242] text-white shadow-sm' 
                    : 'text-gray-400 hover:text-gray-200'
                }`}
            >
                Preview
            </button>
            <button 
                onClick={() => setViewMode('source')}
                className={`px-3 sm:px-4 py-1.5 rounded-md text-xs sm:text-sm font-medium transition-all ${
                    viewMode === 'source' 
                    ? 'bg-[#424242] text-white shadow-sm' 
                    : 'text-gray-400 hover:text-gray-200'
                }`}
            >
                Source
            </button>
        </div>

        <div className="flex items-center gap-2">
             <button 
                onClick={() => setHistoryOpen(!historyOpen)}
                className={`p-2 rounded-lg transition-colors ${historyOpen ? 'bg-blue-500 text-white' : 'text-gray-400 hover:bg-white/10'}`}
                title="History"
             >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
             </button>
             
             <div className="hidden sm:flex items-center gap-4 text-xs font-mono text-gray-500 border-l border-white/10 pl-4 ml-2">
                <div className="flex items-center gap-2">
                    <span>Temp:</span>
                    <input 
                    type="number" step="0.1" min="0" max="2"
                    value={config.temperature}
                    onChange={(e) => onUpdateConfig({ temperature: parseFloat(e.target.value) })}
                    className="w-10 bg-[#000] border border-white/10 rounded px-1 py-0.5 text-white focus:border-blue-500 outline-none text-center"
                    />
                </div>
             </div>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="flex-1 overflow-hidden relative flex">
        
        {/* CODE / PROMPT VIEW */}
        <div className={`flex-1 flex flex-col relative ${viewMode === 'code' ? 'z-10 opacity-100' : 'z-0 opacity-0 pointer-events-none absolute inset-0'}`}>
            <div className="flex-1 overflow-y-auto no-scrollbar p-4 lg:px-8 space-y-6">
                
                {/* System Instructions Block */}
                <div className="border border-white/10 rounded-lg overflow-hidden bg-[#1E1F20] shadow-sm shrink-0">
                    <button 
                    onClick={() => setIsSystemExpanded(!isSystemExpanded)}
                    className="w-full flex items-center justify-between px-4 py-3 bg-[#28292A] hover:bg-[#303132] transition-colors"
                    >
                        <span className="text-sm font-bold text-gray-300 uppercase tracking-wider">System Instructions</span>
                        <span className={`transform transition-transform ${isSystemExpanded ? 'rotate-180' : ''} text-gray-500`}>
                            {ICONS.chevronDown}
                        </span>
                    </button>
                    
                    {isSystemExpanded && (
                        <div className="p-4">
                            <textarea 
                                value={config.systemInstruction}
                                onChange={(e) => onUpdateConfig({ systemInstruction: e.target.value })}
                                className="w-full bg-[#0d0d0d] text-sm font-mono text-green-400 p-3 rounded border border-white/5 focus:border-blue-500/50 outline-none resize-none h-32 leading-relaxed"
                                placeholder="Enter system instructions..."
                            />
                        </div>
                    )}
                </div>

                {/* History Stream */}
                <div className="space-y-8 pb-4">
                    {sessionMessages.map((msg) => (
                        <div key={msg.id} className="animate-fade-in group">
                            <div className="flex items-center gap-2 mb-2">
                                <span className={`text-xs font-bold uppercase tracking-wider ${msg.role === Role.USER ? 'text-blue-400' : 'text-purple-400'}`}>
                                    {msg.role === Role.USER ? 'User Prompt' : 'Model Output'}
                                </span>
                                <div className="h-[1px] flex-1 bg-white/5"></div>
                            </div>
                            
                            <div className={`pl-0 ${msg.role === Role.USER ? 'font-medium text-white' : ''}`}>
                                {msg.thinking && (
                                    <div className="mb-4 p-3 bg-[#1A1A1C] border-l-2 border-purple-500/30 text-xs font-mono text-gray-500 italic">
                                        {msg.thinking}
                                    </div>
                                )}
                                {renderCodeBlock(msg.text)}
                                {msg.isError && <div className="text-red-400 mt-2 text-sm">Error generating response.</div>}
                            </div>
                        </div>
                    ))}
                    {isLoading && (
                        <div className="flex items-center gap-2 text-purple-400 animate-pulse">
                            <span className="text-lg">●</span> Generating code...
                        </div>
                    )}
                    <div ref={bottomRef} />
                </div>
            </div>

            {/* Input Area */}
            <div className="bg-[#1E1F20] border-t border-white/10 p-4 shrink-0 z-20">
                <div className="max-w-4xl mx-auto flex flex-col gap-2">
                    <div className="relative">
                        <textarea
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                                    handleRun();
                                }
                            }}
                            placeholder="Wpisz instrukcje (np. 'Stwórz kalkulator')..."
                            className="w-full bg-[#0d0d0d] border border-white/10 rounded-lg p-4 pr-24 text-white font-mono text-sm focus:border-blue-500 outline-none resize-none h-24"
                        />
                        <div className="absolute bottom-3 right-3 flex items-center gap-2">
                            <span className="text-[10px] text-gray-500 font-mono hidden sm:block">Cmd+Enter</span>
                            <button 
                                onClick={handleRun}
                                disabled={isLoading || !input.trim()}
                                className={`flex items-center gap-2 bg-[#4C8BF5] hover:bg-[#427acc] text-white px-4 py-2 rounded-md font-medium text-sm transition-all shadow-lg shadow-blue-900/20 ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                            >
                                {isLoading ? (
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                ) : (
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                                )}
                                Run
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        {/* PREVIEW VIEW (IFRAME) */}
        <div className={`absolute inset-0 bg-white ${viewMode === 'preview' ? 'z-10 opacity-100' : 'z-0 opacity-0 pointer-events-none'}`}>
             {activeVersionId && (
                 <div className="absolute top-4 right-4 z-50 bg-black/80 backdrop-blur text-white px-4 py-2 rounded-full text-xs font-medium border border-white/10 flex items-center gap-2 shadow-xl animate-fade-in">
                     <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse"></span>
                     Oglądasz starszą wersję
                     <button onClick={() => { setActiveVersionId(null); }} className="ml-2 hover:text-gray-300 underline">Wróć</button>
                 </div>
             )}
             <iframe 
                srcDoc={activeSrc}
                title="Live Preview"
                className="w-full h-full border-none"
                sandbox="allow-scripts allow-forms allow-popups allow-modals allow-same-origin"
             />
        </div>

        {/* SOURCE VIEW */}
        <div className={`absolute inset-0 bg-[#0d0d0d] overflow-auto ${viewMode === 'source' ? 'z-10 opacity-100' : 'z-0 opacity-0 pointer-events-none'}`}>
             <div className="p-4">
                 <div className="flex justify-between items-center mb-4">
                     <span className="text-sm font-mono text-gray-400 uppercase">Compiled Source</span>
                     <button 
                        onClick={() => navigator.clipboard.writeText(activeSrc)}
                        className="text-xs text-blue-400 hover:text-blue-300"
                     >
                        Copy All
                     </button>
                 </div>
                 <pre className="text-xs sm:text-sm font-mono text-green-400 whitespace-pre-wrap break-all">{activeSrc}</pre>
             </div>
        </div>
        
        {/* HISTORY SIDEBAR */}
        {historyOpen && (
            <div className="absolute top-0 right-0 bottom-0 w-72 bg-[#18181a] border-l border-white/10 z-40 flex flex-col shadow-2xl animate-slide-up sm:animate-none">
                <div className="p-4 border-b border-white/10 flex justify-between items-center">
                    <h3 className="font-semibold text-sm text-gray-200">Historia Wersji</h3>
                    <button onClick={() => setHistoryOpen(false)} className="text-gray-400 hover:text-white">
                        {ICONS.x}
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto p-2 space-y-2">
                    {versions.map((v, i) => (
                        <div 
                            key={v.id} 
                            className={`p-3 rounded-lg border cursor-pointer transition-all ${activeVersionId === v.id ? 'bg-blue-900/20 border-blue-500' : 'bg-[#252527] border-white/5 hover:border-white/20'}`}
                            onClick={() => { setActiveVersionId(v.id); setViewMode('preview'); }}
                        >
                            <div className="flex justify-between items-start mb-1">
                                <span className="text-[10px] text-gray-500 font-mono">v{versions.length - i}</span>
                                <span className="text-[10px] text-gray-500">{new Date(v.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                            </div>
                            <div className="text-xs text-gray-200 font-medium line-clamp-2 mb-2">{v.prompt}</div>
                            {activeVersionId === v.id && (
                                <button 
                                    onClick={(e) => { e.stopPropagation(); handleRevertClick(v.id); }}
                                    className="w-full py-1.5 mt-1 bg-red-900/30 text-red-400 text-[10px] font-bold uppercase rounded hover:bg-red-900/50 transition-colors border border-red-900/50"
                                >
                                    Przywróć tę wersję
                                </button>
                            )}
                        </div>
                    ))}
                    {versions.length === 0 && (
                        <div className="text-center text-gray-600 text-xs py-10">Brak historii zmian</div>
                    )}
                </div>
            </div>
        )}

      </div>
    </div>
  );
};