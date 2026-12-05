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
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1); // UI 1-based; API is 0-based
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<{ item: AdminProductSummary; action: "publish" | "archive" } | null>(null);
  const [busy, setBusy] = useState(false);

  const canWrite = session.roles.includes("ADMIN") || session.roles.includes("OPERATIONS");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [listRes, catRes] = await Promise.all([
        adminProductApi.listProducts({ page: page - 1, pageSize: 20, search, status }),
        adminProductApi.listCategories("", true),
      ]);
      setData(listRes);
      setCategories(catRes);
    } catch (err) {
      setError(formatCatalogError(err, "Không thể tải danh sách sản phẩm."));
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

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

  const visibleItems = useMemo(() => {
    const rows = data?.items ?? [];
    if (!categoryId) return rows;
    return rows.filter((r) => r.categoryId === categoryId);
  }, [data, categoryId]);

  const runAction = async () => {
    if (!confirmTarget) return;
    setBusy(true);
    try {
      if (confirmTarget.action === "publish") {
        await adminProductApi.publishProduct(confirmTarget.item.id);
        push(`Đã xuất bản sản phẩm "${confirmTarget.item.name}".`, "success");
      } else {
        await adminProductApi.archiveProduct(confirmTarget.item.id);
        push(`Đã lưu trữ sản phẩm "${confirmTarget.item.name}".`, "success");
      }
      setConfirmTarget(null);
      void load();
    } catch (err) {
      push(formatCatalogError(err, "Thao tác thất bại."), "error");
    } finally {
      setBusy(false);
    }
  };

  const columns: Column<AdminProductSummary>[] = [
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
    { key: "category", header: "Danh mục", render: (r) => categoryMap.get(r.categoryId) ?? r.categoryId },
    { key: "version", header: "Phiên bản", render: (r) => <span className="font-mono text-xs">v{r.version}</span> },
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
            <button type="button" onClick={() => setConfirmTarget({ item: r, action: "archive" })} className="rounded border border-red-200 px-2 py-1 text-xs text-red-700 hover:bg-red-50">
              Lưu trữ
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
        description="Quản lý danh mục sản phẩm Mộc Gia. Chỉ hỗ trợ Lưu trữ (ARCHIVE), không xóa cứng sản phẩm."
        actions={
          <PermissionGuard session={session} allowedRoles={["ADMIN", "OPERATIONS"]}>
            <Link href="/admin/products/new" className="rounded-md bg-[#7c4d2b] px-4 py-2 text-sm font-semibold text-white hover:bg-[#633c20]">
              + Thêm sản phẩm
            </Link>
          </PermissionGuard>
        }
      />

      {data ? (
        <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-lg border border-[#e5e2dc] bg-white p-3">
            <div className="text-xs text-[#71717a]">Tổng kết quả</div>
            <div className="text-lg font-bold">{data.totalItems}</div>
          </div>
          <div className="rounded-lg border border-[#e5e2dc] bg-white p-3">
            <div className="text-xs text-[#71717a]">PUBLISHED (trang)</div>
            <div className="text-lg font-bold text-emerald-700">{visibleItems.filter((i) => i.status === "PUBLISHED").length}</div>
          </div>
          <div className="rounded-lg border border-[#e5e2dc] bg-white p-3">
            <div className="text-xs text-[#71717a]">DRAFT (trang)</div>
            <div className="text-lg font-bold text-stone-700">{visibleItems.filter((i) => i.status === "DRAFT").length}</div>
          </div>
          <div className="rounded-lg border border-[#e5e2dc] bg-white p-3">
            <div className="text-xs text-[#71717a]">ARCHIVED (trang)</div>
            <div className="text-lg font-bold text-red-700">{visibleItems.filter((i) => i.status === "ARCHIVED").length}</div>
          </div>
        </div>
      ) : null}

      <FilterBar>
        <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Tìm tên hoặc slug..." />
        <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} aria-label="Lọc danh mục" className="rounded-md border border-[#e5e2dc] bg-white px-3 py-2 text-sm">
          <option value="">Tất cả danh mục</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Lọc trạng thái" className="rounded-md border border-[#e5e2dc] bg-white px-3 py-2 text-sm">
          <option value="">Tất cả trạng thái</option>
          <option value="PUBLISHED">PUBLISHED</option>
          <option value="DRAFT">DRAFT</option>
          <option value="ARCHIVED">ARCHIVED</option>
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
        title={confirmTarget?.action === "publish" ? "Xuất bản sản phẩm" : "Lưu trữ sản phẩm"}
        message={
          confirmTarget?.action === "publish"
            ? `Xuất bản "${confirmTarget.item.name}" lên Storefront?`
            : `Lưu trữ "${confirmTarget?.item.name}"? Sản phẩm sẽ ẩn khỏi Storefront nhưng giữ nguyên dữ liệu đơn hàng cũ.`
        }
        onConfirm={() => void runAction()}
        onCancel={() => setConfirmTarget(null)}
        busy={busy}
      />
    </div>
  );
}
