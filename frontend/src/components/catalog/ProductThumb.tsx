"use client";
/* eslint-disable @next/next/no-img-element -- uses curated local WebP assets and catalog API media URLs with explicit fallback. */
import { useState } from "react";

type ProductThumbProps = {
  src: string | null | undefined;
  fallbackSrc?: string | null;
  alt: string;
  width?: number;
  height?: number;
  loading?: "lazy" | "eager";
  className?: string;
  fallbackText?: string;
};

export default function ProductThumb({
  src,
  fallbackSrc,
  alt,
  width = 800,
  height = 1000,
  loading = "lazy",
  className,
  fallbackText = "Ảnh đang được cập nhật · Mộc Gia",
}: ProductThumbProps) {
  const [state, setState] = useState<{ key: string; triedFallback: boolean; broken: boolean }>({
    key: `${src || ""}|${fallbackSrc || ""}`,
    triedFallback: false,
    broken: false,
  });

  const currentKey = `${src || ""}|${fallbackSrc || ""}`;
  const effective = state.key === currentKey ? state : { key: currentKey, triedFallback: false, broken: false };
  const activeSrc = !effective.triedFallback ? (src || fallbackSrc || null) : (fallbackSrc || null);

  if (!activeSrc || effective.broken) {
    return <span className="product-fallback">{fallbackText}</span>;
  }

  return (
    <img
      src={activeSrc}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      className={className}
      onError={() => {
        if (!effective.triedFallback && fallbackSrc && activeSrc !== fallbackSrc) {
          setState({ key: currentKey, triedFallback: true, broken: false });
        } else {
          setState({ key: currentKey, triedFallback: true, broken: true });
        }
      }}
    />
  );
}
