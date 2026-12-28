import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `CARLOS EDEN LINGAN BORJA (Charlie Lingan) — Propietario de ${SITE_DOMAIN}`,
  description:
    "Conoce a CARLOS EDEN LINGAN BORJA (Charlie Lingan), propietario legal, fundador y responsable editorial de MiApiario.com, nuestra misión en apicultura, trayectoria empresarial y contacto directo.",
  alternates: { canonical: `${SITE_URL}/carlos-eden-lingan-borja/` },
};

export default function CarlosEdenLinganBorjaPage() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: `${SITE_URL}/carlos-eden-lingan-borja/`,
    inLanguage: "es",
    mainEntity: {
      "@type": "Person",
      name: LEGAL_OWNER.name,
      alternateName: "Charlie Lingan",
      jobTitle: "Fundador, Propietario Legal y Responsable Editorial",
      email: LEGAL_OWNER.email,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Lima",
        addressCountry: "PE",
      },
      sameAs: ["https://charlielingan.com"],
      worksFor: {
        "@type": "Organization",
        name: SITE_NAME,
        url: `${SITE_URL}/`,
      },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <section className="pb-20 pt-28 sm:pt-32">
        <div className="wrap max-w-4xl space-y-8">
          <div className="rounded-[2.25rem] bg-[#100d0c] p-7 text-[#ece0d8] shadow-lg sm:p-11">
            <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
              Transparencia Editorial · Propietario Legal
            </span>
            <h1 className="mt-4 text-3xl font-black tracking-[-0.045em] text-white sm:text-5xl">
              {LEGAL_OWNER.name}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#ece0d8]/85">
              Fundador, propietario legal y responsable editorial de <strong>{SITE_DOMAIN}</strong>,
              domiciliado en {LEGAL_OWNER.address}. Esta página acredita con total transparencia la
              titularidad del sitio conforme a las directrices de calidad E-E-A-T de Google, los
              estándares de Google AdSense y el Acuerdo Operativo de Amazon Afiliados.
            </p>
          </div>

          <div className="rounded-[2rem] border border-[#100d0c]/12 bg-white p-7 shadow-sm sm:p-9 space-y-5">
            <h2 className="text-2xl font-black tracking-tight text-[#100d0c] sm:text-3xl">
              Por qué Charlie Lingan creó {SITE_DOMAIN}
            </h2>
            <p className="text-[16px] leading-relaxed text-[#100d0c]/85">
              Soy <strong>{LEGAL_OWNER.name}</strong> (conocido profesionalmente como{" "}
              <strong>Charlie Lingan</strong>) y creé <strong>{SITE_DOMAIN}</strong> con un
              propósito claro y práctico: ofrecer una guía honesta en español para quienes desean
              iniciarse en la apicultura o transformar un colmenar pequeño en un negocio sostenible
              de producción de miel, sin cometer errores costosos al comprar equipo ni calcular mal
              su rentabilidad.
            </p>
            <p className="text-[16px] leading-relaxed text-[#100d0c]/85">
              Cuando das tus primeros pasos en el mundo de las abejas es fácil perderse entre
              colmenas Langstroth, Dadant o sistemas autodrenantes, extractores manuales frente a
              centrifugadoras eléctricas de acero inoxidable 304, grados de ventilación en trajes
              antiapicaduras o controles sanitarios contra la Varroa. Por eso construimos una
              calculadora financiera por número de colmenas y análisis honestos de equipos reales
              disponibles en Amazon España y Amazon USA/Latinoamérica.
            </p>
            <p className="text-[16px] leading-relaxed text-[#100d0c]/85">
              Puedes conocer más sobre mi labor digital, proyectos editoriales y trayectoria
              profesional en mi web oficial{" "}
              <a
                href="https://charlielingan.com"
                className="font-black text-[#c8101a] underline decoration-[#c8101a]/60 decoration-2 underline-offset-4 hover:text-[#100d0c]"
              >
                charlielingan.com
              </a>
              .
            </p>
          </div>

          <div className="rounded-[2rem] border border-[#100d0c]/12 bg-white p-7 shadow-sm sm:p-9 space-y-5">
            <h2 className="text-2xl font-black tracking-tight text-[#100d0c]">
              Trayectoria y Respaldo Empresarial
            </h2>
            <p className="text-[16px] leading-relaxed text-[#100d0c]/85">
              La dirección editorial y visión de negocio detrás de esta plataforma se apoyan en mi
              experiencia real gestionando operaciones digitales y comerciales propias a través de
              proyectos empresariales consolidados:
            </p>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-3xl border border-[#100d0c]/12 bg-[#f5ede8] p-5">
                <p className="text-lg font-black text-[#100d0c]">You Minox</p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#100d0c]/75">
                  Proyecto especializado en comercio electrónico, desarrollo de marca propia y
                  atención directa centrada en la satisfacción del comprador.
                </p>
              </div>
              <div className="rounded-3xl border border-[#100d0c]/12 bg-[#f5ede8] p-5">
                <p className="text-lg font-black text-[#100d0c]">Venzzio</p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#100d0c]/75">
                  Iniciativa comercial orientada a experiencia digital de alta conversión, curaduría
                  de catálogo y posicionamiento orgánico sostenible.
                </p>
              </div>
              <div className="rounded-3xl border border-[#100d0c]/12 bg-[#f5ede8] p-5">
                <p className="text-lg font-black text-[#100d0c]">Proflimsa</p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#100d0c]/75">
                  Operación empresarial vinculada a suministro técnico, estándares de calidad
                  operativa y gestión comercial continua.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-[2rem] border border-[#100d0c]/12 bg-[#f5ede8] p-7 sm:p-9 space-y-4">
            <h2 className="text-2xl font-black tracking-tight text-[#100d0c]">
              Contacto Directo con el Propietario
            </h2>
            <p className="text-[16px] leading-relaxed text-[#100d0c]/85">
              Si tienes dudas sobre alguna guía apícola, deseas proponer un equipo para analizar o
              necesitas realizar cualquier consulta editorial o legal, puedes escribirme directamente
              al correo electrónico{" "}
              <a
                href={`mailto:${LEGAL_OWNER.email}`}
                className="font-black text-[#0a2a9c] underline decoration-2 underline-offset-4 hover:text-[#c8101a]"
              >
                {LEGAL_OWNER.email}
              </a>
              .
            </p>
            <div className="flex flex-wrap gap-4 pt-2 text-sm font-black">
              <Link href="/calculadora/" className="text-[#c8101a] underline underline-offset-4">
                Abrir Calculadora de Rentabilidad Apícola →
              </Link>
              <Link href="/sobre-nosotros/" className="text-[#100d0c] underline underline-offset-4">
                Ver Metodología Editorial →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
