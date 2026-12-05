import { BASE, landSlab, type Slab } from "@/lib/slab-game";

export const STEP = 0.26;
const DEPTH = 0.47;
const STEEL = ["#c5d1df", "#65738b", "#4a566d", "#303b4d", "#77849a"];
const GLASS = ["#b4e6e7", "#76acb5", "#3d6f78", "#294956", "#99d6d9"];
const LIME = ["#e2ff97", "#b1ed42", "#739d31", "#456323", "#e3ffb1"];

export interface LandingEffect {
  cut: Slab | null;
  floor: number;
  perfect: boolean;
  at: number;
}

export function sizeSlabCanvas(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
  const { width, height } = canvas.getBoundingClientRect();
  if (width && height) {
    const ratio = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2_000_000 / (width * height)));
    const w = Math.max(1, Math.round(width * ratio)), h = Math.max(1, Math.round(height * ratio));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.setTransform(w / width, 0, 0, h / height, 0, 0);
  }
  return { width, height };
}

export function playCamera(width: number, height: number, floor: number) {
  const scale = Math.min(width / 7.8, height / 5.9);
  const baseY = height * 0.51 + (Math.max(0, floor - 1) * STEP + 0.26) * scale;
  return { scale, baseY };
}

export function reviewCamera(width: number, height: number, floor: number, target: number | null) {
  const topMargin = Math.min(48, height * 0.23);
  const bottomMargin = Math.min(18, height * 0.08);
  const centerY = (height + topMargin - bottomMargin) / 2;
  const play = playCamera(width, height, floor);
  // Both visible diagonal faces extend beyond the centers of the first and last floors.
  const fullHeight = (floor + 1) * STEP + 4 * DEPTH;
  const scale = target === null
    ? Math.min(play.scale, (height - topMargin - bottomMargin) / fullHeight)
    : Math.min(width / 4.6, (height - topMargin - bottomMargin) / 3.25);
  const focus = target === null ? (floor - 1) * STEP / 2 : target * STEP;
  return { scale, baseY: centerY + focus * scale };
}

export function drawSlabs(
  ctx: CanvasRenderingContext2D, width: number, height: number,
  tower: Slab[], active: Slab | null, effect: LandingEffect | null, now: number,
  camera = playCamera(width, height, tower.length - 1)
) {
  ctx.clearRect(0, 0, width, height);
  const { scale, baseY } = camera;
  const cx = width / 2;
  function project(x: number, y: number, z: number) {
    return [cx + (x - z) * 0.84 * scale, baseY + ((x + z) * DEPTH - y) * scale];
  }

  function face(points: number[][], fill: string | CanvasGradient, edge?: string) {
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (edge) {
      ctx.strokeStyle = edge;
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
  }

  // The floor grid scrolls out of sight as the camera follows a tall tower.
  if (baseY < height + 4 * scale) {
    ctx.beginPath();
    for (let i = -8; i <= 8; i++) {
      const a = project(i, -STEP, -8), b = project(i, -STEP, 8);
      const c = project(-8, -STEP, i), d = project(8, -STEP, i);
      ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
      ctx.moveTo(c[0], c[1]); ctx.lineTo(d[0], d[1]);
    }
    ctx.strokeStyle = "rgba(160,181,203,0.09)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.save();
    ctx.translate(cx, baseY + STEP * scale);
    ctx.scale(scale * 1.95, scale * 0.66);
    const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    shadow.addColorStop(0, "rgba(0,0,0,0.85)");
    shadow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = shadow;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }

  function slabShape(slab: Slab, y: number, palette: string[], thickness = STEP) {
    const left = slab.x - slab.width / 2, right = slab.x + slab.width / 2;
    const far = slab.z - slab.depth / 2, near = slab.z + slab.depth / 2;
    const back = project(left, y, far), east = project(right, y, far);
    const front = project(right, y, near), west = project(left, y, near);
    const lowerEast = project(right, y - thickness, far);
    const lowerWest = project(left, y - thickness, near);
    const lowerFront = project(right, y - thickness, near);
    const top = ctx.createLinearGradient(west[0], back[1], east[0], front[1]);
    top.addColorStop(0, palette[0]);
    top.addColorStop(0.56, palette[1]);
    if (palette === GLASS) {
      top.addColorStop(0.66, "#d6f6f1");
      top.addColorStop(0.74, "#a9cfd2");
    }
    top.addColorStop(1, palette[0]);
    const leftFace = ctx.createLinearGradient(west[0], west[1], front[0], lowerFront[1]);
    leftFace.addColorStop(0, palette[3]);
    leftFace.addColorStop(0.72, palette[2]);
    leftFace.addColorStop(1, palette[1]);
    const rightFace = ctx.createLinearGradient(front[0], front[1], east[0], lowerEast[1]);
    rightFace.addColorStop(0, palette[3]);
    rightFace.addColorStop(1, palette[2]);
    face([west, front, lowerFront, lowerWest], leftFace);
    face([front, east, lowerEast, lowerFront], rightFace);
    face([back, east, front, west], top, palette[4]);
  }

  const age = effect ? (now - effect.at) / 1000 : Infinity;
  const first = Math.max(0, Math.ceil(((baseY - height) / scale - 2 * DEPTH) / STEP));
  const last = Math.min(tower.length - 1, Math.floor((baseY / scale + 2 * DEPTH + STEP) / STEP));
  for (let i = first; i <= last; i++) {
    const flash = effect?.perfect && effect.floor === i && age < 0.38;
    slabShape(tower[i], i * STEP, flash ? LIME : i % 3 === 1 ? GLASS : STEEL);
  }
  if (effect?.cut && age >= 0 && age < 0.45) {
    ctx.globalAlpha = 1 - age / 0.45;
    slabShape(effect.cut, effect.floor * STEP - age * age * 11, STEEL);
    ctx.globalAlpha = 1;
  }
  if (active) {
    const floor = tower.length - 1;
    const target = tower[floor];
    const targetY = floor * STEP;
    const activeY = targetY + STEP + 0.48;
    const offset = tower.length % 2 ? active.x - target.x : active.z - target.z;
    const landing = landSlab(target, tower.length, offset);
    function footprint(s: Slab) {
      const x = s.x - s.width / 2, z = s.z - s.depth / 2;
      return [project(x, targetY, z), project(x + s.width, targetY, z),
        project(x + s.width, targetY, z + s.depth), project(x, targetY, z + s.depth)];
    }
    ctx.save();
    if (landing) face(footprint(landing.slab), "rgba(173, 244, 64, .56)");
    const rim = footprint(target);
    ctx.setLineDash([5, 4]);
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#fcfff1";
    ctx.beginPath();
    rim.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
    ctx.closePath();
    ctx.stroke();
    ctx.strokeStyle = "rgba(218, 255, 151, .65)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (const sign of [-1, 1]) {
      const x = active.x + sign * active.width / 2;
      const z = active.z - sign * active.depth / 2;
      const [sx, sy] = project(x, activeY - STEP, z);
      const [, ey] = project(x, targetY, z);
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx, ey);
    }
    ctx.stroke();
    ctx.restore();
    slabShape(active, activeY, LIME);
  }
}

// A still of the game's own materials for the start screen.
export const DISPLAY_TOWER: Slab[] = [
  BASE,
  { x: -0.1, z: 0, width: 1.8, depth: 2 },
  { x: -0.1, z: 0.12, width: 1.8, depth: 1.76 },
  { x: 0.04, z: 0.12, width: 1.52, depth: 1.76 },
  { x: 0.04, z: 0.22, width: 1.52, depth: 1.56 },
];
