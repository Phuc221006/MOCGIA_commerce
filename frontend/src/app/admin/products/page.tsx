"use client";

import Link from "next/link";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { DataTable, type Column } from "@/components/admin/DataTable";
import { EmptyState } from "@/components/admin/EmptyState";
import { ErrorState } from "@/components/admin/ErrorState";
import { FilterBar } from "@/components/admin/FilterBar";
import { LoadingState } from "@/components/admin/LoadingState";
import { PageHeader } from "@/components/admin/PageHeader";
import { Pagination } from "@/components/admin/Pagination";
import { PermissionGuard } from "@/components/admin/PermissionGuard";
import { SearchInput } from "@/components/admin/SearchInput";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { useToast } from "@/components/admin/ToastProvider";
import { type AdminSessionContext } from "@/lib/admin-api";
import {
  adminProductApi,
  formatCatalogError,
  type AdminCategory,
  type AdminProductListResponse,
  type AdminProductSummary,
} from "@/lib/admin-product-api";

export default function AdminProductsPage() {
  return (
    <AdminShell crumbs={[{ label: "Admin", href: "/admin" }, { label: "Danh sách sản phẩm" }]}>
      {(session) => <ProductListBody session={session} />}
    </AdminShell>
  );
}

function ProductListBody({ session }: { session: AdminSessionContext }) {
  const { push } = useToast();
  const [data, setData] = useState<AdminProductListResponse | null>(null);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [q, setQ] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [status, setStatus] = useState("NON_ARCHIVED");
  const [page, setPage] = useState(1); // UI 1-based; API is 0-based
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<{ item: AdminProductSummary; action: "publish" | "archive" | "delete" } | null>(null);
  const [busy, setBusy] = useState(false);

  const canWrite = session.permissions.includes("admin:catalog:write") || session.roles.includes("OPERATIONS");
  const canDelete = session.permissions.includes("admin:catalog:delete");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [listRes, catRes] = await Promise.all([
        adminProductApi.listProducts({ page: page - 1, pageSize: 20, q, status, categoryId: categoryId || undefined }),
        adminProductApi.listCategories("", false),
      ]);
      setData(listRes);
      setCategories(catRes);
    } catch (err) {
      setError(formatCatalogError(err, "Không thể tải danh sách sản phẩm."));
    } finally {
      setLoading(false);
    }
  }, [page, q, status, categoryId]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void load();
    });
    return () => {
      active = false;
    };
  }, [load]);

  const categoryMap = useMemo(() => new Map(categories.map((c) => [c.id, c.name])), [categories]);

  const visibleItems = useMemo(() => data?.items ?? [], [data]);

  const runAction = async () => {
    if (!confirmTarget) return;
    setBusy(true);
    try {
      if (confirmTarget.action === "publish") {
        await adminProductApi.publishProduct(confirmTarget.item.id);
        push(`Đã xuất bản sản phẩm "${confirmTarget.item.name}".`, "success");
      } else if (confirmTarget.action === "archive") {
        await adminProductApi.archiveProduct(confirmTarget.item.id);
        push(`Đã ngừng bán sản phẩm "${confirmTarget.item.name}".`, "success");
      } else {
        await adminProductApi.deleteProduct(confirmTarget.item.id);
        push(`Đã xóa sản phẩm nháp "${confirmTarget.item.name}".`, "success");
      }
      setConfirmTarget(null);
      if (confirmTarget.action === "delete" && data?.items.length === 1 && page > 1) setPage(page - 1);
      else void load();
    } catch (err) {
      push(formatCatalogError(err, "Thao tác thất bại."), "error");
    } finally {
      setBusy(false);
    }
  };

  const columns: Column<AdminProductSummary>[] = [
    {
      key: "thumb",
      header: "Ảnh",
      render: (r) =>
        r.thumbnailUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={r.thumbnailUrl} alt={r.name} className="h-12 w-10 rounded bg-stone-100 object-cover" />
        ) : (
          <div className="flex h-12 w-10 items-center justify-center rounded bg-stone-100 text-[10px] text-[#71717a]">Trống</div>
        ),
    },
    {
      key: "name",
      header: "Sản phẩm",
      render: (r) => (
        <div>
          <Link href={`/admin/products/${r.id}`} className="font-semibold text-[#18181b] hover:text-[#7c4d2b] hover:underline">
            {r.name}
          </Link>
          <div className="font-mono text-xs text-[#71717a]">{r.slug}</div>
        </div>
      ),
    },
    { key: "category", header: "Danh mục", render: (r) => r.categoryName ?? categoryMap.get(r.categoryId) ?? r.categoryId },
    { key: "skuCount", header: "Số SKU", render: (r) => <b>{r.skuCount ?? 0}</b> },
    {
      key: "price",
      header: "Khoảng giá",
      render: (r) =>
        r.minPriceVnd != null
          ? r.maxPriceVnd && r.maxPriceVnd !== r.minPriceVnd
            ? `${Number(r.minPriceVnd).toLocaleString("vi-VN")} – ${Number(r.maxPriceVnd).toLocaleString("vi-VN")} ₫`
            : `${Number(r.minPriceVnd).toLocaleString("vi-VN")} ₫`
          : "Chưa có giá",
    },
    {
      key: "status",
      header: "Trạng thái",
      render: (r) => (
        <StatusBadge
          label={r.status}
          variant={r.status === "PUBLISHED" ? "green" : r.status === "ARCHIVED" ? "red" : "gray"}
        />
      ),
    },
    {
      key: "actions",
      header: "Thao tác",
      render: (r) => (
        <div className="flex flex-wrap gap-1.5">
          <Link href={`/admin/products/${r.id}`} className="rounded border border-[#e5e2dc] px-2 py-1 text-xs hover:bg-stone-50">
            {canWrite ? "Sửa" : "Xem"}
          </Link>
          <Link href={`/admin/products/${r.id}?tab=skus`} className="rounded border border-[#e5e2dc] px-2 py-1 text-xs hover:bg-stone-50">
            SKU
          </Link>
          <Link href={`/admin/products/${r.id}?tab=media`} className="rounded border border-[#e5e2dc] px-2 py-1 text-xs hover:bg-stone-50">
            Ảnh
          </Link>
          {canWrite && r.status === "DRAFT" ? (
            <button type="button" onClick={() => setConfirmTarget({ item: r, action: "publish" })} className="rounded border border-emerald-200 px-2 py-1 text-xs text-emerald-800 hover:bg-emerald-50">
              Xuất bản
            </button>
          ) : null}
          {canWrite && r.status !== "ARCHIVED" ? (
            <button type="button" onClick={() => setConfirmTarget({ item: r, action: "archive" })} className="rounded border border-amber-200 px-2 py-1 text-xs text-amber-800 hover:bg-amber-50">
              Ngừng bán
            </button>
          ) : null}
          {canDelete && r.status === "DRAFT" && (r.skuCount ?? 0) === 0 ? (
            <button type="button" aria-label={`Xóa sản phẩm ${r.name}`} onClick={() => setConfirmTarget({ item: r, action: "delete" })} className="inline-flex items-center gap-1 rounded border border-red-300 px-2 py-1 text-xs text-red-700 hover:bg-red-50">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6" /></svg>
              Xóa
            </button>
          ) : null}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Danh sách sản phẩm"
        description="Quản lý danh mục sản phẩm Mộc Gia. Sản phẩm nháp đủ điều kiện có thể xóa; sản phẩm đã có SKU hoặc dữ liệu nghiệp vụ cần ngừng bán để giữ lịch sử."
        actions={
          <PermissionGuard session={session} requiredPermission="admin:catalog:write">
            <Link href="/admin/products/new" className="rounded-md bg-[#7c4d2b] px-4 py-2 text-sm font-semibold text-white hover:bg-[#633c20]">
              + Thêm sản phẩm
            </Link>
          </PermissionGuard>
        }
      />

      {data ? (
        <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4" role="group" aria-label="Lọc sản phẩm theo trạng thái">
          {(
            [
              { key: "ALL", label: "Tất cả", count: data.counts?.total ?? data.totalItems, textClass: "text-[#18181b]" },
              { key: "PUBLISHED", label: "Đang hoạt động", count: data.counts?.published ?? 0, textClass: "text-emerald-700" },
              { key: "DRAFT", label: "Nháp", count: data.counts?.draft ?? 0, textClass: "text-stone-700" },
              { key: "ARCHIVED", label: "Lưu trữ", count: data.counts?.archived ?? 0, textClass: "text-red-700" },
            ] as const
          ).map((card) => {
            const selected = status === card.key;
            return (
              <button
                key={card.key}
                type="button"
                aria-pressed={selected}
                onClick={() => {
                  setStatus(selected ? "NON_ARCHIVED" : card.key);
                  setPage(1);
                }}
                className={`cursor-pointer rounded-lg border p-3 text-left transition-all duration-150 ${
                  selected
                    ? "border-[#7c4d2b] bg-[#faf5f0] ring-2 ring-[#7c4d2b]/20"
                    : "border-[#e5e2dc] bg-white hover:border-[#7c4d2b]/50 hover:bg-[#faf8f5]"
                }`}
              >
                <div className="text-xs font-medium text-[#71717a]">{card.label}</div>
                <div className={`text-lg font-bold ${card.textClass}`}>{card.count}</div>
              </button>
            );
          })}
        </div>
      ) : null}

      <FilterBar>
        <SearchInput value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Tìm tên hoặc slug..." />
        <select value={categoryId} onChange={(e) => { setCategoryId(e.target.value); setPage(1); }} aria-label="Lọc danh mục" className="rounded-md border border-[#e5e2dc] bg-white px-3 py-2 text-sm">
          <option value="">Tất cả danh mục</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Lọc trạng thái" className="rounded-md border border-[#e5e2dc] bg-white px-3 py-2 text-sm">
          <option value="NON_ARCHIVED">Mặc định (Ẩn lưu trữ)</option>
          <option value="ALL">Tất cả trạng thái</option>
          <option value="PUBLISHED">Đang hoạt động (PUBLISHED)</option>
          <option value="DRAFT">Nháp (DRAFT)</option>
          <option value="ARCHIVED">Lưu trữ (ARCHIVED)</option>
        </select>
      </FilterBar>

      {loading ? (
        <LoadingState message="Đang tải danh sách sản phẩm..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : visibleItems.length === 0 ? (
        <EmptyState title="Không có sản phẩm phù hợp" description="Hãy thử đổi bộ lọc hoặc thêm sản phẩm mới." />
      ) : (
        <>
          <DataTable columns={columns} rows={visibleItems} rowKey={(r) => r.id} />
          <Pagination page={data ? data.page + 1 : 1} totalPages={data?.totalPages ?? 1} onPageChange={setPage} />
        </>
      )}

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        title={confirmTarget?.action === "publish" ? "Xuất bản sản phẩm" : confirmTarget?.action === "delete" ? "Xóa vĩnh viễn sản phẩm nháp" : "Ngừng bán sản phẩm"}
        message={
          confirmTarget?.action === "publish"
            ? `Xuất bản "${confirmTarget.item.name}" lên Storefront?`
            : confirmTarget?.action === "delete"
              ? `Xóa vĩnh viễn "${confirmTarget?.item.name}"? Chỉ sản phẩm nháp chưa có SKU và dữ liệu nghiệp vụ mới đủ điều kiện. Thao tác không thể hoàn tác.`
              : `Ngừng bán "${confirmTarget?.item.name}"? Sản phẩm sẽ ẩn khỏi Storefront và lịch sử nghiệp vụ được giữ nguyên.`
        }
        confirmLabel={confirmTarget?.action === "delete" ? "Xóa vĩnh viễn" : undefined}
        danger={confirmTarget?.action === "delete"}
        onConfirm={() => void runAction()}
        onCancel={() => setConfirmTarget(null)}
        busy={busy}
      />
    </div>
  );
}
