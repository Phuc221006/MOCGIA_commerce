"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { DataTable, type Column } from "@/components/admin/DataTable";
import { EmptyState } from "@/components/admin/EmptyState";
import { ErrorState } from "@/components/admin/ErrorState";
import { LoadingState } from "@/components/admin/LoadingState";
import { PageHeader } from "@/components/admin/PageHeader";
import { Pagination } from "@/components/admin/Pagination";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { useToast } from "@/components/admin/ToastProvider";
import { AdminApiError, type AdminSessionContext } from "@/lib/admin-api";
import {
  adminInventoryApi,
  type InventoryAdjustmentRequest,
  type InventoryBalance,
  type InventorySummary,
  type InventoryTransaction,
} from "@/lib/admin-inventory-api";
import { InventoryOperationModal, type InventoryOperationKind } from "./InventoryOperationModal";

type TabKey = "balances" | "transactions" | "approvals";

const OP_LABELS: Record<string, string> = {
  RECEIPT: "Nhập kho",
  ISSUE: "Xuất kho",
  ADJUSTMENT: "Điều chỉnh",
};

const STATUS_META: Record<string, { label: string; variant: "amber" | "green" | "red" }> = {
  PENDING: { label: "Chờ duyệt", variant: "amber" },
  APPROVED: { label: "Đã duyệt", variant: "green" },
  REJECTED: { label: "Từ chối", variant: "red" },
};

function shortId(id: string) {
  return id.slice(0, 8);
}

function fmtTime(iso: string | null) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });
  } catch {
    return iso;
  }
}

function fmtVnd(amount: number | null) {
  if (amount === null || amount === undefined) return "—";
  return `${Math.round(amount).toLocaleString("vi-VN")} ₫`;
}

export function InventoryClient({ session }: { session: AdminSessionContext }) {
  const { push } = useToast();
  const canRead = session.roles.some((r) => r === "ADMIN" || r === "OPERATIONS" || r === "WAREHOUSE");
  const canWrite = session.roles.includes("WAREHOUSE");
  const canApprove = session.roles.includes("ADMIN");

  const [tab, setTab] = useState<TabKey>("balances");
  const [summary, setSummary] = useState<InventorySummary | null>(null);
  const [balances, setBalances] = useState<InventoryBalance[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [transactions, setTransactions] = useState<InventoryTransaction[]>([]);
  const [adjustments, setAdjustments] = useState<InventoryAdjustmentRequest[]>([]);

  const [search, setSearch] = useState("");
  const [warehouseFilter, setWarehouseFilter] = useState("");
  const [lowStockOnly, setLowStockOnly] = useState(false);

  const [loading, setLoading] = useState(canRead);
  const [error, setError] = useState<string | null>(null);
  const [modalState, setModalState] = useState<{ kind: InventoryOperationKind; balance: InventoryBalance } | null>(null);
  const [decisionBusyId, setDecisionBusyId] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    if (!canRead) return;
    setLoading(true);
    setError(null);
    try {
      const [sumRes, balRes] = await Promise.all([
        adminInventoryApi.getSummary(),
        adminInventoryApi.getBalances({
          warehouseId: warehouseFilter || undefined,
          lowStock: lowStockOnly,
          page,
          pageSize: 20,
        }),
      ]);
      setSummary(sumRes);
      setBalances(balRes.items);
      setTotalPages(balRes.totalPages);

      const [txRes, adjRes] = await Promise.allSettled([
        adminInventoryApi.getTransactions({
          warehouseId: warehouseFilter || undefined,
          limit: 50,
        }),
        adminInventoryApi.getAdjustments({ limit: 50 }),
      ]);
      if (txRes.status === "fulfilled") setTransactions(txRes.value);
      if (adjRes.status === "fulfilled") setAdjustments(adjRes.value);
    } catch (err) {
      setError(err instanceof AdminApiError ? err.message : "Không thể tải dữ liệu tồn kho.");
    } finally {
      setLoading(false);
    }
  }, [canRead, warehouseFilter, lowStockOnly, page]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void loadAll();
    });
    return () => {
      active = false;
    };
  }, [loadAll]);

  const warehouseOptions = useMemo(() => {
    const ids = new Set<string>();
    balances.forEach((b) => ids.add(b.warehouseId));
    if (warehouseFilter) ids.add(warehouseFilter);
    return Array.from(ids);
  }, [balances, warehouseFilter]);

  const filteredBalances = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return balances;
    return balances.filter(
      (b) => b.skuCode.toLowerCase().includes(q) || b.productName.toLowerCase().includes(q)
    );
  }, [balances, search]);

  const skuLookup = useMemo(() => {
    const map = new Map<string, string>();
    balances.forEach((b) => map.set(b.skuId, b.skuCode));
    return map;
  }, [balances]);

  const pendingCount = useMemo(
    () => adjustments.filter((a) => a.status === "PENDING").length,
    [adjustments]
  );

  const handleDecision = async (id: string, action: "approve" | "reject") => {
    setDecisionBusyId(id);
    try {
      if (action === "approve") {
        await adminInventoryApi.approveAdjustment(id);
        push("Đã phê duyệt và cập nhật tồn kho.", "success");
      } else {
        await adminInventoryApi.rejectAdjustment(id);
        push("Đã từ chối yêu cầu điều chỉnh.", "info");
      }
      await loadAll();
    } catch (err) {
      push(err instanceof AdminApiError ? err.message : "Không thể xử lý yêu cầu.", "error");
    } finally {
      setDecisionBusyId(null);
    }
  };

  if (!canRead) {
    return (
      <div className="space-y-4">
        <PageHeader title="Quản lý tồn kho" description="Theo dõi tồn kho, nhập xuất và phê duyệt điều chỉnh." />
        <ErrorState message="Vai trò của bạn không có quyền truy cập phân hệ tồn kho." />
      </div>
    );
  }

  const balanceColumns: Column<InventoryBalance>[] = [
    {
      key: "sku",
      header: "Mã SKU",
      render: (r) => <span className="font-mono text-xs font-semibold text-[#18181b]">{r.skuCode}</span>,
    },
    {
      key: "product",
      header: "Sản phẩm",
      render: (r) => (
        <div>
          <div className="font-medium text-[#18181b]">{r.productName}</div>
          <div className="text-[11px] text-[#71717a]">Kho: {shortId(r.warehouseId)}</div>
        </div>
      ),
    },
    { key: "onHand", header: "Tồn thực tế", render: (r) => <span className="tabular-nums">{r.onHand}</span> },
    { key: "reserved", header: "Đang giữ", render: (r) => <span className="tabular-nums">{r.reserved}</span> },
    { key: "blocked", header: "Đang khóa", render: (r) => <span className="tabular-nums">{r.blocked}</span> },
    {
      key: "atp",
      header: "Khả dụng (ATP)",
      render: (r) => (
        <StatusBadge
          label={String(r.availableToPromise)}
          variant={r.availableToPromise <= 0 ? "red" : r.availableToPromise <= 3 ? "amber" : "green"}
        />
      ),
    },
    ...(canWrite
      ? [
          {
            key: "actions",
            header: "Thao tác",
            render: (r: InventoryBalance) => (
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setModalState({ kind: "RECEIPT", balance: r })}
                  className="rounded border border-[#e5e2dc] bg-white px-2 py-1 text-xs font-medium text-[#18181b] hover:bg-[#f5ede6]"
                >
                  Nhập kho
                </button>
                <button
                  type="button"
                  onClick={() => setModalState({ kind: "ISSUE", balance: r })}
                  className="rounded border border-[#e5e2dc] bg-white px-2 py-1 text-xs font-medium text-[#18181b] hover:bg-[#f5ede6]"
                >
                  Xuất kho
                </button>
                <button
                  type="button"
                  onClick={() => setModalState({ kind: "ADJUSTMENT", balance: r })}
                  className="rounded border border-[#7c4d2b]/40 bg-[#f5ede6] px-2 py-1 text-xs font-medium text-[#7c4d2b] hover:bg-[#ebd9ca]"
                >
                  Điều chỉnh
                </button>
              </div>
            ),
          },
        ]
      : []),
  ];

  const txColumns: Column<InventoryTransaction>[] = [
    { key: "time", header: "Thời gian", render: (r) => <span className="text-xs text-[#52525b]">{fmtTime(r.createdAt)}</span> },
    {
      key: "op",
      header: "Nghiệp vụ",
      render: (r) => (
        <StatusBadge
          label={OP_LABELS[r.operationType] ?? r.operationType}
          variant={r.operationType === "RECEIPT" ? "green" : r.operationType === "ISSUE" ? "amber" : "blue"}
        />
      ),
    },
    {
      key: "sku",
      header: "SKU / Kho",
      render: (r) => (
        <div className="text-xs">
          <div className="font-mono font-semibold text-[#18181b]">{skuLookup.get(r.skuId) ?? shortId(r.skuId)}</div>
          <div className="text-[#71717a]">Kho: {shortId(r.warehouseId)}</div>
        </div>
      ),
    },
    {
      key: "delta",
      header: "Thay đổi",
      render: (r) => (
        <span className={`font-semibold tabular-nums ${r.quantityDelta > 0 ? "text-emerald-700" : "text-red-700"}`}>
          {r.quantityDelta > 0 ? `+${r.quantityDelta}` : r.quantityDelta}
        </span>
      ),
    },
    {
      key: "beforeAfter",
      header: "Tồn trước → sau",
      render: (r) => (
        <span className="text-xs tabular-nums">
          {r.onHandBefore} → <b>{r.onHandAfter}</b>
        </span>
      ),
    },
    { key: "atpAfter", header: "ATP sau", render: (r) => <span className="tabular-nums">{r.availableToPromiseAfter}</span> },
    { key: "reason", header: "Lý do", render: (r) => <span className="text-xs text-[#52525b]">{r.reason}</span> },
  ];

  const adjColumns: Column<InventoryAdjustmentRequest>[] = [
    { key: "time", header: "Thời gian", render: (r) => <span className="text-xs text-[#52525b]">{fmtTime(r.createdAt)}</span> },
    {
      key: "sku",
      header: "SKU / Kho",
      render: (r) => (
        <div className="text-xs">
          <div className="font-mono font-semibold text-[#18181b]">{skuLookup.get(r.skuId) ?? shortId(r.skuId)}</div>
          <div className="text-[#71717a]">Kho: {shortId(r.warehouseId)}</div>
        </div>
      ),
    },
    {
      key: "delta",
      header: "Điều chỉnh",
      render: (r) => (
        <span className={`font-semibold tabular-nums ${r.quantityDelta > 0 ? "text-emerald-700" : "text-red-700"}`}>
          {r.quantityDelta > 0 ? `+${r.quantityDelta}` : r.quantityDelta}
        </span>
      ),
    },
    { key: "val", header: "Giá trị ước tính", render: (r) => <span className="text-xs tabular-nums">{fmtVnd(r.estimatedValueVnd)}</span> },
    { key: "reason", header: "Lý do", render: (r) => <span className="text-xs text-[#52525b]">{r.reason}</span> },
    {
      key: "status",
      header: "Trạng thái",
      render: (r) => {
        const meta = STATUS_META[r.status] ?? { label: r.status, variant: "amber" as const };
        return <StatusBadge label={meta.label} variant={meta.variant} />;
      },
    },
    ...(canApprove
      ? [
          {
            key: "actions",
            header: "Phê duyệt",
            render: (r: InventoryAdjustmentRequest) => {
              if (r.status !== "PENDING") return <span className="text-xs text-[#71717a]">Đã xử lý</span>;
              const isSelf = r.requestedBy === session.user.id;
              const busy = decisionBusyId === r.id;
              if (isSelf) {
                return <span className="text-xs font-medium text-amber-800">Không thể tự duyệt</span>;
              }
              return (
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleDecision(r.id, "approve")}
                    className="rounded bg-[#7c4d2b] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#633c20] disabled:opacity-50"
                  >
                    Duyệt
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleDecision(r.id, "reject")}
                    className="rounded border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-800 hover:bg-red-100 disabled:opacity-50"
                  >
                    Từ chối
                  </button>
                </div>
              );
            },
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Quản lý tồn kho"
        description="Theo dõi tồn kho theo SKU, thực hiện nhập/xuất/điều chỉnh và phê duyệt theo ADM-02."
      />

      {summary ? (
        <section aria-label="Thống kê tồn kho" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-lg border border-[#e5e2dc] bg-white p-4">
            <div className="text-xs font-medium text-[#71717a]">Tổng SKU theo dõi</div>
            <div className="mt-1 text-xl font-bold text-[#18181b]">{summary.skuCount}</div>
          </div>
          <div className="rounded-lg border border-[#e5e2dc] bg-white p-4">
            <div className="text-xs font-medium text-[#71717a]">Tổng tồn thực tế</div>
            <div className="mt-1 text-xl font-bold text-[#18181b]">{summary.onHand}</div>
          </div>
          <div className="rounded-lg border border-[#e5e2dc] bg-white p-4">
            <div className="text-xs font-medium text-[#71717a]">Đang giữ đơn</div>
            <div className="mt-1 text-xl font-bold text-[#18181b]">{summary.reserved}</div>
          </div>
          <div className="rounded-lg border border-[#e5e2dc] bg-white p-4">
            <div className="text-xs font-medium text-[#71717a]">Tổng khả dụng (ATP)</div>
            <div className="mt-1 text-xl font-bold text-emerald-700">{summary.availableToPromise}</div>
          </div>
          <div className="rounded-lg border border-[#e5e2dc] bg-white p-4">
            <div className="text-xs font-medium text-[#71717a]">Sắp hết hàng (ATP ≤ 3)</div>
            <div className="mt-1 text-xl font-bold text-amber-700">{summary.lowStockCount}</div>
          </div>
        </section>
      ) : null}

      <div className="flex flex-wrap gap-2 border-b border-[#e5e2dc] pb-2" role="tablist" aria-label="Chế độ xem tồn kho">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "balances"}
          onClick={() => setTab("balances")}
          className={`rounded-md px-3 py-1.5 text-sm font-medium ${
            tab === "balances" ? "bg-[#7c4d2b] text-white" : "bg-white text-[#18181b] hover:bg-stone-100"
          }`}
        >
          Danh sách tồn kho
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "transactions"}
          onClick={() => setTab("transactions")}
          className={`rounded-md px-3 py-1.5 text-sm font-medium ${
            tab === "transactions" ? "bg-[#7c4d2b] text-white" : "bg-white text-[#18181b] hover:bg-stone-100"
          }`}
        >
          Lịch sử giao dịch
        </button>
        {canApprove ? (
          <button
            type="button"
            role="tab"
            aria-selected={tab === "approvals"}
            onClick={() => setTab("approvals")}
            className={`rounded-md px-3 py-1.5 text-sm font-medium ${
              tab === "approvals" ? "bg-[#7c4d2b] text-white" : "bg-white text-[#18181b] hover:bg-stone-100"
            }`}
          >
            Chờ duyệt ({pendingCount})
          </button>
        ) : null}
      </div>

      {error ? <ErrorState message={error} onRetry={() => void loadAll()} /> : null}
      {loading && !error ? <LoadingState message="Đang tải dữ liệu tồn kho..." /> : null}

      {!loading && !error && tab === "balances" ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3 rounded-lg border border-[#e5e2dc] bg-white p-3">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo mã SKU hoặc tên sản phẩm..."
              aria-label="Tìm kiếm SKU hoặc sản phẩm"
              className="min-w-[220px] flex-1 rounded-md border border-[#e5e2dc] px-3 py-1.5 text-sm focus:border-[#7c4d2b] focus:outline-none"
            />
            <select
              value={warehouseFilter}
              onChange={(e) => {
                setWarehouseFilter(e.target.value);
                setPage(0);
              }}
              aria-label="Lọc theo kho"
              className="rounded-md border border-[#e5e2dc] bg-white px-3 py-1.5 text-sm"
            >
              <option value="">Tất cả kho</option>
              {warehouseOptions.map((id) => (
                <option key={id} value={id}>
                  Kho {shortId(id)}
                </option>
              ))}
            </select>
            <label className="flex items-center gap-2 text-xs font-medium text-[#18181b]">
              <input
                type="checkbox"
                checked={lowStockOnly}
                onChange={(e) => {
                  setLowStockOnly(e.target.checked);
                  setPage(0);
                }}
              />
              Chỉ hiện sắp hết (ATP ≤ 3)
            </label>
          </div>

          {filteredBalances.length === 0 ? (
            <EmptyState title="Không có dữ liệu tồn kho" description="Không tìm thấy SKU phù hợp với bộ lọc hiện tại." />
          ) : (
            <>
              <DataTable
                columns={balanceColumns}
                rows={filteredBalances}
                rowKey={(r) => `${r.skuId}-${r.warehouseId}`}
              />
              <Pagination
                page={page + 1}
                totalPages={totalPages}
                onPageChange={(nextPage) => setPage(nextPage - 1)}
              />
            </>
          )}
        </div>
      ) : null}

      {!loading && !error && tab === "transactions" ? (
        transactions.length === 0 ? (
          <EmptyState title="Chưa có lịch sử giao dịch" description="Chưa ghi nhận phiếu nhập, xuất hoặc điều chỉnh nào." />
        ) : (
          <DataTable columns={txColumns} rows={transactions} rowKey={(r) => r.id} />
        )
      ) : null}

      {!loading && !error && tab === "approvals" && canApprove ? (
        adjustments.length === 0 ? (
          <EmptyState title="Không có yêu cầu điều chỉnh" description="Chưa có phiếu điều chỉnh tồn kho nào." />
        ) : (
          <DataTable columns={adjColumns} rows={adjustments} rowKey={(r) => r.id} />
        )
      ) : null}

      {modalState ? (
        <InventoryOperationModal
          kind={modalState.kind}
          balance={modalState.balance}
          onClose={() => setModalState(null)}
          onSuccess={(msg) => {
            setModalState(null);
            push(msg, "success");
            void loadAll();
          }}
        />
      ) : null}
    </div>
  );
}
