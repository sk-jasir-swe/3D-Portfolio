export type WorldPhysicsMode = "wave" | "gravity" | "vortex" | "blueprint";
export type SpatialTheme = "dark" | "light";

export interface SpatialWorldState {
  pointerX: number; // -1..1
  pointerY: number; // -1..1
  scrollProgress: number; // 0..1
  holding: boolean;
  shockwaveTime: number; // performance.now() ms
  shockwaveOriginX: number; // -1..1
  shockwaveOriginY: number; // -1..1
  brandPulseTime: number; // performance.now() ms
  accentHex: string | null; // optional dynamic tint from hovered project/skill
}

// Shared mutable high-frequency state read inside Three.js useFrame at 60fps
// without triggering React component re-renders.
export const spatialWorldState: SpatialWorldState = {
  pointerX: 0,
  pointerY: 0,
  scrollProgress: 0,
  holding: false,
  shockwaveTime: -99999,
  shockwaveOriginX: 0,
  shockwaveOriginY: 0,
  brandPulseTime: -99999,
  accentHex: null,
};

export function triggerSpatialShockwave(normX = 0, normY = 0) {
  spatialWorldState.shockwaveOriginX = normX;
  spatialWorldState.shockwaveOriginY = normY;
  spatialWorldState.shockwaveTime = performance.now();
}

export function triggerBrandPulse(normX = -0.75, normY = 0.85) {
  const now = performance.now();
  spatialWorldState.shockwaveOriginX = normX;
  spatialWorldState.shockwaveOriginY = normY;
  spatialWorldState.shockwaveTime = now;
  spatialWorldState.brandPulseTime = now;
}

export function setSpatialAccentTint(hex: string | null) {
  spatialWorldState.accentHex = hex;
}
