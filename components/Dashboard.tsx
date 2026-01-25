
import React, { useState, useEffect } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { Link } from 'react-router-dom';
import { 
  Send, 
  CheckCircle, 
  Clock, 
  Zap, 
  ArrowUpRight,
  RefreshCcw,
  Smartphone,
  TrendingUp,
  AlertCircle,
  MoreHorizontal,
  Activity,
  Award,
  Terminal,
  Calendar
} from 'lucide-react';
import StatsCard from './StatsCard';
import { waSenderService } from '../services/waSenderService';
import { DashboardStats, Session } from '../types';

const data = [
  { name: '00:00', sent: 240, received: 140 },
  { name: '04:00', sent: 138, received: 221 },
  { name: '08:00', sent: 980, received: 529 },
  { name: '12:00', sent: 1390, received: 2000 },
  { name: '16:00', sent: 2480, received: 1181 },
  { name: '20:00', sent: 1380, received: 900 },
  { name: '23:59', sent: 430, received: 300 },
];

const heatmapData = [
  { day: 'Mon', h: [1, 2, 5, 8, 3, 2] },
  { day: 'Tue', h: [2, 3, 6, 9, 4, 3] },
  { day: 'Wed', h: [3, 4, 7, 10, 5, 4] },
  { day: 'Thu', h: [2, 5, 8, 9, 6, 2] },
  { day: 'Fri', h: [4, 6, 9, 10, 8, 5] },
  { day: 'Sat', h: [3, 4, 6, 7, 4, 3] },
  { day: 'Sun', h: [5, 7, 8, 9, 7, 4] },
];

const sentimentData = [
  { name: 'Positive', value: 65, color: '#10b981' },
  { name: 'Neutral', value: 25, color: '#94a3b8' },
  { name: 'Negative', value: 10, color: '#ef4444' },
];

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [s, sess] = await Promise.all([
          waSenderService.getStats(),
          waSenderService.getSessions()
        ]);
        setStats(s);
        setSessions(sess);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="p-8 flex items-center justify-center min-h-screen text-gray-500 animate-pulse">Syncing Engine...</div>;

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-[1600px] mx-auto animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight flex items-center gap-2">
            Operations Console
            <span className="bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-widest border border-green-200 dark:border-green-800 animate-pulse">Live Stream</span>
          </h1>
          <p className="text-gray-500 dark:text-slate-400 text-sm">Automated intelligence and system throughput monitoring (24/7 Operations).</p>
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 px-4 py-2.5 rounded-xl text-sm font-bold text-gray-600 dark:text-slate-300 hover:bg-gray-50 transition-all shadow-sm">
            <Calendar size={16} className="text-blue-600" />
            Full Week View
          </button>
          <button className="bg-blue-600 text-white px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 dark:shadow-none">
            System Report
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <StatsCard title="Total Volume" value={stats?.totalMessages.toLocaleString() || 0} change="+12%" trend="up" icon={Send} iconColor="bg-blue-600" />
        <StatsCard title="Node Status" value="Healthy" change="100%" trend="up" icon={Activity} iconColor="bg-yellow-500" />
        <StatsCard title="Engagement" value="82%" change="+5%" trend="up" icon={CheckCircle} iconColor="bg-green-600" />
        <StatsCard title="MTTA" value={stats?.avgResponseTime || '--'} change="-2m" trend="down" icon={Clock} iconColor="bg-purple-600" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Main Chart */}
        <div className="xl:col-span-8 bg-white dark:bg-slate-950 p-8 rounded-[32px] border border-gray-200 dark:border-slate-900 shadow-sm relative group overflow-hidden transition-all hover:border-blue-200">
          <div className="flex items-center justify-between mb-10">
            <div>
               <h2 className="text-lg font-bold dark:text-white">Throughput Analysis</h2>
               <p className="text-xs text-gray-400">Message delivery frequency across active sessions (Real-time).</p>
            </div>
            <div className="flex gap-4">
              <span className="flex items-center gap-1.5 text-xs text-gray-400 font-medium">
                <span className="w-2.5 h-2.5 bg-blue-500 rounded-full"></span> Sent
              </span>
              <span className="flex items-center gap-1.5 text-xs text-gray-400 font-medium">
                <span className="w-2.5 h-2.5 bg-green-500 rounded-full"></span> Received
              </span>
            </div>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorSent" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorRec" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 11}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 11}} />
                <Tooltip contentStyle={{borderRadius: '20px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', background: '#1e293b', color: '#fff'}} />
                <Area type="monotone" dataKey="sent" stroke="#3b82f6" strokeWidth={4} fillOpacity={1} fill="url(#colorSent)" />
                <Area type="monotone" dataKey="received" stroke="#10b981" strokeWidth={4} fillOpacity={1} fill="url(#colorRec)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sentiment & Heatmap */}
        <div className="xl:col-span-4 space-y-6">
          <div className="bg-white dark:bg-slate-950 p-8 rounded-[32px] border border-gray-200 dark:border-slate-900 shadow-sm h-full hover:border-blue-200 transition-all">
            <h2 className="text-lg font-bold mb-8 flex items-center gap-2 dark:text-white">
              7-Day Peak Traffic Density
              <AlertCircle size={16} className="text-gray-400" />
            </h2>
            <div className="space-y-3">
              {heatmapData.map((d, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className={`text-[10px] font-black w-8 uppercase ${['Sat', 'Sun'].includes(d.day) ? 'text-blue-500' : 'text-gray-400'}`}>
                    {d.day}
                  </span>
                  <div className="flex-1 flex gap-1 h-4">
                    {d.h.map((v, j) => (
                      <div key={j} className="flex-1 rounded-sm transition-all hover:scale-110" title={`Load Level: ${v}/10`} style={{ 
                        backgroundColor: v > 8 ? '#3b82f6' : v > 5 ? '#93c5fd' : v > 2 ? '#dbeafe' : '#f8fafc'
                      }}></div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-8 pt-8 border-t border-gray-100 dark:border-slate-900">
               <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold dark:text-white">Operational Event Logs</h3>
                  <button className="text-[10px] text-blue-600 font-bold uppercase tracking-wider">Clear</button>
               </div>
               <div className="bg-slate-950 rounded-2xl p-4 font-mono text-[10px] text-green-400 h-40 overflow-y-auto custom-scrollbar">
                  <p className="opacity-50">[09:44:01] WA_ENGINE_CONNECTED</p>
                  <p>[09:44:12] Webhook received: on_message</p>
                  <p className="text-blue-400">[09:44:15] Gemini Intelligence started processing...</p>
                  <p>[09:44:17] 200 OK: message_delivered</p>
                  <p className="text-yellow-400">[09:45:00] Low battery alert on Node #1</p>
                  <p className="text-blue-300">[10:00:00] Sunday Traffic Peak Detected</p>
                  <p className="animate-pulse">_</p>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
