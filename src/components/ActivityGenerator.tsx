import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Gamepad2, 
  BookOpen, 
  Trophy, 
  Palette, 
  Users, 
  Moon, 
  Wand2, 
  ArrowLeft,
  Loader2,
  Heart,
  MessageCircle,
  Share2,
  ChevronRight,
  Wifi
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { type Category, type Activity, type UserPreferences } from '../lib/utils';
import { Socket } from 'socket.io-client';

const CATEGORIES = [
  { id: 'Entertainment', label: 'Fun', icon: Gamepad2, color: 'bg-indigo-500', hover: 'hover:bg-indigo-600' },
  { id: 'Studies', label: 'Studies', icon: BookOpen, color: 'bg-emerald-500', hover: 'hover:bg-emerald-600' },
  { id: 'Sports', label: 'Sports', icon: Trophy, color: 'bg-orange-500', hover: 'hover:bg-orange-600' },
  { id: 'Creative', label: 'Creative', icon: Palette, color: 'bg-pink-500', hover: 'hover:bg-pink-600' },
  { id: 'Social', label: 'Social', icon: Users, color: 'bg-cyan-500', hover: 'hover:bg-cyan-600' },
  { id: 'Self-Care', label: 'Self-Care', icon: Moon, color: 'bg-purple-500', hover: 'hover:bg-purple-600' },
] as const;

interface Props {
  user: UserPreferences;
  onSaveFavorite: (activity: Activity) => void;
  socket?: any; // Use any to avoid complex socket typing in components
  squadId?: string | null;
}

export default function ActivityGenerator({ user, onSaveFavorite, socket, squadId }: Props) {
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [suggestion, setSuggestion] = useState<Activity | null>(null);
  const [loading, setLoading] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<{role: 'user' | 'model', content: string}[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [syncedBy, setSyncedBy] = useState<string | null>(null);

  // Sync Listener
  useEffect(() => {
    if (socket && squadId) {
      const handleSync = ({ activity, sender }: { activity: Activity, sender: string }) => {
        if (sender !== socket.id) {
          setSuggestion(activity);
          setSelectedCategory(activity.category);
          setLoading(false);
          setSyncedBy(sender.slice(0, 4));
          setChatMessages([
            { role: 'model', content: `Remote operative ${sender.slice(0,4)} has broadcast a new mission from ${activity.category}. Ready to execute?` }
          ]);
        }
      };

      socket.on('activity-synced', handleSync);
      return () => {
        socket.off('activity-synced', handleSync);
      };
    }
  }, [socket, squadId]);

  const generateSuggestion = async (category: Category) => {
    setLoading(true);
    setSuggestion(null);
    setSelectedCategory(category);
    setSyncedBy(null);
    
    const fallbackActivities: Record<string, any[]> = {
      'Entertainment': [
        { title: "Indie Game Deep-Dive", description: "Find the top-rated free indie game on itch.io and survive for at least 30 mins." },
        { title: "Retro Movie Marathon", description: "Watch a high-rated 80s movie and spot all the 'futuristic' tech errors." }
      ],
      'Social': [
        { title: "Digital Scavenger Hunt", description: "Start a group chat and the first person to find a specific weird Wikipedia page wins." },
        { title: "Photo Swap Challenge", description: "Everyone in the squad must take a photo of something blue and share it." }
      ]
    };

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const prompt = `Act as an activity coach for bored adolescents. 
      The user is ${user.name} who likes ${user.hobbies.join(', ')}. 
      Suggest ONE exciting, specific, and modern activity in the category: ${category}.
      Format your response as a JSON object with: 
      title (short, cool title), 
      description (max 30 words, exciting tone). 
      Make it relatable to a teen in 2026.`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json"
        }
      });

      const text = response.text || '';
      const data = JSON.parse(text.includes('{') ? text.substring(text.indexOf('{'), text.lastIndexOf('}') + 1) : '{}');
      
      const newActivity = {
        id: Math.random().toString(36).substr(2, 9),
        title: data.title || (fallbackActivities[category]?.[0].title || "Emergency Mission"),
        description: data.description || (fallbackActivities[category]?.[0].description || "Intel downlink failed. Execute random fun activity."),
        category,
        timestamp: Date.now()
      };

      setSuggestion(newActivity);
      
      // BROADCAST TO SQUAD
      if (socket && squadId) {
        socket.emit('sync-activity', { squadId, activity: newActivity });
      }
      
      // Initialize chat context
      setChatMessages([
        { role: 'model', content: `That's a great choice from ${category}! How does that sound? Feel free to ask me for more details or a different twist on this idea.` }
      ]);
    } catch (error) {
      console.error("AI Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim() || !suggestion) return;

    const userMessage = chatInput;
    setChatInput('');
    setChatMessages(prev => [...prev, { role: 'user', content: userMessage }]);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const history = chatMessages.map(m => ({
        role: m.role,
        parts: [{ text: m.content }]
      }));

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: {
          parts: [
            ...history.flatMap(h => h.parts),
            { text: userMessage }
          ]
        },
        config: {
          systemInstruction: "You are talking to a teen about their suggested boredom-buster. Be cool, brief, and helpful."
        }
      });

      setChatMessages(prev => [...prev, { role: 'model', content: response.text || "Sorry, I'm a bit stuck. Try again!" }]);
    } catch (error) {
      console.error("Chat Error:", error);
    }
  };

  return (
    <div className="flex flex-col gap-12 pb-10">
      <AnimatePresence mode="wait">
        {!selectedCategory ? (
          <motion.div 
            key="grid"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
          >
            <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em] mb-8 px-2">Select Mission Category</p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-8">
              {CATEGORIES.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => generateSuggestion(cat.id)}
                  className={`group relative overflow-hidden aspect-video rounded-2xl ${cat.color} border border-white/10 transition-all p-8 flex flex-col items-start justify-end text-left shadow-2xl hover:shadow-sky-500/10 hover:-translate-y-2 active:scale-95`}
                >
                  <div className="absolute top-6 right-6 opacity-10 group-hover:opacity-30 group-hover:scale-125 transition-all">
                    <cat.icon className="w-14 h-14 text-white" />
                  </div>
                  <span className="font-black text-2xl text-white uppercase tracking-tighter drop-shadow-lg">{cat.label}</span>
                </button>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="interface"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid lg:grid-cols-2 gap-10"
          >
            {/* Suggestion Hero Section */}
            <section className="hero-gradient rounded-3xl p-12 text-white shadow-2xl overflow-hidden relative min-h-[450px]">
              <div className="relative z-10 h-full flex flex-col">
                {loading ? (
                  <div className="flex-1 flex flex-col items-center justify-center gap-8">
                    <Loader2 className="w-20 h-20 text-sky-400 animate-spin" />
                    <p className="text-slate-400 font-black uppercase tracking-[0.4em] text-sm animate-pulse">Scanning Intel...</p>
                  </div>
                ) : suggestion ? (
                  <>
                    <div className="flex items-center gap-3 mb-10">
                      <div className="bg-sky-500/10 px-4 py-1.5 rounded-lg border border-sky-500/30 text-[9px] font-black uppercase tracking-widest text-sky-400">
                        Mission Protocol: {suggestion.category}
                      </div>
                      {syncedBy && (
                        <div className="flex items-center gap-2 bg-lime-400/10 px-4 py-1.5 rounded-lg border border-lime-400/30 text-[9px] font-black uppercase tracking-widest text-lime-400 animate-pulse">
                          <Wifi className="w-3 h-3" />
                          Synced by Operative {syncedBy}
                        </div>
                      )}
                    </div>
                    <h3 className="text-5xl font-black mb-6 leading-[0.9] tracking-tighter uppercase">{suggestion.title}</h3>
                    <p className="text-slate-300 text-lg font-medium mb-auto leading-relaxed max-w-sm opacity-80">{suggestion.description}</p>
                    
                    <div className="flex gap-5 pt-12">
                      <button 
                        onClick={() => onSaveFavorite(suggestion)}
                        className="bg-white text-black px-10 py-5 rounded-xl font-black text-xs uppercase tracking-widest shadow-2xl shadow-black/40 transition-all hover:scale-105 active:scale-95 translate-y-0 hover:-translate-y-1"
                      >
                        Lock In
                      </button>
                      <button 
                        onClick={() => generateSuggestion(selectedCategory)}
                        className="bg-slate-800/40 border border-slate-700/50 px-10 py-5 rounded-xl font-black text-xs uppercase tracking-widest backdrop-blur-md hover:bg-slate-700/60 transition-all"
                      >
                        Re-Roll
                      </button>
                    </div>
                  </>
                ) : null}
              </div>
              <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(circle_at_100%_0%,rgba(56,189,248,0.1)_0%,transparent_50%)]" />
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-sky-500/5 rounded-full blur-[100px]" />
            </section>

            {/* Chat Area Section */}
            <div className="sleek-card flex flex-col overflow-hidden min-h-[450px] bg-slate-900/30 group">
              <div className="p-8 border-b border-slate-800 shrink-0 flex items-center justify-between">
                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] flex items-center gap-3">
                  <div className="w-2 h-2 bg-lime-400 rounded-full glow-blue" />
                  Tactical Advisor
                </h4>
                <button 
                   onClick={() => setSelectedCategory(null)}
                   className="text-[10px] font-black text-slate-600 hover:text-slate-400 uppercase tracking-widest transition-colors"
                >
                  [Exit]
                </button>
              </div>
              
              <div className="flex-1 p-8 space-y-8 overflow-y-auto custom-scrollbar">
                {chatMessages.map((msg, i) => (
                  <div key={i} className={`flex gap-4 items-start ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    {msg.role === 'model' && (
                      <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-[10px] shrink-0 font-black text-sky-400 shadow-lg">AI</div>
                    )}
                    <div className={`p-5 rounded-2xl text-xs leading-relaxed max-w-[85%] font-medium ${
                      msg.role === 'user' 
                        ? 'bg-sky-600 text-white rounded-tr-none shadow-2xl shadow-sky-600/10' 
                        : 'bg-slate-800 border border-slate-700 text-slate-300 rounded-tl-none shadow-sm'
                    }`}>
                      {msg.content}
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-6 bg-slate-900 border-t border-slate-800 shrink-0">
                <div className="relative">
                  <input 
                    type="text" 
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder="Brief the AI..." 
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-4 px-6 text-xs focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all placeholder:text-slate-600 font-bold"
                  />
                  <button 
                    onClick={handleSendMessage}
                    className="absolute right-2 top-2 p-3 bg-sky-600 text-white rounded-lg shadow-xl shadow-sky-600/20 active:scale-95 transition-all hover:bg-sky-500"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
