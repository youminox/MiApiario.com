#!/usr/bin/env node
/**
 * Article Quality, Word-Count, Anti-Cliché & Link Integrity Validator (MiApiario.com)
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const PUBLIC_DIR = path.join(ROOT, "public");

const BANNED_PHRASES = [
  "en el mundo actual",
  "en la era digital actual",
  "sumérgete en",
  "sumergete en",
  "ya seas un experto o un principiante",
  "ya seas principiante o experto",
  "en conclusión",
  "en conclusion",
  "es crucial destacar que",
];

function collectText(article) {
  const parts = [article.title, article.metaDescription, article.directAnswer];
  if (article.comparisonTable?.rows) {
    for (const r of article.comparisonTable.rows) parts.push(r.join(" "));
  }
  for (const p of article.products || []) {
    parts.push(p.name, p.bestFor, p.analysis, (p.keySpecs || []).join(" "), (p.pros || []).join(" "), (p.cons || []).join(" "));
  }
  for (const s of article.sections || []) {
    parts.push(s.heading, (s.paragraphs || []).join(" "), (s.bullets || []).join(" "));
    if (s.callout) parts.push(s.callout.label, s.callout.text);
    if (s.table?.rows) {
      for (const r of s.table.rows) parts.push(r.join(" "));
    }
  }
  if (article.buyersGuide) {
    parts.push(article.buyersGuide.heading, (article.buyersGuide.paragraphs || []).join(" "));
  }
  for (const f of article.faqs || []) parts.push(f.question, f.answer);
  return parts.filter(Boolean).join(" ");
}

const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
const planMap = new Map(plan.map((p) => [p.slug, p]));
const files = fs.existsSync(ARTICLES_DIR)
  ? fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".json")).sort()
  : [];

const errors = [];
let txOk = 0;
let infoOk = 0;
let minTxWords = Infinity;
let minInfoWords = Infinity;

for (const file of files) {
  const slug = file.replace(/\.json$/, "");
  const planItem = planMap.get(slug);
  if (!planItem) {
    errors.push(`Orphan article file not in seo-plan.json: ${file}`);
    continue;
  }

  let art;
  try {
    art = JSON.parse(fs.readFileSync(path.join(ARTICLES_DIR, file), "utf8"));
  } catch (e) {
    errors.push(`Invalid JSON in ${file}: ${e.message}`);
    continue;
  }

  const fullText = collectText(art);
  const wc = fullText.trim().split(/\s+/).filter(Boolean).length;
  const lower = fullText.toLowerCase();

  for (const banned of BANNED_PHRASES) {
    if (lower.includes(banned)) {
      errors.push(`${slug}: contains banned AI cliché "${banned}"`);
    }
  }

  if (planItem.type === "transactional") {
    minTxWords = Math.min(minTxWords, wc);
    if (wc < 1100) errors.push(`${slug} (TX): wordCount ${wc} < 1100`);
    else txOk++;
    if (!Array.isArray(art.products) || art.products.length < 2) {
      errors.push(`${slug} (TX): requires >= 2 Amazon product cards`);
    }
  } else {
    minInfoWords = Math.min(minInfoWords, wc);
    if (wc < 850) errors.push(`${slug} (INFO): wordCount ${wc} < 850`);
    else infoOk++;
    if (!Array.isArray(art.products) || art.products.length < 1) {
      errors.push(`${slug} (INFO): requires >= 1 contextual Amazon product card`);
    }
  }

  for (const p of art.products || []) {
    if (!p.queryES || !p.queryUS) {
      errors.push(`${slug}: product "${p.name}" missing queryES or queryUS`);
    }
  }

  if (!Array.isArray(art.faqs) || art.faqs.length < 3) {
    errors.push(`${slug}: requires >= 3 FAQs`);
  }

  if (planItem.requiresImage) {
    if (!art.image || !fs.existsSync(path.join(PUBLIC_DIR, art.image.replace(/^\/+/, "")))) {
      errors.push(`${slug}: requiresImage=true but image missing on disk (${art.image})`);
    }
  } else if (art.image) {
    errors.push(`${slug}: requiresImage=false but has image=${art.image}`);
  }

  if (art.publishedAt !== planItem.releaseAt) {
    errors.push(`${slug}: publishedAt (${art.publishedAt}) !== releaseAt (${planItem.releaseAt})`);
  }

  for (const rel of art.relatedSlugs || []) {
    const target = planMap.get(rel);
    if (!target) errors.push(`${slug}: unknown relatedSlug ${rel}`);
    else if (target.releaseAt > planItem.releaseAt) {
      errors.push(`${slug}: future link to ${rel} (${target.releaseAt} > ${planItem.releaseAt})`);
    }
  }
}

console.log("=== ARTICLE VALIDATION (MiApiario.com) ===");
console.log(
  `Checked: ${files.length}/${plan.length} | TX valid: ${txOk} (min ${minTxWords === Infinity ? 0 : minTxWords}w) | INFO valid: ${infoOk} (min ${minInfoWords === Infinity ? 0 : minInfoWords}w)`
);

if (errors.length > 0) {
  console.error(`\nARTICLE VALIDATION FAILED (${errors.length} errors):`);
  for (const e of errors.slice(0, 50)) console.error("  -", e);
  process.exit(1);
}
console.log("ARTICLE VALIDATION PASSED (0 errors).");
