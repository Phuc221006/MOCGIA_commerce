import type { AdminRole } from "@/lib/admin-api";

export type AdminNavItem = {
  id: string;
  href: string;
  group: string;
  label: string;
  roles: AdminRole[];
  implemented: boolean;
};

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { id: "dashboard", href: "/admin", group: "Tổng quan", label: "Dashboard tổng quan", roles: ["ADMIN", "OPERATIONS", "WAREHOUSE", "CUSTOMER_SERVICE"], implemented: true },
  { id: "products", href: "/admin/modules/products", group: "Danh mục & Giá", label: "Danh sách sản phẩm", roles: ["ADMIN", "OPERATIONS", "WAREHOUSE", "CUSTOMER_SERVICE"], implemented: false },
  { id: "skus", href: "/admin/modules/skus", group: "Danh mục & Giá", label: "SKU & Biến thể", roles: ["ADMIN", "OPERATIONS", "WAREHOUSE", "CUSTOMER_SERVICE"], implemented: false },
  { id: "categories", href: "/admin/modules/categories", group: "Danh mục & Giá", label: "Danh mục", roles: ["ADMIN", "OPERATIONS", "WAREHOUSE"], implemented: false },
  { id: "pricing", href: "/admin/modules/pricing", group: "Danh mục & Giá", label: "Bảng giá bán", roles: ["ADMIN", "OPERATIONS"], implemented: false },
  { id: "inventory", href: "/admin/modules/inventory", group: "Kho & Đơn hàng", label: "Tồn kho đa kho", roles: ["ADMIN", "OPERATIONS", "WAREHOUSE", "CUSTOMER_SERVICE"], implemented: false },
  { id: "orders", href: "/admin/modules/orders", group: "Kho & Đơn hàng", label: "Đơn hàng", roles: ["ADMIN", "OPERATIONS", "WAREHOUSE", "CUSTOMER_SERVICE"], implemented: false },
  { id: "customers", href: "/admin/modules/customers", group: "Khách hàng & Nhân sự", label: "Khách hàng", roles: ["ADMIN", "CUSTOMER_SERVICE"], implemented: false },
  { id: "staff", href: "/admin/modules/staff", group: "Khách hàng & Nhân sự", label: "Nhân viên & Phân quyền", roles: ["ADMIN"], implemented: false },
];

export const ROLE_LABELS: Record<AdminRole, string> = {
  ADMIN: "Quản trị viên",
  OPERATIONS: "Vận hành",
  WAREHOUSE: "Kho vận",
  CUSTOMER_SERVICE: "CSKH",
};
