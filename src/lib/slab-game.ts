export interface Slab {
  x: number;
  z: number;
  width: number;
  depth: number;
}

export interface SlabSave {
  best: number;
  tower: Slab[] | null;
}

export const BASE: Slab = { x: 0, z: 0, width: 2, depth: 2 };
export const FLIGHT_LIMIT = 2.35;
export const SAVE_KEY = "portfolio.stack-the-slabs.v1";

export function movingSlab(top: Slab, floor: number, offset: number): Slab {
  return floor % 2 === 1
    ? { ...top, x: top.x + offset }
    : { ...top, z: top.z + offset };
}

export function landSlab(top: Slab, floor: number, offset: number) {
  const alongX = floor % 2 === 1;
  const size = alongX ? top.width : top.depth;
  const overhang = Math.abs(offset);
  if (overhang >= size) return null;
  if (overhang <= Math.min(0.075, size * 0.12)) {
    return { slab: top, perfect: true, offcut: null };
  }

  const slab = movingSlab(top, floor, offset / 2);
  const offcut = movingSlab(top, floor, (offset + Math.sign(offset) * size) / 2);
  if (alongX) {
    slab.width -= overhang;
    offcut.width = overhang;
  } else {
    slab.depth -= overhang;
    offcut.depth = overhang;
  }
  return { slab, perfect: false, offcut };
}

export function flightOffset(floor: number, seconds: number) {
  // A triangle wave keeps the slab moving at a constant speed in both directions.
  const phase = (seconds * Math.min(0.33 + floor * 0.009, 0.65)) % 1;
  return (1 - 4 * Math.abs(phase - 0.5)) * FLIGHT_LIMIT;
}

function validSlab(value: unknown): value is Slab {
  if (!value || typeof value !== "object") return false;
  const slab = value as Slab;
  return Number.isFinite(slab.x) && Number.isFinite(slab.z) &&
    Math.abs(slab.x) <= 1 && Math.abs(slab.z) <= 1 &&
    Number.isFinite(slab.width) && slab.width > 0 && slab.width <= BASE.width &&
    Number.isFinite(slab.depth) && slab.depth > 0 && slab.depth <= BASE.depth;
}

export function readSlabSave(): SlabSave {
  const empty = { best: 0, tower: null };
  try {
    const data = JSON.parse(localStorage.getItem(SAVE_KEY) ?? "null");
    if (!data || typeof data !== "object") return empty;
    const best = Number.isSafeInteger(data.best) && data.best >= 0 ? data.best : 0;
    const tower = data.tower;
    if (!Array.isArray(tower) || !tower.length || !tower.every(validSlab)) {
      return { best, tower: null };
    }
    const base = tower[0];
    if (base.x !== 0 || base.z !== 0 || base.width !== BASE.width || base.depth !== BASE.depth) {
      return { best, tower: null };
    }
    return { best: Math.max(best, tower.length - 1), tower };
  } catch {
    return empty;
  }
}
