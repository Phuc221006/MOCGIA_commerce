"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { addCartItem } from "@/lib/cart-api";
import type { Option, ProductSku } from "@/lib/catalog-api";

export default function VariantSelector({ slug, options, skus, selected }: { slug: string; options: Option[]; skus: ProductSku[]; selected: ProductSku | undefined }) {
  const router = useRouter();
  const [choices, setChoices] = useState<Record<string, string>>(selected?.optionValueIds ?? {});
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const inFlight = useRef(false);
  function choose(option: string, value: string) {
    const next: Record<string, string> = { [option]: value };
    for (const entry of options) {
      if (entry.id !== option && choices[entry.id] && skus.some((sku) => sku.optionValueIds[entry.id] === choices[entry.id] && Object.entries(next).every(([key, choice]) => sku.optionValueIds[key] === choice))) next[entry.id] = choices[entry.id];
    }
    setChoices(next); setMessage("");
    const match = skus.find((sku) => options.every((entry) => next[entry.id] && sku.optionValueIds[entry.id] === next[entry.id]));
    router.replace(match ? `/products/${slug}?sku=${encodeURIComponent(match.id)}` : `/products/${slug}?sku=unavailable`, { scroll: false });
  }
  async function add() {
    if (!selected || inFlight.current) return;
    inFlight.current = true; setBusy(true); setMessage("");
    try { await addCartItem(selected.id); setMessage("Đã thêm sản phẩm vào giỏ hàng."); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Không thể thêm sản phẩm. Vui lòng thử lại."); }
    finally { inFlight.current = false; setBusy(false); }
  }
  const current = selected && options.every((option) => choices[option.id] === selected.optionValueIds[option.id]);
  const canAdd = current && selected.price && ["in_stock", "low_stock"].includes(selected.availability.status);
  return <><div className="variant-list">{options.map((option) => <fieldset key={option.id}><legend>{option.label}</legend><div>{option.values.map((value) => {
    const possible = skus.some((sku) => sku.optionValueIds[option.id] === value.id);
    return <button type="button" key={value.id} aria-pressed={choices[option.id] === value.id} disabled={!possible} onClick={() => choose(option.id, value.id)}>{value.label}</button>;
  })}</div></fieldset>)}</div><button className="commerce-button" type="button" disabled={!canAdd || busy} onClick={() => void add()}>{busy ? "Đang thêm…" : "Thêm vào giỏ hàng"}</button>{message && <p className="purchase-hint" role="status">{message} <Link href="/cart">Xem giỏ hàng →</Link></p>}</>;
}
