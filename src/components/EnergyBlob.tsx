import { useEffect, useRef } from "react";

interface EnergyBlobProps {
  pollutionLevel: number; // 0.0 to 1.0
  className?: string;
}

export default function EnergyBlob({ pollutionLevel, className = "" }: EnergyBlobProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    let time = 0;

    // Pollution drives color, noise amplitude, and speed
    // 0 = Moss Green, 0.5 = Cyber Cyan, 1.0 = Toxic Crimson
    const getBlobColors = (pct: number) => {
      if (pct < 0.5) {
        // Blend green and cyan
        const ratio = pct * 2;
        const r = Math.round(0 * (1 - ratio) + 0 * ratio);
        const g = Math.round(255 * (1 - ratio) + 255 * ratio);
        const b = Math.round(102 * (1 - ratio) + 255 * ratio);
        return {
          core: `rgba(${r}, ${g}, ${b}, 0.8)`,
          shield: `rgba(${r}, ${g}, ${b}, 0.15)`,
          glow: `rgba(${r}, ${g}, ${b}, 0.03)`,
          glowColor: `rgba(${r}, ${g}, ${b}, 0.4)`
        };
      } else {
        // Blend cyan and crimson
        const ratio = (pct - 0.5) * 2;
        const r = Math.round(0 * (1 - ratio) + 255 * ratio);
        const g = Math.round(255 * (1 - ratio) + 0 * ratio);
        const b = Math.round(255 * (1 - ratio) + 51 * ratio);
        return {
          core: `rgba(${r}, ${g}, ${b}, 0.82)`,
          shield: `rgba(${r}, ${g}, ${b}, 0.18)`,
          glow: `rgba(${r}, ${g}, ${b}, 0.04)`,
          glowColor: `rgba(${r}, ${g}, ${b}, 0.5)`
        };
      }
    };

    const colors = getBlobColors(pollutionLevel);

    const resize = () => {
      const parent = canvas.parentElement;
      if (parent) {
        canvas.width = parent.clientWidth;
        canvas.height = parent.clientHeight;
      }
    };
    resize();
    window.addEventListener("resize", resize);

    const render = () => {
      time += 0.02 + pollutionLevel * 0.03; // Faster pulse for high pollution
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      const baseRadius = Math.min(canvas.width, canvas.height) * 0.28;

      ctx.save();
      
      // Layer 1: Ambient outer aura glow
      const outerGlow = ctx.createRadialGradient(cx, cy, baseRadius * 0.5, cx, cy, baseRadius * 1.8);
      outerGlow.addColorStop(0, colors.glowColor);
      outerGlow.addColorStop(0.5, colors.shield);
      outerGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = outerGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, baseRadius * 1.8, 0, Math.PI * 2);
      ctx.fill();

      // Layer 2: Shifting fluid perimeter
      ctx.beginPath();
      const numPoints = 12;
      for (let i = 0; i < numPoints; i++) {
        const angle = (i / numPoints) * Math.PI * 2;
        
        // Fluid morph calculation using sin waves
        const offset = Math.sin(angle * 3 + time * 2) * (12 + pollutionLevel * 20) + 
                       Math.cos(angle * 5 - time) * (6 + pollutionLevel * 10);
        
        const r = baseRadius + offset;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.closePath();
      
      const gradient = ctx.createRadialGradient(cx, cy, baseRadius * 0.1, cx, cy, baseRadius * 1.2);
      gradient.addColorStop(0, colors.core);
      gradient.addColorStop(0.6, colors.shield);
      gradient.addColorStop(1, "rgba(0,0,0,0)");
      
      ctx.fillStyle = gradient;
      ctx.fill();

      // Layer 3: Cybernetic scanning rings
      ctx.strokeStyle = colors.core;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, baseRadius * (1.1 + Math.sin(time) * 0.15), 0, Math.PI * 2);
      ctx.stroke();

      // Layer 4: Hot glowing center nucleolus
      const hotSpot = ctx.createRadialGradient(
        cx + Math.cos(time) * 4, cy + Math.sin(time) * 4, 0,
        cx, cy, baseRadius * 0.3
      );
      hotSpot.addColorStop(0, "#ffffff");
      hotSpot.addColorStop(0.4, colors.core);
      hotSpot.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = hotSpot;
      ctx.beginPath();
      ctx.arc(cx, cy, baseRadius * 0.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(animationId);
    };
  }, [pollutionLevel]);

  return (
    <div className={`relative flex items-center justify-center ${className}`} id="energy_blob_wrapper">
      <canvas ref={canvasRef} className="w-full h-full pointer-events-none" id="energy_blob_canvas" />
    </div>
  );
}
