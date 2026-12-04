"use client";

import { useParams, useSearchParams } from "next/navigation";
import React, { Suspense, useCallback, useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ErrorState } from "@/components/admin/ErrorState";
import { LoadingState } from "@/components/admin/LoadingState";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { ProductGeneralTab } from "@/components/admin/products/ProductGeneralTab";
import { ProductMediaTab } from "@/components/admin/products/ProductMediaTab";
import { ProductPriceTab } from "@/components/admin/products/ProductPriceTab";
import { ProductPublishTab } from "@/components/admin/products/ProductPublishTab";
import { ProductSkuTab } from "@/components/admin/products/ProductSkuTab";
import { AdminApiError } from "@/lib/admin-api";
import {
  adminProductApi,
  type AdminAttributeOption,
  type AdminCategory,
  type AdminMedia,
  type AdminPriceEntry,
  type AdminProductDetail,
  type AdminSku,
  type PublishReadinessResponse,
} from "@/lib/admin-product-api";

type TabKey = "general" | "skus" | "media" | "pricing" | "publish";

function ProductDetailContent() {
  const params = useParams<{ id: string }>();
  const search = useSearchParams();
  const id = params?.id ?? "";
  const initialTab = (search.get("tab") as TabKey | null) ?? "general";

  const [tab, setTab] = useState<TabKey>(initialTab);
  const [product, setProduct] = useState<AdminProductDetail | null>(null);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [attributes, setAttributes] = useState<AdminAttributeOption[]>([]);
  const [skus, setSkus] = useState<AdminSku[]>([]);
  const [media, setMedia] = useState<AdminMedia[]>([]);
  const [prices, setPrices] = useState<AdminPriceEntry[]>([]);
  const [readiness, setReadiness] = useState<PublishReadinessResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const [p, cats, attrs, skuList, mediaList, priceList, readyRes] = await Promise.all([
        adminProductApi.getProduct(id),
        adminProductApi.listCategories(),
        adminProductApi.listAttributes(),
        adminProductApi.listSkus(id),
        adminProductApi.listMedia(id),
        adminProductApi.listPrices(id),
        adminProductApi.getPublishReadiness(id),
      ]);
      setProduct(p);
      setCategories(cats);
      setAttributes(attrs);
      setSkus(skuList);
      setMedia(mediaList);
      setPrices(priceList);
      setReadiness(readyRes);
    } catch (err) {
      setError(err instanceof AdminApiError ? err.message : "Không thể tải chi tiết sản phẩm.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void load();
    });
    return () => {
      active = false;
    };
  }, [load]);

  const tabs: { key: TabKey; label: string }[] = [
    { key: "general", label: "Thông tin chung" },
    { key: "skus", label: `SKU & Biến thể (${skus.length})` },
    { key: "media", label: `Hình ảnh (${media.length})` },
    { key: "pricing", label: `Giá bán (${prices.length})` },
    { key: "publish", label: "Kiểm tra xuất bản" },
  ];

  return (
    <AdminShell
      crumbs={[
        { label: "Admin", href: "/admin" },
        { label: "Danh sách sản phẩm", href: "/admin/products" },
        { label: product?.name ?? "Chi tiết sản phẩm" },
      ]}
    >
      {(session) => {
        const canEdit = session.roles.includes("ADMIN") || session.roles.includes("OPERATIONS");
        return (
          <div>
            <PageHeader
              title={product?.name ?? "Chi tiết sản phẩm"}
              description={product ? `Slug: ${product.slug}` : undefined}
              actions={
                product ? (
                  <StatusBadge
                    label={product.status}
                    variant={product.status === "PUBLISHED" ? "green" : product.status === "ARCHIVED" ? "red" : "gray"}
                  />
                ) : null
              }
            />

            <div role="tablist" aria-label="Các mục sản phẩm" className="mb-5 flex flex-wrap gap-2 border-b border-[#e5e2dc] pb-3">
              {tabs.map((t) => (
                <button
                  key={t.key}
                  role="tab"
                  aria-selected={tab === t.key}
                  type="button"
                  onClick={() => setTab(t.key)}
                  className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
                    tab === t.key ? "bg-[#7c4d2b] text-white" : "bg-white text-[#18181b] border border-[#e5e2dc] hover:bg-stone-50"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {loading ? (
              <LoadingState />
            ) : error || !product ? (
              <ErrorState message={error ?? "Không tìm thấy sản phẩm."} onRetry={() => void load()} />
            ) : tab === "general" ? (
              <ProductGeneralTab
                product={product}
                categories={categories}
                attributes={attributes}
                canEdit={canEdit}
                onSaved={() => void load()}
              />
            ) : tab === "skus" ? (
              <ProductSkuTab
                productId={product.id}
                skus={skus}
                attributes={attributes}
                canEdit={canEdit}
                onReload={() => void load()}
              />
            ) : tab === "media" ? (
              <ProductMediaTab
                productId={product.id}
                media={media}
                skus={skus}
                canEdit={canEdit}
                onReload={() => void load()}
              />
            ) : tab === "pricing" ? (
              <ProductPriceTab
                skus={skus}
                prices={prices}
                canEdit={canEdit}
                onReload={() => void load()}
              />
            ) : (
              <ProductPublishTab
                productId={product.id}
                status={product.status}
                readiness={readiness}
                canPublish={canEdit}
                onJumpTab={(t) => setTab(t)}
                onReload={() => void load()}
              />
            )}
          </div>
        );
      }}
    </AdminShell>
  );
}

export default function AdminProductDetailPage() {
  return (
    <Suspense fallback={<LoadingState message="Đang tải chi tiết sản phẩm..." />}>
      <ProductDetailContent />
    </Suspense>
  );
}
