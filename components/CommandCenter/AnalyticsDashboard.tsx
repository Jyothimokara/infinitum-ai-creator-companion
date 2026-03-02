
import React, { useMemo } from 'react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  LineChart, Line, AreaChart, Area
} from 'recharts';
import { ContentPiece, ContentStage, Platform } from '../../types';
import { TrendingUp, Clock, Target, Layers } from 'lucide-react';

interface AnalyticsDashboardProps {
  pieces: ContentPiece[];
}

const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ pieces }) => {
  // Fixed missing useMemo import
  const platformStats = useMemo(() => {
    const stats: Record<string, number> = {};
    pieces.forEach(p => {
      p.platforms.forEach(plt => {
        stats[plt] = (stats[plt] || 0) + 1;
      });
    });
    return Object.entries(stats).map(([name, value]) => ({ name, value }));
  }, [pieces]);

  // Fix: Corrected stage names to lowercase to match ContentStage type from types.ts
  const stageStats = useMemo(() => {
    const STAGES: ContentStage[] = ['idea', 'outline', 'writing', 'design', 'film', 'edit', 'publish'];
    return STAGES.map(s => ({
      name: s.charAt(0).toUpperCase() + s.slice(1),
      count: pieces.filter(p => p.stage === s).length
    }));
  }, [pieces]);

  const COLORS = ['#6366f1', '#a855f7', '#ec4899', '#f43f5e', '#fbbf24', '#10b981', '#38bdf8'];

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Projects', value: pieces.length, icon: Layers, color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
          // Fix: Updated stage comparison to 'publish' (lowercase)
          { label: 'Published This Month', value: pieces.filter(p => p.stage === 'publish').length, icon: TrendingUp, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
          { label: 'Avg. Content Cycle', value: '4.2 Days', icon: Clock, color: 'text-amber-400', bg: 'bg-amber-500/10' },
          { label: 'On-Track Rate', value: '88%', icon: Target, color: 'text-rose-400', bg: 'bg-rose-500/10' },
        ].map((stat, i) => (
          <div key={i} className="glass p-6 rounded-3xl border border-slate-800/50">
            <div className={`w-10 h-10 rounded-2xl ${stat.bg} ${stat.color} flex items-center justify-center mb-4`}>
              <stat.icon size={20} />
            </div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">{stat.label}</p>
            <h4 className="text-2xl font-bold text-white">{stat.value}</h4>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass p-8 rounded-3xl border border-slate-800/50">
          <h3 className="text-lg font-bold text-white mb-8">Content Funnel Efficiency</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stageStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="name" stroke="#475569" fontSize={10} axisLine={false} tickLine={false} />
                <YAxis stroke="#475569" fontSize={10} axisLine={false} tickLine={false} />
                <Tooltip 
                  cursor={{ fill: '#ffffff05' }}
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                />
                <Bar dataKey="count" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass p-8 rounded-3xl border border-slate-800/50">
          <h3 className="text-lg font-bold text-white mb-8">Platform Mix</h3>
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={platformStats}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {platformStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-2">
            {platformStats.map((item, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }}></div>
                <span className="text-[10px] font-bold text-slate-400 uppercase">{item.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;
