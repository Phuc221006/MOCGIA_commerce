"use client";

import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ErrorState } from "@/components/admin/ErrorState";
import { LoadingState } from "@/components/admin/LoadingState";
import { PageHeader } from "@/components/admin/PageHeader";
import { ProductGeneralTab } from "@/components/admin/products/ProductGeneralTab";
import { type AdminSessionContext } from "@/lib/admin-api";
import { adminProductApi, formatCatalogError, type AdminCategory } from "@/lib/admin-product-api";

export default function AdminProductCreatePage() {
  return (
    <AdminShell
      crumbs={[
        { label: "Admin", href: "/admin" },
        { label: "Danh sách sản phẩm", href: "/admin/products" },
        { label: "Thêm sản phẩm mới" },
      ]}
    >
      {(session) => <ProductCreateBody session={session} />}
    </AdminShell>
  );
}

function ProductCreateBody({ session }: { session: AdminSessionContext }) {
  const router = useRouter();
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminProductApi
      .listCategories("", false)
      .then((cats) => setCategories(cats))
      .catch((err) => setError(formatCatalogError(err, "Không thể tải danh mục sản phẩm.")))
      .finally(() => setLoading(false));
  }, []);

  const canEdit = session.permissions.includes("admin:catalog:write") || session.roles.includes("OPERATIONS");

  return (
    <div>
      <PageHeader
        title="Thêm sản phẩm mới"
        description="Sản phẩm mới được tạo ở trạng thái DRAFT; sau khi tạo có thể bổ sung SKU, Hình ảnh và Giá bán."
      />
      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} />
      ) : (
        <ProductGeneralTab
          product={null}
          categories={categories}
          canEdit={canEdit}
          onSaved={(saved) => router.push(`/admin/products/${saved.id}`)}
        />
      )}
    </div>
  );
}
