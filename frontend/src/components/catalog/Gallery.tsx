"use client";
/* eslint-disable @next/next/no-img-element -- sample media uses external placeholder URLs. */
import { useRef, useState } from "react";
import type { Media } from "@/lib/catalog-api";

export default function Gallery({ images }: { images: Media[] }) {
  const [active, setActive] = useState(0);
  const [error, setError] = useState("");
  const [mainFailed, setMainFailed] = useState(false);
  const request = useRef(0);
  function choose(index: number) {
    const current = ++request.current;
    const candidate = new Image();
    candidate.onload = () => { if (current === request.current) { setActive(index); setError(""); setMainFailed(false); } };
    candidate.onerror = () => { if (current === request.current) setError("Không tải được ảnh này. Vui lòng thử lại hoặc chọn ảnh khác."); };
    candidate.src = images[index].url;
  }
  if (!images.length) return <div className="gallery"><div className="gallery-main"><p>Ảnh sản phẩm đang được cập nhật · Mộc Gia</p></div></div>;
  return <div className="gallery"><div className="gallery-main">{mainFailed ? <p role="status">Không tải được ảnh sản phẩm. Vui lòng chọn ảnh khác.</p> : <img src={images[active].url} alt={images[active].alt} width={images[active].width} height={images[active].height} onError={() => setMainFailed(true)} />}</div>
    <div className="gallery-thumbs" role="group" aria-label="Ảnh sản phẩm">{images.map((image, i) => <button key={image.id} type="button" aria-label={`Xem ảnh ${i + 1}: ${image.alt}`} aria-pressed={active === i && !mainFailed} onClick={() => choose(i)}><img src={image.url} alt="" width={image.width} height={image.height} /></button>)}</div>
    {error && <p role="status">{error}</p>}
  </div>;
}
