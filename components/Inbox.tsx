
import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  Send, 
  Paperclip, 
  Smile, 
  MoreVertical, 
  Phone, 
  Video, 
  BrainCircuit,
  Sparkles,
  Info,
  MessageSquare,
  X,
  CheckCircle,
  Zap,
  BookOpen,
  Mic,
  Square,
  Play,
  Languages,
  Filter,
  User as UserIcon,
  Quote,
  SmilePlus,
  StickyNote,
  UserPlus,
  ChevronRight,
  Plus,
  RefreshCw,
  Tag as TagIcon,
  Hash,
  Trash2,
  Edit2
} from 'lucide-react';
import { waSenderService } from '../services/waSenderService';
import { geminiService } from '../services/geminiService';
import { Chat, Message, Snippet, User, UserRole } from '../types';

const Inbox: React.FC = () => {
  const [chats, setChats] = useState<Chat[]>([]);
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null);
  const [inputText, setInputText] = useState('');
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [chatSummary, setChatSummary] = useState<string | null>(null);
  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const [isSnippetsOpen, setIsSnippetsOpen] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [showInternalNotes, setShowInternalNotes] = useState(false);
  const [quotedMessage, setQuotedMessage] = useState<Message | null>(null);
  const [typingState, setTypingState] = useState<string[]>([]);
  const [isLoadingChats, setIsLoadingChats] = useState(true);
  
  // Tag functionality state
  const [isAddingTag, setIsAddingTag] = useState(false);
  const [newTagInput, setNewTagInput] = useState('');
  
  // Message CRUD state
  const [editingMessage, setEditingMessage] = useState<Message | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const timerRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchChats = async () => {
    // Only show loading on initial load or manual refresh, not on background poll
    // But here we might want to update chats quietly
    const chatData = await waSenderService.getChats();
    const chatsWithTags = chatData.map(c => ({ ...c, tags: c.tags || [] }));
    setChats(chatsWithTags);
    setIsLoadingChats(false);

    // Update selected chat if open
    if (selectedChat) {
        const updatedSelected = chatsWithTags.find(c => c.id === selectedChat.id);
        if (updatedSelected) {
            // Merge messages to avoid full re-render flickering if possible, or just replace
            // For now replace to ensure new messages show up
            setSelectedChat(updatedSelected);
        }
    }

    return chatsWithTags;
  };

  useEffect(() => {
    const initData = async () => {
      setIsLoadingChats(true);
      const [chatsWithTags, snippetData, userData] = await Promise.all([
        fetchChats(),
        waSenderService.getSnippets(),
        waSenderService.getCurrentUser()
      ]);
      setSnippets(snippetData);
      setCurrentUser(userData);
      if (chatsWithTags.length > 0 && !selectedChat) setSelectedChat(chatsWithTags[0]);
    };
    initData();

    // Poll for new messages every 15 seconds
    const intervalId = setInterval(() => {
        fetchChats();
    }, 15000);

    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    if (selectedChat && !selectedChat.sentiment) {
      updateSentiment();
    }
  }, [selectedChat?.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedChat?.messages, typingState]);

  const updateSentiment = async () => {
    if (!selectedChat) return;
    const sentiment = await geminiService.analyzeSentiment(selectedChat.messages);
    setChats(prev => prev.map(c => c.id === selectedChat.id ? { ...c, sentiment } : c));
    setSelectedChat(prev => prev ? { ...prev, sentiment } : null);
  };

  const summarizeChat = async () => {
    if (!selectedChat) return;
    setIsAiLoading(true);
    setChatSummary(null);
    try {
      const summary = await geminiService.summarizeChat(selectedChat.messages);
      setChatSummary(summary);
    } catch (err) {
      console.error("Summary error:", err);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleSendMessage = async (content?: { text?: string, audioUrl?: string, isInternal?: boolean, mediaType?: 'image'|'video'|'audio'|'document' }) => {
    if (!selectedChat) return;
    
    if (editingMessage) {
      // Update existing message logic
      const updatedMessages = selectedChat.messages.map(m => 
        m.id === editingMessage.id ? { ...m, text: inputText } : m
      );
      const updatedChat = { ...selectedChat, messages: updatedMessages };
      setChats(chats.map(c => c.id === selectedChat.id ? updatedChat : c));
      setSelectedChat(updatedChat);

      await waSenderService.editMessage(editingMessage.id, inputText);

      setEditingMessage(null);
    } else {
      // Create new message logic
      const textToSend = content?.text || inputText;
      const newMessage: Message = {
        id: Date.now().toString(),
        sender: 'Me',
        senderName: currentUser?.name || 'Me',
        text: textToSend,
        audioUrl: content?.audioUrl,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isMe: true,
        status: 'sent',
        quotedId: quotedMessage?.id,
        isInternal: content?.isInternal
      };

      const updatedChat = {
        ...selectedChat,
        messages: [...selectedChat.messages, newMessage]
      };

      setChats(chats.map(c => c.id === selectedChat.id ? updatedChat : c));
      setSelectedChat(updatedChat);

      // Send via API if it's a text message or media and not internal
      if (!content?.isInternal) {
          await waSenderService.sendMessage(selectedChat.id, textToSend, content?.audioUrl, content?.mediaType);
      }
    }

    setInputText('');
    setAiSuggestions([]); 
    setIsSnippetsOpen(false);
    setQuotedMessage(null);
  };

  const deleteMessage = async (msgId: string) => {
    if (!selectedChat) return;
    if (confirm('Delete message for everyone?')) {
      const updatedMessages = selectedChat.messages.filter(m => m.id !== msgId);
      const updatedChat = { ...selectedChat, messages: updatedMessages };
      setChats(chats.map(c => c.id === selectedChat.id ? updatedChat : c));
      setSelectedChat(updatedChat);
      await waSenderService.deleteMessage(msgId);
    }
  };

  const startEditMessage = (msg: Message) => {
    setEditingMessage(msg);
    setInputText(msg.text || '');
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      // Upload media
      const url = await waSenderService.uploadMedia(file);
      if (url) {
          let type: 'image'|'video'|'audio'|'document' = 'document';
          if (file.type.startsWith('image/')) type = 'image';
          if (file.type.startsWith('video/')) type = 'video';
          if (file.type.startsWith('audio/')) type = 'audio';

          handleSendMessage({
              text: file.name, // Caption
              audioUrl: type === 'audio' ? url : undefined,
              mediaType: type
          });
      }
  };

  const handleAddTag = () => {
    if (!selectedChat || !newTagInput.trim()) return;
    const tag = newTagInput.trim();
    if (selectedChat.tags?.includes(tag)) return;
    
    const updatedTags = [...(selectedChat.tags || []), tag];
    const updatedChat = { ...selectedChat, tags: updatedTags };
    setChats(chats.map(c => c.id === selectedChat.id ? updatedChat : c));
    setSelectedChat(updatedChat);
    setNewTagInput('');
    setIsAddingTag(false);
  };

  const handleRemoveTag = (tagToRemove: string) => {
    if (!selectedChat) return;
    const updatedTags = (selectedChat.tags || []).filter(t => t !== tagToRemove);
    const updatedChat = { ...selectedChat, tags: updatedTags };
    setChats(chats.map(c => c.id === selectedChat.id ? updatedChat : c));
    setSelectedChat(updatedChat);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = async () => {
        const blob = new Blob(chunks, { type: 'audio/ogg; codecs=opus' });
        const audioUrl = URL.createObjectURL(blob);

        // Upload audio blob as file
        const file = new File([blob], "voice_note.ogg", { type: "audio/ogg" });
        const uploadedUrl = await waSenderService.uploadMedia(file);

        if (uploadedUrl) {
             handleSendMessage({ audioUrl: uploadedUrl, text: "", mediaType: 'audio' });
        } else {
            // Fallback to local URL if upload fails (visual only)
             handleSendMessage({ audioUrl, text: "Voice Note (Upload Failed)", mediaType: 'audio' });
        }

        stream.getTracks().forEach(track => track.stop());
      };
      recorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      timerRef.current = window.setInterval(() => setRecordingTime(t => t + 1), 1000);
    } catch (err) {
      console.error("Mic access failed", err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="h-full flex flex-col md:flex-row bg-white dark:bg-slate-950 overflow-hidden">
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        onChange={handleFileUpload}
      />

      {/* Sidebar List */}
      <div className="w-full md:w-80 lg:w-96 border-r border-gray-200 dark:border-slate-900 flex flex-col shrink-0">
        <div className="p-4 border-b border-gray-200 dark:border-slate-900 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold dark:text-white">Inbox</h2>
            <div className="flex gap-1">
              <button
                onClick={() => fetchChats()}
                className={`p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-slate-900 rounded-lg transition-colors ${isLoadingChats ? 'animate-spin text-blue-600' : ''}`}
                title="Refresh Chats"
              >
                <RefreshCw size={18} />
              </button>
              <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-slate-900 rounded-lg transition-colors">
                <Filter size={18} />
              </button>
            </div>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input 
              type="text" 
              placeholder="Search conversations..." 
              className="w-full bg-gray-100 dark:bg-slate-900 dark:text-white rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {chats.map(chat => (
            <button 
              key={chat.id}
              onClick={() => {
                setSelectedChat(chat);
                setChatSummary(null);
                setAiSuggestions([]);
                setShowInternalNotes(false);
              }}
              className={`w-full flex items-center gap-4 p-4 transition-all hover:bg-gray-50 dark:hover:bg-slate-900/50 text-left border-b border-gray-50 dark:border-slate-900 ${
                selectedChat?.id === chat.id ? 'bg-blue-50/50 dark:bg-blue-900/10 border-r-4 border-r-blue-600' : ''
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
          ))}
        </div>
      </div>

      {/* Main Chat Workspace */}
      <div className="flex-1 flex flex-col min-w-0 relative bg-white dark:bg-slate-950">
        {selectedChat ? (
          <>
            {/* Header */}
            <div className="h-16 border-b border-gray-200 dark:border-slate-900 px-6 flex items-center justify-between shrink-0 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md z-10 shadow-sm">
              <div className="flex items-center gap-4 min-w-0">
                <img src={selectedChat.avatar} alt={selectedChat.name} className="w-10 h-10 rounded-full shrink-0" />
                <div className="min-w-0">
                  <h3 className="text-sm font-bold truncate dark:text-white">{selectedChat.name}</h3>
                  <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">{selectedChat.status}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={summarizeChat}
                  disabled={isAiLoading}
                  className={`flex items-center gap-2 px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                    isAiLoading 
                      ? 'bg-purple-100 text-purple-600 animate-pulse' 
                      : 'text-purple-600 bg-purple-50 dark:bg-purple-900/10 hover:bg-purple-100'
                  }`}
                >
                  {isAiLoading ? <RefreshCw size={14} className="animate-spin" /> : <BrainCircuit size={16} />}
                  <span className="hidden sm:inline">AI Sync</span>
                </button>
              </div>
            </div>

            {/* AI Summary Banner */}
            {chatSummary && (
              <div className="p-4 bg-purple-50 dark:bg-purple-900/10 border-b border-purple-100 dark:border-purple-900/20 relative animate-in slide-in-from-top duration-300">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-purple-600 rounded-lg text-white shrink-0">
                    <Sparkles size={14} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-[10px] font-bold text-purple-800 dark:text-purple-400 uppercase tracking-widest mb-1">Executive Summary</h4>
                    <p className="text-sm text-purple-900 dark:text-purple-200 leading-relaxed">{chatSummary}</p>
                  </div>
                  <button onClick={() => setChatSummary(null)} className="text-purple-400 hover:text-purple-600 p-1">
                    <X size={16} />
                  </button>
                </div>
              </div>
            )}

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-6 bg-[#f0f2f5] dark:bg-slate-900 custom-scrollbar space-y-4">
              {selectedChat.messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.isMe ? 'justify-end' : 'justify-start'} group`}>
                  <div className={`max-w-[80%] md:max-w-[70%] p-3 rounded-2xl shadow-sm relative transition-all ${
                    msg.isMe 
                      ? 'bg-blue-600 text-white rounded-tr-none' 
                      : 'bg-white dark:bg-slate-800 text-gray-800 dark:text-slate-100 rounded-tl-none border border-gray-100 dark:border-slate-700'
                  }`}>
                    {/* Message Actions */}
                    {msg.isMe && (
                      <div className="absolute -left-12 top-0 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                         <button onClick={() => startEditMessage(msg)} className="p-2 bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-full text-slate-400 hover:text-blue-600 shadow-sm">
                           <Edit2 size={12} />
                         </button>
                         <button onClick={() => deleteMessage(msg.id)} className="p-2 bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-full text-slate-400 hover:text-red-600 shadow-sm">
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
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Footer Input Area */}
            <div className="p-4 border-t border-gray-200 dark:border-slate-900 bg-white dark:bg-slate-950">
              {editingMessage && (
                <div className="flex items-center justify-between bg-blue-50 dark:bg-blue-900/20 px-4 py-2 rounded-t-xl border-x border-t border-blue-100 dark:border-blue-900/30">
                  <span className="text-xs font-bold text-blue-600 flex items-center gap-2">
                    <Edit2 size={14} /> Editing Message
                  </span>
                  <button onClick={() => { setEditingMessage(null); setInputText(''); }} className="text-blue-600"><X size={16} /></button>
                </div>
              )}
              <div className="flex items-center gap-2">
                {!isRecording ? (
                  <>
                    <div className="flex-1 bg-gray-100 dark:bg-slate-900 rounded-2xl px-4 py-2.5 flex items-center gap-3 border border-transparent focus-within:border-blue-500/50 transition-all">
                      <button className="text-gray-400 hover:text-gray-600 transition-colors"><Smile size={20} /></button>
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className={`text-gray-400 hover:text-blue-600 transition-colors`}
                      >
                        <Paperclip size={20} />
                      </button>
                      <button 
                        onClick={() => setIsSnippetsOpen(!isSnippetsOpen)}
                        className={`text-gray-400 hover:text-blue-600 transition-colors ${isSnippetsOpen ? 'text-blue-600' : ''}`}
                      >
                        <BookOpen size={20} />
                      </button>
                      <input 
                        type="text" 
                        placeholder={editingMessage ? "Update message..." : "Type a message..."}
                        className="flex-1 bg-transparent text-sm focus:outline-none dark:text-white"
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                        autoFocus={!!editingMessage}
                      />
                    </div>
                    <button 
                      onClick={() => handleSendMessage()}
                      disabled={!inputText.trim()}
                      className="bg-blue-600 p-2.5 text-white rounded-full hover:bg-blue-700 disabled:opacity-50 transition-all shadow-lg"
                    >
                      {editingMessage ? <CheckCircle size={20} /> : <Send size={20} />}
                    </button>
                    <button
                        onClick={startRecording}
                        className="bg-gray-100 dark:bg-slate-900 p-2.5 text-gray-500 dark:text-slate-400 rounded-full hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
                    >
                        <Mic size={20} />
                    </button>
                  </>
                ) : (
                  <div className="flex-1 flex items-center justify-between bg-red-50 dark:bg-red-900/10 text-red-600 rounded-2xl px-4 py-2 border border-red-200 dark:border-red-900/30">
                    <div className="flex items-center gap-3">
                      <div className="w-2.5 h-2.5 bg-red-600 rounded-full animate-ping"></div>
                      <span className="text-sm font-bold font-mono">{formatTime(recordingTime)}</span>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => setIsRecording(false)} className="p-2 hover:bg-red-100 dark:hover:bg-red-900/20 rounded-full transition-colors"><X size={18} /></button>
                      <button onClick={stopRecording} className="p-2 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors shadow-lg shadow-red-200 dark:shadow-none"><Square size={18} /></button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-gray-50 dark:bg-slate-950">
            <div className="w-24 h-24 bg-blue-100 dark:bg-blue-900/20 rounded-3xl flex items-center justify-center text-blue-600 mb-6 rotate-3 shadow-xl">
              <MessageSquare size={48} />
            </div>
            <h3 className="text-2xl font-bold dark:text-white">Central Intelligence Inbox</h3>
            <p className="text-gray-500 dark:text-slate-400 max-w-sm mt-3">Select a customer thread to activate AI-powered team collaboration.</p>
          </div>
        )}
      </div>

      {/* Right Sidebar */}
      {selectedChat && (
        <div className="hidden xl:flex w-80 border-l border-gray-200 dark:border-slate-900 flex-col shrink-0 bg-white dark:bg-slate-950 overflow-y-auto custom-scrollbar">
          <div className="p-8 text-center border-b border-gray-200 dark:border-slate-900">
            <div className="relative inline-block mb-4">
               <img src={selectedChat.avatar} className="w-28 h-28 rounded-full border-4 border-blue-50 dark:border-blue-900/30 shadow-xl" alt="Profile" />
            </div>
            <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-1">{selectedChat.name}</h3>
          </div>

          <div className="p-8 space-y-8">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-2">
                  <TagIcon size={12} /> Audience Tags
                </h4>
                <button 
                  onClick={() => setIsAddingTag(!isAddingTag)}
                  className="p-1 hover:bg-gray-100 dark:hover:bg-slate-900 rounded-lg text-blue-600 transition-colors"
                >
                  <Plus size={16} />
                </button>
              </div>

              {isAddingTag && (
                <div className="mb-4 flex gap-2 animate-in slide-in-from-top-2 duration-200">
                  <input 
                    type="text" 
                    placeholder="Add tag..." 
                    className="flex-1 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                    value={newTagInput}
                    onChange={(e) => setNewTagInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleAddTag()}
                    autoFocus
                  />
                  <button 
                    onClick={handleAddTag}
                    className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold"
                  >
                    Add
                  </button>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                {selectedChat.tags?.map(tag => (
                  <span key={tag} className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-400 px-3 py-1.5 rounded-xl text-[11px] font-bold group border border-slate-200 dark:border-slate-800 transition-all hover:border-blue-300">
                    <Hash size={10} className="text-blue-500" />
                    {tag}
                    <button 
                      onClick={() => handleRemoveTag(tag)}
                      className="opacity-0 group-hover:opacity-100 hover:text-red-500 transition-all ml-1"
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inbox;
