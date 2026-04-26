"use client";
import { useEffect, useRef } from "react";

// ── Franka Panda DH-simplified link geometry ─────────────────────────
// Link lengths in scene units (scaled from real mm: 333, 316, 82, 384, 88, 107, 88)
const LINKS = [
  { len: 0, dz: 90 },   // base height
  { len: 0, dz: 0 },    // joint1 — base rotation
  { len: 82, dz: 0 },   // link1  shoulder
  { len: 120, dz: 0 },  // link2  upper arm
  { len: 30, dz: 0 },   // link3  elbow offset
  { len: 130, dz: 0 },  // link4  forearm
  { len: 28, dz: 0 },   // link5  wrist1
  { len: 38, dz: 0 },   // link6  wrist2 + hand
];

// Panda home pose joint angles [rad] — natural resting position
const HOME_ANGLES = [0, -Math.PI / 4, 0, -2.5, 0, 1.8, Math.PI / 4];

// ── Isometric projection ─────────────────────────────────────────────
function iso(x: number, y: number, z: number): [number, number] {
  const ax = Math.PI / 6;   // 30° isometric angle
  const px = (x - y) * Math.cos(ax);
  const py = (x + y) * Math.sin(ax) - z;
  return [px, py];
}

// ── FK: compute joint world positions (simplified planar chain, then iso-projected)
function computeJointPositions(angles: number[]): Array<[number, number]> {
  const scale = 0.55;
  // Simplified: treat as planar arm in the XZ plane (side view), then isometric
  // Panda layout: base (0,0,0) → shoulder up → elbow → wrist chain
  const positions: Array<[number, number, number]> = [];

  // Base
  positions.push([0, 0, 0]);
  // Pedestal top
  positions.push([0, 0, 90 * scale]);

  // Simplified joint chain in XZ plane using cumulative angles
  let cumAngle = -Math.PI / 2;  // start pointing up
  let cx = 0, cz = 90 * scale;

  const linkLens = [82, 120, 30, 130, 28, 38];
  const angleMapping = [1, 2, 4, 3, 5, 6]; // which angle drives which segment

  for (let i = 0; i < linkLens.length; i++) {
    const a = angles[angleMapping[i]] ?? 0;
    cumAngle += a * (i % 2 === 0 ? 1 : -1) * 0.6;
    cx += Math.cos(cumAngle) * linkLens[i] * scale;
    cz += Math.sin(cumAngle) * linkLens[i] * scale;
    positions.push([cx, 0, cz]);
  }

  return positions.map(([x, y, z]) => iso(x, y, z));
}

interface Props {
  dof?: number;
  robotType?: string;
  modelName?: string;
}

export function RobotArmCanvas({ dof = 7, robotType = "arm", modelName = "Robot" }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const tRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const cx = W / 2;
    const cy = H * 0.72;  // center of projection origin

    function drawFrame(t: number) {
      if (!ctx) return;
      ctx.clearRect(0, 0, W, H);

      // ── Grid floor ────────────────────────────────────────────
      ctx.save();
      const gridCount = 8;
      const gridSpacing = 30;
      ctx.strokeStyle = "rgba(42,42,56,0.7)";
      ctx.lineWidth = 0.8;
      for (let i = -gridCount; i <= gridCount; i++) {
        const [x1, y1] = iso(i * gridSpacing, -gridCount * gridSpacing, 0);
        const [x2, y2] = iso(i * gridSpacing, gridCount * gridSpacing, 0);
        ctx.beginPath();
        ctx.moveTo(cx + x1, cy + y1);
        ctx.lineTo(cx + x2, cy + y2);
        ctx.stroke();

        const [x3, y3] = iso(-gridCount * gridSpacing, i * gridSpacing, 0);
        const [x4, y4] = iso(gridCount * gridSpacing, i * gridSpacing, 0);
        ctx.beginPath();
        ctx.moveTo(cx + x3, cy + y3);
        ctx.lineTo(cx + x4, cy + y4);
        ctx.stroke();
      }
      ctx.restore();

      // ── Glow underneath base ─────────────────────────────────
      const grd = ctx.createRadialGradient(cx, cy, 0, cx, cy, 80);
      grd.addColorStop(0, "rgba(213,255,95,0.06)");
      grd.addColorStop(1, "rgba(213,255,95,0)");
      ctx.fillStyle = grd;
      ctx.fillRect(cx - 80, cy - 40, 160, 80);

      // ── Animate: idle breathing motion ────────────────────────
      const idleAmplitude = 0.06;
      const angles = HOME_ANGLES.map((a, i) => {
        const freq = [0.4, 0.3, 0.5, 0.25, 0.6, 0.35, 0.45][i] ?? 0.4;
        const phase = [0, 0.8, 1.6, 2.4, 0.4, 1.2, 2.0][i] ?? 0;
        return a + Math.sin(t * freq + phase) * idleAmplitude;
      });

      // ── Base cylinder ──────────────────────────────────────────
      ctx.save();
      const [bx, by] = iso(0, 0, 0);
      const [btx, bty] = iso(0, 0, 22);
      // Draw base plate
      ctx.beginPath();
      ctx.ellipse(cx + bx, cy + by, 38, 16, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#111114";
      ctx.fill();
      ctx.strokeStyle = "#2a2a38";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      // Cylinder body
      ctx.fillStyle = "#18181c";
      ctx.strokeStyle = "#2a2a38";
      ctx.lineWidth = 1;
      const bEdge = 38;
      ctx.beginPath();
      ctx.moveTo(cx + bx - bEdge, cy + by);
      ctx.lineTo(cx + btx - bEdge, cy + bty);
      ctx.lineTo(cx + btx + bEdge, cy + bty);
      ctx.lineTo(cx + bx + bEdge, cy + by);
      ctx.fill();
      ctx.stroke();
      // Top ellipse
      ctx.beginPath();
      ctx.ellipse(cx + btx, cy + bty, 38, 16, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#1e1e28";
      ctx.fill();
      ctx.strokeStyle = "#3a3a4f";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();

      // ── Compute joint positions ────────────────────────────────
      const pts = computeJointPositions(angles);

      // ── Draw links ────────────────────────────────────────────
      for (let i = 1; i < pts.length - 1; i++) {
        const [x1, y1] = pts[i];
        const [x2, y2] = pts[i + 1];

        const screenX1 = cx + x1;
        const screenY1 = cy + y1;
        const screenX2 = cx + x2;
        const screenY2 = cy + y2;

        const isWrist = i >= pts.length - 3;
        const linkW = isWrist ? 7 : 13 - i;

        // Link body gradient
        const grad = ctx.createLinearGradient(screenX1, screenY1, screenX2, screenY2);
        grad.addColorStop(0, "#1e1e28");
        grad.addColorStop(0.5, "#242432");
        grad.addColorStop(1, "#111114");

        ctx.save();
        ctx.strokeStyle = grad;
        ctx.lineWidth = Math.max(linkW, 5);
        ctx.lineCap = "round";
        ctx.shadowColor = "rgba(213,255,95,0.08)";
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.moveTo(screenX1, screenY1);
        ctx.lineTo(screenX2, screenY2);
        ctx.stroke();

        // Link outline
        ctx.strokeStyle = "#2a2a38";
        ctx.lineWidth = 1;
        ctx.shadowBlur = 0;
        ctx.stroke();
        ctx.restore();
      }

      // ── Draw joints ───────────────────────────────────────────
      pts.forEach(([jx, jy], i) => {
        if (i < 2) return; // skip base and pedestal
        const screenX = cx + jx;
        const screenY = cy + jy;
        const isEnd = i === pts.length - 1;
        const r = isEnd ? 5 : 9 - Math.min(i, 5);

        // Joint glow
        ctx.save();
        if (!isEnd) {
          const g = ctx.createRadialGradient(screenX, screenY, 0, screenX, screenY, r + 6);
          g.addColorStop(0, "rgba(213,255,95,0.25)");
          g.addColorStop(1, "rgba(213,255,95,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(screenX, screenY, r + 6, 0, Math.PI * 2);
          ctx.fill();
        }

        // Joint circle
        ctx.beginPath();
        ctx.arc(screenX, screenY, r, 0, Math.PI * 2);
        ctx.fillStyle = isEnd ? "#d5ff5f" : "#111114";
        ctx.fill();
        ctx.strokeStyle = isEnd ? "#b8e040" : "#d5ff5f";
        ctx.lineWidth = isEnd ? 1.5 : 1.5;
        ctx.stroke();

        // Joint number
        if (!isEnd && i >= 2 && i <= 8) {
          ctx.fillStyle = "#d5ff5f";
          ctx.font = `bold ${Math.max(8, r - 1)}px 'JetBrains Mono', monospace`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(`${i - 1}`, screenX, screenY);
        }

        ctx.restore();
      });

      // ── End-effector hand indicator ───────────────────────────
      const [ex, ey] = pts[pts.length - 1];
      ctx.save();
      ctx.strokeStyle = "#d5ff5f";
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 2);
      // Gripper fingers (two short lines)
      const ex2 = cx + ex, ey2 = cy + ey;
      ctx.beginPath();
      ctx.moveTo(ex2 - 8, ey2 - 10);
      ctx.lineTo(ex2 - 8, ey2);
      ctx.moveTo(ex2 + 8, ey2 - 10);
      ctx.lineTo(ex2 + 8, ey2);
      ctx.stroke();
      ctx.restore();

      // ── Label ─────────────────────────────────────────────────
      ctx.save();
      ctx.font = "12px 'Space Grotesk', sans-serif";
      ctx.fillStyle = "#6b6b7e";
      ctx.textAlign = "center";
      ctx.fillText(`${dof}-DOF ${robotType} — ${modelName.replace(/\.(step|stp|urdf)$/i, "")}`, W / 2, H - 18);
      ctx.restore();
    }

    function loop() {
      tRef.current += 0.016;
      drawFrame(tRef.current);
      animRef.current = requestAnimationFrame(loop);
    }

    loop();
    return () => cancelAnimationFrame(animRef.current);
  }, [dof, robotType, modelName]);

  return (
    <canvas
      ref={canvasRef}
      width={520}
      height={420}
      className="max-w-full max-h-full"
      style={{ imageRendering: "pixelated" }}
    />
  );
}
