import React from 'react';
import { Play, Edit2, Trash2, CheckCircle } from 'lucide-react';
import { Message } from '../types';

interface MessageItemProps {
  msg: Message;
  onEdit: (msg: Message) => void;
  onDelete: (id: string) => void;
}

const MessageItem: React.FC<MessageItemProps> = React.memo(({ msg, onEdit, onDelete }) => {
  return (
    <div className={`flex ${msg.isMe ? 'justify-end' : 'justify-start'} group`}>
      <div className={`max-w-[80%] md:max-w-[70%] p-3 rounded-2xl shadow-sm relative transition-all ${
        msg.isMe
          ? 'bg-blue-600 text-white rounded-tr-none'
          : 'bg-white dark:bg-slate-800 text-gray-800 dark:text-slate-100 rounded-tl-none border border-gray-100 dark:border-slate-700'
      }`}>
        {/* Message Actions */}
        {msg.isMe && (
          <div className="absolute -left-12 top-0 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={() => onEdit(msg)} className="p-2 bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-full text-slate-400 hover:text-blue-600 shadow-sm">
                <Edit2 size={12} />
              </button>
              <button onClick={() => onDelete(msg.id)} className="p-2 bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-full text-slate-400 hover:text-red-600 shadow-sm">
                <Trash2 size={12} />
              </button>
          </div>
        )}

        {msg.audioUrl ? (
          <div className="flex flex-col gap-2 min-w-[200px]">
            <div className="flex items-center gap-3 py-1">
              <button className={`w-10 h-10 rounded-full flex items-center justify-center ${msg.isMe ? 'bg-blue-500' : 'bg-blue-100 dark:bg-blue-900/40 text-blue-600'}`}>
                <Play size={16} fill="currentColor" />
              </button>
              <div className="flex-1 flex items-center gap-0.5 h-6">
                  {[...Array(12)].map((_, i) => (
                    <div key={i} className="waveform-bar h-2 bg-current opacity-40"></div>
                  ))}
              </div>
            </div>
          </div>
        ) : (
          <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
        )}
        <div className="flex items-center justify-end gap-2 mt-1.5">
          <span className={`text-[9px] uppercase font-bold ${msg.isMe ? 'text-blue-200' : 'text-gray-400'}`}>
            {msg.timestamp}
          </span>
          {msg.isMe && <CheckCircle size={10} className="text-blue-200" />}
        </div>
      </div>
    </div>
  );
});

export default MessageItem;
