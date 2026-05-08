import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, 
  MapPin, 
  Zap, 
  Heart, 
  ChefHat, 
  Play, 
  ChevronRight,
  Loader2,
  Smile,
  Frown,
  Activity,
  Meh
} from 'lucide-react';
import { getFoodRecommendations, FoodRecommendation } from './services/geminiService';

// --- TYPES ---
interface Match {
  id: string;
  teamA: string;
  teamB: string;
  scoreA: string;
  scoreB: string;
  oversA: string;
  oversB: string;
  status: string;
  venue: string;
  phase: 'powerplay' | 'middle' | 'death';
}

// --- MOCK DATA ---
const INITIAL_MATCHES: Match[] = [
  {
    id: 'm1',
    teamA: 'MI',
    teamB: 'CSK',
    scoreA: '184/6',
    scoreB: '142/3',
    oversA: '20.0',
    oversB: '14.2',
    status: 'CSK NEED 43 RUNS FROM 34 BALLS',
    venue: 'Wankhede Stadium, Mumbai',
    phase: 'middle'
  },
  {
    id: 'm2',
    teamA: 'RCB',
    teamB: 'KKR',
    scoreA: '205/4',
    scoreB: '54/1',
    oversA: '20.0',
    oversB: '5.2',
    status: 'KKR NEEd 152 RUNS',
    venue: 'M. Chinnaswamy Stadium, Bengaluru',
    phase: 'powerplay'
  },
  {
    id: 'm3',
    teamA: 'GT',
    teamB: 'SRH',
    scoreA: '162/8',
    scoreB: '163/3',
    oversA: '20.0',
    oversB: '19.1',
    status: 'SRH WON BY 7 WICKETS',
    venue: 'Narendra Modi Stadium, Ahmedabad',
    phase: 'death'
  }
];

const MOODS = [
  { id: 'hyped', label: 'Hyped!', icon: <Zap className="w-5 h-5 text-ipl-gold" />, emoji: '🔥' },
  { id: 'nervous', label: 'Nervous', icon: <Activity className="w-5 h-5 text-electric-blue" />, emoji: '😰' },
  { id: 'happy', label: 'Happy', icon: <Smile className="w-5 h-5 text-green-400" />, emoji: '😎' },
  { id: 'sad', label: 'Tense', icon: <Frown className="w-5 h-5 text-coral-red" />, emoji: '😩' },
  { id: 'confused', label: 'Clueless', icon: <Meh className="w-5 h-5 text-neon-purple" />, emoji: '😵‍💫' }
];

export default function App() {
  const [activeMatch, setActiveMatch] = useState<Match>(INITIAL_MATCHES[0]);
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [recommendations, setRecommendations] = useState<FoodRecommendation[]>([]);
  const [isLoadingFood, setIsLoadingFood] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Time update
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Background particles implementation
  const particles = useMemo(() => {
    return Array.from({ length: 20 }).map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      delay: i * 0.5,
      duration: 10 + Math.random() * 20
    }));
  }, []);

  const handleMoodSelect = async (mood: string) => {
    setSelectedMood(mood);
    setIsLoadingFood(true);
    const context = `${activeMatch.teamA} vs ${activeMatch.teamB}. Current status: ${activeMatch.status}. Phase: ${activeMatch.phase}.`;
    const recs = await getFoodRecommendations(mood, context);
    setRecommendations(recs);
    setIsLoadingFood(false);
  };

  return (
    <div className="relative min-h-screen">
      {/* --- STADIUM BACKGROUND --- */}
      <div className="stadium-bg">
        <div className="absolute inset-0 opacity-20 pointer-events-none" 
             style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.05) 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
        <div className="floodlight" style={{ left: '10%' }} />
        <div className="floodlight" style={{ right: '10%', animationDelay: '-6s' }} />
        
        {/* Animated Particles */}
        {particles.map(p => (
          <motion.div
            key={p.id}
            initial={{ y: '100vh', opacity: 0 }}
            animate={{ y: '-10vh', opacity: [0, 0.5, 0] }}
            transition={{
              duration: p.duration,
              repeat: Infinity,
              ease: "linear",
              delay: p.delay
            }}
            className="absolute w-1 h-1 bg-white rounded-full blur-[1px]"
            style={{ left: p.left }}
          />
        ))}
      </div>

      {/* --- HEADER --- */}
      <header className="fixed top-0 left-0 w-full z-50 px-6 py-4 glass border-b border-white/5 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <motion.div 
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 4, repeat: Infinity }}
            className="bg-ipl-gold p-2 rounded-lg"
          >
            <Trophy className="w-6 h-6 text-navy" />
          </motion.div>
          <h1 className="text-2xl font-display italic text-ipl-gold tracking-wider font-extrabold flex items-center gap-1">
            FAN<span className="text-white">FUEL</span>
          </h1>
        </div>

        <nav className="hidden md:flex gap-8">
          {['Live', 'Fixtures', 'Table', 'Orders'].map((item) => (
            <button 
              key={item}
              className={`font-display text-sm uppercase tracking-widest transition-colors hover:text-electric-blue ${item === 'Live' ? 'text-electric-blue border-b-2 border-electric-blue' : 'text-white/60'}`}
            >
              {item}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-4 text-sm font-display text-white/50">
          <span>{currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          <div className="flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full border border-white/10 uppercase tracking-tighter">
            <span className="live-dot" />
            <span className="text-white text-xs">AI Live</span>
          </div>
        </div>
      </header>

      {/* --- MAIN CONTENT --- */}
      <main className="pt-24 pb-12 px-6 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Match Selector & Mini Stats */}
        <div className="lg:col-span-3 flex flex-col gap-6">
          <div className="glass rounded-2xl p-4">
            <h3 className="text-xs text-white/40 mb-4 tracking-widest font-display">Active Matches</h3>
            <div className="flex flex-col gap-3">
              {INITIAL_MATCHES.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setActiveMatch(m)}
                  className={`w-full text-left p-3 rounded-xl border transition-all ${
                    activeMatch.id === m.id 
                      ? 'bg-electric-blue/10 border-electric-blue/50 text-white' 
                      : 'bg-white/5 border-white/5 text-white/60 hover:bg-white/10'
                  }`}
                >
                  <div className="flex justify-between text-xs font-display mb-1">
                    <span>{m.teamA} vs {m.teamB}</span>
                    <span className={m.status.includes('WON') ? 'text-white/30' : 'text-coral-red'}>
                      {m.status.includes('WON') ? 'Final' : 'Live'}
                    </span>
                  </div>
                  <div className="text-lg font-display italic font-bold">
                    {m.scoreA} <span className="text-white/30 mx-1">/</span> {m.scoreB}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="glass rounded-2xl p-5 overflow-hidden group">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-sm font-display text-white/40 tracking-widest uppercase">Venue Insight</h3>
              <MapPin className="w-4 h-4 text-ipl-gold" />
            </div>
            <p className="text-lg font-display font-medium leading-tight mb-2">{activeMatch.venue}</p>
            <div className="text-xs text-white/60">Pitch: Flat track, favors spinners in 2nd innings. High humidity expected.</div>
            <div className="mt-4 pt-4 border-t border-white/5">
              <div className="flex justify-between text-xs mb-2">
                <span>Avg 1st Innings</span>
                <span className="text-ipl-gold">178</span>
              </div>
              <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: '85%' }}
                  className="h-full bg-ipl-gold shadow-[0_0_10px_#FFD700]" 
                />
              </div>
            </div>
          </div>
        </div>

        {/* MIDDLE COLUMN: Scoreboard & Live Action */}
        <div className="lg:col-span-6 flex flex-col gap-6">
          <motion.div 
            layoutId="scoreboard"
            className="glass rounded-[32px] p-8 border-t-2 border-t-electric-blue/30 overflow-hidden relative"
          >
            <div className="absolute top-0 right-0 p-4">
              <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                activeMatch.phase === 'powerplay' ? 'bg-electric-blue text-navy' :
                activeMatch.phase === 'death' ? 'bg-coral-red text-white' : 'bg-ipl-gold text-navy'
              }`}>
                {activeMatch.phase}
              </span>
            </div>

            <div className="flex justify-between items-center mb-8">
              <div className="flex flex-col items-center gap-2">
                <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center border border-white/10 text-2xl font-display font-black italic">
                  {activeMatch.teamA}
                </div>
                <span className="text-sm font-display tracking-widest opacity-60">{activeMatch.teamA}</span>
              </div>
              <div className="flex flex-col items-center">
                <div className="text-5xl font-display font-black italic text-white flex items-baseline gap-2">
                  {activeMatch.scoreA.split('/')[0]}<span className="text-2xl text-white/30 text-opacity-30 tracking-tighter">/{activeMatch.scoreA.split('/')[1]}</span>
                </div>
                <div className="text-xs font-display text-white/40 tracking-widest mt-1">
                  ( {activeMatch.oversA} OV )
                </div>
              </div>
              <div className="text-xl font-display italic text-white/20 font-black">VS</div>
              <div className="flex flex-col items-center">
                <div className="text-5xl font-display font-black italic text-white flex items-baseline gap-2">
                  {activeMatch.scoreB.split('/')[0]}<span className="text-2xl text-white/30 text-opacity-30 tracking-tighter">/{activeMatch.scoreB.split('/')[1]}</span>
                </div>
                <div className="text-xs font-display text-white/40 tracking-widest mt-1">
                  ( {activeMatch.oversB} OV )
                </div>
              </div>
              <div className="flex flex-col items-center gap-2">
                <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center border border-white/10 text-2xl font-display font-black italic">
                  {activeMatch.teamB}
                </div>
                <span className="text-sm font-display tracking-widest opacity-60">{activeMatch.teamB}</span>
              </div>
            </div>

            <div className="bg-white/5 rounded-2xl p-4 border border-white/5 mb-6 text-center">
              <p className="text-sm font-display font-bold text-electric-blue tracking-widest uppercase">
                {activeMatch.status}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                <div className="flex justify-between text-[10px] text-white/40 uppercase tracking-widest mb-2 font-display font-bold">
                  <span>Batsman</span>
                  <span>R (B)</span>
                </div>
                <div className="flex justify-between text-sm font-display font-bold border-l-3 border-electric-blue pl-2 mb-2">
                  <span>V. Kohli*</span>
                  <span className="text-ipl-gold">54 (32)</span>
                </div>
                <div className="flex justify-between text-sm font-display opacity-60">
                  <span>F. du Plessis</span>
                  <span>12 (8)</span>
                </div>
              </div>
              <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                <div className="flex justify-between text-[10px] text-white/40 uppercase tracking-widest mb-2 font-display font-bold">
                  <span>Bowler</span>
                  <span>O-M-R-W</span>
                </div>
                <div className="flex justify-between text-sm font-display font-bold border-l-3 border-coral-red pl-2 mb-2">
                  <span>M. Shami*</span>
                  <span className="text-coral-red">3.2-0-28-1</span>
                </div>
                <div className="flex justify-between text-sm font-display opacity-60">
                  <span>R. Khan</span>
                  <span>4.0-0-22-2</span>
                </div>
              </div>
            </div>
          </motion.div>

          <div className="flex flex-col md:flex-row gap-6">
            <div className="flex-1 glass rounded-2xl p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-sm font-display text-white/40 tracking-widest uppercase">AI Prediction</h3>
                <Activity className="w-4 h-4 text-electric-blue" />
              </div>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span>{activeMatch.teamA} Win %</span>
                    <span className="font-bold">62%</span>
                  </div>
                  <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: '62%' }}
                      className="h-full bg-gradient-to-r from-electric-blue to-neon-purple shadow-[0_0_10px_#00D4FF]" 
                    />
                  </div>
                </div>
                <p className="text-xs text-white/50 italic leading-relaxed">
                  "Based on current run rate and historical death over stats at this venue, {activeMatch.teamA} has a significant edge."
                </p>
              </div>
            </div>
            
            <div className="flex-1 glass rounded-2xl p-6 flex flex-col justify-center items-center text-center group cursor-pointer border-white/5 transition-colors hover:border-ipl-gold/30">
              <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                <Play className="w-6 h-6 text-ipl-gold" fill="currentColor" />
              </div>
              <h4 className="text-xs font-display font-bold uppercase tracking-widest">Watch Highlights</h4>
              <p className="text-[10px] text-white/40 mt-1 uppercase tracking-tighter">Kohli's 50* inside Powerplay</p>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Engagement & Food */}
        <div className="lg:col-span-3 flex flex-col gap-6">
          <div className="glass rounded-[32px] p-6 border border-white/5 overflow-hidden flex flex-col h-full relative">
            <div className="absolute top-4 right-6 text-[10px] font-black text-electric-blue/40 uppercase tracking-widest">Gemini Engine</div>
            <div className="flex items-center gap-2 mb-6">
              <ChefHat className="w-5 h-5 text-ipl-gold" />
              <h2 className="text-xl font-display tracking-tight leading-none pt-1">MATCH FUEL</h2>
            </div>

            <p className="text-xs text-white/40 mb-4 font-display uppercase tracking-wider">How's the heart rate?</p>
            
            <div className="grid grid-cols-5 gap-2 mb-8">
              {MOODS.map(mood => (
                <button
                  key={mood.id}
                  onClick={() => handleMoodSelect(mood.id)}
                  className={`flex flex-col items-center gap-2 transition-all ${
                    selectedMood === mood.id ? 'scale-110' : 'opacity-40 grayscale hover:opacity-100 hover:grayscale-0'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center bg-white/5 border ${
                    selectedMood === mood.id ? 'border-electric-blue bg-white/10' : 'border-white/5'
                  }`}>
                    <span className="text-lg">{mood.emoji}</span>
                  </div>
                  <span className="text-[8px] font-display font-medium uppercase tracking-tighter">{mood.label}</span>
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 pr-1 custom-scrollbar">
              <AnimatePresence mode="wait">
                {isLoadingFood ? (
                  <motion.div 
                    key="loader"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center justify-center py-10 gap-3"
                  >
                    <Loader2 className="w-8 h-8 text-electric-blue animate-spin" />
                    <p className="text-xs text-white/40 font-display italic">Gemini is cooking up ideas...</p>
                  </motion.div>
                ) : recommendations.length > 0 ? (
                  recommendations.map((rec, i) => (
                    <motion.div
                      key={rec.name}
                      initial={{ x: 20, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: i * 0.1 }}
                      className="bg-white/5 border border-white/5 p-4 rounded-2xl hover:border-ipl-gold/30 transition-all cursor-pointer group"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-2xl">{rec.emoji}</span>
                        <span className="text-xs font-display font-bold text-electric-blue">{rec.price}</span>
                      </div>
                      <h4 className="font-display font-bold text-ipl-gold uppercase tracking-wider group-hover:text-white transition-colors">
                        {rec.name}
                      </h4>
                      <p className="text-[10px] text-white/50 leading-normal mt-1 italic">
                        {rec.reason}
                      </p>
                      <button className="mt-3 w-full py-1.5 bg-white/5 hover:bg-ipl-gold hover:text-navy rounded-lg text-[10px] font-display font-extrabold uppercase tracking-widest transition-all">
                        Buy Now
                      </button>
                    </motion.div>
                  ))
                ) : (
                  <div className="py-10 flex flex-col items-center justify-center text-center gap-4 text-white/20">
                    <Heart className="w-12 h-12 stroke-[1]" />
                    <p className="text-xs font-display uppercase tracking-widest leading-relaxed">
                      Select your mood to get custom game-day snack recommendations
                    </p>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </main>

      {/* --- RECENT BALLS STRIP --- */}
      <footer className="fixed bottom-0 left-0 w-full glass py-3 px-6 border-t border-white/5 flex items-center gap-6 z-50">
        <div className="flex flex-col">
          <span className="text-[8px] text-white/30 uppercase font-black tracking-widest opacity-40">Live Feed</span>
          <span className="text-xs font-display uppercase font-bold text-ipl-gold italic">Recent Over</span>
        </div>
        <div className="flex-1 flex gap-3 overflow-x-auto pb-1 scrollbar-hide">
          {[
            { v: 'W', c: 'bg-coral-red text-white' },
            { v: '4', c: 'bg-ipl-gold text-navy' },
            { v: '1', c: 'bg-white/5 text-white/60' },
            { v: '•', c: 'bg-white/5 text-white/20' },
            { v: '6', c: 'bg-ipl-gold text-navy shadow-[0_0_10px_#FFD700]' },
            { v: '1lb', c: 'bg-white/5 text-white/60' },
            { v: 'Wd', c: 'bg-white/10 text-white/60' },
          ].map((ball, i) => (
            <motion.div
              key={i}
              whileHover={{ scale: 1.1 }}
              className={`w-8 h-8 rounded-full flex items-center justify-center font-display font-black text-xs shrink-0 ${ball.c}`}
            >
              {ball.v}
            </motion.div>
          ))}
        </div>
        <div className="flex gap-4 items-center">
            <Activity className="w-4 h-4 text-white/20" />
            <ChevronRight className="w-4 h-4 text-white/20" />
        </div>
      </footer>

      {/* Style for hidden scrollbar */}
      <style>{`
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.05); border-radius: 4px; }
      `}</style>
    </div>
  );
}
