#!/usr/bin/env node
/**
 * ISR Vault Manager CLI for MiApiario.com
 * Usage:
 *   node scripts/manage_vault.mjs status
 *   node scripts/manage_vault.mjs release --count 10
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const INDEX_PATH = path.join(ROOT, "data", "article-index.json");

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function loadPlan() {
  return JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
}

function savePlan(plan) {
  const lines = plan.map((item) => JSON.stringify(item));
  fs.writeFileSync(PLAN_PATH, `[\n${lines.join(",\n")}\n]\n`, "utf8");
}

const cmd = process.argv[2] || "status";
const plan = loadPlan();
const today = todayIso();

if (cmd === "status") {
  const active = plan.filter((p) => p.seoStatus === "indexed" || p.releaseAt <= today);
  const vault = plan.filter((p) => p.seoStatus === "vault" && p.releaseAt > today);
  const byMonth = {};
  for (const v of vault) {
    const ym = v.releaseAt.slice(0, 7);
    byMonth[ym] = (byMonth[ym] || 0) + 1;
  }
  const completed = plan.filter((p) => p.status === "completed").length;
  console.log(`=== MiApiario.com ISR Vault Status (today=${today}) ===`);
  console.log(`Total plan: ${plan.length} | Completed on disk: ${completed}`);
  console.log(`Active / Indexable: ${active.length} (${((active.length / plan.length) * 100).toFixed(1)}%)`);
  console.log(`In Vault (noindex, follow): ${vault.length} (${((vault.length / plan.length) * 100).toFixed(1)}%)`);
  console.log("Scheduled releases by month:", byMonth);
  process.exit(0);
}

if (cmd === "release") {
  const idx = process.argv.indexOf("--count");
  const count = idx >= 0 ? Number(process.argv[idx + 1]) : 5;
  if (!Number.isInteger(count) || count <= 0) {
    console.error("Invalid --count value.");
    process.exit(1);
  }
  const upcoming = plan
    .filter((p) => p.seoStatus === "vault" && p.releaseAt > today)
    .sort((a, b) => a.releaseAt.localeCompare(b.releaseAt))
    .slice(0, count);

  for (const item of upcoming) {
    item.seoStatus = "indexed";
    item.releaseAt = today;
    const fp = path.join(ARTICLES_DIR, `${item.slug}.json`);
    if (fs.existsSync(fp)) {
      const art = JSON.parse(fs.readFileSync(fp, "utf8"));
      art.seoStatus = "indexed";
      art.releaseAt = today;
      art.publishedAt = today;
      art.updatedAt = today;
      fs.writeFileSync(fp, JSON.stringify(art, null, 2) + "\n", "utf8");
    }
  }
  savePlan(plan);
  if (fs.existsSync(INDEX_PATH)) {
    const index = JSON.parse(fs.readFileSync(INDEX_PATH, "utf8"));
    const promoted = new Set(upcoming.map((u) => u.slug));
    for (const row of index) {
      if (promoted.has(row.slug)) {
        row.seoStatus = "indexed";
        row.releaseAt = today;
        row.publishedAt = today;
        row.updatedAt = today;
      }
    }
    fs.writeFileSync(INDEX_PATH, JSON.stringify(index, null, 2) + "\n", "utf8");
  }
  console.log(`Released ${upcoming.length} vault articles to indexed (${today}).`);
  process.exit(0);
}

console.error("Unknown command. Use: status | release --count N");
process.exit(1);
