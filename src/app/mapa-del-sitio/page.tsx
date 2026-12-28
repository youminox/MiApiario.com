import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedArticleIndex } from "@/lib/articles";
import { CLUSTERS, LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Mapa del Sitio — ${SITE_DOMAIN}`,
  description:
    "Índice HTML completo de categorías, herramienta interactiva y todas las guías y comparativas activas publicadas en MiApiario.com.",
  alternates: { canonical: `${SITE_URL}/mapa-del-sitio/` },
};

export default function MapaDelSitioPage() {
  const published = getPublishedArticleIndex();

  return (
    <section className="pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-5xl space-y-10">
        <div className="rounded-[2rem] bg-[#100d0c] p-7 text-[#ece0d8] sm:p-10">
          <h1 className="text-3xl font-black tracking-tight text-white sm:text-5xl">
            Mapa del Sitio — {SITE_DOMAIN}
          </h1>
          <p className="mt-3 text-base text-[#ece0d8]/80">
            Acceso directo a todas las páginas institucionales, categorías apícolas y{" "}
            <strong>{published.length}</strong> guías y comparativas actualmente activas e
            indexables.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-[#100d0c]/12 bg-white p-6">
            <h2 className="text-xl font-black text-[#100d0c]">Páginas Principales y Legales</h2>
            <ul className="mt-4 space-y-2 text-sm">
              <li><Link href="/" className="font-bold text-[#c8101a] hover:underline">Inicio — {SITE_DOMAIN}</Link></li>
              <li><Link href="/calculadora/" className="font-bold text-[#0a2a9c] hover:underline">Calculadora de Inversión y Rentabilidad Apícola</Link></li>
              <li><Link href="/guias/" className="hover:underline">Biblioteca de Guías y Comparativas</Link></li>
              <li><Link href="/carlos-eden-lingan-borja/" className="hover:underline">Propietario Legal — {LEGAL_OWNER.name}</Link></li>
              <li><Link href="/sobre-nosotros/" className="hover:underline">Sobre Nosotros y Metodología</Link></li>
              <li><Link href="/aviso-afiliados-amazon/" className="hover:underline">Aviso de Afiliados de Amazon</Link></li>
              <li><Link href="/politica-de-privacidad/" className="hover:underline">Política de Privacidad</Link></li>
              <li><Link href="/terminos-y-condiciones/" className="hover:underline">Términos y Condiciones</Link></li>
              <li><Link href="/aviso-legal/" className="hover:underline">Aviso Legal y Contacto</Link></li>
            </ul>
          </div>

          <div className="rounded-3xl border border-[#100d0c]/12 bg-white p-6">
            <h2 className="text-xl font-black text-[#100d0c]">Categorías Temáticas (7 Clusters)</h2>
            <ul className="mt-4 space-y-2 text-sm">
              {CLUSTERS.map((c) => (
                <li key={c.id}>
                  <Link href={`/categoria/${c.id}/`} className="hover:text-[#c8101a] hover:underline">
                    {c.icon} {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="space-y-8">
          {CLUSTERS.map((cluster) => {
            const items = published.filter((a) => a.cluster === cluster.id);
            if (items.length === 0) return null;
            return (
              <div
                key={cluster.id}
                className="rounded-3xl border border-[#100d0c]/12 bg-white p-6"
              >
                <h2 className="text-xl font-black text-[#100d0c]">
                  {cluster.icon} {cluster.name} ({items.length})
                </h2>
                <ul className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                  {items.map((art) => (
                    <li key={art.slug}>
                      <Link
                        href={`/${art.slug}/`}
                        className="text-[#100d0c]/85 hover:text-[#c8101a] hover:underline"
                      >
                        {art.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
