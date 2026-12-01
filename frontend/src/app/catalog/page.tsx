import Link from "next/link";
import Header from "@/components/Header";
import Filters from "@/components/catalog/Filters";
import QueryForm from "@/components/catalog/QueryForm";
import ProductThumb from "@/components/catalog/ProductThumb";
import { CatalogError, first, formatMoney, getCatalog, queryString, type SearchParams } from "@/lib/catalog-api";
import { fallbackProductImageSrc, resolveProductImageSrc } from "@/lib/product-media";
import "../commerce.css";

export const metadata = { title: "Bộ sưu tập | Mộc Gia" };
export const instant = false;
const sorts = [["relevance", "Liên quan"], ["bestselling", "Bán chạy"], ["newest", "Mới nhất"], ["price_asc", "Giá tăng dần"], ["price_desc", "Giá giảm dần"], ["rating", "Đánh giá"]];
function pageLink(params: SearchParams, page: number) { return `/catalog?${queryString({ ...params, page: String(page) })}`; }

export default async function Catalog({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  let result;
  try { result = await getCatalog(params); } catch (error) {
    const invalid = error instanceof CatalogError && error.status === 400;
    return <><a className="skip" href="#main">Đến nội dung chính</a><Header /><main id="main" className="commerce-page wrap"><h1>{invalid ? "Bộ lọc không hợp lệ" : "Không thể tải bộ sưu tập"}</h1><p>{invalid ? "Vui lòng kiểm tra lại đường dẫn hoặc bắt đầu tìm kiếm mới." : "Vui lòng thử lại sau ít phút."}</p><Link href={invalid ? "/catalog" : `/catalog${queryString(params) ? `?${queryString(params)}` : ""}`}>{invalid ? "Xem tất cả sản phẩm" : "Thử lại"}</Link></main></>;
  }
  const { items, facets, pagination } = result.data;
  return <><a className="skip" href="#main">Đến nội dung chính</a><Header /><main id="main" className="commerce-page wrap">
    <nav className="breadcrumbs" aria-label="Đường dẫn"><Link href="/">Trang chủ</Link><span aria-hidden="true">/</span><span>Bộ sưu tập</span></nav>
    <div className="catalog-intro"><p className="eyebrow">MỘC GIA / BỘ SƯU TẬP</p><h1>Những món đồ <em>thân thuộc.</em></h1><p>Chọn một chất liệu, một dáng hình cho không gian của riêng bạn.</p></div>
    {result.meta?.dataSource === "demo" && <p className="commerce-notice">Dữ liệu sản phẩm và giá mang tính minh họa.</p>}
    <div className="catalog-layout"><Filters params={params} facets={facets} /><section aria-labelledby="catalog-results"><h2 className="visually-hidden" id="catalog-results">Kết quả sản phẩm</h2>
      <QueryForm action="/catalog" className="catalog-toolbar" role="search"><label>Tìm sản phẩm<input type="search" name="q" maxLength={120} defaultValue={first(params, "q")} placeholder="Tìm ghế, bàn..." /></label><button type="submit">Tìm kiếm</button><label>Sắp xếp<select name="sort" defaultValue={first(params, "sort") || "relevance"}>{sorts.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>{Object.entries(params).filter(([key]) => !["q", "sort", "page"].includes(key)).flatMap(([key, value]) => (Array.isArray(value) ? value : value ? [value] : []).map((item, i) => <input key={`${key}-${i}`} type="hidden" name={key} value={item} />))}</QueryForm>
      <p className="results-summary" role="status">{pagination.totalItems} sản phẩm</p>
      {items.length ? <div className="catalog-grid">{items.map((item) => {
        const href = `/products/${item.slug}?sku=${encodeURIComponent(item.representativeSkuId)}`;
        const imgSrc = resolveProductImageSrc(item.image?.url, item.slug, item.name);
        const fallbackSrc = fallbackProductImageSrc(item.slug, item.name);
        return (
          <article className="catalog-card" key={item.id}>
            <Link className="catalog-image" href={href}>
              <ProductThumb src={imgSrc} fallbackSrc={fallbackSrc} alt={item.image?.alt || item.name} width={800} height={1000} loading="lazy" />
              <span>{item.categoryLabel}</span>
            </Link>
            <h3><Link href={href}>{item.name}</Link></h3>
            <p>{item.subtitle}</p>
            <p>{item.priceRange ? `${item.priceRange.min.amount !== item.priceRange.max.amount ? "Từ " : ""}${formatMoney(item.priceRange.min)}` : "Chưa có giá"}</p>
            <p>{item.availability.label}</p>
          </article>
        );
      })}</div> : <div className="empty-results"><p>{pagination.totalItems ? "Trang này không có sản phẩm." : "Không tìm thấy sản phẩm phù hợp."}</p><Link href="/catalog">Xem tất cả sản phẩm</Link></div>}
      {pagination.totalPages > 1 && <nav className="pagination" aria-label="Phân trang">{pagination.page > 1 && <Link href={pageLink(params, pagination.page - 1)}>Trang trước</Link>}<span>Trang {pagination.page} / {pagination.totalPages}</span>{pagination.page < pagination.totalPages && <Link href={pageLink(params, pagination.page + 1)}>Trang sau</Link>}</nav>}
    </section></div></main><footer><div className="wrap"><Link href="/">MỘC GIA · Về trang chủ</Link></div></footer></>;
}
