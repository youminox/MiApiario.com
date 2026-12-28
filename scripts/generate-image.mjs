#!/usr/bin/env node
/**
 * Automated Realistic Image Pipeline (< 100 KB WebP) for MiApiario.com
 * STRICT SAFETY RULES:
 * 1. ONLY runs for items with type === "transactional" AND requiresImage === true.
 * 2. HARD CEILING: MAX_TOTAL_IMAGES = 20 across the entire project.
 * 3. Calls Supabase Edge Function `miapiario-images` (gpt-image-2.5-flare, quality="low", output_format="webp").
 * 4. Compresses via `sharp` to strictly < 100 KB (< 102,400 bytes) at 840x560 and logs distinct visual specs in data/used-image-prompts.json.
 *
 * Usage:
 *   node scripts/generate-image.mjs --slug <slug>
 *   node scripts/generate-image.mjs --all-required
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const ENDPOINT = "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/miapiario-images";
const TOKEN = process.env.MIAPIARIO_IMG_TOKEN || "miapiario-img-2026";
const MAX_BYTES = 100 * 1024;
export const MAX_TOTAL_IMAGES = 20;

const OUT_DIR = path.join(ROOT, "public", "images", "articles");
const USED_PROMPTS_PATH = path.join(ROOT, "data", "used-image-prompts.json");
const SEO_PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(path.dirname(USED_PROMPTS_PATH), { recursive: true });

const CAMERA_ANGLES = [
  "35mm eye-level outdoor apiary meadow perspective with soft bokeh trees",
  "50mm shallow depth-of-field close-up highlighting brushed 304 stainless steel details",
  "three-quarter elevated editorial composition inside a clean artisan honey house",
  "45-degree diagonal overhead timber workbench flat-lay showing precision beekeeping tools",
  "85mm tight macro detail framing focusing on golden capped honeycomb cells and warm wax",
  "low-angle golden-hour framing looking across painted wooden Langstroth hive boxes",
  "horizontal editorial lifestyle view in a sunlit Mediterranean olive and rosemary orchard",
  "clean side-profile angle emphasizing ergonomic ventilated mesh weave and stitching",
  "wide daylight mountain pasture framing with organized hive stands and wildflowers",
  "angled rustic workshop framing over warm pine timber table with natural glass reflections",
];

const LIGHTINGS = [
  "warm late-afternoon Mediterranean golden-hour sunlight grazing wood grain",
  "crisp morning orchard daylight with gentle dew highlights and soft shadows",
  "clean diffused skylight inside a bright stainless food-grade extraction room",
  "directional side-lighting emphasizing golden amber honey clarity and brushed metal",
  "balanced overcast countryside light revealing realistic fabric mesh and leather textures",
  "warm sunlit barn window illumination creating rich depth on wax and glass",
  "bright clear midday shade under oak trees preventing harsh specular glare",
];

const SETTINGS = [
  "sunlit Spanish rosemary and olive grove apiary with dry stone wall in background",
  "modern hygienic stainless steel honey extraction room with white ceramic tiles",
  "rustic cedar woodworking bench in a bright rural beekeeping workshop",
  "Andean foothill wildflower meadow with wooden hive stands and eucalyptus trees",
  "bright countryside patio table with raw beeswax blocks and clean linen cloth",
  "alpine lavender field border with neatly spaced painted hives on steel stands",
  "artisan gourmet honey bottling counter with sunlit travertine stone surface",
  "shaded pine forest clearing with dry grass and orderly nucleus hives",
  "neat rural agricultural shed shelf with organized stainless beekeeping hardware",
  "sunlit wooden deck overlooking blooming citrus orchard in spring",
];

const PALETTES = [
  "warm beeswax gold, weathered cedar wood, sage olive green, soft cream",
  "brushed stainless silver, deep amber honey, crisp porcelain white, matte black",
  "ivory ventilated mesh, natural tan goatskin leather, warm pine, pale sky blue",
  "burnished copper-amber, natural cedar, meadow lavender purple, warm sandstone",
  "satin steel grey, bright lemon-gold wax, dark walnut workbench, clean linen",
  "earthy terracotta, rich mahogany wood, glowing golden honey, crisp white",
  "charcoal anodized accents, transparent crystal glass, bright wildflower yellow, cream",
  "sun-bleached timber, stainless chrome, deep forest green, pale parchment",
];

function loadUsedPrompts() {
  if (!fs.existsSync(USED_PROMPTS_PATH)) return [];
  try {
    const raw = JSON.parse(fs.readFileSync(USED_PROMPTS_PATH, "utf8"));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function saveUsedPrompts(list) {
  fs.writeFileSync(USED_PROMPTS_PATH, JSON.stringify(list, null, 2) + "\n", "utf8");
}

function countExistingImages() {
  if (!fs.existsSync(OUT_DIR)) return 0;
  return fs.readdirSync(OUT_DIR).filter((f) => f.endsWith(".webp")).length;
}

async function compressUnderLimit(inputBuf, outPath) {
  let quality = 80;
  let width = 840;
  let height = 560;
  let buf = await sharp(inputBuf)
    .resize(width, height, { fit: "cover", position: "center" })
    .webp({ quality, effort: 6 })
    .toBuffer();

  while (buf.length >= MAX_BYTES && quality > 38) {
    quality -= 6;
    buf = await sharp(inputBuf)
      .resize(width, height, { fit: "cover", position: "center" })
      .webp({ quality, effort: 6 })
      .toBuffer();
  }

  if (buf.length >= MAX_BYTES) {
    width = 760;
    height = 506;
    buf = await sharp(inputBuf)
      .resize(width, height, { fit: "cover", position: "center" })
      .webp({ quality: 52, effort: 6 })
      .toBuffer();
  }

  fs.writeFileSync(outPath, buf);
  return { bytes: buf.length, width, height, quality };
}

async function generateOne(item, indexOffset) {
  const outPath = path.join(OUT_DIR, `${item.slug}.webp`);
  if (fs.existsSync(outPath) && fs.statSync(outPath).size < MAX_BYTES) {
    console.log(`[SKIP] ${item.slug}.webp already exists (${(fs.statSync(outPath).size / 1024).toFixed(1)} KB)`);
    return true;
  }

  const existingCount = countExistingImages();
  if (existingCount >= MAX_TOTAL_IMAGES) {
    throw new Error(`HARD CAP REACHED: ${existingCount}/${MAX_TOTAL_IMAGES} images already exist. Refusing API call.`);
  }

  if (item.type !== "transactional" || !item.requiresImage) {
    throw new Error(`Refusing image generation for non-required item: ${item.slug}`);
  }

  const used = loadUsedPrompts();
  const angle = CAMERA_ANGLES[indexOffset % CAMERA_ANGLES.length];
  const lighting = LIGHTINGS[(indexOffset * 3 + 1) % LIGHTINGS.length];
  const setting = SETTINGS[(indexOffset * 2 + 3) % SETTINGS.length];
  const palette = PALETTES[(indexOffset * 5 + 1) % PALETTES.length];

  const prompt = [
    item.uniqueVisualBrief || `Photorealistic editorial beekeeping photo of ${item.primaryKeyword}`,
    `Setting: ${setting}`,
    `Lighting: ${lighting}`,
    `Camera angle: ${angle}`,
    `Color palette: ${palette}`,
    "Ultra-realistic commercial beekeeping photography, zero readable text, zero logos, zero watermarks.",
  ].join(". ");

  console.log(`[GEN ${existingCount + 1}/${MAX_TOTAL_IMAGES}] Generating ${item.slug}...`);
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-miapiario-token": TOKEN,
    },
    body: JSON.stringify({ slug: item.slug, prompt, size: "landscape" }),
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json?.ok || !json?.b64_json) {
    throw new Error(`Image API error for ${item.slug} (HTTP ${res.status}): ${json?.error || "unknown"}`);
  }

  const rawBuf = Buffer.from(json.b64_json, "base64");
  const stats = await compressUnderLimit(rawBuf, outPath);
  if (stats.bytes >= MAX_BYTES) {
    throw new Error(`Image ${item.slug}.webp still >= 100 KB (${stats.bytes} bytes)`);
  }

  const filtered = used.filter((u) => u.slug !== item.slug);
  filtered.push({
    slug: item.slug,
    subject: item.uniqueVisualBrief,
    setting,
    lighting,
    angle,
    palette,
    model: "gpt-image-2.5-flare",
    quality: "low",
    bytes: stats.bytes,
    width: stats.width,
    height: stats.height,
    createdAt: new Date().toISOString(),
  });
  saveUsedPrompts(filtered);

  console.log(`[OK] ${item.slug}.webp -> ${(stats.bytes / 1024).toFixed(1)} KB (${stats.width}x${stats.height}, q=${stats.quality})`);
  return true;
}

async function main() {
  const args = process.argv.slice(2);
  const plan = JSON.parse(fs.readFileSync(SEO_PLAN_PATH, "utf8"));
  const required = plan.filter((p) => p.type === "transactional" && p.requiresImage === true);

  if (required.length > MAX_TOTAL_IMAGES) {
    throw new Error(`Plan has ${required.length} requiresImage items, exceeding hard cap ${MAX_TOTAL_IMAGES}`);
  }

  if (args.includes("--slug")) {
    const slug = args[args.indexOf("--slug") + 1];
    const idx = required.findIndex((r) => r.slug === slug);
    if (idx === -1) throw new Error(`Slug ${slug} is not in the approved 20 requiresImage list.`);
    await generateOne(required[idx], idx);
    return;
  }

  if (args.includes("--all-required")) {
    for (let i = 0; i < required.length; i++) {
      await generateOne(required[i], i);
    }
    console.log(`\nALL DONE: ${countExistingImages()}/${MAX_TOTAL_IMAGES} WebP images ready (< 100 KB).`);
    return;
  }

  console.log("Usage:\n  node scripts/generate-image.mjs --slug <slug>\n  node scripts/generate-image.mjs --all-required");
}

main().catch((err) => {
  console.error("IMAGE PIPELINE ERROR:", err.message);
  process.exit(1);
});
