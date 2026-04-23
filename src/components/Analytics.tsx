import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  Cell 
} from 'recharts';
import { motion } from 'motion/react';
import { TrendingUp, Award, Calendar } from 'lucide-react';
import { type FavoriteActivity } from '../lib/utils';

interface Props {
  favorites: FavoriteActivity[];
}

export default function Analytics({ favorites }: Props) {
  const getChartData = () => {
    const categories: Record<string, number> = {};
    favorites.forEach(f => {
      categories[f.category] = (categories[f.category] || 0) + 1;
    });
    return Object.entries(categories).map(([name, value]) => ({ name, value }));
  };

  const data = getChartData();
  const colors = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#06b6d4', '#a855f7'];

  return (
    <div className="space-y-12 h-full flex flex-col pb-10">
      <div className="flex items-center gap-4">
        <TrendingUp className="text-sky-500 w-8 h-8" />
        <h2 className="text-3xl font-black uppercase tracking-tighter text-white">Activity Lab</h2>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10 shrink-0">
        <div className="sleek-card p-10 lg:col-span-2 bg-slate-900/40">
          <div className="flex justify-between items-center mb-12">
            <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] flex items-center gap-3">
              <Calendar className="w-4 h-4" />
              Engagement Metrics
            </h4>
            <span className="text-[10px] font-black text-lime-400 bg-lime-400/10 px-3 py-1.5 rounded-lg border border-lime-400/20">
              UP 12% THIS MONTH
            </span>
          </div>

          <div className="h-[250px] w-full">
            {data.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <XAxis 
                    dataKey="name" 
                    stroke="#475569" 
                    fontSize={10} 
                    tickLine={false} 
                    axisLine={false}
                    dy={15}
                    className="font-black uppercase tracking-widest"
                  />
                  <Tooltip 
                    cursor={{ fill: 'rgba(255,255,255,0.02)' }}
                    contentStyle={{ backgroundColor: '#020617', border: '1px solid #1e293b', borderRadius: '12px', boxShadow: '0 20px 50px rgba(0,0,0,0.5)', fontSize: '10px', color: '#fff' }}
                    itemStyle={{ fontWeight: '900', color: '#38bdf8' }}
                  />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={50}>
                    {data.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-600 uppercase font-black tracking-[0.2em] text-xs">
                Log breakthroughs to build data profile
              </div>
            )}
          </div>
        </div>

        <div className="space-y-8">
          <div className="sleek-card p-10 bg-slate-100 text-black border-none shadow-[0_20px_60px_-15px_rgba(255,255,255,0.1)]">
            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Total Solved</h3>
            <p className="text-7xl font-black tracking-tighter text-black leading-none">0{favorites.length}</p>
          </div>
          <div className="sleek-card p-10 flex flex-col justify-between border-slate-800">
            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6">Peak Vibe</h3>
            {data.length > 0 ? (
              <div className="flex items-center gap-5">
                <div className="bg-sky-500/10 p-4 rounded-2xl border border-sky-500/20">
                  <Award className="text-sky-400 w-8 h-8" />
                </div>
                <div>
                  <p className="text-2xl font-black text-white truncate tracking-tight uppercase leading-none mb-1">{[...data].sort((a,b) => b.value - a.value)[0].name}</p>
                  <p className="text-[9px] text-slate-500 uppercase tracking-[0.2em] font-black">Status: Mastered</p>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-600 font-black uppercase tracking-widest">Scanning data...</p>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-8 flex-1 min-h-0 flex flex-col">
        <h3 className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">Recent Decryptions</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8 overflow-y-auto custom-scrollbar pr-4 py-4">
          {favorites.length > 0 ? (
            favorites.slice(-6).reverse().map((f, i) => (
              <motion.div 
                key={f.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-slate-900 shadow-2xl p-6 rounded-2xl border border-slate-800 hover:border-sky-500/30 transition-all cursor-default group"
              >
                <div className="flex justify-between items-start mb-4">
                  <span className="text-[9px] font-black text-sky-400 uppercase tracking-widest px-2.5 py-1.5 bg-sky-500/10 rounded border border-sky-500/20">{f.category}</span>
                  <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">{new Date(f.savedAt).toLocaleDateString()}</span>
                </div>
                <h4 className="font-black text-slate-200 text-sm group-hover:text-white transition-colors">{f.title}</h4>
              </motion.div>
            ))
          ) : (
            <p className="text-slate-600 text-xs font-black uppercase tracking-widest col-span-full py-10 text-center">No recent Breakthroughs logged in history</p>
          )}
        </div>
      </div>
    </div>
  );
}
