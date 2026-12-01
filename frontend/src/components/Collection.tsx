import Link from "next/link";
import { connection } from "next/server";
import QueryForm from "@/components/catalog/QueryForm";
import ProductThumb from "@/components/catalog/ProductThumb";
import { formatMoney, getCatalog, type ProductCard } from "@/lib/catalog-api";
import { fallbackProductImageSrc, resolveProductImageSrc } from "@/lib/product-media";

export default async function Collection() {
  await connection();
  let items: ProductCard[] = [];
  let totalItems = 0;
  let isDemo = false;
  let failed = false;

  try {
    const result = await getCatalog({ page: "1", pageSize: "8" });
    items = result.data.items;
    totalItems = result.data.pagination.totalItems;
    isDemo = result.meta?.dataSource === "demo";
  } catch {
    failed = true;
  }

  return (
    <section className="collection section-pad" id="collections">
      <div className="wrap">
        <div className="section-heading">
          <div>
            <p className="eyebrow">
              NHỮNG MÓN ĐỒ ĐƯỢC YÊU MẾN <span>02 / 03</span>
            </p>
            <h2>
              Chạm vào <em>tự nhiên.</em>
            </h2>
          </div>
          <Link className="text-link" href="/catalog">
            {totalItems > 0 ? `Xem toàn bộ ${totalItems} sản phẩm` : "Xem toàn bộ sản phẩm"}{" "}
            <span aria-hidden="true">↗</span>
          </Link>
        </div>

        <p className="sample-note">
          {isDemo
            ? "Bộ sưu tập minh họa từ Catalog API · Giá và tồn kho mang tính trình diễn"
            : "Bộ sưu tập tuyển chọn · Không gian sống Mộc Gia"}
        </p>

        <QueryForm action="/catalog" className="search-form" id="search" role="search">
          <label htmlFor="product-search">Tìm sản phẩm trong bộ sưu tập</label>
          <div>
            <input
              id="product-search"
              name="q"
              type="search"
              maxLength={120}
              placeholder="Ví dụ: sofa, bàn ăn, giường gỗ..."
              autoComplete="off"
            />
            <button type="submit">
              Tìm kiếm <span aria-hidden="true">↗</span>
            </button>
          </div>
        </QueryForm>

        {failed ? (
          <div className="collection-fallback" role="status">
            <p>Không thể tải danh sách sản phẩm nổi bật lúc này. Vui lòng thử mở trang bộ sưu tập trực tiếp.</p>
            <Link className="text-link" href="/catalog">
              Mở bộ sưu tập <span aria-hidden="true">↗</span>
            </Link>
          </div>
        ) : (
          <div className="product-grid">
            {items.map((item) => {
              const href = `/products/${encodeURIComponent(item.slug)}?sku=${encodeURIComponent(item.representativeSkuId)}`;
              const imgSrc = resolveProductImageSrc(item.image?.url, item.slug, item.name);
              const fallbackSrc = fallbackProductImageSrc(item.slug, item.name);
              const priceText = item.priceRange
                ? `${item.priceRange.min.amount !== item.priceRange.max.amount ? "Từ " : ""}${formatMoney(item.priceRange.min)}`
                : "Chưa có giá";
              return (
                <article className="product" key={item.id}>
                  <Link className="product-image" href={href}>
                    <ProductThumb
                      src={imgSrc}
                      fallbackSrc={fallbackSrc}
                      alt={item.image?.alt || item.name}
                      width={800}
                      height={1000}
                      loading="lazy"
                    />
                    <span>{item.categoryLabel}</span>
                  </Link>
                  <div className="product-info">
                    <div>
                      <h3>
                        <Link href={href}>{item.name}</Link>
                      </h3>
                      <p>{item.subtitle}</p>
                    </div>
                    <span className="product-arrow" aria-hidden="true">
                      ↗
                    </span>
                  </div>
                  <p className="price">{priceText} · {item.availability.label}</p>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
