import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Users, UserPlus, Copy, LogOut, Check, Zap, Shield } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

interface Props {
  userName: string;
  squadId: string | null;
  onJoinSquad: (id: string) => void;
  onLeaveSquad: () => void;
  members: string[];
}

export default function SocialHub({ userName, squadId, onJoinSquad, onLeaveSquad, members }: Props) {
  const [inputSquad, setInputSquad] = useState('');
  const [copied, setCopied] = useState(false);

  const createSquad = () => {
    const newId = uuidv4().slice(0, 8).toUpperCase();
    onJoinSquad(newId);
  };

  const copyId = () => {
    if (squadId) {
      navigator.clipboard.writeText(squadId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-12 h-full flex flex-col pb-10">
      <div className="flex items-center gap-4">
        <Users className="text-sky-500 w-8 h-8" />
        <h2 className="text-3xl font-black uppercase tracking-tighter text-white">Squad Command</h2>
      </div>

      <div className="grid lg:grid-cols-2 gap-10">
        {/* Connection Panel */}
        <section className="sleek-card p-10 bg-slate-900/40">
           {!squadId ? (
             <div className="space-y-10">
               <div>
                 <h3 className="text-xl font-bold mb-2 uppercase italic tracking-tight">Form a Squad</h3>
                 <p className="text-slate-500 text-sm">Generate a tactical link and share it with your friends for synchronized missions.</p>
               </div>
               
               <button 
                onClick={createSquad}
                className="w-full py-5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl font-black uppercase tracking-[0.2em] text-xs flex items-center justify-center gap-3 transition-all active:scale-95 shadow-xl shadow-sky-600/20"
               >
                 <UserPlus className="w-4 h-4" /> Initialize New Squad
               </button>

               <div className="relative py-4">
                 <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-800"></div></div>
                 <div className="relative flex justify-center text-xs uppercase font-black tracking-widest text-slate-700 bg-slate-950 px-4">OR</div>
               </div>

               <div className="space-y-4">
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Intel: Paste squad ID here</p>
                  <div className="flex gap-4">
                    <input 
                      type="text" 
                      value={inputSquad}
                      onChange={(e) => setInputSquad(e.target.value.toUpperCase())}
                      placeholder="SQUAD-ID-000"
                      className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-6 py-4 outline-none focus:border-sky-500 font-bold uppercase placeholder:text-slate-800"
                    />
                    <button 
                      onClick={() => onJoinSquad(inputSquad)}
                      disabled={!inputSquad}
                      className="bg-white text-black px-8 rounded-xl font-black uppercase tracking-widest text-xs hover:bg-slate-200 transition-all disabled:opacity-20"
                    >
                      Sync
                    </button>
                  </div>
               </div>
             </div>
           ) : (
             <div className="space-y-10">
               <div className="flex items-center justify-between">
                 <div>
                    <h3 className="text-xl font-bold text-white uppercase tracking-tighter">Active Squad: <span className="text-sky-400 font-black">{squadId}</span></h3>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Status: Encrypted Link Active</p>
                 </div>
                 <button 
                  onClick={onLeaveSquad}
                  className="p-3 bg-red-500/10 text-red-500 rounded-xl border border-red-500/20 hover:bg-red-500/20 transition-all"
                  title="Abandon Mission"
                 >
                   <LogOut className="w-5 h-5" />
                 </button>
               </div>

               <button 
                onClick={copyId}
                className="w-full py-5 bg-slate-800 border border-slate-700 rounded-xl flex items-center justify-center gap-3 font-black text-[10px] uppercase tracking-[0.3em] hover:bg-slate-700 transition-all group"
               >
                 {copied ? <Check className="w-4 h-4 text-lime-400" /> : <Copy className="w-4 h-4 text-sky-400 group-hover:scale-110 transition-transform" />}
                 {copied ? 'ID Copied' : 'Share Squad Link'}
               </button>

               <div className="p-6 bg-sky-500/5 rounded-2xl border border-sky-500/10 flex items-start gap-4">
                 <Shield className="w-5 h-5 text-sky-400 shrink-0" />
                 <p className="text-[11px] text-slate-400 leading-relaxed font-medium">Any missions re-rolled by squad members will automatically update for everyone in the room. Stay synchronized.</p>
               </div>
             </div>
           )}
        </section>

        {/* Member Panel */}
        <section className="space-y-8 flex flex-col">
          <div className="flex items-center justify-between px-2">
            <h4 className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">Squad Roster</h4>
            <span className="text-[9px] font-black text-sky-400 px-2 py-1 bg-sky-500/10 rounded">{members.length} ACTIVE</span>
          </div>

          <div className="flex-1 space-y-4">
             {members.length > 0 ? (
               members.map((m, i) => (
                 <motion.div 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  key={m + i} 
                  className="sleek-card p-6 flex items-center gap-4 bg-slate-900/30"
                 >
                   <div className="w-10 h-10 bg-slate-800 rounded-xl border border-slate-700 flex items-center justify-center shadow-inner">
                     <Zap className="w-5 h-5 text-sky-400 fill-sky-400/20" />
                   </div>
                   <div className="flex-1">
                     <p className="text-sm font-black text-white uppercase tracking-tight">{m === userName ? 'YOU' : 'OPERATIVE'}</p>
                     <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{m === userName ? 'Squad Leader' : 'Remote Member'}</p>
                   </div>
                   <div className="w-2 h-2 bg-lime-400 rounded-full glow-blue" />
                 </motion.div>
               ))
             ) : (
                <div className="flex-1 flex flex-col items-center justify-center py-20 text-center space-y-4 opacity-50">
                  <Users className="w-12 h-12 text-slate-800" />
                  <p className="text-[10px] font-black text-slate-700 uppercase tracking-widest max-w-[200px]">Waiting for tactical recruitment...</p>
                </div>
             )}
          </div>
        </section>
      </div>
    </div>
  );
}
