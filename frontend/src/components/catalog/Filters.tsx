"use client";
import { useRef } from "react";
import { availabilityLabels, facetLabels, facetNames, first, taxonomyLabel, values, type Availability, type SearchParams } from "@/lib/catalog";

export type FacetValues = Record<(typeof facetNames)[number], { value: string; count: number }[]>;

function Fields({ params, facets }: { params: SearchParams; facets: FacetValues }) {
  return <>
    <input type="hidden" name="q" value={first(params, "q")} />
    <input type="hidden" name="sort" value={first(params, "sort") || "relevance"} />
    {first(params, "pageSize") && <input type="hidden" name="pageSize" value={first(params, "pageSize")} />}
    {facetNames.map((key) => <fieldset className="filter-group" key={key}><legend>{facetLabels[key]}</legend>
      {facets[key].map(({ value, count }) => <label key={value}><input type="checkbox" name={key} value={value} defaultChecked={values(params, key).includes(value)} /> <span>{key === "availability" ? availabilityLabels[value as Availability] : taxonomyLabel(value)} ({count})</span></label>)}
    </fieldset>)}
    <fieldset className="filter-group"><legend>Giá minh họa (₫)</legend><div className="range-fields"><label>Từ<input type="number" name="minPrice" min="0" step="1" defaultValue={first(params, "minPrice")} /></label><label>Đến<input type="number" name="maxPrice" min="0" step="1" defaultValue={first(params, "maxPrice")} /></label></div></fieldset>
    <fieldset className="filter-group"><legend>Kích thước minh họa (mm)</legend>{[["Width", "Rộng"], ["Depth", "Sâu"], ["Height", "Cao"]].map(([axis, label]) => <div className="range-fields" key={axis}><label>{label} từ<input type="number" name={`min${axis}Mm`} min="1" step="1" defaultValue={first(params, `min${axis}Mm`)} /></label><label>{label} đến<input type="number" name={`max${axis}Mm`} min="1" step="1" defaultValue={first(params, `max${axis}Mm`)} /></label></div>)}</fieldset>
    <label className="filter-rating">Đánh giá minh họa từ<select name="minRating" defaultValue={first(params, "minRating")}><option value="">Tất cả</option>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} sao</option>)}</select></label>
    <button className="commerce-button" type="submit">Áp dụng bộ lọc</button> <a className="clear-link" href="/catalog">Xóa tất cả</a>
  </>;
}

export default function Filters({ params, facets }: { params: SearchParams; facets: FacetValues }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  return <>
    <aside className="filters-desktop" aria-label="Bộ lọc sản phẩm"><h2>Bộ lọc</h2><form action="/catalog"><Fields params={params} facets={facets} /></form></aside>
    <div className="filters-mobile"><button ref={trigger} className="filter-trigger" onClick={() => dialog.current?.showModal()} type="button">Bộ lọc</button>
      <dialog ref={dialog} className="filter-dialog" aria-labelledby="filter-title" onClose={() => trigger.current?.focus()}><div className="filter-dialog-head"><h2 id="filter-title">Bộ lọc</h2><button type="button" onClick={() => dialog.current?.close()} aria-label="Đóng bộ lọc">Đóng ×</button></div><form action="/catalog"><Fields params={params} facets={facets} /></form></dialog>
    </div>
  </>;
}
