import type {
  LibraryCardItem,
  LineupSlot,
  LineupState,
  PitchThemeId,
} from '../schemas/lineupSchema';
import { ensureCardFontsLoaded } from './cardRenderer';
import { loadImage } from './imageCache';

// Exact 3:8 ratio matching Indonesian standard 60 cm × 160 cm X-Banner (10 units = 1 cm)
export const BANNER_BASE_WIDTH = 600;
export const BANNER_BASE_HEIGHT = 1600;

export const PITCH_INTERACTION_BOUNDS = {
  left: 34,
  right: 566,
  top: 342,
  bottom: 1424,
} as const;

const CARD_BASE_W = 114;
const CARD_BASE_H = 180;
const MANAGER_SCALE_FACTOR = 0.84;

const CARD_FONT_FAMILY = `'DINProCondensed', 'Barlow Condensed', sans-serif`;
const UI_FONT_FAMILY = `'Inter', sans-serif`;

export interface LineupRenderOptions {
  targetWidth: number;
  targetHeight: number;
  selectedSlotId: string | null;
  hoveredSlotId?: string | null;
  showPrintGuides: boolean;
  isExport: boolean;
}

export interface LineupRenderMetrics {
  fittedHeadlinePx: number;
  isHeadlineAutoScaled: boolean;
  filledSlotsCount: number;
  totalVisibleSlots: number;
}

export interface SlotScreenRect {
  slotId: string;
  cx: number;
  cy: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

interface PitchPalette {
  skyTop: string;
  skyMid: string;
  skyHorizon: string;
  turfDark: string;
  turfLight: string;
  turfSideShadow: string;
  lineColor: string;
  accentColor: string;
  headlineColor: string;
  subheadlineColor: string;
  eyebrowColor: string;
  pillBg: string;
  pillBorder: string;
  pillText: string;
}

const PITCH_PALETTES: Record<PitchThemeId, PitchPalette> = {
  'fc-stadium-dark': {
    skyTop: '#050a11',
    skyMid: '#0a1421',
    skyHorizon: '#0a1f16',
    turfDark: '#0b4722',
    turfLight: '#115d2d',
    turfSideShadow: 'rgba(3, 12, 8, 0.56)',
    lineColor: 'rgba(248, 250, 252, 0.42)',
    accentColor: '#eab308',
    headlineColor: '#f8fafc',
    subheadlineColor: '#eab308',
    eyebrowColor: '#94a3b8',
    pillBg: '#0c1522',
    pillBorder: 'rgba(234, 179, 8, 0.5)',
    pillText: '#f8fafc',
  },
  'fc-classic-turf': {
    skyTop: '#0b1929',
    skyMid: '#122c44',
    skyHorizon: '#144926',
    turfDark: '#166e34',
    turfLight: '#1e8541',
    turfSideShadow: 'rgba(6, 28, 14, 0.34)',
    lineColor: 'rgba(255, 255, 255, 0.62)',
    accentColor: '#facc15',
    headlineColor: '#ffffff',
    subheadlineColor: '#fde047',
    eyebrowColor: '#cbd5e1',
    pillBg: '#102132',
    pillBorder: 'rgba(255, 255, 255, 0.35)',
    pillText: '#ffffff',
  },
  'fc-companion-dark': {
    skyTop: '#04120c',
    skyMid: '#071f15',
    skyHorizon: '#092a1c',
    turfDark: '#0a3322',
    turfLight: '#0e3f2a',
    turfSideShadow: 'rgba(2, 12, 8, 0.52)',
    lineColor: 'rgba(148, 226, 184, 0.28)',
    accentColor: '#eab308',
    headlineColor: '#f8fafc',
    subheadlineColor: '#e2e8f0',
    eyebrowColor: '#86efac',
    pillBg: '#071a15',
    pillBorder: 'rgba(134, 239, 172, 0.35)',
    pillText: '#f8fafc',
  },
};

function projectPitchPoint(u: number, v: number): { x: number; y: number } {
  // Subtle perspective ease so stripes compress slightly toward the distant top touchline
  const easedV = Math.pow(v, 1.07);
  const topY = 326;
  const bottomY = 1446;
  const y = topY + (bottomY - topY) * easedV;

  const topLeft = 76;
  const topRight = 524;
  const bottomLeft = 22;
  const bottomRight = 578;

  const leftEdge = topLeft + (bottomLeft - topLeft) * easedV;
  const rightEdge = topRight + (bottomRight - topRight) * easedV;
  const x = leftEdge + (rightEdge - leftEdge) * u;

  return { x, y };
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawShieldOutlinePath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  const cx = x + w / 2;
  ctx.beginPath();
  ctx.moveTo(cx, y + h * 0.02);
  ctx.quadraticCurveTo(x + w * 0.78, y + h * 0.03, x + w * 0.94, y + h * 0.13);
  ctx.lineTo(x + w * 0.94, y + h * 0.78);
  ctx.quadraticCurveTo(x + w * 0.92, y + h * 0.89, cx, y + h * 0.99);
  ctx.quadraticCurveTo(x + w * 0.08, y + h * 0.89, x + w * 0.06, y + h * 0.78);
  ctx.lineTo(x + w * 0.06, y + h * 0.13);
  ctx.quadraticCurveTo(x + w * 0.22, y + h * 0.03, cx, y + h * 0.02);
  ctx.closePath();
}

function computeFittedTextPx(
  ctx: CanvasRenderingContext2D,
  text: string,
  weight: string,
  family: string,
  maxPx: number,
  minPx: number,
  maxWidth: number,
): number {
  let size = maxPx;
  while (size > minPx) {
    ctx.font = `${weight} ${size}px ${family}`;
    if (ctx.measureText(text).width <= maxWidth) {
      return size;
    }
    size -= 1;
  }
  return minPx;
}

function drawContainedImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number,
): void {
  if (img.naturalWidth === 0 || img.naturalHeight === 0) {
    return;
  }
  const aspect = img.naturalWidth / img.naturalHeight;
  let drawW = boxW;
  let drawH = boxW / aspect;
  if (drawH > boxH) {
    drawH = boxH;
    drawW = boxH * aspect;
  }
  const dx = boxX + (boxW - drawW) / 2;
  const dy = boxY + (boxH - drawH) / 2;
  ctx.drawImage(img, dx, dy, drawW, drawH);
}

export function getVisibleSlots(state: LineupState): LineupSlot[] {
  return state.slots.filter((slot) => state.showManager || slot.role !== 'manager');
}

export function computeSlotRects(state: LineupState): SlotScreenRect[] {
  const visible = getVisibleSlots(state);
  const areaW = PITCH_INTERACTION_BOUNDS.right - PITCH_INTERACTION_BOUNDS.left;
  const areaH = PITCH_INTERACTION_BOUNDS.bottom - PITCH_INTERACTION_BOUNDS.top;

  return visible.map((slot) => {
    const cx = PITCH_INTERACTION_BOUNDS.left + slot.x * areaW;
    const cy = PITCH_INTERACTION_BOUNDS.top + slot.y * areaH;
    const roleFactor = slot.role === 'manager' ? MANAGER_SCALE_FACTOR : 1;
    const width = CARD_BASE_W * state.cardScale * roleFactor;
    const height = CARD_BASE_H * state.cardScale * roleFactor;
    return {
      slotId: slot.id,
      cx,
      cy,
      x: cx - width / 2,
      y: cy - height / 2,
      width,
      height,
    };
  });
}

export function findSlotAtBasePoint(
  state: LineupState,
  baseX: number,
  baseY: number,
): LineupSlot | null {
  const rects = computeSlotRects(state);
  // Iterate top-most rendered slots first
  for (let i = rects.length - 1; i >= 0; i -= 1) {
    const r = rects[i];
    if (!r) {
      continue;
    }
    const pillPadBottom = 28;
    if (
      baseX >= r.x &&
      baseX <= r.x + r.width &&
      baseY >= r.y &&
      baseY <= r.y + r.height + pillPadBottom
    ) {
      const slot = state.slots.find((s) => s.id === r.slotId);
      return slot ?? null;
    }
  }
  return null;
}

function drawStadiumBackdropAndPitch(
  ctx: CanvasRenderingContext2D,
  palette: PitchPalette,
  floodlightIntensity: number,
): void {
  // Full vertical stadium atmosphere gradient
  const bgGrad = ctx.createLinearGradient(0, 0, 0, BANNER_BASE_HEIGHT);
  bgGrad.addColorStop(0, palette.skyTop);
  bgGrad.addColorStop(0.18, palette.skyMid);
  bgGrad.addColorStop(0.24, palette.skyHorizon);
  bgGrad.addColorStop(0.88, palette.skyHorizon);
  bgGrad.addColorStop(1, palette.skyTop);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, BANNER_BASE_WIDTH, BANNER_BASE_HEIGHT);

  // Subtle architectural stadium stand tiers behind the pitch horizon
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 6; i += 1) {
    const y = 248 + i * 13;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(BANNER_BASE_WIDTH, y);
    ctx.stroke();
  }
  ctx.restore();

  // Dual volumetric stadium floodlight cones from top corners
  if (floodlightIntensity > 0.01) {
    ctx.save();
    const alpha = 0.24 * floodlightIntensity;

    const leftBeam = ctx.createRadialGradient(75, 40, 12, 220, 380, 560);
    leftBeam.addColorStop(0, `rgba(226, 240, 255, ${alpha})`);
    leftBeam.addColorStop(0.42, `rgba(186, 230, 253, ${alpha * 0.42})`);
    leftBeam.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = leftBeam;
    ctx.fillRect(0, 0, BANNER_BASE_WIDTH, 960);

    const rightBeam = ctx.createRadialGradient(525, 40, 12, 380, 380, 560);
    rightBeam.addColorStop(0, `rgba(226, 240, 255, ${alpha})`);
    rightBeam.addColorStop(0.42, `rgba(186, 230, 253, ${alpha * 0.42})`);
    rightBeam.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = rightBeam;
    ctx.fillRect(0, 0, BANNER_BASE_WIDTH, 960);
    ctx.restore();
  }

  // Outer pitch apron (slightly wider than touchlines)
  const apronTL = projectPitchPoint(-0.04, -0.015);
  const apronTR = projectPitchPoint(1.04, -0.015);
  const apronBR = projectPitchPoint(1.04, 1.018);
  const apronBL = projectPitchPoint(-0.04, 1.018);

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(apronTL.x, apronTL.y);
  ctx.lineTo(apronTR.x, apronTR.y);
  ctx.lineTo(apronBR.x, apronBR.y);
  ctx.lineTo(apronBL.x, apronBL.y);
  ctx.closePath();
  ctx.fillStyle = palette.turfDark;
  ctx.fill();
  ctx.clip();

  // Alternating mowed grass bands in perspective
  const stripeCount = 12;
  for (let i = 0; i < stripeCount; i += 1) {
    const v0 = i / stripeCount;
    const v1 = (i + 1) / stripeCount;
    const tl = projectPitchPoint(-0.06, v0);
    const tr = projectPitchPoint(1.06, v0);
    const br = projectPitchPoint(1.06, v1);
    const bl = projectPitchPoint(-0.06, v1);

    ctx.beginPath();
    ctx.moveTo(tl.x, tl.y);
    ctx.lineTo(tr.x, tr.y);
    ctx.lineTo(br.x, br.y);
    ctx.lineTo(bl.x, bl.y);
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? palette.turfDark : palette.turfLight;
    ctx.fill();
  }

  // Center stadium pitch floodlight glow over the grass
  const pitchGlow = ctx.createRadialGradient(
    BANNER_BASE_WIDTH / 2,
    830,
    40,
    BANNER_BASE_WIDTH / 2,
    850,
    560,
  );
  pitchGlow.addColorStop(0, `rgba(180, 255, 200, ${0.11 * (0.4 + floodlightIntensity * 0.6)})`);
  pitchGlow.addColorStop(0.55, 'rgba(16, 85, 42, 0.04)');
  pitchGlow.addColorStop(1, palette.turfSideShadow);
  ctx.fillStyle = pitchGlow;
  ctx.fillRect(0, 300, BANNER_BASE_WIDTH, 1180);

  // Top horizon fade blending stadium sky smoothly into distant pitch edge
  const topFade = ctx.createLinearGradient(0, 315, 0, 405);
  topFade.addColorStop(0, palette.skyHorizon);
  topFade.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = topFade;
  ctx.fillRect(0, 315, BANNER_BASE_WIDTH, 92);

  // Subtle bottom fade into footer zone
  const bottomFade = ctx.createLinearGradient(0, 1410, 0, 1475);
  bottomFade.addColorStop(0, 'rgba(0, 0, 0, 0)');
  bottomFade.addColorStop(1, palette.skyTop);
  ctx.fillStyle = bottomFade;
  ctx.fillRect(0, 1410, BANNER_BASE_WIDTH, 70);

  // Crisp chalk-white perspective pitch lines
  const drawProjectedLine = (u1: number, v1: number, u2: number, v2: number) => {
    const p1 = projectPitchPoint(u1, v1);
    const p2 = projectPitchPoint(u2, v2);
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();
  };

  const drawProjectedRect = (u1: number, v1: number, u2: number, v2: number) => {
    const tl = projectPitchPoint(u1, v1);
    const tr = projectPitchPoint(u2, v1);
    const br = projectPitchPoint(u2, v2);
    const bl = projectPitchPoint(u1, v2);
    ctx.beginPath();
    ctx.moveTo(tl.x, tl.y);
    ctx.lineTo(tr.x, tr.y);
    ctx.lineTo(br.x, br.y);
    ctx.lineTo(bl.x, bl.y);
    ctx.closePath();
    ctx.stroke();
  };

  const drawProjectedArc = (
    cu: number,
    cv: number,
    ru: number,
    rv: number,
    startAngle: number,
    endAngle: number,
    segments: number = 40,
  ) => {
    ctx.beginPath();
    for (let i = 0; i <= segments; i += 1) {
      const a = startAngle + ((endAngle - startAngle) * i) / segments;
      const p = projectPitchPoint(cu + Math.cos(a) * ru, cv + Math.sin(a) * rv);
      if (i === 0) {
        ctx.moveTo(p.x, p.y);
      } else {
        ctx.lineTo(p.x, p.y);
      }
    }
    ctx.stroke();
  };

  ctx.strokeStyle = palette.lineColor;
  ctx.lineWidth = 2.4;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Outer pitch boundary
  drawProjectedRect(0, 0, 1, 1);

  // Halfway line + center circle + center spot
  drawProjectedLine(0, 0.5, 1, 0.5);
  drawProjectedArc(0.5, 0.5, 0.165, 0.082, 0, Math.PI * 2, 56);
  const centerSpot = projectPitchPoint(0.5, 0.5);
  ctx.fillStyle = palette.lineColor;
  ctx.beginPath();
  ctx.arc(centerSpot.x, centerSpot.y, 4, 0, Math.PI * 2);
  ctx.fill();

  // Top penalty box + 6-yard box + penalty arc + penalty spot
  drawProjectedRect(0.21, 0, 0.79, 0.155);
  drawProjectedRect(0.36, 0, 0.64, 0.055);
  drawProjectedArc(0.5, 0.112, 0.145, 0.072, 0.21 * Math.PI, 0.79 * Math.PI, 28);
  const topSpot = projectPitchPoint(0.5, 0.112);
  ctx.beginPath();
  ctx.arc(topSpot.x, topSpot.y, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // Bottom penalty box + 6-yard box + penalty arc + penalty spot
  drawProjectedRect(0.21, 0.845, 0.79, 1.0);
  drawProjectedRect(0.36, 0.945, 0.64, 1.0);
  drawProjectedArc(0.5, 0.888, 0.145, 0.072, 1.21 * Math.PI, 1.79 * Math.PI, 28);
  const botSpot = projectPitchPoint(0.5, 0.888);
  ctx.beginPath();
  ctx.arc(botSpot.x, botSpot.y, 3.5, 0, Math.PI * 2);
  ctx.fill();

  // Subtle corner arcs
  drawProjectedArc(0, 0, 0.032, 0.017, 0, Math.PI * 0.5, 12);
  drawProjectedArc(1, 0, 0.032, 0.017, Math.PI * 0.5, Math.PI, 12);
  drawProjectedArc(1, 1, 0.032, 0.017, Math.PI, Math.PI * 1.5, 12);
  drawProjectedArc(0, 1, 0.032, 0.017, Math.PI * 1.5, Math.PI * 2, 12);

  // Subtle EA FC bottom goal net mesh behind goalkeeper
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.lineWidth = 1.2;
  const gTL = projectPitchPoint(0.415, 0.996);
  const gTR = projectPitchPoint(0.585, 0.996);
  const gBR = projectPitchPoint(0.585, 1.022);
  const gBL = projectPitchPoint(0.415, 1.022);
  ctx.beginPath();
  ctx.moveTo(gTL.x, gTL.y);
  ctx.lineTo(gTR.x, gTR.y);
  ctx.lineTo(gBR.x, gBR.y);
  ctx.lineTo(gBL.x, gBL.y);
  ctx.closePath();
  ctx.stroke();
  for (let i = 1; i < 8; i += 1) {
    const u = 0.415 + (0.17 * i) / 8;
    const pTop = projectPitchPoint(u, 0.996);
    const pBot = projectPitchPoint(u, 1.022);
    ctx.beginPath();
    ctx.moveTo(pTop.x, pTop.y);
    ctx.lineTo(pBot.x, pBot.y);
    ctx.stroke();
  }
  ctx.restore();

  ctx.restore();

  // Subtle perimeter glow along pitch top edge separating Hero Header from Pitch
  const dividerGrad = ctx.createLinearGradient(56, 0, 544, 0);
  dividerGrad.addColorStop(0, 'rgba(234, 179, 8, 0)');
  dividerGrad.addColorStop(0.5, 'rgba(234, 179, 8, 0.45)');
  dividerGrad.addColorStop(1, 'rgba(234, 179, 8, 0)');
  ctx.fillStyle = dividerGrad;
  ctx.fillRect(56, 314, 488, 2);
}

function drawGraduationHeaderAndFooter(
  ctx: CanvasRenderingContext2D,
  state: LineupState,
  palette: PitchPalette,
  campusLogoImg: HTMLImageElement | null,
): { fittedHeadlinePx: number; isHeadlineAutoScaled: boolean } {
  const { copy, formation } = state;
  const hasLogo = campusLogoImg !== null;

  // Optional Campus / Faculty crest centered above eyebrow
  if (campusLogoImg) {
    drawContainedImage(ctx, campusLogoImg, 272, 46, 56, 56);
  }

  const eyebrowY = hasLogo ? 122 : 76;
  const headlineY = hasLogo ? 174 : 142;
  const subheadlineY = hasLogo ? 230 : 206;

  // Top Eyebrow Tag
  const eyebrowText = copy.eyebrow.trim().toUpperCase();
  if (eyebrowText.length > 0) {
    const eyebrowPx = computeFittedTextPx(
      ctx,
      eyebrowText,
      '700',
      CARD_FONT_FAMILY,
      18,
      12,
      490,
    );
    ctx.save();
    ctx.fillStyle = palette.eyebrowColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${eyebrowPx}px ${CARD_FONT_FAMILY}`;
    ctx.fillText(eyebrowText, BANNER_BASE_WIDTH / 2, eyebrowY);
    ctx.restore();
  }

  // Main Headline (auto-shrinking condensed display typography)
  const maxHeadlinePx = hasLogo ? 62 : 74;
  const headlineText = (copy.headline.trim() || 'GRADUATION XI').toUpperCase();
  const fittedHeadlinePx = computeFittedTextPx(
    ctx,
    headlineText,
    '900',
    CARD_FONT_FAMILY,
    maxHeadlinePx,
    26,
    510,
  );
  ctx.save();
  ctx.fillStyle = palette.headlineColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `900 ${fittedHeadlinePx}px ${CARD_FONT_FAMILY}`;
  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 4;
  ctx.fillText(headlineText, BANNER_BASE_WIDTH / 2, headlineY);
  ctx.restore();

  // Graduate Name / Degree Subtitle
  const subText = copy.subheadline.trim().toUpperCase();
  if (subText.length > 0) {
    const subPx = computeFittedTextPx(
      ctx,
      subText,
      '700',
      CARD_FONT_FAMILY,
      26,
      13,
      500,
    );
    ctx.save();
    ctx.fillStyle = palette.subheadlineColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${subPx}px ${CARD_FONT_FAMILY}`;
    ctx.fillText(subText, BANNER_BASE_WIDTH / 2, subheadlineY);
    ctx.restore();
  }

  // Formation broadcast pill centered above the top pitch horizon
  if (copy.showFormationBadge) {
    const pillW = 92;
    const pillH = 28;
    const pillX = BANNER_BASE_WIDTH / 2 - pillW / 2;
    const pillY = 272;
    ctx.save();
    drawRoundedRectPath(ctx, pillX, pillY, pillW, pillH, 14);
    ctx.fillStyle = palette.pillBg;
    ctx.fill();
    ctx.strokeStyle = palette.pillBorder;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = palette.accentColor;
    ctx.font = `700 16px ${CARD_FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(formation, BANNER_BASE_WIDTH / 2, pillY + pillH / 2 + 0.5);
    ctx.restore();
  }

  // Bottom Graduation Footer Strip (well clear of 4 cm corner eyelets)
  const footerDivider = ctx.createLinearGradient(56, 0, 544, 0);
  footerDivider.addColorStop(0, 'rgba(234, 179, 8, 0)');
  footerDivider.addColorStop(0.5, 'rgba(234, 179, 8, 0.45)');
  footerDivider.addColorStop(1, 'rgba(234, 179, 8, 0)');
  ctx.fillStyle = footerDivider;
  ctx.fillRect(56, 1474, 488, 2);

  const footerY = 1516;
  const leftText = copy.footerLeft.trim().toUpperCase();
  const rightText = copy.footerRight.trim().toUpperCase();

  ctx.save();
  ctx.textBaseline = 'middle';
  if (leftText.length > 0 && rightText.length > 0) {
    const leftPx = computeFittedTextPx(ctx, leftText, '700', CARD_FONT_FAMILY, 20, 12, 240);
    const rightPx = computeFittedTextPx(ctx, rightText, '700', CARD_FONT_FAMILY, 20, 12, 220);

    ctx.fillStyle = palette.eyebrowColor;
    ctx.textAlign = 'left';
    ctx.font = `700 ${leftPx}px ${CARD_FONT_FAMILY}`;
    ctx.fillText(leftText, 58, footerY);

    ctx.fillStyle = palette.accentColor;
    ctx.textAlign = 'right';
    ctx.font = `700 ${rightPx}px ${CARD_FONT_FAMILY}`;
    ctx.fillText(rightText, BANNER_BASE_WIDTH - 58, footerY);
  } else if (leftText.length > 0 || rightText.length > 0) {
    const single = leftText || rightText;
    const singlePx = computeFittedTextPx(ctx, single, '700', CARD_FONT_FAMILY, 22, 13, 460);
    ctx.fillStyle = palette.eyebrowColor;
    ctx.textAlign = 'center';
    ctx.font = `700 ${singlePx}px ${CARD_FONT_FAMILY}`;
    ctx.fillText(single, BANNER_BASE_WIDTH / 2, footerY);
  }
  ctx.restore();

  return {
    fittedHeadlinePx,
    isHeadlineAutoScaled: fittedHeadlinePx < maxHeadlinePx,
  };
}

function drawPrintSafeGuides(ctx: CanvasRenderingContext2D): void {
  ctx.save();

  // 3 cm (30 base units) outer safe print boundary
  const safeInset = 30;
  ctx.strokeStyle = 'rgba(234, 179, 8, 0.72)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([8, 6]);
  ctx.strokeRect(
    safeInset,
    safeInset,
    BANNER_BASE_WIDTH - safeInset * 2,
    BANNER_BASE_HEIGHT - safeInset * 2,
  );
  ctx.setLineDash([]);

  // Centered label for 3 cm safe margin (clear of both top corner eyelets)
  const labelW = 186;
  const labelX = BANNER_BASE_WIDTH / 2 - labelW / 2;
  ctx.fillStyle = 'rgba(11, 15, 20, 0.88)';
  drawRoundedRectPath(ctx, labelX, safeInset - 10, labelW, 20, 4);
  ctx.fill();
  ctx.fillStyle = '#eab308';
  ctx.font = `600 10px ${UI_FONT_FAMILY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SAFE PRINT ZONE (3 CM MARGIN)', BANNER_BASE_WIDTH / 2, safeInset);

  // 4 Corner X-Banner Grommet / Eyelet punch zones (4 cm inset, 1.4 cm diameter)
  const eyeletInset = 40;
  const eyelets = [
    { x: eyeletInset, y: eyeletInset },
    { x: BANNER_BASE_WIDTH - eyeletInset, y: eyeletInset },
    { x: eyeletInset, y: BANNER_BASE_HEIGHT - eyeletInset },
    { x: BANNER_BASE_WIDTH - eyeletInset, y: BANNER_BASE_HEIGHT - eyeletInset },
  ];

  for (const hole of eyelets) {
    ctx.beginPath();
    ctx.arc(hole.x, hole.y, 11, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(239, 68, 68, 0.28)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.9)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(hole.x, hole.y, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(248, 113, 113, 0.85)';
    ctx.fill();
  }

  ctx.restore();
}

export async function renderLineupBanner(
  canvas: HTMLCanvasElement,
  state: LineupState,
  libraryCards: readonly LibraryCardItem[],
  options: LineupRenderOptions,
): Promise<LineupRenderMetrics> {
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('HTML5 2D Canvas context is unavailable.');
  }

  if (
    canvas.width !== options.targetWidth ||
    canvas.height !== options.targetHeight
  ) {
    canvas.width = options.targetWidth;
    canvas.height = options.targetHeight;
  }

  const cardById = new Map<string, LibraryCardItem>();
  for (const item of libraryCards) {
    cardById.set(item.id, item);
  }

  const visibleSlots = getVisibleSlots(state);
  const neededCardIds = new Set<string>();
  for (const slot of visibleSlots) {
    if (slot.cardId && cardById.has(slot.cardId)) {
      neededCardIds.add(slot.cardId);
    }
  }

  const loadedCardImages = new Map<string, HTMLImageElement>();
  const [, campusLogoImg] = await Promise.all([
    ensureCardFontsLoaded(),
    state.copy.campusLogoDataUrl
      ? loadImage(state.copy.campusLogoDataUrl).catch(() => null)
      : Promise.resolve(null),
    ...Array.from(neededCardIds).map(async (cardId) => {
      const card = cardById.get(cardId);
      if (!card) {
        return;
      }
      const img = await loadImage(card.dataUrl).catch(() => null);
      if (img) {
        loadedCardImages.set(cardId, img);
      }
    }),
  ]);

  const scaleX = options.targetWidth / BANNER_BASE_WIDTH;
  const scaleY = options.targetHeight / BANNER_BASE_HEIGHT;
  const palette = PITCH_PALETTES[state.pitchTheme];

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.scale(scaleX, scaleY);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // 1. Stadium sky, floodlights & EA FC perspective pitch
  drawStadiumBackdropAndPitch(ctx, palette, state.floodlightIntensity);

  // 2. Graduation Hero Header & Bottom Footer
  const { fittedHeadlinePx, isHeadlineAutoScaled } = drawGraduationHeaderAndFooter(
    ctx,
    state,
    palette,
    campusLogoImg,
  );

  // 3. Draw every visible player/manager slot sorted top-to-bottom for natural overlap depth
  const slotRects = computeSlotRects(state);
  const slotLookup = new Map<string, LineupSlot>();
  for (const slot of visibleSlots) {
    slotLookup.set(slot.id, slot);
  }

  const sortedRects = slotRects.toSorted((a, b) => a.cy - b.cy);
  let filledSlotsCount = 0;

  for (const rect of sortedRects) {
    const slot = slotLookup.get(rect.slotId);
    if (!slot) {
      continue;
    }

    const assignedImg = slot.cardId ? loadedCardImages.get(slot.cardId) ?? null : null;
    if (assignedImg) {
      filledSlotsCount += 1;
    }

    const isSelected = !options.isExport && options.selectedSlotId === slot.id;
    const isHovered = !options.isExport && options.hoveredSlotId === slot.id;

    // Grounded elliptical shadow beneath card
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(
      rect.cx,
      rect.y + rect.height - 2,
      rect.width * 0.36,
      9,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.fill();
    ctx.restore();

    if (assignedImg) {
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 6;
      drawContainedImage(ctx, assignedImg, rect.x, rect.y, rect.width, rect.height);
      ctx.restore();
    } else {
      // Translucent FIFA shield placeholder
      ctx.save();
      drawShieldOutlinePath(ctx, rect.x, rect.y, rect.width, rect.height);
      ctx.fillStyle = isSelected
        ? 'rgba(234, 179, 8, 0.14)'
        : 'rgba(11, 18, 28, 0.56)';
      ctx.fill();
      ctx.strokeStyle = isSelected
        ? '#eab308'
        : isHovered
          ? 'rgba(234, 179, 8, 0.65)'
          : 'rgba(248, 250, 252, 0.28)';
      ctx.lineWidth = isSelected ? 2.4 : 1.6;
      ctx.setLineDash(options.isExport ? [] : [6, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      if (!options.isExport) {
        const plusSize = 11;
        ctx.strokeStyle = isSelected ? '#eab308' : 'rgba(248, 250, 252, 0.55)';
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(rect.cx - plusSize, rect.cy - 4);
        ctx.lineTo(rect.cx + plusSize, rect.cy - 4);
        ctx.moveTo(rect.cx, rect.cy - 4 - plusSize);
        ctx.lineTo(rect.cx, rect.cy - 4 + plusSize);
        ctx.stroke();

        ctx.fillStyle = 'rgba(248, 250, 252, 0.58)';
        ctx.font = `600 10px ${UI_FONT_FAMILY}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(
          slot.role === 'manager' ? 'MANAGER' : 'SELECT CARD',
          rect.cx,
          rect.cy + 20,
        );
      }
      ctx.restore();
    }

    // Active selection ring around assigned card in preview mode
    if ((isSelected || isHovered) && assignedImg) {
      ctx.save();
      drawRoundedRectPath(
        ctx,
        rect.x - 4,
        rect.y - 4,
        rect.width + 8,
        rect.height + 8,
        12,
      );
      ctx.strokeStyle = isSelected ? '#eab308' : 'rgba(234, 179, 8, 0.55)';
      ctx.lineWidth = isSelected ? 2.6 : 1.6;
      ctx.stroke();
      ctx.restore();
    }

    // Authentic EA FC Position Pill directly under card
    const pillLabel = (slot.label.trim() || (slot.role === 'manager' ? 'MGR' : 'POS')).toUpperCase();
    const pillH = 22;
    const pillW = Math.max(46, Math.min(84, pillLabel.length * 10 + 22));
    const pillX = rect.cx - pillW / 2;
    const pillY = rect.y + rect.height + 2;

    ctx.save();
    drawRoundedRectPath(ctx, pillX, pillY, pillW, pillH, 11);
    ctx.fillStyle = isSelected ? '#eab308' : palette.pillBg;
    ctx.fill();
    ctx.strokeStyle = isSelected ? '#fef08a' : palette.pillBorder;
    ctx.lineWidth = 1.3;
    ctx.stroke();

    const pillFontPx = computeFittedTextPx(
      ctx,
      pillLabel,
      '700',
      CARD_FONT_FAMILY,
      14.5,
      10,
      pillW - 12,
    );
    ctx.fillStyle = isSelected ? '#0b0f14' : palette.pillText;
    ctx.font = `700 ${pillFontPx}px ${CARD_FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pillLabel, rect.cx, pillY + pillH / 2 + 0.5);
    ctx.restore();
  }

  // 4. Preview-only X-Banner Safe Print Margin & Corner Eyelet guides
  if (!options.isExport && options.showPrintGuides) {
    drawPrintSafeGuides(ctx);
  }

  ctx.restore();

  return {
    fittedHeadlinePx,
    isHeadlineAutoScaled,
    filledSlotsCount,
    totalVisibleSlots: visibleSlots.length,
  };
}
