import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  BrainCircuit, 
  Wallet, 
  ShieldCheck, 
  MessageSquareCode, 
  Sparkles, 
  ArrowRight,
  Download,
  Users
} from 'lucide-react';

const LandingPage = () => {
  // Animation presets
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 100 } }
  };

  const features = [
    {
      title: 'AI Auto-Categorization',
      desc: 'No manual sorting needed. Our semantic parsing assigns every expense to the correct category in real-time.',
      icon: BrainCircuit,
      color: 'from-cyan-400 to-blue-500',
    },
    {
      title: 'Overspending Predictor',
      desc: 'Glowing meter trackers analyze spending burn rates and warn you before you overshoot monthly targets.',
      icon: Wallet,
      color: 'from-indigo-500 to-purple-500',
    },
    {
      title: 'Savings what-if Simulator',
      desc: 'Predict exactly when you will buy a house or buy a laptop by playing with daily contributions and category trim controls.',
      icon: TrendingUp,
      color: 'from-emerald-400 to-teal-500',
    },
    {
      title: 'Interactive Finance Chatbot',
      desc: 'Query your finance history using natural language and see instant interactive charts drawn directly in chat bubbles.',
      icon: MessageSquareCode,
      color: 'from-purple-500 to-pink-500',
    }
  ];

  return (
    <div className="min-h-screen bg-[#070b13] text-slate-100 overflow-x-hidden font-sans relative">
      
      {/* Dynamic Animated Ambient Background Circles */}
      <div className="absolute top-[-10%] left-[-20%] w-[60vw] h-[60vw] rounded-full bg-indigo-500/10 blur-[150px] pointer-events-none animate-pulse-slow"></div>
      <div className="absolute bottom-[20%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-cyan-500/10 blur-[130px] pointer-events-none animate-pulse-slow"></div>

      {/* Landing Header */}
      <header className="w-full max-w-7xl mx-auto px-6 h-20 flex items-center justify-between border-b border-slate-800/60 relative z-10">
        <div className="flex items-center gap-2 select-none">
          <span className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-400 flex items-center justify-center text-white font-extrabold text-lg shadow-[0_0_15px_rgba(99,102,241,0.5)]">
            ⚡
          </span>
          <span className="font-extrabold text-lg bg-gradient-to-r from-indigo-500 to-cyan-400 bg-clip-text text-transparent">
            GeoNixa AI
          </span>
        </div>
        
        <div className="flex items-center gap-4">
          <Link to="/login" className="text-xs font-bold text-slate-300 hover:text-white px-4 py-2 hover:bg-slate-800/40 rounded-xl transition-all">
            Sign In
          </Link>
          <Link to="/signup" className="text-xs font-bold bg-indigo-600 hover:bg-indigo-700 px-5 py-2.5 rounded-xl shadow-[0_0_15px_rgba(99,102,241,0.4)] hover:shadow-[0_0_20px_rgba(99,102,241,0.6)] transition-all">
            Join Sandbox
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 pt-20 pb-16 text-center">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={containerVariants}
          className="flex flex-col items-center gap-6"
        >
          
          {/* AI Banner Badge */}
          <motion.div
            variants={itemVariants}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-400 text-[10px] font-bold tracking-widest uppercase shadow-sm select-none"
          >
            <Sparkles size={10} />
            <span>Empowered by Gemini Cognitive Intelligence</span>
          </motion.div>

          {/* Main Hero Hook */}
          <motion.h1
            variants={itemVariants}
            className="text-4xl sm:text-6xl font-extrabold tracking-tight max-w-4xl leading-tight"
          >
            Control Your Wealth with a{' '}
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
              Virtual AI Companion
            </span>
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="text-sm sm:text-base text-slate-400 max-w-2xl leading-relaxed"
          >
            GeoNixa represents a paradigm shift in money management. Auto-sync mock vaults, configure guard budgets, and interact with a live personal finance AI chatbot to unlock optimized budgets!
          </motion.p>

          <motion.div
            variants={itemVariants}
            className="flex flex-col sm:flex-row gap-4 mt-4"
          >
            <Link
              to="/signup"
              className="btn-primary-glow flex items-center justify-center gap-2 group text-sm"
            >
              <span>Get Started Free</span>
              <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            <Link
              to="/login"
              className="px-6 py-2.5 rounded-xl border border-slate-700 bg-slate-900/30 text-xs text-slate-300 font-bold hover:bg-slate-800/40 hover:text-white transition-all flex items-center justify-center"
            >
              Explore Console Preview
            </Link>
          </motion.div>

          {/* SaaS Concept Image Mockup - Glassmorphism mockup */}
          <motion.div
            variants={itemVariants}
            className="w-full max-w-4xl mt-12 p-3 rounded-2xl border border-slate-800/80 bg-slate-900/20 backdrop-blur-md shadow-2xl relative"
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/10 to-cyan-500/5 rounded-2xl pointer-events-none"></div>
            
            {/* Mock Header Controls */}
            <div className="flex items-center gap-1.5 pb-3 border-b border-slate-800/60 px-3">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
              <span className="text-[10px] text-slate-500 font-mono ml-4">secure.geonixa.dev/dashboard</span>
            </div>

            {/* Simulated Dashboard mock content to represent premium visual design */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-4 bg-[#0a0e1a]/95 text-left text-xs font-sans rounded-b-xl">
              
              <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800">
                <span className="text-slate-400 font-medium">Safe-To-Spend Balance</span>
                <h3 className="text-lg font-bold text-emerald-400 mt-1">₹52,060.00</h3>
                <span className="text-[10px] text-slate-500 block mt-2">✨ Real-time dynamic recalculation</span>
              </div>

              <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800">
                <span className="text-slate-400 font-medium">Budget Burn (Food)</span>
                <div className="w-full h-2 rounded-full bg-slate-800 mt-2.5 overflow-hidden">
                  <div className="w-4/5 h-full bg-gradient-to-r from-amber-500 to-rose-500"></div>
                </div>
                <div className="flex justify-between text-[9px] text-slate-500 mt-1">
                  <span>Spent: ₹4,000</span>
                  <span>Limit: ₹5,000 (80%)</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800 flex flex-col gap-1.5">
                <span className="text-slate-400 font-medium text-[10px]">AI Savings Companion Advice</span>
                <p className="text-[10px] text-slate-300 italic leading-relaxed">
                  "Reducing shopping expenses by 15% will secure your Laptop Goal in exactly 4.2 months (ahead by 2 weeks)."
                </p>
              </div>

            </div>

          </motion.div>

        </motion.div>
      </section>

      {/* Feature Cards Grids */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-20 border-t border-slate-800/40">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-4xl font-extrabold">Revolutionary Intelligent Features</h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-2 max-w-xl mx-auto">
            Traditional bookkeeping is obsolete. Step into autonomous finance analysis guided by AI heuristic triggers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feat, index) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={index}
                whileHover={{ y: -6 }}
                className="p-5 rounded-2xl border border-slate-800/80 bg-slate-900/20 backdrop-blur-md flex flex-col gap-4 text-left relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-16 h-16 bg-indigo-500/5 rounded-full blur-xl"></div>
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${feat.color} flex items-center justify-center text-white shadow-md`}>
                  <Icon size={20} />
                </div>
                <h3 className="font-extrabold text-sm text-white">{feat.title}</h3>
                <p className="text-[11px] text-slate-400 leading-relaxed">{feat.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* AI Benefits Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-16 bg-slate-900/10 border-y border-slate-800/40">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          
          <div className="text-left flex flex-col gap-5">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-400 font-bold text-xs select-none">
              🛡️
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold">Autonomous Sandbox and Bank Sync Simulation</h2>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Tired of connecting delicate financial credentials to early stage projects? We have built a state-of-the-art **simulated Plaid environment**. Connect mock bank cards, sync transaction streams in one click, and explore advanced analytics inside a fully isolated secure testing dashboard.
            </p>
            <div className="flex flex-col gap-2 mt-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                <ShieldCheck size={16} className="text-indigo-400" />
                <span>Zero real credentials required</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                <Download size={16} className="text-cyan-400" />
                <span>Export detailed financial reports to PDF & Excel</span>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-2xl border border-indigo-500/20 bg-brand-cardDark/50 backdrop-blur-md shadow-lg flex flex-col gap-4 text-left">
            <h3 className="font-bold text-sm text-indigo-400 flex items-center gap-2">
              <span>Financial Score Predictor</span>
              <span className="text-[9px] bg-indigo-600/30 text-indigo-300 px-2 py-0.5 rounded-full font-bold">Heuristics</span>
            </h3>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Our mathematical scoring matrix audits savings rate, budget limits, and savings goals consistency to calculate a live Health rating out of 100.
            </p>
            
            {/* Visual Gauge Bar */}
            <div className="mt-2 bg-slate-900/60 p-4 rounded-xl border border-slate-800">
              <div className="flex justify-between font-bold text-xs">
                <span className="text-slate-400">Score Progress</span>
                <span className="text-cyan-400">76 / 100 (Good)</span>
              </div>
              <div className="w-full h-3 rounded-full bg-slate-800 mt-2 overflow-hidden">
                <div className="h-full w-[76%] bg-gradient-to-r from-indigo-500 to-cyan-400"></div>
              </div>
              <p className="text-[9px] text-slate-500 italic mt-2">
                "Trim non-essential dining expenses to boost savings rate and score above 80 points (Excellent)!"
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* Testimonials */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-20 text-center">
        <h2 className="text-2xl sm:text-4xl font-extrabold mb-12">Rave Sandbox Reviews</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          
          <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900/10 backdrop-blur-md flex flex-col justify-between h-44">
            <p className="text-[11px] text-slate-400 italic leading-relaxed">
              "The what-if simulator is easily my favorite feature. Setting targets, sliding daily contributions and getting an instant graph timeline feels like magic."
            </p>
            <div className="flex items-center gap-2 mt-4">
              <div className="w-7 h-7 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-xs uppercase">
                A
              </div>
              <div>
                <h4 className="font-bold text-xs">Ananya Roy</h4>
                <span className="text-[9px] text-slate-500">Wealth Enthusiast</span>
              </div>
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900/10 backdrop-blur-md flex flex-col justify-between h-44">
            <p className="text-[11px] text-slate-400 italic leading-relaxed">
              "Being able to download a PDF report containing clean column structures and an automatic Excel sheet for tax audit in seconds is super productive."
            </p>
            <div className="flex items-center gap-2 mt-4">
              <div className="w-7 h-7 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-bold text-xs uppercase">
                R
              </div>
              <div>
                <h4 className="font-bold text-xs">Rohan Malhotra</h4>
                <span className="text-[9px] text-slate-500">Corporate Manager</span>
              </div>
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900/10 backdrop-blur-md flex flex-col justify-between h-44">
            <p className="text-[11px] text-slate-400 italic leading-relaxed">
              "The auto-categorization works so well! Adding descriptions like 'Uber Commute' or 'McDonalds' instantly puts them in correct categories. Brilliant code."
            </p>
            <div className="flex items-center gap-2 mt-4">
              <div className="w-7 h-7 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold text-xs uppercase">
                S
              </div>
              <div>
                <h4 className="font-bold text-xs">Sanya Joshi</h4>
                <span className="text-[9px] text-slate-500">SaaS Tester</span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 w-full border-t border-slate-800/60 py-10 bg-[#04060b]">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-extrabold text-sm">
              ⚡
            </span>
            <span className="font-extrabold text-sm text-slate-300">
              GeoNixa AI Finance
            </span>
          </div>
          <p className="text-[11px] text-slate-600 text-center sm:text-right">
            © 2026 GeoNixa AI. Built with ❤️ for Advanced Personal Finance Optimization.
          </p>
        </div>
      </footer>

    </div>
  );
};

export default LandingPage;
