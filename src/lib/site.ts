export const SITE_DOMAIN = "MiApiario.com";
export const SITE_NAME = "Mi Apiario";
export const SITE_URL = "https://miapiario.com";
export const SITE_TAGLINE =
  "Guía de Apicultura, Calculadora de Rentabilidad y Equipamiento Real para Producir Miel";
export const ADSENSE_CLIENT = "ca-pub-1070738569472471";
export const LAUNCH_DATE_ISO = "2026-12-28";
export const ITEMS_PER_HUB_PAGE = 24;

export const LEGAL_OWNER = {
  name: "CARLOS EDEN LINGAN BORJA",
  shortName: "Charlie Lingan",
  address: "Lima, Peru",
  email: "info@charlielingan.com",
  officialUrl: "https://charlielingan.com",
  domain: SITE_DOMAIN,
  url: SITE_URL,
};

export interface ClusterMeta {
  id: string;
  name: string;
  shortName: string;
  icon: string;
  badge: string;
  accent: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
}

export const CLUSTERS: ClusterMeta[] = [
  {
    id: "colmenas-nucleos-cuadros",
    name: "Colmenas Langstroth, Autodrenantes, Núcleos y Cera",
    shortName: "Colmenas y Núcleos",
    icon: "🐝",
    badge: "Hoover Hives · BeeCastle · Flow Hive 2+ · Mann Lake · VEVOR · Lyson",
    accent: "#7a4a00",
    description:
      "Comparativas y análisis reales de colmenas Langstroth de 8 y 10 cuadros en madera encerada, Flow Hive autodrenantes, colmenas de poliestireno Lyson, núcleos de 5 cuadros, láminas de cera estampada, fondos sanitarios y excluidores de reina.",
    seoTitle: "Colmenas Langstroth, Flow Hive, Núcleos y Cuadros de Apicultura",
    seoDescription:
      "Analizamos colmenas Hoover Hives HH10-2D1M, BeeCastle 10 cuadros, Flow Hive 2+, Mann Lake, VEVOR, Lyson y Little Giant junto a guías técnicas de instalación.",
  },
  {
    id: "extractores-desoperculado",
    name: "Extractores de Miel Eléctricos, Manuales y Desoperculado",
    shortName: "Extractores y Cosecha",
    icon: "⚙️",
    badge: "VEVOR 4/8 · VIVO BEE-V004E · Royal Catering · Wiltec · Lyson · Pierce 101",
    accent: "#c8101a",
    description:
      "Centrifugadoras y extractores de miel eléctricos y manuales de acero inoxidable 304 (tangenciales y radiales de 2 a 12 cuadros), cuchillos desoperculadores eléctricos termostáticos, bancos de desoperculado y protocolos de cosecha limpia.",
    seoTitle: "Extractores de Miel Eléctricos y Manuales y Cuchillos Desoperculadores",
    seoDescription:
      "Compara VEVOR 4/8 cuadros 140W, VIVO BEE-V004E, Royal Catering, Wiltec, Lyson Optima y cuchillos Pierce Model 101 para extraer miel sin romper panales.",
  },
  {
    id: "trajes-proteccion-guantes",
    name: "Trajes de Apicultor Ventilados, Chaquetas y Guantes",
    shortName: "Trajes y Protección",
    icon: "🛡️",
    badge: "Humble Bee 430/420/410 · Ultra Breeze · Oz Armour · Natural Apiary · Foxhound",
    accent: "#0a2a9c",
    description:
      "Monos completos de apicultura con malla ventilada de triple capa para climas cálidos, trajes de polialgodón reforzado, chaquetas con velo redondo o esgrima, guantes de piel de cabra y cuero, y vestimenta infantil de seguridad.",
    seoTitle: "Trajes de Apicultor Ventilados, Chaquetas y Guantes Antiapicaduras",
    seoDescription:
      "Reseñas y comparativas de Humble Bee 430, 420 y 410, Ultra Breeze, Oz Armour, Natural Apiary Zephyr, Foxhound y guantes de piel de cabra en Amazon.",
  },
  {
    id: "ahumadores-herramientas-manejo",
    name: "Ahumadores Inox, Palancas y Cría de Reinas",
    shortName: "Ahumadores y Manejo",
    icon: "💨",
    badge: "Dadant M00927 · Mann Lake HD550/HD565 · VIVO BEE-V001 · Nicot · Posca",
    accent: "#100d0c",
    description:
      "Ahumadores profesionales de acero inoxidable con protector antiquemaduras, combustibles de humo frío, palancas americanas y tipo J-Hook, pinzas levanta-cuadros, cepillos desabejadores y sistemas de cría y marcaje de abejas reinas.",
    seoTitle: "Ahumadores de Apicultura, Espátulas J-Hook y Equipos de Cría de Reinas",
    seoDescription:
      "Compara ahumadores Dadant M00927 y Jumbo, Mann Lake HD550, VIVO BEE-V001, palancas J-Hook, sistema Nicot y guías de manejo, enjambrazón y división.",
  },
  {
    id: "envasado-filtrado-cera",
    name: "Refractómetros, Filtrado, Maduradores, Cera y Tarros",
    shortName: "Envasado y Calidad",
    icon: "🍯",
    badge: "ATAGO PAL-22S · Hanna HI96801 · Refractómetros ATC · Fundidores Cera · Tarros",
    accent: "#7a4a00",
    description:
      "Control exacto de humedad de la miel por debajo del 18 %, coladores doble tamiz inox 304, maduradores con grifo cortagotas, mantas calefactoras descristalizadoras, fundidores de cera eléctricos y solares, cazapolen y tarros de vidrio Twist-Off.",
    seoTitle: "Refractómetros de Miel, Filtros, Maduradores, Fundidores de Cera y Tarros",
    seoDescription:
      "Analizamos ATAGO PAL-22S, Hanna HI96801, refractómetros ópticos ATC, coladores VIVO BEE-V104, fundidores VEVOR y Mann Lake, y tarros hexagonales de miel.",
  },
  {
    id: "sanidad-alimentacion-monitoreo",
    name: "Control de Varroa, Sublimadores, Alimentación y Sensores",
    shortName: "Sanidad y Varroa",
    icon: "🔬",
    badge: "Varroa EasyCheck · Varrox · InstantVap · BroodMinder · 3M 6200 · TOPDON",
    accent: "#c8101a",
    description:
      "Herramientas de diagnóstico y manejo sanitario contra Varroa destructor, sublimadores de ácido oxálico 12V e inalámbricos, protección respiratoria 3M, alimentadores superiores y de cuadro, trampas contra Vespa velutina y sensores de colmena.",
    seoTitle: "Control de Varroa, Sublimadores de Ácido Oxálico, Alimentadores y Sensores",
    seoDescription:
      "Guías técnicas y equipos reales: Varroa EasyCheck, sublimadores Varrox e InstantVap, mascarillas 3M 6200, sensores BroodMinder y cámaras térmicas TOPDON.",
  },
  {
    id: "negocio-kits-rentabilidad",
    name: "Kits de Iniciación, Temporadas, Costos y Negocio de la Miel",
    shortName: "Negocio y Kits",
    icon: "📈",
    badge: "BeeCastle Kit · Mann Lake Starter · Little Giant · Rentabilidad · Etiquetado",
    accent: "#0a2a9c",
    description:
      "Kits completos para arrancar desde cero sin comprar equipo duplicado, planificación financiera por escala de colmenas, calendario apícola estacional, floraciones melíferas, normativa de etiquetado, venta directa gourmet y apiturismo.",
    seoTitle: "Kits de Iniciación Apícola y Guías de Negocio y Rentabilidad de la Miel",
    seoDescription:
      "Calcula inversión, mantenimiento y rentabilidad por colmena, compara kits de inicio BeeCastle, Mann Lake y Little Giant, y aprende a comercializar miel pura.",
  },
];

export function getClusterById(id: string): ClusterMeta | undefined {
  return CLUSTERS.find((c) => c.id === id);
}
