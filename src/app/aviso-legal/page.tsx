import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Aviso Legal y Contacto — ${SITE_DOMAIN}`,
  description:
    "Datos identificativos del propietario legal y canales de contacto directo de MiApiario.com.",
  alternates: { canonical: `${SITE_URL}/aviso-legal/` },
};

export default function AvisoLegalPage() {
  return (
    <section className="pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl">
        <div className="space-y-6 rounded-[2rem] border border-[#100d0c]/12 bg-white p-5 sm:p-10 break-words">
        <h1 className="text-3xl font-black tracking-tight text-[#100d0c] sm:text-4xl">
          Aviso Legal y Contacto
        </h1>
        <div className="rounded-2xl bg-[#f5ede8] p-6 text-sm leading-relaxed text-[#100d0c]">
          <p>
            <strong>Sitio web:</strong> {SITE_DOMAIN} ({SITE_URL})
          </p>
          <p>
            <strong>Titular y Propietario Legal:</strong>{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-black underline decoration-[#c8101a]">
              {LEGAL_OWNER.name}
            </Link>
          </p>
          <p>
            <strong>Domicilio:</strong> {LEGAL_OWNER.address}
          </p>
          <p>
            <strong>Correo electrónico de contacto:</strong>{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#0a2a9c] underline">
              {LEGAL_OWNER.email}
            </a>
          </p>
        </div>
        <p className="text-[16px] leading-relaxed text-[#100d0c]/85">
          Para cualquier consulta editorial, reporte de especificaciones de equipos apícolas,
          colaboraciones o ejercicio de derechos legales, puedes escribir directamente a{" "}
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
