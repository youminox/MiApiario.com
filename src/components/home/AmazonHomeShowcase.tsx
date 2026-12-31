"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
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
  type AmazonBundleResult,
  type AmazonLiveItem,
} from "@/lib/amazon-creators-client";

interface FlagshipApiaryProduct {
  id: string;
  badge: string;
  icon: string;
  name: string;
  subtitle: string;
  spec: string;
  queryES: string;
  queryUS: string;
  guideSlug: string;
}

const FLAGSHIP_PRODUCTS: FlagshipApiaryProduct[] = [
  {
    id: "traje-ventilado",
    badge: "Protección Antiaguijón",
    icon: "🦺",
    name: "Traje de Apicultor Ventilado Triple Capa",
    subtitle: "Malla transpirable 3D con velo desmontable para trabajar sin calor en verano.",
    spec: "Malla 3 capas · Cremalleras latón",
    queryES: "traje apicultor ventilado",
    queryUS: "Humble Bee 430 ventilated beekeeping suit",
    guideSlug: "humble-bee-430-traje-apicultor-ventilado",
  },
  {
    id: "ahumador-inox",
    badge: "Manejo Seguro",
    icon: "💨",
    name: "Ahumador de Acero Inoxidable con Escudo",
    subtitle: "Fuelle reforzado y rejilla térmica protectora para humo frío y continuo.",
    spec: "Acero inox · Escudo antiquemaduras",
    queryES: "ahumador apicultura acero inoxidable",
    queryUS: "Dadant M00927 stainless steel bee smoker",
    guideSlug: "dadant-m00927-ahumador-profesional-acero-inoxidable",
  },
  {
    id: "extractor-miel",
    badge: "Cosecha de Miel",
    icon: "🍯",
    name: "Extractor de Miel Centrífugo Inox 304",
    subtitle: "Tambor alimentario de alta estabilidad para vaciar cuadros sin romper panales.",
    spec: "Inox 304 · Válvula guillotina",
    queryES: "extractor miel acero inoxidable",
    queryUS: "VEVOR stainless steel honey extractor",
    guideSlug: "vevor-extractor-miel-electrico-4-8-cuadros",
  },
  {
    id: "kit-herramientas",
    badge: "Imprescindible Colmenar",
    icon: "🧰",
    name: "Kit de Herramientas de Colmena Completo",
    subtitle: "Palanca en J, cepillo de cerdas suaves, peine desoperculador y atrapa-reinas.",
    spec: "Acero inox · Kit iniciación completo",
    queryES: "kit herramientas apicultura colmena",
    queryUS: "BeeCastle beekeeping hive tool kit",
    guideSlug: "beecastle-kit-herramientas-apicultura-16-piezas",
  },
];

export default function AmazonHomeShowcase({
  publishedSlugs,
}: {
  publishedSlugs: string[];
}) {
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [bundle, setBundle] = useState<AmazonBundleResult | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const publishedSet = useMemo(() => new Set(publishedSlugs), [publishedSlugs]);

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

  useEffect(() => {
    if (region !== "ES") return;
    let active = true;
    fetchAmazonCreatorsBundle({
      searchQueries: FLAGSHIP_PRODUCTS.map((p) => p.queryES),
    }).then((res) => {
      if (active) setBundle(res);
    });
    return () => {
      active = false;
    };
  }, [region]);

  const hasLivePrices = useMemo(() => {
    if (region !== "ES" || !bundle?.live) return false;
    return FLAGSHIP_PRODUCTS.some((p) => {
      const first = bundle.searches[p.queryES]?.[0];
      return Boolean(first?.price_display);
    });
  }, [region, bundle]);

  const latestFetchedAt = useMemo(() => {
    if (!hasLivePrices || !bundle) return "";
    for (const p of FLAGSHIP_PRODUCTS) {
      const first = bundle.searches[p.queryES]?.[0];
      if (first?.fetched_at) return formatFetchedAt(first.fetched_at);
    }
    return "";
  }, [hasLivePrices, bundle]);

  return (
    <section
      id="vitrina-amazon"
      className="relative z-10 border-t border-[#100d0c]/10 bg-[#f6eee9] py-16 sm:py-24"
    >
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex rounded-full bg-[#100d0c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#ece0d8]">
              Vitrina Apícola · Equipamiento Estrella en Amazon
            </span>
            <h2 className="ravel-h mt-4 text-4xl sm:text-5xl">
              Los 4 básicos para abrir tu colmenar.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#100d0c]/80">
              Selección verificada de protección ventilada, ahumador inoxidable, extracción
              alimentaria y herramientas esenciales de manejo con enlace directo a Amazon.
            </p>
          </div>

          <div className="inline-flex items-center gap-1 rounded-full border border-[#100d0c]/15 bg-white p-1 text-xs font-bold shadow-xs">
            <button
              type="button"
              onClick={() => setUserAmazonRegion("ES")}
              className={`rounded-full px-3 py-1.5 transition-colors ${
                region === "ES"
                  ? "bg-[#100d0c] text-[#ece0d8]"
                  : "text-[#100d0c]/70 hover:text-[#100d0c]"
              }`}
            >
              🇪🇸 Amazon ES
            </button>
            <button
              type="button"
              onClick={() => setUserAmazonRegion("US")}
              className={`rounded-full px-3 py-1.5 transition-colors ${
                region === "US"
                  ? "bg-[#100d0c] text-[#ece0d8]"
                  : "text-[#100d0c]/70 hover:text-[#100d0c]"
              }`}
            >
              🌎 US · Latam
            </button>
          </div>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FLAGSHIP_PRODUCTS.map((prod) => {
            const hits: AmazonLiveItem[] =
              region === "ES" && bundle?.live ? bundle.searches[prod.queryES] || [] : [];
            const liveItem = hits[0] || null;
            const altInStock = hits.find(
              (h) => h.in_stock && !h.is_out_of_stock && h.asin !== liveItem?.asin
            );

            const isEsLive = region === "ES" && Boolean(liveItem);
            const imgUrl = isEsLive
              ? liveItem?.image_large_url || liveItem?.image_medium_url || null
              : null;
            const showPrice = isEsLive && Boolean(liveItem?.price_display);

            return (
              <article
                key={prod.id}
                className="group flex flex-col justify-between overflow-hidden rounded-[1.75rem] border border-[#100d0c]/12 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#c8101a]/45 hover:shadow-xl"
              >
                <div>
                  {imgUrl && !failedImages[prod.id] ? (
                    <a
                      href={liveItem?.detail_page_url || "#"}
                      target="_blank"
                      rel="nofollow sponsored noopener noreferrer"
                      className="flex h-44 w-full items-center justify-center rounded-2xl border border-[#100d0c]/10 bg-white p-3"
                    >
                      <img
                        src={imgUrl}
                        alt={liveItem?.title || prod.name}
                        loading="lazy"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [prod.id]: true }))
                        }
                        className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
                      />
                    </a>
                  ) : (
                    <div className="flex h-36 w-full flex-col items-center justify-center rounded-2xl border border-[#100d0c]/10 bg-gradient-to-br from-[#faf5f2] to-[#ece0d8] p-4 text-center">
                      <span className="text-4xl" aria-hidden="true">
                        {prod.icon}
                      </span>
                      <span className="mt-2 rounded-full bg-white/90 px-3 py-0.5 font-mono text-[10px] font-bold text-[#7a4a00]">
                        {prod.spec}
                      </span>
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex rounded-full bg-[#c8101a]/10 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#c8101a]">
                      {prod.badge}
                    </span>
                    {showPrice && liveItem?.in_stock && !liveItem?.is_out_of_stock && (
                      <span className="inline-flex rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                        ✓ En stock
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2.5 text-lg font-black leading-snug text-[#100d0c]">
                    {prod.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#100d0c]/75">
                    {prod.subtitle}
                  </p>

                  {showPrice && liveItem && (
                    <div className="mt-3 flex flex-wrap items-baseline gap-2">
                      <span className="text-xl font-black text-[#100d0c]">
                        {liveItem.price_display}
                      </span>
                      {liveItem.list_price_display &&
                        liveItem.list_price_display !== liveItem.price_display && (
                          <span className="text-xs text-[#100d0c]/45 line-through">
                            {liveItem.list_price_display}
                          </span>
                        )}
                      {typeof liveItem.savings_percentage === "number" &&
                        liveItem.savings_percentage > 0 && (
                          <span className="rounded-full bg-emerald-600 px-2 py-0.5 font-mono text-[10px] font-black text-white">
                            -{liveItem.savings_percentage}%
                          </span>
                        )}
                    </div>
                  )}

                  {isEsLive && liveItem?.is_out_of_stock && (
                    <div className="mt-3 rounded-xl border border-amber-400/50 bg-amber-50 p-2.5 text-[11px] text-amber-900">
                      <p className="font-bold">⚠️ Temporalmente sin stock</p>
                      {altInStock?.detail_page_url && (
                        <a
                          href={altInStock.detail_page_url}
                          target="_blank"
                          rel="nofollow sponsored noopener noreferrer"
                          className="mt-1 inline-block font-bold text-[#c8101a] underline"
                        >
                          Ver alternativa en stock →
                        </a>
                      )}
                    </div>
                  )}
                </div>

                <div className="mt-4 space-y-2 border-t border-[#100d0c]/10 pt-4">
                  <AmazonButton
                    queryES={prod.queryES}
                    queryUS={prod.queryUS}
                    liveUrl={isEsLive ? liveItem?.detail_page_url : null}
                    regionOverride={region}
                    label={region === "ES" ? "Ver en Amazon.es" : "Ver en Amazon"}
                    compact
                    className="w-full"
                  />
                  {publishedSet.has(prod.guideSlug) && (
                    <Link
                      href={`/${prod.guideSlug}/`}
                      className="block text-center text-xs font-bold text-[#0a2a9c] hover:text-[#c8101a] hover:underline"
                    >
                      Leer análisis técnico →
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {hasLivePrices && latestFetchedAt && (
          <p className="mt-5 font-mono text-[11px] text-[#100d0c]/60">
            Precios y disponibilidad de Amazon España actualizados el {latestFetchedAt}. Como
            Afiliado de Amazon, MiApiario.com percibe ingresos por compras adscritas que cumplen
            los requisitos aplicables.
          </p>
        )}
      </div>
    </section>
  );
}
