import React, { memo } from 'react';
import { Chat } from '../types';

interface ChatItemProps {
  chat: Chat;
  isSelected: boolean;
  onClick: (chat: Chat) => void;
}

/**
 * ChatItem component representing a single conversation in the list.
 * Wrapped in React.memo to prevent unnecessary re-renders when parent state changes.
 * This ensures only the selected/deselected items re-render, rather than the entire list.
 */
const ChatItem: React.FC<ChatItemProps> = memo(({ chat, isSelected, onClick }) => {
  return (
    <button
      onClick={() => onClick(chat)}
      className={`w-full flex items-center gap-4 p-4 transition-all hover:bg-gray-50 dark:hover:bg-slate-900/50 text-left border-b border-gray-50 dark:border-slate-900 ${
        isSelected ? 'bg-blue-50/50 dark:bg-blue-900/10 border-r-4 border-r-blue-600' : ''
      }`}
    >
      <div className="relative shrink-0">
        <img src={chat.avatar} alt={chat.name} className="w-12 h-12 rounded-full border border-gray-100 dark:border-slate-800" />
        <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white dark:border-slate-950 ${
          chat.status === 'online' ? 'bg-green-500' : 'bg-gray-300'
        }`}></div>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-start mb-0.5">
          <h3 className="text-sm font-bold truncate text-gray-900 dark:text-white">{chat.name}</h3>
          <span className="text-[10px] text-gray-400 font-medium">{chat.timestamp}</span>
        </div>
        <p className="text-xs text-gray-500 dark:text-slate-400 truncate leading-relaxed flex-1">{chat.lastMessage}</p>
      </div>
    </button>
  );
});

export default ChatItem;
