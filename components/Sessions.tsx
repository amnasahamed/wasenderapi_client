
import React, { useState, useEffect } from 'react';
import { 
  Smartphone, 
  Plus, 
  RefreshCw, 
  Trash2, 
  ShieldCheck, 
  QrCode, 
  ShieldOff, 
  Power, 
  PowerOff, 
  AlertTriangle,
  X,
  Battery,
  Wifi,
  MoreVertical,
  Edit3,
  Monitor
} from 'lucide-react';
import { waSenderService } from '../services/waSenderService';
import { Session, User, UserRole } from '../types';

const Sessions: React.FC = () => {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // Confirmation Modal State
  const [confirmModal, setConfirmModal] = useState<{
    show: boolean;
    type: 'disconnect' | 'delete' | 'restart';
    sessionId: string | null;
    sessionName: string;
  }>({ show: false, type: 'disconnect', sessionId: null, sessionName: '' });

  // Rename Modal State
  const [renameModal, setRenameModal] = useState<{
    show: boolean;
    sessionId: string;
    name: string;
  } | null>(null);

  const [processingId, setProcessingId] = useState<string | null>(null);

  const fetchData = async () => {
    const [sessData, userData] = await Promise.all([
      waSenderService.getSessions(),
      waSenderService.getCurrentUser()
    ]);
    setSessions(sessData);
    setCurrentUser(userData);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const isAdmin = currentUser?.role === UserRole.ADMIN;

  const handleCreateSession = async () => {
      const name = prompt("Enter session name (e.g. Sales Team):");
      if (name) {
          setLoading(true);
          await waSenderService.createSession(name);
          await fetchData();
          setLoading(false);
      }
  };

  const handleAction = async (type: 'connect' | 'disconnect' | 'restart' | 'delete', session: Session) => {
    if (type === 'disconnect' || type === 'delete') {
      setConfirmModal({
        show: true,
        type: type as any,
        sessionId: session.id,
        sessionName: session.name
      });
      return;
    }
    
    executeAction(type, session.id);
  };

  const handleRename = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renameModal) return;
    setProcessingId(renameModal.sessionId);
    await waSenderService.updateSession(renameModal.sessionId, { name: renameModal.name });
    await fetchData();
    setProcessingId(null);
    setRenameModal(null);
  };

  const executeAction = async (type: string, id: string) => {
    setProcessingId(id);
    
    try {
        if (type === 'delete') {
            await waSenderService.deleteSession(id);
        } else if (type === 'disconnect') {
            await waSenderService.disconnectSession(id);
        } else if (type === 'connect') {
            await waSenderService.connectSession(id);
        } else if (type === 'restart') {
            await waSenderService.restartSession(id);
        }

        await fetchData();
    } catch (error) {
        console.error("Action failed", error);
        alert("Action failed. Please check console and API settings.");
    }

    setProcessingId(null);
    setConfirmModal({ ...confirmModal, show: false });
  };

  if (loading) return <div className="p-8 flex items-center justify-center min-h-[400px] text-gray-500 animate-pulse">Loading secure instances...</div>;

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-7xl mx-auto animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">Infrastructure Node Manager</h1>
          <p className="text-gray-500 dark:text-slate-400 text-sm">Monitor and control your WhatsApp API instances.</p>
        </div>
        {isAdmin && (
          <button
            onClick={handleCreateSession}
            className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-2xl text-sm font-black hover:bg-blue-700 transition-all shadow-xl shadow-blue-200 dark:shadow-none"
          >
            <Plus size={20} />
            Provision New Node
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {sessions.map((session) => (
          <div key={session.id} className="bg-white dark:bg-slate-950 rounded-[32px] border border-gray-200 dark:border-slate-900 shadow-sm overflow-hidden group hover:shadow-xl hover:border-blue-200 transition-all duration-300 relative">
            {processingId === session.id && (
              <div className="absolute inset-0 bg-white/60 dark:bg-slate-950/60 backdrop-blur-sm z-30 flex items-center justify-center">
                <RefreshCw className="animate-spin text-blue-600" size={32} />
              </div>
            )}
            
            <div className="p-8">
              <div className="flex justify-between items-start mb-6">
                <div className={`p-4 rounded-2xl ${
                  session.status === 'connected' 
                    ? 'bg-green-100 dark:bg-green-900/20 text-green-600' 
                    : 'bg-slate-100 dark:bg-slate-900 text-slate-400'
                }`}>
                  <Smartphone size={28} />
                </div>
                <div className="flex flex-col items-end gap-2">
                  <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                    session.status === 'connected' 
                      ? 'bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800' 
                      : 'bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800'
                  }`}>
                    {session.status}
                  </div>
                </div>
              </div>
              
              <div className="mb-8 flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">{session.name}</h3>
                  <p className="text-sm font-mono text-gray-500 dark:text-slate-400">{session.number}</p>
                </div>
                {isAdmin && (
                  <button 
                    onClick={() => setRenameModal({ sessionId: session.id, name: session.name, show: true })}
                    className="p-2 text-slate-400 hover:text-blue-600 transition-colors"
                  >
                    <Edit3 size={16} />
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between pt-6 border-t border-gray-100 dark:border-slate-900">
                {isAdmin ? (
                  <>
                    <div className="flex gap-1">
                      <button 
                        onClick={() => handleAction('restart', session)}
                        className="p-2.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-xl transition-all"
                        title="Restart Instance"
                      >
                        <RefreshCw size={18} />
                      </button>
                      <button 
                        onClick={() => handleAction('delete', session)}
                        className="p-2.5 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all"
                        title="Delete Instance"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                    {session.status === 'connected' ? (
                      <button 
                        onClick={() => handleAction('disconnect', session)}
                        className="flex items-center gap-2 px-4 py-2 bg-red-50 dark:bg-red-900/10 text-red-600 dark:text-red-400 text-xs font-black rounded-xl hover:bg-red-100 transition-all uppercase tracking-widest"
                      >
                        <PowerOff size={14} /> Kill
                      </button>
                    ) : (
                      <button 
                        onClick={() => handleAction('connect', session)}
                        className="flex items-center gap-2 px-4 py-2 bg-green-50 dark:bg-green-900/10 text-green-600 dark:text-green-400 text-xs font-black rounded-xl hover:bg-green-100 transition-all uppercase tracking-widest"
                      >
                        <Power size={14} /> Boot
                      </button>
                    )}
                  </>
                ) : (
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
                    <ShieldCheck size={16} className={session.status === 'connected' ? 'text-green-500' : 'text-slate-300'} />
                    Managed by Cluster Admin
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Confirmation Modal */}
      {confirmModal.show && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200" onClick={() => setConfirmModal({ ...confirmModal, show: false })}></div>
          <div className="relative bg-white dark:bg-slate-900 w-full max-w-md rounded-[32px] shadow-2xl overflow-hidden animate-in zoom-in duration-300 border border-slate-200 dark:border-slate-800">
            <div className="p-8">
              <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 text-red-600 rounded-2xl flex items-center justify-center mb-6">
                <AlertTriangle size={32} />
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                {confirmModal.type === 'delete' ? 'Destroy Instance?' : 'Terminate Session?'}
              </h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed mb-8">
                You are about to {confirmModal.type === 'delete' ? 'permanently remove' : 'disconnect'} <strong>{confirmModal.sessionName}</strong>.
              </p>
              <div className="flex gap-3">
                <button 
                  onClick={() => setConfirmModal({ ...confirmModal, show: false })}
                  className="flex-1 py-3 text-sm font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-2xl transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => confirmModal.sessionId && executeAction(confirmModal.type, confirmModal.sessionId)}
                  className="flex-1 py-3 bg-red-600 text-white text-sm font-black rounded-2xl hover:bg-red-700 transition-all shadow-lg shadow-red-200 dark:shadow-none uppercase tracking-widest"
                >
                  Confirm
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Rename Modal */}
      {renameModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setRenameModal(null)}></div>
          <div className="relative bg-white dark:bg-slate-900 w-full max-w-sm rounded-[32px] shadow-2xl overflow-hidden animate-in zoom-in duration-300">
            <div className="p-8 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between">
              <h2 className="text-xl font-bold dark:text-white">Rename Node</h2>
              <button onClick={() => setRenameModal(null)} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
            </div>
            <form onSubmit={handleRename} className="p-8 space-y-6">
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Node Alias</label>
                <input 
                  type="text"
                  required
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-3 text-sm dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                  value={renameModal.name}
                  onChange={e => setRenameModal({ ...renameModal, name: e.target.value })}
                />
              </div>
              <button type="submit" className="w-full py-3.5 bg-blue-600 text-white text-sm font-black rounded-2xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 dark:shadow-none uppercase tracking-widest">
                Save Changes
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sessions;
