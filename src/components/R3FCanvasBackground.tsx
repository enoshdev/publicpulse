import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import * as THREE from "three";

interface R3FCanvasBackgroundProps {
  scrollProgress: number;
}

function WireframeGlobe() {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      const time = state.clock.getElapsedTime();
      // Steady premium spin
      meshRef.current.rotation.y = time * 0.15;
      meshRef.current.rotation.x = Math.sin(time * 0.05) * 0.1;
    }
  });

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[2.5, 64, 64]} />
      <meshBasicMaterial
        color="#00FFCC"
        wireframe={true}
        transparent={true}
        opacity={0.15}
      />
    </mesh>
  );
}

export default function R3FCanvasBackground({ scrollProgress }: R3FCanvasBackgroundProps) {
  return (
    <div className="fixed inset-0 -z-10 bg-black">
      <Canvas
        camera={{ position: [0, 0, 5.5], fov: 60 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.5} />
        
        {/* Spinning wireframe globe */}
        <WireframeGlobe />

        {/* Dense deep starry environment */}
        <Stars
          radius={100}
          depth={50}
          count={5000}
          factor={4}
          speed={1}
        />
      </Canvas>
    </div>
  );
}
