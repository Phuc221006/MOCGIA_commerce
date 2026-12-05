"use client";

import { useParams, useSearchParams } from "next/navigation";
import React, { Suspense, useCallback, useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ErrorState } from "@/components/admin/ErrorState";
import { LoadingState } from "@/components/admin/LoadingState";
import { PageHeader } from "@/components/admin/PageHeader";
import { ProductGeneralTab } from "@/components/admin/products/ProductGeneralTab";
import { ProductMediaTab } from "@/components/admin/products/ProductMediaTab";
import { ProductPriceTab } from "@/components/admin/products/ProductPriceTab";
import { ProductPublishTab } from "@/components/admin/products/ProductPublishTab";
import { ProductSkuTab } from "@/components/admin/products/ProductSkuTab";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { type AdminSessionContext } from "@/lib/admin-api";
import {
  adminProductApi,
  formatCatalogError,
  type AdminCategory,
  type AdminMedia,
  type AdminPriceEntry,
  type AdminProductDetail,
  type AdminSku,
  type PublishReadinessResponse,
} from "@/lib/admin-product-api";

type TabKey = "general" | "skus" | "media" | "pricing" | "publish";

function ProductEditContent({ session }: { session: AdminSessionContext }) {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get("tab") as TabKey | null) ?? "general";
  const id = params?.id ?? "";

  const [tab, setTab] = useState<TabKey>(initialTab);
  const [product, setProduct] = useState<AdminProductDetail | null>(null);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [skus, setSkus] = useState<AdminSku[]>([]);
  const [media, setMedia] = useState<AdminMedia[]>([]);
  const [prices, setPrices] = useState<AdminPriceEntry[]>([]);
  const [readiness, setReadiness] = useState<PublishReadinessResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const canEdit = session.permissions.includes("admin:catalog:write") || session.roles.includes("OPERATIONS");
  const canEditPricing = session.permissions.includes("admin:pricing:write") || session.roles.includes("OPERATIONS");
  const canReadPricing =
    session.permissions.includes("admin:pricing:read") ||
    session.roles.includes("ADMIN") ||
    session.roles.includes("OPERATIONS") ||
    session.roles.includes("CUSTOMER_SERVICE");

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const [p, cats, skuList, mediaList, readyRes] = await Promise.all([
        adminProductApi.getProduct(id),
        adminProductApi.listCategories("", true),
        adminProductApi.listSkus(id),
        adminProductApi.listMedia(id),
        adminProductApi.getPublishReadiness(id),
      ]);
      const priceList = canReadPricing ? await adminProductApi.listProductPrices(skuList) : [];
      setProduct(p);
      setCategories(cats);
      setSkus(skuList);
      setMedia(mediaList);
      setReadiness(readyRes);
      setPrices(priceList);
    } catch (err) {
      setError(formatCatalogError(err, "Không thể tải chi tiết sản phẩm."));
    } finally {
      setLoading(false);
    }
  }, [id, canReadPricing]);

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
    <div>
      <PageHeader
        title={product?.name ?? "Chi tiết sản phẩm"}
        description={product ? `Slug: ${product.slug} · Phiên bản v${product.version}` : undefined}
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
              tab === t.key ? "bg-[#7c4d2b] text-white" : "border border-[#e5e2dc] bg-white text-[#18181b] hover:bg-stone-50"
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
        <ProductGeneralTab product={product} categories={categories} canEdit={canEdit} onSaved={() => void load()} />
      ) : tab === "skus" ? (
        <ProductSkuTab productId={product.id} skus={skus} canEdit={canEdit} onReload={() => void load()} />
      ) : tab === "media" ? (
        <ProductMediaTab productId={product.id} media={media} skus={skus} canEdit={canEdit} onReload={() => void load()} />
      ) : tab === "pricing" ? (
        <ProductPriceTab skus={skus} prices={prices} canEdit={canEditPricing} onReload={() => void load()} />
      ) : (
        <ProductPublishTab
          productId={product.id}
          status={product.status}
          readiness={readiness}
          canPublish={canEdit}
          onJumpTab={setTab}
          onReload={() => void load()}
        />
      )}
    </div>
  );
}

export default function AdminProductEditPage() {
  return (
    <AdminShell
      crumbs={[
        { label: "Admin", href: "/admin" },
        { label: "Danh sách sản phẩm", href: "/admin/products" },
        { label: "Chi tiết sản phẩm" },
      ]}
    >
      {(session) => (
        <Suspense fallback={<LoadingState />}>
          <ProductEditContent session={session} />
        </Suspense>
      )}
    </AdminShell>
  );
}
