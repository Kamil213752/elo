import React from 'react';
import { ChatSession } from '../types';
import { ICONS } from '../constants';

interface ImageGalleryProps {
  sessions: ChatSession[];
  onClose: () => void;
}

export const ImageGallery: React.FC<ImageGalleryProps> = ({ sessions, onClose }) => {
  // Extract all generated images from all sessions
  const images = sessions.flatMap(session => 
    session.messages
      .filter(msg => msg.generatedImage)
      .map(msg => ({
        id: msg.id,
        data: msg.generatedImage!,
        date: msg.timestamp,
        prompt: session.messages.find(m => m.id === (parseInt(msg.id) - 1).toString())?.text || "Obraz"
      }))
  ).sort((a, b) => b.date - a.date);

  return (
    <div className="flex flex-col h-full bg-black animate-fade-in">
       {/* Header */}
       <div className="pt-12 pb-4 px-6 flex items-center justify-between border-b border-white/10 sticky top-0 bg-black/90 backdrop-blur-md z-10">
         <h2 className="text-xl font-bold text-white">Galeria Obrazów</h2>
         <button onClick={onClose} className="p-2 bg-[#2C2C2E] rounded-full text-white/70 hover:text-white">
           {ICONS.x}
         </button>
       </div>

       {/* Grid */}
       <div className="flex-1 overflow-y-auto p-4">
         {images.length === 0 ? (
           <div className="flex flex-col items-center justify-center h-full text-gray-500">
             <div className="mb-4 opacity-50">{ICONS.gallery}</div>
             <p>Brak wygenerowanych obrazów</p>
           </div>
         ) : (
           <div className="grid grid-cols-2 gap-3">
             {images.map(img => (
               <div key={img.id} className="relative group aspect-square rounded-xl overflow-hidden bg-[#1C1C1E] border border-white/10">
                 <img 
                   src={`data:image/jpeg;base64,${img.data}`} 
                   alt="Generated" 
                   className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                 />
                 <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-3 flex flex-col justify-end">
                   <p className="text-xs text-white/90 line-clamp-2">{img.prompt}</p>
                   <p className="text-[10px] text-gray-400 mt-1">{new Date(img.date).toLocaleDateString()}</p>
                 </div>
               </div>
             ))}
           </div>
         )}
       </div>
    </div>
  );
};