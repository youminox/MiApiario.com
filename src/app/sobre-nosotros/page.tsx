import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Sobre Nosotros y Metodología Editorial — ${SITE_DOMAIN}`,
  description:
    "Conoce cómo investigamos, comparamos y evaluamos colmenas, extractores eléctricos, trajes ventilados y equipos de apicultura en MiApiario.com.",
  alternates: { canonical: `${SITE_URL}/sobre-nosotros/` },
};

export default function SobreNosotrosPage() {
  return (
    <section className="pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-8">
        <div className="rounded-[2.25rem] bg-[#100d0c] p-7 text-[#ece0d8] sm:p-11">
          <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
            Metodología Editorial E-E-A-T
          </span>
          <h1 className="mt-4 text-3xl font-black tracking-[-0.045em] text-white sm:text-5xl">
            Cómo investigamos y evaluamos equipos en {SITE_DOMAIN}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#ece0d8]/85">
            Nuestro compromiso es entregar información rigurosa, práctica y libre de ruido comercial
            para apicultores principiantes, semi-profesionales y emprendedores de la miel en España
            y Latinoamérica.
          </p>
        </div>

        <div className="rounded-[2rem] border border-[#100d0c]/12 bg-white p-7 sm:p-9 space-y-5">
          <h2 className="text-2xl font-black text-[#100d0c]">
            1. Criterios técnicos reales de evaluación
          </h2>
          <p className="text-[16px] leading-relaxed text-[#100d0c]/85">
            Antes de incluir una colmena, extractor centrífugo, traje ventilado o sublimador en
            nuestras tablas comparativas, contrastamos sus especificaciones críticas: grado de acero
            inoxidable alimentario (304 frente a 201), compatibilidad real con cuadros Langstroth,
            Dadant o Layens, densidad y grosor de malla antiapicaduras, potencia real de motores
            (120W–250W en 220V/110V) y disponibilidad de repuestos en Amazon España y Amazon USA.
          </p>

          <h2 className="text-2xl font-black text-[#100d0c] pt-2">
            2. Enfoque de rentabilidad y sanidad responsable
          </h2>
          <p className="text-[16px] leading-relaxed text-[#100d0c]/85">
            Cada guía económica y nuestra{" "}
            <Link href="/calculadora/" className="font-bold text-[#c8101a] underline">
              Calculadora de Rentabilidad Apícola
            </Link>{" "}
            contemplan tanto la inversión inicial como costes que muchos principiantes pasan por
            alto: mortalidad invernal estimada, doble ciclo anual sanitario contra{" "}
            <em>Varroa destructor</em>, alimentación de respaldo y envases homologados.
          </p>

          <h2 className="text-2xl font-black text-[#100d0c] pt-2">
            3. Titularidad e independencia editorial
          </h2>
          <p className="text-[16px] leading-relaxed text-[#100d0c]/85">
            {SITE_DOMAIN} es propiedad de{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-black text-[#100d0c] underline decoration-[#c8101a]">
              {LEGAL_OWNER.name}
            </Link>
            , domiciliado en {LEGAL_OWNER.address}. La web se financia mediante enlaces de afiliado
            de Amazon y publicidad contextual, sin aceptar pagos de marcas a cambio de alterar
            veredictos ni ocultar desventajas reales. Contacto directo:{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#0a2a9c] underline">
              {LEGAL_OWNER.email}
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
