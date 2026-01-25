
import React, { useState, useEffect } from 'react';
import { 
  Save, 
  Key, 
  BookOpen, 
  Users, 
  Webhook, 
  Bot, 
  Cpu,
  Sliders,
  Zap,
  Trash2,
  Edit3,
  Plus,
  X,
  FileText
} from 'lucide-react';
import { waSenderService } from '../services/waSenderService';
import { Snippet, User, UserRole } from '../types';

const Settings: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'api' | 'snippets' | 'team' | 'ai' | 'webhooks'>('api');
  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [tone, setTone] = useState(50);
  
  // API Config State
  const [apiUrl, setApiUrl] = useState('https://wasenderapi.com/api');
  const [apiToken, setApiToken] = useState('');

  // Snippet Modal State
  const [isSnippetModalOpen, setIsSnippetModalOpen] = useState(false);
  const [editingSnippet, setEditingSnippet] = useState<Partial<Snippet> | null>(null);

  const fetchData = async () => {
    const [snippetData, userData] = await Promise.all([
      waSenderService.getSnippets(),
      waSenderService.getCurrentUser()
    ]);
    setSnippets(snippetData);
    setCurrentUser(userData);

    const saved = localStorage.getItem('wasender_config');
    if (saved) {
        try {
            const config = JSON.parse(saved);
            if (config.baseUrl) setApiUrl(config.baseUrl);
            if (config.token) setApiToken(config.token);
        } catch (e) {
            console.error("Error parsing saved config", e);
        }
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSaveSettings = () => {
    if (activeTab === 'api') {
        waSenderService.setCredentials(apiUrl, apiToken);
        alert('API Credentials Saved!');
        // Ideally show a toast notification instead of alert
    } else {
        alert('Settings Saved!');
    }
  };

  const handleSaveSnippet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSnippet?.title || !editingSnippet?.text) return;
    
    await waSenderService.saveSnippet(editingSnippet);
    await fetchData();
    setIsSnippetModalOpen(false);
    setEditingSnippet(null);
  };

  const handleDeleteSnippet = async (id: string) => {
    if (confirm('Are you sure you want to delete this snippet?')) {
      await waSenderService.deleteSnippet(id);
      await fetchData();
    }
  };

  const openEditSnippet = (snippet: Snippet) => {
    setEditingSnippet(snippet);
    setIsSnippetModalOpen(true);
  };

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-5xl mx-auto animate-in fade-in duration-500">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">System Configuration</h1>
          <p className="text-gray-500 dark:text-slate-400 text-sm">Fine-tune your messaging engine and integration layers.</p>
        </div>
        <div className="flex bg-gray-100 dark:bg-slate-900 p-1.5 rounded-2xl overflow-x-auto no-scrollbar whitespace-nowrap">
          {[
            { id: 'api', label: 'Core API', icon: Key },
            { id: 'ai', label: 'AI Settings', icon: Bot },
            { id: 'snippets', label: 'Snippets', icon: BookOpen },
            { id: 'team', label: 'Team', icon: Users },
            { id: 'webhooks', label: 'Webhooks', icon: Webhook },
          ].map(tab => (
            <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
                activeTab === tab.id 
                  ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-white shadow-md' 
                  : 'text-gray-500 hover:text-gray-700 dark:hover:text-slate-300'
              }`}
            >
              <tab.icon size={16} />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-6">
        {activeTab === 'snippets' && (
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-300 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold dark:text-white flex items-center gap-2">
                <BookOpen size={20} className="text-blue-600" />
                Message Snippets
              </h2>
              <button 
                onClick={() => { setEditingSnippet({}); setIsSnippetModalOpen(true); }}
                className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-blue-700 transition-all shadow-md"
              >
                <Plus size={16} /> Add Snippet
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {snippets.map(snippet => (
                <div key={snippet.id} className="bg-white dark:bg-slate-950 p-6 rounded-2xl border border-gray-200 dark:border-slate-900 group relative">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold dark:text-white text-sm">{snippet.title}</h3>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => openEditSnippet(snippet)} className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg">
                        <Edit3 size={14} />
                      </button>
                      <button onClick={() => handleDeleteSnippet(snippet.id)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 leading-relaxed">
                    {snippet.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'webhooks' && (
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
            <section className="bg-white dark:bg-slate-950 rounded-[32px] border border-gray-200 dark:border-slate-900 shadow-sm p-12 text-center">
              <div className="w-20 h-20 bg-blue-100 dark:bg-blue-900/20 text-blue-600 rounded-3xl flex items-center justify-center mx-auto mb-6 rotate-3">
                <Webhook size={40} />
              </div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Webhooks Configuration</h2>
              <p className="text-gray-500 dark:text-slate-400 max-w-md mx-auto mb-8">
                Configure incoming and outgoing webhook URLs here. This allows you to listen for new messages or trigger actions in third-party services.
              </p>
              <div className="flex justify-center gap-4">
                 <button className="px-6 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 dark:shadow-none">
                   Add Endpoint
                 </button>
              </div>
            </section>
          </div>
        )}

        {activeTab === 'ai' && (
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-300 space-y-6">
            <section className="bg-white dark:bg-slate-950 rounded-[32px] border border-gray-200 dark:border-slate-900 shadow-sm overflow-hidden">
              <div className="p-8 border-b border-gray-100 dark:border-slate-900 flex items-center gap-3 bg-gray-50/50 dark:bg-slate-900/50">
                <Cpu size={24} className="text-purple-600" />
                <div>
                   <h2 className="font-bold text-gray-900 dark:text-white text-lg">Gemini Intelligence Layer</h2>
                   <p className="text-xs text-gray-400">Manage how the AI interacts with your customers.</p>
                </div>
              </div>
              <div className="p-8 space-y-8">
                <div>
                   <div className="flex justify-between items-center mb-4">
                      <label className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                        <Sliders size={14} /> AI Voice Personality
                      </label>
                      <span className="text-xs font-bold text-purple-600">{tone > 70 ? 'Professional' : tone < 30 ? 'Empathetic' : 'Balanced'}</span>
                   </div>
                   <input 
                      type="range" min="0" max="100" value={tone} onChange={(e) => setTone(parseInt(e.target.value))}
                      className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-600" 
                   />
                </div>
              </div>
            </section>
          </div>
        )}

        {activeTab === 'api' && (
           <section className="bg-white dark:bg-slate-950 rounded-[32px] border border-gray-200 dark:border-slate-900 p-8 space-y-6">
              <div className="flex items-center gap-3 mb-2">
                <Key className="text-blue-600" />
                <h2 className="font-bold text-gray-900 dark:text-white text-lg">Credential Management</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">API Endpoint</label>
                  <input
                    type="text"
                    value={apiUrl}
                    onChange={(e) => setApiUrl(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-5 py-3 text-sm dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">Security Token</label>
                  <input
                    type="password"
                    value={apiToken}
                    onChange={(e) => setApiToken(e.target.value)}
                    placeholder="Enter your Bearer Token"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-5 py-3 text-sm dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>
           </section>
        )}

        <div className="flex flex-col sm:flex-row justify-end gap-3 pt-6 border-t border-gray-100 dark:border-slate-900">
          <button className="px-10 py-3.5 rounded-2xl text-sm font-bold text-gray-600 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-900 transition-all">Discard</button>
          <button
            onClick={handleSaveSettings}
            className="flex items-center justify-center gap-2 bg-blue-600 text-white px-12 py-3.5 rounded-2xl text-sm font-black hover:bg-blue-700 transition-all shadow-xl shadow-blue-200 dark:shadow-none"
          >
            <Save size={20} />
            Save Changes
          </button>
        </div>
      </div>

      {/* Snippet Modal */}
      {isSnippetModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsSnippetModalOpen(false)}></div>
          <div className="relative bg-white dark:bg-slate-900 w-full max-w-lg rounded-[32px] shadow-2xl overflow-hidden animate-in zoom-in duration-300">
            <div className="p-8 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 dark:bg-blue-900/20 text-blue-600 rounded-xl">
                  <FileText size={20} />
                </div>
                <h2 className="text-xl font-bold dark:text-white">{editingSnippet?.id ? 'Edit Snippet' : 'New Snippet'}</h2>
              </div>
              <button onClick={() => setIsSnippetModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={24} /></button>
            </div>
            <form onSubmit={handleSaveSnippet} className="p-8 space-y-6">
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Snippet Title</label>
                <input 
                  type="text"
                  required
                  placeholder="e.g. Welcome Message"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-3 text-sm dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                  value={editingSnippet?.title || ''}
                  onChange={e => setEditingSnippet({ ...editingSnippet, title: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Message Content</label>
                <textarea 
                  required
                  rows={5}
                  placeholder="The text that will be inserted..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-3 text-sm dark:text-white outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  value={editingSnippet?.text || ''}
                  onChange={e => setEditingSnippet({ ...editingSnippet, text: e.target.value })}
                />
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setIsSnippetModalOpen(false)} className="flex-1 py-3.5 text-sm font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-2xl transition-all">Cancel</button>
                <button type="submit" className="flex-1 py-3.5 bg-blue-600 text-white text-sm font-black rounded-2xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 dark:shadow-none uppercase tracking-widest">
                  {editingSnippet?.id ? 'Update Snippet' : 'Create Snippet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
