import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Gallery from "@/components/catalog/Gallery";
import { availabilityLabels, formatPrice, products, type SearchParams } from "@/lib/catalog";
import "../../commerce.css";

export const metadata = { title: "Sản phẩm minh họa | Mộc Gia", robots: { index: false, follow: false } };
export const instant = false;
export default async function ProductDetail({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<SearchParams> }) {
  const { slug } = await params;
  const query = await searchParams;
  const product = products.find((item) => item.slug === slug);
  if (!product) notFound();
  const requested = query.sku;
  const invalid = Object.keys(query).some((key) => key !== "sku") || Array.isArray(requested) || (typeof requested === "string" && !/^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/.test(requested));
  if (invalid) return <><Header /><main className="commerce-page wrap"><h1>Liên kết lựa chọn không hợp lệ</h1><p>Vui lòng mở lại trang sản phẩm và chọn một phiên bản hợp lệ.</p><Link href={`/products/${product.slug}`}>Xem lại sản phẩm minh họa</Link></main></>;
  const unavailable = typeof requested === "string" && !product.skus.some((item) => item.id === requested);
  const sku = unavailable ? undefined : product.skus.find((item) => item.id === requested) ?? product.skus[0];
  const imageSet = sku?.media ?? product.skus[0].media;
  return <><a className="skip" href="#main">Đến nội dung chính</a><Header /><main id="main" className="commerce-page wrap">
    <nav className="breadcrumbs" aria-label="Đường dẫn"><Link href="/">Trang chủ</Link><span aria-hidden="true">/</span><Link href="/catalog">Bộ sưu tập</Link><span aria-hidden="true">/</span><span>{product.name}</span></nav>
    <p className="commerce-notice">Dữ liệu mẫu: hình ảnh, giá, kích thước và tình trạng chỉ mang tính minh họa; chưa kết nối hệ thống bán hàng.</p>
    <div className="pdp-layout"><Gallery key={sku?.id ?? "unselected"} images={imageSet} /><section className="pdp-info"><p className="eyebrow">MỘC GIA / {product.category}</p><h1>{product.name}</h1><p className="pdp-description">{product.description}</p>
      {unavailable && <p className="selection-notice" role="status">Phiên bản trong liên kết không khả dụng. Vui lòng chọn lại màu bên dưới.</p>}
      <p className="pdp-price">{sku ? sku.price === null ? "Giá minh họa chưa có" : `Giá minh họa · ${formatPrice(sku.price)}` : "Chọn phiên bản để xem giá minh họa"}</p>
      <div className="variant-list" role="group" aria-label="Chọn màu minh họa"><p>Màu sắc {sku && <strong>· {sku.color}</strong>}</p><div>{product.skus.map((item) => <a key={item.id} href={`/products/${product.slug}?sku=${encodeURIComponent(item.id)}`} aria-current={sku?.id === item.id ? "true" : undefined}>{item.color}{sku?.id === item.id && <span aria-hidden="true"> ✓</span>}</a>)}</div></div>
      {sku ? <div className="sku-facts"><p><strong>Tình trạng:</strong> {availabilityLabels[sku.availability]}</p><p><strong>Mã SKU mẫu:</strong> {sku.code}</p><p><strong>Chất liệu minh họa:</strong> {sku.material}</p><p><strong>Kích thước minh họa:</strong> {sku.width} × {sku.depth} × {sku.height} mm (rộng × sâu × cao)</p></div> : <p>Chưa chọn phiên bản sản phẩm.</p>}
      <button className="commerce-button purchase-disabled" type="button" disabled>Thêm vào giỏ hàng</button><p className="purchase-hint">Giỏ hàng và đặt mua chưa hoạt động trong bản dữ liệu mẫu.</p>
      <details><summary>Chi tiết và hướng dẫn đo</summary><p>Thông tin kích thước chỉ là ví dụ. Trước khi lựa chọn, hãy đo chiều rộng, chiều cao cửa ra vào, lối đi và thang máy để kiểm tra đường vận chuyển.</p></details>
      <details><summary>Bảo hành, chăm sóc và đổi trả</summary><p>Thông tin chính thức sẽ được bổ sung sau khi xác nhận.</p></details>
      <p className="purchase-hint">Thông tin giao hàng và lắp đặt sẽ được xác nhận khi dịch vụ báo giá sẵn sàng.</p>
    </section></div>
  </main><footer><div className="wrap"><Link href="/catalog">← Quay lại bộ sưu tập</Link></div></footer></>;
}
