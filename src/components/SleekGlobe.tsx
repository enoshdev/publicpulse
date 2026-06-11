import { useEffect, useRef, useState, useMemo } from "react";
import Globe, { GlobeMethods } from "react-globe.gl";
import { TraceNode } from "../types";

interface SleekGlobeProps {
  nodes: TraceNode[];
  activeNodeIndex: number;
  onSelectNode: (idx: number) => void;
  transitionState: "landing" | "transitioning" | "command-center";
}

export default function SleekGlobe({
  nodes,
  activeNodeIndex,
  onSelectNode,
  transitionState,
}: SleekGlobeProps) {
  const globeRef = useRef<GlobeMethods | null>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 800 });
  const [hasMounted, setHasMounted] = useState(false);

  // Resize handler to ensure 100% accurate responsive rendering
  useEffect(() => {
    setHasMounted(true);
    const updateSize = () => {
      const container = document.getElementById("globe-canvas-parent");
      if (container) {
        setDimensions({
          width: container.clientWidth,
          height: container.clientHeight,
        });
      }
    };
    
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  // Slowly nudge coordinate camera to find active nodes or reset base of view on transitions
  useEffect(() => {
    if (!globeRef.current) return;

    if (transitionState === "landing" || nodes.length === 0) {
      // General view
      globeRef.current.pointOfView({ lat: 20, lng: 0, altitude: 2.2 }, 1500);
      
      // Auto-rotation toggle
      globeRef.current.controls().autoRotate = true;
      globeRef.current.controls().autoRotateSpeed = 1.0;
    } else {
      // Focus in on the active node with elegant, slow transition speed
      const target = nodes[activeNodeIndex];
      if (target) {
        globeRef.current.controls().autoRotate = false;
        globeRef.current.pointOfView(
          { lat: target.lat, lng: target.lng, altitude: 1.45 },
          2000
        );
      }
    }
  }, [transitionState, nodes, activeNodeIndex]);

  // Map arcs between consecutive supply chain nodes
  const arcsData = useMemo(() => {
    if (!nodes || nodes.length < 2) return [];
    return nodes.slice(0, nodes.length - 1).map((node, idx) => {
      const nextNode = nodes[idx + 1];
      const maxPollution = Math.max(node.pollutionLevel, nextNode.pollutionLevel);
      return {
        startLat: node.lat,
        startLng: node.lng,
        endLat: nextNode.lat,
        endLng: nextNode.lng,
        // High carbon nodes get elegant orange-crimson, low get clean cyan
        color: maxPollution > 0.6 ? "#ff4d5a" : "#00f0ff",
        label: `${node.stage} ➔ ${nextNode.stage}`,
      };
    });
  }, [nodes]);

  // Nodes styled with absolute precision using Apple-like glowing parameters
  const pointsData = useMemo(() => {
    return nodes.map((node, i) => {
      const isActive = i === activeNodeIndex;
      return {
        lat: node.lat,
        lng: node.lng,
        size: isActive ? 0.32 : 0.18,
        color: isActive ? "#ffffff" : "#00f3ff",
        label: `${node.stage}: ${node.name}`,
        index: i,
      };
    });
  }, [nodes, activeNodeIndex]);

  // Ripple coordinates to focus users on the direct spot of action
  const ringsData = useMemo(() => {
    if (nodes.length === 0) return [];
    const node = nodes[activeNodeIndex];
    if (!node) return [];
    return [{
      lat: node.lat,
      lng: node.lng,
      maxR: 12,
      propagationSpeed: 2,
      color: node.pollutionLevel > 0.6 ? "#ff3344" : "#00f0ff",
    }];
  }, [nodes, activeNodeIndex]);

  if (!hasMounted) {
    return (
      <div className="w-full h-full flex items-center justify-center font-mono text-xs text-white/50">
        INITIALIZING SPHERICAL GRID...
      </div>
    );
  }

  return (
    <div id="globe-canvas-parent" className="w-full h-full relative cursor-grab active:cursor-grabbing">
      <Globe
        ref={globeRef}
        width={dimensions.width}
        height={dimensions.height}
        backgroundColor="rgba(0,0,0,0)"
        
        // Premium earth night lights that gives high-quality consumer aesthetic
        globeImageUrl="//unpkg.com/three-globe/example/img/earth-night.jpg"
        bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
        
        // Arc rendering
        arcsData={arcsData}
        arcColor="color"
        arcDashLength={0.4}
        arcDashGap={0.15}
        arcDashAnimateTime={2500}
        arcStroke={1.4}
        arcAltitude={0.25}

        // Custom location rings
        ringsData={ringsData}
        ringColor="color"
        ringMaxRadius="maxR"
        ringPropagationSpeed="propagationSpeed"

        // Location targets list
        htmlElementsData={pointsData}
        htmlElement={(d: any) => {
          const el = document.createElement("div");
          const size = d.index === activeNodeIndex ? "w-4 h-4 shadow-[0_0_15px_#00f0ff]" : "w-2.5 h-2.5 opacity-60";
          const border = d.index === activeNodeIndex ? "border-2 border-white" : "border border-cyan-400";
          const color = d.index === activeNodeIndex ? "bg-[#00f0ff]" : "bg-[#00778c]";
          
          el.className = `${size} ${border} ${color} rounded-full cursor-pointer transition-all duration-300 transform -translate-x-1/2 -translate-y-1/2 hover:scale-150`;
          
          el.onclick = (e) => {
            e.stopPropagation();
            onSelectNode(d.index);
          };
          
          return el;
        }}
      />
    </div>
  );
}
