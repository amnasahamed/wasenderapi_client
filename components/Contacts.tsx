
import React, { useState } from 'react';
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
  X
} from 'lucide-react';

const mockContacts = [
  { id: 1, name: 'Alex Johnson', number: '+1 234 567 8900', status: 'Customer', lastActive: '2 hours ago', totalSpent: '$450' },
  { id: 2, name: 'Sarah Parker', number: '+1 987 654 3210', status: 'VIP', lastActive: '5 mins ago', totalSpent: '$1,200' },
  { id: 3, name: 'Michael Chen', number: '+44 20 7123 4567', status: 'Prospect', lastActive: 'Yesterday', totalSpent: '$0' },
  { id: 4, name: 'Emma Wilson', number: '+61 2 9876 5432', status: 'Partner', lastActive: '3 days ago', totalSpent: '$2,400' },
];

const Contacts: React.FC = () => {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [showCampaignModal, setShowCampaignModal] = useState(false);

  const toggleSelect = (id: number) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const selectAll = () => {
    if (selectedIds.length === mockContacts.length) setSelectedIds([]);
    else setSelectedIds(mockContacts.map(c => c.id));
  };

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-[1400px] mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Contact Intelligence</h1>
          <p className="text-gray-500 text-sm">Synchronized profile data and audience segmentation.</p>
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50">
            <Upload size={18} /> Import
          </button>
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50">
            <Download size={18} /> Export
          </button>
          <button className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded-xl text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200">
            <UserPlus size={18} /> New Contact
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Quick Stats Sidebar */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm space-y-6">
            <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest">Segments</h2>
            <div className="space-y-2">
              {[
                { name: 'All Contacts', count: 1240, color: 'bg-blue-600' },
                { name: 'VIP Customers', count: 156, color: 'bg-orange-500' },
                { name: 'Inactive (30d)', count: 89, color: 'bg-red-500' },
                { name: 'New Prospects', count: 243, color: 'bg-green-500' }
              ].map(s => (
                <button key={s.name} className="w-full flex items-center justify-between p-3 rounded-2xl hover:bg-gray-50 text-left transition-colors group">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${s.color}`}></div>
                    <span className="text-sm font-bold text-gray-700">{s.name}</span>
                  </div>
                  <span className="text-xs font-black text-gray-400 group-hover:text-blue-600 transition-colors">{s.count}</span>
                </button>
              ))}
            </div>
            <button className="w-full py-3 border-2 border-dashed border-gray-200 rounded-2xl text-xs font-bold text-gray-400 hover:border-blue-400 hover:text-blue-600 transition-all">+ Create Segment</button>
          </div>

          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-6 rounded-3xl text-white shadow-xl shadow-blue-100">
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
        <div className="md:col-span-3 bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
          <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row gap-4 justify-between bg-gray-50/30">
            <div className="flex items-center gap-4 flex-1">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input 
                  type="text" 
                  placeholder="Search audience..." 
                  className="w-full bg-white border border-gray-200 rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-bold hover:bg-gray-50">
                <Filter size={16} /> Filter
              </button>
            </div>
            {selectedIds.length > 0 && (
              <div className="flex items-center gap-2 animate-in slide-in-from-right duration-300">
                <span className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-2 rounded-xl">{selectedIds.length} Selected</span>
                <button className="p-2 bg-white border border-gray-200 text-blue-600 rounded-xl hover:bg-blue-50"><Tag size={18} /></button>
                <button className="p-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700"><Send size={18} /></button>
              </div>
            )}
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="px-6 py-4 w-10">
                    <button onClick={selectAll} className="text-gray-400">
                      {selectedIds.length === mockContacts.length ? <CheckSquare className="text-blue-600" size={18} /> : <Square size={18} />}
                    </button>
                  </th>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Profile</th>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Connectivity</th>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Category</th>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">LTV</th>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {mockContacts.map((contact) => (
                  <tr key={contact.id} className={`hover:bg-gray-50/50 transition-colors group ${selectedIds.includes(contact.id) ? 'bg-blue-50/30' : ''}`}>
                    <td className="px-6 py-4">
                      <button onClick={() => toggleSelect(contact.id)} className="text-gray-400">
                        {selectedIds.includes(contact.id) ? <CheckSquare className="text-blue-600" size={18} /> : <Square size={18} />}
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-100 to-indigo-100 flex items-center justify-center text-blue-700 font-black text-sm">
                          {contact.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-900">{contact.name}</p>
                          <p className="text-[10px] text-gray-400 font-medium">{contact.number}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-1.5">
                          <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                          <span className="text-xs font-bold text-gray-700">Online</span>
                        </div>
                        <p className="text-[10px] text-gray-400">Last seen {contact.lastActive}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-[10px] font-black px-2 py-0.5 rounded-lg border uppercase tracking-wider ${
                        contact.status === 'VIP' ? 'bg-orange-50 text-orange-600 border-orange-100' :
                        contact.status === 'Customer' ? 'bg-blue-50 text-blue-600 border-blue-100' : 'bg-gray-50 text-gray-600 border-gray-100'
                      }`}>
                        {contact.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-black text-gray-900">{contact.totalSpent}</p>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all">
                          <MessageSquare size={18} />
                        </button>
                        <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-all">
                          <MoreHorizontal size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Campaign Placeholder Modal */}
      {showCampaignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm" onClick={() => setShowCampaignModal(false)}></div>
          <div className="relative bg-white w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in duration-300">
            <div className="p-8 border-b border-gray-100 flex items-center justify-between bg-blue-600 text-white">
              <div>
                <h2 className="text-xl font-bold">New Broadcast Campaign</h2>
                <p className="text-blue-100 text-sm">Targeting {selectedIds.length || 'All'} contacts</p>
              </div>
              <button onClick={() => setShowCampaignModal(false)} className="p-2 hover:bg-blue-500 rounded-full"><X size={24} /></button>
            </div>
            <div className="p-8 space-y-6">
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Campaign Template</label>
                <select className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500">
                  <option>Select a verified template...</option>
                  <option>Welcome Series - New Users</option>
                  <option>Seasonal Promo - 20% Off</option>
                  <option>Feedback Request</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Personalization Tags</label>
                <div className="flex gap-2">
                  {/* Fix: Wrapped literal template tags in strings to avoid shorthand property scoping errors in JSX */}
                  <span className="px-3 py-1 bg-gray-100 rounded-full text-xs font-bold text-gray-600">{"{{name}}"}</span>
                  <span className="px-3 py-1 bg-gray-100 rounded-full text-xs font-bold text-gray-600">{"{{order_id}}"}</span>
                  <span className="px-3 py-1 bg-gray-100 rounded-full text-xs font-bold text-gray-600">{"{{last_purchase}}"}</span>
                </div>
              </div>
              <div className="p-6 bg-blue-50 rounded-3xl border border-blue-100">
                <div className="flex items-center gap-3 mb-4">
                  <Zap className="text-blue-600" size={20} />
                  <p className="text-sm font-bold text-blue-900">Advanced Smart-Scheduling</p>
                </div>
                <p className="text-xs text-blue-700 leading-relaxed">We will automatically delay messages and randomize intervals to stay within WhatsApp's safety limits.</p>
              </div>
              <button className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black text-lg hover:bg-blue-700 shadow-xl shadow-blue-200 transition-all">Launch Campaign</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Contacts;
