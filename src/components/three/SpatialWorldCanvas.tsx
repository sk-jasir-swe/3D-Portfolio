"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ACESFilmicToneMapping,
  AmbientLight,
  BoxGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  EquirectangularReflectionMapping,
  Fog,
  Group,
  InstancedMesh,
  MathUtils,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  OctahedronGeometry,
  PerspectiveCamera,
  PointLight,
  SRGBColorSpace,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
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

interface PillarCoord {
  x: number;
  z: number;
  dist: number;
  angle: number;
}

const SLABS = [
  {
    pos: [0, 0, 0] as const,
    dir: [0, 0, 0] as const,
    size: [0.68, 2.35, 0.22] as const,
    rot: [0, 0.22, 0.08] as const,
    glass: true,
  },
  {
    pos: [-0.72, 0.28, 0.34] as const,
    dir: [-1.25, 0.55, 0.6] as const,
    size: [0.42, 1.75, 0.16] as const,
    rot: [0.06, -0.32, -0.14] as const,
    glass: false,
  },
  {
    pos: [0.76, -0.22, 0.32] as const,
    dir: [1.3, -0.45, 0.55] as const,
    size: [0.44, 1.85, 0.16] as const,
    rot: [-0.08, 0.38, 0.12] as const,
    glass: false,
  },
  {
    pos: [-0.36, -0.64, -0.42] as const,
    dir: [-0.75, -1.0, -0.85] as const,
    size: [0.95, 0.26, 0.3] as const,
    rot: [0.22, 0.15, -0.1] as const,
    glass: true,
  },
  {
    pos: [0.42, 0.78, -0.38] as const,
    dir: [0.85, 1.05, -0.75] as const,
    size: [0.92, 0.24, 0.28] as const,
    rot: [-0.18, -0.2, 0.14] as const,
    glass: true,
  },
  {
    pos: [1.15, 0.52, -0.28] as const,
    dir: [1.65, 0.8, -0.4] as const,
    size: [0.22, 1.05, 0.22] as const,
    rot: [0.12, 0.55, -0.22] as const,
    glass: false,
  },
  {
    pos: [-1.14, -0.36, -0.25] as const,
    dir: [-1.6, -0.65, -0.4] as const,
    size: [0.22, 1.0, 0.22] as const,
    rot: [-0.12, -0.5, 0.2] as const,
    glass: false,
  },
];

// Local studio lighting for reflections on the glass and metal.
function createStudioEnvTexture(theme: SpatialTheme): CanvasTexture {
  const width = 256;
  const height = 128;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const isDark = theme === "dark";
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    if (isDark) {
      bg.addColorStop(0, "#1d2433");
      bg.addColorStop(0.48, "#090c12");
      bg.addColorStop(1, "#050608");
    } else {
      bg.addColorStop(0, "#ffffff");
      bg.addColorStop(0.5, "#e6e3da");
      bg.addColorStop(1, "#cbc7bc");
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Overhead white studio softbox strip
    const topGlow = ctx.createRadialGradient(
      width * 0.5,
      height * 0.16,
      4,
      width * 0.5,
      height * 0.16,
      width * 0.34
    );
    topGlow.addColorStop(0, "rgba(255, 255, 255, 0.96)");
    topGlow.addColorStop(0.55, "rgba(235, 242, 255, 0.45)");
    topGlow.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = topGlow;
    ctx.fillRect(0, 0, width, height * 0.55);

    // Accent side lightformer (acid lime in dark, cobalt in light)
    const accentGlow = ctx.createRadialGradient(
      width * 0.18,
      height * 0.52,
      2,
      width * 0.18,
      height * 0.52,
      width * 0.22
    );
    accentGlow.addColorStop(
      0,
      isDark ? "rgba(200, 255, 46, 0.85)" : "rgba(24, 71, 255, 0.6)"
    );
    accentGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = accentGlow;
    ctx.fillRect(0, 0, width, height);

    // Cool rim lightformer ring on opposite side
    const rimGlow = ctx.createRadialGradient(
      width * 0.82,
      height * 0.46,
      4,
      width * 0.82,
      height * 0.46,
      width * 0.22
    );
    rimGlow.addColorStop(0, "rgba(221, 230, 255, 0.72)");
    rimGlow.addColorStop(1, "rgba(221, 230, 255, 0)");
    ctx.fillStyle = rimGlow;
    ctx.fillRect(0, 0, width, height);

    // A tall softbox gives the beveled edges a neutral reflection in either theme.
    const strip = ctx.createLinearGradient(width * 0.64, 0, width * 0.76, 0);
    strip.addColorStop(0, "rgba(255,255,255,0)");
    strip.addColorStop(0.2, "rgba(245,248,255,0.9)");
    strip.addColorStop(0.8, "rgba(245,248,255,0.9)");
    strip.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = strip;
    ctx.fillRect(width * 0.64, height * 0.18, width * 0.12, height * 0.62);
  }

  const texture = new CanvasTexture(canvas);
  texture.mapping = EquirectangularReflectionMapping;
  texture.colorSpace = SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function SpatialWorldCanvas({ theme, physicsMode }: WorldSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const themeRef = useRef<SpatialTheme>(theme);
  const modeRef = useRef<WorldPhysicsMode>(physicsMode);
  const applySettingsRef = useRef<(() => void) | null>(null);
  const [ready, setReady] = useState(false);
  const [webglOk, setWebglOk] = useState(true);

  themeRef.current = theme;
  modeRef.current = physicsMode;

  useEffect(() => {
    applySettingsRef.current?.();
  }, [theme, physicsMode]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const lowCoreDevice =
      typeof navigator.hardwareConcurrency === "number" &&
      navigator.hardwareConcurrency <= 4;

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: lowCoreDevice ? "default" : "high-performance",
        stencil: false,
        failIfMajorPerformanceCaveat: true,
      });
    } catch {
      setWebglOk(false);
      return;
    }

    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    const canvasEl = renderer.domElement;
    canvasEl.style.width = "100%";
    canvasEl.style.height = "100%";
    canvasEl.style.display = "block";
    container.appendChild(canvasEl);

    const scene = new Scene();
    const bgColor = new Color("#050608");
    scene.background = bgColor;
    const fog = new Fog("#050608", 6.5, 22);
    scene.fog = fog;

    let envTexture: CanvasTexture | null = null;

    const camera = new PerspectiveCamera(44, 1, 0.1, 60);
    const sizeViewport = () => {
      const width = Math.max(container.clientWidth, 1);
      const height = Math.max(container.clientHeight, 1);
      const isHandset = Math.min(width, height) < 768;
      // Use the extra pixels for fine edges while bounding the mobile GPU workload.
      const dprCap = isHandset
        ? Math.min(2, Math.sqrt(1_500_000 / (width * height)))
        : 1.5;
      const pixelRatio = Math.min(window.devicePixelRatio || 1, dprCap);
      renderer.setDrawingBufferSize(width, height, pixelRatio);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    sizeViewport();

    // Lights
    const ambientLight = new AmbientLight("#ffffff", 0.38);
    scene.add(ambientLight);

    const keyLight = new DirectionalLight("#EEF4FF", 1.9);
    keyLight.position.set(5, 8, 5);
    scene.add(keyLight);

    const fillLight = new DirectionalLight("#8AA4FF", 1.1);
    fillLight.position.set(-5, 3, -4);
    scene.add(fillLight);

    const accentLight = new PointLight("#C8FF2E", 16, 16);
    accentLight.position.set(0, 2, 3);
    scene.add(accentLight);

    // One instanced draw keeps the same fine grid at every viewport size.
    const gridSize = 20;
    const spacing = 0.72;
    const pillarScaleXZ = 0.52;
    const pillarCount = gridSize * gridSize;

    const coords: PillarCoord[] = new Array(pillarCount);
    const half = (gridSize - 1) * 0.5;
    let idx = 0;
    for (let ix = 0; ix < gridSize; ix++) {
      for (let iz = 0; iz < gridSize; iz++) {
        const x = (ix - half) * spacing;
        const z = (iz - half) * spacing;
        coords[idx++] = {
          x,
          z,
          dist: Math.hypot(x, z),
          angle: Math.atan2(z, x),
        };
      }
    }

    const pillarGeom = new RoundedBoxGeometry(1, 1, 1, 1, 0.045);
    const pillarWireGeom = new BoxGeometry(1, 1, 1);
    const pillarMat = new MeshStandardMaterial({
      metalness: 0.78,
      roughness: 0.24,
      envMapIntensity: 1.2,
    });
    const pillarMesh = new InstancedMesh(pillarGeom, pillarMat, pillarCount);
    pillarMesh.frustumCulled = false;
    scene.add(pillarMesh);

    // Articulated Monolith Cluster
    const clusterGroup = new Group();
    const restAngle = -0.42;
    clusterGroup.rotation.y = restAngle;
    clusterGroup.position.set(0, 0.65, 0);
    scene.add(clusterGroup);

    const coreGeom = new OctahedronGeometry(0.32, 0);
    const coreMat = new MeshStandardMaterial({
      color: "#C8FF2E",
      emissive: "#C8FF2E",
      emissiveIntensity: 1.8,
      metalness: 0.2,
      roughness: 0.15,
    });
    const coreMesh = new Mesh(coreGeom, coreMat);
    clusterGroup.add(coreMesh);

    // Single-pass reflective architectural glass (fast MeshStandardMaterial, zero multi-pass transmission FBO)
    const glassMat = new MeshStandardMaterial({
      color: "#DDE5F2",
      metalness: 0.22,
      roughness: 0.08,
      transparent: true,
      opacity: 0.44,
      envMapIntensity: 1.75,
      depthWrite: false,
    });

    const metalMat = new MeshStandardMaterial({
      color: "#1B202C",
      metalness: 0.94,
      roughness: 0.15,
      envMapIntensity: 1.35,
    });

    const blueprintGlassMat = new MeshStandardMaterial({
      wireframe: true,
      color: "#C8FF2E",
      emissive: "#C8FF2E",
      emissiveIntensity: 0.45,
      metalness: 0.2,
      roughness: 0.4,
    });

    const blueprintMetalMat = new MeshStandardMaterial({
      wireframe: true,
      color: "#C5D0E6",
      metalness: 0.2,
      roughness: 0.4,
    });

    const slabGeometries: BoxGeometry[] = [];
    const slabWireGeometries: BoxGeometry[] = [];
    const slabMeshes: Mesh[] = [];
    for (let i = 0; i < SLABS.length; i++) {
      const s = SLABS[i];
      const geom = new RoundedBoxGeometry(...s.size, 2, 0.03);
      slabGeometries.push(geom);
      slabWireGeometries.push(new BoxGeometry(...s.size));
      const mesh = new Mesh(geom, s.glass ? glassMat : metalMat);
      mesh.position.set(s.pos[0], s.pos[1], s.pos[2]);
      mesh.rotation.set(s.rot[0], s.rot[1], s.rot[2]);
      clusterGroup.add(mesh);
      slabMeshes.push(mesh);
    }

    let lastAppliedTheme: SpatialTheme | null = null;
    const applyThemeAndMode = () => {
      const t = themeRef.current;
      const m = modeRef.current;
      const isDark = t === "dark";
      const isBlueprint = m === "blueprint";
      const bgHex = isDark ? "#050608" : "#ECEAE4";
      const accentDefault = isDark ? "#C8FF2E" : "#1847FF";

      bgColor.set(bgHex);
      fog.color.set(bgHex);

      ambientLight.intensity = isDark ? 0.38 : 0.85;
      keyLight.intensity = isDark ? 1.9 : 2.1;
      keyLight.color.set(isDark ? "#EEF4FF" : "#FFFFFF");
      fillLight.intensity = isDark ? 1.1 : 0.7;
      fillLight.color.set(isDark ? "#8AA4FF" : "#D6D2C8");

      pillarMat.wireframe = isBlueprint;
      pillarMesh.geometry = isBlueprint ? pillarWireGeom : pillarGeom;
      pillarMat.metalness = isBlueprint ? 0.25 : isDark ? 0.78 : 0.35;
      pillarMat.roughness = isBlueprint ? 0.4 : isDark ? 0.24 : 0.38;

      coreMat.wireframe = isBlueprint;

      glassMat.color.set(isDark ? "#DDE5F2" : "#FFFFFF");
      glassMat.opacity = isDark ? 0.42 : 0.5;
      metalMat.color.set(isDark ? "#687080" : "#505966");

      blueprintGlassMat.color.set(accentDefault);
      blueprintGlassMat.emissive.set(accentDefault);
      blueprintMetalMat.color.set(isDark ? "#C5D0E6" : "#1D2433");

      for (let i = 0; i < SLABS.length; i++) {
        const slab = SLABS[i];
        slabMeshes[i].geometry = isBlueprint
          ? slabWireGeometries[i]
          : slabGeometries[i];
        slabMeshes[i].material = isBlueprint
          ? slab.glass
            ? blueprintGlassMat
            : blueprintMetalMat
          : slab.glass
            ? glassMat
            : metalMat;
      }

      if (lastAppliedTheme !== t) {
        lastAppliedTheme = t;
        const nextEnv = createStudioEnvTexture(t);
        scene.environment = nextEnv;
        envTexture?.dispose();
        envTexture = nextEnv;
      }
    };

    applySettingsRef.current = () => {
      applyThemeAndMode();
      if (reducedMotion) {
        renderFrame(performance.now(), 0.016);
      }
    };
    applyThemeAndMode();

    // Reusable scratch math objects (zero GC allocations per frame)
    const mat4 = new Matrix4();
    const te = mat4.elements;
    const tempColor = new Color();
    const baseColor = new Color();
    const accentColor = new Color();
    const smoothPointer = new Vector2(0, 0);
    const targetCamPos = new Vector3();
    const lookAtTarget = new Vector3();
    const currentLookAt = new Vector3(0, 0.2, 0);

    const mountTime = performance.now();
    let elapsed = 0;
    const playIntro = !reducedMotion && camera.aspect >= 1;
    let expandCurrent = 0;
    let lastBrandPulse = -99999;
    let brandSpinTarget = 0;
    let brandSpinCurrent = 0;

    let snapCamera = true;

    const renderFrame = (nowMs: number, dt: number) => {
      elapsed += dt;
      const t = elapsed;
      const currentTheme = themeRef.current;
      const currentMode = modeRef.current;

      // 1. Update kinetic pillar matrix
      smoothPointer.x = MathUtils.lerp(
        smoothPointer.x,
        spatialWorldState.pointerX,
        dt * 6.5
      );
      smoothPointer.y = MathUtils.lerp(
        smoothPointer.y,
        spatialWorldState.pointerY,
        dt * 6.5
      );

      const px = smoothPointer.x * 6.4;
      const pz = -smoothPointer.y * 5.2;

      const shockAge = (nowMs - spatialWorldState.shockwaveTime) / 1000;
      const shockActive = shockAge >= 0 && shockAge < 2.2;
      const shockRadius = shockAge * 7.8;
      const shockAmp = shockActive ? Math.exp(-shockAge * 1.65) : 0;
      const sx = spatialWorldState.shockwaveOriginX * 5.5;
      const sz = -spatialWorldState.shockwaveOriginY * 4.5;
      const holdBoost = spatialWorldState.holding ? 1 : 0;

      const liveHex =
        spatialWorldState.accentHex ||
        (currentTheme === "dark" ? "#C8FF2E" : "#1847FF");
      baseColor.set(currentTheme === "dark" ? "#363C48" : "#D3D0C7");
      accentColor.set(liveHex);

      const blueprintLift = currentMode === "blueprint" ? 0.24 : 0;

      for (let i = 0; i < pillarCount; i++) {
        const c = coords[i];
        const dx = c.x - px;
        const dz = c.z - pz;
        const distPtr = Math.hypot(dx, dz);

        let h = 0.25;
        let tiltX = 0;
        let tiltZ = 0;

        if (currentMode === "wave") {
          const wave =
            Math.sin(c.x * 0.55 + t * 1.35) * 0.42 +
            Math.cos(c.z * 0.52 - t * 1.05) * 0.38;
          const ptrLift = Math.exp(-distPtr * 0.46) * (1.85 + holdBoost * 1.35);
          h = 0.55 + wave + ptrLift;
          const influence = Math.exp(-distPtr * 0.52) * 0.0476;
          tiltX = dz * influence;
          tiltZ = -dx * influence;
        } else if (currentMode === "gravity") {
          const crater = -Math.exp(-distPtr * 0.45) * (1.4 + holdBoost * 0.9);
          const rimDelta = distPtr - 2.6;
          const rim =
            Math.exp(-rimDelta * rimDelta * 0.45) * (1.35 + holdBoost * 0.9);
          const ripple = Math.sin(c.dist * 0.75 - t * 1.8) * 0.25;
          h = 0.95 + crater + rim + ripple;
          const tiltScale = (0.28 / (distPtr + 0.6)) * Math.exp(-distPtr * 0.25);
          tiltX = dz * tiltScale;
          tiltZ = -dx * tiltScale;
        } else if (currentMode === "blueprint") {
          const terrain =
            Math.sin(c.x * 0.42 + t * 0.55) * 0.52 +
            Math.cos(c.z * 0.42 - t * 0.45) * 0.48 +
            Math.exp(-distPtr * 0.46) * (1.75 + holdBoost * 1.15);
          h = 0.55 + Math.round(terrain * 2.5) / 2.5;
        } else {
          const spiral =
            Math.sin(c.angle * 3.0 + c.dist * 0.95 - t * 2.4) * 0.7;
          const ptrBoost =
            Math.exp(-distPtr * 0.48) * (1.5 + holdBoost * 1.1);
          h = 0.85 + spiral + ptrBoost;
          tiltX = Math.cos(c.angle + t) * 0.16;
          tiltZ = Math.sin(c.angle + t) * 0.16;
        }

        let shockHit = 0;
        if (shockActive) {
          const dShock = Math.hypot(c.x - sx, c.z - sz);
          const diff = dShock - shockRadius;
          shockHit = Math.exp(-diff * diff * 0.75) * shockAmp;
          h += shockHit * 2.1;
        }

        const finalHeight = h > 0.18 ? h : 0.18;
        const py = finalHeight * 0.5 - 2.65;

        // Direct column-major matrix write (Rx * Rz * Scale + Translate, zero Euler/Quaternion overhead)
        if (tiltX === 0 && tiltZ === 0) {
          te[0] = pillarScaleXZ;
          te[1] = 0;
          te[2] = 0;
          te[3] = 0;
          te[4] = 0;
          te[5] = finalHeight;
          te[6] = 0;
          te[7] = 0;
          te[8] = 0;
          te[9] = 0;
          te[10] = pillarScaleXZ;
          te[11] = 0;
        } else {
          const cx = Math.cos(tiltX);
          const sxR = Math.sin(tiltX);
          const cz = Math.cos(tiltZ);
          const szR = Math.sin(tiltZ);
          te[0] = cz * pillarScaleXZ;
          te[1] = cx * szR * pillarScaleXZ;
          te[2] = sxR * szR * pillarScaleXZ;
          te[3] = 0;
          te[4] = -szR * finalHeight;
          te[5] = cx * cz * finalHeight;
          te[6] = sxR * cz * finalHeight;
          te[7] = 0;
          te[8] = 0;
          te[9] = -sxR * pillarScaleXZ;
          te[10] = cx * pillarScaleXZ;
          te[11] = 0;
        }
        te[12] = c.x;
        te[13] = py;
        te[14] = c.z;
        te[15] = 1;
        pillarMesh.setMatrixAt(i, mat4);

        const rawEnergy =
          blueprintLift +
          Math.exp(-distPtr * 0.5) * 0.85 +
          shockHit * 1.2 +
          (finalHeight > 1.35 ? (finalHeight - 1.35) * 0.42 : 0);
        const energy = rawEnergy < 0 ? 0 : rawEnergy > 1 ? 1 : rawEnergy;
        tempColor.copy(baseColor).lerp(accentColor, energy);
        pillarMesh.setColorAt(i, tempColor);
      }

      pillarMesh.instanceMatrix.needsUpdate = true;
      if (pillarMesh.instanceColor) pillarMesh.instanceColor.needsUpdate = true;

      // 2. Update Articulated Monolith Cluster
      const scroll = spatialWorldState.scrollProgress;
      const introAge = (nowMs - mountTime) / 1000;
      const introExpand =
        playIntro && introAge < 1.25
          ? Math.pow(1 - introAge / 1.25, 2.8) * 1.0
          : 0;

      if (spatialWorldState.brandPulseTime !== lastBrandPulse) {
        lastBrandPulse = spatialWorldState.brandPulseTime;
        brandSpinTarget += Math.PI * 2;
      }
      brandSpinCurrent = MathUtils.lerp(
        brandSpinCurrent,
        brandSpinTarget,
        dt * 3.8
      );

      const brandAge = (nowMs - spatialWorldState.brandPulseTime) / 1000;
      const brandBurst =
        brandAge >= 0 && brandAge < 1.25
          ? Math.sin(Math.PI * Math.pow(brandAge / 1.25, 0.62))
          : 0;

      const blueprintOffset = currentMode === "blueprint" ? 0.34 : 0;
      const targetExpand = spatialWorldState.holding
        ? 1
        : Math.max(introExpand, brandBurst * 0.92, blueprintOffset);
      expandCurrent = MathUtils.lerp(expandCurrent, targetExpand, dt * 5.8);

      const targetRotY =
        restAngle + t * 0.24 +
        spatialWorldState.pointerX * 0.65 +
        scroll * Math.PI * 1.4 +
        brandSpinCurrent;
      const targetRotX =
        Math.sin(t * 0.45) * 0.12 -
        spatialWorldState.pointerY * 0.35 +
        brandBurst * 0.24;

      clusterGroup.rotation.y = MathUtils.lerp(
        clusterGroup.rotation.y,
        targetRotY,
        dt * 4.5
      );
      clusterGroup.rotation.x = MathUtils.lerp(
        clusterGroup.rotation.x,
        targetRotX,
        dt * 4.2
      );
      clusterGroup.position.y = MathUtils.lerp(
        clusterGroup.position.y,
        0.62 + Math.sin(t * 0.9) * 0.14 + scroll * 1.45,
        dt * 4
      );

      const ex = expandCurrent * 0.92;
      for (let i = 0; i < SLABS.length; i++) {
        const m = slabMeshes[i];
        const s = SLABS[i];
        const breathe = Math.sin(t * 1.1 + i * 0.9) * 0.05;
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

      coreMesh.rotation.y = -t * 0.9;
      coreMesh.rotation.x = t * 0.6;
      coreMesh.scale.setScalar(1 + expandCurrent * 0.55);
      coreMat.color.set(liveHex);
      coreMat.emissive.set(liveHex);
      coreMat.emissiveIntensity = 1.6 + expandCurrent * 2.2;

      if (currentMode === "blueprint") {
        blueprintGlassMat.color.set(liveHex);
        blueprintGlassMat.emissive.set(liveHex);
      }

      // 3. Responsive 4-zone scroll camera rig
      const aspect = camera.aspect;
      const isPortrait = aspect < 0.85;
      const isNarrow = aspect < 1.2;
      const distScale = isPortrait ? 1.48 : isNarrow ? 1.2 : 1.0;

      const s = scroll;
      const pX = spatialWorldState.pointerX;
      const pY = spatialWorldState.pointerY;

      if (s < 0.33) {
        const u = s / 0.33;
        targetCamPos.set(
          MathUtils.lerp(0.3, -2.4, u) + pX * 0.85,
          MathUtils.lerp(1.55, 2.35, u) + pY * 0.45,
          MathUtils.lerp(6.8, 7.6, u) * distScale
        );
        lookAtTarget.set(
          MathUtils.lerp(0, -0.4, u),
          MathUtils.lerp(0.25, -0.45, u),
          0
        );
      } else if (s < 0.68) {
        const u = (s - 0.33) / 0.35;
        targetCamPos.set(
          MathUtils.lerp(-2.4, 2.8, u) + pX * 0.9,
          MathUtils.lerp(2.35, 3.6, u) + pY * 0.45,
          MathUtils.lerp(7.6, 6.2, u) * distScale
        );
        lookAtTarget.set(
          MathUtils.lerp(-0.4, 0.2, u),
          MathUtils.lerp(-0.45, -1.25, u),
          0
        );
      } else {
        const u = (s - 0.68) / 0.32;
        targetCamPos.set(
          MathUtils.lerp(2.8, 0.0, u) + pX * 0.7,
          MathUtils.lerp(3.6, 2.15, u) + pY * 0.4,
          MathUtils.lerp(6.2, 8.2, u) * distScale
        );
        lookAtTarget.set(0, MathUtils.lerp(-1.25, -0.5, u), 0);
      }

      const brandPunch =
        brandAge >= 0 && brandAge < 1.15
          ? Math.sin(Math.PI * Math.pow(brandAge / 1.15, 0.58))
          : 0;
      targetCamPos.z -= brandPunch * 0.55;

      camera.position.lerp(targetCamPos, snapCamera ? 1 : dt * 3.2);
      currentLookAt.lerp(lookAtTarget, snapCamera ? 1 : dt * 3.8);
      snapCamera = false;
      camera.lookAt(currentLookAt);

      accentLight.color.set(liveHex);
      accentLight.position.set(pX * 5.2, 1.8 + pY * 2.2, 3.2);
      accentLight.intensity =
        (spatialWorldState.holding ? 32 : 16) + brandPunch * 20;

      renderer.render(scene, camera);
    };

    // Global passive listeners for scroll & tactile pointer gestures
    const updateScroll = () => {
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      spatialWorldState.scrollProgress = MathUtils.clamp(
        window.scrollY / maxScroll,
        0,
        1
      );
      if (reducedMotion) {
        renderFrame(performance.now(), 0.016);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      spatialWorldState.pointerX =
        (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      spatialWorldState.pointerY =
        -((e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1);
    };

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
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

    const onResize = () => {
      sizeViewport();
      snapCamera = true;
      renderFrame(performance.now(), 0);
    };

    updateScroll();

    // Render initial frame immediately and reveal smoothly
    renderFrame(performance.now(), 0.016);
    setReady(true);

    // Adaptive animation loop (pauses in background tabs; paces frames on slow GPUs)
    let rafId = 0;
    let lastTime = performance.now();
    let minFrameInterval = lowCoreDevice ? 32 : 0;
    let slowFrameStreak = 0;

    const loop = (now: number) => {
      rafId = requestAnimationFrame(loop);
      if (document.hidden) return;

      const elapsedSinceLast = now - lastTime;
      if (minFrameInterval > 0 && elapsedSinceLast < minFrameInterval) {
        return;
      }

      const dt = Math.min(elapsedSinceLast / 1000, 0.05);
      lastTime = now;

      const workStart = performance.now();
      renderFrame(now, dt);
      const workMs = performance.now() - workStart;

      // If frames consistently take > 24ms (e.g. software WebGL or busy low-end GPU),
      // gently step down cadence so main-thread interactions stay silky smooth.
      if (workMs > 24) {
        slowFrameStreak++;
        if (slowFrameStreak >= 4) {
          minFrameInterval = Math.min(66, Math.max(minFrameInterval, 42));
        }
      } else if (slowFrameStreak > 0) {
        slowFrameStreak--;
      }
    };

    const onVisibilityChange = () => {
      if (!document.hidden) {
        lastTime = performance.now();
      }
    };

    if (!reducedMotion) {
      rafId = requestAnimationFrame(loop);
    }

    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointercancel", onPointerUp, { passive: true });
    window.addEventListener("blur", onPointerUp);
    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      applySettingsRef.current = null;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      window.removeEventListener("blur", onPointerUp);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibilityChange);

      pillarGeom.dispose();
      pillarWireGeom.dispose();
      pillarMat.dispose();
      coreGeom.dispose();
      coreMat.dispose();
      glassMat.dispose();
      metalMat.dispose();
      blueprintGlassMat.dispose();
      blueprintMetalMat.dispose();
      for (const g of slabGeometries) g.dispose();
      for (const g of slabWireGeometries) g.dispose();
      envTexture?.dispose();
      renderer.dispose();
      if (canvasEl.parentNode === container) {
        container.removeChild(canvasEl);
      }
    };
  }, []);

  if (!webglOk) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden transition-opacity duration-200 motion-reduce:transition-none ${
        ready ? "opacity-100" : "opacity-0"
      }`}
      aria-hidden="true"
    />
  );
}
