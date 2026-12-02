"use client";
import { useRef } from "react";
import { first, values, type Facet, type SearchParams } from "@/lib/catalog-api";
import QueryForm from "@/components/catalog/QueryForm";
function Fields({ params, facets }: { params: SearchParams; facets: Facet[] }) {
  return <>
    <input type="hidden" name="q" value={first(params, "q")} /><input type="hidden" name="sort" value={first(params, "sort") || "relevance"} />
    {facets.filter((facet) => facet.values?.length).map((facet) => <fieldset className="filter-group" key={facet.id}><legend>{facet.label}</legend>{facet.values?.map((value) => <label key={value.id}><input type="checkbox" name={facet.id} value={value.id} defaultChecked={values(params, facet.id).includes(value.id)} /> <span>{value.label} ({value.count})</span></label>)}</fieldset>)}
    <fieldset className="filter-group"><legend>Giá (₫)</legend><div className="range-fields"><label>Từ<input type="number" name="minPrice" min="0" step="1" defaultValue={first(params, "minPrice")} /></label><label>Đến<input type="number" name="maxPrice" min="0" step="1" defaultValue={first(params, "maxPrice")} /></label></div></fieldset>
    <button className="commerce-button" type="submit">Áp dụng bộ lọc</button> <a className="clear-link" href="/catalog">Xóa tất cả</a>
  </>;
}
export default function Filters({ params, facets }: { params: SearchParams; facets: Facet[] }) {
  const dialog = useRef<HTMLDialogElement>(null); const trigger = useRef<HTMLButtonElement>(null);
  return <><aside className="filters-desktop" aria-label="Bộ lọc sản phẩm"><h2>Bộ lọc</h2><QueryForm action="/catalog"><Fields params={params} facets={facets} /></QueryForm></aside><div className="filters-mobile"><button ref={trigger} className="filter-trigger" onClick={() => dialog.current?.showModal()} type="button">Bộ lọc</button><dialog ref={dialog} className="filter-dialog" aria-labelledby="filter-title" onClose={() => trigger.current?.focus()}><div className="filter-dialog-head"><h2 id="filter-title">Bộ lọc</h2><button type="button" onClick={() => dialog.current?.close()} aria-label="Đóng bộ lọc">Đóng ×</button></div><QueryForm action="/catalog"><Fields params={params} facets={facets} /></QueryForm></dialog></div></>;
}
