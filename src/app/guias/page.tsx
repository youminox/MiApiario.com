import type { Metadata } from "next";
import ClusterHubView from "@/components/ClusterHubView";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Todas las Guías de Apicultura y Comparativas de Equipos — ${SITE_DOMAIN}`,
  description:
    "Biblioteca completa de análisis reales de colmenas, extractores eléctricos, trajes ventilados, ahumadores, sanidad antivarroa y guías rentables de producción de miel.",
  alternates: { canonical: `${SITE_URL}/guias/` },
};

export default function GuiasPage() {
  const articles = getPublishedArticleIndex().sort((a, b) => {
    if (a.requiresImage !== b.requiresImage) return a.requiresImage ? -1 : 1;
    if (a.type !== b.type) return a.type === "transactional" ? -1 : 1;
    return b.releaseAt.localeCompare(a.releaseAt);
  });

  return (
    <ClusterHubView
      title="Todas las Guías y Comparativas de Apicultura"
      badge="Biblioteca Editorial Activa · Amazon ES y US"
      description="Explora nuestros rankings comerciales, reseñas individuales de modelos reales en Amazon y guías técnicas sobre temporadas de floración, control de Varroa, humedad de la miel y rentabilidad por colmena."
      articles={articles}
      currentPage={1}
      basePath="/guias"
    />
  );
}
