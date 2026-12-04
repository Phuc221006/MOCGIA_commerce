import type { AdminRole } from "@/lib/admin-api";

export type AdminNavItem = {
  id: string;
  href: string;
  group: string;
  label: string;
  requiredPermission?: string;
  roles: AdminRole[];
  implemented: boolean;
};

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { id: "dashboard", href: "/admin", group: "Tổng quan", label: "Dashboard tổng quan", roles: ["ADMIN", "OPERATIONS", "WAREHOUSE", "CUSTOMER_SERVICE"], implemented: true },
  { id: "audit", href: "/admin/audit", group: "Tổng quan", label: "Nhật ký kiểm toán", requiredPermission: "admin:audit:read", roles: ["ADMIN"], implemented: true },
  { id: "products", href: "/admin/products", group: "Danh mục & Giá", label: "Danh sách sản phẩm", requiredPermission: "admin:catalog:read", roles: ["ADMIN", "OPERATIONS", "WAREHOUSE", "CUSTOMER_SERVICE"], implemented: true },
  { id: "categories", href: "/admin/categories", group: "Danh mục & Giá", label: "Quản lý danh mục", requiredPermission: "admin:catalog:read", roles: ["ADMIN", "OPERATIONS", "WAREHOUSE"], implemented: true },
  { id: "pricing", href: "/admin/modules/pricing", group: "Danh mục & Giá", label: "Bảng giá bán", requiredPermission: "admin:pricing:write", roles: ["ADMIN", "OPERATIONS"], implemented: false },
  { id: "inventory", href: "/admin/modules/inventory", group: "Kho & Đơn hàng", label: "Tồn kho đa kho", requiredPermission: "admin:inventory:write", roles: ["ADMIN", "WAREHOUSE"], implemented: false },
  { id: "orders", href: "/admin/modules/orders", group: "Kho & Đơn hàng", label: "Đơn hàng", roles: ["ADMIN", "OPERATIONS", "WAREHOUSE", "CUSTOMER_SERVICE"], implemented: false },
  { id: "customers", href: "/admin/modules/customers", group: "Khách hàng & Nhân sự", label: "Khách hàng", requiredPermission: "admin:customers:read", roles: ["ADMIN", "CUSTOMER_SERVICE"], implemented: false },
  { id: "staff", href: "/admin/modules/staff", group: "Khách hàng & Nhân sự", label: "Nhân viên & Phân quyền", requiredPermission: "admin:staff:manage", roles: ["ADMIN"], implemented: false },
];

export const ROLE_LABELS: Record<AdminRole, string> = {
  ADMIN: "Quản trị viên",
  OPERATIONS: "Vận hành",
  WAREHOUSE: "Kho vận",
  CUSTOMER_SERVICE: "CSKH",
};
