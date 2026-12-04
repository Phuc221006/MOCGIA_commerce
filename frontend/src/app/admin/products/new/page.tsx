"use client";

import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ErrorState } from "@/components/admin/ErrorState";
import { LoadingState } from "@/components/admin/LoadingState";
import { PageHeader } from "@/components/admin/PageHeader";
import { ProductGeneralTab } from "@/components/admin/products/ProductGeneralTab";
import { AdminApiError } from "@/lib/admin-api";
import { adminProductApi, type AdminAttributeOption, type AdminCategory } from "@/lib/admin-product-api";

export default function AdminProductCreatePage() {
  const router = useRouter();
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [attributes, setAttributes] = useState<AdminAttributeOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([adminProductApi.listCategories(), adminProductApi.listAttributes()])
      .then(([cats, attrs]) => {
        setCategories(cats);
        setAttributes(attrs);
      })
      .catch((err) => {
        setError(err instanceof AdminApiError ? err.message : "Không thể tải danh mục và thuộc tính.");
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminShell
      crumbs={[
        { label: "Admin", href: "/admin" },
        { label: "Danh sách sản phẩm", href: "/admin/products" },
        { label: "Thêm sản phẩm mới" },
      ]}
    >
      {(session) => {
        const canEdit = session.roles.includes("ADMIN") || session.roles.includes("OPERATIONS");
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
                attributes={attributes}
                canEdit={canEdit}
                onSaved={(saved) => router.push(`/admin/products/${saved.id}`)}
              />
            )}
          </div>
        );
      }}
    </AdminShell>
  );
}
