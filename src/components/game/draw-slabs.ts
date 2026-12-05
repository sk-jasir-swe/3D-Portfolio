import { BASE, type Slab } from "@/lib/slab-game";

const STEP = 0.26;
const STEEL = ["#c5d1df", "#65738b", "#4a566d", "#303b4d", "#77849a"];
const GLASS = ["#b4e6e7", "#76acb5", "#3d6f78", "#294956", "#99d6d9"];
const LIME = ["#e2ff97", "#b1ed42", "#739d31", "#456323", "#e3ffb1"];

export interface LandingEffect {
  cut: Slab | null;
  floor: number;
  perfect: boolean;
  at: number;
}

export function drawSlabs(
  ctx: CanvasRenderingContext2D, width: number, height: number,
  tower: Slab[], active: Slab | null, effect: LandingEffect | null, now: number
) {
  ctx.clearRect(0, 0, width, height);
  const scale = Math.min(width / 7.8, height / 4.45);
  const cx = width / 2;
  const ground = height / 2 + scale * 0.63;
  const lift = Math.max(0, tower.length - 4) * STEP;
  const floorY = ground + lift * scale;
  function project(x: number, y: number, z: number) {
    return [cx + (x - z) * 0.84 * scale, floorY + ((x + z) * 0.32 - y) * scale];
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
  if (lift < 4) {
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
    ctx.translate(cx, floorY + STEP * scale);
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
  for (let i = Math.max(0, tower.length - 22); i < tower.length; i++) {
    const flash = effect?.perfect && effect.floor === i && age < 0.38;
    slabShape(tower[i], i * STEP, flash ? LIME : i % 3 === 1 ? GLASS : STEEL);
  }
  if (effect?.cut && age >= 0 && age < 0.45) {
    ctx.globalAlpha = 1 - age / 0.45;
    slabShape(effect.cut, effect.floor * STEP - age * age * 11, STEEL);
    ctx.globalAlpha = 1;
  }
  if (active) slabShape(active, tower.length * STEP + 0.18, LIME);
}

// A still of the game's own materials for the start screen.
export const DISPLAY_TOWER: Slab[] = [
  BASE,
  { x: -0.1, z: 0, width: 1.8, depth: 2 },
  { x: -0.1, z: 0.12, width: 1.8, depth: 1.76 },
  { x: 0.04, z: 0.12, width: 1.52, depth: 1.76 },
  { x: 0.04, z: 0.22, width: 1.52, depth: 1.56 },
];
