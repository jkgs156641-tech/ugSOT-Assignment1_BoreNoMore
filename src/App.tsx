import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Bell, 
  Settings, 
  Home, 
  BarChart2, 
  Heart,
  LogOut,
  Zap,
  ArrowLeft,
  Users
} from 'lucide-react';
import { io, Socket } from 'socket.io-client';
import Onboarding from './components/Onboarding';
import ActivityGenerator from './components/ActivityGenerator';
import Analytics from './components/Analytics';
import SocialHub from './components/SocialHub';
import { usePersistence } from './hooks/usePersistence';
import type { FavoriteActivity, Activity } from './lib/utils';

export default function App() {
  const { preferences, setPreferences, favorites, saveFavorite, removeFavorite } = usePersistence();
  const [activeTab, setActiveTab] = useState<'home' | 'stats' | 'faves' | 'squad'>('home');
  const [notifications, setNotifications] = useState<string[]>([]);
  const [showNotification, setShowNotification] = useState(false);
  
  // Squad State
  const [squadId, setSquadId] = useState<string | null>(null);
  const [squadMembers, setSquadMembers] = useState<string[]>([]);
  const socketRef = useRef<Socket | null>(null);

  // Socket Initialization
  useEffect(() => {
    const socket = io();
    socketRef.current = socket;

    socket.on('squad-update', ({ type, userId }: { type: string, userId: string }) => {
      setNotifications(prev => [`New Agent ${type === 'user-joined' ? 'Inbound' : 'Outbound'}: ${userId.slice(0,4)}`, ...prev]);
      setShowNotification(true);
      // In a real app we'd fetch names, here we just track IDs or use our own name
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  // Protocol-Locked Notification system
  useEffect(() => {
    if (preferences?.onboarded && preferences.hobbies.length > 0) {
      const triggerNotification = () => {
        const opportunityMap: Record<string, string[]> = {
          'Gaming': ["Local esport tournament this weekend! 🎮", "New high-score challenge in the arcade. 🕹️", "Beta keys for the next big BR dropped! 🔑"],
          'Coding': ["Flash coding challenge starts in 1 hour. 💻", "Join the 'BoreNoMore' API beta. 🛠️", "Hackathon signups closing tonight. ⌨️"],
          'Skating': ["New pop-up skate park opened nearby! 🛹", "Downhill race happening at the park. 🛹", "Local skate shop giving away free grip tape. 🛹"],
          'Drawing': ["Free online digital art workshop today. 🎨", "Street art gallery opening at 8PM. 🖌️", "Charcoal sketching session at the park. ✏️"],
          'Music': ["Pop-up DJ set in the downtown plaza. 🎧", "New underground beat-tape released. 🎹", "Guitar jam session at the pier. 🎸"],
          'Sports': ["3v3 Basketball pickup game nearby. 🏀", "Local football tryouts starting soon. ⚽", "Volleyball match at the beach. 🏐"],
          'Fitness': ["Morning HIIT session at the rooftop. 🏃‍♂️", "New gym opening with free day pass. 🏋️‍♂️", "Park yoga at sunset. 🧘‍♂️"],
          'Reading': ["Hidden book swap in the library basement. 📚", "Author AMA on the local community hub. 📖", "New thriller released at the local store. 📖"],
          'Cooking': ["Weekend street food festival starting. 🍔", "Quick ramen masterclass online. 🍜", "Cookie bake-off in the community center. 🍪"],
          'Dancing': ["Street dance battle at the station. 💃", "Salsa night at the youth club. 🕺", "TikTok dance workshop online. 📱"],
          'Nature': ["Guided hike to the hidden waterfall. 🌲", "Night sky stargazing event tonight. ✨", "Community garden planting day. 🌱"]
        };

        let relevantPool: string[] = [];
        preferences.hobbies.forEach(hobby => {
          if (opportunityMap[hobby]) {
            relevantPool = [...relevantPool, ...opportunityMap[hobby]];
          }
        });

        if (relevantPool.length === 0) {
          relevantPool = ["New system-wide activity mission available! 🚀", "Check the Fun tab for group challenges. 🔥"];
        }

        const randomOpportunity = relevantPool[Math.floor(Math.random() * relevantPool.length)];
        setNotifications(prev => [randomOpportunity, ...prev].slice(0, 5));
        setShowNotification(true);
      };

      // Initial notification
      const initialDelay = setTimeout(triggerNotification, 5000);
      
      // Recurring interval every 30 seconds
      const interval = setInterval(triggerNotification, 30000);
      
      return () => {
        clearTimeout(initialDelay);
        clearInterval(interval);
      };
    }
  }, [preferences?.onboarded, preferences?.hobbies]);

  // SYSTEM RE-INITIALIZATION: Purge logic
  const handleSystemReset = () => {
    localStorage.clear();
    window.location.reload();
  };

  const handleJoinSquad = (id: string) => {
    setSquadId(id);
    socketRef.current?.emit('join-squad', id);
    setSquadMembers(prev => Array.from(new Set([...prev, preferences?.name || 'You'])));
    setActiveTab('home'); // Go to activities once joined
  };

  const handleLeaveSquad = () => {
    if (squadId) {
      socketRef.current?.emit('leave-squad', squadId);
      setSquadId(null);
      setSquadMembers([]);
    }
  };

  const handleSaveActivity = (activity: Activity) => {
    const favorite: FavoriteActivity = {
      ...activity,
      savedAt: Date.now()
    };
    saveFavorite(favorite);
    setNotifications(prev => ["Activity saved to your faves! ❤️", ...prev]);
    setShowNotification(true);
  };

  if (preferences && !preferences.onboarded || !preferences) {
    return <Onboarding onComplete={(prefs) => setPreferences(prefs)} />;
  }

  return (
    <div className="w-full h-screen bg-slate-950 flex font-sans text-slate-100 overflow-hidden">
      {/* Left Sidebar: Categories & Preferences */}
      <aside className="w-64 bg-slate-900/40 border-r border-slate-800 flex flex-col shrink-0">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-10 h-10 bg-sky-500 rounded-lg flex items-center justify-center shadow-lg shadow-sky-500/20">
              <Zap className="w-6 h-6 text-white fill-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight uppercase">BoreNoMore</h1>
              <p className="text-[9px] uppercase tracking-[0.2em] text-slate-500 font-black leading-none">Anti-Idle System</p>
            </div>
          </div>
          
          <nav className="space-y-10">
            <div>
              <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em] mb-4 px-2">Workspace</p>
              <div className="space-y-1">
                <button 
                  onClick={() => setActiveTab('home')}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    activeTab === 'home' ? 'bg-sky-600 text-white shadow-xl shadow-sky-600/20' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  <Home className="w-4 h-4" /> Discover
                </button>
                <button 
                  onClick={() => setActiveTab('squad')}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    activeTab === 'squad' ? 'bg-sky-600 text-white shadow-xl shadow-sky-600/20' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  <Users className="w-4 h-4" /> Squad
                </button>
                <button 
                  onClick={() => setActiveTab('stats')}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    activeTab === 'stats' ? 'bg-sky-600 text-white shadow-xl shadow-sky-600/20' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  <BarChart2 className="w-4 h-4" /> Activity Lab
                </button>
                <button 
                  onClick={() => setActiveTab('faves')}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    activeTab === 'faves' ? 'bg-sky-600 text-white shadow-xl shadow-sky-600/20' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  <Heart className="w-4 h-4" /> The Vault
                </button>
              </div>
            </div>

            <div>
              <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em] mb-4 px-2">Vibe Tags</p>
              <div className="flex flex-wrap gap-2 px-2">
                {preferences.hobbies.map(hobby => (
                  <span key={hobby} className="text-[9px] font-bold bg-slate-800/80 border border-slate-700 px-3 py-1.5 rounded-lg text-slate-400 uppercase tracking-wider">
                    {hobby}
                  </span>
                ))}
              </div>
            </div>
          </nav>
        </div>
        
        <div className="mt-auto p-6 bg-slate-900/50 border-t border-slate-800 space-y-4">
          <button 
            onClick={handleSystemReset}
            className="w-full py-3 bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-red-500/20 transition-all flex items-center justify-center gap-2 group"
          >
            <Zap className="w-3 h-3 rotate-180 group-hover:scale-125 transition-transform" />
            Hard Re-Initialize
          </button>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-slate-800 rounded-lg border border-slate-700 flex items-center justify-center font-black text-sky-400">
              {preferences.name[0]}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-black truncate text-slate-200 uppercase tracking-tight">{preferences.name}</p>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Active Member</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col p-8 overflow-y-auto custom-scrollbar">
        <header className="flex justify-between items-center mb-12 shrink-0">
          <div className="space-y-1">
            <h2 className="text-3xl font-black text-white tracking-tighter uppercase leading-none">YO, {preferences.name.toUpperCase()}! 👋</h2>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-lime-400 rounded-full animate-pulse" />
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">System Status: Mission Ready</p>
            </div>
          </div>
          <div className="flex items-center gap-6">
            {squadId && (
               <div className="flex items-center gap-2 px-4 py-2 bg-sky-500/10 border border-sky-500/20 rounded-xl">
                 <div className="w-2 h-2 bg-sky-400 rounded-full animate-pulse" />
                 <span className="text-[10px] font-black text-sky-400 uppercase tracking-widest">Squad: {squadId}</span>
               </div>
            )}
            <div className="flex gap-4">
              <button className="p-3 bg-slate-800 border border-slate-700 rounded-xl shadow-lg shadow-black/20 text-slate-400 hover:text-sky-400 transition-all">
                <Settings className="w-5 h-5" />
              </button>
              <button className="px-6 py-3 bg-white text-black rounded-xl text-xs font-black uppercase tracking-widest shadow-xl shadow-black/20 hover:scale-105 transition-all">
                Edit Skills
              </button>
            </div>
          </div>
        </header>

        <AnimatePresence mode="wait">
          {activeTab === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="flex-1"
            >
              <ActivityGenerator 
                user={preferences} 
                onSaveFavorite={handleSaveActivity} 
                socket={socketRef.current}
                squadId={squadId}
              />
            </motion.div>
          )}

          {activeTab === 'squad' && (
            <motion.div
              key="squad"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="flex-1"
            >
              <SocialHub 
                userName={preferences.name}
                squadId={squadId}
                onJoinSquad={handleJoinSquad}
                onLeaveSquad={handleLeaveSquad}
                members={squadMembers}
              />
            </motion.div>
          )}

          {activeTab === 'stats' && (
            <motion.div
              key="stats"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="flex-1"
            >
              <Analytics favorites={favorites} />
            </motion.div>
          )}

          {activeTab === 'faves' && (
            <motion.div
              key="faves"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="space-y-10 flex-1"
            >
              <div className="flex items-center gap-3">
                <Heart className="text-red-500 fill-red-500 w-6 h-6" />
                <h2 className="text-3xl font-black tracking-tighter uppercase">THE VAULT</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {favorites.length > 0 ? (
                  favorites.map(f => (
                    <div key={f.id} className="sleek-card p-8 relative group hover:border-sky-500/50 transition-all overflow-hidden text-left">
                      <div className="absolute top-0 left-0 w-1 h-full bg-sky-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                      <button 
                        onClick={() => removeFavorite(f.id)}
                        className="absolute top-6 right-6 text-slate-600 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all text-[10px] font-black uppercase tracking-widest"
                      >
                        [Delete]
                      </button>
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 block">{f.category}</span>
                      <h4 className="text-2xl font-bold mb-3 text-white leading-tight uppercase">{f.title}</h4>
                      <p className="text-slate-400 text-sm leading-relaxed line-clamp-3">{f.description}</p>
                    </div>
                  ))
                ) : (
                  <div className="col-span-full py-24 text-center rounded-3xl border border-dashed border-slate-800">
                    <p className="text-slate-600 uppercase font-black tracking-widest text-sm">Your vault is empty</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Right Notifications Rail */}
      <aside className="w-14 bg-slate-900 border-l border-slate-800 flex flex-col items-center py-10 gap-10 shrink-0 relative">
        <div className="relative group cursor-pointer" onClick={() => setShowNotification(true)}>
          <Bell className="rail-item" />
          {notifications.length > 0 && (
            <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-sky-500 rounded-full border-2 border-slate-900 shadow-lg shadow-sky-500/40"></div>
          )}
        </div>
        <Heart className="rail-item" onClick={() => setActiveTab('faves')} />
        <Settings className="rail-item" />
        
        <div className="mt-auto">
          <Zap className="w-6 h-6 text-slate-800 hover:text-lime-400 transition-colors cursor-pointer" />
        </div>
      </aside>

      {/* Notification Toast */}
      <AnimatePresence>
        {showNotification && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="fixed top-8 right-20 sleek-card p-6 w-80 z-50 border-sky-500/20 flex items-start gap-5 shadow-[0_20px_50px_rgba(0,0,0,0.5)] glow-blue"
          >
            <div className="bg-sky-500/10 p-3 rounded-xl border border-sky-500/20">
              <Sparkles className="text-sky-400 w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0 py-1">
              <p className="text-[10px] font-black text-sky-400 uppercase tracking-widest leading-none mb-2">Hype Signal</p>
              <p className="text-sm font-bold text-white leading-snug">{notifications[0]}</p>
            </div>
            <button onClick={() => setShowNotification(false)} className="text-slate-600 hover:text-white transition-colors">
               <ArrowLeft className="w-4 h-4 rotate-180" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function NavButton({ active, onClick, icon: Icon, label }: any) {
  return (
    <button 
      onClick={onClick}
      className={`flex items-center gap-2 px-5 py-3 rounded-2xl transition-all relative ${
        active ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'text-slate-500 hover:bg-white/5'
      }`}
    >
      <Icon className="w-5 h-5" />
      {active && <span className="font-bold text-sm tracking-tight">{label}</span>}
    </button>
  );
}
