import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ClusterHubView from "@/components/ClusterHubView";
import { getPublishedArticleIndex } from "@/lib/articles";
import { ITEMS_PER_HUB_PAGE, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export function generateStaticParams() {
  const total = getPublishedArticleIndex().length;
  const pages = Math.max(1, Math.ceil(total / ITEMS_PER_HUB_PAGE));
  const out: { page: string }[] = [];
  for (let p = 2; p <= pages; p++) out.push({ page: String(p) });
  return out;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ page: string }>;
}): Promise<Metadata> {
  const { page } = await params;
  return {
    title: `Guías y Comparativas de Apicultura (Página ${page}) — ${SITE_DOMAIN}`,
    description:
      "Página de catálogo de análisis de equipamiento apícola, colmenas, extractores de miel y guías prácticas de manejo y rentabilidad.",
    alternates: { canonical: `${SITE_URL}/guias/pagina/${page}/` },
  };
}

export default async function GuiasPaginatedPage({
  params,
}: {
  params: Promise<{ page: string }>;
}) {
  const { page } = await params;
  const pageNum = Number(page);
  if (!Number.isInteger(pageNum) || pageNum < 1) notFound();

  const articles = getPublishedArticleIndex().sort((a, b) => {
    if (a.requiresImage !== b.requiresImage) return a.requiresImage ? -1 : 1;
    if (a.type !== b.type) return a.type === "transactional" ? -1 : 1;
    return b.releaseAt.localeCompare(a.releaseAt);
  });

  return (
    <ClusterHubView
      title="Todas las Guías y Comparativas de Apicultura"
      badge={`Biblioteca Editorial Activa · Página ${pageNum}`}
      description="Explora nuestros rankings comerciales, reseñas de productos reales de Amazon y manuales de manejo apícola."
      articles={articles}
      currentPage={pageNum}
      basePath="/guias"
    />
  );
}
