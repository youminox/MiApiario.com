"use client";

import { useEffect, useMemo, useState } from "react";
import AmazonButton from "@/components/AmazonButton";
import AmazonProductCard from "@/components/AmazonProductCard";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  setUserAmazonRegion,
  type AmazonRegion,
} from "@/lib/amazon";
import {
  fetchAmazonCreatorsBundle,
  fetchAmazonVariations,
  formatFetchedAt,
  type AmazonBundleResult,
  type AmazonLiveItem,
  type AmazonLiveVariation,
} from "@/lib/amazon-creators-client";
import type { ArticleProduct } from "@/lib/types";

interface AmazonLiveComparisonBlockProps {
  products: ArticleProduct[];
  heading: string;
}

export default function AmazonLiveComparisonBlock({
  products,
  heading,
}: AmazonLiveComparisonBlockProps) {
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [bundle, setBundle] = useState<AmazonBundleResult | null>(null);
  const [extraVariations, setExtraVariations] = useState<{
    asin: string;
    dimensions: string[];
    variations: AmazonLiveVariation[];
  } | null>(null);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegion = (e: Event) => {
      const custom = e as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") {
        setRegion(custom.detail);
      }
    };
    window.addEventListener(REGION_EVENT, onRegion);
    return () => window.removeEventListener(REGION_EVENT, onRegion);
  }, []);

  const queryFingerprint = useMemo(
    () =>
      products
        .map((p) => `${p.asinES || ""}|${p.queryES || ""}`)
        .join(";;"),
    [products]
  );

  useEffect(() => {
    if (region !== "ES" || products.length === 0) return;
    let active = true;

    const asins = products
      .map((p) => p.asinES)
      .filter((a): a is string => Boolean(a));
    const searchQueries = products
      .map((p) => p.queryES)
      .filter((q): q is string => Boolean(q));
    const firstAsin = asins[0];

    fetchAmazonCreatorsBundle({
      asins,
      searchQueries,
      variationAsin: firstAsin,
    }).then((res) => {
      if (!active) return;
      setBundle(res);

      // If no preset ASIN was given but search resolved a live ASIN for product #1, fetch its variations
      if (res.live && !firstAsin && res.variations.length === 0) {
        const firstQuery = products[0]?.queryES;
        const firstHit = firstQuery ? res.searches[firstQuery]?.[0] : undefined;
        if (firstHit?.asin) {
          fetchAmazonVariations(firstHit.asin).then((vRes) => {
            if (!active || !vRes.live || vRes.variations.length <= 1) return;
            setExtraVariations({
              asin: firstHit.asin,
              dimensions: vRes.dimensions,
              variations: vRes.variations,
            });
          });
        }
      }
    });

    return () => {
      active = false;
    };
  }, [region, queryFingerprint, products]);

  const resolvedRows = useMemo(() => {
    const isEsLiveBundle = region === "ES" && Boolean(bundle?.live);

    return products.map((prod, idx) => {
      if (!isEsLiveBundle || !bundle) {
        return {
          product: prod,
          liveItem: null as AmazonLiveItem | null,
          alternatives: [] as AmazonLiveItem[],
          variations: [] as AmazonLiveVariation[],
          dimensions: [] as string[],
        };
      }

      const byAsin = prod.asinES
        ? bundle.items[prod.asinES.toUpperCase()] || null
        : null;
      const searchHits = prod.queryES ? bundle.searches[prod.queryES] || [] : [];
      const liveItem = byAsin || searchHits[0] || null;
      const alternatives = searchHits.filter(
        (it) => it.in_stock && !it.is_out_of_stock && it.asin !== liveItem?.asin
      );

      let variations: AmazonLiveVariation[] = [];
      let dimensions: string[] = [];
      if (idx === 0) {
        if (bundle.variations.length > 1) {
          variations = bundle.variations;
          dimensions = bundle.dimensions;
        } else if (
          extraVariations &&
          liveItem?.asin === extraVariations.asin &&
          extraVariations.variations.length > 1
        ) {
          variations = extraVariations.variations;
          dimensions = extraVariations.dimensions;
        }
      }

      return {
        product: prod,
        liveItem,
        alternatives,
        variations,
        dimensions,
      };
    });
  }, [region, bundle, products, extraVariations]);

  const hasAnyLiveEsPrice = useMemo(
    () =>
      region === "ES" &&
      resolvedRows.some((r) => Boolean(r.liveItem?.price_display)),
    [region, resolvedRows]
  );

  const latestFetchedAt = useMemo(() => {
    if (!hasAnyLiveEsPrice) return "";
    const firstTs = resolvedRows.find((r) => r.liveItem?.fetched_at)?.liveItem?.fetched_at;
    return formatFetchedAt(firstTs);
  }, [hasAnyLiveEsPrice, resolvedRows]);

  return (
    <section id="modelos-analizados" className="mt-12 scroll-mt-24 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h2 className="text-2xl font-black tracking-tight text-[#100d0c] sm:text-3xl">
            {heading}
          </h2>
          {hasAnyLiveEsPrice && (
            <p className="font-mono text-[11px] font-bold text-emerald-800">
              ● Precios y stock en vivo de Amazon España (EUR)
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* View Toggle: Tarjetas / Tabla Comparativa */}
          <div
            role="tablist"
            aria-label="Modo de visualización de productos"
            className="inline-flex items-center rounded-full border border-[#100d0c]/15 bg-white p-1 text-xs font-bold shadow-xs"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "cards"}
              onClick={() => setViewMode("cards")}
              className={`rounded-full px-3.5 py-1.5 transition-colors ${
                viewMode === "cards"
                  ? "bg-[#c8101a] text-white"
                  : "text-[#100d0c]/75 hover:text-[#100d0c]"
              }`}
            >
              Tarjetas
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "table"}
              onClick={() => setViewMode("table")}
              className={`rounded-full px-3.5 py-1.5 transition-colors ${
                viewMode === "table"
                  ? "bg-[#c8101a] text-white"
                  : "text-[#100d0c]/75 hover:text-[#100d0c]"
              }`}
            >
              Tabla Comparativa
            </button>
          </div>

          {/* Region Switcher */}
          <div className="inline-flex items-center gap-1 rounded-full border border-[#100d0c]/12 bg-[#f5ede8] p-1 text-[11px] font-bold">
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
        </div>
      </div>

      {viewMode === "cards" ? (
        <div className="space-y-5">
          {resolvedRows.map((row, idx) => (
            <AmazonProductCard
              key={`${row.product.name}-${idx}`}
              product={row.product}
              index={idx}
              liveItem={row.liveItem}
              liveAlternatives={row.alternatives}
              variations={row.variations}
              variationDimensions={row.dimensions}
              isManagedByParent
              regionOverride={region}
            />
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-[1.5rem] border border-[#100d0c]/15 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="bg-[#100d0c] text-[#ece0d8]">
                  <th className="px-4 py-3.5 font-mono text-xs uppercase tracking-wide">
                    Modelo
                  </th>
                  <th className="px-4 py-3.5 font-mono text-xs uppercase tracking-wide">
                    Ideal para
                  </th>
                  <th className="px-4 py-3.5 font-mono text-xs uppercase tracking-wide">
                    Especificación clave
                  </th>
                  {hasAnyLiveEsPrice && (
                    <th className="px-4 py-3.5 font-mono text-xs uppercase tracking-wide">
                      Precio Amazon.es
                    </th>
                  )}
                  <th className="px-4 py-3.5 text-right font-mono text-xs uppercase tracking-wide">
                    Enlace
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#100d0c]/10">
                {resolvedRows.map((row, idx) => {
                  const live = region === "ES" ? row.liveItem : null;
                  const img = live?.image_medium_url || live?.image_large_url || null;
                  const showPrice = Boolean(region === "ES" && live?.price_display);

                  return (
                    <tr key={`${row.product.name}-${idx}`} className="hover:bg-[#faf5f2]">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          {img ? (
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#100d0c]/10 bg-white p-1.5">
                              <img
                                src={img}
                                alt={live?.title || row.product.name}
                                loading="lazy"
                                className="max-h-full max-w-full object-contain"
                              />
                            </div>
                          ) : (
                            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#100d0c] font-mono text-xs font-bold text-[#ece0d8]">
                              #{idx + 1}
                            </span>
                          )}
                          <div>
                            {row.product.badge && (
                              <span className="mb-1 inline-flex rounded-full bg-[#c8101a]/10 px-2 py-0.5 text-[10px] font-bold text-[#c8101a]">
                                {row.product.badge}
                              </span>
                            )}
                            <p className="font-black text-[#100d0c]">{row.product.name}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs leading-relaxed text-[#100d0c]/80">
                        {row.product.bestFor}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-[#100d0c]/85">
                        {row.product.keySpecHighlight || row.product.keySpecs?.[0] || "—"}
                      </td>
                      {hasAnyLiveEsPrice && (
                        <td className="px-4 py-3.5">
                          {showPrice && live ? (
                            <div className="space-y-0.5">
                              <div className="flex flex-wrap items-baseline gap-1.5">
                                <span className="text-base font-black text-[#100d0c]">
                                  {live.price_display}
                                </span>
                                {live.list_price_display &&
                                  live.list_price_display !== live.price_display && (
                                    <span className="text-xs text-[#100d0c]/45 line-through">
                                      {live.list_price_display}
                                    </span>
                                  )}
                                {typeof live.savings_percentage === "number" &&
                                  live.savings_percentage > 0 && (
                                    <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 font-mono text-[10px] font-black text-white">
                                      -{live.savings_percentage}%
                                    </span>
                                  )}
                              </div>
                              {live.is_out_of_stock ? (
                                <span className="block text-[11px] font-bold text-amber-700">
                                  Temporalmente sin stock
                                </span>
                              ) : live.in_stock ? (
                                <span className="block text-[11px] font-bold text-emerald-700">
                                  ✓ En stock
                                </span>
                              ) : null}
                            </div>
                          ) : (
                            <span className="text-xs text-[#100d0c]/55">Consultar en Amazon</span>
                          )}
                        </td>
                      )}
                      <td className="px-4 py-3.5 text-right">
                        <AmazonButton
                          queryES={row.product.queryES}
                          queryUS={row.product.queryUS}
                          asinES={row.product.asinES}
                          asinUS={row.product.asinUS}
                          liveUrl={live?.detail_page_url}
                          regionOverride={region}
                          label="Ver en Amazon"
                          compact
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {hasAnyLiveEsPrice && latestFetchedAt && (
            <p className="border-t border-[#100d0c]/10 bg-[#faf5f2] px-4 py-2.5 font-mono text-[10px] text-[#100d0c]/60">
              Precios y disponibilidad en Amazon.es actualizados el {latestFetchedAt} (sujetos a
              cambios por Amazon).
            </p>
          )}
        </div>
      )}
    </section>
  );
}
