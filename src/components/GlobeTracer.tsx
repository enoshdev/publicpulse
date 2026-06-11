import { useEffect, useRef } from "react";
import * as THREE from "three";
import { gsap } from "gsap";
import { TraceNode } from "../types";

interface GlobeTracerProps {
  nodes: TraceNode[];
  activeNodeIndex: number;
  onSelectNode: (index: number) => void;
  transitionState: "landing" | "transitioning" | "command-center";
  onTransitionComplete: () => void;
}

export default function GlobeTracer({
  nodes,
  activeNodeIndex,
  onSelectNode,
  transitionState,
  onTransitionComplete,
}: GlobeTracerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  
  // Keep mutable references for the animation frame loop to avoid React dependency triggers
  const stateRef = useRef({
    transitionState,
    nodes,
    activeNodeIndex,
    onSelectNode,
    isDragging: false,
    prevMouseX: 0,
    prevMouseY: 0,
    targetRotationX: 0,
    targetRotationY: 0,
    rotationX: 0,
    rotationY: 0,
    scale: 1,
    zoomTarget: 1,
    transitionFactor: 0, // 0 = Vortex, 1 = Globe Map
    implodeProgress: 0,
    scatterFactor: 0,
    introTimelineComplete: false
  });

  // Keep stateRef in sync with React prop changes
  useEffect(() => {
    stateRef.current.transitionState = transitionState;
    stateRef.current.nodes = nodes;
    stateRef.current.activeNodeIndex = activeNodeIndex;
  }, [transitionState, nodes, activeNodeIndex]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // --- SCENE SETUP ---
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x000000, 0.08);

    const camera = new THREE.PerspectiveCamera(
      60,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    camera.position.z = 15;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    // --- HEAVY LIGHT CONCEPTS ---
    const ambientLight = new THREE.AmbientLight(0x001a1a, 1.5);
    scene.add(ambientLight);

    const cyanPointLight = new THREE.PointLight(0x00ffff, 4, 30);
    cyanPointLight.position.set(5, 5, 5);
    scene.add(cyanPointLight);

    const redPointLight = new THREE.PointLight(0xff0033, 2, 30);
    redPointLight.position.set(-10, -5, -5);
    scene.add(redPointLight);

    // --- PARTICLE VORTEX & GLOBE INTEGRATION ---
    const particleCount = 3500;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);

    const vortexCoords: THREE.Vector3[] = [];
    const globCoords: THREE.Vector3[] = [];
    const scatterCoords: THREE.Vector3[] = [];

    const GLOBE_RADIUS = 4.2;

    // Build Math positions for Vortex & Globe points
    for (let i = 0; i < particleCount; i++) {
      // 1. Vortex Formulation (swirling helix/double attractor)
      const theta = (i / particleCount) * Math.PI * 65; // High twist
      const r = (i / particleCount) * 8.0 + 0.3 + Math.sin(theta * 0.2) * 0.8;
      const vx = Math.cos(theta) * r;
      const vy = (i / particleCount) * 10 - 5.0 + Math.cos(theta * 0.5) * 0.6;
      const vz = Math.sin(theta) * r;
      vortexCoords.push(new THREE.Vector3(vx, vy, vz));

      // 2. Holographic Globe map coordinates selection
      const phi = Math.acos(-1 + (2 * i) / particleCount);
      const thetaG = Math.sqrt(particleCount * Math.PI) * phi;
      const gx = GLOBE_RADIUS * Math.sin(phi) * Math.cos(thetaG);
      const gy = GLOBE_RADIUS * Math.sin(phi) * Math.sin(thetaG);
      const gz = GLOBE_RADIUS * Math.cos(phi);
      globCoords.push(new THREE.Vector3(gx, gy, gz));

      // 3. Scatter destination points
      const sx = (Math.random() - 0.5) * 35;
      const sy = (Math.random() - 0.5) * 35;
      const sz = (Math.random() - 0.5) * 35;
      scatterCoords.push(new THREE.Vector3(sx, sy, sz));

      // Initial positions in vertex pool set to vortex configuration
      positions[i * 3] = vx;
      positions[i * 3 + 1] = vy;
      positions[i * 3 + 2] = vz;

      // Color nodes: deep cyber cyan passing to dark blues
      colors[i * 3] = 0.0; // R
      colors[i * 3 + 1] = 0.8 + Math.random() * 0.2; // G
      colors[i * 3 + 2] = 0.9 + Math.random() * 0.1; // B
      
      sizes[i] = Math.random() * 2.2 + 0.7;
    }

    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    // Particle Shading & Texture creation (bioluminescent circular glow)
    const pCanvas = document.createElement("canvas");
    pCanvas.width = 16;
    pCanvas.height = 16;
    const pCtx = pCanvas.getContext("2d")!;
    const pGrad = pCtx.createRadialGradient(8, 8, 0, 8, 8, 8);
    pGrad.addColorStop(0, "rgba(255, 255, 255, 1)");
    pGrad.addColorStop(0.3, "rgba(0, 255, 255, 0.8)");
    pGrad.addColorStop(0.7, "rgba(0, 80, 200, 0.25)");
    pGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
    pCtx.fillStyle = pGrad;
    pCtx.fillRect(0, 0, 16, 16);
    const pTexture = new THREE.CanvasTexture(pCanvas);

    const particleMaterial = new THREE.PointsMaterial({
      size: 0.14,
      map: pTexture,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      vertexColors: true,
    });

    const particleSystem = new THREE.Points(geometry, particleMaterial);
    scene.add(particleSystem);

    // --- GLOBE WIREFRAME BASE ---
    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    // Dynamic Geodesic Cyber lines
    const sphereGeo = new THREE.SphereGeometry(GLOBE_RADIUS, 24, 24);
    const sphereMat = new THREE.MeshBasicMaterial({
      color: 0x003355,
      wireframe: true,
      transparent: true,
      opacity: 0.12,
    });
    const globeWireframe = new THREE.Mesh(sphereGeo, sphereMat);
    worldGroup.add(globeWireframe);

    // Sleek outer scanning rim
    const rimGeo = new THREE.RingGeometry(GLOBE_RADIUS + 0.04, GLOBE_RADIUS + 0.08, 64);
    const rimMat = new THREE.MeshBasicMaterial({
      color: 0x00ffff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.2,
    });
    const scanningRim = new THREE.Mesh(rimGeo, rimMat);
    scanningRim.rotation.x = Math.PI / 2;
    worldGroup.add(scanningRim);

    // --- GLOBAL SUPPLY NODES REDESIGNED ---
    const nodeGroup = new THREE.Group();
    worldGroup.add(nodeGroup);

    const latLngToVector3 = (lat: number, lng: number, radius: number) => {
      const phi = (90 - lat) * (Math.PI / 180);
      const theta = (lng + 180) * (Math.PI / 180);
      return new THREE.Vector3(
        -radius * Math.sin(phi) * Math.sin(theta),
        radius * Math.cos(phi),
        radius * Math.sin(phi) * Math.cos(theta)
      );
    };

    interface NodeVisual {
      mesh: THREE.Object3D;
      lat: number;
      lng: number;
      pos: THREE.Vector3;
      pulseRing: THREE.Mesh;
      pollutionColor: number;
    }
    let nodeVisuals: NodeVisual[] = [];
    let arcStreams: THREE.Line[] = [];
    let tracerParticles: { mesh: THREE.Mesh; path: THREE.Vector3[]; progress: number; speed: number; color: string }[] = [];

    const rebuildNodesAndArcs = () => {
      // Clear old nodes
      while (nodeGroup.children.length > 0) {
        nodeGroup.remove(nodeGroup.children[0]);
      }
      nodeVisuals = [];
      
      // Clear old arc entries
      arcStreams.forEach((arc) => scene.remove(arc));
      arcStreams = [];
      tracerParticles.forEach((tr) => scene.remove(tr.mesh));
      tracerParticles = [];

      const currentNodes = stateRef.current.nodes;
      if (!currentNodes || currentNodes.length === 0) return;

      // 1. Plot node coordinates
      currentNodes.forEach((nd, idx) => {
        const pos = latLngToVector3(nd.lat, nd.lng, GLOBE_RADIUS);
        const singleNodeGroup = new THREE.Group();
        singleNodeGroup.position.copy(pos);

        // Core Glowing Mesh (Crimson vs Moss Green vs Cyan)
        const isCrimson = nd.pollutionLevel > 0.6;
        const isMossGreen = nd.pollutionLevel < 0.35;
        const nodeColorHex = isCrimson ? 0xff0033 : isMossGreen ? 0x00ff66 : 0x00ffff;

        const coreGeo = new THREE.SphereGeometry(0.12, 16, 16);
        const coreMat = new THREE.MeshBasicMaterial({
          color: nodeColorHex,
          transparent: true,
          opacity: 0.9,
        });
        const coreMesh = new THREE.Mesh(coreGeo, coreMat);
        singleNodeGroup.add(coreMesh);

        // Holographic Cyber Rings
        const ringGeo = new THREE.RingGeometry(0.18, 0.22, 32);
        const ringMat = new THREE.MeshBasicMaterial({
          color: nodeColorHex,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.6,
        });
        const ringMesh = new THREE.Mesh(ringGeo, ringMat);
        ringMesh.lookAt(new THREE.Vector3(0, 0, 0)); // Align facing center outward
        singleNodeGroup.add(ringMesh);

        // Expanding Pulse Ring
        const pulseGeo = new THREE.RingGeometry(0.04, 0.38, 32);
        const pulseMat = new THREE.MeshBasicMaterial({
          color: nodeColorHex,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.3,
        });
        const pulseRing = new THREE.Mesh(pulseGeo, pulseMat);
        pulseRing.lookAt(new THREE.Vector3(0, 0, 0));
        singleNodeGroup.add(pulseRing);

        nodeGroup.add(singleNodeGroup);

        nodeVisuals.push({
          mesh: singleNodeGroup,
          lat: nd.lat,
          lng: nd.lng,
          pos,
          pulseRing,
          pollutionColor: nodeColorHex,
        });
      });

      // 2. Plot connecting volumetric Arc streams
      for (let i = 0; i < currentNodes.length - 1; i++) {
        const p1 = nodeVisuals[i].pos;
        const p2 = nodeVisuals[i + 1].pos;
        const pollutionLevel = currentNodes[i + 1].pollutionLevel;
        const isCrimson = pollutionLevel > 0.6;
        const isMossGreen = pollutionLevel < 0.35;
        const arcColorHex = isCrimson ? 0xff0033 : isMossGreen ? 0x00ff66 : 0x00ffff;

        // Form detailed 3D Bezier arc above surface
        const pointsCount = 42;
        const midPoint = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
        const distance = p1.distanceTo(p2);
        const heightMultiplier = Math.max(0.2, distance * 0.18); // Control arc raising height
        midPoint.normalize().multiplyScalar(GLOBE_RADIUS + heightMultiplier * GLOBE_RADIUS);

        const curve = new THREE.QuadraticBezierCurve3(p1, midPoint, p2);
        const curvePoints = curve.getPoints(pointsCount);

        const arcGeo = new THREE.BufferGeometry().setFromPoints(curvePoints);
        const arcMat = new THREE.LineBasicMaterial({
          color: arcColorHex,
          transparent: true,
          opacity: 0.52,
        });
        const arcLine = new THREE.Line(arcGeo, arcMat);
        worldGroup.add(arcLine);
        arcStreams.push(arcLine);

        // Create volumetric tracers traveling along the Bezier route
        const numMarkers = isCrimson ? 12 : isMossGreen ? 4 : 7;
        const travelSpeed = isCrimson ? 0.015 : isMossGreen ? 0.003 : 0.007;

        for (let m = 0; m < numMarkers; m++) {
          const mGeo = new THREE.SphereGeometry(0.045, 8, 8);
          const mMat = new THREE.MeshBasicMaterial({
            color: arcColorHex,
            transparent: true,
            opacity: 0.85,
          });
          const mMesh = new THREE.Mesh(mGeo, mMat);
          worldGroup.add(mMesh);

          tracerParticles.push({
            mesh: mMesh,
            path: curvePoints,
            progress: m / numMarkers, // staggered starting positions
            speed: travelSpeed,
            color: isCrimson ? "red" : isMossGreen ? "green" : "cyan"
          });
        }
      }
    };

    // Initially configure nodes based on incoming props
    rebuildNodesAndArcs();

    // --- CAMERA FOCUS AND ROTATION LOGIC ---
    const rotateWorldToFocusNode = (idx: number, duration = 1.6) => {
      if (nodeVisuals.length === 0 || idx < 0 || idx >= nodeVisuals.length) return;
      
      const targetNodePos = nodeVisuals[idx].pos.clone();
      
      // Calculate target yaw & pitch rotations to place node directly in front of camera
      const yaw = Math.atan2(targetNodePos.x, targetNodePos.z);
      const pitch = -Math.asin(targetNodePos.y / targetNodePos.length());

      gsap.to(worldGroup.rotation, {
        x: pitch,
        y: yaw + Math.PI, // Add semi-rotation offset to align facing front-on
        z: 0,
        duration,
        ease: "power3.inOut",
        onUpdate: () => {
          stateRef.current.rotationX = worldGroup.rotation.x;
          stateRef.current.rotationY = worldGroup.rotation.y;
          stateRef.current.targetRotationX = worldGroup.rotation.x;
          stateRef.current.targetRotationY = worldGroup.rotation.y;
        }
      });

      // Target zooming
      gsap.to(stateRef.current, {
        zoomTarget: 1.15,
        duration,
        ease: "power2.inOut"
      });
    };

    // React to transition actions
    let activeTimeline: gsap.core.Timeline | null = null;

    const executeImplosionExplosion = () => {
      // 1. GSAP Cinematic Sequence
      console.log("3D Transition: Commencing Scifi Implode Phase...");
      activeTimeline = gsap.timeline({
        onComplete: () => {
          stateRef.current.introTimelineComplete = true;
          onTransitionComplete();
          // After final layout assembly, auto-focus Node 0
          rebuildNodesAndArcs();
          rotateWorldToFocusNode(0, 2.0);
        }
      });

      // Part A: Vortex spins wildly, tightening inward
      activeTimeline.to(stateRef.current, {
        implodeProgress: 1.0,
        duration: 1.2,
        ease: "power4.in",
      });

      // Part B: Explosion out (scattering across infinity)
      activeTimeline.to(stateRef.current, {
        scatterFactor: 1.0,
        duration: 0.8,
        ease: "expo.out",
      });

      // Part C: Restructure form coordinates on Sphere boundary
      activeTimeline.to(stateRef.current, {
        transitionFactor: 1.0,
        duration: 2.2,
        ease: "power3.out",
      });

      // Part D: Fade in Geodesic Mesh, scanning rings & volumetric lines
      sphereMat.opacity = 0;
      rimMat.opacity = 0;
      activeTimeline.to(globeWireframe.material, {
        opacity: 0.12,
        duration: 1.5,
        ease: "power2.out"
      }, "-=1.5");

      activeTimeline.to(rimMat, {
        opacity: 0.35,
        duration: 1.2,
        ease: "power2.out"
      }, "-=1.2");
    };

    // If already in command center on mount (e.g. state keeps product loaded), set transition factor immediately
    if (transitionState === "command-center") {
      stateRef.current.transitionFactor = 1.0;
      stateRef.current.implodeProgress = 1.0;
      stateRef.current.scatterFactor = 1.0;
      rebuildNodesAndArcs();
      rotateWorldToFocusNode(activeNodeIndex, 0.1);
    } else if (transitionState === "transitioning") {
      executeImplosionExplosion();
    }

    // --- INTERACTIVE DRAG & MOUSE EVENTS ---
    const onMouseDown = (e: MouseEvent) => {
      if (stateRef.current.transitionState !== "command-center") return;
      stateRef.current.isDragging = true;
      stateRef.current.prevMouseX = e.clientX;
      stateRef.current.prevMouseY = e.clientY;
    };

    const onMouseMove = (e: MouseEvent) => {
      // Direct drag rotation
      if (stateRef.current.isDragging && stateRef.current.transitionState === "command-center") {
        const deltaX = e.clientX - stateRef.current.prevMouseX;
        const deltaY = e.clientY - stateRef.current.prevMouseY;

        stateRef.current.targetRotationY += deltaX * 0.005;
        stateRef.current.targetRotationX += deltaY * 0.005;

        // Lock vertical pitch boundaries to avoid flipover artifacts
        stateRef.current.targetRotationX = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, stateRef.current.targetRotationX));

        stateRef.current.prevMouseX = e.clientX;
        stateRef.current.prevMouseY = e.clientY;
      }
    };

    const onMouseUp = () => {
      stateRef.current.isDragging = false;
    };

    // Zoom bindings
    const onWheel = (e: WheelEvent) => {
      if (stateRef.current.transitionState !== "command-center") return;
      e.preventDefault();
      stateRef.current.zoomTarget += e.deltaY * -0.001;
      stateRef.current.zoomTarget = Math.max(0.65, Math.min(1.85, stateRef.current.zoomTarget));
    };

    container.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    container.addEventListener("wheel", onWheel, { passive: false });

    // Node click targeting raycaster
    const raycaster = new THREE.Raycaster();
    const mouseVector = new THREE.Vector2();

    const onContainerClick = (e: MouseEvent) => {
      if (stateRef.current.transitionState !== "command-center") return;

      const rect = container.getBoundingClientRect();
      mouseVector.x = ((e.clientX - rect.left) / container.clientWidth) * 2 - 1;
      mouseVector.y = -((e.clientY - rect.top) / container.clientHeight) * 2 + 1;

      raycaster.setFromCamera(mouseVector, camera);

      // Map meshes to their indices
      const intersectableMeshes: THREE.Object3D[] = [];
      nodeVisuals.forEach((nv) => {
        // Intersect core sphere which has scale 1
        intersectableMeshes.push(nv.mesh.children[0]);
      });

      const intersects = raycaster.intersectObjects(intersectableMeshes);
      if (intersects.length > 0) {
        const clickedMesh = intersects[0].object;
        const clickedIdx = nodeVisuals.findIndex(
          (nv) => nv.mesh.children[0] === clickedMesh
        );
        if (clickedIdx !== -1) {
          stateRef.current.onSelectNode(clickedIdx);
        }
      }
    };

    container.addEventListener("click", onContainerClick);

    // Watch for React-driven focuses
    let lastHandledIndex = activeNodeIndex;

    // --- ANIMATION FRAME LOOP ---
    let frameId: number;
    let time = 0;

    const animate = () => {
      time += 0.015;

      // Handle direct React state index adjustments smoothly
      if (stateRef.current.activeNodeIndex !== lastHandledIndex && stateRef.current.transitionState === "command-center") {
        lastHandledIndex = stateRef.current.activeNodeIndex;
        rotateWorldToFocusNode(lastHandledIndex);
      }

      // Check external node or dataset shifts
      if (stateRef.current.nodes !== nodes && stateRef.current.transitionState === "command-center") {
        rebuildNodesAndArcs();
      }

      // 1. Vortex procedural rotation and ripple in normal or transitional mode
      if (stateRef.current.transitionFactor < 1.0) {
        particleSystem.rotation.y = time * 0.16;
        particleSystem.rotation.x = Math.sin(time * 0.05) * 0.1;
      } else {
        // Idle floating particle orbits on globe
        particleSystem.rotation.y = worldGroup.rotation.y;
        particleSystem.rotation.x = worldGroup.rotation.x;
      }

      // 2. Interpolate position updates for ALL points (Vortex vs Implode vs Scatter vs Globe Map)
      const posAttr = geometry.getAttribute("position") as THREE.BufferAttribute;
      const positionsArray = posAttr.array as Float32Array;

      const tFactor = stateRef.current.transitionFactor;
      const iProgress = stateRef.current.implodeProgress;
      const sFactor = stateRef.current.scatterFactor;

      for (let i = 0; i < particleCount; i++) {
        const v = vortexCoords[i];
        const g = globCoords[i];
        const s = scatterCoords[i];

        let targetX = v.x;
        let targetY = v.y;
        let targetZ = v.z;

        // Part 1: Implosion to extreme center nucleolus
        if (iProgress > 0 && sFactor === 0) {
          targetX = THREE.MathUtils.lerp(v.x, 0, iProgress);
          targetY = THREE.MathUtils.lerp(v.y, 0, iProgress);
          targetZ = THREE.MathUtils.lerp(v.z, 0, iProgress);
        } 
        // Part 2: Violent explosion out to scattered infinity coordinates
        else if (sFactor > 0 && tFactor === 0) {
          targetX = THREE.MathUtils.lerp(0, s.x, sFactor);
          targetY = THREE.MathUtils.lerp(0, s.y, sFactor);
          targetZ = THREE.MathUtils.lerp(0, s.z, sFactor);
        }
        // Part 3: Reconstruction into detailed holographic geographic boundaries
        else if (tFactor > 0) {
          targetX = THREE.MathUtils.lerp(s.x, g.x, tFactor);
          targetY = THREE.MathUtils.lerp(s.y, g.y, tFactor);
          targetZ = THREE.MathUtils.lerp(s.z, g.z, tFactor);

          // Breathe subtle micro-pulsing wave into the reconstructed globe grid
          const wave = Math.sin(time * 2 + g.y * 0.8) * 0.045;
          targetX += (g.x / GLOBE_RADIUS) * wave;
          targetY += (g.y / GLOBE_RADIUS) * wave;
          targetZ += (g.z / GLOBE_RADIUS) * wave;
        }

        // Apply swirling ripples in Vortex/Landing state
        if (tFactor === 0 && iProgress === 0) {
          // Procedural wave movement
          const waveOffsetY = Math.sin(time * 1.5 + v.x * 0.4) * 0.08;
          positionsArray[i * 3] = v.x;
          positionsArray[i * 3 + 1] = v.y + waveOffsetY;
          positionsArray[i * 3 + 2] = v.z;
        } else {
          positionsArray[i * 3] = targetX;
          positionsArray[i * 3 + 1] = targetY;
          positionsArray[i * 3 + 2] = targetZ;
        }
      }
      posAttr.needsUpdate = true;

      // 3. Globe Group smooth drag rotation interpolation (Slerp feel)
      if (stateRef.current.transitionState === "command-center") {
        stateRef.current.rotationY += (stateRef.current.targetRotationY - stateRef.current.rotationY) * 0.08;
        stateRef.current.rotationX += (stateRef.current.targetRotationX - stateRef.current.rotationX) * 0.08;

        worldGroup.rotation.y = stateRef.current.rotationY;
        worldGroup.rotation.x = stateRef.current.rotationX;

        // Globe idle floating drift when not active dragged
        if (!stateRef.current.isDragging) {
          stateRef.current.targetRotationY += 0.0008; // extremely slow rotation drift
        }

        // Zoom state translation
        stateRef.current.scale += (stateRef.current.zoomTarget - stateRef.current.scale) * 0.1;
        worldGroup.scale.set(stateRef.current.scale, stateRef.current.scale, stateRef.current.scale);
      }

      // 4. Animate interactive scanning rings and active visual nodes
      if (stateRef.current.transitionFactor > 0.4) {
        // Rotating scanning rim
        scanningRim.rotation.z = time * 0.25;

        // Node ring pulse expansion
        nodeVisuals.forEach((nv, idx) => {
          const isActive = idx === stateRef.current.activeNodeIndex;
          
          // Outer scale pulsation
          const pulseSpeed = isActive ? 3.0 : 1.2;
          const scaleAmt = 1.0 + Math.sin(time * pulseSpeed) * (isActive ? 0.45 : 0.15);
          nv.pulseRing.scale.set(scaleAmt, scaleAmt, scaleAmt);

          // Core highlighting
          const core = nv.mesh.children[0] as THREE.Mesh;
          if (core) {
            core.scale.setScalar(isActive ? 1.6 : 1.0);
          }
        });

        // 5. Animate high-speed volumetric tracers along arcs
        tracerParticles.forEach((tr) => {
          tr.progress += tr.speed;
          if (tr.progress > 1.0) tr.progress = 0;

          // Interpolated 3D vector lookup
          const pathIndex = Math.min(
            tr.path.length - 1,
            Math.floor(tr.progress * tr.path.length)
          );
          const pos = tr.path[pathIndex];
          if (pos) {
            tr.mesh.position.copy(pos);
          }
        });
      }

      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    };

    animate();

    // --- CLEANUP ---
    const handleResize = () => {
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", handleResize);
      container.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
      container.removeEventListener("wheel", onWheel);
      container.removeEventListener("click", onContainerClick);
      
      if (activeTimeline) {
        activeTimeline.kill();
      }

      // Dispose webgl assets to prevent memory leaks in frames
      scene.clear();
      renderer.dispose();
      particleMaterial.dispose();
      pTexture.dispose();
      sphereGeo.dispose();
      sphereMat.dispose();
      rimGeo.dispose();
      rimMat.dispose();
      
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [nodes]);

  // Hook up external transitions manually if trigger occurs during life
  useEffect(() => {
    if (transitionState === "transitioning" && stateRef.current.transitionFactor === 0) {
      // Trigger sequence from React prop
      const triggerTransition = () => {
        // Safe check
      };
      triggerTransition();
    }
  }, [transitionState]);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing overflow-hidden"
      id="globe_canvas_container"
    >
      {/* Interactive scanning crosshair layout HUD overlay */}
      {transitionState === "command-center" && (
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center border border-white/0 select-none">
          {/* Circular vector sight */}
          <div className="w-[30vw] h-[30vw] min-w-[280px] min-h-[280px] border border-cyan-500/10 rounded-full animate-[spin_50s_linear_infinite] flex items-center justify-center">
            <div className="w-[85%] h-[85%] border border-dashed border-cyan-500/5 rounded-full flex items-center justify-center">
              <div className="w-12 h-12 border-t border-b border-cyan-500/30 rounded-full"></div>
            </div>
          </div>
          {/* Coordinate sights */}
          <div className="absolute top-1/2 left-0 w-8 h-[1px] bg-cyan-500/25"></div>
          <div className="absolute top-1/2 right-0 w-8 h-[1px] bg-cyan-500/25"></div>
          <div className="absolute left-1/2 top-0 w-[1px] h-8 bg-cyan-500/25"></div>
          <div className="absolute left-1/2 bottom-0 w-[1px] h-8 bg-cyan-500/25"></div>
        </div>
      )}
    </div>
  );
}
