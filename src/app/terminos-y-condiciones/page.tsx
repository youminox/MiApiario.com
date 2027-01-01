import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Términos y Condiciones — ${SITE_DOMAIN}`,
  description:
    "Términos y condiciones de uso de MiApiario.com, titularidad de CARLOS EDEN LINGAN BORJA.",
  alternates: { canonical: `${SITE_URL}/terminos-y-condiciones/` },
};

export default function TerminosYCondicionesPage() {
  return (
    <section className="pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl">
        <div className="space-y-6 rounded-[2rem] border border-[#100d0c]/12 bg-white p-5 sm:p-10 break-words">
        <h1 className="text-3xl font-black tracking-tight text-[#100d0c] sm:text-4xl">
          Términos y Condiciones de Uso
        </h1>
        <p className="text-[16px] leading-relaxed text-[#100d0c]/85">
          El acceso y uso del sitio web <strong>{SITE_DOMAIN}</strong>, titularidad de{" "}
          <strong>{LEGAL_OWNER.name}</strong> (domiciliado en {LEGAL_OWNER.address}, correo{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#0a2a9c] underline">
            {LEGAL_OWNER.email}
          </a>
          ), implica la aceptación plena de las presentes condiciones.
        </p>

        <h2 className="text-xl font-black text-[#100d0c]">1. Carácter informativo y educativo</h2>
        <p className="text-[16px] leading-relaxed text-[#100d0c]/85">
          Los cálculos de inversión, producción y rentabilidad apícola, así como las guías de manejo
          sanitario, normativas y reseñas de equipamiento, tienen finalidad estrictamente
          orientativa y divulgativa. Los rendimientos reales de miel dependen del clima, la flora
          local, la genética de las colonias y el cumplimiento de la normativa veterinaria vigente
          en cada país o comunidad autónoma.
        </p>

        <h2 className="text-xl font-black text-[#100d0c]">
          2. Enlaces externos y disponibilidad de precios
        </h2>
        <p className="text-[16px] leading-relaxed text-[#100d0c]/85">
          {SITE_DOMAIN} no vende productos directamente ni gestiona pedidos o garantías. Los
          precios, existencias y condiciones de envío corresponden exclusivamente a Amazon y sus
          vendedores en el momento de la compra. Revisa nuestro{" "}
          <Link href="/aviso-afiliados-amazon/" className="font-bold text-[#c8101a] underline">
            Aviso de Afiliados de Amazon
          </Link>
          .
        </p>

        <h2 className="text-xl font-black text-[#100d0c]">3. Propiedad intelectual</h2>
        <p className="text-[16px] leading-relaxed text-[#100d0c]/85">
          Todos los textos, herramientas interactivas, tablas comparativas y elementos gráficos de{" "}
          {SITE_DOMAIN} pertenecen a <strong>{LEGAL_OWNER.name}</strong>. Queda prohibida su
          reproducción total o parcial sin autorización expresa por escrito.
        </p>
      </div>
      </div>
    </section>
  );
}
