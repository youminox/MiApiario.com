export const CHAT_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/miapiario-chat";

export const OPEN_CHAT_EVENT = "miapiario-open-chat";
export const PREFILL_CALC_EVENT = "miapiario-prefill-calculator";

export function openChat(initialPrompt?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(OPEN_CHAT_EVENT, {
      detail: { prompt: initialPrompt || "" },
    })
  );
}

export function scrollToCalculator(preset?: {
  hives?: number;
  management?: "fijo" | "doble-floracion" | "trashumante";
  equipment?: "manual" | "electrico" | "flow-hive";
  channel?: "directa" | "mixto" | "granel";
}) {
  if (typeof window === "undefined") return;
  if (preset) {
    window.dispatchEvent(new CustomEvent(PREFILL_CALC_EVENT, { detail: preset }));
  }
  const el = document.getElementById("calculadora");
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  } else {
    window.location.href = "/calculadora/";
  }
}
