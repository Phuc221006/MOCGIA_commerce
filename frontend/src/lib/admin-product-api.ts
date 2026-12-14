import { adminBaseUrl, adminRequest, AdminApiError, getAccessToken, getAdminCsrfToken } from "./admin-api";

export type ProductStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";
export type CategoryStatus = "ACTIVE" | "ARCHIVED";
export type SkuStatus = "DRAFT" | "ACTIVE" | "DISCONTINUED";
export type FulfillmentType = "stock" | "transfer" | "made_to_order";

export type AdminCategory = {
  id: string;
  code: string;
  slug: string;
  name: string;
  parentId: string | null;
  status: CategoryStatus;
  displayOrder: number;
};

export type AdminProductSummary = {
  id: string;
  slug: string;
  name: string;
  description: string;
  categoryId: string;
  categoryName: string | null;
  status: ProductStatus;
  version: number;
  defaultSkuId: string | null;
  skuCount: number;
  minPriceVnd: number | null;
  maxPriceVnd: number | null;
  thumbnailUrl: string | null;
  updatedAt: string | null;
};

export type AdminProductListResponse = {
  items: AdminProductSummary[];
  page: number; // zero-based
  pageSize: number;
  total: number;
  totalItems: number;
  totalPages: number;
  counts: {
    total: number;
    published: number;
    draft: number;
    archived: number;
  };
};

export type AdminAttributeOption = {
  id: string;
  code: string;
  label: string;
  required: boolean;
  values: { id: string; code: string; label: string; swatch: string | null }[];
};

export type AdminProductDetail = {
  id: string;
  slug: string;
  name: string;
  description: string;
  categoryId: string;
  status: ProductStatus;
  version: number;
  defaultSkuId: string | null;
  roomIds: string[];
  styleIds: string[];
  warranty: string | null;
  careInstructions: string[];
  requiredAttributeIds: string[];
};

export type AdminSku = {
  id: string;
  productId: string;
  skuCode: string;
  status: SkuStatus;
  fulfillmentType: FulfillmentType;
  widthMm: number | null;
  depthMm: number | null;
  heightMm: number | null;
  packageWidthMm: number | null;
  packageDepthMm: number | null;
  packageHeightMm: number | null;
  weightGrams: number | null;
  leadTimeMinDays: number | null;
  leadTimeMaxDays: number | null;
  maxPerOrder: number | null;
  version: number;
};

export type AdminMedia = {
  id: string;
  productId: string;
  skuId: string | null;
  url: string;
  alt: string;
  width: number;
  height: number;
  displayOrder: number;
};

export type AdminPriceEntry = {
  id: string;
  skuId: string;
  skuCode: string;
  amount: number;
  currency: string;
  effectiveFrom: string;
  effectiveTo: string | null;
  status: "ACTIVE" | "SCHEDULED" | "EXPIRED";
};

export type PublishChecklistItem = {
  code: string;
  passed: boolean;
};

export type PublishReadinessResponse = {
  ready: boolean;
  checks: PublishChecklistItem[];
};

const ERROR_TEXT: Record<string, string> = {
  CATEGORY_DELETE_IN_USE: "Không thể xóa danh mục đang có sản phẩm hoặc danh mục con. Hãy ngừng sử dụng danh mục để bảo toàn dữ liệu.",
  CATEGORY_DELETE_RESTRICTED: "Danh mục còn dữ liệu tham chiếu cần được bảo toàn; không có dữ liệu nào bị xóa dây chuyền.",
  VERSION_CONFLICT: "Dữ liệu đã được người khác cập nhật hoặc đã lưu trữ (409). Vui lòng tải lại trước khi lưu.",
  PRICE_OVERLAP: "Khoảng thời gian hiệu lực giá bị chồng lấn với mức giá khác (409).",
  CATEGORY_CYCLE: "Không thể chọn danh mục cha tạo thành vòng lặp (409).",
  CATEGORY_IN_USE: "Không thể lưu trữ danh mục đang có sản phẩm PUBLISHED sử dụng (409).",
  CATEGORY_DUPLICATE: "Mã danh mục hoặc slug đã tồn tại (409).",
  PRODUCT_DUPLICATE: "Slug sản phẩm đã tồn tại hoặc không hợp lệ (409).",
  PRODUCT_DELETE_NOT_ELIGIBLE: "Chỉ sản phẩm nháp đủ điều kiện mới được xóa. Hãy dùng Ngừng bán để bảo toàn lịch sử.",
  PRODUCT_DELETE_HAS_HISTORY: "Sản phẩm đã phát sinh dữ liệu đơn hàng, giỏ hàng, tồn kho hoặc giao dịch. Hãy dùng Ngừng bán.",
  PRODUCT_DELETE_HAS_SKUS: "Sản phẩm đã có SKU được bảo vệ. Hãy dùng Ngừng bán để bảo toàn mã SKU.",
  PRODUCT_DELETE_RESTRICTED: "Sản phẩm còn dữ liệu liên quan cần được bảo toàn. Hãy dùng Ngừng bán.",
  SKU_INVALID_OR_DUPLICATE: "Mã SKU đã tồn tại hoặc dữ liệu biến thể không hợp lệ (409).",
  SKU_IDENTITY_IMMUTABLE: "Mã SKU không thể thay đổi sau khi tạo.",
  SKU_NOT_READY: "SKU chưa đủ điều kiện kích hoạt: cần nhập đầy đủ kích thước và trọng lượng (409).",
  INVALID_MEDIA_URL: "Chỉ chấp nhận URL HTTPS hợp lệ từ hệ thống lưu trữ được quản lý.",
  MEDIA_TYPE_INVALID: "Chỉ chấp nhận tệp ảnh JPG, PNG hoặc WebP.",
  MEDIA_SIZE_INVALID: "Kích thước tệp ảnh vượt quá giới hạn 10 MiB hoặc tệp rỗng.",
  MEDIA_CONTENT_INVALID: "Nội dung tệp ảnh không hợp lệ hoặc bị hỏng.",
  MEDIA_PATH_INVALID: "Đường dẫn tệp ảnh không hợp lệ.",
  MEDIA_STORAGE_ERROR: "Không thể lưu trữ tệp ảnh lên máy chủ.",
  PUBLISH_NOT_READY: "Sản phẩm chưa đủ điều kiện xuất bản: cần danh mục ACTIVE, ít nhất 1 SKU ACTIVE có giá hiệu lực và tồn kho khả dụng, cùng ít nhất 1 hình ảnh.",
  MFA_REQUIRED: "Phiên quản trị cần xác thực MFA.",
  INSUFFICIENT_PERMISSION: "Tài khoản không có quyền thực hiện thao tác này.",
};

export function formatCatalogError(err: unknown, fallback: string): string {
  if (err instanceof AdminApiError) {
    return ERROR_TEXT[err.code] ?? err.message ?? fallback;
  }
  return fallback;
}

function normalizePrice(row: AdminPriceEntry, skuCode: string): AdminPriceEntry {
  const now = Date.now();
  const fromMs = Date.parse(row.effectiveFrom);
  const toMs = row.effectiveTo ? Date.parse(row.effectiveTo) : null;
  let status: AdminPriceEntry["status"] = "ACTIVE";
  if (Number.isFinite(fromMs) && fromMs > now) status = "SCHEDULED";
  else if (toMs !== null && Number.isFinite(toMs) && toMs <= now) status = "EXPIRED";
  return { ...row, skuCode, amount: Number(row.amount), status };
}

export const adminProductApi = {
  listProducts(params: { page?: number; pageSize?: number; q?: string; status?: string; categoryId?: string }) {
    const page = Math.max(0, params.page ?? 0);
    const pageSize = params.pageSize ?? 20;
    const qs = new URLSearchParams();
    qs.set("page", String(page));
    qs.set("pageSize", String(pageSize));
    if (params.q?.trim()) qs.set("q", params.q.trim());
    if (params.status) qs.set("status", params.status);
    if (params.categoryId) qs.set("categoryId", params.categoryId);
    return adminRequest<AdminProductListResponse>(`/products?${qs.toString()}`, { method: "GET" });
  },

  getProduct(id: string) {
    return adminRequest<AdminProductDetail>(`/products/${id}`, { method: "GET" });
  },

  createProduct(body: { slug: string; name: string; description: string; categoryId: string; roomIds?: string[]; styleIds?: string[]; warranty?: string | null; careInstructions?: string[]; requiredAttributeIds?: string[] }) {
    return adminRequest<AdminProductDetail>("/products", {
      method: "POST",
      body: JSON.stringify(body),
    });
  },

  updateProduct(id: string, body: { slug: string; name: string; description: string; categoryId: string; version: number; roomIds?: string[]; styleIds?: string[]; warranty?: string | null; careInstructions?: string[]; requiredAttributeIds?: string[] }) {
    return adminRequest<AdminProductDetail>(`/products/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    });
  },

  publishProduct(id: string) {
    return adminRequest<{ status: string }>(`/products/${id}/publish`, { method: "POST" });
  },

  getPublishReadiness(id: string) {
    return adminRequest<PublishReadinessResponse>(`/products/${id}/publish-readiness`, { method: "GET" });
  },

  archiveProduct(id: string) {
    return adminRequest<{ status: string }>(`/products/${id}/archive`, { method: "POST" });
  },

  deleteProduct(id: string) {
    return adminRequest<{ status: "DELETED" }>(`/products/${id}`, { method: "DELETE" });
  },

  listCategories(q = "", includeArchived = true) {
    const qs = new URLSearchParams();
    if (q.trim()) qs.set("q", q.trim());
    qs.set("includeArchived", String(includeArchived));
    return adminRequest<AdminCategory[]>(`/categories?${qs.toString()}`, { method: "GET" });
  },

  createCategory(body: { code: string; slug: string; name: string; parentId: string | null; displayOrder: number }) {
    return adminRequest<AdminCategory>("/categories", {
      method: "POST",
      body: JSON.stringify(body),
    });
  },

  updateCategory(id: string, body: { code: string; slug: string; name: string; parentId: string | null; displayOrder: number }) {
    return adminRequest<AdminCategory>(`/categories/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    });
  },

  reorderCategory(id: string, displayOrder: number) {
    return adminRequest<{ status: string }>(`/categories/${id}/reorder`, {
      method: "POST",
      body: JSON.stringify({ displayOrder }),
    });
  },

  archiveCategory(id: string) {
    return adminRequest<{ status: string }>(`/categories/${id}/archive`, { method: "POST" });
  },

  deleteCategory(id: string) {
    return adminRequest<{ status: "DELETED" }>(`/categories/${id}`, { method: "DELETE" });
  },

  listAttributes() {
    return adminRequest<AdminAttributeOption[]>("/attributes", { method: "GET" });
  },

  listSkus(productId: string) {
    return adminRequest<AdminSku[]>(`/products/${productId}/skus`, { method: "GET" });
  },

  createSku(productId: string, body: Record<string, unknown>) {
    return adminRequest<AdminSku>(`/products/${productId}/skus`, {
      method: "POST",
      body: JSON.stringify(body),
    });
  },

  updateSku(skuId: string, body: Record<string, unknown> & { version: number }) {
    return adminRequest<AdminSku>(`/skus/${skuId}`, {
      method: "PUT",
      body: JSON.stringify(body),
    });
  },

  activateSku(skuId: string) {
    return adminRequest<{ status: string }>(`/skus/${skuId}/activate`, { method: "POST" });
  },

  discontinueSku(skuId: string) {
    return adminRequest<{ status: string }>(`/skus/${skuId}/discontinue`, { method: "POST" });
  },

  listMedia(productId: string) {
    return adminRequest<AdminMedia[]>(`/products/${productId}/media`, { method: "GET" });
  },

  async uploadMedia(
    productId: string,
    file: File,
    alt: string,
    skuId: string | null,
    onProgress: (pct: number) => void
  ): Promise<AdminMedia> {
    const csrf = await getAdminCsrfToken();
    const token = getAccessToken();
    const form = new FormData();
    form.append("file", file);
    form.append("alt", alt.trim() || file.name);
    if (skuId) form.append("skuId", skuId);

    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", `${adminBaseUrl()}/products/${productId}/media`);
      xhr.withCredentials = true;
      if (token) xhr.setRequestHeader("Authorization", `Bearer ${token}`);
      if (csrf) xhr.setRequestHeader("X-XSRF-TOKEN", csrf);
      xhr.upload.onprogress = (ev) => {
        if (ev.lengthComputable) onProgress(Math.round((ev.loaded / ev.total) * 100));
      };
      xhr.onload = () => {
        try {
          const parsed = JSON.parse(xhr.responseText || "{}") as Record<string, unknown>;
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve((parsed.data ?? parsed) as AdminMedia);
          } else {
            const err = (parsed.error as Record<string, unknown> | undefined) ?? {};
            const code = String(err.code ?? `HTTP_${xhr.status}`);
            const msg = ERROR_TEXT[code] ?? String(err.message ?? "Tải ảnh thất bại.");
            reject(new AdminApiError(xhr.status, code, msg));
          }
        } catch {
          reject(new AdminApiError(xhr.status, "UPLOAD_ERROR", "Phản hồi tải ảnh không hợp lệ."));
        }
      };
      xhr.onerror = () => reject(new AdminApiError(0, "NETWORK_ERROR", "Lỗi mạng khi tải ảnh lên."));
      xhr.send(form);
    });
  },

  reorderMediaList(productId: string, orderedIds: string[]) {
    return adminRequest<AdminMedia[]>(`/products/${productId}/media/reorder`, {
      method: "PUT",
      body: JSON.stringify({ orderedIds }),
    });
  },

  setCoverMedia(mediaId: string) {
    return adminRequest<{ status: string }>(`/media/${mediaId}/cover`, { method: "POST" });
  },

  updateMedia(mediaId: string, body: { alt: string; skuId: string | null }) {
    return adminRequest<AdminMedia>(`/media/${mediaId}`, {
      method: "PUT",
      body: JSON.stringify(body),
    });
  },

  removeMedia(mediaId: string) {
    return adminRequest<{ status: string }>(`/media/${mediaId}`, { method: "DELETE" });
  },

  async listSkuPrices(skuId: string, skuCode: string): Promise<AdminPriceEntry[]> {
    const raw = await adminRequest<AdminPriceEntry[]>(`/skus/${skuId}/prices`, { method: "GET" });
    return (raw ?? []).map((r) => normalizePrice(r, skuCode));
  },

  async listProductPrices(skus: AdminSku[]): Promise<AdminPriceEntry[]> {
    if (skus.length === 0) return [];
    const perSku = await Promise.all(skus.map((s) => adminProductApi.listSkuPrices(s.id, s.skuCode)));
    return perSku.flat();
  },

  async createPrice(skuId: string, skuCode: string, body: { amount: number; effectiveFrom: string; effectiveTo: string | null }) {
    const raw = await adminRequest<AdminPriceEntry>(`/skus/${skuId}/prices`, {
      method: "POST",
      body: JSON.stringify(body),
    });
    return normalizePrice(raw, skuCode);
  },
};
