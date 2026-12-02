import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Gallery from "@/components/catalog/Gallery";
import VariantSelector from "@/components/catalog/VariantSelector";
import { CatalogError, formatMoney, getProduct, queryString, type SearchParams } from "@/lib/catalog-api";
import "../../commerce.css";

export const metadata = { title: "Sản phẩm | Mộc Gia" };
export const instant = false;
export default async function ProductDetail({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<SearchParams> }) {
  const { slug } = await params; const query = await searchParams;
  let result;
  try { result = await getProduct(slug, query); } catch (error) {
    if (error instanceof CatalogError && error.status === 404) notFound();
    const invalid = error instanceof CatalogError && error.status === 400;
    return <><a className="skip" href="#main">Đến nội dung chính</a><Header /><main id="main" className="commerce-page wrap"><h1>{invalid ? "Liên kết lựa chọn không hợp lệ" : "Không thể tải sản phẩm"}</h1><p>{invalid ? "Vui lòng mở lại trang sản phẩm và chọn một phiên bản hợp lệ." : "Vui lòng thử lại sau ít phút."}</p><Link href={invalid ? `/products/${slug}` : `/products/${slug}${queryString(query) ? `?${queryString(query)}` : ""}`}>{invalid ? "Xem lại sản phẩm" : "Thử lại"}</Link></main></>;
  }
  const product = result.data; const sku = product.skus.find((item) => item.id === product.selectedSkuId);
  return <><a className="skip" href="#main">Đến nội dung chính</a><Header /><main id="main" className="commerce-page wrap">
    <nav className="breadcrumbs" aria-label="Đường dẫn"><Link href="/">Trang chủ</Link><span aria-hidden="true">/</span><Link href="/catalog">Bộ sưu tập</Link><span aria-hidden="true">/</span><span>{product.name}</span></nav>
    {result.meta?.dataSource === "demo" && <p className="commerce-notice">Dữ liệu sản phẩm và giá mang tính minh họa.</p>}
    <div className="pdp-layout"><Gallery key={sku?.id ?? "unselected"} images={sku?.media?.length ? sku.media : product.media ?? []} /><section className="pdp-info"><p className="eyebrow">MỘC GIA / {product.category.label}</p><h1>{product.name}</h1><p className="pdp-description">{product.description}</p>
      {product.selectionNotice && <p className="selection-notice" role="status">Phiên bản trong liên kết không khả dụng. Vui lòng chọn lại bên dưới.</p>}
      <p className="pdp-price">{sku ? sku.price ? formatMoney(sku.price) : "Chưa có giá" : "Chọn phiên bản để xem giá"}</p>
      <VariantSelector slug={product.slug} options={product.options} skus={product.skus} selected={sku} />
      {sku ? <div className="sku-facts"><p><strong>Tình trạng:</strong> {sku.availability.label}</p><p><strong>Mã SKU:</strong> {sku.code}</p>{sku.dimensionsMm && <p><strong>Kích thước:</strong> {sku.dimensionsMm.width} × {sku.dimensionsMm.depth} × {sku.dimensionsMm.height} mm (rộng × sâu × cao)</p>}</div> : <p>Chưa chọn phiên bản sản phẩm.</p>}
      <button className="commerce-button purchase-disabled" type="button" disabled>Thêm vào giỏ hàng</button><p className="purchase-hint">Tính năng đặt mua đang được chuẩn bị.</p>
      <details><summary>Chi tiết và hướng dẫn đo</summary><p>Trước khi lựa chọn, hãy đo chiều rộng, chiều cao cửa ra vào, lối đi và thang máy để kiểm tra đường vận chuyển.</p></details><details><summary>Bảo hành, chăm sóc và đổi trả</summary><p>Thông tin chính thức sẽ được bổ sung sau khi xác nhận.</p></details><p className="purchase-hint">Thông tin giao hàng và lắp đặt sẽ được xác nhận khi dịch vụ báo giá sẵn sàng.</p>
    </section></div></main><footer><div className="wrap"><Link href="/catalog">← Quay lại bộ sưu tập</Link></div></footer></>;
}
