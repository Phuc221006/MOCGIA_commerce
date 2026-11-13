/* eslint-disable @next/next/no-img-element -- sample images remain externally hosted placeholders. */
import Link from "next/link";
import Header from "@/components/Header";
import Filters, { type FacetValues } from "@/components/catalog/Filters";
import { availabilityLabels, facetNames, first, formatPrice, searchProducts, taxonomyId, validateQuery, values, type Availability, type Match, type SearchParams } from "@/lib/catalog";
import "../commerce.css";

export const metadata = { title: "Bộ sưu tập minh họa | Mộc Gia", robots: { index: false, follow: false } };
export const instant = false;
const sortOptions = [["relevance", "Liên quan"], ["bestselling", "Bán chạy"], ["newest", "Mới nhất"], ["price_asc", "Giá tăng dần"], ["price_desc", "Giá giảm dần"], ["rating", "Đánh giá"]];
const priceKeys = ["minPrice", "maxPrice", "minWidthMm", "maxWidthMm", "minDepthMm", "maxDepthMm", "minHeightMm", "maxHeightMm", "minRating"];

function facetCounts(matches: Match[], params: SearchParams): FacetValues {
  return Object.fromEntries(facetNames.map((key) => {
    const counts = new Map<string, number>();
    matches.forEach(({ product, skus }) => {
      const options = key === "category" || key === "room" || key === "style" ? [taxonomyId(product[key])] : [...new Set(skus.map((sku) => key === "material" ? sku.materialId : key === "color" ? sku.colorId : sku.availability))];
      options.forEach((option) => counts.set(option, (counts.get(option) ?? 0) + 1));
    });
    values(params, key).forEach((value) => { if (!counts.has(value)) counts.set(value, 0); });
    return [key, [...counts.entries()].map(([value, count]) => ({ value, count }))];
  })) as FacetValues;
}

function queryLink(params: SearchParams, page: number) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => { if (key !== "page") (Array.isArray(value) ? value : value ? [value] : []).forEach((item) => { if (item) query.append(key, item); }); });
  query.set("page", String(page));
  return `/catalog?${query}`;
}

export default async function Catalog({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  if (!validateQuery(params)) return <><Header /><main className="commerce-page wrap"><h1>Bộ lọc không hợp lệ</h1><p>Vui lòng kiểm tra lại đường dẫn hoặc bắt đầu tìm kiếm mới.</p><Link href="/catalog">Xem tất cả sản phẩm minh họa</Link></main></>;
  const matches = searchProducts(params);
  const page = Number(first(params, "page") || "1");
  const pageSize = Number(first(params, "pageSize") || "12");
  const pageCount = Math.ceil(matches.length / pageSize);
  const visible = matches.slice((page - 1) * pageSize, page * pageSize);
  const facets = facetCounts(matches, params);
  return <><a className="skip" href="#main">Đến nội dung chính</a><Header /><main id="main" className="commerce-page wrap">
    <nav className="breadcrumbs" aria-label="Đường dẫn"><Link href="/">Trang chủ</Link><span aria-hidden="true">/</span><span>Bộ sưu tập</span></nav>
    <div className="catalog-intro"><p className="eyebrow">MỘC GIA / BỘ SƯU TẬP</p><h1>Những món đồ <em>thân thuộc.</em></h1><p>Chọn một chất liệu, một dáng hình cho không gian của riêng bạn.</p></div>
    <p className="commerce-notice">Dữ liệu mẫu: sản phẩm, giá, đánh giá và tình trạng chỉ mang tính minh họa; chưa kết nối hệ thống bán hàng.</p>
    <div className="catalog-layout"><Filters params={params} facets={facets} /><section aria-labelledby="catalog-results"><h2 className="visually-hidden" id="catalog-results">Kết quả sản phẩm</h2>
      <form action="/catalog" className="catalog-toolbar" role="search"><label>Tìm sản phẩm<input type="search" name="q" maxLength={120} defaultValue={first(params, "q")} placeholder="Tìm ghế, bàn..." /></label><button type="submit">Tìm kiếm</button><label>Sắp xếp<select name="sort" defaultValue={first(params, "sort") || "relevance"}>{sortOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>{[...facetNames, ...priceKeys, "pageSize"].flatMap((key) => values(params, key).map((value, i) => <input key={`${key}-${i}`} type="hidden" name={key} value={value} />))}</form>
      <p className="results-summary" role="status">{matches.length} sản phẩm minh họa</p>
      {visible.length ? <div className="catalog-grid">{visible.map(({ product, skus }) => { const sku = skus.reduce((a, b) => a.price === null ? b : b.price === null || Number(a.price) <= Number(b.price) ? a : b); return <article className="catalog-card" key={product.id}><a className="catalog-image" href={`/products/${product.slug}?sku=${encodeURIComponent(sku.id)}`}><img src={sku.media[0].url} alt={sku.media[0].alt} width={sku.media[0].width} height={sku.media[0].height} loading="lazy" /><span>{product.category}</span></a><h3><a href={`/products/${product.slug}?sku=${encodeURIComponent(sku.id)}`}>{product.name}</a></h3><p>{sku.material} · {sku.color}</p><p>Giá minh họa {sku.price !== null && skus.some((s) => s.price !== null && s.price !== sku.price) ? "từ " : ""}{sku.price === null ? "Chưa có giá" : formatPrice(sku.price)}</p><p>{availabilityLabels[sku.availability as Availability]}</p></article>; })}</div> : <div className="empty-results"><p>{matches.length ? "Trang này không có sản phẩm." : "Không tìm thấy sản phẩm minh họa phù hợp."}</p><Link href="/catalog">Xem tất cả sản phẩm</Link></div>}
      {pageCount > 1 && <nav className="pagination" aria-label="Phân trang">{Array.from({ length: pageCount }, (_, i) => <a key={i} href={queryLink(params, i + 1)} aria-current={page === i + 1 ? "page" : undefined}>{i + 1}</a>)}</nav>}
    </section></div>
  </main><footer><div className="wrap"><Link href="/">MỘC GIA · Về trang chủ</Link></div></footer></>;
}
