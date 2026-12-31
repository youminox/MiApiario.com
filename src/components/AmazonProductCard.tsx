"use client";

import { useEffect, useState } from "react";
import AmazonButton from "@/components/AmazonButton";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  setUserAmazonRegion,
  type AmazonRegion,
} from "@/lib/amazon";
import {
  fetchAmazonCreatorsBundle,
  formatFetchedAt,
  type AmazonLiveItem,
  type AmazonLiveVariation,
} from "@/lib/amazon-creators-client";
import type { ArticleProduct } from "@/lib/types";

interface AmazonProductCardProps {
  product: ArticleProduct;
  index?: number;
  liveItem?: AmazonLiveItem | null;
  liveAlternatives?: AmazonLiveItem[];
  variations?: AmazonLiveVariation[];
  variationDimensions?: string[];
  isManagedByParent?: boolean;
  regionOverride?: AmazonRegion;
}

export default function AmazonProductCard({
  product,
  index,
  liveItem: propLiveItem,
  liveAlternatives: propAlternatives,
  variations: propVariations,
  variationDimensions: propDimensions,
  isManagedByParent = false,
  regionOverride,
}: AmazonProductCardProps) {
  const [detectedRegion, setDetectedRegion] = useState<AmazonRegion>("ES");
  const [selfLiveItem, setSelfLiveItem] = useState<AmazonLiveItem | null>(null);
  const [selfAlternatives, setSelfAlternatives] = useState<AmazonLiveItem[]>([]);
  const [selfVariations, setSelfVariations] = useState<AmazonLiveVariation[]>([]);
  const [selfDimensions, setSelfDimensions] = useState<string[]>([]);
  const [selectedVariationAsin, setSelectedVariationAsin] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setDetectedRegion(detectUserAmazonRegion());
    const onRegion = (e: Event) => {
      const custom = e as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") {
        setDetectedRegion(custom.detail);
      }
    };
    window.addEventListener(REGION_EVENT, onRegion);
    return () => window.removeEventListener(REGION_EVENT, onRegion);
  }, []);

  const region = regionOverride || detectedRegion;

  // Standalone fallback fetch if used outside AmazonLiveComparisonBlock
  useEffect(() => {
    if (isManagedByParent || region !== "ES") return;
    let active = true;
    fetchAmazonCreatorsBundle({
      asins: product.asinES ? [product.asinES] : [],
      searchQueries: product.queryES ? [product.queryES] : [],
      variationAsin: product.asinES,
    }).then((bundle) => {
      if (!active || !bundle.live) return;
      const byAsin = product.asinES ? bundle.items[product.asinES.toUpperCase()] : undefined;
      const searchHits = product.queryES ? bundle.searches[product.queryES] || [] : [];
      const primary = byAsin || searchHits[0] || null;
      setSelfLiveItem(primary);
      setSelfAlternatives(
        searchHits.filter((it) => it.in_stock && !it.is_out_of_stock && it.asin !== primary?.asin)
      );
      if (bundle.variations.length > 1) {
        setSelfVariations(bundle.variations);
        setSelfDimensions(bundle.dimensions);
      }
    });
    return () => {
      active = false;
    };
  }, [isManagedByParent, region, product.asinES, product.queryES]);

  const liveItem = isManagedByParent ? propLiveItem || null : selfLiveItem;
  const liveAlternatives = isManagedByParent ? propAlternatives || [] : selfAlternatives;
  const variations = isManagedByParent ? propVariations || [] : selfVariations;
  const variationDimensions = isManagedByParent ? propDimensions || [] : selfDimensions;

  const activeVariation =
    region === "ES" && variations.length > 1 && selectedVariationAsin
      ? variations.find((v) => v.asin === selectedVariationAsin) || null
      : null;

  // Strict Hybrid Mode: live data ONLY when region === "ES" and live item exists
  const isEsLive = region === "ES" && Boolean(liveItem);

  const effectiveImageUrl = isEsLive
    ? activeVariation?.image_url ||
      liveItem?.image_large_url ||
      liveItem?.image_medium_url ||
      null
    : null;

  const effectivePriceDisplay = isEsLive
    ? activeVariation?.price_display ?? liveItem?.price_display ?? null
    : null;

  const effectiveListPrice = isEsLive
    ? activeVariation?.list_price_display ?? liveItem?.list_price_display ?? null
    : null;

  const effectiveSavingsPct = isEsLive
    ? activeVariation?.savings_percentage ?? liveItem?.savings_percentage ?? null
    : null;

  const effectiveInStock = isEsLive
    ? activeVariation
      ? activeVariation.in_stock
      : Boolean(liveItem?.in_stock)
    : false;

  const effectiveOutOfStock = isEsLive
    ? activeVariation
      ? activeVariation.is_out_of_stock
      : Boolean(liveItem?.is_out_of_stock)
    : false;

  const effectiveLiveUrl = isEsLive
    ? activeVariation?.detail_page_url || liveItem?.detail_page_url || null
    : null;

  const showLivePriceBlock = isEsLive && Boolean(effectivePriceDisplay);
  const fetchedLabel = isEsLive ? formatFetchedAt(liveItem?.fetched_at) : "";

  const inStockAlternatives = isEsLive
    ? liveAlternatives
        .filter((alt) => alt.in_stock && !alt.is_out_of_stock && alt.asin !== liveItem?.asin)
        .slice(0, 2)
    : [];

  useEffect(() => {
    setImgFailed(false);
  }, [effectiveImageUrl]);

  return (
    <article className="group relative overflow-hidden rounded-[1.75rem] border border-[#100d0c]/12 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#c8101a]/35 hover:shadow-lg sm:p-7">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        {effectiveImageUrl && !imgFailed ? (
          <a
            href={effectiveLiveUrl || undefined}
            target="_blank"
            rel="nofollow sponsored noopener noreferrer"
            className="flex h-40 w-full shrink-0 items-center justify-center rounded-2xl border border-[#100d0c]/10 bg-white p-3 transition-transform duration-300 hover:scale-[1.02] sm:h-44 sm:w-44"
            aria-label={`Ver ${product.name} en Amazon España`}
          >
            <img
              src={effectiveImageUrl}
              alt={liveItem?.title || product.name}
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="max-h-full max-w-full object-contain"
            />
          </a>
        ) : (
          <div
            aria-hidden="true"
            className="hidden h-36 w-36 shrink-0 flex-col items-center justify-center rounded-2xl border border-[#100d0c]/10 bg-[#faf5f2] p-3 text-center sm:flex"
          >
            <span className="text-3xl">🐝</span>
            <span className="mt-2 font-mono text-[10px] font-bold uppercase tracking-wider text-[#7a4a00]">
              {region === "ES" ? "Amazon ES" : "Amazon US"}
            </span>
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                {typeof index === "number" && (
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#100d0c] font-mono text-xs font-bold text-[#ece0d8]">
                    #{index + 1}
                  </span>
                )}
                {product.badge && (
                  <span className="inline-flex rounded-full bg-[#c8101a]/10 px-3 py-1 text-xs font-bold text-[#c8101a]">
                    {product.badge}
                  </span>
                )}
                {showLivePriceBlock && effectiveInStock && !effectiveOutOfStock && (
                  <span className="inline-flex rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                    ✓ En stock
                  </span>
                )}
              </div>
              <h3 className="text-xl font-black tracking-tight text-[#100d0c] sm:text-2xl">
                {product.name}
              </h3>
              <p className="text-sm font-semibold text-[#7a4a00]">
                Ideal para:{" "}
                <span className="font-semibold text-[#100d0c]/80">{product.bestFor}</span>
              </p>
            </div>

            {!isManagedByParent && (
              <div className="inline-flex items-center gap-1 rounded-full border border-[#100d0c]/12 bg-[#ece0d8]/70 p-1 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setUserAmazonRegion("ES")}
                  className={`rounded-full px-2.5 py-1 transition-colors ${
                    region === "ES"
                      ? "bg-[#100d0c] text-[#ece0d8]"
                      : "text-[#100d0c]/70 hover:text-[#100d0c]"
                  }`}
                >
                  🇪🇸 ES
                </button>
                <button
                  type="button"
                  onClick={() => setUserAmazonRegion("US")}
                  className={`rounded-full px-2.5 py-1 transition-colors ${
                    region === "US"
                      ? "bg-[#100d0c] text-[#ece0d8]"
                      : "text-[#100d0c]/70 hover:text-[#100d0c]"
                  }`}
                >
                  🌎 US·LATAM
                </button>
              </div>
            )}
          </div>

          {/* STRICT HYBRID MODE: Live EUR price, strikethrough, discount & stock ONLY in ES + live */}
          {showLivePriceBlock && (
            <div className="mt-3 flex flex-wrap items-baseline gap-2.5 rounded-xl border border-emerald-900/12 bg-emerald-50/40 px-3.5 py-2.5">
              <span className="text-2xl font-black tracking-tight text-[#100d0c]">
                {effectivePriceDisplay}
              </span>
              {effectiveListPrice && effectiveListPrice !== effectivePriceDisplay && (
                <span className="text-sm font-semibold text-[#100d0c]/45 line-through">
                  {effectiveListPrice}
                </span>
              )}
              {typeof effectiveSavingsPct === "number" && effectiveSavingsPct > 0 && (
                <span className="inline-flex rounded-full bg-emerald-600 px-2.5 py-0.5 font-mono text-xs font-black text-white">
                  -{effectiveSavingsPct}%
                </span>
              )}
              {effectiveInStock && !effectiveOutOfStock && (
                <span className="ml-auto text-xs font-bold text-emerald-700">
                  ✓ En stock en Amazon.es
                </span>
              )}
            </div>
          )}

          {/* Out-of-stock amber alert + automatic in-stock alternatives via SearchItems */}
          {isEsLive && effectiveOutOfStock && (
            <div className="mt-3 rounded-2xl border border-amber-500/40 bg-amber-50 p-3.5">
              <p className="text-xs font-black text-amber-900">
                ⚠️ Temporalmente sin stock en Amazon España
              </p>
              {inStockAlternatives.length > 0 && (
                <div className="mt-2.5 space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-amber-800/80">
                    Alternativas disponibles en stock ahora mismo:
                  </p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {inStockAlternatives.map((alt) => (
                      <a
                        key={alt.asin}
                        href={alt.detail_page_url || "#"}
                        target="_blank"
                        rel="nofollow sponsored noopener noreferrer"
                        className="flex items-center gap-2.5 rounded-xl border border-amber-300/60 bg-white p-2.5 transition-colors hover:border-[#c8101a]"
                      >
                        {(alt.image_medium_url || alt.image_large_url) && (
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-[#100d0c]/10 bg-white p-1">
                            <img
                              src={alt.image_medium_url || alt.image_large_url || ""}
                              alt={alt.title || "Alternativa en stock"}
                              loading="lazy"
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-2 text-xs font-bold text-[#100d0c]">
                            {alt.title || alt.asin}
                          </p>
                          <div className="mt-1 flex items-center gap-2">
                            {alt.price_display && (
                              <span className="text-xs font-black text-[#c8101a]">
                                {alt.price_display}
                              </span>
                            )}
                            <span className="text-[10px] font-bold text-emerald-700">
                              ✓ En stock
                            </span>
                          </div>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Interactive GetVariations selector when variations.length > 1 */}
          {isEsLive && variations.length > 1 && (
            <div className="mt-3 rounded-xl border border-[#100d0c]/10 bg-[#faf5f2] p-3">
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#100d0c]/65">
                {variationDimensions.length > 0
                  ? `Opciones disponibles (${variationDimensions.join(" / ")})`
                  : "Variantes disponibles en Amazon.es"}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {variations.slice(0, 8).map((v) => {
                  const isSelected =
                    (selectedVariationAsin || liveItem?.asin) === v.asin;
                  return (
                    <button
                      key={v.asin}
                      type="button"
                      onClick={() => setSelectedVariationAsin(v.asin)}
                      className={`rounded-full border px-3 py-1 text-xs font-bold transition-colors ${
                        isSelected
                          ? "border-[#c8101a] bg-[#c8101a] text-white"
                          : "border-[#100d0c]/15 bg-white text-[#100d0c] hover:border-[#c8101a]"
                      }`}
                    >
                      <span>{v.label}</span>
                      {v.price_display && (
                        <span className="ml-1.5 opacity-85">· {v.price_display}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {product.keySpecs && product.keySpecs.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {product.keySpecs.map((spec, idx) => (
            <span
              key={idx}
              className="rounded-lg border border-[#100d0c]/10 bg-[#faf5f2] px-2.5 py-1 font-mono text-xs text-[#100d0c]/85"
            >
              {spec}
            </span>
          ))}
        </div>
      )}

      <p className="mt-4 text-[15px] leading-relaxed text-[#100d0c]/85">{product.analysis}</p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-emerald-900/10 bg-emerald-50/60 p-4">
          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-900">
            Puntos fuertes
          </p>
          <ul className="mt-2 space-y-1.5 text-sm text-[#100d0c]/85">
            {(product.pros || []).map((pro, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-0.5 font-black text-emerald-700">+</span>
                <span>{pro}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-[#c8101a]/15 bg-[#c8101a]/[0.04] p-4">
          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#c8101a]">
            A tener en cuenta
          </p>
          <ul className="mt-2 space-y-1.5 text-sm text-[#100d0c]/85">
            {(product.cons || []).map((con, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-0.5 font-black text-[#c8101a]">−</span>
                <span>{con}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#100d0c]/10 pt-4">
        <div className="space-y-0.5">
          <span className="block text-xs font-semibold text-[#100d0c]/60">
            Enlace verificado de afiliado Amazon · Sin coste extra para ti
          </span>
          {showLivePriceBlock && fetchedLabel && (
            <span className="block font-mono text-[10px] text-[#100d0c]/50">
              Precio y disponibilidad en Amazon.es actualizados el {fetchedLabel} (pueden variar).
            </span>
          )}
        </div>
        <AmazonButton
          queryES={product.queryES}
          queryUS={product.queryUS}
          asinES={product.asinES}
          asinUS={product.asinUS}
          liveUrl={effectiveLiveUrl}
          regionOverride={region}
          label={
            region === "ES"
              ? "Ver oferta en Amazon España"
              : "Ver oferta en Amazon USA/Latam"
          }
        />
      </div>
    </article>
  );
}
