/// <reference types="vite/client" />
import React, { useEffect, useState } from 'react';
import { motion, useScroll, useTransform, useSpring, AnimatePresence } from 'motion/react';
import { Bot, Rocket, ChevronDown, Github, Twitter, Globe, ExternalLink, ArrowRight } from 'lucide-react';
import Lenis from 'lenis';

// --- Data ---
type Category = 'All' | 'Staking' | 'DEX' | 'Lending' | 'Wallet' | 'Perps' | 'Vault' | 'GameFi'

interface EcosystemApp {
  name: string
  category: Category
  logo: string
  benefit: string
  benefitHighlight: string
  description: string
  website: string
  twitter: string
}

const ECOSYSTEM_APPS: EcosystemApp[] = [
  {
    name: 'Magma',
    category: 'Staking',
    logo: 'https://pbs.twimg.com/profile_images/1798840544887787520/OWxSEpYX_400x400.jpg',
    benefit: '15% Boost on Points',
    benefitHighlight: '15%',
    description: 'Biggest bonus possible, exclusive for 10k Squad holders.',
    website: 'https://magmastaking.xyz',
    twitter: 'https://x.com/MagmaStaking',
  },
  {
    name: 'Neverland',
    category: 'Lending',
    logo: 'https://pbs.twimg.com/profile_images/1993662956098232320/UcnsahQh_400x400.jpg',
    benefit: '20% Boost on Pearls',
    benefitHighlight: '20%',
    description: 'Earn more Pearls by holding your 10K Squad NFT.',
    website: 'https://neverland.money',
    twitter: 'https://x.com/Neverland_Money',
  },
  {
    name: 'Kintsu',
    category: 'Staking',
    logo: 'https://pbs.twimg.com/profile_images/1984001421960704000/UpI70-s4_400x400.jpg',
    benefit: '25% Boost on Points',
    benefitHighlight: '25%',
    description: 'Exclusive boost for Kintsu trait NFT holders in the 10K Squad.',
    website: 'https://kintsu.xyz',
    twitter: 'https://x.com/Kintsu',
  },
  {
    name: 'Pingu',
    category: 'Perps',
    logo: 'https://pbs.twimg.com/profile_images/1969166356009373696/TQYJNyzA_400x400.png',
    benefit: '30% Boost on Points',
    benefitHighlight: '30%',
    description: '2nd Tier Referral Program exclusively for 10K Squad holders.',
    website: 'https://pingu.exchange',
    twitter: 'https://x.com/PinguExchange',
  },
  {
    name: 'Bean',
    category: 'DEX',
    logo: 'https://pbs.twimg.com/profile_images/2008018134222209025/uTvu2Mcf_400x400.jpg',
    benefit: '20% Boost on Points',
    benefitHighlight: '20%',
    description: 'Earn boosted points on Bean DEX by holding your Squad NFT.',
    website: 'https://bean.exchange',
    twitter: 'https://x.com/Bean_DEX',
  },
  {
    name: 'Sherpa',
    category: 'Vault',
    logo: 'https://pbs.twimg.com/profile_images/1917218700479901696/1-PQqv8G_400x400.jpg',
    benefit: 'Boost on Vault Deposits',
    benefitHighlight: 'BOOST',
    description: 'Point boost on Vault deposits for 5 10K Squad NFT holders.',
    website: 'https://gmon.link/sherpa',
    twitter: 'https://x.com/Sherpa_trade',
  },
  {
    name: 'Haha Wallet',
    category: 'Wallet',
    logo: 'https://pbs.twimg.com/profile_images/1954195620006346752/644sSCzE_400x400.jpg',
    benefit: '10% Boost on Karma',
    benefitHighlight: '10%',
    description: 'Earn boosted Karma points with your 10K Squad NFT.',
    website: 'https://haha.me',
    twitter: 'https://x.com/haha_app',
  },
  {
    name: 'Fluffle',
    category: 'GameFi',
    logo: 'https://pbs.twimg.com/profile_images/2024845729609453568/WlEnQCNt_400x400.jpg',
    benefit: '15 Free Raffle Tickets',
    benefitHighlight: '15x',
    description: '15 free raffle tickets worth 15 hours of work at Pass purchase.',
    website: 'https://fluffle.world',
    twitter: 'https://x.com/fluffleworld',
  },
  {
    name: 'Cultverse',
    category: 'GameFi',
    logo: 'https://pbs.twimg.com/profile_images/1950919409842753536/mbZsYpVu_400x400.jpg',
    benefit: '20% Permanent Gem Boost',
    benefitHighlight: '20%',
    description: 'Priority access, exclusive raffles, future perks and permanent Gem boost.',
    website: 'https://cultverse.ai',
    twitter: 'https://x.com/cultverse_ai',
  },
]

const CATEGORIES: Category[] = ['All', 'Staking', 'DEX', 'Lending', 'Wallet', 'Perps', 'Vault', 'GameFi']

// --- Components ---

const AppCard: React.FC<{ app: EcosystemApp }> = ({ app }) => {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ y: -4 }}
      className='sleek-glass rounded-[28px] p-6 flex flex-col gap-5 group'
    >
      {/* Header */}
      <div className='flex items-center justify-between'>
        <div className='flex items-center gap-4'>
          <img
            src={app.logo}
            alt={app.name}
            className='w-12 h-12 rounded-2xl object-cover border border-white/10'
            onError={(e) => { e.currentTarget.style.display = 'none' }}
          />
          <div>
            <h3 className='text-base font-black uppercase tracking-tight'>{app.name}</h3>
            <span className='text-[10px] font-black uppercase tracking-widest text-brand-pink'>{app.category}</span>
          </div>
        </div>
      </div>

      {/* Benefit Badge */}
      <div className='bg-brand-pink/10 border border-brand-pink/20 rounded-2xl px-4 py-3'>
        <p className='text-sm font-black text-brand-pink uppercase tracking-wide'>{app.benefit}</p>
      </div>

      {/* Description */}
      <p className='text-sm text-white/40 leading-relaxed flex-1'>{app.description}</p>

      {/* Footer links */}
      <div className='flex items-center justify-between pt-4 border-t border-white/5'>
        <div className='flex items-center gap-3'>
          <a href={app.twitter} target='_blank' rel='noreferrer' className='text-white/30 hover:text-brand-pink transition-colors'>
            <Twitter className='w-4 h-4' />
          </a>
          <a href={app.website} target='_blank' rel='noreferrer' className='text-white/30 hover:text-brand-pink transition-colors'>
            <Globe className='w-4 h-4' />
          </a>
        </div>
        
        <a
          href={app.website}
          target='_blank'
          rel='noreferrer'
          className='flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-white/40 hover:text-white transition-colors group/link'
        >
          Visit App
          <ExternalLink className='w-3 h-3 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-transform' />
        </a>
      </div>
    </motion.div>
  );
};

export default function App() {
  const { scrollY, scrollYProgress } = useScroll();
  const [selectedCategory, setSelectedCategory] = useState<Category>('All');

  // Smooth Scroll Initialization
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      infinite: false,
    });

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
    return () => lenis.destroy();
  }, []);

  const filteredApps = ECOSYSTEM_APPS.filter(app => 
    selectedCategory === 'All' ? true : app.category === selectedCategory
  );

  // Animations
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });
  const smoothScrollY = useSpring(scrollY, { stiffness: 100, damping: 30, restDelta: 0.001 });
  const navY = useTransform(smoothScrollY, [0, 300], [0, -120]);
  const navOpacity = useTransform(smoothScrollY, [0, 300], [1, 0]);

  return (
    <div className="relative bg-black text-white selection:bg-brand-pink selection:text-white">
      {/* Background Video */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <video
          src="/Untitled video.mp4"
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover opacity-50 scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/60" />
        <div className="absolute inset-0 bg-brand-bg/10" />
      </div>

      {/* Ambient Lights */}
      <div className="fixed top-1/4 -left-20 w-[600px] h-[600px] bg-brand-pink/20 blur-[120px] rounded-full animate-pulse z-0 pointer-events-none" />
      <div className="fixed bottom-1/4 -right-20 w-[600px] h-[600px] bg-brand-indigo/20 blur-[120px] rounded-full animate-pulse delay-1000 z-0 pointer-events-none" />

      {/* Progress Bar */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-pink to-brand-purple z-50 origin-left shadow-glow"
        style={{ scaleX }}
      />

      {/* Navigation */}
      <motion.nav 
        style={{ y: navY, opacity: navOpacity }}
        className="fixed top-0 left-0 right-0 p-8 flex justify-between items-center z-40"
      >
        <div className="flex items-center gap-4">
          <img 
            src="https://pbs.twimg.com/profile_images/1954851397649711104/evoBVFM0_400x400.jpg" 
            alt="10K Squad Logo" 
            className="w-10 h-10 rounded-xl shadow-lg border border-white/20 object-cover" 
          />
        </div>
        
        <div className="flex items-center gap-4">
        </div>
      </motion.nav>

      {/* Hero Section */}
      <section className="min-h-screen flex flex-col items-center justify-center px-6 relative overflow-hidden text-center z-10 pt-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="max-w-4xl"
        >
          <span className="text-xs font-black uppercase tracking-[0.4em] text-brand-pink mb-6 block italic">the 10ksquad</span>
          <h1 className="text-7xl md:text-[10rem] font-display font-black leading-[0.8] mb-12 tracking-tighter italic sleek-gradient-text uppercase">
            ECOSYSTEM<br />
            <span className="text-white">DIRECTORY</span>
          </h1>
          <p className="text-lg md:text-2xl text-white/50 max-w-2xl mx-auto mb-12 font-medium leading-relaxed">
            Exclusive benefits for 10k Squad NFT holders. Browse the partner protocols offering point boosts, multipliers, and special access.
          </p>
          <motion.div 
            animate={{ y: [0, 10, 0] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="flex flex-col items-center gap-2 opacity-40 cursor-default"
          >
            <span className="text-[10px] font-black uppercase tracking-[0.3em]">explore the partners</span>
            <ChevronDown className="w-4 h-4" />
          </motion.div>
        </motion.div>
      </section>

      {/* Ecosystem Interface */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 pb-40">
        <div className="flex flex-col gap-12">
          
          {/* Category Filter */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all duration-300 ${
                  selectedCategory === cat
                    ? 'bg-brand-pink text-white shadow-glow translate-y-[-2px]'
                    : 'bg-white/5 text-white/40 hover:bg-white/10 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Directory Stats Bar */}
          <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-[0.2em] text-white/30 border-b border-white/10 pb-6">
            <div className="flex items-center gap-6">
               <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-pink" />
                  {filteredApps.length} Partners Active
               </div>
            </div>

          </div>

          {/* Apps Grid */}
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto px-6 pb-40'>
            <AnimatePresence mode='popLayout'>
              {filteredApps.map(app => (
                <AppCard key={app.name} app={app} />
              ))}
            </AnimatePresence>
          </div>

          {/* Empty State */}
          {filteredApps.length === 0 && (
            <div className="py-40 text-center space-y-4">
               <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-8 border border-white/10">
                  <Rocket className="w-8 h-8 opacity-20" />
               </div>
               <h3 className="text-2xl font-display font-black uppercase italic tracking-tighter">New partnerships cooking</h3>
               <p className="text-white/40 font-medium">No results for this category yet. Check back soon for more Squad benefits.</p>
               <button onClick={() => setSelectedCategory('All')} className="px-8 py-3 bg-brand-pink rounded-xl text-xs font-black uppercase tracking-widest shadow-glow">Reset Filter</button>
            </div>
          )}

          {/* Join Call to Action */}
          <motion.section 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="mt-20 p-1 rounded-[32px] sleek-glass bg-gradient-to-br from-brand-pink/20 to-brand-indigo/20 overflow-hidden group"
          >
            <div className="bg-brand-surface rounded-[30px] p-12 text-center relative overflow-hidden">
               {/* Background Glow */}
               <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-brand-pink/10 blur-[80px] rounded-full pointer-events-none group-hover:scale-150 transition-transform duration-1000" />
               
               <div className="relative z-10 max-w-2xl mx-auto space-y-8">
                  <div className="flex justify-center">
                    <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center transform rotate-12">
                       <Bot className="w-8 h-8 text-brand-pink" />
                    </div>
                  </div>
                  <h2 className="text-4xl md:text-5xl font-display font-black uppercase italic tracking-tight">Become a Partner</h2>
                  <p className="text-white/60 font-medium text-lg leading-relaxed">
                    Interested in offering exclusive benefits to the 10K Squad community? Join our growing partner network and boost your protocol.
                  </p>
                  <div className="flex flex-col sm:flex-row justify-center gap-4">
                    <button className="h-14 px-10 rounded-2xl bg-brand-pink font-black uppercase text-xs tracking-widest hover:scale-105 active:scale-95 transition-all shadow-glow flex items-center justify-center gap-3">
                       Apply Now <ArrowRight className="w-4 h-4" />
                    </button>
                    <button className="h-14 px-10 rounded-2xl bg-white/5 border border-white/10 font-black uppercase text-xs tracking-widest hover:bg-white/10 transition-all">
                       Documentation
                    </button>
                  </div>
               </div>
            </div>
          </motion.section>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-20 px-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-8 bg-transparent relative z-10 text-[10px] font-black uppercase tracking-[0.3em] text-white/30 italic">
        <div className="flex flex-col gap-2">
          <span>Ecosystem Partners: 9 Apps</span>
          <span className="opacity-60">Network: Monad Mainnet</span>
        </div>
        <div className="flex items-center gap-8">
           <Twitter className="w-5 h-5 cursor-pointer hover:text-white transition-all shadow-glow-hover" />
           <Github className="w-5 h-5 cursor-pointer hover:text-white transition-all shadow-glow-hover" />
           <Globe className="w-5 h-5 cursor-pointer hover:text-white transition-all shadow-glow-hover" />
        </div>
        <div className="text-right">
          <span>10K Squad © 2026</span><br/>
          <span className="opacity-60 lowercase tracking-normal">built with 10k energy</span>
        </div>
      </footer>

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.1); border-radius: 2px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #FF0080; }
        .shadow-glow { box-shadow: 0 0 20px rgba(255, 0, 128, 0.3); }
        .shadow-glow-hover:hover { filter: drop-shadow(0 0 8px rgba(255, 0, 128, 0.6)); }
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;700;900&family=Space+Grotesk:wght@700&display=swap');
      `}} />
    </div>
  );
}
