import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Aviso de Afiliados de Amazon — ${SITE_DOMAIN}`,
  description:
    "Declaración de transparencia y participación en el Programa de Afiliados de Amazon de MiApiario.com.",
  alternates: { canonical: `${SITE_URL}/aviso-afiliados-amazon/` },
};

export default function AvisoAfiliadosAmazonPage() {
  return (
    <section className="pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl">
        <div className="space-y-6 rounded-[2rem] border border-[#100d0c]/12 bg-white p-5 sm:p-10 break-words">
        <h1 className="text-3xl font-black tracking-tight text-[#100d0c] sm:text-4xl">
          Aviso de Afiliados de Amazon
        </h1>
        <p className="rounded-2xl border-l-4 border-[#c8101a] bg-[#f5ede8] p-5 text-[16px] font-bold text-[#100d0c]">
          En calidad de Afiliado de Amazon, {SITE_DOMAIN} obtiene ingresos por las compras adscritas
          que cumplen los requisitos aplicables.
        </p>
        <p className="text-[16px] leading-relaxed text-[#100d0c]/85">
          <strong>{SITE_DOMAIN}</strong>, propiedad de <strong>{LEGAL_OWNER.name}</strong> (
          {LEGAL_OWNER.address} ·{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#0a2a9c] underline">
            {LEGAL_OWNER.email}
          </a>
          ), participa en el Programa de Afiliados de Amazon EU (España, <code>amazon.es</code>) y
          en Amazon Services LLC Associates Program (Estados Unidos y Latinoamérica,{" "}
          <code>amazon.com</code>).
        </p>
        <p className="text-[16px] leading-relaxed text-[#100d0c]/85">
          Cuando haces clic en un botón o enlace de recomendación hacia Amazon y realizas una compra
          válida, podemos recibir una pequeña comisión publicitaria sin que ello incremente en
          absoluto el precio que pagas. Todos los enlaces salientes comerciales están debidamente
          etiquetados con el atributo <code>rel=&quot;nofollow sponsored&quot;</code> conforme a las
          directrices oficiales de Google y del Acuerdo Operativo de Amazon.
        </p>
        <p className="text-sm text-[#100d0c]/75">
          Amazon y el logotipo de Amazon son marcas registradas de Amazon.com, Inc. o de sus
          filiales. Conoce nuestra{" "}
          <Link href="/sobre-nosotros/" className="font-bold text-[#c8101a] underline">
            metodología editorial independiente
          </Link>
          .
        </p>
      </div>
      </div>
    </section>
  );
}
