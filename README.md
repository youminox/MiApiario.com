# MiApiario.com — Guía de Apicultura, Calculadora de Rentabilidad y Equipamiento Real

Plataforma editorial y comercial en español diseñada para personas que desean iniciarse en la apicultura y construir un negocio rentable de producción de miel en España y Latinoamérica.

## Características Principales
- **Home Cinematográfica Estilo Ravel (`RavelApiaryScrollFilm` + `RavelApiaryShowcaseSection`):** experiencia interactiva a 60 fps controlada por scroll (`700svh` con curva monótona de Hermite, paleta de cielo de 361 fotogramas sin recorte en móvil, riel derecho giratorio y trazo conductor `#c8101a` auto-dibujado en SVG).
- **Calculadora Interactiva de Inversión y Rentabilidad Apícola (`/calculadora/` y `#calculadora`):** estima CAPEX inicial, mantenimiento anual (OPEX), kilos de miel, tarros de 500 g, beneficio neto por colmena, ROI, payback y kit de equipamiento recomendado en Amazon según la escala (`1` a `200` colmenas).
- **Maestro Apicultor IA (`miapiario-chat`):** chat online 100 % en español conectado al proyecto Supabase de `charlielingan` (`ehwjvuhbimqakvzqbvvg`, modelo `gpt-4o-mini`) y gestionable desde `charlielingan.com/admin` bajo el apartado `MiApiario.com`.
- **Arquitectura SEO Anti-Canibalización y Bóveda ISR (`revalidate = 86400`, costo 0):**
  - **280 artículos únicos** (`130 transaccionales` entre Rankings, Modelos individuales, Tipos, Marcas y Comparativas VS + `150 informativos` basados en tendencias de búsqueda en español), organizados en **7 clusters temáticos**.
  - **20 % Publicación Inicial Activa (`56` artículos Día-1, `8` por cluster)** incluyendo el **100 % de las 20 fotografías realistas WebP `< 100 KB`** (`gpt-image-2.5-flare`, `quality: "low"`, `840x560`).
  - **80 % en Bóveda ISR (`224` artículos)** liberados automáticamente día a día al ritmo del **20 % mensual (`56/mes`, 1–2 artículos/día en orden Round-Robin durante 120 días)**, con `noindex, follow` y exclusión total del sitemap antes de su `releaseAt`.
- **Monetización y Cumplimiento:**
  - **Amazon Afiliados** con geolocalización automática España (`charlielingan-21`, `amazon.es`) y USA/Latinoamérica (`charlielingan-20`, `amazon.com`) y `rel="nofollow sponsored"`.
  - **Google AdSense Auto Ads** (`ca-pub-1070738569472471`) y `public/ads.txt`.
  - Propiedad transparente de **CARLOS EDEN LINGAN BORJA** (Lima, Perú · `info@charlielingan.com`) con página oficial en `/carlos-eden-lingan-borja/`.

## Comandos Útiles
- `node scripts/manage_vault.mjs status` — Consultar artículos activos, en bóveda y calendario mensual.
- `node scripts/manage_vault.mjs release --count 10` — Adelantar manualmente artículos de la bóveda.
- `node scripts/validate-seo-plan.mjs` — Auditoría anti-canibalización del mapa de 280 artículos.
- `node scripts/validate-articles.mjs` — Verificación de palabras mínimas (`>=1100` TX / `>=850` INFO), clichés, imágenes y enlaces.
- `node scripts/audit-site.mjs` — Auditoría técnica completa de plataforma, 20 WebP `< 100 KB`, legales y `server-only`.
- `node scripts/generate-image.mjs --all-required` — Pipeline de imágenes con tope duro de 20.
