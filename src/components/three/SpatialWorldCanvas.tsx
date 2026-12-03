"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import {
  spatialWorldState,
  triggerSpatialShockwave,
  type SpatialTheme,
  type WorldPhysicsMode,
} from "@/lib/spatial-events";
import { playShockwaveThump } from "@/lib/sound-engine";

interface WorldSceneProps {
  theme: SpatialTheme;
  physicsMode: WorldPhysicsMode;
}

const GRID_SIZE = 24; // 24 x 24 = 576 instanced glossy pillars in 1 draw call
const PILLAR_COUNT = GRID_SIZE * GRID_SIZE;
const SPACING = 0.62;

function KineticPillarMatrix({ theme, physicsMode }: WorldSceneProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tempColor = useMemo(() => new THREE.Color(), []);
  const baseColor = useMemo(() => new THREE.Color(), []);
  const accentColor = useMemo(() => new THREE.Color(), []);
  const smoothPointer = useRef(new THREE.Vector2(0, 0));

  const coords = useMemo(() => {
    const arr: Array<{ x: number; z: number; dist: number; angle: number }> = [];
    const half = (GRID_SIZE - 1) * 0.5;
    for (let ix = 0; ix < GRID_SIZE; ix++) {
      for (let iz = 0; iz < GRID_SIZE; iz++) {
        const x = (ix - half) * SPACING;
        const z = (iz - half) * SPACING;
        arr.push({
          x,
          z,
          dist: Math.hypot(x, z),
          angle: Math.atan2(z, x),
        });
      }
    }
    return arr;
  }, []);

  useFrame((state, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const nowMs = performance.now();

    smoothPointer.current.x = THREE.MathUtils.lerp(
      smoothPointer.current.x,
      spatialWorldState.pointerX,
      dt * 6.5
    );
    smoothPointer.current.y = THREE.MathUtils.lerp(
      smoothPointer.current.y,
      spatialWorldState.pointerY,
      dt * 6.5
    );

    // Map normalized pointer into world X/Z plane coordinates
    const px = smoothPointer.current.x * 6.4;
    const pz = -smoothPointer.current.y * 5.2;

    // Expanding shockwave ring from click or skill trigger
    const shockAge = (nowMs - spatialWorldState.shockwaveTime) / 1000;
    const shockActive = shockAge >= 0 && shockAge < 2.2;
    const shockRadius = shockAge * 7.8;
    const shockAmp = shockActive ? Math.exp(-shockAge * 1.65) : 0;
    const sx = spatialWorldState.shockwaveOriginX * 5.5;
    const sz = -spatialWorldState.shockwaveOriginY * 4.5;

    const holdBoost = spatialWorldState.holding ? 1 : 0;

    // Dynamic palette reacting to theme & hovered project/skill tint
    baseColor.set(theme === "dark" ? "#11151E" : "#D3D0C7");
    accentColor.set(
      spatialWorldState.accentHex ||
        (theme === "dark" ? "#C8FF2E" : "#1847FF")
    );

    for (let i = 0; i < PILLAR_COUNT; i++) {
      const c = coords[i];
      const dx = c.x - px;
      const dz = c.z - pz;
      const distPtr = Math.hypot(dx, dz);

      let h = 0.25;
      let tiltX = 0;
      let tiltZ = 0;

      if (physicsMode === "wave") {
        const wave =
          Math.sin(c.x * 0.55 + t * 1.35) * 0.42 +
          Math.cos(c.z * 0.52 - t * 1.05) * 0.38;
        const ptrLift = Math.exp(-distPtr * 0.46) * (1.85 + holdBoost * 1.35);
        h = 0.55 + wave + ptrLift;
        const influence = Math.exp(-distPtr * 0.52) * 0.34;
        tiltX = dz * influence * 0.14;
        tiltZ = -dx * influence * 0.14;
      } else if (physicsMode === "gravity") {
        const crater = -Math.exp(-distPtr * 0.45) * (1.4 + holdBoost * 0.9);
        const rim =
          Math.exp(-Math.pow(distPtr - 2.6, 2) * 0.45) *
          (1.35 + holdBoost * 0.9);
        const ripple = Math.sin(c.dist * 0.75 - t * 1.8) * 0.25;
        h = 0.95 + crater + rim + ripple;
        tiltX = (dz / (distPtr + 0.6)) * 0.28 * Math.exp(-distPtr * 0.25);
        tiltZ = (-dx / (distPtr + 0.6)) * 0.28 * Math.exp(-distPtr * 0.25);
      } else if (physicsMode === "blueprint") {
        // Stepped architectural CAD topographic contours
        const terrain =
          Math.sin(c.x * 0.42 + t * 0.55) * 0.52 +
          Math.cos(c.z * 0.42 - t * 0.45) * 0.48 +
          Math.exp(-distPtr * 0.46) * (1.75 + holdBoost * 1.15);
        h = 0.55 + Math.round(terrain * 2.5) / 2.5;
        tiltX = 0;
        tiltZ = 0;
      } else {
        // Vortex spiral
        const spiral = Math.sin(c.angle * 3.0 + c.dist * 0.95 - t * 2.4) * 0.7;
        const ptrBoost = Math.exp(-distPtr * 0.48) * (1.5 + holdBoost * 1.1);
        h = 0.85 + spiral + ptrBoost;
        tiltX = Math.cos(c.angle + t) * 0.16;
        tiltZ = Math.sin(c.angle + t) * 0.16;
      }

      // Add tactile shockwave ring crest
      let shockHit = 0;
      if (shockActive) {
        const dShock = Math.hypot(c.x - sx, c.z - sz);
        const band = Math.exp(-Math.pow(dShock - shockRadius, 2) * 0.75);
        shockHit = band * shockAmp;
        h += shockHit * 2.1;
      }

      const finalHeight = Math.max(0.18, h);

      dummy.position.set(c.x, finalHeight * 0.5 - 2.65, c.z);
      dummy.rotation.set(tiltX, 0, tiltZ);
      dummy.scale.set(0.46, finalHeight, 0.46);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      // Highlight color based on elevation, pointer proximity, and shockwave
      const blueprintLift = physicsMode === "blueprint" ? 0.24 : 0;
      const energy = THREE.MathUtils.clamp(
        blueprintLift +
          Math.exp(-distPtr * 0.5) * 0.85 +
          shockHit * 1.2 +
          Math.max(0, (finalHeight - 1.35) * 0.42),
        0,
        1
      );
      tempColor.copy(baseColor).lerp(accentColor, energy);
      mesh.setColorAt(i, tempColor);
    }

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });

  const isBlueprint = physicsMode === "blueprint";

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, PILLAR_COUNT]}
      frustumCulled={false}
    >
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial
        wireframe={isBlueprint}
        metalness={isBlueprint ? 0.25 : theme === "dark" ? 0.78 : 0.35}
        roughness={isBlueprint ? 0.4 : theme === "dark" ? 0.24 : 0.38}
      />
    </instancedMesh>
  );
}

/**
 * Articulated floating architectural glass & brushed-chrome monolith slabs
 * (No generic sphere/blob — sharp industrial geometry that assembles on load
 * and explodes into architectural layers on hold, brand pulse, or CAD mode!)
 */
function ArticulatedMonolithCluster({
  theme,
  physicsMode,
}: {
  theme: SpatialTheme;
  physicsMode: WorldPhysicsMode;
}) {
  const clusterRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const slabRefs = useRef<Array<THREE.Mesh | null>>([]);
  const expandRef = useRef(1.22);
  const mountTimeRef = useRef<number | null>(null);
  const lastBrandPulseRef = useRef(-99999);
  const brandSpinTargetRef = useRef(0);
  const brandSpinCurrentRef = useRef(0);

  const slabs = useMemo(
    () => [
      {
        pos: [0, 0, 0] as [number, number, number],
        dir: [0, 0, 0] as [number, number, number],
        size: [0.68, 2.35, 0.22] as [number, number, number],
        rot: [0, 0.22, 0.08] as [number, number, number],
        glass: true,
      },
      {
        pos: [-0.72, 0.28, 0.34] as [number, number, number],
        dir: [-1.25, 0.55, 0.6] as [number, number, number],
        size: [0.42, 1.75, 0.16] as [number, number, number],
        rot: [0.06, -0.32, -0.14] as [number, number, number],
        glass: false,
      },
      {
        pos: [0.76, -0.22, 0.32] as [number, number, number],
        dir: [1.3, -0.45, 0.55] as [number, number, number],
        size: [0.44, 1.85, 0.16] as [number, number, number],
        rot: [-0.08, 0.38, 0.12] as [number, number, number],
        glass: false,
      },
      {
        pos: [-0.36, -0.64, -0.42] as [number, number, number],
        dir: [-0.75, -1.0, -0.85] as [number, number, number],
        size: [0.95, 0.26, 0.3] as [number, number, number],
        rot: [0.22, 0.15, -0.1] as [number, number, number],
        glass: true,
      },
      {
        pos: [0.42, 0.78, -0.38] as [number, number, number],
        dir: [0.85, 1.05, -0.75] as [number, number, number],
        size: [0.92, 0.24, 0.28] as [number, number, number],
        rot: [-0.18, -0.2, 0.14] as [number, number, number],
        glass: true,
      },
      {
        pos: [1.15, 0.52, -0.28] as [number, number, number],
        dir: [1.65, 0.8, -0.4] as [number, number, number],
        size: [0.22, 1.05, 0.22] as [number, number, number],
        rot: [0.12, 0.55, -0.22] as [number, number, number],
        glass: false,
      },
      {
        pos: [-1.14, -0.36, -0.25] as [number, number, number],
        dir: [-1.6, -0.65, -0.4] as [number, number, number],
        size: [0.22, 1.0, 0.22] as [number, number, number],
        rot: [-0.12, -0.5, 0.2] as [number, number, number],
        glass: false,
      },
    ],
    []
  );

  const accentHex =
    spatialWorldState.accentHex || (theme === "dark" ? "#C8FF2E" : "#1847FF");

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const nowMs = performance.now();
    const scroll = spatialWorldState.scrollProgress;

    if (mountTimeRef.current === null) {
      mountTimeRef.current = nowMs;
    }

    // Load-in architectural assembly: starts exploded and locks smoothly into formation
    const introAge = (nowMs - mountTimeRef.current) / 1000;
    const introExpand =
      introAge < 1.35 ? Math.pow(1 - introAge / 1.35, 2.8) * 1.05 : 0;

    // Detect fresh brand plaque click -> queue a crisp 360° inertial spin
    if (spatialWorldState.brandPulseTime !== lastBrandPulseRef.current) {
      lastBrandPulseRef.current = spatialWorldState.brandPulseTime;
      brandSpinTargetRef.current += Math.PI * 2;
    }
    brandSpinCurrentRef.current = THREE.MathUtils.lerp(
      brandSpinCurrentRef.current,
      brandSpinTargetRef.current,
      dt * 3.8
    );

    // Architectural cutaway burst envelope (~1.25s) on brand click
    const brandAge = (nowMs - spatialWorldState.brandPulseTime) / 1000;
    const brandBurst =
      brandAge >= 0 && brandAge < 1.25
        ? Math.sin(Math.PI * Math.pow(brandAge / 1.25, 0.62))
        : 0;

    const blueprintOffset = physicsMode === "blueprint" ? 0.34 : 0;
    const targetExpand = spatialWorldState.holding
      ? 1
      : Math.max(introExpand, brandBurst * 0.92, blueprintOffset);
    expandRef.current = THREE.MathUtils.lerp(
      expandRef.current,
      targetExpand,
      dt * 5.8
    );

    if (clusterRef.current) {
      // Responsive horizontal drift across scroll journey + brand spin impulse
      const targetRotY =
        t * 0.24 +
        spatialWorldState.pointerX * 0.65 +
        scroll * Math.PI * 1.4 +
        brandSpinCurrentRef.current;
      const targetRotX =
        Math.sin(t * 0.45) * 0.12 -
        spatialWorldState.pointerY * 0.35 +
        brandBurst * 0.24;

      clusterRef.current.rotation.y = THREE.MathUtils.lerp(
        clusterRef.current.rotation.y,
        targetRotY,
        dt * 4.5
      );
      clusterRef.current.rotation.x = THREE.MathUtils.lerp(
        clusterRef.current.rotation.x,
        targetRotX,
        dt * 4.2
      );

      // Gracefully glide upward/aside as user enters deeper sections
      const yBase = 0.62 + Math.sin(t * 0.9) * 0.14 + scroll * 1.45;
      clusterRef.current.position.y = THREE.MathUtils.lerp(
        clusterRef.current.position.y,
        yBase,
        dt * 4
      );
    }

    // Exploded-view physics on hold
    for (let i = 0; i < slabs.length; i++) {
      const m = slabRefs.current[i];
      const s = slabs[i];
      if (!m) continue;
      const breathe = Math.sin(t * 1.1 + i * 0.9) * 0.05;
      const ex = expandRef.current * 0.92;
      m.position.set(
        s.pos[0] + s.dir[0] * ex,
        s.pos[1] + s.dir[1] * ex + breathe,
        s.pos[2] + s.dir[2] * ex
      );
      m.rotation.set(
        s.rot[0] + ex * 0.35,
        s.rot[1] + ex * 0.45,
        s.rot[2] - ex * 0.2
      );
    }

    if (coreRef.current) {
      coreRef.current.rotation.y = -t * 0.9;
      coreRef.current.rotation.x = t * 0.6;
      const coreScale = 1 + expandRef.current * 0.55;
      coreRef.current.scale.setScalar(coreScale);
      const mat = coreRef.current.material as THREE.MeshStandardMaterial;
      const liveHex =
        spatialWorldState.accentHex ||
        (theme === "dark" ? "#C8FF2E" : "#1847FF");
      mat.color.set(liveHex);
      mat.emissive.set(liveHex);
      mat.emissiveIntensity = 1.6 + expandRef.current * 2.2;
    }
  });

  const isBlueprint = physicsMode === "blueprint";

  return (
    <group ref={clusterRef} position={[0, 0.65, 0]}>
      {/* Radiant Architectural Core inside the slabs */}
      <mesh ref={coreRef}>
        <octahedronGeometry args={[0.32, 0]} />
        <meshStandardMaterial
          wireframe={isBlueprint}
          color={accentHex}
          emissive={accentHex}
          emissiveIntensity={1.8}
          metalness={0.2}
          roughness={0.15}
        />
      </mesh>

      {slabs.map((slab, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            slabRefs.current[idx] = el;
          }}
          position={slab.pos}
          rotation={slab.rot}
        >
          <boxGeometry args={slab.size} />
          {isBlueprint ? (
            <meshStandardMaterial
              key="blueprint"
              wireframe
              color={slab.glass ? accentHex : theme === "dark" ? "#C5D0E6" : "#1D2433"}
              emissive={slab.glass ? accentHex : "#000000"}
              emissiveIntensity={slab.glass ? 0.45 : 0}
              metalness={0.2}
              roughness={0.4}
            />
          ) : slab.glass ? (
            <meshPhysicalMaterial
              key="glass"
              color={theme === "dark" ? "#DDE5F2" : "#FFFFFF"}
              metalness={0.12}
              roughness={0.07}
              transmission={0.78}
              thickness={0.9}
              ior={1.48}
              clearcoat={1}
              clearcoatRoughness={0.05}
            />
          ) : (
            <meshStandardMaterial
              key="metal"
              color={theme === "dark" ? "#1B202C" : "#252932"}
              metalness={0.95}
              roughness={0.14}
            />
          )}
        </mesh>
      ))}
    </group>
  );
}

/**
 * Responsive Camera Rig that smoothly adapts FOV & distance across
 * 320px portrait phones, tablets, laptops, and 3440px ultrawide screens,
 * while choreographing a continuous camera flight as the user scrolls.
 */
function ResponsiveCameraRig({ theme }: { theme: SpatialTheme }) {
  const { camera, size } = useThree();
  const accentLightRef = useRef<THREE.PointLight>(null);
  const targetPos = useMemo(() => new THREE.Vector3(), []);
  const lookAtTarget = useMemo(() => new THREE.Vector3(), []);
  const currentLookAt = useMemo(() => new THREE.Vector3(0, 0.2, 0), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const aspect = size.width / Math.max(size.height, 1);
    const isPortrait = aspect < 0.85;
    const isNarrow = aspect < 1.2;

    // Pull camera back on portrait/mobile so full 3D composition fits comfortably
    const distScale = isPortrait ? 1.48 : isNarrow ? 1.2 : 1.0;

    const s = spatialWorldState.scrollProgress; // 0..1
    const px = spatialWorldState.pointerX;
    const py = spatialWorldState.pointerY;

    // 4-zone choreographed spatial journey
    if (s < 0.33) {
      // Zone 1: Hero — cinematic front-3/4 view of monolith + kinetic matrix
      const u = s / 0.33;
      targetPos.set(
        THREE.MathUtils.lerp(0.3, -2.4, u) + px * 0.85,
        THREE.MathUtils.lerp(1.55, 2.35, u) + py * 0.45,
        THREE.MathUtils.lerp(6.8, 7.6, u) * distScale
      );
      lookAtTarget.set(
        THREE.MathUtils.lerp(0, -0.4, u),
        THREE.MathUtils.lerp(0.25, -0.45, u),
        0
      );
    } else if (s < 0.68) {
      // Zone 2: Work Showcase — dramatic sweeping architectural low flyover
      const u = (s - 0.33) / 0.35;
      targetPos.set(
        THREE.MathUtils.lerp(-2.4, 2.8, u) + px * 0.9,
        THREE.MathUtils.lerp(2.35, 3.6, u) + py * 0.45,
        THREE.MathUtils.lerp(7.6, 6.2, u) * distScale
      );
      lookAtTarget.set(
        THREE.MathUtils.lerp(-0.4, 0.2, u),
        THREE.MathUtils.lerp(-0.45, -1.25, u),
        0
      );
    } else {
      // Zone 3 & 4: Interactive Stack Matrix -> Calm Horizon Contact view
      const u = (s - 0.68) / 0.32;
      targetPos.set(
        THREE.MathUtils.lerp(2.8, 0.0, u) + px * 0.7,
        THREE.MathUtils.lerp(3.6, 2.15, u) + py * 0.4,
        THREE.MathUtils.lerp(6.2, 8.2, u) * distScale
      );
      lookAtTarget.set(0, THREE.MathUtils.lerp(-1.25, -0.5, u), 0);
    }

    const brandAge = (performance.now() - spatialWorldState.brandPulseTime) / 1000;
    const brandPunch =
      brandAge >= 0 && brandAge < 1.15
        ? Math.sin(Math.PI * Math.pow(brandAge / 1.15, 0.58))
        : 0;
    targetPos.z -= brandPunch * 0.55;

    camera.position.lerp(targetPos, dt * 3.2);
    currentLookAt.lerp(lookAtTarget, dt * 3.8);
    camera.lookAt(currentLookAt);

    if (accentLightRef.current) {
      const liveHex =
        spatialWorldState.accentHex ||
        (theme === "dark" ? "#C8FF2E" : "#1847FF");
      accentLightRef.current.color.set(liveHex);
      accentLightRef.current.position.set(px * 5.2, 1.8 + py * 2.2, 3.2);
      accentLightRef.current.intensity =
        (spatialWorldState.holding ? 32 : 16) + brandPunch * 20;
    }
  });

  return (
    <pointLight
      ref={accentLightRef}
      position={[0, 2, 3]}
      intensity={16}
      distance={16}
    />
  );
}

function SpatialWorldInner({ theme, physicsMode }: WorldSceneProps) {
  const bgHex = theme === "dark" ? "#050608" : "#ECEAE4";

  return (
    <>
      <color attach="background" args={[bgHex]} />
      <fog attach="fog" args={[bgHex, 6.5, 22]} />

      <ambientLight intensity={theme === "dark" ? 0.35 : 0.85} />
      <directionalLight
        position={[5, 8, 5]}
        intensity={theme === "dark" ? 1.9 : 2.1}
        color={theme === "dark" ? "#EEF4FF" : "#FFFFFF"}
      />
      <directionalLight
        position={[-5, 3, -4]}
        intensity={theme === "dark" ? 1.1 : 0.7}
        color={theme === "dark" ? "#8AA4FF" : "#D6D2C8"}
      />

      <ResponsiveCameraRig theme={theme} />
      <ArticulatedMonolithCluster theme={theme} physicsMode={physicsMode} />
      <KineticPillarMatrix theme={theme} physicsMode={physicsMode} />

      <Environment resolution={128}>
        <Lightformer
          form="rect"
          intensity={theme === "dark" ? 3.2 : 2.2}
          color="#FFFFFF"
          scale={[12, 3, 1]}
          position={[0, 6, 4]}
          rotation={[Math.PI / 3, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={theme === "dark" ? 2.6 : 1.4}
          color={theme === "dark" ? "#C8FF2E" : "#1847FF"}
          scale={[6, 2.2, 1]}
          position={[-6, 1, -2]}
          rotation={[0, Math.PI / 2, 0]}
        />
        <Lightformer
          form="ring"
          intensity={1.8}
          color="#DDE6FF"
          scale={6}
          position={[6, 2, -2]}
          rotation={[0, -Math.PI / 2, 0]}
        />
      </Environment>
    </>
  );
}

export function SpatialWorldCanvas({ theme, physicsMode }: WorldSceneProps) {
  const [webglOk, setWebglOk] = useState(true);

  useEffect(() => {
    const updateScroll = () => {
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      spatialWorldState.scrollProgress = THREE.MathUtils.clamp(
        window.scrollY / maxScroll,
        0,
        1
      );
    };

    const onPointerMove = (e: PointerEvent) => {
      spatialWorldState.pointerX = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      spatialWorldState.pointerY =
        -((e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1);
    };

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      // Don't hijack clicks on buttons, inputs, links, or interactive modals
      if (
        target?.closest(
          "button, a, input, textarea, select, [data-interactive='true']"
        )
      ) {
        return;
      }
      const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = -((e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1);
      spatialWorldState.holding = true;
      triggerSpatialShockwave(nx, ny);
      playShockwaveThump();
    };

    const onPointerUp = () => {
      spatialWorldState.holding = false;
    };

    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointercancel", onPointerUp, { passive: true });
    window.addEventListener("blur", onPointerUp);

    return () => {
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      window.removeEventListener("blur", onPointerUp);
    };
  }, []);

  if (!webglOk) {
    return (
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            theme === "dark"
              ? "radial-gradient(circle at 50% 40%, #141A24 0%, #050608 75%)"
              : "radial-gradient(circle at 50% 40%, #FFFFFF 0%, #ECEAE4 75%)",
        }}
      />
    );
  }

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 h-[100dvh] w-screen overflow-hidden"
      aria-hidden="true"
    >
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0.3, 1.55, 6.8], fov: 44 }}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
        }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.1;
        }}
        onError={() => setWebglOk(false)}
      >
        <SpatialWorldInner theme={theme} physicsMode={physicsMode} />
      </Canvas>
    </div>
  );
}
