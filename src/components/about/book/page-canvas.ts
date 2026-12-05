import { homePageDesignSystem } from "@/lib/home-page-design-system";
import type { BookFace, PageContent } from "./book-pages";

/**
 * Paints each side of the 3D book onto a 2D canvas that becomes a texture.
 * Colours come from the design system (mono + one blue); fonts are read from
 * the next/font CSS variables so the book matches the rest of the site.
 */

export const TEXTURE_WIDTH = 900;
export const TEXTURE_HEIGHT = 1202; // page aspect 1.28 : 1.71

const { colors } = homePageDesignSystem;
const PALETTE = {
  paper: colors.canvas,
  paperEdge: colors.canvasWarm,
  ink: colors.text.primary,
  body: colors.text.body,
  muted: colors.text.muted,
  inverse: colors.text.inverse,
  blue: colors.brand.blue,
  blueSoft: colors.brand.blueSoft,
  rule: colors.border.card,
} as const;

const MARGIN_X = 92;
const MARGIN_TOP = 104;
const FOOTER_Y = TEXTURE_HEIGHT - 70;
const CONTENT_BOTTOM = FOOTER_Y - 48;
const CONTENT_WIDTH = TEXTURE_WIDTH - MARGIN_X * 2;

interface Fonts {
  sans: string;
  serif: string;
  mono: string;
}

export type FaceSide = "front" | "back";
export type ImageMap = ReadonlyMap<string, HTMLImageElement>;

function readFonts(): Fonts {
  const style = getComputedStyle(document.body);
  const poppins = style.getPropertyValue("--font-poppins").trim();
  const lora = style.getPropertyValue("--font-serif").trim();
  return {
    sans: `${poppins ? `${poppins}, ` : ""}Poppins, system-ui, sans-serif`,
    serif: `${lora && !lora.includes("var(") ? `${lora}, ` : ""}Lora, Georgia, serif`,
    mono: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
  };
}

export function loadImage(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null); // no CORS / broken URL: page renders without the photo
    img.src = url;
  });
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

interface TextBlock {
  text: string;
  x: number;
  y: number;
  maxWidth: number;
  lineHeight: number;
  maxLines?: number;
  maxY?: number;
}

/** Draws wrapped text, clamping with an ellipsis. Returns the y after the block. */
function drawWrapped(ctx: CanvasRenderingContext2D, block: TextBlock): number {
  const all = wrapLines(ctx, block.text, block.maxWidth);
  const byHeight = block.maxY ? Math.max(0, Math.floor((block.maxY - block.y) / block.lineHeight)) : all.length;
  const limit = Math.min(all.length, block.maxLines ?? all.length, byHeight);
  const lines = all.slice(0, limit);
  if (limit < all.length && lines.length) {
    lines[lines.length - 1] = `${lines[lines.length - 1].replace(/[\s.,;:]+$/, "")}…`;
  }
  lines.forEach((line, i) => ctx.fillText(line, block.x, block.y + i * block.lineHeight));
  return block.y + lines.length * block.lineHeight;
}

function paintPaper(ctx: CanvasRenderingContext2D, side: FaceSide): void {
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(0, 0, TEXTURE_WIDTH, TEXTURE_HEIGHT);

  // Deterministic paper grain so re-renders look identical.
  let seed = 7;
  const rand = (): number => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  ctx.fillStyle = PALETTE.ink;
  for (let i = 0; i < 1400; i += 1) {
    ctx.globalAlpha = 0.015 + rand() * 0.03;
    ctx.fillRect(rand() * TEXTURE_WIDTH, rand() * TEXTURE_HEIGHT, 1.5, 1.5);
  }
  ctx.globalAlpha = 1;

  // Gutter shadow on the spine edge, light fall-off on the outer edge.
  const spineAtLeft = side === "front";
  const gutter = ctx.createLinearGradient(spineAtLeft ? 0 : TEXTURE_WIDTH, 0, spineAtLeft ? 120 : TEXTURE_WIDTH - 120, 0);
  gutter.addColorStop(0, "rgba(11,11,12,0.16)");
  gutter.addColorStop(1, "rgba(11,11,12,0)");
  ctx.fillStyle = gutter;
  ctx.fillRect(0, 0, TEXTURE_WIDTH, TEXTURE_HEIGHT);

  const edge = ctx.createLinearGradient(spineAtLeft ? TEXTURE_WIDTH : 0, 0, spineAtLeft ? TEXTURE_WIDTH - 40 : 40, 0);
  edge.addColorStop(0, PALETTE.paperEdge);
  edge.addColorStop(1, "rgba(236,231,223,0)");
  ctx.fillStyle = edge;
  ctx.fillRect(0, 0, TEXTURE_WIDTH, TEXTURE_HEIGHT);
}

function drawCaption(ctx: CanvasRenderingContext2D, fonts: Fonts, text: string, x: number, y: number, color: string): void {
  ctx.font = `500 19px ${fonts.mono}`;
  ctx.fillStyle = color;
  ctx.letterSpacing = "3px";
  ctx.fillText(text.toUpperCase(), x, y);
  ctx.letterSpacing = "0px";
}

function drawFooter(ctx: CanvasRenderingContext2D, fonts: Fonts, pageNumber: number, side: FaceSide): void {
  ctx.strokeStyle = PALETTE.rule;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(MARGIN_X, FOOTER_Y - 30);
  ctx.lineTo(TEXTURE_WIDTH - MARGIN_X, FOOTER_Y - 30);
  ctx.stroke();

  const label = `pg. ${String(pageNumber).padStart(2, "0")}`;
  drawCaption(ctx, fonts, "Abin Varghese", side === "front" ? MARGIN_X : TEXTURE_WIDTH - MARGIN_X - 230, FOOTER_Y, PALETTE.muted);
  ctx.font = `500 19px ${fonts.mono}`;
  const width = ctx.measureText(label.toUpperCase()).width + 3 * label.length;
  drawCaption(ctx, fonts, label, side === "front" ? TEXTURE_WIDTH - MARGIN_X - width : MARGIN_X, FOOTER_Y, PALETTE.blue);
}

function drawHeader(ctx: CanvasRenderingContext2D, fonts: Fonts, content: PageContent): number {
  if (!content.title) return MARGIN_TOP;
  drawCaption(ctx, fonts, content.isChapterStart ? "Chapter" : "Continued", MARGIN_X, MARGIN_TOP, PALETTE.blue);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `600 ${content.isChapterStart ? 54 : 40}px ${fonts.sans}`;
  const y = drawWrapped(ctx, { text: content.title, x: MARGIN_X, y: MARGIN_TOP + 66, maxWidth: CONTENT_WIDTH, lineHeight: 60, maxLines: 2 });
  ctx.fillStyle = PALETTE.blue;
  ctx.fillRect(MARGIN_X, y - 24, 56, 5);
  return y + 28;
}

function drawPhoto(ctx: CanvasRenderingContext2D, img: HTMLImageElement, y: number): number {
  const frameW = 300;
  const frameH = 340;
  const x = (TEXTURE_WIDTH - frameW) / 2;
  ctx.save();
  ctx.translate(x + frameW / 2, y + frameH / 2);
  ctx.rotate(-0.025);
  ctx.shadowColor = "rgba(11,11,12,0.22)";
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = colors.surface;
  ctx.fillRect(-frameW / 2, -frameH / 2, frameW, frameH);
  ctx.shadowColor = "transparent";
  const inset = 14;
  const w = frameW - inset * 2;
  const h = frameH - inset * 2;
  const scale = Math.max(w / img.width, h / img.height);
  const sw = w / scale;
  const sh = h / scale;
  ctx.drawImage(img, (img.width - sw) / 2, 0, sw, sh, -frameW / 2 + inset, -frameH / 2 + inset, w, h);
  ctx.restore();
  return y + frameH + 44;
}

function drawTextPage(ctx: CanvasRenderingContext2D, fonts: Fonts, content: PageContent, startY: number, images: ImageMap, isFirst: boolean): void {
  const img = content.image ? images.get(content.image) : undefined;
  let y = img ? drawPhoto(ctx, img, startY - 8) : startY + 8;
  const paragraphs = (content.body ?? []).join("\n\n").split(/\n\s*\n/).filter(Boolean);
  ctx.fillStyle = PALETTE.body;
  ctx.font = `400 29px ${fonts.sans}`;

  paragraphs.forEach((paragraph, i) => {
    if (y >= CONTENT_BOTTOM) return;
    if (isFirst && i === 0) {
      // Blue drop cap on the very first paragraph of the book.
      ctx.save();
      ctx.font = `600 104px ${fonts.serif}`;
      ctx.fillStyle = PALETTE.blue;
      ctx.fillText(paragraph.charAt(0), MARGIN_X, y + 64);
      ctx.restore();
      const indent = 84;
      const head = wrapLines(ctx, paragraph.slice(1), CONTENT_WIDTH - indent);
      const capLines = head.slice(0, 2);
      capLines.forEach((line, n) => ctx.fillText(line, MARGIN_X + indent, y + n * 44));
      const rest = head.slice(2).join(" ");
      y = rest ? drawWrapped(ctx, { text: rest, x: MARGIN_X, y: y + 88, maxWidth: CONTENT_WIDTH, lineHeight: 44, maxY: CONTENT_BOTTOM }) : y + 88;
    } else {
      y = drawWrapped(ctx, { text: paragraph, x: MARGIN_X, y, maxWidth: CONTENT_WIDTH, lineHeight: 44, maxY: CONTENT_BOTTOM });
    }
    y += 22;
  });
}

function drawTimelinePage(ctx: CanvasRenderingContext2D, fonts: Fonts, content: PageContent, startY: number): void {
  let y = startY + 16;
  const lineX = MARGIN_X + 8;
  const textX = MARGIN_X + 44;
  const width = CONTENT_WIDTH - 44;

  for (const entry of content.items ?? []) {
    if (y >= CONTENT_BOTTOM - 80) break;
    const top = y;
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `600 32px ${fonts.sans}`;
    y = drawWrapped(ctx, { text: entry.role, x: textX, y: y + 6, maxWidth: width, lineHeight: 40, maxLines: 2 });
    ctx.font = `500 18px ${fonts.mono}`;
    ctx.fillStyle = PALETTE.blue;
    ctx.letterSpacing = "2px";
    y = drawWrapped(ctx, { text: `${entry.organization} · ${entry.duration}`.toUpperCase(), x: textX, y: y + 4, maxWidth: width, lineHeight: 28, maxLines: 2 });
    ctx.letterSpacing = "0px";
    ctx.fillStyle = PALETTE.body;
    ctx.font = `400 24px ${fonts.sans}`;
    y = drawWrapped(ctx, { text: entry.copy, x: textX, y: y + 18, maxWidth: width, lineHeight: 36, maxLines: 6, maxY: CONTENT_BOTTOM });

    ctx.strokeStyle = PALETTE.rule;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lineX, top);
    ctx.lineTo(lineX, y);
    ctx.stroke();
    ctx.fillStyle = PALETTE.blue;
    ctx.beginPath();
    ctx.arc(lineX, top - 4, 10, 0, Math.PI * 2);
    ctx.fill();
    y += 48;
  }
}

function drawCertificatesPage(ctx: CanvasRenderingContext2D, fonts: Fonts, content: PageContent, startY: number): void {
  let y = startY + 8;
  for (const item of content.achievements ?? []) {
    if (y >= CONTENT_BOTTOM - 120) break;
    const top = y;
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `600 29px ${fonts.sans}`;
    y = drawWrapped(ctx, { text: item.name, x: MARGIN_X + 32, y: y + 48, maxWidth: CONTENT_WIDTH - 64, lineHeight: 38, maxLines: 2 });
    if (item.designation) {
      drawCaption(ctx, fonts, item.designation.slice(0, 40), MARGIN_X + 32, y + 2, PALETTE.blue);
      y += 30;
    }
    ctx.fillStyle = PALETTE.body;
    ctx.font = `400 22px ${fonts.sans}`;
    y = drawWrapped(ctx, { text: item.content, x: MARGIN_X + 32, y: y + 14, maxWidth: CONTENT_WIDTH - 64, lineHeight: 32, maxLines: 3 });
    ctx.strokeStyle = PALETTE.rule;
    ctx.lineWidth = 2;
    ctx.strokeRect(MARGIN_X, top, CONTENT_WIDTH, y - top + 10);
    ctx.fillStyle = PALETTE.blue;
    ctx.fillRect(MARGIN_X, top, 6, y - top + 10);
    y += 40;
  }
}

function paintCover(ctx: CanvasRenderingContext2D, fonts: Fonts, isBack: boolean): void {
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(0, 0, TEXTURE_WIDTH, TEXTURE_HEIGHT);
  // Cloth weave.
  ctx.strokeStyle = "rgba(250,252,254,0.025)";
  ctx.lineWidth = 1;
  for (let i = 0; i < TEXTURE_WIDTH + TEXTURE_HEIGHT; i += 6) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i - TEXTURE_HEIGHT, TEXTURE_HEIGHT);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(250,252,254,0.18)";
  ctx.lineWidth = 2;
  ctx.strokeRect(56, 56, TEXTURE_WIDTH - 112, TEXTURE_HEIGHT - 112);

  if (isBack) {
    drawCaption(ctx, fonts, "abinvarghese.app", TEXTURE_WIDTH / 2 - 150, TEXTURE_HEIGHT - 130, PALETTE.blueSoft);
    return;
  }

  drawCaption(ctx, fonts, "Vol. 01 — Field notes", 110, 170, PALETTE.blueSoft);
  ctx.fillStyle = PALETTE.inverse;
  ctx.font = `600 118px ${fonts.sans}`;
  ctx.fillText("Abin", 104, 470);
  ctx.fillText("Varghese", 104, 590);
  ctx.font = `500 58px ${fonts.serif}`;
  ctx.fillStyle = PALETTE.blueSoft;
  ctx.fillText("the story so far", 110, 690);
  ctx.fillStyle = PALETTE.blue;
  ctx.fillRect(110, 740, 90, 8);
  drawCaption(ctx, fonts, "UI/UX Designer & Frontend Developer", 110, TEXTURE_HEIGHT - 150, "rgba(250,252,254,0.6)");
}

function paintContents(ctx: CanvasRenderingContext2D, fonts: Fonts, face: Extract<BookFace, { kind: "contents" }>): void {
  paintPaper(ctx, "back");
  drawCaption(ctx, fonts, "Contents", MARGIN_X, MARGIN_TOP, PALETTE.blue);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `600 54px ${fonts.sans}`;
  ctx.fillText("Inside this", MARGIN_X, MARGIN_TOP + 74);
  const accentX = MARGIN_X + ctx.measureText("Inside this ").width;
  ctx.font = `500 54px ${fonts.serif}`;
  ctx.fillStyle = PALETTE.blue;
  ctx.fillText("book", accentX, MARGIN_TOP + 74);

  let y = MARGIN_TOP + 200;
  face.chapters.forEach((chapter, i) => {
    drawCaption(ctx, fonts, String(i + 1).padStart(2, "0"), MARGIN_X, y, PALETTE.blue);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `500 32px ${fonts.sans}`;
    ctx.fillText(chapter.title, MARGIN_X + 70, y + 4);
    const titleEnd = MARGIN_X + 70 + ctx.measureText(chapter.title).width + 18;
    const pageLabel = String(chapter.page).padStart(2, "0");
    ctx.font = `500 26px ${fonts.mono}`;
    const pageX = TEXTURE_WIDTH - MARGIN_X - ctx.measureText(pageLabel).width;
    ctx.fillStyle = PALETTE.muted;
    for (let x = titleEnd; x < pageX - 16; x += 14) ctx.fillRect(x, y, 3, 3);
    ctx.fillText(pageLabel, pageX, y + 4);
    y += 92;
  });

  ctx.fillStyle = PALETTE.muted;
  ctx.font = `400 22px ${fonts.sans}`;
  drawWrapped(ctx, { text: "Drag a page corner, click a page, or use ← → to turn.", x: MARGIN_X, y: CONTENT_BOTTOM, maxWidth: CONTENT_WIDTH, lineHeight: 32 });
}

function paintEnd(ctx: CanvasRenderingContext2D, fonts: Fonts): void {
  paintPaper(ctx, "front");
  ctx.textAlign = "center";
  drawCaption(ctx, fonts, "Fin", TEXTURE_WIDTH / 2 - 12, TEXTURE_HEIGHT / 2 - 110, PALETTE.blue);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `600 60px ${fonts.sans}`;
  ctx.fillText("The end —", TEXTURE_WIDTH / 2, TEXTURE_HEIGHT / 2 - 10);
  ctx.font = `500 60px ${fonts.serif}`;
  ctx.fillStyle = PALETTE.blue;
  ctx.fillText("for now.", TEXTURE_WIDTH / 2, TEXTURE_HEIGHT / 2 + 66);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `400 24px ${fonts.sans}`;
  ctx.fillText("Full resume and design resume are just below.", TEXTURE_WIDTH / 2, TEXTURE_HEIGHT / 2 + 150);
  ctx.textAlign = "left";
}

function paintFace(ctx: CanvasRenderingContext2D, fonts: Fonts, face: BookFace, side: FaceSide, images: ImageMap): void {
  switch (face.kind) {
    case "cover":
      return paintCover(ctx, fonts, false);
    case "back":
      return paintCover(ctx, fonts, true);
    case "contents":
      return paintContents(ctx, fonts, face);
    case "end":
      return paintEnd(ctx, fonts);
    case "blank":
      paintPaper(ctx, side);
      drawCaption(ctx, fonts, "Notes", TEXTURE_WIDTH / 2 - 44, TEXTURE_HEIGHT / 2, PALETTE.rule);
      return;
    case "page": {
      paintPaper(ctx, side);
      const y = drawHeader(ctx, fonts, face.content);
      if (face.content.type === "text") drawTextPage(ctx, fonts, face.content, y, images, face.pageNumber === 1);
      if (face.content.type === "timeline") drawTimelinePage(ctx, fonts, face.content, y);
      if (face.content.type === "certificates") drawCertificatesPage(ctx, fonts, face.content, y);
      drawFooter(ctx, fonts, face.pageNumber, side);
    }
  }
}

/** Renders one side to a fresh canvas. Even face index = front (right-hand page). */
export function renderFaceCanvas(face: BookFace, faceIndex: number, images: ImageMap): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = TEXTURE_WIDTH;
  canvas.height = TEXTURE_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  paintFace(ctx, readFonts(), face, faceIndex % 2 === 0 ? "front" : "back", images);
  return canvas;
}
