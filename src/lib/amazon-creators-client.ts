import { AMAZON_TAG_ES } from "@/lib/amazon";

export const AMAZON_PRODUCTS_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";

export interface AmazonLiveItem {
  asin: string;
  country: string;
  partner_tag: string;
  marketplace: string;
  title: string | null;
  detail_page_url: string | null;
  image_large_url: string | null;
  image_medium_url: string | null;
  price_amount: number | null;
  price_currency: string | null;
  price_display: string | null;
  savings_amount: number | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  availability_type: string | null;
  availability_message: string | null;
  is_buy_box_winner: boolean | null;
  merchant_name: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
  fetched_at: string;
  expires_at?: string;
}

export interface AmazonLiveVariation {
  asin: string;
  title: string | null;
  label: string;
  attributes: Record<string, string>;
  detail_page_url: string;
  image_url: string | null;
  price_amount: number | null;
  price_display: string | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
}

export interface AmazonBundleResult {
  ok: boolean;
  live: boolean;
  country: "ES";
  partner_tag: string;
  reason?: string;
  items: Record<string, AmazonLiveItem>;
  searches: Record<string, AmazonLiveItem[]>;
  dimensions: string[];
  variations: AmazonLiveVariation[];
}

export interface AmazonBundleRequest {
  asins?: string[];
  searchQueries?: string[];
  variationAsin?: string;
  partnerTag?: string;
}

const ASIN_RE = /^[A-Z0-9]{10}$/;
const LIVE_CACHE_TTL_MS = 10 * 60 * 1000;
const EMPTY_CACHE_TTL_MS = 2 * 60 * 1000;
const MAX_QUERIES_PER_BUNDLE = 6;
const MAX_ASINS_PER_BUNDLE = 10;

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const bundleCache = new Map<string, CacheEntry<AmazonBundleResult>>();
const inflightBundles = new Map<string, Promise<AmazonBundleResult>>();

const variationsCache = new Map<
  string,
  CacheEntry<{ live: boolean; dimensions: string[]; variations: AmazonLiveVariation[] }>
>();
const inflightVariations = new Map<
  string,
  Promise<{ live: boolean; dimensions: string[]; variations: AmazonLiveVariation[] }>
>();

function chunkArray<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    out.push(arr.slice(i, i + size));
  }
  return out;
}

function emptyBundle(partnerTag: string, reason?: string): AmazonBundleResult {
  return {
    ok: false,
    live: false,
    country: "ES",
    partner_tag: partnerTag,
    reason,
    items: {},
    searches: {},
    dimensions: [],
    variations: [],
  };
}

async function fetchSingleBundleChunk(params: {
  asins: string[];
  searchQueries: string[];
  variationAsin: string;
  partnerTag: string;
}): Promise<AmazonBundleResult> {
  const key = JSON.stringify([
    params.partnerTag,
    params.asins,
    params.searchQueries,
    params.variationAsin,
  ]);

  const now = Date.now();
  const cached = bundleCache.get(key);
  if (cached && cached.expiresAt > now) {
    return cached.data;
  }

  const existing = inflightBundles.get(key);
  if (existing) return existing;

  const reqPromise = (async (): Promise<AmazonBundleResult> => {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 7000);
      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          action: "bundle",
          country: "ES",
          partner_tag: params.partnerTag,
          asins: params.asins,
          search_queries: params.searchQueries,
          variation_asin: params.variationAsin || undefined,
        }),
      });
      clearTimeout(timeout);

      if (!res.ok) {
        const fallback = emptyBundle(params.partnerTag, `http_${res.status}`);
        bundleCache.set(key, { data: fallback, expiresAt: Date.now() + EMPTY_CACHE_TTL_MS });
        return fallback;
      }

      const json = (await res.json()) as Partial<AmazonBundleResult>;
      const result: AmazonBundleResult = {
        ok: Boolean(json?.ok),
        live: Boolean(json?.live),
        country: "ES",
        partner_tag: json?.partner_tag || params.partnerTag,
        reason: json?.reason,
        items: (json?.items && typeof json.items === "object" ? json.items : {}) as Record<
          string,
          AmazonLiveItem
        >,
        searches: (json?.searches && typeof json.searches === "object"
          ? json.searches
          : {}) as Record<string, AmazonLiveItem[]>,
        dimensions: Array.isArray(json?.dimensions) ? json.dimensions : [],
        variations: Array.isArray(json?.variations) ? json.variations : [],
      };

      const ttl = result.live ? LIVE_CACHE_TTL_MS : EMPTY_CACHE_TTL_MS;
      bundleCache.set(key, { data: result, expiresAt: Date.now() + ttl });
      return result;
    } catch {
      const fallback = emptyBundle(params.partnerTag, "network_error");
      bundleCache.set(key, { data: fallback, expiresAt: Date.now() + EMPTY_CACHE_TTL_MS });
      return fallback;
    } finally {
      inflightBundles.delete(key);
    }
  })();

  inflightBundles.set(key, reqPromise);
  return reqPromise;
}

/**
 * Fetches live Amazon ES catalog data via the central amazon-products Edge Function.
 * Automatically deduplicates inputs, caches responses in memory, and chunks
 * search_queries into batches of up to 6 (Edge Function limit).
 */
export async function fetchAmazonCreatorsBundle(
  request: AmazonBundleRequest
): Promise<AmazonBundleResult> {
  const partnerTag = request.partnerTag || AMAZON_TAG_ES;

  const cleanAsins = Array.from(
    new Set(
      (request.asins || [])
        .map((a) => String(a || "").trim().toUpperCase())
        .filter((a) => ASIN_RE.test(a))
    )
  ).sort();

  const cleanQueries = Array.from(
    new Set(
      (request.searchQueries || [])
        .map((q) => String(q || "").trim())
        .filter(Boolean)
    )
  );

  const cleanVarAsin = String(request.variationAsin || "")
    .trim()
    .toUpperCase();
  const validVarAsin = ASIN_RE.test(cleanVarAsin) ? cleanVarAsin : "";

  if (cleanAsins.length === 0 && cleanQueries.length === 0 && !validVarAsin) {
    return emptyBundle(partnerTag, "empty_request");
  }

  const asinChunks = cleanAsins.length > 0 ? chunkArray(cleanAsins, MAX_ASINS_PER_BUNDLE) : [[]];
  const queryChunks =
    cleanQueries.length > 0 ? chunkArray(cleanQueries, MAX_QUERIES_PER_BUNDLE) : [[]];
  const totalChunks = Math.max(asinChunks.length, queryChunks.length);

  const chunkPromises: Promise<AmazonBundleResult>[] = [];
  for (let i = 0; i < totalChunks; i++) {
    chunkPromises.push(
      fetchSingleBundleChunk({
        asins: asinChunks[i] || [],
        searchQueries: queryChunks[i] || [],
        variationAsin: i === 0 ? validVarAsin : "",
        partnerTag,
      })
    );
  }

  const results = await Promise.all(chunkPromises);

  const merged: AmazonBundleResult = {
    ok: results.some((r) => r.ok),
    live: results.some((r) => r.live),
    country: "ES",
    partner_tag: partnerTag,
    reason: results.find((r) => r.reason)?.reason,
    items: {},
    searches: {},
    dimensions: [],
    variations: [],
  };

  for (const r of results) {
    Object.assign(merged.items, r.items);
    Object.assign(merged.searches, r.searches);
    if (r.variations.length > 0 && merged.variations.length === 0) {
      merged.variations = r.variations;
      merged.dimensions = r.dimensions;
    }
  }

  return merged;
}

export async function fetchAmazonVariations(
  asin: string,
  partnerTag: string = AMAZON_TAG_ES
): Promise<{ live: boolean; dimensions: string[]; variations: AmazonLiveVariation[] }> {
  const cleanAsin = String(asin || "")
    .trim()
    .toUpperCase();
  if (!ASIN_RE.test(cleanAsin)) {
    return { live: false, dimensions: [], variations: [] };
  }

  const key = `${partnerTag}:${cleanAsin}`;
  const now = Date.now();
  const cached = variationsCache.get(key);
  if (cached && cached.expiresAt > now) {
    return cached.data;
  }

  const existing = inflightVariations.get(key);
  if (existing) return existing;

  const p = (async () => {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          action: "variations",
          country: "ES",
          partner_tag: partnerTag,
          asin: cleanAsin,
        }),
      });
      clearTimeout(timeout);
      if (!res.ok) {
        const empty = { live: false, dimensions: [], variations: [] };
        variationsCache.set(key, { data: empty, expiresAt: Date.now() + EMPTY_CACHE_TTL_MS });
        return empty;
      }
      const json = await res.json();
      const data = {
        live: Boolean(json?.live && Array.isArray(json?.variations) && json.variations.length > 0),
        dimensions: Array.isArray(json?.dimensions) ? (json.dimensions as string[]) : [],
        variations: Array.isArray(json?.variations)
          ? (json.variations as AmazonLiveVariation[])
          : [],
      };
      variationsCache.set(key, {
        data,
        expiresAt: Date.now() + (data.live ? LIVE_CACHE_TTL_MS : EMPTY_CACHE_TTL_MS),
      });
      return data;
    } catch {
      const empty = { live: false, dimensions: [], variations: [] };
      variationsCache.set(key, { data: empty, expiresAt: Date.now() + EMPTY_CACHE_TTL_MS });
      return empty;
    } finally {
      inflightVariations.delete(key);
    }
  })();

  inflightVariations.set(key, p);
  return p;
}

export function formatFetchedAt(iso?: string | null): string {
  if (!iso) return "";
  try {
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return "";
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(dt);
  } catch {
    return "";
  }
}
