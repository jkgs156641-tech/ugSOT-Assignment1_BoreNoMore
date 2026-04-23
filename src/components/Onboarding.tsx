import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { User, Sparkles, Heart, ChevronRight, Zap } from 'lucide-react';
import type { UserPreferences } from '../lib/utils';

interface Props {
  onComplete: (prefs: UserPreferences) => void;
}

export default function Onboarding({ onComplete }: Props) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [hobbies, setHobbies] = useState<string[]>([]);
  const [customHobby, setCustomHobby] = useState('');

  const commonHobbies = [
    'Gaming', 'Coding', 'Skating', 'Drawing', 'Music', 
    'Sports', 'Fitness', 'Reading', 'Cooking', 'Dancing', 'Nature'
  ];

  const toggleHobby = (hobby: string) => {
    setHobbies(prev => 
      prev.includes(hobby) ? prev.filter(h => h !== hobby) : [...prev, hobby]
    );
  };

  const next = () => {
    if (step === 2) {
      onComplete({ name, hobbies, interests: hobbies, onboarded: true });
    } else {
      setStep(step + 1);
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-slate-950 p-6 z-50">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(56,189,248,0.05)_0%,transparent_50%)]" />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-slate-900/80 border border-slate-800 p-10 rounded-[2rem] w-full max-w-md shadow-2xl relative overflow-hidden backdrop-blur-xl"
      >
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-sky-500/10 rounded-full blur-3xl" />

        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div
              key="step0"
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -20, opacity: 0 }}
              className="space-y-8"
            >
              <div className="w-14 h-14 bg-sky-500 rounded-2xl flex items-center justify-center shadow-xl shadow-sky-500/20">
                <Zap className="text-white w-8 h-8 fill-white" />
              </div>
              <div>
                <h1 className="text-4xl font-black tracking-tighter uppercase mb-2">Identify Yourself</h1>
                <p className="text-slate-500 font-bold text-xs uppercase tracking-widest">Initial System Setup</p>
              </div>
              <div className="space-y-2">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter alias..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-6 py-4 outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-500/10 transition-all font-bold text-white placeholder:text-slate-700"
                />
              </div>
              <button
                disabled={!name.trim()}
                onClick={next}
                className="w-full py-5 bg-white text-black hover:bg-slate-200 disabled:opacity-20 rounded-xl font-black uppercase tracking-[0.2em] text-xs flex items-center justify-center gap-2 group transition-all translate-y-0 active:scale-95"
              >
                Initialize
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -20, opacity: 0 }}
              className="space-y-8"
            >
              <div>
                <h1 className="text-4xl font-black tracking-tighter uppercase mb-2">Vibe Scan</h1>
                <p className="text-slate-500 font-bold text-xs uppercase tracking-widest px-1">Select at least 2 protocols</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {commonHobbies.map(hobby => (
                  <button
                    key={hobby}
                    onClick={() => toggleHobby(hobby)}
                    className={`px-4 py-2.5 rounded-xl border-2 transition-all font-black text-[10px] uppercase tracking-widest ${
                      hobbies.includes(hobby) 
                        ? 'bg-sky-500 border-sky-400 text-white shadow-xl shadow-sky-500/20' 
                        : 'border-slate-800 bg-slate-950 text-slate-500 hover:border-slate-700 hover:text-slate-300'
                    }`}
                  >
                    {hobby}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customHobby}
                  onChange={(e) => setCustomHobby(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && customHobby.trim()) {
                      toggleHobby(customHobby.trim());
                      setCustomHobby('');
                    }
                  }}
                  placeholder="Custom protocol..."
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-5 py-3 text-xs outline-none focus:border-sky-500 font-bold"
                />
                <button
                  onClick={() => {
                    if (customHobby.trim()) {
                      toggleHobby(customHobby.trim());
                      setCustomHobby('');
                    }
                  }}
                  className="px-6 py-3 bg-slate-800 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-300 hover:bg-slate-700 transition-colors"
                >
                  Add
                </button>
              </div>
              <button
                disabled={hobbies.length < 2}
                onClick={next}
                className="w-full py-5 bg-white text-black hover:bg-slate-200 disabled:opacity-20 rounded-xl font-black uppercase tracking-[0.2em] text-xs flex items-center justify-center gap-2 group transition-all"
              >
                Sync Profile
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-10 text-center py-4"
            >
              <div className="w-20 h-20 bg-lime-400 rounded-full flex items-center justify-center mx-auto shadow-[0_0_50px_rgba(190,242,100,0.3)] animate-pulse">
                <Sparkles className="text-black w-10 h-10" />
              </div>
              <div>
                <h1 className="text-5xl font-black tracking-tighter uppercase mb-4 leading-none">SYSTEM ARMED</h1>
                <p className="text-slate-500 font-medium text-sm leading-relaxed px-4">
                  Welcome aboard, <span className="text-white font-black">{name.toUpperCase()}</span>. Protocols for <span className="text-sky-400 font-black">{hobbies.slice(0, 2).join(' & ').toUpperCase()}</span> have been integrated.
                </p>
              </div>
              <button
                onClick={next}
                className="w-full py-5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl font-black uppercase tracking-[0.3em] text-[11px] shadow-2xl shadow-sky-600/30 transition-all hover:scale-105 active:scale-95"
              >
                Execute Mission
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
