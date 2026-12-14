"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { DataTable, type Column } from "@/components/admin/DataTable";
import { EmptyState } from "@/components/admin/EmptyState";
import { ErrorState } from "@/components/admin/ErrorState";
import { FilterBar } from "@/components/admin/FilterBar";
import { FormField } from "@/components/admin/FormField";
import { LoadingState } from "@/components/admin/LoadingState";
import { PageHeader } from "@/components/admin/PageHeader";
import { SearchInput } from "@/components/admin/SearchInput";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { useToast } from "@/components/admin/ToastProvider";
import { AdminApiError, type AdminSessionContext } from "@/lib/admin-api";
import { adminProductApi, formatCatalogError, type AdminCategory } from "@/lib/admin-product-api";

export default function AdminCategoriesPage() {
  return (
    <AdminShell crumbs={[{ label: "Admin", href: "/admin" }, { label: "Quản lý danh mục" }]}>
      {(session) => <CategoriesBody session={session} />}
    </AdminShell>
  );
}

function CategoriesBody({ session }: { session: AdminSessionContext }) {
  const { push } = useToast();
  const [items, setItems] = useState<AdminCategory[]>([]);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ACTIVE" | "ARCHIVED" | "ALL">("ACTIVE");
  const [editing, setEditing] = useState<AdminCategory | null>(null);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [parentId, setParentId] = useState("");
  const [displayOrder, setDisplayOrder] = useState("0");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<AdminCategory | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminCategory | null>(null);

  const canEdit = session.permissions.includes("admin:catalog:write") || session.roles.includes("OPERATIONS");
  const canDelete = session.permissions.includes("admin:catalog:delete");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminProductApi.listCategories(q, true);
      setItems(res);
    } catch (err) {
      setError(err instanceof AdminApiError ? err.message : "Không thể tải danh mục.");
    } finally {
      setLoading(false);
    }
  }, [q]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void load();
    });
    return () => {
      active = false;
    };
  }, [load]);

  const startEdit = (cat: AdminCategory) => {
    setEditing(cat);
    setCode(cat.code);
    setName(cat.name);
    setSlug(cat.slug);
    setParentId(cat.parentId ?? "");
    setDisplayOrder(String(cat.displayOrder));
    setFormError(null);
  };

  const resetForm = () => {
    setEditing(null);
    setCode("");
    setName("");
    setSlug("");
    setParentId("");
    setDisplayOrder("0");
    setFormError(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!code.trim() || !name.trim() || !slug.trim()) {
      setFormError("Vui lòng nhập đầy đủ Mã, Tên và Slug danh mục.");
      return;
    }
    setBusy(true);
    try {
      const body = {
        code: code.trim(),
        name: name.trim(),
        slug: slug.trim(),
        parentId: parentId || null,
        displayOrder: Number(displayOrder) || 0,
      };
      if (editing) {
        await adminProductApi.updateCategory(editing.id, body);
        push("Đã cập nhật danh mục.", "success");
      } else {
        await adminProductApi.createCategory(body);
        push("Đã tạo danh mục mới.", "success");
      }
      resetForm();
      void load();
    } catch (err) {
      if (err instanceof AdminApiError && (err.code === "CATEGORY_CYCLE" || err.code === "CATEGORY_DUPLICATE" || err.status === 409)) {
        setFormError(formatCatalogError(err, "Không thể lưu danh mục."));
      } else {
        setFormError(formatCatalogError(err, "Không thể lưu danh mục."));
      }
    } finally {
      setBusy(false);
    }
  };

  const confirmArchive = async () => {
    if (!archiveTarget) return;
    setBusy(true);
    try {
      await adminProductApi.archiveCategory(archiveTarget.id);
      push(`Đã lưu trữ danh mục "${archiveTarget.name}".`, "success");
      setArchiveTarget(null);
      void load();
    } catch (err) {
      push(formatCatalogError(err, "Không thể lưu trữ danh mục (có thể đang được sử dụng)."), "error");
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await adminProductApi.deleteCategory(deleteTarget.id);
      push(`Đã xóa danh mục "${deleteTarget.name}".`, "success");
      setDeleteTarget(null);
      await load();
    } catch (err) {
      push(formatCatalogError(err, "Không thể xóa danh mục. Hãy kiểm tra sản phẩm, danh mục con hoặc dữ liệu đang tham chiếu."), "error");
    } finally {
      setBusy(false);
    }
  };

  const nameById = new Map(items.map((c) => [c.id, c.name]));
  const activeCount = items.filter((c) => c.status === "ACTIVE").length;
  const archivedCount = items.filter((c) => c.status === "ARCHIVED").length;
  const visibleItems = items.filter((c) => (statusFilter === "ALL" ? true : c.status === statusFilter));

  const columns: Column<AdminCategory>[] = [
    { key: "name", header: "Tên danh mục", render: (r) => <b>{r.name}</b> },
    { key: "slug", header: "Slug", render: (r) => <span className="font-mono text-xs">{r.slug}</span> },
    { key: "parent", header: "Danh mục cha", render: (r) => (r.parentId ? nameById.get(r.parentId) ?? r.parentId : "—") },
    { key: "order", header: "Thứ tự", render: (r) => r.displayOrder },
    { key: "status", header: "Trạng thái", render: (r) => <StatusBadge label={r.status} variant={r.status === "ACTIVE" ? "green" : "red"} /> },
    {
      key: "actions",
      header: "Thao tác",
      render: (r) =>
        canEdit ? (
          <div className="flex gap-2">
            <button type="button" onClick={() => startEdit(r)} className="rounded border border-[#e5e2dc] px-2.5 py-1 text-xs hover:bg-stone-50">Sửa</button>
            {r.status === "ACTIVE" ? (
              <button type="button" onClick={() => setArchiveTarget(r)} className="rounded border border-red-200 px-2.5 py-1 text-xs text-red-700 hover:bg-red-50">Lưu trữ</button>
            ) : null}
            {canDelete ? (
              <button type="button" onClick={() => setDeleteTarget(r)} aria-label={`Xóa danh mục ${r.name}`} className="rounded border border-red-300 px-2.5 py-1 text-xs text-red-800 hover:bg-red-50">🗑 Xóa</button>
            ) : null}
          </div>
        ) : (
          "—"
        ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader title="Quản lý danh mục" description="Hỗ trợ phân cấp cha/con, chặn vòng lặp và bảo vệ danh mục đang sử dụng." />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3" role="group" aria-label="Lọc danh mục theo trạng thái">
        {(
          [
            { key: "ALL", label: "Tất cả", count: items.length, textClass: "text-[#18181b]" },
            { key: "ACTIVE", label: "Đang hoạt động", count: activeCount, textClass: "text-emerald-700" },
            { key: "ARCHIVED", label: "Lưu trữ", count: archivedCount, textClass: "text-red-700" },
          ] as const
        ).map((card) => {
          const selected = statusFilter === card.key;
          return (
            <button
              key={card.key}
              type="button"
              aria-pressed={selected}
              onClick={() => setStatusFilter(card.key)}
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

      <FilterBar>
        <SearchInput value={q} onChange={setQ} placeholder="Tìm theo tên hoặc slug..." />
      </FilterBar>

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : visibleItems.length === 0 ? (
        <EmptyState title={statusFilter === "ARCHIVED" ? "Chưa có danh mục lưu trữ" : "Chưa có danh mục"} />
      ) : (
        <DataTable columns={columns} rows={visibleItems} rowKey={(r) => r.id} />
      )}

      {canEdit ? (
        <form onSubmit={(e) => void handleSave(e)} className="rounded-lg border border-[#e5e2dc] bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#18181b]">{editing ? `Chỉnh sửa: ${editing.name}` : "Thêm danh mục mới"}</h3>
            {editing ? <button type="button" onClick={resetForm} className="text-xs text-[#7c4d2b] hover:underline">Hủy sửa</button> : null}
          </div>
          {formError ? <div role="alert" className="mb-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-900">{formError}</div> : null}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <FormField id="cat-code" label="Mã danh mục" required><input id="cat-code" value={code} onChange={(e) => setCode(e.target.value)} className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 font-mono text-sm" /></FormField>
            <FormField id="cat-name" label="Tên danh mục" required><input id="cat-name" value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm" /></FormField>
            <FormField id="cat-slug" label="Slug" required><input id="cat-slug" value={slug} onChange={(e) => setSlug(e.target.value)} className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 font-mono text-sm" /></FormField>
            <FormField id="cat-parent" label="Danh mục cha">
              <select id="cat-parent" value={parentId} onChange={(e) => setParentId(e.target.value)} className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm">
                <option value="">Không có (Gốc)</option>
                {items.filter((c) => c.status === "ACTIVE" && (!editing || c.id !== editing.id)).map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </FormField>
            <FormField id="cat-order" label="Thứ tự"><input id="cat-order" type="number" value={displayOrder} onChange={(e) => setDisplayOrder(e.target.value)} className="w-full rounded-md border border-[#e5e2dc] px-3 py-2 text-sm" /></FormField>
          </div>
          <div className="mt-2 flex justify-end">
            <button type="submit" disabled={busy} className="rounded-md bg-[#7c4d2b] px-4 py-2 text-sm font-semibold text-white hover:bg-[#633c20] disabled:opacity-60">
              {busy ? "Đang lưu..." : editing ? "Cập nhật danh mục" : "Tạo danh mục"}
            </button>
          </div>
        </form>
      ) : null}

      <ConfirmDialog
        open={Boolean(archiveTarget)}
        title="Lưu trữ danh mục"
        message={`Lưu trữ danh mục "${archiveTarget?.name}"? Hệ thống sẽ chặn nếu danh mục đang chứa sản phẩm hoạt động.`}
        onConfirm={() => void confirmArchive()}
        onCancel={() => setArchiveTarget(null)}
        busy={busy}
      />
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Xóa danh mục vĩnh viễn"
        message={`Xóa danh mục "${deleteTarget?.name}"? Chỉ danh mục không có sản phẩm, danh mục con hoặc dữ liệu tham chiếu mới được xóa.`}
        confirmLabel="Xóa danh mục"
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
        busy={busy}
        danger
      />
    </div>
  );
}
