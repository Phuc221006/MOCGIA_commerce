import { adminRequest, AdminApiError } from "./admin-api";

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
  status: ProductStatus;
  version: number;
  defaultSkuId: string | null;
};

export type AdminProductListResponse = {
  items: AdminProductSummary[];
  page: number; // zero-based
  pageSize: number;
  totalItems: number;
  totalPages: number;
};

export type AdminProductDetail = AdminProductSummary & {
  roomIds: string[];
  styleIds: string[];
  warranty: string | null;
  careInstructions: string[];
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
  label: string;
  passed: boolean;
  message: string | null;
  targetTab: "general" | "skus" | "media" | "pricing";
};

const ERROR_TEXT: Record<string, string> = {
  VERSION_CONFLICT: "Dữ liệu đã được người khác cập nhật hoặc đã lưu trữ (409). Vui lòng tải lại trước khi lưu.",
  PRICE_OVERLAP: "Khoảng thời gian hiệu lực giá bị chồng lấn với mức giá khác (409).",
  CATEGORY_CYCLE: "Không thể chọn danh mục cha tạo thành vòng lặp (409).",
  CATEGORY_IN_USE: "Không thể lưu trữ danh mục đang có sản phẩm PUBLISHED sử dụng (409).",
  CATEGORY_DUPLICATE: "Mã danh mục hoặc slug đã tồn tại (409).",
  PRODUCT_DUPLICATE: "Slug sản phẩm đã tồn tại hoặc không hợp lệ (409).",
  SKU_INVALID_OR_DUPLICATE: "Mã SKU đã tồn tại hoặc dữ liệu biến thể không hợp lệ (409).",
  SKU_IDENTITY_IMMUTABLE: "Mã SKU không thể thay đổi sau khi tạo.",
  INVALID_MEDIA_URL: "Chỉ chấp nhận URL HTTPS hợp lệ từ hệ thống lưu trữ được quản lý.",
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

type RawRow = Record<string, unknown>;

function str(v: unknown, fallback = ""): string {
  return typeof v === "string" ? v : v == null ? fallback : String(v);
}

function optStr(v: unknown): string | null {
  return typeof v === "string" && v.length > 0 ? v : null;
}

function optNum(v: unknown): number | null {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v))) return Number(v);
  return null;
}

function num(v: unknown, fallback = 0): number {
  return optNum(v) ?? fallback;
}

function strArr(v: unknown): string[] {
  if (Array.isArray(v)) return v.map((item) => String(item));
  return [];
}

function mapCategory(row: RawRow): AdminCategory {
  return {
    id: str(row.id),
    code: str(row.code),
    slug: str(row.slug),
    name: str(row.name),
    parentId: optStr(row.parentId ?? row.parent_id),
    status: (str(row.status, "ACTIVE") as CategoryStatus),
    displayOrder: num(row.displayOrder ?? row.display_order, 0),
  };
}

function mapProductSummary(row: RawRow): AdminProductSummary {
  return {
    id: str(row.id),
    slug: str(row.slug),
    name: str(row.name),
    description: str(row.description),
    categoryId: str(row.categoryId ?? row.category_id),
    status: str(row.status, "DRAFT") as ProductStatus,
    version: num(row.version, 0),
    defaultSkuId: optStr(row.defaultSkuId ?? row.default_sku_id),
  };
}

function mapProductDetail(row: RawRow): AdminProductDetail {
  return {
    ...mapProductSummary(row),
    roomIds: strArr(row.roomIds ?? row.room_ids),
    styleIds: strArr(row.styleIds ?? row.style_ids),
    warranty: optStr(row.warranty),
    careInstructions: strArr(row.careInstructions ?? row.care_instructions),
  };
}

function mapSku(row: RawRow): AdminSku {
  return {
    id: str(row.id),
    productId: str(row.productId ?? row.product_id),
    skuCode: str(row.skuCode ?? row.sku_code),
    status: str(row.status, "DRAFT") as SkuStatus,
    fulfillmentType: str(row.fulfillmentType ?? row.fulfillment_type, "stock") as FulfillmentType,
    widthMm: optNum(row.widthMm ?? row.width_mm),
    depthMm: optNum(row.depthMm ?? row.depth_mm),
    heightMm: optNum(row.heightMm ?? row.height_mm),
    packageWidthMm: optNum(row.packageWidthMm ?? row.package_width_mm),
    packageDepthMm: optNum(row.packageDepthMm ?? row.package_depth_mm),
    packageHeightMm: optNum(row.packageHeightMm ?? row.package_height_mm),
    weightGrams: optNum(row.weightGrams ?? row.weight_grams),
    leadTimeMinDays: optNum(row.leadTimeMinDays ?? row.lead_time_min_days),
    leadTimeMaxDays: optNum(row.leadTimeMaxDays ?? row.lead_time_max_days),
    maxPerOrder: optNum(row.maxPerOrder ?? row.max_per_order),
    version: num(row.version, 0),
  };
}

function mapMedia(row: RawRow): AdminMedia {
  return {
    id: str(row.id),
    productId: str(row.productId ?? row.product_id),
    skuId: optStr(row.skuId ?? row.sku_id),
    url: str(row.url),
    alt: str(row.alt),
    width: num(row.width, 1),
    height: num(row.height, 1),
    displayOrder: num(row.displayOrder ?? row.display_order, 0),
  };
}

function mapPrice(row: RawRow, skuCode: string): AdminPriceEntry {
  const from = str(row.effectiveFrom ?? row.effective_from);
  const to = optStr(row.effectiveTo ?? row.effective_to);
  const now = Date.now();
  const fromMs = Date.parse(from);
  const toMs = to ? Date.parse(to) : null;
  let status: AdminPriceEntry["status"] = "ACTIVE";
  if (Number.isFinite(fromMs) && fromMs > now) status = "SCHEDULED";
  else if (toMs !== null && Number.isFinite(toMs) && toMs <= now) status = "EXPIRED";

  return {
    id: str(row.id),
    skuId: str(row.skuId ?? row.sku_id),
    skuCode,
    amount: num(row.amount, 0),
    currency: str(row.currency, "VND"),
    effectiveFrom: from,
    effectiveTo: to,
    status,
  };
}

export const adminProductApi = {
  async listProducts(params: { page?: number; pageSize?: number; search?: string; status?: string }): Promise<AdminProductListResponse> {
    const page = Math.max(0, params.page ?? 0);
    const pageSize = params.pageSize ?? 20;
    const qs = new URLSearchParams();
    qs.set("page", String(page));
    qs.set("pageSize", String(pageSize));
    if (params.search?.trim()) qs.set("search", params.search.trim());
    if (params.status) qs.set("status", params.status);
    const raw = await adminRequest<{ items: RawRow[]; page: number; pageSize: number; totalItems: number }>(
      `/products?${qs.toString()}`,
      { method: "GET" }
    );
    const totalItems = num(raw.totalItems, 0);
    const resolvedSize = num(raw.pageSize, pageSize) || 20;
    return {
      items: (raw.items ?? []).map(mapProductSummary),
      page: num(raw.page, page),
      pageSize: resolvedSize,
      totalItems,
      totalPages: Math.max(1, Math.ceil(totalItems / resolvedSize)),
    };
  },

  async getProduct(id: string): Promise<AdminProductDetail> {
    const raw = await adminRequest<RawRow>(`/products/${id}`, { method: "GET" });
    return mapProductDetail(raw);
  },

  async createProduct(body: { slug: string; name: string; description: string; categoryId: string }): Promise<AdminProductDetail> {
    const raw = await adminRequest<RawRow>("/products", {
      method: "POST",
      body: JSON.stringify(body),
    });
    return mapProductDetail(raw);
  },

  async updateProduct(
    id: string,
    body: { slug: string; name: string; description: string; categoryId: string; version: number }
  ): Promise<AdminProductDetail> {
    const raw = await adminRequest<RawRow>(`/products/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    });
    return mapProductDetail(raw);
  },

  publishProduct(id: string) {
    return adminRequest<{ status: string }>(`/products/${id}/publish`, { method: "POST" });
  },

  archiveProduct(id: string) {
    return adminRequest<{ status: string }>(`/products/${id}/archive`, { method: "POST" });
  },

  async listCategories(search = "", includeArchived = true): Promise<AdminCategory[]> {
    const qs = new URLSearchParams();
    if (search.trim()) qs.set("search", search.trim());
    qs.set("includeArchived", String(includeArchived));
    const raw = await adminRequest<RawRow[]>(`/categories?${qs.toString()}`, { method: "GET" });
    return (raw ?? []).map(mapCategory);
  },

  async createCategory(body: {
    code: string;
    slug: string;
    name: string;
    parentId: string | null;
    displayOrder: number;
  }): Promise<AdminCategory> {
    const raw = await adminRequest<RawRow>("/categories", {
      method: "POST",
      body: JSON.stringify(body),
    });
    return mapCategory(raw);
  },

  async updateCategory(
    id: string,
    body: { code: string; slug: string; name: string; parentId: string | null; displayOrder: number }
  ): Promise<AdminCategory> {
    const raw = await adminRequest<RawRow>(`/categories/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    });
    return mapCategory(raw);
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

  async listSkus(productId: string): Promise<AdminSku[]> {
    const raw = await adminRequest<RawRow[]>(`/products/${productId}/skus`, { method: "GET" });
    return (raw ?? []).map(mapSku);
  },

  async createSku(productId: string, body: Record<string, unknown>): Promise<AdminSku> {
    const raw = await adminRequest<RawRow>(`/products/${productId}/skus`, {
      method: "POST",
      body: JSON.stringify(body),
    });
    return mapSku(raw);
  },

  async updateSku(skuId: string, body: Record<string, unknown> & { version: number }): Promise<AdminSku> {
    const raw = await adminRequest<RawRow>(`/skus/${skuId}`, {
      method: "PUT",
      body: JSON.stringify(body),
    });
    return mapSku(raw);
  },

  activateSku(skuId: string) {
    return adminRequest<{ status: string }>(`/skus/${skuId}/activate`, { method: "POST" });
  },

  discontinueSku(skuId: string) {
    return adminRequest<{ status: string }>(`/skus/${skuId}/discontinue`, { method: "POST" });
  },

  async listMedia(productId: string): Promise<AdminMedia[]> {
    const raw = await adminRequest<RawRow[]>(`/products/${productId}/media`, { method: "GET" });
    return (raw ?? []).map(mapMedia);
  },

  async addMedia(
    productId: string,
    body: { url: string; alt: string; width: number; height: number; displayOrder: number; skuId: string | null }
  ): Promise<AdminMedia> {
    const raw = await adminRequest<RawRow>(`/products/${productId}/media`, {
      method: "POST",
      body: JSON.stringify(body),
    });
    return mapMedia(raw);
  },

  setCoverMedia(mediaId: string) {
    return adminRequest<{ status: string }>(`/media/${mediaId}/cover`, { method: "POST" });
  },

  reorderMedia(mediaId: string, displayOrder: number) {
    return adminRequest<{ status: string }>(`/media/${mediaId}/reorder`, {
      method: "POST",
      body: JSON.stringify({ displayOrder }),
    });
  },

  removeMedia(mediaId: string) {
    return adminRequest<{ status: string }>(`/media/${mediaId}`, { method: "DELETE" });
  },

  async listSkuPrices(skuId: string, skuCode: string): Promise<AdminPriceEntry[]> {
    const raw = await adminRequest<RawRow[]>(`/skus/${skuId}/prices`, { method: "GET" });
    return (raw ?? []).map((r) => mapPrice(r, skuCode));
  },

  async listProductPrices(skus: AdminSku[]): Promise<AdminPriceEntry[]> {
    if (skus.length === 0) return [];
    const perSku = await Promise.all(skus.map((s) => adminProductApi.listSkuPrices(s.id, s.skuCode)));
    return perSku.flat();
  },

  async createPrice(
    skuId: string,
    skuCode: string,
    body: { amount: number; effectiveFrom: string; effectiveTo: string | null }
  ): Promise<AdminPriceEntry> {
    const raw = await adminRequest<RawRow>(`/skus/${skuId}/prices`, {
      method: "POST",
      body: JSON.stringify(body),
    });
    return mapPrice(raw, skuCode);
  },
};
