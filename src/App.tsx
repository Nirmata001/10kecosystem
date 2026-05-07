/// <reference types="vite/client" />
import React, { useRef, useEffect, useState, useCallback } from 'react';
import { motion, useScroll, useTransform, useSpring, useInView, AnimatePresence } from 'motion/react';
import { Bot, Sparkles, Zap, Rocket, ChevronDown, Github, Twitter, Globe, X, Filter, Search, ExternalLink, Loader2 } from 'lucide-react';
import Lenis from 'lenis';

// --- Constants ---
const OPENSEA_API_KEY = import.meta.env.VITE_OPENSEA_API_KEY;
const COLLECTION_SLUG = 'the-10k-squad-350905768';
const BASE_URL = 'https://api.opensea.io/api/v2';
const HEADERS = { 
  'x-api-key': OPENSEA_API_KEY || '', 
  'accept': 'application/json' 
};

// --- Types ---
interface TraitValue {
  value: string;
  count: number;
}

interface TraitCategory {
  trait_type: string;
  values: TraitValue[];
}

interface NFT {
  identifier: string;
  name: string;
  description: string;
  image_url: string;
  metadata_url: string;
  opensea_url: string;
  updated_at: string;
  is_disabled: boolean;
  is_nsfw: boolean;
}

interface OpenSeaNFTResponse {
  nfts: NFT[];
  next: string;
}

// --- Components ---

const NFTCard: React.FC<{ nft: NFT }> = ({ nft }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      whileHover={{ y: -5 }}
      className="sleek-glass p-1 rounded-[24px] group h-full flex flex-col"
    >
      <div className="bg-brand-surface rounded-[22px] p-4 flex flex-col h-full space-y-4">
        <div className="aspect-square bg-black/40 rounded-xl overflow-hidden shadow-inner relative">
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <img 
            src={nft.image_url} 
            alt={nft.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
            referrerPolicy="no-referrer"
            loading="lazy"
          />
          <div className="absolute top-2 right-2 sleek-glass px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest z-10 opacity-0 group-hover:opacity-100 transition-opacity">
            #{nft.identifier}
          </div>
        </div>
        
        <div className="flex-1 flex flex-col justify-between">
          <div className="space-y-1">
             <span className="text-[10px] font-black uppercase text-brand-pink tracking-widest italic">Squadling</span>
             <h3 className="text-sm font-display font-black uppercase truncate tracking-tight">{nft.name || `Squadling #${nft.identifier}`}</h3>
          </div>
          
          <a 
            href={nft.opensea_url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 w-full h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest hover:bg-white hover:text-black transition-all group/btn"
          >
            View on OpenSea
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </motion.div>
  );
};

const SkeletonGrid = () => (
  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 w-full">
    {[...Array(8)].map((_, i) => (
      <div key={i} className="aspect-[4/5] bg-white/5 animate-pulse rounded-[24px]" />
    ))}
  </div>
);

const TraitSkeleton = () => (
  <div className="space-y-4 w-full">
    {[...Array(3)].map((_, i) => (
      <div key={i} className="space-y-2">
        <div className="h-4 w-24 bg-white/5 rounded animate-pulse" />
        <div className="flex flex-wrap gap-2">
          {[...Array(4)].map((__, j) => (
            <div key={j} className="h-8 w-20 bg-white/5 rounded-full animate-pulse" />
          ))}
        </div>
      </div>
    ))}
  </div>
);

export default function App() {
  const { scrollY, scrollYProgress } = useScroll();
  const [traits, setTraits] = useState<Record<string, TraitValue[]>>({});
  const [nfts, setNfts] = useState<NFT[]>([]);
  const [selectedTraits, setSelectedTraits] = useState<Record<string, string[]>>({});
  const [loadingTraits, setLoadingTraits] = useState(true);
  const [loadingNFTs, setLoadingNFTs] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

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

  // Fetch Traits
  useEffect(() => {
    const fetchTraits = async () => {
      try {
        const response = await fetch(`${BASE_URL}/traits/${COLLECTION_SLUG}`, { headers: HEADERS });
        const data = await response.json();
        
        const rawCounts = data.counts;
        if (rawCounts && typeof rawCounts === 'object') {
          const normalized: Record<string, TraitValue[]> = {};
          Object.entries(rawCounts).forEach(([traitType, values]) => {
            normalized[traitType] = Object.entries(values as Record<string, number>)
              .map(([value, count]) => ({ value, count }))
              .sort((a, b) => b.count - a.count);
          });
          setTraits(normalized);
        }
      } catch (err) {
        console.error('Error fetching traits:', err);
      } finally {
        setLoadingTraits(false);
      }
    };
    fetchTraits();
  }, []);

  // Fetch NFTs
  const fetchNFTs = useCallback(async (cursor: string | null = null, reset = false, traitsToUse?: Record<string, string[]>) => {
    setLoadingNFTs(true);
    try {
      const params = new URLSearchParams();
      params.set('limit', '20');
      if (cursor) params.set('next', cursor);
      
      // Add trait filters using the requested format: traits[type]=value
      const activeTraits = traitsToUse ?? selectedTraits;
      Object.entries(activeTraits).forEach(([type, values]) => {
        (values as string[]).forEach(val => {
          params.append(`traits[${type}]`, val);
        });
      });

      const url = `${BASE_URL}/collection/${COLLECTION_SLUG}/nfts?${params.toString()}`;

      const response = await fetch(url, { headers: HEADERS });
      const data: OpenSeaNFTResponse = await response.json();
      
      if (reset) {
        setNfts(data.nfts || []);
      } else {
        setNfts(prev => [...prev, ...(data.nfts || [])]);
      }
      setNextCursor(data.next || null);
    } catch (err) {
      console.error('Error fetching NFTs:', err);
    } finally {
      setLoadingNFTs(false);
      setIsInitialLoad(false);
    }
  }, []); // Empty dependency array - traits passed as parameter

  // Handle Debounced Trait Changes
  useEffect(() => {
    // Skip debounce on initial load to fetch immediately
    if (isInitialLoad) {
      fetchNFTs(null, true, {});
      return;
    }

    const handler = setTimeout(() => {
      fetchNFTs(null, true, selectedTraits);
    }, 300);

    return () => clearTimeout(handler);
  }, [selectedTraits, fetchNFTs]);

  useEffect(() => {
    console.log('selectedTraits changed:', selectedTraits);
  }, [selectedTraits]);

  // Handle trait selection
  const toggleTrait = (type: string, value: string) => {
    console.log('toggleTrait called:', type, value);
    setSelectedTraits(prev => {
      const current = prev[type] || [];
      if (current.includes(value)) {
        const next = current.filter(v => v !== value);
        if (next.length === 0) {
          const { [type]: _, ...rest } = prev;
          return rest;
        }
        return { ...prev, [type]: next };
      }
      return { ...prev, [type]: [...current, value] };
    });
  };

  const clearAll = () => setSelectedTraits({});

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
          src="/Untitled video1.mp4"
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover opacity-30 scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black via-transparent to-black" />
        <div className="absolute inset-0 bg-brand-bg/20" />
      </div>

      {/* Ambient Lights */}
      <div className="fixed top-1/4 -left-20 w-[600px] h-[600px] bg-brand-pink/10 blur-[120px] rounded-full animate-pulse z-0 pointer-events-none" />
      <div className="fixed bottom-1/4 -right-20 w-[600px] h-[600px] bg-brand-indigo/10 blur-[120px] rounded-full animate-pulse delay-1000 z-0 pointer-events-none" />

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
          <div className="w-10 h-10 bg-gradient-to-br from-brand-purple to-brand-pink rounded-xl shadow-lg border border-white/20" />
          <h1 className="text-2xl font-black tracking-tighter italic uppercase hidden sm:block">10KSQUAD</h1>
        </div>
        
        <div className="flex items-center gap-4">
          <button className="bg-brand-indigo h-11 px-6 rounded-xl font-black uppercase text-xs border-b-4 border-indigo-900 active:border-b-0 active:translate-y-1 transition-all shadow-lg">
            CONNECT
          </button>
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
          <span className="text-xs font-black uppercase tracking-[0.4em] text-brand-pink mb-6 block animate-pulse italic">Trait Inventory 2.0</span>
          <h1 className="text-7xl md:text-[10rem] font-display font-black leading-[0.8] mb-12 tracking-tighter italic sleek-gradient-text uppercase">
            SQUAD<br />
            <span className="text-white">FINDER</span>
          </h1>
          <p className="text-lg md:text-2xl text-white/50 max-w-2xl mx-auto mb-12 font-medium leading-relaxed">
            Find your perfect Squadling. Filter by traits and discover the one that was always meant to be yours.
          </p>
          <motion.div 
            animate={{ y: [0, 10, 0] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="flex flex-col items-center gap-2 opacity-40 cursor-default"
          >
            <span className="text-[10px] font-black uppercase tracking-[0.3em]">Scroll to Explore</span>
            <ChevronDown className="w-4 h-4" />
          </motion.div>
        </motion.div>
      </section>

      {/* Finder Interface */}
      <main className="relative z-10 grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-8 max-w-7xl mx-auto px-6 pb-40">
        
        {/* Sticky Filter Panel */}
        <aside className="lg:sticky lg:top-32 self-start space-y-8 h-fit">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Filter className="w-5 h-5 text-brand-pink" />
              <h2 className="text-xl font-display font-black uppercase italic italic tracking-tight">Filters</h2>
            </div>
            {Object.keys(selectedTraits).length > 0 && (
              <button 
                onClick={clearAll}
                className="text-[10px] font-black uppercase tracking-widest text-white/50 hover:text-brand-pink transition-colors flex items-center gap-1"
              >
                Clear All <X className="w-3 h-3" />
              </button>
            )}
          </div>

          <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-4 custom-scrollbar">
            {loadingTraits ? (
              <TraitSkeleton />
            ) : (
              (Object.entries(traits) as [string, TraitValue[]][]).map(([traitType, valArray]) => (
                <div key={traitType} className="space-y-3">
                  <h3 className="text-[10px] font-black uppercase tracking-widest text-white/30 italic">{traitType}</h3>
                  <div className="flex flex-wrap gap-2">
                    {valArray.map((t) => (
                      <button
                        key={t.value}
                        onClick={() => toggleTrait(traitType, t.value)}
                        className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${
                          selectedTraits[traitType]?.includes(t.value)
                            ? 'bg-brand-pink text-white shadow-glow'
                            : 'bg-white/5 text-white/60 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        {t.value} <span className="opacity-40 ml-1">{t.count}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </aside>

        {/* NFT Grid Area */}
        <section className="space-y-8">
          {/* Active Selections Bar */}
          <AnimatePresence>
            {Object.keys(selectedTraits).length > 0 && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="flex flex-wrap gap-2 pb-4 border-b border-white/10"
              >
                {(Object.entries(selectedTraits) as [string, string[]][]).flatMap(([type, values]) => 
                  values.map(val => (
                    <div key={`${type}-${val}`} className="flex items-center gap-2 bg-brand-pink/20 border border-brand-pink/30 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest">
                      <span className="text-white/40">{type}:</span> {val}
                      <X className="w-3 h-3 cursor-pointer hover:text-brand-pink" onClick={() => toggleTrait(type, val)} />
                    </div>
                  ))
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Results Info */}
          <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-[0.2em] text-white/30">
            <span>
              {isInitialLoad ? 'Scanning...' : (
                Object.keys(selectedTraits).length > 0 
                  ? `Showing ${nfts.length} Squadlings matching your selection`
                  : `Units Detected: ${nfts.length}${nextCursor ? '+' : ''}`
              )}
            </span>
            <div className="flex items-center gap-2">
               <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
               Live Registry
            </div>
          </div>

          {/* Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
            {nfts.map((nft) => (
              <NFTCard key={nft.identifier} nft={nft} />
            ))}
            
            {loadingNFTs && <SkeletonGrid />}
          </div>

          {/* Empty State */}
          {!loadingNFTs && nfts.length === 0 && (
            <div className="py-40 text-center space-y-4">
               <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-8 border border-white/10">
                  <Search className="w-8 h-8 opacity-20" />
               </div>
               <h3 className="text-2xl font-display font-black uppercase italic tracking-tighter">No Squadlings found</h3>
               <p className="text-white/40 font-medium">Try adjusting your filters or clear all to see more collection units.</p>
               <button onClick={clearAll} className="px-8 py-3 bg-brand-pink rounded-xl text-xs font-black uppercase tracking-widest shadow-glow">Clear All Filters</button>
            </div>
          )}

          {/* Infinite Scroll Trigger */}
          {nextCursor && !loadingNFTs && (
            <div className="pt-20 flex justify-center">
              <button 
                onClick={() => fetchNFTs(nextCursor)}
                className="group flex flex-col items-center gap-4 transition-all"
              >
                <div className="w-12 h-12 rounded-full border border-white/20 flex items-center justify-center group-hover:bg-brand-pink group-hover:border-brand-pink transition-all">
                  <ChevronDown className="w-6 h-6 animate-bounce" />
                </div>
                <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40 group-hover:opacity-100 italic transition-opacity">Requesting reinforcements...</span>
              </button>
            </div>
          )}

          {loadingNFTs && !isInitialLoad && nfts.length > 0 && (
             <div className="pt-20 flex flex-col items-center gap-4">
               <Loader2 className="w-8 h-8 animate-spin text-brand-pink" />
               <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40 italic">Syncing with Mainnet...</span>
             </div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="py-20 px-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-8 bg-transparent relative z-10 text-[10px] font-black uppercase tracking-[0.3em] text-white/30 italic">
        <div className="flex flex-col gap-2">
          <span>Registry Protocol: Active Phase 2</span>
          <span className="opacity-60">Database: OpenSea v2</span>
        </div>
        <div className="flex items-center gap-8">
           <Twitter className="w-5 h-5 cursor-pointer hover:text-white transition-all shadow-glow-hover" />
           <Github className="w-5 h-5 cursor-pointer hover:text-white transition-all shadow-glow-hover" />
           <Globe className="w-5 h-5 cursor-pointer hover:text-white transition-all shadow-glow-hover" />
        </div>
        <div className="text-right">
          <span>Squad Found: &copy; 2026</span><br/>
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
