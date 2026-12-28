"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import AmazonButton from "@/components/AmazonButton";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  setUserAmazonRegion,
  type AmazonRegion,
} from "@/lib/amazon";
import { openChat, PREFILL_CALC_EVENT } from "@/lib/chat-constants";

type ManagementMode = "fijo" | "doble-floracion" | "trashumante";
type EquipmentTier = "manual" | "electrico" | "flow-hive";
type SalesChannel = "directa" | "mixto" | "granel";

const MANAGEMENT_SPECS: Record<
  ManagementMode,
  { label: string; kgPerHive: number; extraOpexPerHive: number; hint: string }
> = {
  fijo: {
    label: "Colmenar Fijo (1 floración)",
    kgPerHive: 20,
    extraOpexPerHive: 8,
    hint: "Menor desplazamiento y coste logístico; cosecha media 18–24 kg/colmena.",
  },
  "doble-floracion": {
    label: "Doble Floración (primavera + verano)",
    kgPerHive: 32,
    extraOpexPerHive: 20,
    hint: "1 traslado corto estacional para aprovechar romero/azahar y montaña.",
  },
  trashumante: {
    label: "Trashumante Intensivo",
    kgPerHive: 45,
    extraOpexPerHive: 42,
    hint: "Máximo rendimiento por colmena con mayor gasto en transporte y manejo.",
  },
};

const CHANNEL_SPECS: Record<
  SalesChannel,
  { label: string; pricePerKgEur: number; packagingPerKgEur: number; note: string }
> = {
  directa: {
    label: "Venta Directa en Tarro 500 g (Marca Propia)",
    pricePerKgEur: 13.5,
    packagingPerKgEur: 2.1,
    note: "Máximo margen: tarro vidrio hexagonal Twist-Off, etiqueta y venta local/online.",
  },
  mixto: {
    label: "Mixto (60 % Directa + 40 % Tiendas/Ferias)",
    pricePerKgEur: 9.8,
    packagingPerKgEur: 1.5,
    note: "Equilibrio entre liquidez rápida y posicionamiento artesanal.",
  },
  granel: {
    label: "Venta a Granel en Bidón / Mayorista",
    pricePerKgEur: 4.3,
    packagingPerKgEur: 0.3,
    note: "Volumen rápido para apiarios grandes con menor margen por kilo.",
  },
};

export default function ApiaryProfitCalculator({
  publishedSlugs = [],
}: {
  publishedSlugs?: string[];
}) {
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [hives, setHives] = useState<number>(10);
  const [management, setManagement] = useState<ManagementMode>("doble-floracion");
  const [equipment, setEquipment] = useState<EquipmentTier>("electrico");
  const [channel, setChannel] = useState<SalesChannel>("directa");
  const [addPollen, setAddPollen] = useState<boolean>(false);
  const [addPropolisWax, setAddPropolisWax] = useState<boolean>(true);
  const [addNuclei, setAddNuclei] = useState<boolean>(false);

  const publishedSet = useMemo(() => new Set(publishedSlugs), [publishedSlugs]);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onReg = (e: Event) => {
      const custom = e as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") setRegion(custom.detail);
    };
    const onPrefill = (e: Event) => {
      const d = (e as CustomEvent<{
        hives?: number;
        management?: ManagementMode;
        equipment?: EquipmentTier;
        channel?: SalesChannel;
      }>).detail;
      if (d?.hives) setHives(d.hives);
      if (d?.management) setManagement(d.management);
      if (d?.equipment) setEquipment(d.equipment);
      if (d?.channel) setChannel(d.channel);
    };
    window.addEventListener(REGION_EVENT, onReg);
    window.addEventListener(PREFILL_CALC_EVENT, onPrefill);
    return () => {
      window.removeEventListener(REGION_EVENT, onReg);
      window.removeEventListener(PREFILL_CALC_EVENT, onPrefill);
    };
  }, []);

  const calc = useMemo(() => {
    const fx = region === "ES" ? 1 : 1.08;
    const currency = region === "ES" ? "€" : "USD";
    const mSpec = MANAGEMENT_SPECS[management];
    const cSpec = CHANNEL_SPECS[channel];

    // CAPEX (Initial Investment)
    const hiveUnitCost =
      equipment === "flow-hive" ? 640 : equipment === "electrico" ? 175 : 145;
    const liveNucleusCost = 105; // Nucleus of 5 frames with mated queen
    const hivesCapex = hives * hiveUnitCost;
    const beesCapex = hives * liveNucleusCost;

    // Protective gear & hand tools (scales slightly for >= 30 hives -> 2 operators)
    const operators = hives >= 35 ? 2 : 1;
    const epiCapex = operators * 225; // Ventilated suit + goatskin gloves + Dadant smoker + J-hook + brush

    // Extraction & quality room
    let extractionCapex = 0;
    if (equipment === "flow-hive") {
      extractionCapex = 110; // Refractometer + strainer + bottles
    } else if (equipment === "manual") {
      extractionCapex = 260; // 3-frame manual extractor + uncapping fork + double sieve + refractometer + 50kg bucket
    } else {
      extractionCapex = hives >= 40 ? 1150 : 540; // Electric 4/8 or radial extractor + electric knife + uncapping tank + refractometer + settling tank
    }

    const extraByproductCapex =
      (addPollen ? hives * 22 + 120 : 0) + (addPropolisWax ? 165 : 0);

    const totalCapex = (hivesCapex + beesCapex + epiCapex + extractionCapex + extraByproductCapex) * fx;

    // Production
    const totalKgHoney = Math.round(hives * mSpec.kgPerHive);
    const jars500g = totalKgHoney * 2;

    // Annual OPEX (Maintenance)
    const varroaAndHealth = hives * 22; // 2 cycles/yr organic/rotational treatments
    const feedingAndWax = hives * 24; // Sugar syrup / fondant + wax foundation replacement
    const winterLossReplacement = Math.round(hives * 0.12 * 95); // 12% average annual colony replacement
    const logisticsAndFuel = hives * mSpec.extraOpexPerHive;
    const packagingCost = totalKgHoney * cSpec.packagingPerKgEur;
    const totalOpex =
      (varroaAndHealth + feedingAndWax + winterLossReplacement + logisticsAndFuel + packagingCost) *
      fx;

    // Annual Gross Revenue
    const honeyRevenue = totalKgHoney * cSpec.pricePerKgEur;
    const pollenRevenue = addPollen ? hives * 1.8 * 24 : 0; // 1.8 kg dry pollen/hive * 24 €/kg
    const propolisWaxRevenue = addPropolisWax ? hives * 19 : 0;
    const nucleiRevenue = addNuclei ? Math.floor(hives * 0.3) * 95 : 0;
    const totalRevenue = (honeyRevenue + pollenRevenue + propolisWaxRevenue + nucleiRevenue) * fx;

    const netProfit = totalRevenue - totalOpex;
    const profitPerHive = netProfit / Math.max(1, hives);
    const roiPct = totalCapex > 0 ? (netProfit / totalCapex) * 100 : 0;
    const paybackYears = netProfit > 0 ? totalCapex / netProfit : 99;

    return {
      currency,
      totalCapex: Math.round(totalCapex),
      hivesCapex: Math.round(hivesCapex * fx),
      beesCapex: Math.round(beesCapex * fx),
      epiCapex: Math.round(epiCapex * fx),
      extractionCapex: Math.round((extractionCapex + extraByproductCapex) * fx),
      totalOpex: Math.round(totalOpex),
      totalKgHoney,
      jars500g,
      totalRevenue: Math.round(totalRevenue),
      netProfit: Math.round(netProfit),
      profitPerHive: Math.round(profitPerHive),
      roiPct: Math.round(roiPct),
      paybackYears,
    };
  }, [region, hives, management, equipment, channel, addPollen, addPropolisWax, addNuclei]);

  const fmt = (n: number) =>
    region === "ES"
      ? `${n.toLocaleString("es-ES")} €`
      : `USD ${n.toLocaleString("en-US")}`;

  const recommendedKit = useMemo(() => {
    const items: Array<{
      role: string;
      name: string;
      reason: string;
      queryES: string;
      queryUS: string;
      guideSlug: string;
    }> = [
      equipment === "flow-hive"
        ? {
            role: "Colmena Principal",
            name: "Flow Hive 2+ Cedro / Colmena Autodrenante",
            reason: "Cosecha directa sin extractor centrífugo ideal para 1 a 6 colmenas.",
            queryES: "Flow Hive colmena miel autodrenante cedro",
            queryUS: "Flow Hive 2 cedar beehive complete",
            guideSlug: "flow-hive-2-plus-colmena-autodrenante",
          }
        : {
            role: "Colmena Langstroth",
            name: "Hoover Hives HH10-2D1M / BeeCastle 10 Cuadros Encerada",
            reason: "Madera sumergida en cera de abeja resistente a intemperie, lista para escalar.",
            queryES: "colmena langstroth 10 cuadros madera encerada completa",
            queryUS: "Hoover Hives 10 frame wax dipped beehive kit",
            guideSlug: "hoover-hives-colmena-langstroth-10-cuadros-encerada",
          },
      equipment === "manual" && hives < 8
        ? {
            role: "Extracción de Miel",
            name: "VEVOR / Wiltec Extractor Manual 3 Cuadros Inox",
            reason: "Acero inoxidable alimentario con baja inversión inicial para 1–7 colmenas.",
            queryES: "VEVOR extractor de miel manual 3 cuadros acero inoxidable",
            queryUS: "VEVOR 3 frame manual stainless steel honey extractor",
            guideSlug: "mejores-extractores-miel-manuales-acero-inoxidable",
          }
        : {
            role: "Extractor Eléctrico",
            name: "VEVOR Extractor Eléctrico 4/8 Cuadros 140W Inox",
            reason: "Ahorra hasta un 70 % del tiempo de cosecha en apiarios de 8 o más colmenas.",
            queryES: "VEVOR extractor de miel electrico 4 8 cuadros acero inoxidable",
            queryUS: "VEVOR 4 8 frame electric honey extractor stainless steel",
            guideSlug: "vevor-extractor-miel-electrico-4-8-cuadros",
          },
      {
        role: "Traje de Protección",
        name: "Humble Bee 430 Traje Ventilado + Guantes Piel de Cabra",
        reason: "Malla ventilada de alta resistencia que evita picaduras y golpes de calor.",
        queryES: "Humble Bee 430 traje apicultor ventilado",
        queryUS: "Humble Bee 430 ventilated beekeeping suit",
        guideSlug: "humble-bee-430-traje-apicultor-ventilado",
      },
      {
        role: "Control de Calidad",
        name: "Refractómetro Óptico ATC 58-90% Brix + Dadant M00927",
        reason: "Verifica humedad < 18 % antes de envasar y trabaja con humo frío y constante.",
        queryES: "refractometro miel humedad brix ATC apicultura",
        queryUS: "honey refractometer 58-90 brix moisture ATC",
        guideSlug: "mejores-refractometros-miel-humedad",
      },
    ];
    return items;
  }, [equipment, hives]);

  return (
    <section
      id="calculadora"
      className="relative z-10 scroll-mt-24 bg-[#100d0c] py-16 text-[#ece0d8] sm:py-24"
    >
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-3xl">
            <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
              Herramienta Interactiva · Plan Financiero Apícola
            </span>
            <h2 className="mt-4 text-4xl font-black tracking-[-0.05em] text-white sm:text-6xl">
              Calculadora de inversión y rentabilidad por colmenas.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#ece0d8]/80">
              Ajusta tu cantidad de colmenas, el tipo de floración, tu sistema de extracción y el
              canal de venta para estimar el capital inicial, los costes anuales de mantenimiento,
              los kilos de miel y el retorno real de tu apiario.
            </p>
          </div>

          <div className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => setUserAmazonRegion("ES")}
              className={`rounded-full px-3.5 py-1.5 transition-colors ${
                region === "ES" ? "bg-[#c8101a] text-white" : "text-[#ece0d8]/75 hover:text-white"
              }`}
            >
              🇪🇸 EUR (€) · Amazon ES
            </button>
            <button
              type="button"
              onClick={() => setUserAmazonRegion("US")}
              className={`rounded-full px-3.5 py-1.5 transition-colors ${
                region === "US" ? "bg-[#c8101a] text-white" : "text-[#ece0d8]/75 hover:text-white"
              }`}
            >
              🌎 USD · Amazon US/Latam
            </button>
          </div>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Controls Column */}
          <div className="space-y-6 rounded-[2rem] border border-white/12 bg-white/[0.04] p-6 sm:p-8 lg:col-span-6">
            {/* Hive Count */}
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <label htmlFor="hive-slider" className="text-sm font-black uppercase tracking-wider text-[#ece0d8]">
                  Cantidad de colmenas activas
                </label>
                <span className="font-mono text-2xl font-black text-[#f0b23a]">
                  {hives} {hives === 1 ? "colmena" : "colmenas"}
                </span>
              </div>
              <input
                id="hive-slider"
                type="range"
                min={1}
                max={200}
                value={hives}
                onChange={(e) => setHives(Number(e.target.value))}
                className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-lg bg-white/20 accent-[#c8101a]"
              />
              <div className="mt-3 flex flex-wrap gap-2">
                {[
                  { label: "3 · Iniciación", val: 3 },
                  { label: "10 · Emprendedor", val: 10 },
                  { label: "25 · Semi-Pro", val: 25 },
                  { label: "60 · Comercial", val: 60 },
                  { label: "120 · Profesional", val: 120 },
                ].map((p) => (
                  <button
                    key={p.val}
                    type="button"
                    onClick={() => setHives(p.val)}
                    className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                      hives === p.val
                        ? "bg-[#c8101a] text-white"
                        : "border border-white/15 bg-white/5 text-[#ece0d8]/80 hover:border-white/40"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Management Mode */}
            <div>
              <p className="text-xs font-mono font-bold uppercase tracking-wider text-[#ece0d8]/70">
                Manejo y rendimiento floral estimado
              </p>
              <div className="mt-2.5 grid gap-2.5">
                {(Object.keys(MANAGEMENT_SPECS) as ManagementMode[]).map((k) => {
                  const m = MANAGEMENT_SPECS[k];
                  return (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setManagement(k)}
                      className={`rounded-2xl border p-3.5 text-left transition-all ${
                        management === k
                          ? "border-[#c8101a] bg-[#c8101a]/15 text-white"
                          : "border-white/12 bg-white/[0.03] text-[#ece0d8]/80 hover:border-white/30"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-black">{m.label}</span>
                        <span className="font-mono text-xs font-bold text-[#f0b23a]">
                          ~{m.kgPerHive} kg/colmena
                        </span>
                      </div>
                      <p className="mt-1 text-xs opacity-75">{m.hint}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Equipment Tier */}
            <div>
              <p className="text-xs font-mono font-bold uppercase tracking-wider text-[#ece0d8]/70">
                Sistema de colmena y sala de extracción
              </p>
              <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
                {[
                  { id: "manual" as const, label: "Langstroth + Manual", sub: "1–8 colmenas" },
                  { id: "electrico" as const, label: "Langstroth + Eléctrico", sub: "Recomendado 8+" },
                  { id: "flow-hive" as const, label: "Tipo Flow Hive", sub: "Cosecha por grifo" },
                ].map((eq) => (
                  <button
                    key={eq.id}
                    type="button"
                    onClick={() => setEquipment(eq.id)}
                    className={`rounded-2xl border p-3 text-left transition-all ${
                      equipment === eq.id
                        ? "border-[#c8101a] bg-[#c8101a]/15 text-white"
                        : "border-white/12 bg-white/[0.03] text-[#ece0d8]/80 hover:border-white/30"
                    }`}
                  >
                    <p className="text-xs font-black">{eq.label}</p>
                    <p className="mt-0.5 text-[11px] opacity-70">{eq.sub}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Sales Channel */}
            <div>
              <p className="text-xs font-mono font-bold uppercase tracking-wider text-[#ece0d8]/70">
                Canal de comercialización de la miel
              </p>
              <div className="mt-2.5 grid gap-2">
                {(Object.keys(CHANNEL_SPECS) as SalesChannel[]).map((ch) => {
                  const s = CHANNEL_SPECS[ch];
                  return (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => setChannel(ch)}
                      className={`rounded-2xl border p-3 text-left transition-all ${
                        channel === ch
                          ? "border-[#c8101a] bg-[#c8101a]/15 text-white"
                          : "border-white/12 bg-white/[0.03] text-[#ece0d8]/80 hover:border-white/30"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-black">{s.label}</span>
                        <span className="font-mono text-xs text-[#f0b23a]">
                          ~{s.pricePerKgEur.toFixed(1)} {calc.currency}/kg
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs opacity-70">{s.note}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Value-Added Byproducts */}
            <div>
              <p className="text-xs font-mono font-bold uppercase tracking-wider text-[#ece0d8]/70">
                Diversificación opcional de ingresos
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2.5">
                {[
                  { label: "+ Polen seco", checked: addPollen, toggle: () => setAddPollen((v) => !v) },
                  {
                    label: "+ Propóleo y cera reciclada",
                    checked: addPropolisWax,
                    toggle: () => setAddPropolisWax((v) => !v),
                  },
                  {
                    label: "+ Venta de núcleos (30 %/año)",
                    checked: addNuclei,
                    toggle: () => setAddNuclei((v) => !v),
                  },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={opt.toggle}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                      opt.checked
                        ? "border-[#f0b23a] bg-[#f0b23a]/20 text-[#f0b23a]"
                        : "border-white/15 bg-white/5 text-[#ece0d8]/75 hover:border-white/35"
                    }`}
                  >
                    {opt.checked ? "✓ " : ""}
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Results Column */}
          <div className="flex flex-col justify-between space-y-6 lg:col-span-6">
            <div className="rounded-[2rem] bg-[#ece0d8] p-6 text-[#100d0c] shadow-xl sm:p-8">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
                Proyección Financiera Estimada · {hives} {hives === 1 ? "Colmena" : "Colmenas"}
              </p>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl bg-white p-4 shadow-sm">
                  <p className="text-xs font-bold uppercase text-[#100d0c]/60">Inversión Inicial (CAPEX)</p>
                  <p className="mt-1 text-3xl font-black tracking-tight text-[#100d0c]">
                    {fmt(calc.totalCapex)}
                  </p>
                  <p className="mt-1 text-xs text-[#100d0c]/70">
                    Colmenas {fmt(calc.hivesCapex)} · Abejas {fmt(calc.beesCapex)} · Sala {fmt(calc.extractionCapex)}
                  </p>
                </div>

                <div className="rounded-2xl bg-white p-4 shadow-sm">
                  <p className="text-xs font-bold uppercase text-[#100d0c]/60">Beneficio Neto Anual</p>
                  <p
                    className={`mt-1 text-3xl font-black tracking-tight ${
                      calc.netProfit >= 0 ? "text-emerald-800" : "text-[#c8101a]"
                    }`}
                  >
                    {fmt(calc.netProfit)}
                  </p>
                  <p className="mt-1 text-xs text-[#100d0c]/70">
                    Margen neto: <strong>{fmt(calc.profitPerHive)}</strong> / colmena al año
                  </p>
                </div>

                <div className="rounded-2xl bg-white p-4 shadow-sm">
                  <p className="text-xs font-bold uppercase text-[#100d0c]/60">Producción Anual de Miel</p>
                  <p className="mt-1 text-2xl font-black text-[#7a4a00]">
                    {calc.totalKgHoney.toLocaleString("es-ES")} kg
                  </p>
                  <p className="mt-1 text-xs text-[#100d0c]/70">
                    Equivale a <strong>{calc.jars500g.toLocaleString("es-ES")}</strong> tarros de 500 g
                  </p>
                </div>

                <div className="rounded-2xl bg-white p-4 shadow-sm">
                  <p className="text-xs font-bold uppercase text-[#100d0c]/60">Mantenimiento Anual (OPEX)</p>
                  <p className="mt-1 text-2xl font-black text-[#100d0c]">
                    {fmt(calc.totalOpex)}
                  </p>
                  <p className="mt-1 text-xs text-[#100d0c]/70">
                    Varroa, alimentación, reposición (12 %) y envases
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#100d0c] p-4 text-[#ece0d8]">
                <div>
                  <span className="block font-mono text-[11px] uppercase text-[#ece0d8]/65">
                    Ingresos Brutos · Retorno (ROI)
                  </span>
                  <span className="text-lg font-black text-white">
                    {fmt(calc.totalRevenue)}/año · ROI {calc.roiPct}%
                  </span>
                </div>
                <div className="text-right">
                  <span className="block font-mono text-[11px] uppercase text-[#ece0d8]/65">
                    Recuperación (Payback)
                  </span>
                  <span className="text-lg font-black text-[#f0b23a]">
                    {calc.paybackYears < 15
                      ? `${calc.paybackYears.toFixed(1)} temporadas`
                      : "Revisar canal de venta"}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[#100d0c]/65">
                  * Estimación orientativa sujeta a climatología, flora local y sanidad del colmenar.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    openChat(
                      `Quiero empezar un apiario de ${hives} colmenas en modalidad ${MANAGEMENT_SPECS[management].label} y vender en ${CHANNEL_SPECS[channel].label}. ¿Qué equipo exacto priorizo en Amazon?`
                    )
                  }
                  className="text-xs font-black text-[#c8101a] underline decoration-2 underline-offset-4 hover:text-[#100d0c]"
                >
                  Consultar este plan al Maestro Apicultor IA →
                </button>
              </div>
            </div>

            {/* Dynamic Recommended Equipment Kit */}
            <div className="rounded-[2rem] border border-white/12 bg-white/[0.05] p-6">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#f0b23a]">
                Kit Recomendado en Amazon para {hives} {hives === 1 ? "Colmena" : "Colmenas"}
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {recommendedKit.map((item) => (
                  <div
                    key={item.name}
                    className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#181311] p-4"
                  >
                    <div>
                      <span className="font-mono text-[10px] font-bold uppercase text-[#c8101a]">
                        {item.role}
                      </span>
                      <h3 className="mt-1 text-sm font-black text-white">{item.name}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#ece0d8]/75">
                        {item.reason}
                      </p>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-2">
                      <AmazonButton
                        queryES={item.queryES}
                        queryUS={item.queryUS}
                        label="Ver en Amazon"
                        compact
                      />
                      {publishedSet.has(item.guideSlug) && (
                        <Link
                          href={`/${item.guideSlug}/`}
                          className="text-[11px] font-bold text-[#ece0d8]/85 underline hover:text-white"
                        >
                          Leer análisis
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
