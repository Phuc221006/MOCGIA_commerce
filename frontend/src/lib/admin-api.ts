export type AdminRole = "ADMIN" | "OPERATIONS" | "WAREHOUSE" | "CUSTOMER_SERVICE";

export type AdminUser = {
  id: string;
  email: string;
  emailVerified: boolean;
  fullName: string;
  phone?: string | null;
  birthDate?: string | null;
  roles: AdminRole[];
};

export type AdminSessionResponse = {
  accessToken: string | null;
  tokenType: string | null;
  expiresIn: number;
  user: AdminUser | null;
  status: "MFA_ENROLLMENT_REQUIRED" | "MFA_REQUIRED" | "AUTHENTICATED" | "SIGNED_OUT";
  preAuthToken: string | null;
  recoveryCodes: string[];
};

export type MfaEnrollmentResponse = {
  status: "PENDING_VERIFICATION";
  otpauthUri: string;
  secret: string;
  recoveryCodes: string[];
};

export type AdminPermissionsResponse = {
  roles: AdminRole[];
  permissions: string[];
};

export type AdminAuditEvent = {
  id: string;
  actorId: string | null;
  eventType: string;
  outcome: string;
  correlationId: string | null;
  createdAt: string;
  details: unknown;
};

export type AdminSessionContext = {
  user: AdminUser;
  roles: AdminRole[];
  permissions: string[];
};

export class AdminApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public fieldErrors: Record<string, string> = {}
  ) {
    super(message);
  }
}

const configuredBase = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8081";

function apiRoot(): string {
  if (typeof window === "undefined") {
    const internal = process.env.API_INTERNAL_BASE_URL;
    return `${(internal || configuredBase).replace(/\/$/, "")}/api/v1`;
  }
  if (configuredBase === "same-origin") return `${window.location.origin}/api/v1`;
  if (typeof window !== "undefined") {
    try {
      const parsed = new URL(configuredBase);
      const host = window.location.hostname;
      if (
        (parsed.hostname === "127.0.0.1" && host === "localhost") ||
        (parsed.hostname === "localhost" && host === "127.0.0.1")
      ) {
        parsed.hostname = host;
        return `${parsed.toString().replace(/\/$/, "")}/api/v1`;
      }
    } catch {
      /* keep configured */
    }
  }
  return `${configuredBase}/api/v1`;
}

const API_ROOT = apiRoot();
const ADMIN_BASE = `${API_ROOT}/admin`;

// In-memory only: never persist access tokens, preAuthTokens, TOTP secrets, recovery codes, or PII in localStorage.
let inMemoryAccessToken: string | null = null;
let inMemoryPreAuthToken: string | null = null;

export function getPreAuthToken(): string | null {
  return inMemoryPreAuthToken;
}

export function getAccessToken(): string | null {
  return inMemoryAccessToken;
}

export function clearAdminTokens() {
  inMemoryAccessToken = null;
  inMemoryPreAuthToken = null;
}

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

async function ensureCsrfCookie(): Promise<string | null> {
  const existing = readCookie("XSRF-TOKEN");
  if (existing) return existing;
  try {
    await fetch(`${API_ROOT}/auth/csrf`, { method: "GET", credentials: "include" });
  } catch {
    return null;
  }
  return readCookie("XSRF-TOKEN");
}

const ERROR_MESSAGES: Record<string, string> = {
  INVALID_CREDENTIALS: "Email nội bộ hoặc mật khẩu chưa đúng.",
  ADMIN_ACCESS_DENIED: "Tài khoản không có quyền truy cập Cổng Quản trị.",
  MFA_REQUIRED: "Vui lòng hoàn tất xác thực hai bước (MFA).",
  MFA_ALREADY_ENROLLED: "Tài khoản đã kích hoạt MFA trước đó.",
  MFA_CHALLENGE_EXPIRED: "Phiên xác thực MFA đã hết hạn. Vui lòng đăng nhập lại.",
  INVALID_MFA_CODE: "Mã xác thực TOTP hoặc mã khôi phục không hợp lệ.",
  MFA_RATE_LIMITED: "Bạn đã nhập sai MFA quá nhiều lần. Vui lòng chờ một lát rồi thử lại.",
  SESSION_EXPIRED: "Phiên làm việc đã hết hạn. Vui lòng đăng nhập lại.",
  UNAUTHENTICATED: "Vui lòng đăng nhập để tiếp tục.",
  BOOTSTRAP_DENIED: "Không có quyền khởi tạo tài khoản quản trị.",
  BOOTSTRAP_ALREADY_DONE: "Hệ thống đã hoàn tất khởi tạo nhân sự trước đó.",
  INVALID_ROLE: "Vai trò nhân sự không hợp lệ.",
  INSUFFICIENT_PERMISSION: "Bạn không có quyền thực hiện thao tác này.",
  RATE_LIMITED: "Bạn đã thử quá nhiều lần. Vui lòng chờ một lát rồi thử lại.",
  NOT_FOUND: "Chức năng hoặc tài nguyên chưa được triển khai trên máy chủ.",
  INTERNAL_ERROR: "Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau.",
  ORDER_NOT_FOUND: "Không tìm thấy đơn hàng.",
  ORDER_STATUS_INVALID: "Chỉ đơn hàng đã xác nhận mới có thể cập nhật giao hàng.",
  FULFILLMENT_STATUS_INVALID: "Trạng thái giao hàng không hợp lệ.",
  FULFILLMENT_TRANSITION_INVALID: "Không thể chuyển sang trạng thái giao hàng này.",
  ORDER_CANCEL_INVALID: "Không thể hủy đơn hàng ở trạng thái hiện tại.",
  REFUND_REQUIRED: "Đơn hàng đã thanh toán cần quy trình hoàn tiền riêng.",
  COD_ONLY: "Chỉ đơn hàng COD mới có thể đối soát COD.",
  COD_NOT_DELIVERED: "Chỉ có thể đối soát COD sau khi giao hàng thành công.",
  COD_ALREADY_RECONCILED: "Đơn hàng COD này đã được đối soát trước đó.",
  COD_AMOUNT_MISMATCH: "Số tiền thực thu phải khớp với tổng tiền đơn hàng.",
  IDEMPOTENCY_CONFLICT: "Mã yêu cầu (Idempotency-Key) đã được sử dụng cho dữ liệu khác.",
  INVALID_AMOUNT: "Số tiền thực thu không hợp lệ.",
  INVALID_NOTE: "Vui lòng nhập ghi chú đối soát hợp lệ.",
};

function mapError(status: number, payload: Record<string, unknown> | null): AdminApiError {
  const errObj = (payload?.error as Record<string, unknown> | undefined) ?? payload ?? {};
  const code = typeof errObj.code === "string" ? errObj.code : `HTTP_${status}`;
  const fieldErrors: Record<string, string> = {};
  const rawFields = errObj.fieldErrors;
  if (Array.isArray(rawFields)) {
    for (const item of rawFields) {
      if (item && typeof item === "object") {
        const f = (item as Record<string, unknown>).field;
        const c = (item as Record<string, unknown>).code;
        if (typeof f === "string" && typeof c === "string") fieldErrors[f] = c;
      }
    }
  }
  let msg = ERROR_MESSAGES[code];
  if (!msg) {
    if (status === 400 || status === 422) msg = "Dữ liệu gửi lên chưa hợp lệ. Vui lòng kiểm tra lại.";
    else if (status === 401) msg = ERROR_MESSAGES.SESSION_EXPIRED;
    else if (status === 403) msg = ERROR_MESSAGES.INSUFFICIENT_PERMISSION;
    else if (status === 409) msg = "Xung đột trạng thái dữ liệu. Vui lòng tải lại trang.";
    else if (status === 429) msg = ERROR_MESSAGES.MFA_RATE_LIMITED;
    else if (status === 404) msg = ERROR_MESSAGES.NOT_FOUND;
    else msg = typeof errObj.message === "string" ? errObj.message : ERROR_MESSAGES.INTERNAL_ERROR;
  }
  return new AdminApiError(status, code, msg, fieldErrors);
}

async function request<T>(
  path: string,
  init: RequestInit = {},
  authMode: "access" | "preAuth" | "none" = "access",
  retried = false
): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (authMode === "access" && inMemoryAccessToken && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${inMemoryAccessToken}`);
  } else if (authMode === "preAuth" && inMemoryPreAuthToken && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${inMemoryPreAuthToken}`);
  }

  if (init.method && init.method !== "GET" && init.method !== "HEAD") {
    const csrf = await ensureCsrfCookie();
    if (csrf) headers.set("X-XSRF-TOKEN", csrf);
  }

  let res: Response;
  try {
    res = await fetch(`${ADMIN_BASE}${path}`, {
      ...init,
      headers,
      credentials: "include",
    });
  } catch {
    throw new AdminApiError(0, "NETWORK_ERROR", "Không thể kết nối tới máy chủ quản trị.");
  }

  if (res.status === 401 && authMode === "access" && !retried) {
    try {
      await adminApi.refresh();
      const retryHeaders = new Headers(init.headers);
      if (inMemoryAccessToken) {
        retryHeaders.set("Authorization", `Bearer ${inMemoryAccessToken}`);
      }
      return request<T>(path, { ...init, headers: retryHeaders }, authMode, true);
    } catch {
      clearAdminTokens();
    }
  }

  let json: Record<string, unknown> | null = null;
  try {
    json = (await res.json()) as Record<string, unknown>;
  } catch {
    json = null;
  }

  if (!res.ok) {
    throw mapError(res.status, json);
  }

  if (json && "data" in json) {
    return json.data as T;
  }
  return json as unknown as T;
}

export function adminBaseUrl(): string {
  return ADMIN_BASE;
}

export async function getAdminCsrfToken(): Promise<string | null> {
  return ensureCsrfCookie();
}

export async function adminRequest<T>(
  path: string,
  init: RequestInit = {},
  authMode: "access" | "preAuth" | "none" = "access"
): Promise<T> {
  return request<T>(path, init, authMode);
}

export const adminApi = {
  async login(email: string, password: string): Promise<AdminSessionResponse> {
    const session = await request<AdminSessionResponse>(
      "/auth/login",
      { method: "POST", body: JSON.stringify({ email, password }) },
      "none"
    );
    inMemoryAccessToken = null;
    inMemoryPreAuthToken = session.preAuthToken ?? null;
    return session;
  },

  async mfaEnroll(): Promise<MfaEnrollmentResponse> {
    if (!inMemoryPreAuthToken) {
      throw new AdminApiError(401, "MFA_CHALLENGE_EXPIRED", ERROR_MESSAGES.MFA_CHALLENGE_EXPIRED);
    }
    return request<MfaEnrollmentResponse>("/auth/mfa/enroll", { method: "POST" }, "preAuth");
  },

  async mfaVerifyCode(code: string): Promise<AdminSessionResponse> {
    if (!inMemoryPreAuthToken) {
      throw new AdminApiError(401, "MFA_CHALLENGE_EXPIRED", ERROR_MESSAGES.MFA_CHALLENGE_EXPIRED);
    }
    const session = await request<AdminSessionResponse>(
      "/auth/mfa/verify",
      { method: "POST", body: JSON.stringify({ code }) },
      "preAuth"
    );
    inMemoryAccessToken = session.accessToken ?? null;
    inMemoryPreAuthToken = null;
    return session;
  },

  async mfaVerifyRecovery(recoveryCode: string): Promise<AdminSessionResponse> {
    if (!inMemoryPreAuthToken) {
      throw new AdminApiError(401, "MFA_CHALLENGE_EXPIRED", ERROR_MESSAGES.MFA_CHALLENGE_EXPIRED);
    }
    const session = await request<AdminSessionResponse>(
      "/auth/mfa/verify",
      { method: "POST", body: JSON.stringify({ recoveryCode }) },
      "preAuth"
    );
    inMemoryAccessToken = session.accessToken ?? null;
    inMemoryPreAuthToken = null;
    return session;
  },

  async refresh(): Promise<AdminSessionResponse> {
    const session = await request<AdminSessionResponse>("/auth/refresh", { method: "POST" }, "none");
    inMemoryAccessToken = session.accessToken ?? null;
    return session;
  },

  async getSession(): Promise<AdminSessionResponse> {
    return request<AdminSessionResponse>("/auth/session", { method: "GET" }, "access");
  },

  async getPermissions(): Promise<AdminPermissionsResponse> {
    return request<AdminPermissionsResponse>("/auth/permissions", { method: "GET" }, "access");
  },

  async restoreContext(): Promise<AdminSessionContext> {
    if (!inMemoryAccessToken) {
      await adminApi.refresh();
    }
    const [sessionRes, permRes] = await Promise.all([adminApi.getSession(), adminApi.getPermissions()]);
    if (!sessionRes.user) {
      throw new AdminApiError(401, "SESSION_EXPIRED", ERROR_MESSAGES.SESSION_EXPIRED);
    }
    return {
      user: sessionRes.user,
      roles: permRes.roles,
      permissions: permRes.permissions,
    };
  },

  async getAuditEvents(limit = 50): Promise<AdminAuditEvent[]> {
    return request<AdminAuditEvent[]>(`/audit-events?limit=${limit}`, { method: "GET" }, "access");
  },

  async logout(): Promise<void> {
    try {
      await request<AdminSessionResponse>("/auth/logout", { method: "POST" }, "none");
    } finally {
      clearAdminTokens();
    }
  },
};
