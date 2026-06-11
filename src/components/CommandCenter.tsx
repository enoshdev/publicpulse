import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { TraceNode, TraceResult } from "../types";
import EnergyBlob from "./EnergyBlob";
import { LucideIcon, Globe, MapPin, ShieldAlert, Cpu, Activity, RefreshCw, Zap, Flame, Info } from "lucide-react";

interface CommandCenterProps {
  traceData: TraceResult;
  activeNodeIndex: number;
  onSelectNode: (index: number) => void;
  onSearchProduct: (product: string) => void;
  isLoading: boolean;
}

// Custom sci-fi Web Audio synthesizer for tactile feedback beeps
const playBeep = (freq: number, type: "sine" | "sawtooth" | "triangle" | "square" = "sine", duration = 0.08) => {
  try {
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    
    gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
    
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) {
    // Web audio API not permitted/blocked by iframe/sandbox state
  }
};

export default function CommandCenter({
  traceData,
  activeNodeIndex,
  onSelectNode,
  onSearchProduct,
  isLoading,
}: CommandCenterProps) {
  const [inputVal, setInputVal] = useState("");
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  
  // Scramble text animation state
  const [scrambleKey, setScrambleKey] = useState(0);

  // Track mouse coordinates for immersive panel parallax
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const rx = (e.clientX / window.innerWidth - 0.5) * 2; // -1 to 1
      const ry = (e.clientY / window.innerHeight - 0.5) * 2;
      setMousePos({ x: rx, y: ry });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // Play subtle sound nodes on dynamic updates
  useEffect(() => {
    playBeep(880, "sine", 0.06);
    setScrambleKey(prev => prev + 1);
  }, [activeNodeIndex, traceData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputVal.trim()) {
      playBeep(1200, "sine", 0.15);
      onSearchProduct(inputVal.trim());
    }
  };

  const activeNode = traceData.nodes[activeNodeIndex] || traceData.nodes[0];

  // Colors based on carbon penalty of node
  const getCarbonPenaltyColor = (penalty: string) => {
    const p = penalty.toUpperCase();
    if (p === "SEVERE" || p === "CRITICAL") return "text-[#FF0033] border-[#FF0033]/30 bg-[#FF0033]/10";
    if (p === "HIGH") return "text-orange-500 border-orange-500/30 bg-orange-500/10";
    if (p === "MEDIUM") return "text-[#00FFFF] border-[#00FFFF]/30 bg-[#00FFFF]/10";
    return "text-[#00FF66] border-[#00FF66]/30 bg-[#00FF66]/10";
  };

  return (
    <div className="absolute inset-0 w-full h-full pointer-events-none z-10 flex flex-col justify-between p-6 select-none font-sans overflow-hidden">
      
      {/* ========================================================= */}
      {/* TOP HEADER SECTION                                        */}
      {/* ========================================================= */}
      <header 
        style={{
          transform: `translate(${mousePos.x * 4}px, ${mousePos.y * 3}px)`,
        }}
        className="w-full flex justify-between items-start pointer-events-auto transition-transform duration-300 ease-out"
        id="pulsepath_top_header"
      >
        {/* Wireframe P Logo Container */}
        <div className="flex items-center gap-4 bg-black/60 backdrop-blur-xl px-5 py-3 border border-white/10 rounded-lg shadow-2xl shadow-cyan-500/5 glow-cyan" id="branding_group">
          <div className="relative w-8 h-8 flex items-center justify-center border border-cyan-500/40 rounded animate-pulse bg-cyan-950/20">
            {/* Absolute custom isometric wireframe matrix core */}
            <span className="text-cyan-400 font-mono text-xl font-bold italic tracking-tighter">P</span>
            <div className="absolute inset-0 border border-t-[#00FFFF] border-b-[#FF0033] opacity-60"></div>
          </div>
          <div className="flex flex-col">
            <span className="font-mono text-lg font-extrabold tracking-widest text-white">
              PULSE<span className="text-[#00FFFF]">PATH</span><span className="text-xs text-white/40 tracking-normal font-light">.AI</span>
            </span>
            <span className="text-[9px] font-mono tracking-widest text-[#00FFFF]/60">CARBON TRACING ORBIT</span>
          </div>
        </div>

        {/* Global Tracker HUD Status banner */}
        <div className="hidden md:flex flex-col items-center bg-black/60 backdrop-blur-xl px-6 py-2 border border-white/10 rounded-lg shadow-2xl">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#00FF66] animate-ping"></span>
            <span className="text-xs font-mono uppercase tracking-[0.25em] text-[#00FF66]">
              {isLoading ? "RECONFIGURING COORDINATES..." : "SECURE ENVIRO-LINK STABLE"}
            </span>
          </div>
          <div className="text-[10px] font-mono text-white/50 tracking-wider mt-1">
            TARGET AUDIT: <span className="text-[#00FFFF] font-bold uppercase">{traceData.product}</span>
          </div>
        </div>

        {/* Floating Holographic Mission Display */}
        <div 
          className="max-w-xs bg-black/60 backdrop-blur-xl px-5 py-3 border border-white/10 rounded-lg shadow-2xl glass-panel relative" 
          id="mission_indicator"
        >
          <div className="absolute top-1 right-2 flex gap-1">
            <span className="text-[8px] font-mono text-cyan-400/50">SYS.ON</span>
          </div>
          <p className="text-[10.5px] font-mono leading-relaxed text-white/80 select-text">
            <span className="text-[#00FFFF] font-bold">SCAN STATUS:</span> Trace target resource carbon trail across 5 dimensional geographic lifecycles. Click orbital nodes to capture regional variances.
          </p>
        </div>
      </header>

      {/* ========================================================= */}
      {/* MAIN TELEMETRY CONTENT PANELS                             */}
      {/* ========================================================= */}
      <main className="flex-1 w-full grid grid-cols-1 lg:grid-cols-12 gap-6 my-6 overflow-hidden items-center">
        
        {/* LEFT COMPONENT: STAGE CHRONOLOGY TIMELINE */}
        <div 
          style={{
            transform: `translate(${mousePos.x * 12}px, ${mousePos.y * 12}px) rotateY(${mousePos.x * 1.5}deg) rotateX(${-mousePos.y * 1.2}deg)`,
          }}
          className="col-span-1 lg:col-span-4 bg-black/50 backdrop-blur-2xl p-5 border border-white/10 rounded-xl pointer-events-auto transition-transform duration-300 ease-out glass-panel flex flex-col justify-between h-[480px]"
          id="lifecycle_chronology_panel"
        >
          <div>
            <div className="flex justify-between items-center border-b border-white/10 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#00FFFF]" />
                <span className="text-xs font-mono uppercase tracking-widest text-[#00FFFF] font-medium"> SUPPLY LIFECYCLE PATH</span>
              </div>
              <span className="text-[9px] font-mono text-white/40">TRACE STEPS : 5/5</span>
            </div>

            {/* Stages vertical flow list */}
            <div className="flex flex-col gap-3 relative">
              <div className="absolute left-[15px] top-4 bottom-4 w-[1px] bg-white/10 border-dashed"></div>

              {traceData.nodes.map((nd, idx) => {
                const isActive = idx === activeNodeIndex;
                const isCrimson = nd.pollutionLevel > 0.6;
                const isMossGreen = nd.pollutionLevel < 0.35;
                const bulletColorClass = isCrimson ? "bg-[#FF0033] shadow-[#FF0033]/50" : isMossGreen ? "bg-[#00FF66] shadow-[#00FF66]/50" : "bg-[#00FFFF] shadow-[#00FFFF]/50";

                return (
                  <button
                    key={`${idx}-${nd.name}`}
                    onClick={() => {
                      playBeep(440 + idx * 80, "sine", 0.08);
                      onSelectNode(idx);
                    }}
                    onMouseEnter={() => playBeep(920, "sine", 0.02)}
                    className={`relative flex items-start gap-4 p-3 rounded-lg text-left transition-all duration-300 border ${
                      isActive
                        ? "bg-[#00FFFF]/5 border-[#00FFFF]/30 shadow-lg shadow-cyan-500/5 translate-x-1"
                        : "bg-transparent border-transparent hover:bg-white/5 hover:translate-x-1 hover:border-white/10"
                    }`}
                  >
                    {/* Ring Bullet */}
                    <div className="relative mt-1 flex-shrink-0 z-10">
                      <div className={`w-2.5 h-2.5 rounded-full ${bulletColorClass} shadow-[0_0_10px_rgba(0,10,10,1)]`}></div>
                      {isActive && (
                        <span className="absolute -inset-1.5 border border-cyan-400 rounded-full animate-ping opacity-60"></span>
                      )}
                    </div>

                    <div className="flex flex-col leading-tight">
                      <span className="text-[10px] font-mono text-white/40 uppercase tracking-widest">
                        PHASE 0{idx + 1} // {nd.stage}
                      </span>
                      <span className={`text-sm font-bold tracking-tight mt-0.5 ${isActive ? "text-[#00FFFF]" : "text-white/80"}`}>
                        {nd.name}
                      </span>
                      <span className="text-[11px] font-mono text-white/55 mt-0.5 flex items-center gap-1">
                        <MapPin className="w-2.5 h-2.5" /> {nd.location}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-white/5 pt-3 mt-4 text-[9px] font-mono text-white/30 tracking-wider flex justify-between">
            <span>AUDIT CLASSIFICATION STAT</span>
            <span className="text-cyan-400">PULSE: COMMITTED READY</span>
          </div>
        </div>

        {/* CENTER COMPONENT: BLANK FOR WEBGL FOCUS */}
        <div className="col-span-1 lg:col-span-4 h-full relative pointer-events-none"></div>

        {/* RIGHT COMPONENT: GLOWING DETAILS CARD AND INTEGRATED BLOB */}
        <div 
          style={{
            transform: `translate(${mousePos.x * -18}px, ${mousePos.y * -18}px) rotateY(${mousePos.x * -2}deg) rotateX(${-mousePos.y * -1.5}deg)`,
          }}
          className="col-span-1 lg:col-span-4 bg-black/50 backdrop-blur-2xl p-5 border border-white/10 rounded-xl pointer-events-auto transition-transform duration-300 ease-out glass-panel flex flex-col justify-between min-h-[480px] h-[480px] relative overflow-hidden"
          id="holographic_telemetry_panel"
        >
          {/* Animated Matrix Scanlines running in card margin */}
          <div className="absolute inset-x-0 top-0 h-4 bg-gradient-to-b from-[#00FFFF]/5 to-transparent pointer-events-none animate-[pulse_4s_infinite]"></div>

          <div className="h-full flex flex-col justify-between" id="telemetry_card_interior">
            {/* Header Telemetry stats */}
            <div>
              <div className="flex justify-between items-center border-b border-white/10 pb-3 mb-4">
                <div className="flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-[#00FFFF] animate-pulse" />
                  <span className="text-xs font-mono uppercase tracking-widest text-[#00FFFF] font-medium"> HOLOGRAPHIC ENVIRO-TELEMETRY</span>
                </div>
                <span className="text-[9px] font-mono text-[#00FFFF] border border-cyan-500/20 px-1 bg-cyan-950/20">LIVE COGNITION</span>
              </div>

              {/* Node Title with Custom Animation */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${scrambleKey}-${activeNode.name}`}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-4"
                >
                  <div>
                    <span className="text-[10px] font-mono tracking-[0.2em] text-white/40 uppercase">NODE IDENTIFIER</span>
                    <h2 className="text-xl font-bold text-white tracking-tight leading-none mt-1">
                      {activeNode.name}
                    </h2>
                    <p className="text-xs text-[#00FFFF]/80 font-mono mt-0.5 flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> {activeNode.location} (LAT: {activeNode.lat.toFixed(4)}, LNG: {activeNode.lng.toFixed(4)})
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="border border-white/5 bg-white/2 p-2.5 rounded">
                      <span className="text-[9px] font-mono text-white/30 uppercase block">SUPPLY LAYER</span>
                      <span className="text-[12px] font-mono text-white/80 font-semibold block uppercase truncate mt-0.5">
                        {activeNode.stage}
                      </span>
                    </div>

                    <div className="border border-white/5 bg-white/2 p-2.5 rounded">
                      <span className="text-[9px] font-mono text-white/30 uppercase block">PENALTY METRIC</span>
                      <span className={`text-[12.5px] font-mono font-bold block border px-1.5 py-0.5 rounded text-center uppercase tracking-wider mt-0.5 ${getCarbonPenaltyColor(activeNode.carbonPenalty)}`}>
                        {activeNode.carbonPenalty}
                      </span>
                    </div>
                  </div>

                  {/* Ecological Regional Variance Indicator description with holographic layout */}
                  <div className="border border-white/10 bg-[#00FFFF]/2 p-3 rounded bg-cyan-950/5 relative">
                    <span className="text-[9px] font-mono text-[#00FFFF]/50 block uppercase tracking-wider flex items-center gap-1 pb-1 border-b border-cyan-500/10 mb-1.5">
                      <Info className="w-3 h-3" /> REGIONAL ECO-COMPLIANCE VARIANCE
                    </span>
                    <p className="text-[11.5px] font-mono leading-relaxed text-white/85 select-text">
                      {activeNode.variance}
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Bottom Section: Morphing 3D Energy Blob */}
            <div className="flex gap-4 items-center border-t border-white/10 pt-4 mt-4 bg-black/20 relative rounded-lg">
              <div className="flex-1 flex flex-col justify-center gap-0.5">
                <span className="text-[9px] font-mono text-white/30 block uppercase font-medium">CARBON MASS DUMP SEVERITY</span>
                <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden mt-1 max-w-[200px]">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${activeNode.pollutionLevel * 100}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className={`h-full rounded-full ${
                      activeNode.pollutionLevel > 0.6 ? "bg-[#FF0033]" : activeNode.pollutionLevel < 0.35 ? "bg-[#00FF66]" : "bg-[#00FFFF]"
                    }`}
                  ></motion.div>
                </div>
                <span className="text-[10px] font-mono text-white/60 tracking-wider mt-1">
                  INDEX POTENCY: <span className="font-bold text-white">{(activeNode.pollutionLevel * 100).toFixed(0)} CPX</span>
                </span>
              </div>

              {/* Beautiful, organic fluid morphing Canvas Blob */}
              <div className="w-[85px] h-[85px] border border-white/5 rounded-lg bg-black/40 relative flex items-center justify-center flex-shrink-0">
                <EnergyBlob pollutionLevel={activeNode.pollutionLevel} className="w-full h-full" />
                <span className="absolute bottom-1 right-1.5 text-[8px] font-mono text-[#00FFFF]/50">CORE_BLOB</span>
              </div>
            </div>

          </div>
        </div>
      </main>

      {/* ========================================================= */}
      {/* BOTTOM INPUT PORTAL                                       */}
      {/* ========================================================= */}
      <footer 
        style={{
          transform: `translate(${mousePos.x * 6}px, ${mousePos.y * 4}px)`,
        }}
        className="w-full pointer-events-auto transition-transform duration-300 ease-out z-20"
        id="pulsepath_bottom_footer"
      >
        <div className="max-w-2xl mx-auto bg-black/75 backdrop-blur-xl p-4 border border-cyan-500/20 rounded-xl shadow-2xl glow-cyan flex flex-col gap-2 relative">
          
          <div className="flex justify-between items-center text-[10px] font-mono text-cyan-400">
            <span className="flex items-center gap-1.5 uppercase tracking-widest font-bold">
              <Zap className="w-3.5 h-3.5 text-[#00FFFF] animate-bounce" /> TRACE INVENTORY ACCESS PORTAL
            </span>
            <span className="text-white/40 tracking-normal">AUDIT PIPELINE VER. 9.1</span>
          </div>

          <form onSubmit={handleSubmit} className="flex gap-2 items-center mt-1">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Target recognized product for immediate environmental audit (e.g. Avocado, Fuel, Battery)..."
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                disabled={isLoading}
                className="w-full bg-black/60 border border-white/10 rounded-lg py-2.5 px-4 text-xs font-mono text-white placeholder-white/30 focus:outline-none focus:border-[#00FFFF] focus:ring-1 focus:ring-[#00FFFF] transition-all disabled:opacity-50"
              />
              <div className="absolute right-3.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                <span className="text-[10px] font-mono text-white/20 select-none">⏎</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading || !inputVal.trim()}
              onMouseEnter={() => playBeep(1000, "sine", 0.015)}
              className="bg-cyan-950/40 hover:bg-cyan-500/15 text-[#00FFFF] border border-cyan-500/40 font-mono text-xs px-5 py-2.5 rounded-lg uppercase tracking-wider transition-all duration-300 flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isLoading ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Flame className="w-3.5 h-3.5" />
              )}
              {isLoading ? "AUDITING..." : "EXECUTE"}
            </button>
          </form>

          {/* Quick preset hotlinks to demonstrate versatility with zero configuration */}
          <div className="flex items-center gap-2 mt-1">
            <span className="text-[9px] font-mono text-white/30 uppercase tracking-widest">SUSTAINED TELEMETRY CHANNELS:</span>
            {["Lithium Batteries", "Aviation Fuel", "Avocados", "Microchip Silicon"].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  playBeep(980, "sine", 0.05);
                  setInputVal(preset);
                  onSearchProduct(preset);
                }}
                className="text-[9px] font-mono text-white/50 hover:text-[#00FFFF] border border-white/5 hover:border-cyan-500/25 px-1.5 py-0.5 rounded transition-all cursor-pointer"
              >
                #{preset}
              </button>
            ))}
          </div>

        </div>
      </footer>

    </div>
  );
}
