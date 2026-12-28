import type { Metadata } from "next";
import ApiaryProfitCalculator from "@/components/ApiaryProfitCalculator";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Calculadora de Inversión, Costos y Rentabilidad Apícola por Colmenas`,
  description:
    "Calcula gratis la inversión inicial, mantenimiento anual, kilos de miel, tarros de 500 g, beneficio neto y retorno según cuántas colmenas instales en tu apiario.",
  alternates: { canonical: `${SITE_URL}/calculadora/` },
};

export default function CalculadoraPage() {
  const publishedSlugs = getPublishedArticleIndex().map((a) => a.slug);
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: `Calculadora de Rentabilidad Apícola — ${SITE_DOMAIN}`,
    url: `${SITE_URL}/calculadora/`,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    inLanguage: "es",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <div className="pt-16">
        <ApiaryProfitCalculator publishedSlugs={publishedSlugs} />
      </div>
    </>
  );
}
