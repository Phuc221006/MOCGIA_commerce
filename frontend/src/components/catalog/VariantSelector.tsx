"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Option, ProductSku } from "@/lib/catalog-api";

export default function VariantSelector({ slug, options, skus, selected }: { slug: string; options: Option[]; skus: ProductSku[]; selected: ProductSku | undefined }) {
  const router = useRouter();
  const [choices, setChoices] = useState<Record<string, string>>(selected?.optionValueIds ?? {});
  function choose(option: string, value: string) {
    const next = { ...choices, [option]: value }; setChoices(next);
    const match = skus.find((sku) => options.every((entry) => next[entry.id] && sku.optionValueIds[entry.id] === next[entry.id]));
    router.replace(match ? `/products/${slug}?sku=${encodeURIComponent(match.id)}` : `/products/${slug}?sku=unavailable`, { scroll: false });
  }
  return <div className="variant-list">{options.map((option) => <fieldset key={option.id}><legend>{option.label}</legend><div>{option.values.map((value) => {
    const possible = skus.some((sku) => sku.optionValueIds[option.id] === value.id && Object.entries(choices).every(([key, choice]) => key === option.id || sku.optionValueIds[key] === choice));
    return <button type="button" key={value.id} aria-pressed={choices[option.id] === value.id} disabled={!possible} onClick={() => choose(option.id, value.id)}>{value.label}</button>;
  })}</div></fieldset>)}</div>;
}
