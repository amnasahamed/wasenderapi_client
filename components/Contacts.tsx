
import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  UserPlus, 
  MoreHorizontal, 
  MessageSquare, 
  Download, 
  Upload, 
  Send, 
  CheckSquare,
  Square,
  Tag,
  Zap,
  X,
  Ban,
  Unlock
} from 'lucide-react';
import { waSenderService } from '../services/waSenderService';

const Contacts: React.FC = () => {
  const [contacts, setContacts] = useState<any[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showCampaignModal, setShowCampaignModal] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchContacts = async () => {
      setLoading(true);
      const data = await waSenderService.getContacts();
      setContacts(data);
      setLoading(false);
  };

  useEffect(() => {
      fetchContacts();
  }, []);

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const selectAll = () => {
    if (selectedIds.length === contacts.length) setSelectedIds([]);
    else setSelectedIds(contacts.map(c => c.phone_number || c.id));
  };

  const handleBlock = async (phone: string) => {
      if (confirm(`Block ${phone}?`)) {
          await waSenderService.blockContact(phone);
          alert("Contact blocked.");
          // Ideally refresh or update local state to reflect status if API supported status field
      }
  };

  const handleUnblock = async (phone: string) => {
      await waSenderService.unblockContact(phone);
      alert("Contact unblocked.");
  };

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-[1400px] mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">Contact Intelligence</h1>
          <p className="text-gray-500 dark:text-slate-400 text-sm">Synchronized profile data and audience segmentation.</p>
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 dark:border-slate-800 rounded-xl text-sm font-bold text-gray-600 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-900">
            <Upload size={18} /> Import
          </button>
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 dark:border-slate-800 rounded-xl text-sm font-bold text-gray-600 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-900">
            <Download size={18} /> Export
          </button>
          <button className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded-xl text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 dark:shadow-none">
            <UserPlus size={18} /> New Contact
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Quick Stats Sidebar */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-950 p-6 rounded-3xl border border-gray-200 dark:border-slate-900 shadow-sm space-y-6">
            <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest">Segments</h2>
            <div className="space-y-2">
              {[
                { name: 'All Contacts', count: contacts.length, color: 'bg-blue-600' },
                { name: 'VIP Customers', count: 0, color: 'bg-orange-500' }, // Mock count
                { name: 'Inactive (30d)', count: 0, color: 'bg-red-500' },
                { name: 'New Prospects', count: 0, color: 'bg-green-500' }
              ].map(s => (
                <button key={s.name} className="w-full flex items-center justify-between p-3 rounded-2xl hover:bg-gray-50 dark:hover:bg-slate-900 text-left transition-colors group">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${s.color}`}></div>
                    <span className="text-sm font-bold text-gray-700 dark:text-slate-300">{s.name}</span>
                  </div>
                  <span className="text-xs font-black text-gray-400 group-hover:text-blue-600 transition-colors">{s.count}</span>
                </button>
              ))}
            </div>
            <button className="w-full py-3 border-2 border-dashed border-gray-200 dark:border-slate-800 rounded-2xl text-xs font-bold text-gray-400 hover:border-blue-400 hover:text-blue-600 transition-all">+ Create Segment</button>
          </div>

          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-6 rounded-3xl text-white shadow-xl shadow-blue-100 dark:shadow-none">
            <Zap className="mb-4" />
            <h3 className="text-lg font-bold mb-2">Campaign Broadcast</h3>
            <p className="text-xs text-blue-100 leading-relaxed mb-6">Send personalized messages to thousands of customers instantly with anti-ban protection.</p>
            <button 
              onClick={() => setShowCampaignModal(true)}
              className="w-full py-3 bg-white text-blue-600 rounded-2xl text-sm font-black hover:bg-blue-50 transition-all"
            >
              Start Campaign
            </button>
          </div>
        </div>

        {/* Contacts Table */}
        <div className="md:col-span-3 bg-white dark:bg-slate-950 rounded-3xl border border-gray-200 dark:border-slate-900 shadow-sm overflow-hidden flex flex-col">
          <div className="p-4 border-b border-gray-100 dark:border-slate-900 flex flex-col sm:flex-row gap-4 justify-between bg-gray-50/30 dark:bg-slate-900/30">
            <div className="flex items-center gap-4 flex-1">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input 
                  type="text" 
                  placeholder="Search audience..." 
                  className="w-full bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl pl-10 pr-4 py-2 text-sm dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl text-sm font-bold dark:text-white hover:bg-gray-50 dark:hover:bg-slate-800">
                <Filter size={16} /> Filter
              </button>
            </div>
            {selectedIds.length > 0 && (
              <div className="flex items-center gap-2 animate-in slide-in-from-right duration-300">
                <span className="text-xs font-bold text-blue-600 bg-blue-50 dark:bg-blue-900/20 px-3 py-2 rounded-xl">{selectedIds.length} Selected</span>
                <button className="p-2 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 text-blue-600 rounded-xl hover:bg-blue-50 dark:hover:bg-blue-900/20"><Tag size={18} /></button>
                <button className="p-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700"><Send size={18} /></button>
              </div>
            )}
          </div>

          <div className="overflow-x-auto flex-1">
            {loading ? (
                <div className="p-8 text-center text-gray-500 animate-pulse">Loading contacts...</div>
            ) : (
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-gray-100 dark:border-slate-900">
                      <th className="px-6 py-4 w-10">
                        <button onClick={selectAll} className="text-gray-400">
                          {selectedIds.length === contacts.length && contacts.length > 0 ? <CheckSquare className="text-blue-600" size={18} /> : <Square size={18} />}
                        </button>
                      </th>
                      <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Profile</th>
                      <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Number</th>
                      <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Status</th>
                      <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 dark:divide-slate-900">
                    {contacts.length === 0 && (
                        <tr><td colSpan={5} className="p-8 text-center text-gray-500">No contacts found</td></tr>
                    )}
                    {contacts.map((contact) => (
                      <tr key={contact.phone_number || contact.id} className={`hover:bg-gray-50/50 dark:hover:bg-slate-900/50 transition-colors group ${selectedIds.includes(contact.phone_number || contact.id) ? 'bg-blue-50/30 dark:bg-blue-900/10' : ''}`}>
                        <td className="px-6 py-4">
                          <button onClick={() => toggleSelect(contact.phone_number || contact.id)} className="text-gray-400">
                            {selectedIds.includes(contact.phone_number || contact.id) ? <CheckSquare className="text-blue-600" size={18} /> : <Square size={18} />}
                          </button>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <img src={contact.profile_picture_url || 'https://via.placeholder.com/40'} className="w-10 h-10 rounded-2xl" alt="Profile" />
                            <div>
                              <p className="text-sm font-bold text-gray-900 dark:text-white">{contact.name || 'Unknown'}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-xs font-mono text-gray-500 dark:text-slate-400">{contact.phone_number || contact.id}</p>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded-lg border uppercase tracking-wider bg-gray-50 dark:bg-slate-900 text-gray-600 dark:text-slate-400 border-gray-100 dark:border-slate-800`}>
                            {contact.status || 'Active'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                                onClick={() => handleUnblock(contact.phone_number || contact.id)}
                                className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-xl transition-all"
                                title="Unblock"
                            >
                              <Unlock size={18} />
                            </button>
                            <button
                                onClick={() => handleBlock(contact.phone_number || contact.id)}
                                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all"
                                title="Block"
                            >
                              <Ban size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
            )}
          </div>
        </div>
      </div>

      {/* Campaign Placeholder Modal */}
      {showCampaignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm" onClick={() => setShowCampaignModal(false)}></div>
          <div className="relative bg-white dark:bg-slate-900 w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in duration-300">
            <div className="p-8 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between bg-blue-600 text-white">
              <div>
                <h2 className="text-xl font-bold">New Broadcast Campaign</h2>
                <p className="text-blue-100 text-sm">Targeting {selectedIds.length || 'All'} contacts</p>
              </div>
              <button onClick={() => setShowCampaignModal(false)} className="p-2 hover:bg-blue-500 rounded-full"><X size={24} /></button>
            </div>
            <div className="p-8 space-y-6">
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Campaign Template</label>
                <select className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-2xl px-4 py-3 text-sm dark:text-white focus:ring-2 focus:ring-blue-500">
                  <option>Select a verified template...</option>
                  <option>Welcome Series - New Users</option>
                  <option>Seasonal Promo - 20% Off</option>
                  <option>Feedback Request</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Personalization Tags</label>
                <div className="flex gap-2">
                  <span className="px-3 py-1 bg-gray-100 dark:bg-slate-800 rounded-full text-xs font-bold text-gray-600 dark:text-slate-400">{"{{name}}"}</span>
                  <span className="px-3 py-1 bg-gray-100 dark:bg-slate-800 rounded-full text-xs font-bold text-gray-600 dark:text-slate-400">{"{{order_id}}"}</span>
                  <span className="px-3 py-1 bg-gray-100 dark:bg-slate-800 rounded-full text-xs font-bold text-gray-600 dark:text-slate-400">{"{{last_purchase}}"}</span>
                </div>
              </div>
              <div className="p-6 bg-blue-50 dark:bg-blue-900/10 rounded-3xl border border-blue-100 dark:border-blue-900/30">
                <div className="flex items-center gap-3 mb-4">
                  <Zap className="text-blue-600 dark:text-blue-400" size={20} />
                  <p className="text-sm font-bold text-blue-900 dark:text-blue-300">Advanced Smart-Scheduling</p>
                </div>
                <p className="text-xs text-blue-700 dark:text-blue-400 leading-relaxed">We will automatically delay messages and randomize intervals to stay within WhatsApp's safety limits.</p>
              </div>
              <button className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black text-lg hover:bg-blue-700 shadow-xl shadow-blue-200 dark:shadow-none transition-all">Launch Campaign</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Contacts;
