import React from 'react';
import { GenerationMode, ModelConfig, Gem } from './types';

export const AVAILABLE_MODELS = [
  // Google Native
  { id: 'gemini-3-pro-preview', name: 'Gemini 3.0 Pro', desc: 'Reasoning, Coding & Images', category: 'Google DeepMind' },
  { id: 'gemini-3-flash-preview', name: 'Gemini 3.0 Flash', desc: 'Ultra Fast & Versatile', category: 'Google DeepMind' },
  { id: 'gemini-2.5-flash-native-audio-preview-09-2025', name: 'Gemini 2.5 Live', desc: 'Optimized for Audio', category: 'Google DeepMind' },
];

export const MODES = [
  { id: GenerationMode.CHAT, label: 'Chat', icon: '💬' },
  { id: GenerationMode.CODING, label: 'Code', icon: '💻' },
  { id: GenerationMode.IMAGE, label: 'Image', icon: '🎨' },
  { id: GenerationMode.THINKING, label: 'Reasoning', icon: '🧠' },
  { id: GenerationMode.RESEARCH, label: 'Research', icon: '🔍' },
];

export const PRESET_GEMS: Gem[] = [
  {
    id: 'storybook',
    name: 'Storybook',
    description: 'Tworzy angażujące opowieści.',
    icon: '📚',
    instruction: 'Jesteś kreatywnym pisarzem i narratorem. Twórz wciągające, barwne opowieści z bogatymi opisami postaci i świata.',
    mode: GenerationMode.CHAT
  },
  {
    id: 'creative-helper',
    name: 'Kreatywny Pomocnik',
    description: 'Generuje pomysły i inspiracje.',
    icon: '🎨',
    instruction: 'Jesteś dyrektorem kreatywnym. Pomagaj w burzach mózgów, generowaniu unikalnych pomysłów na projekty, nazwy i koncepcje artystyczne.',
    mode: GenerationMode.CHAT
  },
  {
    id: 'career-advisor',
    name: 'Doradca Zawodowy',
    description: 'Pomoc w karierze i CV.',
    icon: '💼',
    instruction: 'Jesteś ekspertem HR i doradcą zawodowym. Pomagaj ulepszać CV, przygotowywać do rozmów kwalifikacyjnych i planować ścieżki kariery.',
    mode: GenerationMode.CHAT
  },
  {
    id: 'coding-helper',
    name: 'Programista',
    description: 'Debugowanie i pisanie kodu.',
    icon: '💻',
    instruction: 'Jesteś ekspertem inżynierii oprogramowania (Senior Software Engineer). Pisz czysty, wydajny i bezpieczny kod. Wyjaśniaj skomplikowane koncepcje prosto.',
    mode: GenerationMode.CODING
  },
  {
    id: 'study-helper',
    name: 'Nauczyciel',
    description: 'Pomoc w nauce i wyjaśnianiu.',
    icon: '🎓',
    instruction: 'Jesteś cierpliwym nauczycielem akademickim. Używaj metody sokratejskiej, aby naprowadzać na rozwiązania. Wyjaśniaj trudne zagadnienia w przystępny sposób.',
    mode: GenerationMode.THINKING
  },
  {
    id: 'editor',
    name: 'Redaktor Tekstów',
    description: 'Poprawa stylu i gramatyki.',
    icon: '✍️',
    instruction: 'Jesteś profesjonalnym redaktorem. Poprawiaj gramatykę, styl, interpunkcję i płynność tekstów, zachowując oryginalny głos autora.',
    mode: GenerationMode.CHAT
  }
];

export const ICONS = {
  menu: React.createElement("svg", { width: "24", height: "24", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" },
    React.createElement("line", { x1: "3", y1: "12", x2: "21", y2: "12" }),
    React.createElement("line", { x1: "3", y1: "6", x2: "21", y2: "6" })
  ),
  newChat: React.createElement("svg", { width: "24", height: "24", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" },
    React.createElement("path", { d: "M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" }),
    React.createElement("path", { d: "M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" })
  ),
  send: React.createElement("svg", { width: "24", height: "24", viewBox: "0 0 24 24", fill: "none", xmlns: "http://www.w3.org/2000/svg" },
    React.createElement("path", { d: "M12 19V5M12 5L5 12M12 5L19 12", stroke: "white", strokeWidth: "2.5", strokeLinecap: "round", strokeLinejoin: "round", transform: "rotate(180 12 12)" })
  ),
  settings: React.createElement("svg", { width: "24", height: "24", viewBox: "0 0 24 24", fill: "none", xmlns: "http://www.w3.org/2000/svg" },
    React.createElement("circle", { cx: "12", cy: "12", r: "3", stroke: "currentColor", strokeWidth: "2" }),
    React.createElement("path", { d: "M19.4 15A1.65 1.65 0 0 0 20 12a1.65 1.65 0 0 0-.6-3M16 12a4 4 0 0 1-8 0 4 4 0 0 1 8 0z", stroke: "currentColor", strokeWidth: "2" }),
    React.createElement("path", { d: "M12 4V2M12 22v-2M4 12H2m20 0h-2m-2.83-7.17l-1.41-1.42M7.24 16.76l-1.41-1.42M16.76 16.76l1.41 1.41M7.24 7.24L5.83 5.83", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })
  ),
  plus: React.createElement("svg", { width: "24", height: "24", viewBox: "0 0 24 24", fill: "none", xmlns: "http://www.w3.org/2000/svg" },
    React.createElement("path", { d: "M12 5V19", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }),
    React.createElement("path", { d: "M5 12H19", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" })
  ),
  chevronDown: React.createElement("svg", { width: "12", height: "12", viewBox: "0 0 24 24", fill: "none", xmlns: "http://www.w3.org/2000/svg" },
    React.createElement("path", { d: "M6 9L12 15L18 9", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" })
  ),
  gptLogo: React.createElement("svg", { width: "24", height: "24", viewBox: "0 0 24 24", fill: "white", xmlns: "http://www.w3.org/2000/svg" },
     React.createElement("path", { d: "M22.2819 9.82116C22.2819 6.09633 19.3871 3.20147 15.6622 3.20147C15.2285 3.20147 14.8086 3.24225 14.4025 3.32127C13.565 1.28257 11.5303 0 9.17647 0C5.45163 0 2.55684 2.89486 2.55684 6.61969C2.55684 7.05335 2.59762 7.47326 2.67664 7.87941C0.637937 8.71687 -0.644531 10.7516 -0.644531 13.1054C -0.644531 16.8302 2.25033 19.7251 5.97516 19.7251C6.40882 19.7251 6.82873 19.6843 7.23488 19.6053C8.07234 21.644 10.1071 22.9265 12.4609 22.9265C16.1857 22.9265 19.0805 20.0317 19.0805 16.3069C19.0805 15.8732 19.0397 15.4533 18.9607 15.0472C20.9994 14.2097 22.2819 12.175 22.2819 9.82116ZM11.6416 19.7825C9.40798 19.7825 7.47291 18.5714 6.55169 16.7725L7.96206 14.3312H15.6558L12.5786 19.6601C12.2709 19.7391 11.96 19.7825 11.6416 19.7825ZM5.24719 16.7113C3.59363 15.756 2.55684 13.96 2.55684 11.9868C2.55684 11.5174 2.62827 11.0608 2.76602 10.6271L5.84447 15.956L5.24719 16.7113ZM3.78457 7.32884C4.70579 5.53001 6.64086 4.31885 8.87445 4.31885C9.18309 4.31885 9.49429 4.36222 9.79528 4.4413L13.1119 10.1858L9.24307 16.8873H3.0448C3.1851 14.9309 4.60946 8.75735 3.78457 7.32884ZM12.7904 3.14407C14.444 4.09935 15.4807 5.89531 15.4807 7.86859C15.4807 8.33795 15.4093 8.79459 15.2716 9.22825L12.1931 3.89938L12.7904 3.14407ZM18.4971 15.5977C17.5759 17.3965 15.6408 18.6077 13.4072 18.6077C13.0986 18.6077 12.7874 18.5643 12.4864 18.4852L9.16982 12.7407L13.0386 6.03923H19.2369C19.0966 7.99564 17.6722 14.1692 18.4971 15.5977ZM17.0347 6.21516L15.6243 8.6565H7.93061L11.0077 3.32757C11.3154 3.24851 11.6264 3.20515 11.9447 3.20515C14.1783 3.20515 16.1134 4.4163 17.0347 6.21516Z", fill: "currentColor" })
  ),
  headphones: React.createElement("svg", { width: "24", height: "24", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" },
    React.createElement("path", { d: "M3 18v-6a9 9 0 0 1 18 0v6" }),
    React.createElement("path", { d: "M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" })
  ),
  x: React.createElement("svg", { width: "24", height: "24", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" },
    React.createElement("line", { x1: "18", y1: "6", x2: "6", y2: "18" }),
    React.createElement("line", { x1: "6", y1: "6", x2: "18", y2: "18" })
  ),
  gallery: React.createElement("svg", { width: "20", height: "20", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" },
    React.createElement("rect", { x: "3", y: "3", width: "18", height: "18", rx: "2", ry: "2" }),
    React.createElement("circle", { cx: "8.5", cy: "8.5", r: "1.5" }),
    React.createElement("polyline", { points: "21 15 16 10 5 21" })
  ),
  camera: React.createElement("svg", { width: "20", height: "20", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" },
    React.createElement("path", { d: "M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" }),
    React.createElement("circle", { cx: "12", cy: "13", r: "4" })
  ),
  file: React.createElement("svg", { width: "20", height: "20", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" },
    React.createElement("path", { d: "M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" }),
    React.createElement("polyline", { points: "13 2 13 9 20 9" })
  ),
  search: React.createElement("svg", { width: "16", height: "16", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2" },
    React.createElement("circle", { cx: "11", cy: "11", r: "8" }),
    React.createElement("line", { x1: "21", y1: "21", x2: "16.65", y2: "16.65" })
  ),
  sparkles: React.createElement("svg", { width: "16", height: "16", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2" },
    React.createElement("path", { d: "M12 2L15 9L22 12L15 15L12 22L9 15L2 12L9 9L12 2Z" })
  ),
  code: React.createElement("svg", { width: "16", height: "16", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2" },
    React.createElement("polyline", { points: "16 18 22 12 16 6" }),
    React.createElement("polyline", { points: "8 6 2 12 8 18" })
  ),
  brain: React.createElement("svg", { width: "16", height: "16", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2" },
    React.createElement("path", { d: "M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 1.98-3A2.5 2.5 0 0 1 9.5 2Z" }),
    React.createElement("path", { d: "M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-1.98-3A2.5 2.5 0 0 0 14.5 2Z" })
  ),
};