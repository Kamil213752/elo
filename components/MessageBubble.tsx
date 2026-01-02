import React, { useState } from 'react';
import { Message, Role } from '../types';
import { ICONS } from '../constants';

interface MessageBubbleProps {
  message: Message;
  isThinking?: boolean;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message, isThinking }) => {
  const isUser = message.role === Role.USER;
  const [isThoughtExpanded, setIsThoughtExpanded] = useState(false);

  // Markdown renderer with ChatGPT style
  const renderText = (text: string) => {
    const parts = text.split(/(```[\s\S]*?```)/g);
    return parts.map((part, index) => {
      if (part.startsWith('```')) {
        const lines = part.replace(/```[a-z]*\n?/, '').replace(/```$/, '').split('\n');
        return (
          <div key={index} className="my-3 bg-black rounded-md overflow-hidden font-mono text-xs w-full">
            <div className="flex px-3 py-1.5 bg-[#202123] text-gray-400 justify-between items-center">
              <span>Code</span>
            </div>
            <div className="p-3 overflow-x-auto text-gray-200">
               <pre>{lines.join('\n')}</pre>
            </div>
          </div>
        );
      }
      return (
        <div key={index} className="prose prose-invert max-w-none text-[16px] leading-[1.6] font-normal tracking-wide text-[#ececec]">
           {part.split('\n').map((line, i) => (
             <p key={i} className="min-h-[1em] mb-3 last:mb-0">{line}</p>
           ))}
        </div>
      );
    });
  };

  if (isUser) {
    return (
      <div className="flex w-full justify-end mb-4 px-4 animate-fade-in">
        <div className="max-w-[85%] bg-[#2F2F2F] text-white rounded-[24px] px-5 py-3 ml-auto">
          {message.attachments && message.attachments.length > 0 && (
            <div className="flex gap-2 mb-2 overflow-x-auto">
              {message.attachments.map((att, i) => (
                <img 
                  key={i} 
                  src={`data:${att.mimeType};base64,${att.data}`} 
                  alt="attachment" 
                  className="h-32 w-auto rounded-lg object-cover"
                />
              ))}
            </div>
          )}
          <div className="text-[16px] leading-[1.5]">
            {message.text}
          </div>
        </div>
      </div>
    );
  }

  // Model Layout (ChatGPT Style: Icon Left, Text Right, No Bubble Background)
  return (
    <div className="flex w-full justify-start mb-6 px-4 gap-3 animate-fade-in group">
      
      {/* Icon */}
      <div className="flex-shrink-0 mt-1">
        <div className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center bg-transparent text-white">
            {ICONS.gptLogo}
        </div>
      </div>

      <div className="flex-1 min-w-0 pt-1">
        {/* Generated Image */}
        {message.generatedImage && (
            <div className="mb-3 rounded-xl overflow-hidden max-w-sm border border-white/5">
                <img src={`data:image/jpeg;base64,${message.generatedImage}`} alt="Generated" className="w-full h-auto" />
            </div>
        )}

        {/* Thinking Process */}
        {(message.thinking || isThinking) && (
          <div className="mb-3">
             <button 
                onClick={() => setIsThoughtExpanded(!isThoughtExpanded)}
                className="flex items-center gap-2 text-gray-500 hover:text-gray-300 transition-colors"
             >
                <div className="text-xs font-medium flex items-center gap-2">
                     <span className={isThinking ? 'animate-pulse' : ''}>
                        {isThinking ? 'Reasoning' : 'Thought Process'}
                     </span>
                     <span className={`transition-transform duration-200 ${isThoughtExpanded ? 'rotate-180' : ''}`}>
                        {ICONS.chevronDown}
                     </span>
                </div>
             </button>
             
             {isThoughtExpanded && (
               <div className="mt-2 pl-2 border-l-2 border-white/10 text-xs font-mono text-gray-400 animate-slide-up leading-relaxed">
                  {message.thinking || "Thinking..."}
               </div>
             )}
          </div>
        )}

        {/* Text Content */}
        <div className="text-[16px] text-gray-100 leading-[1.6]">
          {message.text ? renderText(message.text) : (
            isThinking && !message.generatedImage && (
               <div className="w-3 h-3 bg-white/80 rounded-full animate-pulse"></div>
            )
          )}
        </div>
      </div>
    </div>
  );
};