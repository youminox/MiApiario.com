"use client";

import { useEffect, useRef } from "react";
import { scrollToCalculator } from "@/lib/chat-constants";

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

export default function RavelApiaryShowcaseSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const visual1Ref = useRef<HTMLDivElement | null>(null);
  const visual2Ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const path = pathRef.current;
    const svg = svgRef.current;
    if (!section || !path || !svg) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let totalLen = 0;
    let secTop = 0;
    let secHeight = 1;
    let rafId = 0;

    function buildThread() {
      if (!section || !path || !svg || !visual1Ref.current || !visual2Ref.current) return;
      const rect = section.getBoundingClientRect();
      const W = rect.width;
      const H = rect.height;
      secTop = rect.top + window.scrollY;
      secHeight = Math.max(1, H);

      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const strokeW = Math.max(5, W * 0.0065);
      path.setAttribute("stroke-width", strokeW.toFixed(2));

      const isMobile = W <= 760;
      const startX = isMobile ? W - 9 : W - 26;

      const r1 = visual1Ref.current.getBoundingClientRect();
      const r2 = visual2Ref.current.getBoundingClientRect();
      const p1 = { x: r1.left - rect.left + r1.width / 2, y: r1.top - rect.top + r1.height / 2 };
      const p2 = { x: r2.left - rect.left + r2.width / 2, y: r2.top - rect.top + r2.height / 2 };

      const pts: { x: number; y: number }[] = isMobile
        ? [
            { x: startX, y: 0 },
            p1,
            { x: startX, y: p1.y + (p2.y - p1.y) * 0.45 },
            p2,
            { x: startX, y: H },
          ]
        : [
            { x: startX, y: 0 },
            p1,
            p2,
            { x: W * 0.5, y: H },
          ];

      let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        const m = (b.y - a.y) * 0.55;
        d += ` C ${a.x.toFixed(1)} ${(a.y + m).toFixed(1)}, ${b.x.toFixed(1)} ${(b.y - m).toFixed(1)}, ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
      }

      path.setAttribute("d", d);
      totalLen = path.getTotalLength();
      path.style.strokeDasharray = `${totalLen}`;
      if (reducedMotion) {
        path.style.strokeDashoffset = "0";
      } else {
        updateDash();
      }
    }

    function updateDash() {
      if (!path || totalLen <= 0) return;
      if (reducedMotion) {
        path.style.strokeDashoffset = "0";
        return;
      }
      const prog = clamp((window.scrollY + window.innerHeight * 0.72 - secTop) / secHeight, 0, 1);
      path.style.strokeDashoffset = `${(totalLen * (1 - prog)).toFixed(1)}`;
    }

    function onScroll() {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateDash);
    }

    buildThread();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", buildThread, { passive: true });
    window.addEventListener("load", buildThread, { passive: true });
    document.fonts?.ready.then(buildThread).catch(() => {});

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", buildThread);
      window.removeEventListener("load", buildThread);
    };
  }, []);

  return (
    <section id="equipos" ref={sectionRef}>
      {/* Self-drawing Thick Red Pollination Line */}
      <svg id="yarn" ref={svgRef} aria-hidden="true">
        <path
          ref={pathRef}
          fill="none"
          stroke="#c8101a"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <div className="equipos-inner">
        <h2
          className="ravel-h"
          style={{ fontSize: "clamp(46px, 8.6vw, 160px)" }}
        >
          Dos fases.
          <br />
          Una cosecha pura.
        </h2>

        {/* Row 1: El Colmenar (#colmenar-vivo) */}
        <article id="colmenar-vivo" className="row">
          <div ref={visual1Ref} className="row-visual">
            <svg
              viewBox="0 0 600 600"
              width="1000"
              height="1000"
              className="h-auto w-full max-w-[540px] drop-shadow-2xl"
              role="img"
              aria-label="Ilustración técnica de colmena Langstroth de madera encerada de 10 cuadros con ahumador inoxidable"
            >
              <rect x="40" y="40" width="520" height="520" rx="48" fill="#100d0c" />
              <circle cx="300" cy="300" r="200" fill="#7a4a00" fillOpacity="0.16" />
              {/* Langstroth Hive */}
              <rect x="155" y="135" width="290" height="34" rx="6" fill="#d7d9dc" stroke="#646a70" strokeWidth="4" />
              <rect x="170" y="169" width="260" height="92" rx="4" fill="#d89c42" stroke="#7a4a00" strokeWidth="4" />
              <rect x="170" y="261" width="260" height="122" rx="4" fill="#c7872a" stroke="#7a4a00" strokeWidth="4" />
              <rect x="255" y="205" width="90" height="14" rx="4" fill="#7a4a00" />
              <rect x="255" y="312" width="90" height="14" rx="4" fill="#7a4a00" />
              <rect x="205" y="366" width="190" height="17" fill="#100d0c" />
              {/* Wooden hive stand */}
              <rect x="158" y="383" width="284" height="22" rx="4" fill="#ece0d8" />
              <rect x="180" y="405" width="22" height="54" fill="#a89486" />
              <rect x="398" y="405" width="22" height="54" fill="#a89486" />
              {/* Stainless smoker accent at bottom right */}
              <rect x="448" y="348" width="66" height="98" rx="10" fill="#d5dadf" stroke="#52585e" strokeWidth="3" />
              <polygon points="448,348 514,348 498,306 464,306" fill="#eef1f4" stroke="#52585e" strokeWidth="3" />
              <circle cx="481" cy="282" r="10" fill="#ece0d8" fillOpacity="0.45" />
              <circle cx="496" cy="260" r="15" fill="#ece0d8" fillOpacity="0.28" />
              <circle cx="481" cy="396" r="10" fill="#c8101a" />
            </svg>
          </div>

          <div className="row-copy">
            <h3>El Colmenar.</h3>
            <p>
              Colmenas Langstroth de 10 cuadros en madera sumergida en cera, trajes ventilados de
              triple capa para trabajar sin estrés térmico y ahumadores de acero inoxidable con
              escudo antiquemaduras.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() =>
                  scrollToCalculator({ hives: 5, management: "fijo", equipment: "manual", channel: "directa" })
                }
                className="btn"
              >
                Simular 5 colmenas
              </button>
              <a href="/mejores-colmenas-langstroth-completas/" className="more">
                Ver top colmenas
              </a>
            </div>
          </div>
        </article>

        {/* Row 2: La Cosecha (#sala-extraccion) */}
        <article id="sala-extraccion" className="row">
          <div
            className="row-copy row-cosecha-copy"
            style={{ paddingLeft: "clamp(0px, 5vw, 90px)" }}
          >
            <h3>La Cosecha.</h3>
            <p>
              Extractores centrífugos eléctricos en acero inoxidable 304, cuchillos desoperculadores
              termostáticos, refractómetros ATC bajo 18 % de humedad y filtrado doble tamiz listo
              para envasar miel cruda con margen comercial.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() =>
                  scrollToCalculator({ hives: 20, management: "doble-floracion", equipment: "electrico", channel: "directa" })
                }
                className="btn"
              >
                Simular 20 colmenas
              </button>
              <a href="/mejores-extractores-miel-electricos/" className="more">
                Ver extractores eléctricos
              </a>
            </div>
          </div>

          <div
            ref={visual2Ref}
            className="row-visual row-cosecha-visual"
            style={{ order: 2 }}
          >
            <svg
              viewBox="0 0 600 600"
              width="1000"
              height="1000"
              className="h-auto w-full max-w-[540px] drop-shadow-2xl"
              role="img"
              aria-label="Ilustración técnica de extractor de miel eléctrico en acero inoxidable 304 con tarro hexagonal de miel pura"
            >
              <rect x="40" y="40" width="520" height="520" rx="48" fill="#0a2a9c" />
              <circle cx="300" cy="300" r="196" fill="#ece0d8" fillOpacity="0.1" />
              {/* Stainless steel centrifugal drum */}
              <rect x="170" y="155" width="220" height="250" rx="18" fill="#e2e6ea" stroke="#100d0c" strokeWidth="5" />
              <rect x="215" y="158" width="42" height="244" fill="#ffffff" fillOpacity="0.55" />
              <rect x="158" y="140" width="244" height="22" rx="6" fill="#100d0c" />
              <rect x="236" y="96" width="88" height="46" rx="10" fill="#c8101a" stroke="#100d0c" strokeWidth="4" />
              {/* Tripod legs */}
              <line x1="196" y1="405" x2="176" y2="486" stroke="#100d0c" strokeWidth="12" strokeLinecap="round" />
              <line x1="364" y1="405" x2="384" y2="486" stroke="#100d0c" strokeWidth="12" strokeLinecap="round" />
              {/* Honey gate */}
              <rect x="262" y="366" width="36" height="28" rx="4" fill="#100d0c" />
              {/* Golden honey stream & hexagonal jar */}
              <line x1="280" y1="394" x2="280" y2="438" stroke="#f0b23a" strokeWidth="10" strokeLinecap="round" />
              <rect x="385" y="330" width="122" height="145" rx="22" fill="#d88918" stroke="#100d0c" strokeWidth="5" />
              <rect x="400" y="302" width="92" height="32" rx="8" fill="#100d0c" />
              <polygon points="446,368 476,385 476,420 446,437 416,420 416,385" fill="#ece0d8" stroke="#7a4a00" strokeWidth="3" />
              <circle cx="446" cy="402" r="10" fill="#c8101a" />
            </svg>
          </div>
        </article>
      </div>
    </section>
  );
}
