#!/usr/bin/env node
/**
 * Synchronizes data/seo-plan.json `status` with completed JSON files in src/content/articles/
 * and rebuilds data/article-index.json (lightweight DTO index for server-only reads).
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const INDEX_PATH = path.join(ROOT, "data", "article-index.json");

function countWords(article) {
  const parts = [article.title, article.metaDescription, article.directAnswer];
  if (article.comparisonTable?.rows) {
    for (const row of article.comparisonTable.rows) parts.push(row.join(" "));
  }
  if (Array.isArray(article.products)) {
    for (const p of article.products) {
      parts.push(
        p.name,
        p.bestFor,
        p.analysis,
        (p.keySpecs || []).join(" "),
        (p.pros || []).join(" "),
        (p.cons || []).join(" ")
      );
    }
  }
  if (Array.isArray(article.sections)) {
    for (const s of article.sections) {
      parts.push(s.heading, (s.paragraphs || []).join(" "), (s.bullets || []).join(" "));
      if (s.callout) parts.push(s.callout.label, s.callout.text);
      if (s.table?.rows) {
        for (const r of s.table.rows) parts.push(r.join(" "));
      }
    }
  }
  if (article.buyersGuide) {
    parts.push(article.buyersGuide.heading, (article.buyersGuide.paragraphs || []).join(" "));
  }
  if (Array.isArray(article.faqs)) {
    for (const f of article.faqs) parts.push(f.question, f.answer);
  }
  return parts
    .filter(Boolean)
    .join(" ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
const index = [];
let completed = 0;

for (const item of plan) {
  const fp = path.join(ARTICLES_DIR, `${item.slug}.json`);
  if (fs.existsSync(fp)) {
    const art = JSON.parse(fs.readFileSync(fp, "utf8"));
    const wc = countWords(art);
    art.wordCount = wc;
    art.readTime = `${Math.max(4, Math.ceil(wc / 210))} min de lectura`;
    art.seoStatus = item.seoStatus;
    art.releaseAt = item.releaseAt;
    art.publishedAt = item.releaseAt;
    art.updatedAt = item.releaseAt;
    art.relatedSlugs = item.relatedClusterSlugs;
    art.requiresImage = item.requiresImage;
    if (!item.requiresImage) {
      art.image = null;
      art.imageAlt = null;
      art.imageWidth = null;
      art.imageHeight = null;
    } else if (!art.image) {
      art.image = `/images/articles/${item.slug}.webp`;
      art.imageWidth = 840;
      art.imageHeight = 560;
      art.imageAlt = art.imageAlt || item.title;
    }
    fs.writeFileSync(fp, JSON.stringify(art, null, 2) + "\n", "utf8");

    item.status = "completed";
    completed++;

    index.push({
      slug: art.slug,
      type: art.type,
      transactionalSubtype: art.transactionalSubtype ?? null,
      cluster: art.cluster,
      title: art.title,
      metaDescription: art.metaDescription,
      primaryKeyword: art.primaryKeyword || item.primaryKeyword,
      wordCount: wc,
      requiresImage: Boolean(art.requiresImage),
      image: art.image || null,
      imageWidth: art.imageWidth || null,
      imageHeight: art.imageHeight || null,
      imageAlt: art.imageAlt || null,
      readTime: art.readTime,
      seoStatus: art.seoStatus,
      releaseAt: art.releaseAt,
      publishedAt: art.publishedAt,
      updatedAt: art.updatedAt,
    });
  } else {
    item.status = "pending";
  }
}

const planLines = plan.map((p) => JSON.stringify(p));
fs.writeFileSync(PLAN_PATH, `[\n${planLines.join(",\n")}\n]\n`, "utf8");
fs.writeFileSync(INDEX_PATH, JSON.stringify(index, null, 2) + "\n", "utf8");

console.log(`Synced plan & rebuilt index: ${completed}/${plan.length} completed.`);
