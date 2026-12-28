"use client";

import { useEffect, useState } from "react";
import {
  buildAmazonAffiliateUrl,
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonLinkInput,
  type AmazonRegion,
} from "@/lib/amazon";

interface AmazonButtonProps extends AmazonLinkInput {
  label?: string;
  compact?: boolean;
  className?: string;
}

export default function AmazonButton({
  queryES,
  queryUS,
  asinES,
  asinUS,
  label,
  compact = false,
  className = "",
}: AmazonButtonProps) {
  const [region, setRegion] = useState<AmazonRegion>("ES");

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegion = (e: Event) => {
      const custom = e as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") {
        setRegion(custom.detail);
      }
    };
    window.addEventListener(REGION_EVENT, onRegion);
    return () => window.removeEventListener(REGION_EVENT, onRegion);
  }, []);

  const href = buildAmazonAffiliateUrl({ queryES, queryUS, asinES, asinUS }, region);
  const storeName = region === "ES" ? "Amazon España" : "Amazon USA/Latam";

  return (
    <a
      href={href}
      target="_blank"
      rel="nofollow sponsored"
      className={`inline-flex items-center justify-center gap-2 rounded-full bg-[#c8101a] font-black text-white shadow-sm transition-transform duration-300 hover:scale-[1.03] hover:bg-[#a90c15] ${
        compact ? "px-4 py-2 text-xs" : "px-5 py-3 text-xs sm:text-sm"
      } ${className}`}
    >
      <span>{label || `Ver precio en ${storeName}`}</span>
      <span aria-hidden="true">→</span>
    </a>
  );
}
