#!/usr/bin/env node
/**
 * Deep SEO & Anti-Cannibalization Audit for data/seo-plan.json (MiApiario.com)
 */
import fs from "node:fs";
import path from "node:path";

const PLAN_PATH = path.join(process.cwd(), "data", "seo-plan.json");
const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
const errors = [];

const EXPECTED_TOTAL = 280;
const EXPECTED_TX = 130;
const EXPECTED_INFO = 150;
const EXPECTED_IMAGES = 20;
const EXPECTED_DAY1 = 56;
const EXPECTED_VAULT = 224;
const VALID_SUBTYPES = new Set([
  "single-product",
  "brand",
  "product-type",
  "top-ranking",
  "vs-comparison",
]);
const EXPECTED_SUBTYPES = {
  "top-ranking": 14,
  "single-product": 52,
  "product-type": 32,
  brand: 14,
  "vs-comparison": 18,
};

if (plan.length !== EXPECTED_TOTAL) {
  errors.push(`Total entries must be ${EXPECTED_TOTAL}, found ${plan.length}`);
}

const tx = plan.filter((p) => p.type === "transactional");
const info = plan.filter((p) => p.type === "informational");
if (tx.length !== EXPECTED_TX) errors.push(`Expected ${EXPECTED_TX} transactional, found ${tx.length}`);
if (info.length !== EXPECTED_INFO) errors.push(`Expected ${EXPECTED_INFO} informational, found ${info.length}`);

const subtypeCounts = {};
for (const item of tx) {
  if (!VALID_SUBTYPES.has(item.transactionalSubtype)) {
    errors.push(`Invalid transactionalSubtype on ${item.slug}: ${item.transactionalSubtype}`);
  }
  subtypeCounts[item.transactionalSubtype] = (subtypeCounts[item.transactionalSubtype] || 0) + 1;
  if (!Array.isArray(item.amazonBrandsModels) || item.amazonBrandsModels.length < 2) {
    errors.push(`Missing amazonBrandsModels (>=2) on transactional ${item.slug}`);
  }
  if (item.minWords < 1100) errors.push(`Transactional minWords < 1100 on ${item.slug}`);
}

for (const [k, v] of Object.entries(EXPECTED_SUBTYPES)) {
  if ((subtypeCounts[k] || 0) !== v) {
    errors.push(`Subtype ${k}: expected ${v}, found ${subtypeCounts[k] || 0}`);
  }
}

for (const item of info) {
  if (item.transactionalSubtype !== null) errors.push(`Informational has subtype: ${item.slug}`);
  if (item.requiresImage) errors.push(`Informational MUST NOT require image: ${item.slug}`);
  if (item.minWords < 850) errors.push(`Informational minWords < 850 on ${item.slug}`);
}

const imgItems = plan.filter((p) => p.requiresImage);
if (imgItems.length !== EXPECTED_IMAGES) {
  errors.push(`Expected exactly ${EXPECTED_IMAGES} requiresImage items, found ${imgItems.length}`);
}
for (const it of imgItems) {
  if (it.type !== "transactional") errors.push(`Non-transactional requiresImage: ${it.slug}`);
  if (it.seoStatus !== "indexed") errors.push(`requiresImage item not Day-1 indexed: ${it.slug}`);
  if (!it.uniqueVisualBrief) errors.push(`Missing uniqueVisualBrief on ${it.slug}`);
}

const day1 = plan.filter((p) => p.seoStatus === "indexed");
const vault = plan.filter((p) => p.seoStatus === "vault");
if (day1.length !== EXPECTED_DAY1) errors.push(`Expected ${EXPECTED_DAY1} Day-1 indexed, found ${day1.length}`);
if (vault.length !== EXPECTED_VAULT) errors.push(`Expected ${EXPECTED_VAULT} vault, found ${vault.length}`);

const day1ByCluster = {};
for (const it of day1) {
  day1ByCluster[it.cluster] = (day1ByCluster[it.cluster] || 0) + 1;
}
if (Object.keys(day1ByCluster).length !== 7) {
  errors.push(`Expected 7 clusters in Day-1 wave, found ${Object.keys(day1ByCluster).length}`);
}
for (const [c, cnt] of Object.entries(day1ByCluster)) {
  if (cnt !== 8) errors.push(`Cluster ${c} has ${cnt} Day-1 articles (expected exact 8)`);
}

const slugs = new Set();
const pks = new Set();
const titles = new Set();
const bySlug = new Map(plan.map((p) => [p.slug, p]));
const vaultByDate = new Map();

for (const item of plan) {
  if (slugs.has(item.slug)) errors.push(`Duplicate slug: ${item.slug}`);
  slugs.add(item.slug);

  if (/202[4-9]|2030/.test(item.slug)) errors.push(`Slug contains year: ${item.slug}`);
  if (!/^[a-z0-9-]+$/.test(item.slug)) errors.push(`Slug has invalid chars: ${item.slug}`);

  const pk = item.primaryKeyword.toLowerCase().trim();
  if (pks.has(pk)) errors.push(`Duplicate primaryKeyword: ${pk}`);
  pks.add(pk);

  const t = item.title.toLowerCase().trim();
  if (titles.has(t)) errors.push(`Duplicate title: ${item.title}`);
  titles.add(t);

  if (item.seoStatus === "vault") {
    if (!vaultByDate.has(item.releaseAt)) vaultByDate.set(item.releaseAt, []);
    vaultByDate.get(item.releaseAt).push(item);
  }

  if (!Array.isArray(item.relatedClusterSlugs) || item.relatedClusterSlugs.length < 3) {
    errors.push(`Item ${item.slug} has < 3 relatedClusterSlugs`);
  } else {
    for (const rel of item.relatedClusterSlugs) {
      const target = bySlug.get(rel);
      if (!target) errors.push(`Unknown related slug ${rel} on ${item.slug}`);
      else if (target.releaseAt > item.releaseAt) {
        errors.push(`Future link violation: ${item.slug} (${item.releaseAt}) -> ${rel} (${target.releaseAt})`);
      }
    }
  }
}

for (const [dt, arr] of vaultByDate.entries()) {
  if (arr.length > 2) errors.push(`Vault spike on ${dt}: ${arr.length} items (max 2/day)`);
  if (arr.length === 2 && arr[0].cluster === arr[1].cluster) {
    errors.push(`Same-cluster collision on ${dt}: ${arr[0].cluster}`);
  }
}

console.log("=== SEO PLAN AUDIT (MiApiario.com) ===");
console.log(`Total: ${plan.length} | TX: ${tx.length} | INFO: ${info.length} | Images: ${imgItems.length}`);
console.log(`Day-1: ${day1.length} | Vault: ${vault.length} across ${vaultByDate.size} days`);
console.log("Subtypes:", subtypeCounts);
console.log("Day-1 by cluster:", day1ByCluster);

if (errors.length > 0) {
  console.error(`\nVALIDATION FAILED (${errors.length} errors):`);
  for (const e of errors.slice(0, 40)) console.error("  -", e);
  process.exit(1);
}
console.log("SEO PLAN VALIDATION PASSED (0 errors).");
