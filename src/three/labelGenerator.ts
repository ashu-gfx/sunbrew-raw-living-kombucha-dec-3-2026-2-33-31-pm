import * as THREE from 'three';
import { FlavorId, getProductById } from '../data/products';

function drawSunburstEmblem(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number, color: string) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;

  // Inner half-disc
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.44, Math.PI, 0, false);
  ctx.closePath();
  ctx.fill();

  // Baseline arc
  ctx.lineWidth = radius * 0.08;
  ctx.beginPath();
  ctx.moveTo(cx - radius * 0.95, cy + radius * 0.06);
  ctx.lineTo(cx + radius * 0.95, cy + radius * 0.06);
  ctx.stroke();

  // 11 radiating sun rays
  const numRays = 11;
  ctx.lineCap = 'round';
  ctx.lineWidth = radius * 0.075;
  for (let i = 0; i < numRays; i++) {
    const angle = Math.PI + (i / (numRays - 1)) * Math.PI;
    const r1 = radius * 0.58;
    const r2 = i % 2 === 0 ? radius * 0.96 : radius * 0.82;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * r1, cy + Math.sin(angle) * r1);
    ctx.lineTo(cx + Math.cos(angle) * r2, cy + Math.sin(angle) * r2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawLemonBotanical(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  ctx.save();
  ctx.translate(cx, cy);

  // Lush green leaves behind lemons
  const leaves = [
    { x: -135, y: -35, rot: -0.65, sx: 1.0, sy: 0.55 },
    { x: 135, y: -25, rot: 0.55, sx: 1.05, sy: 0.52 },
    { x: 35, y: -115, rot: -0.25, sx: 0.88, sy: 0.46 },
    { x: -95, y: 85, rot: 0.4, sx: 0.82, sy: 0.42 },
  ];
  for (const leaf of leaves) {
    ctx.save();
    ctx.translate(leaf.x, leaf.y);
    ctx.rotate(leaf.rot);
    const lg = ctx.createLinearGradient(-75, 0, 75, 0);
    lg.addColorStop(0, '#3D6B2A');
    lg.addColorStop(0.5, '#598A37');
    lg.addColorStop(1, '#315821');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.moveTo(-78, 0);
    ctx.quadraticCurveTo(0, -48 * leaf.sy, 78, 0);
    ctx.quadraticCurveTo(0, 48 * leaf.sy, -78, 0);
    ctx.fill();

    // Central vein
    ctx.strokeStyle = 'rgba(220, 240, 175, 0.45)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-66, 0);
    ctx.lineTo(66, 0);
    ctx.stroke();
    ctx.restore();
  }

  // Whole main lemon (left-back)
  ctx.save();
  ctx.translate(-35, -18);
  ctx.rotate(-0.22);
  const lemonGrad = ctx.createRadialGradient(-25, -35, 10, 0, 0, 115);
  lemonGrad.addColorStop(0, '#FFF59D');
  lemonGrad.addColorStop(0.55, '#F5CB2E');
  lemonGrad.addColorStop(1, '#C48D11');
  ctx.fillStyle = lemonGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 92, 68, 0, 0, Math.PI * 2);
  ctx.fill();
  // Lemon tips
  ctx.beginPath();
  ctx.arc(-90, 0, 15, 0, Math.PI * 2);
  ctx.arc(90, 0, 15, 0, Math.PI * 2);
  ctx.fill();
  // Citrus pores texture
  ctx.fillStyle = 'rgba(180, 120, 10, 0.16)';
  for (let i = 0; i < 45; i++) {
    const px = Math.sin(i * 17.3) * 70;
    const py = Math.cos(i * 29.1) * 46;
    ctx.beginPath();
    ctx.arc(px, py, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Sliced lemon half (right-front)
  ctx.save();
  ctx.translate(65, 42);
  ctx.rotate(0.28);
  ctx.fillStyle = '#E8B821';
  ctx.beginPath();
  ctx.arc(0, 0, 74, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFCE6';
  ctx.beginPath();
  ctx.arc(0, 0, 64, 0, Math.PI * 2);
  ctx.fill();
  // 8 juicy citrus segments
  for (let s = 0; s < 8; s++) {
    const a1 = (s / 8) * Math.PI * 2 + 0.08;
    const a2 = ((s + 1) / 8) * Math.PI * 2 - 0.08;
    ctx.fillStyle = '#F7D23B';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 56, a1, a2);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#FFFCE6';
  ctx.beginPath();
  ctx.arc(0, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Small lemon blossom
  ctx.save();
  ctx.translate(-95, 58);
  for (let p = 0; p < 5; p++) {
    ctx.save();
    ctx.rotate((p / 5) * Math.PI * 2);
    ctx.fillStyle = '#FFFDF5';
    ctx.beginPath();
    ctx.ellipse(0, -16, 8, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#EBB22D';
  ctx.beginPath();
  ctx.arc(0, 0, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

function drawHibiscusBotanical(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  ctx.save();
  ctx.translate(cx, cy);

  // Tropical dark green serrated leaves
  const leafAngles = [-2.4, -0.7, 0.85, 2.35];
  for (const ang of leafAngles) {
    ctx.save();
    ctx.rotate(ang);
    const lg = ctx.createLinearGradient(0, 0, 145, 0);
    lg.addColorStop(0, '#1B4B27');
    lg.addColorStop(0.6, '#2E6A39');
    lg.addColorStop(1, '#194121');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.moveTo(25, 0);
    ctx.quadraticCurveTo(95, -52, 165, 0);
    ctx.quadraticCurveTo(95, 52, 25, 0);
    ctx.fill();
    ctx.strokeStyle = 'rgba(185, 224, 175, 0.32)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(35, 0);
    ctx.lineTo(150, 0);
    ctx.stroke();
    ctx.restore();
  }

  // 5 overlapping velvety crimson petals
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.rotate((i / 5) * Math.PI * 2 - 0.3);
    const pg = ctx.createRadialGradient(0, -15, 10, 0, -68, 96);
    pg.addColorStop(0, '#4E0713');
    pg.addColorStop(0.28, '#9D1225');
    pg.addColorStop(0.7, '#D8273B');
    pg.addColorStop(1, '#EA5266');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-55, -22, -74, -108, -14, -124);
    ctx.bezierCurveTo(6, -128, 18, -128, 32, -118);
    ctx.bezierCurveTo(78, -94, 54, -22, 0, 0);
    ctx.fill();

    // Subtle botanical petal striations
    ctx.strokeStyle = 'rgba(72, 6, 16, 0.25)';
    ctx.lineWidth = 2;
    for (let v = -2; v <= 2; v++) {
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.quadraticCurveTo(v * 14, -64, v * 20, -104);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Hibiscus stamen column extending gracefully
  ctx.save();
  ctx.rotate(0.45);
  const sg = ctx.createLinearGradient(0, 0, 0, -95);
  sg.addColorStop(0, '#720918');
  sg.addColorStop(0.7, '#DF4A59');
  sg.addColorStop(1, '#F8D481');
  ctx.strokeStyle = sg;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(8, -48, 3, -92);
  ctx.stroke();

  // Golden pollen anthers
  ctx.fillStyle = '#FAD95B';
  for (let a = 0; a < 10; a++) {
    const y = -52 - a * 4.2;
    const x = (a % 2 === 0 ? -1 : 1) * (8 + (a % 3) * 2);
    ctx.beginPath();
    ctx.arc(x, y, 3.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.restore();
}

function drawOrangeBotanical(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  ctx.save();
  ctx.translate(cx, cy);

  // Citrus leaves
  const leaves = [
    { x: -120, y: -65, rot: -0.55 },
    { x: 120, y: -50, rot: 0.45 },
    { x: -95, y: 78, rot: 2.5 },
  ];
  for (const lf of leaves) {
    ctx.save();
    ctx.translate(lf.x, lf.y);
    ctx.rotate(lf.rot);
    ctx.fillStyle = '#3B6E2C';
    ctx.beginPath();
    ctx.moveTo(-68, 0);
    ctx.quadraticCurveTo(0, -34, 68, 0);
    ctx.quadraticCurveTo(0, 34, -68, 0);
    ctx.fill();
    ctx.restore();
  }

  // Whole orange (upper-left)
  ctx.save();
  ctx.translate(-36, -24);
  const og = ctx.createRadialGradient(-22, -26, 8, 0, 0, 88);
  og.addColorStop(0, '#FFAE42');
  og.addColorStop(0.55, '#EB6E18');
  og.addColorStop(1, '#A93C0B');
  ctx.fillStyle = og;
  ctx.beginPath();
  ctx.arc(0, 0, 80, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(130, 40, 5, 0.18)';
  for (let i = 0; i < 40; i++) {
    ctx.beginPath();
    ctx.arc(Math.sin(i * 19.1) * 62, Math.cos(i * 23.7) * 62, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Sliced orange half (front-right)
  ctx.save();
  ctx.translate(58, 38);
  ctx.fillStyle = '#E15D12';
  ctx.beginPath();
  ctx.arc(0, 0, 74, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFF5E1';
  ctx.beginPath();
  ctx.arc(0, 0, 64, 0, Math.PI * 2);
  ctx.fill();
  for (let s = 0; s < 9; s++) {
    const a1 = (s / 9) * Math.PI * 2 + 0.07;
    const a2 = ((s + 1) / 9) * Math.PI * 2 - 0.07;
    ctx.fillStyle = '#F27D1D';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 57, a1, a2);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#FFF5E1';
  ctx.beginPath();
  ctx.arc(0, 0, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // White neroli orange blossom
  ctx.save();
  ctx.translate(-75, 58);
  for (let p = 0; p < 5; p++) {
    ctx.save();
    ctx.rotate((p / 5) * Math.PI * 2);
    ctx.fillStyle = '#FFFDF8';
    ctx.beginPath();
    ctx.ellipse(0, -18, 9, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#F3B429';
  ctx.beginPath();
  ctx.arc(0, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

function drawGingerBotanical(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  ctx.save();
  ctx.translate(cx, cy);

  // Reed-like green ginger leaves in background
  for (const ang of [-0.5, 0.35, -0.15]) {
    ctx.save();
    ctx.rotate(ang);
    ctx.fillStyle = '#4B7233';
    ctx.beginPath();
    ctx.moveTo(-12, 30);
    ctx.quadraticCurveTo(-8, -145, 0, -155);
    ctx.quadraticCurveTo(10, -145, 14, 30);
    ctx.fill();
    ctx.restore();
  }

  // Branching golden ginger rhizome
  const knobs = [
    { x: -32, y: 12, rx: 64, ry: 44, rot: -0.2 },
    { x: 42, y: -4, rot: 0.35, rx: 52, ry: 36 },
    { x: -78, y: -22, rot: -0.6, rx: 38, ry: 26 },
    { x: 18, y: 52, rot: 0.15, rx: 46, ry: 30 },
  ];
  for (const k of knobs) {
    ctx.save();
    ctx.translate(k.x, k.y);
    ctx.rotate(k.rot);
    const gg = ctx.createRadialGradient(-10, -12, 4, 0, 0, k.rx);
    gg.addColorStop(0, '#F5D98E');
    gg.addColorStop(0.65, '#C89844');
    gg.addColorStop(1, '#8D6122');
    ctx.fillStyle = gg;
    ctx.beginPath();
    ctx.ellipse(0, 0, k.rx, k.ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle papery ginger ring lines
    ctx.strokeStyle = 'rgba(105, 68, 22, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, k.rx * 0.52, -0.9, 0.9);
    ctx.stroke();
    ctx.restore();
  }

  // Fresh sliced ginger coin in front
  ctx.save();
  ctx.translate(72, 62);
  ctx.rotate(-0.2);
  ctx.fillStyle = '#A8792D';
  ctx.beginPath();
  ctx.ellipse(0, 0, 38, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#F7DF8D';
  ctx.beginPath();
  ctx.ellipse(0, 0, 33, 25, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(180, 128, 42, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(0, 0, 21, 15, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

export function createBottleLabelTexture(flavorId: FlavorId): THREE.CanvasTexture {
  const product = getProductById(flavorId);
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, size, size);

  // Draw arched artisan paper label shape with subtle rounded bottom corners
  const padX = 76;
  const topY = 58;
  const bottomY = size - 54;
  const archDrop = 128;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(padX, bottomY - 32);
  ctx.lineTo(padX, topY + archDrop);
  ctx.quadraticCurveTo(size / 2, topY - 46, size - padX, topY + archDrop);
  ctx.lineTo(size - padX, bottomY - 32);
  ctx.quadraticCurveTo(size - padX, bottomY, size - padX - 32, bottomY);
  ctx.lineTo(padX + 32, bottomY);
  ctx.quadraticCurveTo(padX, bottomY, padX, bottomY - 32);
  ctx.closePath();

  // Warm paper gradient fill
  const bgGrad = ctx.createLinearGradient(0, topY, 0, bottomY);
  bgGrad.addColorStop(0, product.labelBg);
  bgGrad.addColorStop(1, product.labelBg);
  ctx.fillStyle = bgGrad;
  ctx.fill();
  ctx.clip();

  // Subtle organic paper texture noise
  ctx.fillStyle = 'rgba(255, 252, 240, 0.14)';
  for (let i = 0; i < 650; i++) {
    const x = ((i * 7919) % size);
    const y = ((i * 6271) % size);
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.fillStyle = 'rgba(60, 42, 24, 0.035)';
  for (let i = 0; i < 450; i++) {
    const x = ((i * 5381) % size);
    const y = ((i * 4219) % size);
    ctx.fillRect(x, y, 2, 2);
  }

  // Delicate inner hairline border
  ctx.strokeStyle = 'rgba(30, 25, 22, 0.12)';
  ctx.lineWidth = 3;
  ctx.strokeRect(padX + 18, topY + archDrop + 12, size - (padX + 18) * 2, bottomY - topY - archDrop - 30);

  // Sunburst logo inside top arch
  drawSunburstEmblem(ctx, size / 2, 178, 52, '#C84A1E');

  // "SUNBREW" small editorial title
  ctx.fillStyle = '#C84A1E';
  ctx.font = '600 38px "Bodoni Moda", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('S U N B R E W', size / 2, 248);

  // Main Flavor Title
  ctx.fillStyle = product.labelTextColor;
  const fontSize = product.shortName.length >= 8 ? 104 : 118;
  ctx.font = `600 ${fontSize}px "Bodoni Moda", Georgia, serif`;
  ctx.fillText(product.shortName, size / 2, 355);

  // Botanical illustration center-piece
  if (flavorId === 'lemon') {
    drawLemonBotanical(ctx, size / 2, 608);
  } else if (flavorId === 'hibiscus') {
    drawHibiscusBotanical(ctx, size / 2, 610);
  } else if (flavorId === 'orange') {
    drawOrangeBotanical(ctx, size / 2, 608);
  } else {
    drawGingerBotanical(ctx, size / 2, 615);
  }

  // Bottom artisanal caption
  ctx.fillStyle = product.labelTextColor;
  ctx.font = 'italic 400 34px "Bodoni Moda", Georgia, serif';
  ctx.fillText('Raw Living', size / 2, 858);
  ctx.font = '400 34px "Bodoni Moda", Georgia, serif';
  ctx.fillText('Kombucha', size / 2, 898);

  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}
