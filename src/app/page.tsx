import type { Metadata } from "next";
import Link from "next/link";
import {
  getFeaturedInformationalArticles,
  getFeaturedTransactionalArticlesWithImages,
  getPublishedArticleIndex,
} from "@/lib/articles";
import { CLUSTERS, LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";
import { SUBTYPE_LABELS } from "@/lib/types";
import RavelApiaryScrollFilm from "@/components/home/RavelApiaryScrollFilm";
import RavelApiaryShowcaseSection from "@/components/home/RavelApiaryShowcaseSection";
import AmazonHomeShowcase from "@/components/home/AmazonHomeShowcase";
import ApiaryProfitCalculator from "@/components/ApiaryProfitCalculator";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `${SITE_DOMAIN} — Guía de Apicultura, Calculadora de Rentabilidad y Equipos en Español`,
  description:
    "Iníciate en la apicultura y desarrolla un negocio rentable de producción de miel. Calculadora de inversión por colmenas y comparativas reales de colmenas Langstroth, extractores eléctricos, trajes ventilados y ahumadores en Amazon.",
  alternates: { canonical: `${SITE_URL}/` },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: `${SITE_URL}/`,
    title: `${SITE_DOMAIN} — Guía de Apicultura y Rentabilidad de Miel`,
    description:
      "Calcula inversión, mantenimiento y kilos de miel según tus colmenas. Comparativas técnicas reales de Hoover Hives, BeeCastle, Flow Hive, VEVOR, VIVO, Humble Bee y Dadant en Amazon.",
  },
};

const HOME_FAQS = [
  {
    q: "¿Cuánto cuesta empezar un apiario pequeño desde cero en España o Latinoamérica?",
    a: "Para arrancar con 3 colmenas Langstroth completas de madera encerada, 3 núcleos vivos con reina fecundada, un traje ventilado de triple capa (como Humble Bee 430), guantes de piel de cabra, ahumador inoxidable Dadant y un extractor manual de 3 cuadros con refractómetro ATC, la inversión realista se sitúa entre 1.150 y 1.550 € / USD.",
  },
  {
    q: "¿A partir de cuántas colmenas conviene comprar un extractor de miel eléctrico?",
    a: "Hasta 5 o 6 colmenas un extractor manual de 3 o 4 cuadros en acero inoxidable 304 resuelve la cosecha en una tarde. A partir de 8 a 10 colmenas, un extractor eléctrico convertible de 4/8 cuadros (como VEVOR 140W o VIVO BEE-V004E) reduce el tiempo de centrifugado en más de un 65 % y permite desopercular el siguiente lote mientras la máquina centrifuga.",
  },
  {
    q: "¿Cuántos kilos de miel produce una colmena al año y cuándo es rentable?",
    a: "En apicultura fija con una sola floración fuerte, una colmena bien manejada produce entre 18 y 25 kg de miel al año; con doble floración o trashumancia puede alcanzar 35 a 50 kg. La rentabilidad real depende del canal: vender miel pura en tarros de 500 g con marca propia suele triplicar el margen neto por kilo respecto a la venta a granel.",
  },
  {
    q: "¿Cuál es la humedad máxima de la miel para cosechar sin que fermente?",
    a: "Debes cosechar únicamente panales operculados al menos al 80 % y comprobar con un refractómetro de miel (ATC o digital ATAGO) que el porcentaje de agua esté por debajo del 18 %. Por encima del 18,6 % las levaduras osmotolerantes pueden fermentar la miel en el tarro.",
  },
];

export default function HomePage() {
  const published = getPublishedArticleIndex();
  const featuredWithPhotos = getFeaturedTransactionalArticlesWithImages(20);
  const featuredInfos = getFeaturedInformationalArticles(8);
  const publishedSlugs = published.map((a) => a.slug);

  const countByCluster = new Map<string, number>();
  for (const a of published) {
    countByCluster.set(a.cluster, (countByCluster.get(a.cluster) || 0) + 1);
  }

  const homeSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        alternateName: SITE_DOMAIN,
        inLanguage: "es",
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        founder: {
          "@type": "Person",
          name: LEGAL_OWNER.name,
          alternateName: LEGAL_OWNER.shortName,
          url: `${SITE_URL}/carlos-eden-lingan-borja/`,
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeSchema) }}
      />

      {/* 1. Ravel-Style Pinned Scroll-Scrubbed Apiary Film (700svh) + Fixed Progress Rail */}
      <RavelApiaryScrollFilm />

      {/* 2. Ravel-Style 2-Row Equipment Showcase + Self-Drawing Crimson Pollination Line */}
      <RavelApiaryShowcaseSection />

      {/* 3. Interactive Apiary Investment, Maintenance & Profitability Calculator */}
      <ApiaryProfitCalculator publishedSlugs={publishedSlugs} />

      {/* 3.5. Live Amazon ES Flagship Apiary Showcase */}
      <AmazonHomeShowcase publishedSlugs={publishedSlugs} />

      {/* 4. Mandatory Visual Gallery: EXCLUSIVELY the 20 Day-1 Transactional Articles with Real WebP Photos */}
      {featuredWithPhotos.length > 0 && (
        <section
          id="analisis-visuales"
          className="relative z-10 scroll-mt-24 bg-[#ece0d8] py-16 sm:py-24"
        >
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
                  Rankings y Equipos Estrella · Selección Visual
                </span>
                <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
                  Comparativas con foto real.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#100d0c]/80">
                  Los 20 análisis comerciales clave de nuestro catálogo apícola: rankings por
                  categoría y pruebas técnicas profundas de los modelos mejor valorados de Hoover
                  Hives, Flow Hive, BeeCastle, VEVOR, VIVO, Humble Bee, Ultra Breeze y Dadant en
                  Amazon España y USA/Latinoamérica.
                </p>
              </div>
              <Link href="/guias/" className="more">
                Explorar biblioteca completa
              </Link>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featuredWithPhotos.map((art) => (
                <Link
                  key={art.slug}
                  href={`/${art.slug}/`}
                  data-reveal="1"
                  className="group flex flex-col overflow-hidden rounded-[1.5rem] border border-[#100d0c]/12 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#c8101a]/50 hover:shadow-xl"
                >
                  <div className="aspect-[3/2] w-full overflow-hidden bg-[#e0d4ce]">
                    <img
                      src={art.image!}
                      alt={art.imageAlt || art.title}
                      width={art.imageWidth || 840}
                      height={art.imageHeight || 560}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <span className="inline-flex rounded-full bg-[#c8101a]/12 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#c8101a]">
                        {art.transactionalSubtype
                          ? SUBTYPE_LABELS[art.transactionalSubtype]
                          : "Comparativa"}
                      </span>
                      <h3 className="mt-2.5 text-base font-black leading-snug text-[#100d0c] group-hover:text-[#c8101a]">
                        {art.title}
                      </h3>
                    </div>
                    <p className="mt-3 text-xs font-bold text-[#0a2a9c]">Ver análisis y precios →</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. 7 Semantic Apiculture Clusters Explorer */}
      <section className="relative z-10 border-t border-[#100d0c]/10 bg-[#f6eee9] py-16 sm:py-24">
        <div className="wrap">
          <div className="max-w-2xl">
            <span className="inline-flex rounded-full bg-[#100d0c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#ece0d8]">
              Arquitectura Temática · 7 Categorías Especializadas
            </span>
            <h2 className="ravel-h mt-4 text-4xl sm:text-5xl">
              Explora tu colmenar por especialidad.
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CLUSTERS.map((c) => (
              <Link
                key={c.id}
                href={`/categoria/${c.id}/`}
                data-reveal="1"
                className="group flex flex-col justify-between rounded-[1.75rem] border border-[#100d0c]/12 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#c8101a]/50 hover:shadow-lg"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-3xl" aria-hidden="true">
                      {c.icon}
                    </span>
                    <span className="rounded-full bg-[#ece0d8] px-3 py-1 font-mono text-xs font-bold text-[#100d0c]">
                      {countByCluster.get(c.id) || 0} guías activas
                    </span>
                  </div>
                  <h3 className="mt-4 text-xl font-black tracking-tight text-[#100d0c] group-hover:text-[#c8101a]">
                    {c.shortName}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#100d0c]/75">{c.description}</p>
                </div>
                <p className="mt-4 font-mono text-[11px] font-bold text-[#7a4a00]">{c.badge}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Trending Informational Guides & Strategic FAQs */}
      <section className="relative z-10 bg-[#ece0d8] py-16 sm:py-24">
        <div className="wrap grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex rounded-full bg-[#0a2a9c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
              Tendencias en Apicultura y Negocio
            </span>
            <h2 className="ravel-h mt-4 text-3xl sm:text-5xl">
              Guías técnicas de manejo y producción.
            </h2>
            <div className="mt-7 grid gap-4 sm:grid-cols-2">
              {featuredInfos.map((info) => (
                <Link
                  key={info.slug}
                  href={`/${info.slug}/`}
                  className="group rounded-2xl border border-[#100d0c]/12 bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-[#0a2a9c]/50 hover:shadow-md"
                >
                  <span className="font-mono text-[10px] font-bold uppercase text-[#0a2a9c]">
                    Guía de Tendencia · {info.readTime}
                  </span>
                  <h3 className="mt-2 text-base font-black leading-snug text-[#100d0c] group-hover:text-[#c8101a]">
                    {info.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#100d0c]/75">
                    {info.metaDescription}
                  </p>
                </Link>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <span className="inline-flex rounded-full bg-[#7a4a00] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
              Dudas Clave al Empezar
            </span>
            <h2 className="ravel-h mt-4 text-3xl sm:text-4xl">Preguntas frecuentes.</h2>
            <div className="mt-6 space-y-3">
              {HOME_FAQS.map((f, i) => (
                <details
                  key={f.q}
                  open={i === 0}
                  className="group rounded-2xl border border-[#100d0c]/12 bg-white p-5"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-black text-[#100d0c]">
                    <span>{f.q}</span>
                    <span className="text-lg text-[#c8101a] group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-[#100d0c]/80">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
