import {
  CHEM_STYLE_GLYPHS,
  CHEM_TONE_HEX,
  CLUB_PRESETS,
  NATION_PRESETS,
  getTemplateById,
} from '../data/fut16Presets';
import type { BadgeSource, CardState } from '../schemas/cardSchema';
import { loadImage } from './imageCache';

export const CARD_BASE_WIDTH = 227;
export const CARD_BASE_HEIGHT = 358;
export const CARD_EXPORT_SCALE = 3;

const CARD_FONT_FAMILY = `'DINProCondensed', 'Barlow Condensed', sans-serif`;
const ICON_FONT_FAMILY = `'UltimateTeamIcons', sans-serif`;

export const NAME_MAX_FONT_PX = 24;
export const NAME_MIN_FONT_PX = 10;
export const NAME_MAX_WIDTH_PX = 178;

export const SKILL_MAX_FONT_PX = 21;
export const SKILL_MIN_FONT_PX = 10;
export const SKILL_MAX_TOTAL_WIDTH_PX = 156;

const RATING_MAX_FONT_PX = 38;
const RATING_MIN_FONT_PX = 22;
const RATING_MAX_WIDTH_PX = 48;

const POSITION_MAX_FONT_PX = 19;
const POSITION_MIN_FONT_PX = 9.5;
const POSITION_MAX_WIDTH_PX = 48;

const STAT_MAX_FONT_PX = 22.5;
const STAT_MIN_FONT_PX = 12;
const STAT_COL_MAX_WIDTH_PX = 86;

export const PORTRAIT_ANCHOR = {
  x: 84,
  y: 41,
  width: 136,
  height: 138,
} as const;

export interface RenderMetrics {
  fittedNameFontPx: number;
  isNameAutoScaled: boolean;
  fittedSkillFontPx: number;
  isSkillAutoScaled: boolean;
}

let fontsReadyPromise: Promise<void> | null = null;

export function ensureCardFontsLoaded(): Promise<void> {
  if (!fontsReadyPromise) {
    fontsReadyPromise = (async () => {
      if (!('fonts' in document)) {
        return;
      }
      await Promise.allSettled([
        document.fonts.load(`400 22px ${CARD_FONT_FAMILY}`),
        document.fonts.load(`500 22px ${CARD_FONT_FAMILY}`),
        document.fonts.load(`700 24px ${CARD_FONT_FAMILY}`),
        document.fonts.load(`900 36px ${CARD_FONT_FAMILY}`),
        document.fonts.load(`400 24px ${ICON_FONT_FAMILY}`),
      ]);
      await document.fonts.ready;
    })();
  }
  return fontsReadyPromise;
}

function resolveBadgePath(
  source: BadgeSource,
  presets: readonly { id: string; imagePath: string }[],
): string | null {
  if (source.kind === 'none') {
    return null;
  }
  if (source.kind === 'upload') {
    return source.dataUrl;
  }
  const match = presets.find((item) => item.id === source.id);
  return match ? match.imagePath : null;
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

function computeFittedFontSize(
  ctx: CanvasRenderingContext2D,
  text: string,
  weight: string,
  family: string,
  maxFontPx: number,
  minFontPx: number,
  maxWidthPx: number,
): number {
  let size = maxFontPx;
  while (size > minFontPx) {
    ctx.font = `${weight} ${size}px ${family}`;
    if (ctx.measureText(text).width <= maxWidthPx) {
      return size;
    }
    size -= 0.5;
  }
  return minFontPx;
}

function drawPortraitPlaceholder(ctx: CanvasRenderingContext2D, tintColor: string): void {
  ctx.save();
  ctx.globalAlpha = 0.14;
  ctx.fillStyle = tintColor;

  const cx = PORTRAIT_ANCHOR.x + PORTRAIT_ANCHOR.width * 0.5;
  const headY = PORTRAIT_ANCHOR.y + 42;
  ctx.beginPath();
  ctx.arc(cx, headY, 24, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(cx - 46, PORTRAIT_ANCHOR.y + PORTRAIT_ANCHOR.height);
  ctx.quadraticCurveTo(cx - 42, headY + 34, cx, headY + 32);
  ctx.quadraticCurveTo(cx + 42, headY + 34, cx + 46, PORTRAIT_ANCHOR.y + PORTRAIT_ANCHOR.height);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawPlayerPortrait(
  targetCtx: CanvasRenderingContext2D,
  portraitImg: HTMLImageElement,
  cardShellImg: HTMLImageElement,
  state: CardState,
  scaleFactor: number,
): void {
  const offscreen = document.createElement('canvas');
  offscreen.width = CARD_BASE_WIDTH * scaleFactor;
  offscreen.height = CARD_BASE_HEIGHT * scaleFactor;
  const octx = offscreen.getContext('2d');
  if (!octx) {
    return;
  }

  octx.scale(scaleFactor, scaleFactor);
  octx.imageSmoothingEnabled = true;
  octx.imageSmoothingQuality = 'high';

  const { scale, offsetX, offsetY, clipMode, fadeBottom } = state.photo;

  const naturalW = portraitImg.naturalWidth || 1;
  const naturalH = portraitImg.naturalHeight || 1;
  const coverScale = Math.max(
    PORTRAIT_ANCHOR.width / naturalW,
    PORTRAIT_ANCHOR.height / naturalH,
  );
  const drawW = naturalW * coverScale * scale;
  const drawH = naturalH * coverScale * scale;

  const centerX = PORTRAIT_ANCHOR.x + PORTRAIT_ANCHOR.width / 2 + offsetX;
  const centerY = PORTRAIT_ANCHOR.y + PORTRAIT_ANCHOR.height / 2 + offsetY;

  octx.save();
  if (clipMode === 'classic') {
    octx.beginPath();
    octx.rect(
      PORTRAIT_ANCHOR.x,
      PORTRAIT_ANCHOR.y,
      PORTRAIT_ANCHOR.width,
      PORTRAIT_ANCHOR.height,
    );
    octx.clip();
  } else {
    octx.beginPath();
    octx.rect(0, 0, CARD_BASE_WIDTH, 179);
    octx.clip();
  }

  octx.drawImage(portraitImg, centerX - drawW / 2, centerY - drawH / 2, drawW, drawH);
  octx.restore();

  if (fadeBottom) {
    octx.save();
    octx.globalCompositeOperation = 'destination-out';
    const fadeGrad = octx.createLinearGradient(0, 158, 0, 179);
    fadeGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    fadeGrad.addColorStop(1, 'rgba(0, 0, 0, 1)');
    octx.fillStyle = fadeGrad;
    octx.fillRect(0, 158, CARD_BASE_WIDTH, 22);
    octx.restore();
  }

  // Mask portrait strictly inside the authentic FIFA 16 shield silhouette
  octx.save();
  octx.globalCompositeOperation = 'destination-in';
  octx.drawImage(cardShellImg, 0, 0, CARD_BASE_WIDTH, CARD_BASE_HEIGHT);
  octx.restore();

  targetCtx.save();
  targetCtx.setTransform(1, 0, 0, 1, 0, 0);
  targetCtx.drawImage(offscreen, 0, 0);
  targetCtx.restore();
}

export async function renderFifa16Card(
  canvas: HTMLCanvasElement,
  state: CardState,
  scaleFactor: number = CARD_EXPORT_SCALE,
): Promise<RenderMetrics> {
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('HTML5 2D Canvas context is unavailable.');
  }

  const targetWidth = Math.round(CARD_BASE_WIDTH * scaleFactor);
  const targetHeight = Math.round(CARD_BASE_HEIGHT * scaleFactor);
  if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
    canvas.width = targetWidth;
    canvas.height = targetHeight;
  }

  const template = getTemplateById(state.templateId);
  const nationPath = resolveBadgePath(state.nation, NATION_PRESETS);
  const clubPath = resolveBadgePath(state.club, CLUB_PRESETS);

  const [, shellImg, portraitImg, nationImg, clubImg] = await Promise.all([
    ensureCardFontsLoaded(),
    loadImage(template.imagePath),
    state.photo.dataUrl ? loadImage(state.photo.dataUrl).catch(() => null) : Promise.resolve(null),
    nationPath ? loadImage(nationPath).catch(() => null) : Promise.resolve(null),
    clubPath ? loadImage(clubPath).catch(() => null) : Promise.resolve(null),
  ]);

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.scale(scaleFactor, scaleFactor);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // 1. Card metallic shield template
  ctx.drawImage(shellImg, 0, 0, CARD_BASE_WIDTH, CARD_BASE_HEIGHT);

  // 2. Uploaded & cropped/zoomed player portrait (or subtle placeholder)
  if (portraitImg) {
    drawPlayerPortrait(ctx, portraitImg, shellImg, state, scaleFactor);
  } else {
    drawPortraitPlaceholder(ctx, template.textColor);
  }

  const isLegend = Boolean(template.isLegendLayout);

  // 3. OVR Rating (supports 1–3 digits, auto-fits top-left rating column)
  const ratingText = String(state.rating);
  const fittedRatingPx = computeFittedFontSize(
    ctx,
    ratingText,
    '700',
    CARD_FONT_FAMILY,
    RATING_MAX_FONT_PX,
    RATING_MIN_FONT_PX,
    RATING_MAX_WIDTH_PX,
  );
  ctx.save();
  ctx.fillStyle = template.ratingColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${fittedRatingPx}px ${CARD_FONT_FAMILY}`;
  ctx.fillText(ratingText, 57.5, isLegend ? 51 : 47);

  // 4. Custom Position directly under rating (auto-fits custom labels)
  const posText = (state.position.trim() || 'POS').toUpperCase();
  const fittedPosPx = computeFittedFontSize(
    ctx,
    posText,
    '500',
    CARD_FONT_FAMILY,
    POSITION_MAX_FONT_PX,
    POSITION_MIN_FONT_PX,
    POSITION_MAX_WIDTH_PX,
  );
  ctx.fillStyle = template.positionColor;
  ctx.font = `500 ${fittedPosPx}px ${CARD_FONT_FAMILY}`;
  ctx.fillText(posText, 57.5, isLegend ? 75 : 71);
  ctx.restore();

  // 5. Club badge
  if (clubImg) {
    drawContainedImage(ctx, clubImg, 35, isLegend ? 87 : 85, 45, 45);
  }

  // 6. Nation flag
  if (nationImg) {
    drawContainedImage(ctx, nationImg, 38, isLegend ? 140 : 136, 40, 29);
  }

  // 7. Auto-shrinking player name using authentic FIFA 16 DINProCondensed
  const displayName = (state.playerName.trim() || 'PLAYER NAME').toUpperCase();
  const fittedNameFontPx = computeFittedFontSize(
    ctx,
    displayName,
    '700',
    CARD_FONT_FAMILY,
    NAME_MAX_FONT_PX,
    NAME_MIN_FONT_PX,
    NAME_MAX_WIDTH_PX,
  );
  ctx.save();
  ctx.fillStyle = template.nameColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${fittedNameFontPx}px ${CARD_FONT_FAMILY}`;
  ctx.fillText(displayName, CARD_BASE_WIDTH / 2, 193.5);
  ctx.restore();

  // 8. Six editable core attributes (value + customizable abbreviation)
  const statCoords: readonly { x: number; y: number }[] = [
    { x: 35, y: 223 },
    { x: 129, y: 223 },
    { x: 35, y: isLegend ? 251 : 250 },
    { x: 129, y: isLegend ? 251 : 250 },
    { x: 35, y: 279 },
    { x: 129, y: 279 },
  ];

  ctx.save();
  ctx.fillStyle = template.textColor;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  for (let i = 0; i < state.attributes.length; i += 1) {
    const stat = state.attributes[i];
    const coord = statCoords[i];
    if (!stat || !coord) {
      continue;
    }

    const valStr = String(stat.value);
    const labelStr = stat.label.trim().toUpperCase();

    let statFontPx = STAT_MAX_FONT_PX;
    while (statFontPx > STAT_MIN_FONT_PX) {
      ctx.font = `700 ${statFontPx}px ${CARD_FONT_FAMILY}`;
      const vW = ctx.measureText(valStr).width;
      ctx.font = `400 ${statFontPx * 0.94}px ${CARD_FONT_FAMILY}`;
      const lW = labelStr.length > 0 ? ctx.measureText(` ${labelStr}`).width : 0;
      if (vW + lW <= STAT_COL_MAX_WIDTH_PX) {
        break;
      }
      statFontPx -= 0.5;
    }

    ctx.font = `700 ${statFontPx}px ${CARD_FONT_FAMILY}`;
    ctx.fillText(valStr, coord.x, coord.y);
    const valWidth = ctx.measureText(valStr).width;

    if (labelStr.length > 0) {
      ctx.font = `400 ${statFontPx * 0.94}px ${CARD_FONT_FAMILY}`;
      ctx.fillText(` ${labelStr}`, coord.x + valWidth, coord.y + 0.3);
    }
  }
  ctx.restore();

  // 9. Custom Skill / Chemistry Style badge (authentic UltimateTeamIcons vector glyph + custom text)
  let fittedSkillFontPx = SKILL_MAX_FONT_PX;
  if (state.skillBadge.visible) {
    const skillText = state.skillBadge.label.trim().toUpperCase();
    const glyphChar = CHEM_STYLE_GLYPHS[state.skillBadge.styleIcon];
    const resolvedToneKey =
      state.skillBadge.iconTone === 'auto'
        ? template.defaultChemTone
        : state.skillBadge.iconTone;
    const iconColor = CHEM_TONE_HEX[resolvedToneKey];

    const iconFontPx = 22;
    ctx.save();
    ctx.font = `400 ${iconFontPx}px ${ICON_FONT_FAMILY}`;
    const iconW = ctx.measureText(glyphChar).width;
    const iconGap = skillText.length > 0 ? 5.5 : 0;
    const maxTextWidth = Math.max(40, SKILL_MAX_TOTAL_WIDTH_PX - iconW - iconGap);

    if (skillText.length > 0) {
      fittedSkillFontPx = computeFittedFontSize(
        ctx,
        skillText,
        '700',
        CARD_FONT_FAMILY,
        SKILL_MAX_FONT_PX,
        SKILL_MIN_FONT_PX,
        maxTextWidth,
      );
    }

    ctx.font = `700 ${fittedSkillFontPx}px ${CARD_FONT_FAMILY}`;
    const measuredTextW = skillText.length > 0 ? ctx.measureText(skillText).width : 0;
    const totalW = iconW + iconGap + measuredTextW;
    const startX = (CARD_BASE_WIDTH - totalW) / 2;
    const centerY = 313;

    ctx.font = `400 ${iconFontPx}px ${ICON_FONT_FAMILY}`;
    ctx.fillStyle = iconColor;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(glyphChar, startX, centerY - 0.5);

    if (skillText.length > 0) {
      ctx.font = `700 ${fittedSkillFontPx}px ${CARD_FONT_FAMILY}`;
      ctx.fillStyle = template.chemTextColor;
      ctx.fillText(skillText, startX + iconW + iconGap, centerY);
    }
    ctx.restore();
  }

  ctx.restore();

  return {
    fittedNameFontPx,
    isNameAutoScaled: fittedNameFontPx < NAME_MAX_FONT_PX,
    fittedSkillFontPx,
    isSkillAutoScaled: fittedSkillFontPx < SKILL_MAX_FONT_PX,
  };
}
