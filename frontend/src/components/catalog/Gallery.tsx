"use client";
/* eslint-disable @next/next/no-img-element -- uses curated local WebP assets and catalog API media URLs. */
import { useRef, useState } from "react";
import type { Media } from "@/lib/catalog-api";
import { fallbackProductImageSrc, resolveProductImageSrc } from "@/lib/product-media";

export default function Gallery({ images, slug, productName }: { images: Media[]; slug?: string; productName?: string }) {
  const [active, setActive] = useState(0);
  const [error, setError] = useState("");
  const [mainFailed, setMainFailed] = useState(false);
  const [useFallback, setUseFallback] = useState(false);
  const request = useRef(0);

  const fallbackSrc = fallbackProductImageSrc(slug, productName);
  const resolvedImages = images.length
    ? images.map((img) => ({
        ...img,
        resolvedUrl: resolveProductImageSrc(img.url, slug, productName) || img.url,
      }))
    : fallbackSrc
      ? [{ id: "curated-cover", url: fallbackSrc, resolvedUrl: fallbackSrc, alt: productName || "Mộc Gia", width: 800, height: 1000 }]
      : [];

  function choose(index: number) {
    const current = ++request.current;
    const candidate = new Image();
    candidate.onload = () => {
      if (current === request.current) {
        setActive(index);
        setError("");
        setMainFailed(false);
        setUseFallback(false);
      }
    };
    candidate.onerror = () => {
      if (current === request.current) setError("Không tải được ảnh này. Vui lòng thử lại hoặc chọn ảnh khác.");
    };
    candidate.src = resolvedImages[index].resolvedUrl;
  }

  if (!resolvedImages.length) {
    return (
      <div className="gallery">
        <div className="gallery-main">
          <p>Ảnh sản phẩm đang được cập nhật · Mộc Gia</p>
        </div>
      </div>
    );
  }

  const currentImage = resolvedImages[active] || resolvedImages[0];
  const displaySrc = useFallback && fallbackSrc ? fallbackSrc : currentImage.resolvedUrl;

  return (
    <div className="gallery">
      <div className="gallery-main">
        {mainFailed ? (
          <p role="status">Không tải được ảnh sản phẩm. Vui lòng chọn ảnh khác.</p>
        ) : (
          <img
            src={displaySrc}
            alt={currentImage.alt}
            width={800}
            height={1000}
            onError={() => {
              if (!useFallback && fallbackSrc && displaySrc !== fallbackSrc) {
                setUseFallback(true);
              } else {
                setMainFailed(true);
              }
            }}
          />
        )}
      </div>
      {resolvedImages.length > 1 && (
        <div className="gallery-thumbs" role="group" aria-label="Ảnh sản phẩm">
          {resolvedImages.map((image, i) => (
            <button
              key={image.id}
              type="button"
              aria-label={`Xem ảnh ${i + 1}: ${image.alt}`}
              aria-pressed={active === i && !mainFailed}
              onClick={() => choose(i)}
            >
              <img src={image.resolvedUrl} alt="" width={800} height={1000} />
            </button>
          ))}
        </div>
      )}
      {error && <p role="status">{error}</p>}
    </div>
  );
}
