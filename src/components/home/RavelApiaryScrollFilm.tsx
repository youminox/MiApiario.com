"use client";

import { useEffect, useRef } from "react";

/**
 * Exact 361-frame sky hex palette from the Ravel rebuild specification
 * (6 hex digits per frame, frame 0..360) for seamless non-cropped mobile sky continuity.
 */
const SKY_HEX_361 =
  "e4d9d4e4d9d4e5d9d4e5d9d4e5dad4e5dad4e5dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dbd5e6dbd5e6dbd5e6dbd5e6dbd5e6dbd5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad4e6dad4e6dad4e6dad4e6dad4e6dad4e6dad4e5d9d4e5d9d4e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d7d2e4d7d1e4d7d1e4d7d1e4d7d1e3d7d1e3d7d1e3d7d1e3d6d1e3d6d0e3d6d0e3d6d0e2d5d0e2d5cfe2d4cfe2d4cfe2d4cee1d3cee1d3cee1d2cee1d2cee1d2cde0d1cde0d1cde0d1cde0d1cde0d1cde0d1cde1d1cde1d1cde1d1cde1d1cde1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d0cde2d0cde1d0cde1d0cde1cfcce0cfcce0cfcbdfcecbdfcecadfcdcadecdc9deccc8deccc8deccc7decbc7dfcbc7dfcbc6e0cbc6e1cbc5e2cbc5e3cbc5e4ccc4e5ccc4e6ccc4e7cdc4e8cdc4e9cdc4eacec4eacec4eacec4ebcec4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebd0c4ecd0c4ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ebd0c4ebcfc4ebcfc4ebcfc4eacec3eacec3eacec3e9cdc2e9cdc2e9cdc1e8ccc1e8ccc1e7cbc0e7cabfe6c9bee3c6bbdcc0b7d2b7b1c5adacb9a3a6ad9aa1a3919d9889998c819580799174718e69698b6064895d62895f658a666b8d7072907b7a938481968d8897968e99a1949aac9b9cb7a29ec2a8a0caaea2cfb1a3d2b3a4d3b4a4d4b5a4d4b4a4d3b4a4d3b4a4d2b3a3d1b3a3cfb2a2ceb0a1ccaf9fcbae9ecaad9dcaac9dc9ac9dc9ac9dc9ad9dcaad9ecaae9fcbafa0cbb0a1ccb1a2ccb2a3cdb2a4cdb3a4cdb3a5cdb4a6cdb4a6cdb4a6cdb4a6cdb4a7ccb4a7ccb3a6cbb3a6cbb3a6cab2a6cab2a6c9b2a6c9b1a5c8b1a5c7b0a5c6b0a5c5afa4c4afa4c3aea4c2aea4c2ada4c1ada5c1aea6c1aea6c1afa7c1afa9c2b0aac3b2abc4b3adc5b5afc7b7b1c9b9b3cbbbb5cdbdb7cfbfb9d1c1bad3c3bcd5c5bed7c6c0d8c8c1dacac3dbcbc4ddcdc5decec7dfcfc8e0d0c9e1d1cae2d2cbe3d2cbe3d3cce4d4cce4d4cde5d4cde5d5cee5d5cee6d5cee6d6cee6d6cfe6d6cfe6d6cfe6d6cfe7d6cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cf";

const TIME_CURVE: [number, number][] = [
  [0, 0],
  [0.5, 0.9],
  [1.4, 4.75],
  [2.1, 5.2],
  [2.9, 6.95],
  [3.6, 7.9],
  [4.2, 10.7],
  [4.6, 11.25],
  [5.25, 14.2],
  [6, 15],
];

const ZOOM_CURVE: [number, number][] = [
  [0, 0.62],
  [8.6, 0.62],
  [10.2, 0.3],
  [11.4, 0.3],
  [13.6, 0.7],
  [15, 0.7],
];

const PAN_CURVE: [number, number][] = [
  [0, 0.6],
  [2, 0.58],
  [4.2, 0.4],
  [5.6, 0.36],
  [7, 0.66],
  [8.6, 0.68],
  [10.2, 0.56],
  [11.4, 0.56],
  [13.6, 0.5],
  [15, 0.5],
];

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function seg(s: number, a: number, b: number): number {
  if (b === a) return s >= b ? 1 : 0;
  return clamp((s - a) / (b - a), 0, 1);
}

function easeOutCubic(k: number): number {
  const r = 1 - k;
  return 1 - r * r * r;
}

function makeMonotoneHermite(pts: [number, number][]) {
  const n = pts.length;
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  }
  const m: number[] = new Array(n).fill(0);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) {
      m[i] = 0;
    } else {
      m[i] = (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);
    }
  }

  return (x: number): number => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (i < n - 2 && x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const t = (x - xs[i]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    const h00 = 2 * t3 - 3 * t2 + 1;
    const h10 = t3 - 2 * t2 + t;
    const h01 = -2 * t3 + 3 * t2;
    const h11 = t3 - t2;
    return h00 * ys[i] + h10 * h * m[i] + h01 * ys[i + 1] + h11 * h * m[i + 1];
  };
}

const evalFilmTime = makeMonotoneHermite(TIME_CURVE);
const evalZoom = makeMonotoneHermite(ZOOM_CURVE);
const evalPan = makeMonotoneHermite(PAN_CURVE);

function getSkyColor(frameIdx: number): string {
  const idx = clamp(Math.round(frameIdx), 0, 360);
  return `#${SKY_HEX_361.slice(idx * 6, idx * 6 + 6)}`;
}

function drawHexagon(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i - Math.PI / 6;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

/**
 * Draws a single 16:9 frame (1600x900 virtual coordinates) of the Apiary Scroll Film:
 * 0-3.5s: Cream virgin-beeswax comb hills & crimson wax orb trailing a red pollination line
 * 3.5-6.2s: Deep cobalt floral wave & Langstroth hive silhouettes ("Colmena.")
 * 6.2-9.2s: Warm butter-ochre hexagonal honey dunes & centrifugal glow ("Cosecha.")
 * 9.2-12.2s: Rapid pull-back revealing the stacked bands on a hexagonal jar label ("Espera.")
 * 12.2-15.0s: Full sunlit modern apiary reveal: Langstroth hives, stainless extractor & honey jar ("Tu apiario.")
 */
function renderApiarySceneToVirtual(ctx: CanvasRenderingContext2D, t: number) {
  const W = 1600;
  const H = 900;
  const frameIdx = clamp(Math.round(t * 24), 0, 360);
  const sky = getSkyColor(frameIdx);

  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  const pCobalt = seg(t, 2.2, 4.9) * (1 - seg(t, 5.8, 7.6));
  const pOchre = seg(t, 5.4, 7.2) * (1 - seg(t, 8.6, 10.6));
  const pPullback = seg(t, 8.2, 11.4);
  const pReveal = seg(t, 11.1, 14.3);

  // 1. Cream virgin beeswax hills (0..5s)
  const hillsAlpha = 1 - seg(t, 4.6, 7.0) * 0.85;
  if (hillsAlpha > 0.02 && pReveal < 0.95) {
    ctx.save();
    ctx.globalAlpha = hillsAlpha * (1 - pReveal * 0.85);
    const shiftX = -t * 140;

    ctx.fillStyle = "#dfd2c9";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 24) {
      const y = 505 + Math.sin((x - shiftX * 0.35) * 0.0044) * 68 + Math.cos(x * 0.009) * 26;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Subtle embossed beeswax honeycomb cells on hills
    ctx.strokeStyle = "rgba(122, 74, 0, 0.14)";
    ctx.lineWidth = 2;
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 15; col++) {
        const hx = ((col * 124 + (row % 2) * 62 + shiftX * 0.45) % (W + 180)) - 60;
        const hy = 570 + row * 68;
        drawHexagon(ctx, hx, hy, 30);
        ctx.stroke();
      }
    }

    ctx.fillStyle = "#f3e8df";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 20) {
      const y = 625 + Math.sin((x - shiftX * 0.65) * 0.0054 + 1.1) * 74;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Distant wooden Langstroth hive silhouettes on the cream ridge
    const hBaseX = 1120 + shiftX * 0.22;
    for (let k = 0; k < 2; k++) {
      const bx = hBaseX + k * 140;
      const by = 485 + k * 16;
      ctx.fillStyle = "#c9b59d";
      ctx.fillRect(bx, by, 92, 68);
      ctx.fillStyle = "#b09373";
      ctx.fillRect(bx - 6, by - 14, 104, 16);
      ctx.fillStyle = "#100d0c";
      ctx.fillRect(bx + 20, by + 56, 52, 7);
    }

    ctx.restore();
  }

  // 2. Deep Cobalt Floral Wave & Precision Hive Frames (Act 2: "Colmena.")
  if (pCobalt > 0.01) {
    ctx.save();
    ctx.globalAlpha = pCobalt;
    const waveShift = (t - 2.5) * 180;

    const grad = ctx.createLinearGradient(0, 300, 0, H);
    grad.addColorStop(0, "#1238c4");
    grad.addColorStop(0.55, "#0a2a9c");
    grad.addColorStop(1, "#061963");
    ctx.fillStyle = grad;

    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 18) {
      const y =
        435 +
        Math.sin((x + waveShift) * 0.0052) * 90 +
        Math.cos((x - waveShift * 0.6) * 0.011) * 32;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Suspended Langstroth wooden frame outlines riding the cobalt floral bloom
    ctx.strokeStyle = "rgba(236, 224, 216, 0.34)";
    ctx.lineWidth = 4;
    for (let i = 0; i < 6; i++) {
      const fx = 160 + i * 240 - ((waveShift * 0.35) % 240);
      const fy = 490 + Math.sin(i * 1.1 + t * 1.4) * 36;
      ctx.strokeRect(fx, fy, 175, 118);
      ctx.beginPath();
      ctx.moveTo(fx - 14, fy);
      ctx.lineTo(fx + 189, fy);
      ctx.stroke();
      for (let w = 1; w <= 3; w++) {
        ctx.beginPath();
        ctx.moveTo(fx + 8, fy + w * 28);
        ctx.lineTo(fx + 167, fy + w * 28);
        ctx.strokeStyle = "rgba(236, 224, 216, 0.16)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(236, 224, 216, 0.34)";
      ctx.lineWidth = 4;
    }

    ctx.restore();
  }

  // 3. Butter-Ochre Capped Honeycomb Dunes & Centrifugal Harvest (Act 3: "Cosecha.")
  if (pOchre > 0.01) {
    ctx.save();
    ctx.globalAlpha = pOchre;
    const duneShift = (t - 6.0) * 160;

    const grad = ctx.createLinearGradient(0, 320, 0, H);
    grad.addColorStop(0, "#e6b44c");
    grad.addColorStop(0.55, "#b87918");
    grad.addColorStop(1, "#7a4a00");
    ctx.fillStyle = grad;

    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 20) {
      const y =
        450 +
        Math.sin((x - duneShift) * 0.0046) * 84 +
        Math.cos((x + duneShift * 0.4) * 0.0085) * 30;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Rich golden honeycomb matrix
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 14; c++) {
        const hx = ((c * 126 + (r % 2) * 63 - duneShift * 0.55) % (W + 180)) - 60;
        const hy = 510 + r * 66;
        drawHexagon(ctx, hx, hy, 31);
        ctx.fillStyle = (r + c) % 3 === 0 ? "rgba(255, 224, 130, 0.35)" : "rgba(122, 74, 0, 0.22)";
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 240, 198, 0.48)";
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }
    }

    // Stainless centrifugal extractor rings shimmering at right
    const cx = 1160;
    const cy = 580;
    for (let k = 1; k <= 4; k++) {
      ctx.beginPath();
      ctx.arc(cx, cy, 45 * k, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 248, 232, ${0.42 - k * 0.07})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    ctx.restore();
  }

  // 4. Stacked Pull-Back & Close-up Label Texture (Act 4: "Espera.")
  if (pPullback > 0.01 && pReveal < 0.92) {
    ctx.save();
    ctx.globalAlpha = pPullback * (1 - pReveal * 0.9);
    const scale = 1 - pPullback * 0.46;
    ctx.translate(W / 2, H / 2);
    ctx.scale(scale, scale);
    ctx.translate(-W / 2, -H / 2);

    ctx.fillStyle = "#1a1412";
    ctx.fillRect(220, 120, 1160, 660);

    // Three woven bands (cream wax, cobalt floral, ochre honey)
    ctx.fillStyle = "#ece0d8";
    ctx.fillRect(260, 160, 1080, 180);
    ctx.fillStyle = "#0a2a9c";
    ctx.fillRect(260, 355, 1080, 185);
    ctx.fillStyle = "#b87918";
    ctx.fillRect(260, 555, 1080, 185);

    // Macro hexagon grid overlay
    ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
    ctx.lineWidth = 2;
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 13; c++) {
        drawHexagon(ctx, 300 + c * 84 + (r % 2) * 42, 195 + r * 66, 26);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // 5. Full Sunlit Modern Apiary Reveal (Act 5: "Tu apiario.")
  if (pReveal > 0.01) {
    ctx.save();
    ctx.globalAlpha = pReveal;

    // Warm studio ground horizon
    ctx.fillStyle = "#d9c8bc";
    ctx.fillRect(0, 640, W, 260);
    ctx.fillStyle = "#c8b3a4";
    ctx.fillRect(0, 636, W, 8);

    // Left: Stacked Wax-Dipped Langstroth Beehive
    const hx = 240;
    const hy = 355;
    // Stand
    ctx.fillStyle = "#2b211c";
    ctx.fillRect(hx + 16, hy + 275, 220, 18);
    ctx.fillRect(hx + 32, hy + 293, 18, 42);
    ctx.fillRect(hx + 202, hy + 293, 18, 42);
    // Deep brood box
    ctx.fillStyle = "#c98b32";
    ctx.fillRect(hx, hy + 150, 252, 125);
    ctx.strokeStyle = "#7a4a00";
    ctx.lineWidth = 4;
    ctx.strokeRect(hx, hy + 150, 252, 125);
    // Medium honey super
    ctx.fillStyle = "#d89c42";
    ctx.fillRect(hx, hy + 52, 252, 98);
    ctx.strokeRect(hx, hy + 52, 252, 98);
    // Finger-joint grip cutouts
    ctx.fillStyle = "#7a4a00";
    ctx.fillRect(hx + 86, hy + 88, 80, 12);
    ctx.fillRect(hx + 86, hy + 198, 80, 12);
    // Galvanized telescoping metal roof
    ctx.fillStyle = "#d7d9dc";
    ctx.fillRect(hx - 14, hy + 20, 280, 34);
    ctx.strokeStyle = "#6c7278";
    ctx.lineWidth = 3;
    ctx.strokeRect(hx - 14, hy + 20, 280, 34);
    // Entrance slit
    ctx.fillStyle = "#100d0c";
    ctx.fillRect(hx + 45, hy + 260, 162, 15);

    // Center: Artisan Hexagonal Glass Honey Jar carrying the landscape label
    const jx = 800;
    const jy = 490;
    ctx.save();
    // Glass jar body
    ctx.fillStyle = "#c97c10";
    ctx.beginPath();
    ctx.roundRect(jx - 118, jy - 125, 236, 275, 36);
    ctx.fill();
    // Amber inner glow
    const honeyGrad = ctx.createRadialGradient(jx - 25, jy - 30, 18, jx, jy + 15, 165);
    honeyGrad.addColorStop(0, "#ffd875");
    honeyGrad.addColorStop(0.55, "#d88918");
    honeyGrad.addColorStop(1, "#7a4a00");
    ctx.fillStyle = honeyGrad;
    ctx.beginPath();
    ctx.roundRect(jx - 104, jy - 110, 208, 246, 28);
    ctx.fill();
    // Twist-off dark matte lid
    ctx.fillStyle = "#100d0c";
    ctx.beginPath();
    ctx.roundRect(jx - 98, jy - 165, 196, 48, 12);
    ctx.fill();
    ctx.fillStyle = "#2b2522";
    ctx.fillRect(jx - 88, jy - 155, 176, 10);
    // Woven 3-band artisanal label on the jar
    ctx.fillStyle = "#ece0d8";
    ctx.fillRect(jx - 92, jy - 52, 184, 38);
    ctx.fillStyle = "#0a2a9c";
    ctx.fillRect(jx - 92, jy - 14, 184, 36);
    ctx.fillStyle = "#b87918";
    ctx.fillRect(jx - 92, jy + 22, 184, 36);
    ctx.strokeStyle = "#100d0c";
    ctx.lineWidth = 3;
    ctx.strokeRect(jx - 92, jy - 52, 184, 110);
    // Red wax seal medallion
    ctx.fillStyle = "#c8101a";
    ctx.beginPath();
    ctx.arc(jx, jy + 4, 24, 0, Math.PI * 2);
    ctx.fill();
    drawHexagon(ctx, jx, jy + 4, 13);
    ctx.strokeStyle = "#ece0d8";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // Right: Stainless Steel 304 Electric Honey Extractor
    const ex = 1130;
    const ey = 325;
    // Steel tripod legs
    ctx.strokeStyle = "#100d0c";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(ex + 24, ey + 265);
    ctx.lineTo(ex + 4, ey + 365);
    ctx.moveTo(ex + 204, ey + 265);
    ctx.lineTo(ex + 224, ey + 365);
    ctx.stroke();
    // Brushed 304 steel drum
    const steelGrad = ctx.createLinearGradient(ex, ey, ex + 228, ey);
    steelGrad.addColorStop(0, "#aeb4ba");
    steelGrad.addColorStop(0.35, "#eef1f4");
    steelGrad.addColorStop(0.7, "#b6bcc2");
    steelGrad.addColorStop(1, "#7b8289");
    ctx.fillStyle = steelGrad;
    ctx.beginPath();
    ctx.roundRect(ex, ey + 45, 228, 240, 14);
    ctx.fill();
    ctx.strokeStyle = "#52585e";
    ctx.lineWidth = 3;
    ctx.stroke();
    // Top electric motor bar & gearbox
    ctx.fillStyle = "#100d0c";
    ctx.fillRect(ex - 10, ey + 30, 248, 20);
    ctx.fillStyle = "#c8101a";
    ctx.beginPath();
    ctx.roundRect(ex + 74, ey - 16, 80, 48, 10);
    ctx.fill();
    // Honey gate valve at bottom
    ctx.fillStyle = "#100d0c";
    ctx.fillRect(ex + 96, ey + 248, 36, 26);
    ctx.fillStyle = "#d88918";
    ctx.beginPath();
    ctx.arc(ex + 114, ey + 286, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // Continuous Crimson Pollination Thread & Rolling Wax Orb (0..13.5s)
  const threadAlpha = 1 - seg(t, 12.8, 14.2);
  if (threadAlpha > 0.02) {
    ctx.save();
    ctx.globalAlpha = threadAlpha;

    const progress = clamp(t / 13.0, 0, 1);
    const orbX = 240 + progress * 1120;
    const orbY = 580 - Math.sin(progress * Math.PI * 3.1) * 165 - progress * 95;

    ctx.strokeStyle = "#c8101a";
    ctx.lineWidth = 9;
    ctx.lineCap = "round";
    ctx.beginPath();
    const steps = 48;
    for (let i = 0; i <= steps; i++) {
      const u = (i / steps) * progress;
      const x = 120 + u * 1240;
      const y = 650 - Math.sin(u * Math.PI * 3.1) * 165 - u * 110;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Rolling red wax/honeycomb sphere
    ctx.save();
    ctx.translate(orbX, orbY);
    ctx.rotate(t * 2.2);
    const orbRadius = 44 - progress * 14;
    ctx.fillStyle = "#c8101a";
    ctx.beginPath();
    ctx.arc(0, 0, orbRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#7d070d";
    ctx.lineWidth = 3;
    drawHexagon(ctx, 0, 0, orbRadius * 0.56);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, orbRadius * 0.82, 0.2, 2.3);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, orbRadius * 0.82, 3.4, 5.4);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }
}

interface OverlaySpec {
  id: string;
  timings: [number, number, number, number];
}

const OVERLAYS: OverlaySpec[] = [
  { id: "s0", timings: [-1, -0.5, 0.3, 0.55] },
  { id: "s1", timings: [1.4, 1.65, 2.05, 2.25] },
  { id: "s2", timings: [2.85, 3.1, 3.55, 3.75] },
  { id: "s3", timings: [4.2, 4.32, 4.55, 4.68] },
  { id: "s4", timings: [5.15, 5.5, 9, 10] },
];

export default function RavelApiaryScrollFilm() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const railDiscRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const virtualCanvas = document.createElement("canvas");
    virtualCanvas.width = 1600;
    virtualCanvas.height = 900;
    const vctx = virtualCanvas.getContext("2d");
    if (!vctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let stageHeight = Math.max(1, window.innerHeight);
    let railHeight = 200;
    let canvasW = window.innerWidth;
    let canvasH = window.innerHeight;
    let isMobile = window.innerWidth <= 760 || window.innerHeight > window.innerWidth;

    let s = clamp(window.scrollY / stageHeight, 0, 7.5);
    let lastDrawnS = -999;
    let lastTime = performance.now();
    let rafId = 0;

    function layout() {
      if (!canvas) return;
      stageHeight = Math.max(1, window.innerHeight);
      isMobile = window.innerWidth <= 760 || (window.innerHeight > window.innerWidth && window.innerWidth <= 900);
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 2 : 1.5);
      canvasW = Math.round(window.innerWidth * dpr);
      canvasH = Math.round(window.innerHeight * dpr);
      canvas.width = canvasW;
      canvas.height = canvasH;
      if (railRef.current) {
        railHeight = Math.max(40, railRef.current.getBoundingClientRect().height - 22);
      }
      lastDrawnS = -999;
    }

    function updateOverlays(currS: number) {
      for (const spec of OVERLAYS) {
        const el = document.getElementById(spec.id);
        if (!el) continue;
        const [inFrom, inTo, outFrom, outTo] = spec.timings;
        const visible = currS >= inFrom && currS <= outTo;
        el.style.visibility = visible ? "visible" : "hidden";
        if (!visible) continue;

        const lines = el.querySelectorAll<HTMLElement>(".ln > span");
        lines.forEach((span, n) => {
          const gap = (inTo - inFrom) * 0.18 * n;
          const a = easeOutCubic(seg(currS, inFrom + gap, inTo + gap));
          const b = seg(currS, outFrom, outTo);
          const pct = (1 - a - b * b) * 112;
          span.style.transform = `translateY(${pct.toFixed(2)}%)`;
        });

        const fades = el.querySelectorAll<HTMLElement>("[data-fade]");
        fades.forEach((fadeEl) => {
          const a = easeOutCubic(seg(currS, inFrom, inTo));
          const b = seg(currS, outFrom, outTo);
          fadeEl.style.opacity = `${(a * (1 - b)).toFixed(3)}`;
        });
      }
    }

    function drawFrame(currS: number) {
      if (!ctx || !vctx) return;
      let t: number;
      if (reducedMotion) {
        if (currS < 0.9) t = 0;
        else if (currS < 2.5) t = 5.04;
        else if (currS < 4.0) t = 7.62;
        else if (currS < 5.0) t = 11.0;
        else t = 15.0;
      } else {
        t = evalFilmTime(clamp(currS, 0, 6));
      }

      renderApiarySceneToVirtual(vctx, t);
      const frameIdx = clamp(Math.round(t * 24), 0, 360);
      const sky = getSkyColor(frameIdx);

      ctx.clearRect(0, 0, canvasW, canvasH);

      if (isMobile) {
        const zoom = evalZoom(t);
        const pan = evalPan(t);
        const drawW = canvasW / zoom;
        const drawH = (drawW * 9) / 16;
        const drawX = clamp(canvasW / 2 - pan * drawW, canvasW - drawW, 0);
        const drawY = canvasH - drawH;

        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, canvasW, canvasH);
        ctx.drawImage(virtualCanvas, drawX, drawY, drawW, drawH);

        const grad = ctx.createLinearGradient(0, drawY, 0, drawY + drawH * 0.14);
        grad.addColorStop(0, sky);
        grad.addColorStop(1, `${sky}00`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, drawY - 2, canvasW, drawH * 0.14 + 4);
      } else {
        const targetRatio = 16 / 9;
        const viewRatio = canvasW / Math.max(1, canvasH);
        let drawW = canvasW;
        let drawH = canvasH;
        let drawX = 0;
        let drawY = 0;
        if (viewRatio > targetRatio) {
          drawH = canvasW / targetRatio;
          drawY = (canvasH - drawH) / 2;
        } else {
          drawW = canvasH * targetRatio;
          drawX = (canvasW - drawW) / 2;
        }
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, canvasW, canvasH);
        ctx.drawImage(virtualCanvas, drawX, drawY, drawW, drawH);
      }
    }

    function updateRail(currS: number) {
      if (railRef.current) {
        railRef.current.style.opacity = currS > 6.3 ? "0" : "1";
      }
      if (railDiscRef.current) {
        const p = clamp(currS / 6, 0, 1);
        railDiscRef.current.style.transform = `translateY(${(p * railHeight).toFixed(1)}px) rotate(${(p * 900).toFixed(1)}deg)`;
      }
    }

    function tick(now: number) {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const goal = clamp(window.scrollY / stageHeight, 0, 7.5);
      if (reducedMotion) {
        s = goal;
      } else {
        const diff = goal - s;
        if (Math.abs(diff) < 0.0003) s = goal;
        else s += diff * (1 - Math.exp(-dt / 0.1));
      }

      if (Math.abs(s - lastDrawnS) > 0.0002) {
        if (s <= 7.1 || lastDrawnS === -999) {
          drawFrame(s);
        }
        updateOverlays(s);
        updateRail(s);
        window.dispatchEvent(new CustomEvent("miapiario-film-scroll", { detail: { s } }));
        lastDrawnS = s;
      }

      rafId = requestAnimationFrame(tick);
    }

    layout();
    window.addEventListener("resize", layout, { passive: true });
    window.addEventListener("load", layout, { passive: true });
    document.fonts?.ready.then(layout).catch(() => {});
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", layout);
      window.removeEventListener("load", layout);
    };
  }, []);

  return (
    <>
      {/* Fixed Right-Edge Progress Rail with Rolling Honeycomb Seal */}
      <div ref={railRef} className="ravel-rail" aria-hidden="true">
        <div className="ravel-rail-line" />
        <div ref={railDiscRef} className="ravel-rail-disc">
          <svg viewBox="0 0 24 24" width="22" height="22">
            <circle cx="12" cy="12" r="11" fill="#c8101a" />
            <polygon
              points="12,5 18,8.5 18,15.5 12,19 6,15.5 6,8.5"
              fill="none"
              stroke="#7d070d"
              strokeWidth="1.5"
            />
            <path d="M5 10 Q12 6 19 10" fill="none" stroke="#7d070d" strokeWidth="1.1" />
            <path d="M5 14 Q12 18 19 14" fill="none" stroke="#7d070d" strokeWidth="1.1" />
          </svg>
        </div>
      </div>

      {/* Pinned 700svh Apiary Scroll Film */}
      <div id="top" ref={wrapRef} className="ravel-film-wrap">
        <div className="ravel-stage">
          <canvas
            id="film"
            ref={canvasRef}
            role="img"
            aria-label="Un trazo rojo polinizador recorre colinas de cera de abeja, flores azules y panales de miel dorada hasta revelar un apiario moderno y su cosecha"
          />

          {/* Act 1: s0 */}
          <div id="s0" className="ravel-say">
            <div
              className="ravel-say-s0 absolute"
              style={{ left: "var(--pad)", top: "14%" }}
            >
              <h1
                className="ravel-h"
                style={{ fontSize: "clamp(48px, 7.2vw, 132px)" }}
              >
                <span className="ln">
                  <span>Todo empieza</span>
                </span>
                <span className="ln">
                  <span>con una flor.</span>
                </span>
              </h1>
              <p className="sub max-w-[26ch] text-[#100d0c]">
                <span className="ln">
                  <span>Guía de apicultura, equipos reales y rentabilidad por colmena.</span>
                </span>
              </p>
            </div>
          </div>

          {/* Act 2: s1 */}
          <div id="s1" className="ravel-say">
            <div
              className="ravel-say-s1 absolute"
              style={{ left: "45%", top: "34%" }}
            >
              <h2 className="big" style={{ color: "var(--cobalt)" }}>
                <span className="ln">
                  <span>Colmena.</span>
                </span>
              </h2>
              <p className="sub text-[#100d0c]">
                <span className="ln">
                  <span>Arquitectura viva que multiplica cada floración.</span>
                </span>
              </p>
              <div data-fade="1">
                <a href="#colmenar-vivo" className="more">
                  Ver el colmenar
                </a>
              </div>
            </div>
          </div>

          {/* Act 3: s2 */}
          <div id="s2" className="ravel-say">
            <div
              className="ravel-say-s2 absolute"
              style={{ left: "var(--pad)", top: "13%" }}
            >
              <h2 className="big" style={{ color: "var(--ochre)" }}>
                <span className="ln">
                  <span>Cosecha.</span>
                </span>
              </h2>
              <p className="sub text-[#100d0c]">
                <span className="ln">
                  <span>Extracción limpia en acero inoxidable alimentario.</span>
                </span>
              </p>
            </div>
          </div>

          {/* Act 4: s3 */}
          <div id="s3" className="ravel-say">
            <div
              className="ravel-say-s3 absolute font-black tracking-[-0.055em] text-white"
              style={{
                left: "62%",
                top: "60%",
                fontSize: "clamp(34px, 4.6vw, 84px)",
                lineHeight: 0.9,
              }}
            >
              <span className="ln">
                <span>Espera.</span>
              </span>
            </div>
          </div>

          {/* Act 5: s4 (Final Reveal) */}
          <div id="s4" className="ravel-say">
            <h2
              className="ravel-say-s4-h2 ravel-h absolute flex items-baseline justify-between"
              style={{
                left: "var(--pad)",
                right: "calc(var(--pad) + 36px)",
                top: "11%",
                fontSize: "clamp(54px, 11vw, 200px)",
              }}
            >
              <span className="ln">
                <span>Tu</span>
              </span>
              <span className="ln">
                <span>apiario.</span>
              </span>
            </h2>

            <p
              className="ravel-say-s4-sub sub absolute max-w-[14em] text-[#100d0c]"
              style={{ left: "var(--pad)", bottom: "36px" }}
            >
              <span className="ln">
                <span>De la primera colmena a un negocio rentable de miel.</span>
              </span>
            </p>

            <div
              data-fade="1"
              className="ravel-say-s4-btn absolute"
              style={{ right: "calc(var(--pad) + 36px)", bottom: "32px" }}
            >
              <a href="#calculadora" className="btn">
                Calcular rentabilidad
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
