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
  productCount?: number;
};

export type AdminProductSummary = {
  id: string;
  slug: string;
  name: string;
  categoryId: string;
  categoryName: string;
  status: ProductStatus;
  skuCount: number;
  minPriceVnd: number | null;
  maxPriceVnd: number | null;
  thumbnailUrl: string | null;
  updatedAt: string;
};

export type AdminProductListResponse = {
  items: AdminProductSummary[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  counts: {
    total: number;
    published: number;
    draft: number;
    archived: number;
  };
};

export type AdminAttributeOption = {
  attributeId: string;
  attributeCode: string;
  attributeLabel: string;
  required: boolean;
  values: { id: string; code: string; label: string; swatch: string | null }[];
};

export type AdminProductDetail = {
  id: string;
  slug: string;
  name: string;
  description: string;
  categoryId: string;
  roomIds: string[];
  styleIds: string[];
  status: ProductStatus;
  defaultSkuId: string | null;
  warranty: string | null;
  careInstructions: string[];
  requiredAttributeIds: string[];
  version: number;
};

export type AdminSku = {
  id: string;
  productId: string;
  skuCode: string;
  barcode: string | null;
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
  isDefault: boolean;
  options: { attributeId: string; attributeCode: string; valueId: string; valueLabel: string }[];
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
  currency: "VND";
  effectiveFrom: string;
  effectiveTo: string | null;
  status: "ACTIVE" | "SCHEDULED" | "EXPIRED";
  createdAt: string;
};

export type PublishChecklistItem = {
  code: string;
  label: string;
  passed: boolean;
  message: string | null;
  targetTab: "general" | "skus" | "media" | "pricing";
};

export type PublishReadinessResponse = {
  ready: boolean;
  checks: PublishChecklistItem[];
};

export const adminProductApi = {
  listProducts(params: {
    page?: number;
    pageSize?: number;
    q?: string;
    categoryId?: string;
    status?: string;
    sort?: string;
  }) {
    const qs = new URLSearchParams();
    if (params.page) qs.set("page", String(params.page));
    if (params.pageSize) qs.set("pageSize", String(params.pageSize));
    if (params.q) qs.set("q", params.q);
    if (params.categoryId) qs.set("categoryId", params.categoryId);
    if (params.status) qs.set("status", params.status);
    if (params.sort) qs.set("sort", params.sort);
    return adminRequest<AdminProductListResponse>(`/products?${qs.toString()}`, { method: "GET" });
  },

  getProduct(id: string) {
    return adminRequest<AdminProductDetail>(`/products/${id}`, { method: "GET" });
  },

  createProduct(body: Omit<AdminProductDetail, "id" | "status" | "defaultSkuId" | "version">) {
    return adminRequest<AdminProductDetail>("/products", {
      method: "POST",
      body: JSON.stringify(body),
    });
  },

  updateProduct(id: string, body: Partial<AdminProductDetail> & { version: number }) {
    return adminRequest<AdminProductDetail>(`/products/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    });
  },

  publishProduct(id: string) {
    return adminRequest<AdminProductDetail>(`/products/${id}/publish`, { method: "POST" });
  },

  archiveProduct(id: string) {
    return adminRequest<AdminProductDetail>(`/products/${id}/archive`, { method: "POST" });
  },

  getPublishReadiness(id: string) {
    return adminRequest<PublishReadinessResponse>(`/products/${id}/publish-readiness`, { method: "GET" });
  },

  listCategories(q = "") {
    const qs = q ? `?q=${encodeURIComponent(q)}` : "";
    return adminRequest<AdminCategory[]>(`/categories${qs}`, { method: "GET" });
  },

  createCategory(body: Omit<AdminCategory, "id" | "status" | "productCount">) {
    return adminRequest<AdminCategory>("/categories", {
      method: "POST",
      body: JSON.stringify(body),
    });
  },

  updateCategory(id: string, body: Partial<AdminCategory>) {
    return adminRequest<AdminCategory>(`/categories/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    });
  },

  archiveCategory(id: string) {
    return adminRequest<AdminCategory>(`/categories/${id}/archive`, { method: "POST" });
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

  updateSku(skuId: string, body: Record<string, unknown>) {
    return adminRequest<AdminSku>(`/skus/${skuId}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    });
  },

  activateSku(skuId: string) {
    return adminRequest<AdminSku>(`/skus/${skuId}/activate`, { method: "POST" });
  },

  discontinueSku(skuId: string) {
    return adminRequest<AdminSku>(`/skus/${skuId}/discontinue`, { method: "POST" });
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
    form.append("alt", alt);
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
            reject(new AdminApiError(xhr.status, String(err.code ?? `HTTP_${xhr.status}`), String(err.message ?? "Tải ảnh thất bại.")));
          }
        } catch {
          reject(new AdminApiError(xhr.status, "UPLOAD_ERROR", "Phản hồi tải ảnh không hợp lệ."));
        }
      };
      xhr.onerror = () => reject(new AdminApiError(0, "NETWORK_ERROR", "Lỗi mạng khi tải ảnh lên."));
      xhr.send(form);
    });
  },

  reorderMedia(productId: string, orderedIds: string[]) {
    return adminRequest<AdminMedia[]>(`/products/${productId}/media/reorder`, {
      method: "PATCH",
      body: JSON.stringify({ orderedIds }),
    });
  },

  updateMedia(mediaId: string, body: { alt?: string; skuId?: string | null }) {
    return adminRequest<AdminMedia>(`/media/${mediaId}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    });
  },

  removeMedia(mediaId: string) {
    return adminRequest<void>(`/media/${mediaId}`, { method: "DELETE" });
  },

  listPrices(productId: string) {
    return adminRequest<AdminPriceEntry[]>(`/products/${productId}/pricing`, { method: "GET" });
  },

  createPrice(skuId: string, body: { amount: number; effectiveFrom: string; effectiveTo: string | null }) {
    return adminRequest<AdminPriceEntry>(`/skus/${skuId}/pricing`, {
      method: "POST",
      body: JSON.stringify(body),
    });
  },
};
