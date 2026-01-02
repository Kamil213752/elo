import React, { useState, useEffect } from 'react';
import { Gem, GenerationMode } from '../types';
import { ICONS } from '../constants';

// Declare Google Identity Services types
declare const google: any;

interface AgentCreatorProps {
  onSave: (gem: Gem) => void;
  onClose: () => void;
}

const EMPLOYEE_TYPES = [
  { id: 'researcher', label: 'Analityk / Researcher', icon: '🕵️‍♂️', desc: 'Przeszukuje internet, zbiera dane, tworzy raporty.' },
  { id: 'assistant', label: 'Personal Assistant', icon: '👩‍💼', desc: 'Zarządza pocztą, pisze maile, organizuje pracę.' },
  { id: 'coder', label: 'DevOps Engineer', icon: '👨‍💻', desc: 'Pisze skrypty, automatyzuje zadania w kodzie.' },
  { id: 'manager', label: 'Project Manager', icon: '📊', desc: 'Planuje zadania, rozdziela pracę.' }
];

export const AgentCreator: React.FC<AgentCreatorProps> = ({ onSave, onClose }) => {
  const [jobTitle, setJobTitle] = useState('');
  const [mission, setMission] = useState('');
  const [selectedType, setSelectedType] = useState('researcher');
  const [integrations, setIntegrations] = useState<string[]>([]);
  const [isConnectingGmail, setIsConnectingGmail] = useState(false);
  const [gmailToken, setGmailToken] = useState<string | null>(null);
  
  // Logic for Connection Method
  const [showMethodModal, setShowMethodModal] = useState(false);
  
  // Logic for Client ID (Production)
  const [showIdPrompt, setShowIdPrompt] = useState(false);
  const [tempIdInput, setTempIdInput] = useState('');

  // Logic for Manual Token (Dev/Bypass)
  const [showManualTokenInput, setShowManualTokenInput] = useState(false);
  const [manualToken, setManualToken] = useState('');

  // Derived state
  const activeType = EMPLOYEE_TYPES.find(t => t.id === selectedType);

  const toggleIntegration = (id: string) => {
      if (id === 'gmail') {
          if (integrations.includes('gmail')) {
              // Disconnect
              setIntegrations(prev => prev.filter(i => i !== 'gmail'));
              setGmailToken(null);
          } else {
              // Open Method Selection
              setShowMethodModal(true);
          }
      } else {
        setIntegrations(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
      }
  };

  // --- PATH A: PRODUCTION (CLIENT ID) ---
  const startProductionFlow = () => {
      setShowMethodModal(false);
      const envId = process.env.REACT_APP_GOOGLE_CLIENT_ID;
      const storedId = localStorage.getItem('gemini_studio_google_client_id');
      const targetId = envId || storedId;

      if (targetId) {
          initiateGoogleLogin(targetId);
      } else {
          setShowIdPrompt(true);
      }
  };

  const saveIdAndLogin = () => {
      if (!tempIdInput.trim()) {
          alert("Client ID jest wymagany.");
          return;
      }
      localStorage.setItem('gemini_studio_google_client_id', tempIdInput.trim());
      setShowIdPrompt(false);
      initiateGoogleLogin(tempIdInput.trim());
  };

  const initiateGoogleLogin = (clientId: string) => {
      setIsConnectingGmail(true);
      if (!(window as any).google) {
          alert("Biblioteka Google niezaładowana.");
          setIsConnectingGmail(false);
          return;
      }
      try {
        const client = google.accounts.oauth2.initTokenClient({
            client_id: clientId,
            scope: 'https://www.googleapis.com/auth/gmail.send',
            callback: (response: any) => {
                if (response.access_token) {
                    setGmailToken(response.access_token);
                    setIntegrations(prev => [...prev, 'gmail']);
                }
                setIsConnectingGmail(false);
            },
            error_callback: (err: any) => {
                console.error("Auth Error", err);
                setIsConnectingGmail(false);
                alert("Błąd autoryzacji (Error 400). Jeśli korzystasz z adresu tymczasowego (.scf.usercontent.goog), Google blokuje te domeny. Użyj opcji 'Tryb Deweloperski' i wygeneruj token ręcznie.");
            }
        });
        client.requestAccessToken();
      } catch (e) {
          console.error(e);
          setIsConnectingGmail(false);
      }
  };

  // --- PATH B: DEV / BYPASS (MANUAL TOKEN) ---
  const startManualFlow = () => {
      setShowMethodModal(false);
      setShowManualTokenInput(true);
  };

  const saveManualToken = () => {
      if (!manualToken.trim()) {
          alert("Wklej token aby kontynuować.");
          return;
      }
      setGmailToken(manualToken.trim());
      setIntegrations(prev => [...prev, 'gmail']);
      setShowManualTokenInput(false);
  };

  const handleHire = () => {
    if (!jobTitle) return;

    let basePrompt = `Jesteś ZAUTOMATYZOWANYM PRACOWNIKIEM AI na stanowisku: "${jobTitle}".\n`;
    basePrompt += `Twoja główna misja: ${mission || activeType?.desc}.\n\n`;
    basePrompt += `Jesteś profesjonalistą. Nie czekasz na instrukcje krok po kroku. Gdy otrzymasz cel, SAMODZIELNIE decydujesz jakich narzędzi użyć.\n`;
    
    const tools = ['search']; 
    if (integrations.includes('gmail')) {
        tools.push('email');
        basePrompt += "MASZ PEŁNY, AUTORYZOWANY DOSTĘP DO KONTA GMAIL UŻYTKOWNIKA. Twoim obowiązkiem jest pisać i wysyłać PRAWDZIWE maile w imieniu użytkownika. Nie pytaj o zgodę na wysłanie każdego maila - masz stałe upoważnienie wynikające z konfiguracji agenta.\n";
    }

    basePrompt += "\nTryb pracy: AUTONOMICZNY. Wykonuj pętlę działań (Myśl -> Działaj -> Wynik -> Myśl) aż zadanie zostanie zakończone.";

    const newGem: Gem = {
      id: Date.now().toString(),
      name: jobTitle,
      description: 'Pracownik Autonomiczny',
      icon: activeType?.icon || '🤖',
      instruction: basePrompt,
      mode: GenerationMode.CHAT,
      isCustom: true,
      allowedTools: tools,
      integrations: integrations,
      gmailAccessToken: gmailToken || undefined,
      isAutonomous: true,
      temperature: 0.5 
    };
    onSave(newGem);
    onClose();
  };

  return (
    <div className="flex flex-col h-full bg-[#000000] animate-fade-in font-sans relative">
       
       {/* 1. Method Selection Modal */}
       {showMethodModal && (
           <div className="absolute inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
               <div className="bg-[#1C1C1E] border border-white/10 rounded-2xl w-full max-w-sm p-6 shadow-2xl">
                   <h3 className="text-xl font-bold text-white mb-2 text-center">Wybierz metodę</h3>
                   <p className="text-sm text-gray-400 text-center mb-6">
                       Google blokuje domeny testowe (Error 400). Wybierz odpowiednią opcję.
                   </p>
                   
                   <div className="space-y-3">
                       <button 
                           onClick={startManualFlow}
                           className="w-full p-4 rounded-xl bg-blue-600 hover:bg-blue-500 transition-colors text-left flex items-center gap-4 group"
                       >
                           <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-xl">🛠️</div>
                           <div>
                               <div className="font-bold text-white">Tryb Deweloperski</div>
                               <div className="text-[11px] text-blue-100 opacity-80">Omija błąd "Error 400". Wklej token ręcznie.</div>
                           </div>
                       </button>

                       <button 
                           onClick={startProductionFlow}
                           className="w-full p-4 rounded-xl bg-[#2C2C2E] hover:bg-[#3A3A3C] transition-colors text-left flex items-center gap-4 border border-white/5"
                       >
                           <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-xl">🌐</div>
                           <div>
                               <div className="font-bold text-gray-200">Tryb Produkcyjny</div>
                               <div className="text-[11px] text-gray-500">Tylko dla własnych domen (Client ID).</div>
                           </div>
                       </button>
                   </div>
                   <button onClick={() => setShowMethodModal(false)} className="w-full mt-4 py-3 text-sm text-gray-500 hover:text-white">Anuluj</button>
               </div>
           </div>
       )}

       {/* 2. Manual Token Input Modal (The Bypass) */}
       {showManualTokenInput && (
           <div className="absolute inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
                <div className="bg-[#1C1C1E] border border-white/10 rounded-2xl w-full max-w-lg shadow-2xl flex flex-col max-h-[90vh]">
                   <div className="p-6 border-b border-white/10 bg-[#2C2C2E]">
                       <h3 className="text-xl font-bold text-white">Generator Tokenu (Bypass)</h3>
                       <p className="text-xs text-gray-400 mt-1">Użyj oficjalnego narzędzia Google Playground, aby uzyskać bezpieczny token.</p>
                   </div>
                   <div className="p-6 overflow-y-auto space-y-6">
                       <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-3 text-xs text-blue-200">
                           To rozwiązanie omija blokady Google dla domen testowych. Token jest ważny przez 1 godzinę.
                       </div>

                       <div className="space-y-4">
                           <div className="flex gap-4">
                               <div className="flex-shrink-0 w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold">1</div>
                               <div className="text-sm text-gray-300">
                                   Otwórz <a href="https://developers.google.com/oauthplayground/?scope=https://www.googleapis.com/auth/gmail.send&response_type=token" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline font-bold">Google OAuth Playground</a> (kliknij tutaj).
                               </div>
                           </div>
                           <div className="flex gap-4">
                               <div className="flex-shrink-0 w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold">2</div>
                               <div className="text-sm text-gray-300">
                                   Kliknij niebieski przycisk <strong>Authorize APIs</strong> i zaakceptuj dostęp.
                               </div>
                           </div>
                           <div className="flex gap-4">
                               <div className="flex-shrink-0 w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold">3</div>
                               <div className="text-sm text-gray-300">
                                   W sekcji "Step 2" kliknij <strong>Exchange authorization code for tokens</strong>.
                               </div>
                           </div>
                           <div className="flex gap-4">
                               <div className="flex-shrink-0 w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold">4</div>
                               <div className="text-sm text-gray-300">
                                   Skopiuj długi ciąg znaków z pola <strong>Access Token</strong> i wklej poniżej:
                               </div>
                           </div>
                       </div>

                       <textarea 
                           value={manualToken}
                           onChange={(e) => setManualToken(e.target.value)}
                           placeholder="Wklej Access Token tutaj (zaczyna się od ya29...)"
                           className="w-full bg-black border border-white/20 rounded-xl px-4 py-3 text-white focus:border-blue-500 outline-none text-xs font-mono h-24 resize-none"
                       />
                   </div>
                   <div className="p-4 border-t border-white/10 bg-[#2C2C2E] flex gap-3">
                       <button onClick={() => setShowManualTokenInput(false)} className="flex-1 py-3 rounded-xl bg-white/5 text-gray-400 text-sm font-bold">Wróć</button>
                       <button onClick={saveManualToken} className="flex-1 py-3 rounded-xl bg-blue-600 text-white text-sm font-bold shadow-lg">Zapisz Token</button>
                   </div>
                </div>
           </div>
       )}

       {/* 3. Client ID Input Modal (Legacy/Production) */}
       {showIdPrompt && (
           <div className="absolute inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
               <div className="bg-[#1C1C1E] border border-white/10 rounded-2xl w-full max-w-md p-6 shadow-2xl">
                   <h3 className="text-lg font-bold text-white mb-4">Wymagany Client ID</h3>
                   <p className="text-xs text-gray-400 mb-4">
                       Wpisz swój Google Client ID z Cloud Console (typ: Web Application).
                   </p>
                   <input 
                       type="text" 
                       value={tempIdInput}
                       onChange={(e) => setTempIdInput(e.target.value)}
                       placeholder="apps.googleusercontent.com..."
                       className="w-full bg-black border border-white/20 rounded-xl px-4 py-3 text-white focus:border-blue-500 outline-none mb-4 text-xs font-mono"
                   />
                   <div className="flex gap-3">
                       <button onClick={() => setShowIdPrompt(false)} className="flex-1 py-3 rounded-xl bg-white/5 text-gray-400 text-sm font-bold">Anuluj</button>
                       <button onClick={saveIdAndLogin} className="flex-1 py-3 rounded-xl bg-blue-600 text-white text-sm font-bold">Dalej</button>
                   </div>
               </div>
           </div>
       )}

       {/* Header */}
       <div className="pt-12 pb-6 px-6 border-b border-white/10 bg-[#121212] flex items-center justify-between sticky top-0 z-20">
         <div>
             <h2 className="text-2xl font-bold text-white tracking-tight">Kreator Agenta AI</h2>
             <p className="text-sm text-gray-400 mt-1">Zdefiniuj rolę i uprawnienia pracownika</p>
         </div>
         <button onClick={onClose} className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors">
           {ICONS.x}
         </button>
       </div>

       <div className="flex-1 overflow-y-auto p-6 space-y-10">
          
          {/* Step 1: Role Selection */}
          <section className="animate-slide-up" style={{ animationDelay: '0ms' }}>
             <div className="flex items-center gap-2 mb-4">
                <div className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center text-xs font-bold border border-blue-500/50">1</div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Wybierz Specjalizację</label>
             </div>
             <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                 {EMPLOYEE_TYPES.map(type => (
                     <button 
                        key={type.id}
                        onClick={() => { setSelectedType(type.id); setJobTitle(type.label); }}
                        className={`p-4 rounded-xl border text-left transition-all flex items-start gap-3 relative overflow-hidden group ${
                            selectedType === type.id 
                            ? 'bg-gradient-to-br from-blue-900/40 to-black border-blue-500 ring-1 ring-blue-500/50' 
                            : 'bg-[#1C1C1E] border-white/5 hover:bg-[#252527]'
                        }`}
                     >
                        <span className="text-2xl relative z-10">{type.icon}</span>
                        <div className="relative z-10">
                            <div className={`font-semibold transition-colors ${selectedType === type.id ? 'text-blue-400' : 'text-gray-200'}`}>{type.label}</div>
                            <div className="text-[11px] text-gray-400 mt-1 leading-tight">{type.desc}</div>
                        </div>
                        {selectedType === type.id && <div className="absolute top-0 right-0 p-1.5"><div className="w-2 h-2 bg-blue-500 rounded-full shadow-[0_0_10px_rgba(59,130,246,0.5)]"></div></div>}
                     </button>
                 ))}
             </div>
          </section>

          {/* Step 2: Integrations */}
          <section className="animate-slide-up" style={{ animationDelay: '100ms' }}>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-6 h-6 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center text-xs font-bold border border-purple-500/50">2</div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Podłącz Aplikacje</label>
             </div>

             <div className="space-y-3">
                 {/* Gmail Integration Card */}
                 <div className={`p-4 rounded-xl border transition-all ${integrations.includes('gmail') ? 'bg-[#1e1a1a] border-red-500/30' : 'bg-[#1C1C1E] border-white/5'}`}>
                     <div className="flex items-center justify-between">
                         <div className="flex items-center gap-4">
                             <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center shadow-sm">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M19.5 3H4.5C3.67157 3 3 3.67157 3 4.5V19.5C3 20.3284 3.67157 21 4.5 21H19.5C20.3284 21 21 20.3284 21 19.5V4.5C21 3.67157 20.3284 3 19.5 3Z" stroke="#EA4335" strokeWidth="2"/><path d="M3 4.5L12 13.5L21 4.5" stroke="#EA4335" strokeWidth="2"/></svg>
                             </div>
                             <div>
                                 <div className="text-sm font-bold text-white">Gmail</div>
                                 <div className="text-xs text-gray-400">
                                     {integrations.includes('gmail') 
                                        ? (gmailToken && gmailToken.startsWith('ya29') ? 'Tryb Deweloperski (Token)' : 'Połączono (Client ID)') 
                                        : 'Wymaga autoryzacji'}
                                 </div>
                             </div>
                         </div>
                         
                         <button 
                            onClick={() => toggleIntegration('gmail')}
                            className={`px-4 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-2 shadow-lg ${
                                integrations.includes('gmail') 
                                ? 'bg-green-500/10 text-green-400 border border-green-500/20 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/20' 
                                : 'bg-white text-black hover:bg-gray-200'
                            }`}
                         >
                            {isConnectingGmail ? (
                                <>
                                    <div className="w-3 h-3 border-2 border-black/30 border-t-black rounded-full animate-spin"></div>
                                    Logowanie...
                                </>
                            ) : integrations.includes('gmail') ? (
                                <>
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                                    Aktywne
                                </>
                            ) : (
                                'Połącz konto Google'
                            )}
                         </button>
                     </div>
                 </div>

                 {/* Google Search (Default) */}
                 <div className="p-4 rounded-xl border border-blue-500/30 bg-[#1a1c24] opacity-80">
                     <div className="flex items-center gap-4">
                         <div className="w-10 h-10 rounded-lg bg-[#303134] flex items-center justify-center text-white">
                            {ICONS.search}
                         </div>
                         <div>
                             <div className="text-sm font-bold text-white">Google Search</div>
                             <div className="text-xs text-gray-400">Wyszukiwanie w czasie rzeczywistym</div>
                         </div>
                         <div className="ml-auto text-[10px] text-blue-400 font-medium px-2 py-1 bg-blue-500/10 rounded">WŁĄCZONE</div>
                     </div>
                 </div>
             </div>
          </section>

          {/* Step 3: Job Details */}
          <section className="space-y-4 animate-slide-up" style={{ animationDelay: '200ms' }}>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 rounded-full bg-gray-500/20 text-gray-400 flex items-center justify-center text-xs font-bold border border-gray-500/50">3</div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Definicja Roli</label>
             </div>
              
              <div className="grid gap-4">
                  <div>
                      <div className="text-xs text-gray-500 mb-1.5 ml-1">Nazwa Stanowiska</div>
                      <input 
                        type="text" 
                        value={jobTitle}
                        onChange={(e) => setJobTitle(e.target.value)}
                        className="w-full bg-[#1C1C1E] border border-white/10 rounded-xl p-3 text-white focus:border-blue-500 focus:bg-[#252527] outline-none font-medium transition-all"
                        placeholder="np. Senior Research Analyst"
                      />
                  </div>

                  <div>
                      <div className="text-xs text-gray-500 mb-1.5 ml-1">Główna Misja (System Prompt)</div>
                      <textarea 
                        value={mission}
                        onChange={(e) => setMission(e.target.value)}
                        className="w-full bg-[#1C1C1E] border border-white/10 rounded-xl p-3 text-white focus:border-blue-500 focus:bg-[#252527] outline-none resize-none h-28 text-sm leading-relaxed transition-all"
                        placeholder="Opisz cel. Np: 'Jesteś odpowiedzialny za monitorowanie mojej skrzynki mailowej i odpisywanie na zapytania ofertowe w profesjonalnym tonie.'"
                      />
                  </div>
              </div>
          </section>

       </div>

       {/* Footer */}
       <div className="p-6 border-t border-white/10 bg-[#121212] sticky bottom-0 z-20">
         <button 
           onClick={handleHire}
           disabled={!jobTitle}
           className="w-full py-4 bg-white text-black font-bold text-lg rounded-2xl hover:bg-gray-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(255,255,255,0.1)] active:scale-[0.98]"
         >
           Zatrudnij Agenta
         </button>
       </div>
    </div>
  );
};