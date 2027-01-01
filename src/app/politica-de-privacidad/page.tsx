import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Política de Privacidad — ${SITE_DOMAIN}`,
  description:
    "Política de privacidad y tratamiento de datos personales de MiApiario.com, propiedad de CARLOS EDEN LINGAN BORJA.",
  alternates: { canonical: `${SITE_URL}/politica-de-privacidad/` },
};

export default function PoliticaDePrivacidadPage() {
  return (
    <section className="pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl">
        <div className="space-y-6 rounded-[2rem] border border-[#100d0c]/12 bg-white p-5 sm:p-10 break-words">
        <h1 className="text-3xl font-black tracking-tight text-[#100d0c] sm:text-4xl">
          Política de Privacidad
        </h1>
        <p className="text-sm text-[#100d0c]/65">Última actualización: diciembre de 2026</p>

        <p className="text-[16px] leading-relaxed text-[#100d0c]/85">
          El presente sitio web, <strong>{SITE_DOMAIN}</strong>, es propiedad de{" "}
          <strong>{LEGAL_OWNER.name}</strong>, domiciliado en {LEGAL_OWNER.address}, con correo
          electrónico de contacto{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#0a2a9c] underline">
            {LEGAL_OWNER.email}
          </a>
          .
        </p>

        <h2 className="text-xl font-black text-[#100d0c]">1. Datos recopilados y finalidad</h2>
        <p className="text-[16px] leading-relaxed text-[#100d0c]/85">
          Navegar por {SITE_DOMAIN} y utilizar nuestra Calculadora de Rentabilidad Apícola no
          requiere registro previo. Si utilizas voluntariamente nuestro asistente de chat en línea,
          se almacena un identificador anónimo de sesión y los mensajes enviados con la única
          finalidad de responder tus consultas sobre apicultura y mejorar la calidad de las guías.
        </p>

        <h2 className="text-xl font-black text-[#100d0c]">
          2. Cookies, Google AdSense y Amazon Afiliados
        </h2>
        <p className="text-[16px] leading-relaxed text-[#100d0c]/85">
          Este sitio puede emplear cookies técnicas de preferencia regional (España o
          USA/Latinoamérica), así como cookies de terceros suministradas por Google AdSense para
          mostrar publicidad relevante y por el Programa de Afiliados de Amazon cuando haces clic
          en un enlace comercial saliente. Puedes gestionar o desactivar cookies desde la
          configuración de tu navegador.
        </p>

        <h2 className="text-xl font-black text-[#100d0c]">3. Derechos del usuario</h2>
        <p className="text-[16px] leading-relaxed text-[#100d0c]/85">
          Puedes ejercer en cualquier momento tus derechos de acceso, rectificación, supresión o
          limitación escribiendo directamente a{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#0a2a9c] underline">
            {LEGAL_OWNER.email}
          </a>
          . Consulta también la página oficial del titular{" "}
          <Link href="/carlos-eden-lingan-borja/" className="font-bold text-[#c8101a] underline">
            {LEGAL_OWNER.name}
          </Link>
          .
        </p>
      </div>
      </div>
    </section>
  );
}
