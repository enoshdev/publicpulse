import { useState, useRef, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, Loader2, Compass, Shield, Cpu, RefreshCw, Sparkles, ArrowRight, Zap, Activity, Layers } from "lucide-react";
import R3FCanvasBackground from "./components/R3FCanvasBackground";

export default function App() {
  const [productQuery, setProductQuery] = useState("Coffee Beans");
  const [scannedProduct, setScannedProduct] = useState("Coffee Beans");
  
  // 'idle' | 'scanning' | 'complete'
  const [scanState, setScanState] = useState<'idle' | 'scanning' | 'complete'>('idle');
  const [scrollProgress, setScrollProgress] = useState(0);

  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Smooth scroll tracking container to power state reactivity
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.currentTarget;
    const maxScroll = target.scrollHeight - target.clientHeight;
    const progress = maxScroll > 0 ? target.scrollTop / maxScroll : 0;
    setScrollProgress(progress);
  };

  // Perform dynamic premium audit scan with precise simulated visual pipeline
  const triggerScanAudit = (queryToScan: string) => {
    if (!queryToScan.trim()) return;
    setScannedProduct(queryToScan.trim());
    setScanState('scanning');

    // Soft click chime for feedback
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(440, audioCtx.currentTime);
      gainNode.gain.setValueAtTime(0.012, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.35);
      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.35);
    } catch (_) {}

    // 2.5 seconds premium neural processing animation
    const timer = setTimeout(() => {
      setScanState('complete');
      
      // Success pitch chime
      try {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(587, audioCtx.currentTime);
        gainNode.gain.setValueAtTime(0.015, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.4);
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.4);
      } catch (_) {}
    }, 2500);

    return () => clearTimeout(timer);
  };

  // Automated preset trigger helper
  const handlePresetClick = (preset: string) => {
    setProductQuery(preset);
    triggerScanAudit(preset);
  };

  // Dynamically generated supply chain audit metrics
  const computedMetrics = useMemo(() => {
    const queryLower = scannedProduct.toLowerCase();

    if (queryLower.includes("fuel") || queryLower.includes("aviation") || queryLower.includes("petrol")) {
      return {
        card1Text: "Materials sourced from deep-well extraction in Texas, USA.",
        card2Text: "Transported via high-altitude freight, accumulating heavy emissions.",
        card3Text: "Total: 2,661 kg CO2. Equivalent to driving 6,493 miles."
      };
    } else if (queryLower.includes("battery") || queryLower.includes("lithium") || queryLower.includes("ev")) {
      return {
        card1Text: "Brine processing and lithium mineral harvesting in Salar de Atacama, Chile.",
        card2Text: "Ocean-liner global transit to high-output refinement hubs.",
        card3Text: "Total: 1,240 kg CO2. Equivalent to driving 3,025 miles."
      };
    } else if (queryLower.includes("shoe") || queryLower.includes("apparel") || queryLower.includes("shirt")) {
      return {
        card1Text: "Cultivated natural cotton fibers in cooperative fields of Veracruz, Mexico.",
        card2Text: "Regional freight shipping to international processing and sewing factories.",
        card3Text: "Total: 14.5 kg CO2. Equivalent to driving 35 miles."
      };
    } else {
      // Default / Coffee Beans
      return {
        card1Text: "Cultivated in Minas Gerais, Brazil. High deforestation risk detected.",
        card2Text: "Ocean freight to international distributors. Moderate fuel emissions.",
        card3Text: "Total: 16 kg CO2. Equivalent to driving 38 miles."
      };
    }
  }, [scannedProduct]);

  return (
    <div className="relative w-full h-screen bg-black text-white font-sans overflow-hidden" id="visionos-app-root">
      
      {/* 1. PREMIUM 3D CANVAS BACKGROUND LAYER */}
      <R3FCanvasBackground scrollProgress={scrollProgress} />

      {/* FIXED GLASS HEADER BRANDING */}
      <header className="fixed top-0 left-0 w-full z-50 p-5 md:px-12 flex justify-between items-center pointer-events-none">
        {/* Glow brand indicator */}
        <div className="flex items-center gap-2.5 px-5 py-2.5 rounded-full backdrop-blur-2xl bg-black/40 border border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.5)] pointer-events-auto">
          <Compass className="w-4.5 h-4.5 text-[#00FFCC] animate-spin" style={{ animationDuration: '12s' }} />
          <span className="text-sm font-sans font-black tracking-widest text-[#00FFCC] uppercase tracking-wide">
            PULSEPATH.AI
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex backdrop-blur-2xl bg-black/40 border border-white/10 px-4.5 py-2.5 rounded-full text-[10px] font-mono tracking-widest text-neutral-300 font-bold pointer-events-auto">
            SYSTEM STATUS: SCALAR ACTIVE
          </div>

          {(scanState === 'complete' || scanState === 'scanning') && (
            <button
              onClick={() => {
                setScanState('idle');
                setProductQuery("Coffee Beans");
              }}
              className="flex items-center gap-2 px-5 py-2.5 rounded-full backdrop-blur-2xl bg-[#00FFCC]/10 hover:bg-[#00FFCC]/20 border border-[#00FFCC]/40 text-xs font-mono font-bold text-[#00FFCC] pointer-events-auto transition-all duration-300 cursor-pointer shadow-[0_0_15px_rgba(0,255,204,0.15)]"
            >
              <RefreshCw className="w-3.5 h-3.5" /> RESET REPORT
            </button>
          )}
        </div>
      </header>

      {/* 2. TRANSPARENT SCROLLABLE INTERACTIVE UI PORTAL */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="relative z-10 w-full h-screen overflow-y-auto overflow-x-hidden scroll-smooth bg-transparent text-white flex flex-col items-center"
        id="visionos-scroll-overlay"
      >
        <AnimatePresence mode="wait">
          
          {/* STATE A: IDLE PRODUCT SELECTION SCREEN */}
          {scanState === 'idle' && (
            <motion.div
              key="hero-stage"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="w-full flex flex-col items-center"
            >
              <section
                className="min-h-screen w-full flex flex-col items-center justify-center px-6 text-center pt-28 pb-12"
                id="hero-scene"
              >
                <div className="max-w-3xl space-y-8">
                  {/* Visual Pill Indicator */}
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="inline-flex items-center gap-2 px-4.5 py-1.5 rounded-full bg-[#00FFCC]/10 border border-[#00FFCC]/20"
                  >
                    <Compass className="w-3.5 h-3.5 text-[#00FFCC] animate-pulse" />
                    <span className="text-[10px] font-mono font-bold tracking-widest text-[#00FFCC] uppercase">
                      ENVIRONMENTAL AUDIT PIPELINE
                    </span>
                  </motion.div>

                  {/* Main Heading Text */}
                  <motion.h1
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.1 }}
                    className="text-4xl md:text-7xl lg:text-8.5xl font-black tracking-tight leading-none text-white font-sans"
                  >
                    See The True Cost of <span className="bg-gradient-to-r from-white via-white/95 to-[#00FFCC] bg-clip-text text-transparent">What You Buy.</span>
                  </motion.h1>

                  {/* Subtitle Information */}
                  <motion.p
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className="text-base md:text-xl text-neutral-400 font-light max-w-xl mx-auto leading-relaxed"
                  >
                    Discover the hidden global journey of what you buy. Enter a product below to trace its resource extraction, global transit, and real carbon penalty.
                  </motion.p>

                  {/* Search Bar Input Container */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.7, delay: 0.3 }}
                    className="w-full max-w-xl mx-auto"
                  >
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        triggerScanAudit(productQuery);
                      }}
                      className="relative flex items-center p-2 rounded-full bg-white/[0.03] backdrop-blur-3xl border border-white/10 hover:border-white/20 focus-within:border-[#00FFCC]/50 transition-all duration-300 shadow-[20px_50px_rgba(0,0,0,0.5)]"
                    >
                      <div className="flex items-center pl-4 pr-2 text-neutral-400">
                        <Search className="w-5 h-5 text-neutral-300" />
                      </div>

                      <input
                        type="text"
                        required
                        placeholder="Enter a product (e.g. Coffee Beans, Aviation Fuel)..."
                        value={productQuery}
                        onChange={(e) => setProductQuery(e.target.value)}
                        className="w-full bg-transparent py-3 text-sm text-white focus:outline-none placeholder-neutral-500 font-mono"
                      />

                      <button
                        type="submit"
                        className="bg-[#00FFCC] hover:bg-[#00ffd5] text-black text-xs font-bold tracking-wider font-mono uppercase px-8 py-3 rounded-full cursor-pointer transition-all duration-300 hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(0,255,204,0.35)] shrink-0"
                      >
                        Scan
                      </button>
                    </form>
                  </motion.div>

                  {/* Pill Presets */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="flex flex-wrap justify-center gap-2"
                  >
                    {["Aviation Fuel", "Lithium Battery", "Coffee Beans", "Running Shoes"].map((preset) => (
                      <button
                        key={preset}
                        onClick={() => handlePresetClick(preset)}
                        className="px-4 py-1.5 rounded-full border border-white/5 bg-white/5 hover:border-white/20 hover:text-[#00FFCC] text-neutral-400 text-xs font-mono transition-all duration-300 cursor-pointer"
                      >
                        {preset}
                      </button>
                    ))}
                  </motion.div>

                  {/* Dynamic Status Widgets Header */}
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5, duration: 0.8 }}
                    className="space-y-4 pt-8"
                  >
                    <div className="flex items-center justify-center gap-2">
                      <span className="w-1.5 h-1.5 bg-[#00FFCC] rounded-full animate-ping" />
                      <h4 className="text-[10px] font-mono tracking-[0.3em] text-[#00FFCC] font-bold uppercase block">
                        GLOBAL NETWORK STATUS
                      </h4>
                    </div>

                    <div className="flex flex-col sm:flex-row justify-center items-center gap-4 max-w-2xl mx-auto">
                      {/* Metric 1 */}
                      <div className="w-full sm:w-auto min-w-[190px] backdrop-blur-md bg-white/5 border border-white/10 rounded-xl p-4 flex items-center justify-between text-left transition-all duration-300 hover:border-white/20">
                        <div className="space-y-0.5">
                          <span className="text-[9px] uppercase font-mono tracking-wider text-neutral-400 block">CORES MONITORING</span>
                          <span className="text-xs font-bold text-white font-mono">Active Nodes: 14,205</span>
                        </div>
                        <span className="relative flex h-2.5 w-2.5">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400"></span>
                        </span>
                      </div>

                      {/* Metric 2 */}
                      <div className="w-full sm:w-auto min-w-[190px] backdrop-blur-md bg-white/5 border border-white/10 rounded-xl p-4 flex items-center justify-between text-left transition-all duration-300 hover:border-white/20">
                        <div className="space-y-0.5">
                          <span className="text-[9px] uppercase font-mono tracking-wider text-neutral-400 block">DAILY TRAFFIC</span>
                          <span className="text-xs font-bold text-white font-mono">Audits Today: 892</span>
                        </div>
                        <Sparkles className="w-3.5 h-3.5 text-[#00FFCC] shrink-0" />
                      </div>

                      {/* Metric 3 */}
                      <div className="w-full sm:w-auto min-w-[190px] backdrop-blur-md bg-white/5 border border-white/10 rounded-xl p-4 flex items-center justify-between text-left transition-all duration-300 hover:border-white/20">
                        <div className="space-y-0.5">
                          <span className="text-[9px] uppercase font-mono tracking-wider text-neutral-400 block">DATA SYNC</span>
                          <span className="text-xs font-bold text-white font-mono">Latency: 12ms</span>
                        </div>
                        <Activity className="w-3.5 h-3.5 text-[#00FFCC] shrink-0 animate-pulse" />
                      </div>
                    </div>
                  </motion.div>
                </div>

                {/* Animated scroll indicator */}
                <div className="pt-20 flex flex-col items-center gap-2 opacity-50 pointer-events-none">
                  <span className="text-[9px] uppercase tracking-[0.25em] font-mono text-neutral-400 font-bold">
                    Scroll for Methodology
                  </span>
                  <div className="w-1.5 h-6 rounded-full bg-white/10 relative overflow-hidden">
                    <motion.div
                      animate={{ y: [0, 16, 0] }}
                      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                      className="absolute top-0 left-0 w-full h-2.5 bg-[#00FFCC] rounded-full"
                    />
                  </div>
                </div>
              </section>

              {/* SECTION: THE SCROLL DOWN METHODOLOGY SECTION */}
              <section className="w-full max-w-5xl px-6 py-24 space-y-16 flex flex-col items-center">
                <div className="space-y-3 text-center max-w-2xl">
                  <motion.span
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-[10px] font-mono tracking-[0.3em] text-[#00FFCC] font-bold uppercase block"
                  >
                    THE PULSEPATH FRAMEWORK
                  </motion.span>
                  <motion.h2
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.1 }}
                    className="text-3xl md:text-5xl font-extrabold tracking-tight text-white font-sans"
                  >
                    The PulsePath Methodology
                  </motion.h2>
                  <motion.p
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.2 }}
                    className="text-xs md:text-sm text-neutral-400 font-light uppercase tracking-wider"
                  >
                    Under the hood of the multi-nodal supply chain carbon telemetry.
                  </motion.p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
                  {/* Card A */}
                  <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-100px" }}
                    transition={{ duration: 0.6 }}
                    className="backdrop-blur-xl bg-white/[0.03] border border-white/10 rounded-2xl p-8 hover:bg-white/[0.07] hover:border-[#00FFCC]/40 transition-all text-left space-y-4 shadow-lg group"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#00FFCC]/10 border border-[#00FFCC]/20 flex items-center justify-center text-[#00FFCC] group-hover:scale-110 transition-transform">
                      <Cpu className="w-5 h-5" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-xl font-bold text-white">AI-Powered Tracking</h3>
                      <p className="text-sm text-neutral-400 font-light leading-relaxed">
                        We map complex supply chains using real-time global trade data.
                      </p>
                    </div>
                  </motion.div>

                  {/* Card B */}
                  <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-100px" }}
                    transition={{ duration: 0.6, delay: 0.15 }}
                    className="backdrop-blur-xl bg-white/[0.03] border border-white/10 rounded-2xl p-8 hover:bg-white/[0.07] hover:border-[#00FFCC]/40 transition-all text-left space-y-4 shadow-lg group"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#00FFCC]/10 border border-[#00FFCC]/20 flex items-center justify-center text-[#00FFCC] group-hover:scale-110 transition-transform">
                      <Layers className="w-5 h-5" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-xl font-bold text-white">Carbon Precision</h3>
                      <p className="text-sm text-neutral-400 font-light leading-relaxed">
                        Every factory, flight, and freight ship is mathematically audited.
                      </p>
                    </div>
                  </motion.div>

                  {/* Card C */}
                  <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-100px" }}
                    transition={{ duration: 0.6, delay: 0.3 }}
                    className="backdrop-blur-xl bg-white/[0.03] border border-white/10 rounded-2xl p-8 hover:bg-white/[0.07] hover:border-[#00FFCC]/40 transition-all text-left space-y-4 shadow-lg group"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#00FFCC]/10 border border-[#00FFCC]/20 flex items-center justify-center text-[#00FFCC] group-hover:scale-110 transition-transform">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-xl font-bold text-white">Actionable Insights</h3>
                      <p className="text-sm text-neutral-400 font-light leading-relaxed">
                        Turn raw transit data into clear environmental impact reports.
                      </p>
                    </div>
                  </motion.div>
                </div>

                <footer className="pt-16 pb-6 text-center text-[10px] font-mono tracking-[0.2em] text-neutral-500 uppercase">
                  &copy; 2026 PulsePath AI Neural Audit &bull; VisionOS Core Interface
                </footer>
              </section>
            </motion.div>
          )}

          {/* STATE B: ULTRA-CLEAN BULLETPROOF SCANNING ANIMATION PAGE */}
          {scanState === 'scanning' && (
            <motion.section
              key="scanning-stage"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="flex-1 w-full flex flex-col items-center justify-center px-6 min-h-screen"
              id="scanning-scene"
            >
              <div className="space-y-6 text-center max-w-md p-8 rounded-3xl backdrop-blur-2xl bg-white/[0.01] border border-white/5">
                <div className="flex justify-center">
                  <div className="relative w-16 h-16 flex items-center justify-center">
                    <Loader2 className="w-12 h-12 text-[#00FFCC] animate-spin shrink-0" />
                    <Cpu className="absolute w-5 h-5 text-[#00FFCC] animate-pulse" />
                  </div>
                </div>

                <div className="space-y-2">
                  <motion.p
                    animate={{ opacity: [0.4, 1, 0.4] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                    className="text-xs font-mono tracking-widest text-[#00FFCC] font-bold uppercase"
                  >
                    INITIALIZING NEURAL AUDIT...
                  </motion.p>
                  <p className="text-xs text-neutral-500 font-mono">
                    Constructing material journey for {scannedProduct}
                  </p>
                </div>
              </div>
            </motion.section>
          )}

          {/* STATE C: HIGH-END VERTICAL TIMELINE RESULTS REPORT */}
          {scanState === 'complete' && (
            <motion.section
              key="complete-stage"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6 }}
              className="w-full max-w-3xl px-6 py-24 flex flex-col items-center min-h-screen"
              id="results-scene"
            >
              {/* Clean Summary Indicator */}
              <div className="text-center space-y-2 mb-10 w-full pt-10">
                <span className="text-[10px] font-mono tracking-[0.25em] text-[#00FFCC] font-bold uppercase">
                  DECONSTRUCTING SUPPLY CHAIN MATRICES
                </span>
                <p className="text-xl font-light text-neutral-400 font-mono">
                  Target Product: <span className="text-white font-bold font-sans uppercase">{scannedProduct}</span>
                </p>
              </div>

              {/* Glassmorphism Timeline Stack */}
              <div className="flex flex-col gap-6 w-full pb-12">
                
                {/* --- CARD 1: RAW EXTRACTION --- */}
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                  className="backdrop-blur-xl bg-white/5 border border-white/10 hover:border-[#00FFCC]/40 rounded-2xl p-8 hover:bg-white/10 transition-all flex flex-col md:flex-row md:items-start justify-between gap-4 group"
                >
                  <div className="space-y-3 flex-1 text-left">
                    <span className="text-[11px] font-mono tracking-widest text-[#00FFCC] font-bold uppercase">
                      Phase 1: Source
                    </span>
                    <h3 className="text-2xl font-bold text-white font-sans">
                      Raw Extraction
                    </h3>
                    <p className="text-base text-neutral-300 font-light leading-relaxed">
                      {computedMetrics.card1Text}
                    </p>
                  </div>
                  <div className="text-left md:text-right mt-1 shrink-0 font-mono text-[10px] text-[#00FFCC]/75 uppercase tracking-widest border border-[#00FFCC]/20 px-2.5 py-1 rounded bg-[#00FFCC]/5 self-start">
                    SECURED ORIGIN
                  </div>
                </motion.div>

                {/* --- CARD 2: GLOBAL TRANSIT --- */}
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 0.6, ease: "easeOut", delay: 0.1 }}
                  className="backdrop-blur-xl bg-white/5 border border-white/10 hover:border-[#00FFCC]/40 rounded-2xl p-8 hover:bg-white/10 transition-all flex flex-col md:flex-row md:items-start justify-between gap-4 group"
                >
                  <div className="space-y-3 flex-1 text-left">
                    <span className="text-[11px] font-mono tracking-widest text-[#00FFCC] font-bold uppercase">
                      Phase 2: Global Transit
                    </span>
                    <h3 className="text-2xl font-bold text-white font-sans">
                      Global Transit
                    </h3>
                    <p className="text-base text-neutral-300 font-light leading-relaxed">
                      {computedMetrics.card2Text}
                    </p>
                  </div>
                  <div className="text-left md:text-right mt-1 shrink-0 font-mono text-[10px] text-[#00FFCC]/75 uppercase tracking-widest border border-[#00FFCC]/20 px-2.5 py-1 rounded bg-[#00FFCC]/5 self-start">
                    IN TRANSIT
                  </div>
                </motion.div>

                {/* --- CARD 3: TOTAL CARBON PAYOFF (RED/ORANGE GLOW CARD) --- */}
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 0.6, ease: "easeOut", delay: 0.2 }}
                  className="backdrop-blur-2xl bg-red-950/5 border border-red-500/40 hover:border-red-500/60 rounded-2xl p-8 transition-all flex flex-col md:flex-row md:items-start justify-between gap-6 shadow-[0_0_40px_rgba(239,68,68,0.1)] hover:shadow-[0_0_50px_rgba(239,68,68,0.15)] group"
                >
                  <div className="space-y-3 flex-1 text-left">
                    <span className="text-[11px] font-mono tracking-widest text-red-400 font-bold uppercase">
                      Phase 3: Carbon Penalty
                    </span>
                    <h3 className="text-2xl font-bold text-white font-sans">
                      Total Ecological Impact
                    </h3>
                    <p className="text-base text-red-200/80 font-light leading-relaxed italic">
                      {computedMetrics.card3Text}
                    </p>
                  </div>
                  <div className="text-left md:text-right mt-1 shrink-0 font-mono text-[10px] text-red-400 uppercase tracking-widest border border-red-500/30 px-2.5 py-1 rounded bg-red-500/5 self-start">
                    CRITICAL METRIC
                  </div>
                </motion.div>

              </div>

              {/* Action Reset Buttons */}
              <div className="flex gap-4 items-center justify-center pt-8">
                <button
                  type="button"
                  onClick={() => {
                    setScanState('idle');
                    setProductQuery("Coffee Beans");
                  }}
                  className="px-8 py-3 rounded-full border border-white/10 hover:border-[#00FFCC]/50 text-xs font-mono tracking-widest uppercase hover:bg-white/5 transition-all cursor-pointer text-white"
                >
                  AUDIT ANOTHER TARGET
                </button>
              </div>

              <footer className="pt-24 text-center text-[10px] font-mono tracking-[0.2em] text-neutral-500 uppercase">
                &copy; 2026 TrueCost Systems &bull; Architectural VisionOS Design
              </footer>
            </motion.section>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}
