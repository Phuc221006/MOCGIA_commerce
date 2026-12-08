"use client";

import Link from "next/link";
import React from "react";
import { EmptyState } from "@/components/admin/EmptyState";
import { ErrorState } from "@/components/admin/ErrorState";
import { StatusBadge } from "@/components/admin/StatusBadge";
import {
  formatVnd,
  type InventoryAlert,
  type RecentOrder,
  type TopProduct,
} from "@/lib/admin-dashboard-api";

export function TopProductsTable({
  items,
  canReadCatalog,
  loading,
  error,
  onRetry,
}: {
  items: TopProduct[];
  canReadCatalog: boolean;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}) {
  return (
    <section aria-labelledby="top-products-heading" className="rounded-lg border border-[#e5e2dc] bg-white p-5">
      <div className="mb-3">
        <h2 id="top-products-heading" className="text-sm font-bold text-[#18181b]">
          Sản phẩm bán chạy (Top 10)
        </h2>
        <p className="text-xs text-[#71717a]">Tính theo đơn hàng đã xác nhận từ snapshot đơn hàng.</p>
      </div>

      {loading ? (
        <div className="h-44 animate-pulse rounded bg-stone-100" aria-busy="true" />
      ) : error ? (
        <ErrorState title="Không thể tải sản phẩm bán chạy" message={error} onRetry={onRetry} />
      ) : items.length === 0 ? (
        <EmptyState title="Chưa có dữ liệu bán chạy" description="Chưa có đơn hàng xác nhận nào trong khoảng thời gian đã chọn." />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[420px] text-left text-xs">
            <thead className="border-b border-[#e5e2dc] bg-[#faf8f5] uppercase text-[#71717a]">
              <tr>
                <th className="px-3 py-2.5">#</th>
                <th className="px-3 py-2.5">Sản phẩm</th>
                <th className="px-3 py-2.5 text-right">Số lượng</th>
                <th className="px-3 py-2.5 text-right">Ordered GMV</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e2dc]">
              {items.map((item, idx) => (
                <tr key={item.productId} className="hover:bg-[#faf8f5]">
                  <td className="px-3 py-2.5 font-mono text-[#71717a]">{idx + 1}</td>
                  <td className="px-3 py-2.5 font-medium text-[#18181b]">
                    {canReadCatalog ? (
                      <Link href={`/admin/products/${item.productId}`} className="hover:text-[#7c4d2b] hover:underline">
                        {item.productName}
                      </Link>
                    ) : (
                      item.productName
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-right font-semibold">{item.units}</td>
                  <td className="px-3 py-2.5 text-right font-semibold">{formatVnd(item.orderedGmv)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export function RecentOrdersTable({
  items,
  loading,
  error,
  onRetry,
}: {
  items: RecentOrder[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}) {
  return (
    <section aria-labelledby="recent-orders-heading" className="rounded-lg border border-[#e5e2dc] bg-white p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 id="recent-orders-heading" className="text-sm font-bold text-[#18181b]">
            Đơn hàng gần đây
          </h2>
          <p className="text-xs text-[#71717a]">20 đơn mới nhất · Không hiển thị thông tin PII khách hàng.</p>
        </div>
      </div>

      {loading ? (
        <div className="h-44 animate-pulse rounded bg-stone-100" aria-busy="true" />
      ) : error ? (
        <ErrorState title="Không thể tải đơn hàng gần đây" message={error} onRetry={onRetry} />
      ) : items.length === 0 ? (
        <EmptyState title="Chưa có đơn hàng nào" />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead className="border-b border-[#e5e2dc] bg-[#faf8f5] uppercase text-[#71717a]">
              <tr>
                <th className="px-3 py-2.5">Mã đơn</th>
                <th className="px-3 py-2.5">Trạng thái đơn</th>
                <th className="px-3 py-2.5">Thanh toán</th>
                <th className="px-3 py-2.5">Phương thức</th>
                <th className="px-3 py-2.5 text-right">Tổng tiền</th>
                <th className="px-3 py-2.5">Thời gian</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e2dc]">
              {items.map((o) => (
                <tr key={o.orderNumber} className="hover:bg-[#faf8f5]">
                  <td className="px-3 py-2.5 font-mono font-semibold text-[#18181b]">{o.orderNumber}</td>
                  <td className="px-3 py-2.5">
                    <StatusBadge
                      label={o.orderStatus}
                      variant={o.orderStatus === "CONFIRMED" ? "green" : o.orderStatus === "EXPIRED" ? "gray" : "amber"}
                    />
                  </td>
                  <td className="px-3 py-2.5">
                    <StatusBadge
                      label={o.paymentStatus}
                      variant={o.paymentStatus === "PAID" ? "green" : o.paymentStatus === "UNPAID" ? "amber" : "red"}
                    />
                  </td>
                  <td className="px-3 py-2.5">
                    <StatusBadge
                      label={o.paymentMethod === "SIMULATOR" ? "SIMULATOR (Demo)" : o.paymentMethod}
                      variant={o.paymentMethod === "SIMULATOR" ? "blue" : "gray"}
                    />
                  </td>
                  <td className="px-3 py-2.5 text-right font-semibold">{formatVnd(o.total, o.currency)}</td>
                  <td className="px-3 py-2.5 text-[#71717a]">{new Date(o.createdAt).toLocaleString("vi-VN")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export function InventoryAlertsTable({
  items,
  canReadCatalog,
  loading,
  error,
  onRetry,
}: {
  items: InventoryAlert[];
  canReadCatalog: boolean;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}) {
  return (
    <section aria-labelledby="inventory-alerts-heading" className="rounded-lg border border-[#e5e2dc] bg-white p-5">
      <div className="mb-3">
        <h2 id="inventory-alerts-heading" className="text-sm font-bold text-[#18181b]">
          Cảnh báo tồn kho thấp (ATP ≤ 3)
        </h2>
        <p className="text-xs text-[#71717a]">SKU đang hoạt động của sản phẩm đã xuất bản có tồn khả dụng ≤ 3.</p>
      </div>

      {loading ? (
        <div className="h-44 animate-pulse rounded bg-stone-100" aria-busy="true" />
      ) : error ? (
        <ErrorState title="Không thể tải cảnh báo tồn kho" message={error} onRetry={onRetry} />
      ) : items.length === 0 ? (
        <EmptyState title="Không có cảnh báo tồn kho" description="Tất cả SKU đang bán đều có tồn khả dụng > 3." />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[460px] text-left text-xs">
            <thead className="border-b border-[#e5e2dc] bg-[#faf8f5] uppercase text-[#71717a]">
              <tr>
                <th className="px-3 py-2.5">Mã SKU</th>
                <th className="px-3 py-2.5">Sản phẩm</th>
                <th className="px-3 py-2.5">Cung ứng</th>
                <th className="px-3 py-2.5 text-right">Khả dụng (ATP)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e2dc]">
              {items.map((a) => (
                <tr key={a.skuId} className="hover:bg-[#faf8f5]">
                  <td className="px-3 py-2.5 font-mono font-semibold text-[#18181b]">{a.skuCode}</td>
                  <td className="px-3 py-2.5">
                    {canReadCatalog ? (
                      <Link href={`/admin/products/${a.productId}?tab=skus`} className="font-medium text-[#18181b] hover:text-[#7c4d2b] hover:underline">
                        {a.productName}
                      </Link>
                    ) : (
                      <span className="font-medium text-[#18181b]">{a.productName}</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-[#71717a]">{a.fulfillmentType}</td>
                  <td className="px-3 py-2.5 text-right">
                    <StatusBadge
                      label={a.availableToPromise <= 0 ? `Hết hàng (${a.availableToPromise})` : `Sắp hết (${a.availableToPromise})`}
                      variant={a.availableToPromise <= 0 ? "red" : "amber"}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
