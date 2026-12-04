export type AdminRole = "ADMIN" | "OPERATIONS" | "WAREHOUSE" | "CUSTOMER_SERVICE";

export type AdminUser = {
  id: string;
  email: string;
  fullName: string;
  roles: AdminRole[];
  permissions: string[];
  mfaEnabled: boolean;
  mfaVerified: boolean;
};

export type AdminLoginResult =
  | { status: "MFA_SETUP_REQUIRED"; challengeToken: string; expiresAt: string }
  | { status: "MFA_REQUIRED"; challengeToken: string; expiresAt: string }
  | { status: "AUTHENTICATED"; accessToken?: string; user: AdminUser };

export type MfaSetupPayload = {
  otpauthUri: string;
  secretMasked?: string;
  issuer: string;
  accountName: string;
};

export type MfaVerifySetupResult = {
  recoveryCodes: string[];
  accessToken?: string;
  user: AdminUser;
};

export type DashboardSummary = {
  orderedGmvVnd: number | null;
  capturedRevenueVnd: number | null;
  simulatorGmvVnd: number | null;
  pendingOrdersCount: number | null;
  lowStockSkuCount: number | null;
  implemented: boolean;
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

function adminApiBase(): string {
  if (typeof window !== "undefined") {
    try {
      const parsed = new URL(configuredBase);
      const host = window.location.hostname;
      if (
        (parsed.hostname === "127.0.0.1" && host === "localhost") ||
        (parsed.hostname === "localhost" && host === "127.0.0.1")
      ) {
        parsed.hostname = host;
        return `${parsed.toString().replace(/\/$/, "")}/api/v1/admin`;
      }
    } catch {
      /* keep configured */
    }
  }
  return `${configuredBase}/api/v1/admin`;
}

const BASE = adminApiBase();

// In-memory only: never persist access tokens, TOTP secrets, recovery codes, or PII in localStorage.
let inMemoryToken: string | null = null;
let inMemoryChallengeToken: string | null = null;

export function setChallengeToken(token: string | null) {
  inMemoryChallengeToken = token;
}

export function getChallengeToken(): string | null {
  return inMemoryChallengeToken;
}

export function clearAdminClientState() {
  inMemoryToken = null;
  inMemoryChallengeToken = null;
}

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

const ERROR_MESSAGES: Record<string, string> = {
  INVALID_CREDENTIALS: "Email nội bộ hoặc mật khẩu chưa đúng.",
  ADMIN_ACCESS_DENIED: "Tài khoản không có quyền truy cập Cổng Quản trị.",
  MFA_REQUIRED: "Vui lòng hoàn tất xác thực hai bước (MFA).",
  MFA_SETUP_REQUIRED: "Tài khoản cần thiết lập MFA trước khi tiếp tục.",
  INVALID_TOTP: "Mã xác thực TOTP không đúng hoặc đã hết hạn.",
  CHALLENGE_EXPIRED: "Phiên xác thực MFA đã hết hạn. Vui lòng đăng nhập lại.",
  INVALID_RECOVERY_CODE: "Mã khôi phục không hợp lệ hoặc đã được sử dụng.",
  SESSION_EXPIRED: "Phiên làm việc đã hết hạn. Vui lòng đăng nhập lại.",
  FORBIDDEN: "Bạn không có quyền thực hiện thao tác này.",
  RATE_LIMITED: "Bạn đã thử quá nhiều lần. Vui lòng chờ một lát rồi thử lại.",
  NOT_FOUND: "Chức năng hoặc tài nguyên chưa được triển khai trên máy chủ.",
  INTERNAL_ERROR: "Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau.",
};

function mapError(status: number, payload: Record<string, unknown> | null): AdminApiError {
  const errObj = (payload?.error as Record<string, unknown> | undefined) ?? payload ?? {};
  const code = typeof errObj.code === "string" ? errObj.code : `HTTP_${status}`;
  const fieldErrors: Record<string, string> = {};
  const rawFields = errObj.fieldErrors;
  if (rawFields && typeof rawFields === "object") {
    for (const [k, v] of Object.entries(rawFields as Record<string, unknown>)) {
      if (typeof v === "string") fieldErrors[k] = v;
    }
  }
  let msg = ERROR_MESSAGES[code];
  if (!msg) {
    if (status === 400 || status === 422) msg = "Dữ liệu gửi lên chưa hợp lệ. Vui lòng kiểm tra lại.";
    else if (status === 401) msg = ERROR_MESSAGES.SESSION_EXPIRED;
    else if (status === 403) msg = ERROR_MESSAGES.FORBIDDEN;
    else if (status === 409) msg = "Xung đột trạng thái dữ liệu. Vui lòng tải lại trang.";
    else if (status === 429) msg = ERROR_MESSAGES.RATE_LIMITED;
    else if (status === 404) msg = ERROR_MESSAGES.NOT_FOUND;
    else msg = typeof errObj.message === "string" ? errObj.message : ERROR_MESSAGES.INTERNAL_ERROR;
  }
  return new AdminApiError(status, code, msg, fieldErrors);
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (inMemoryToken && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${inMemoryToken}`);
  }
  const csrf = readCookie("XSRF-TOKEN");
  if (csrf && init.method && init.method !== "GET") {
    headers.set("X-XSRF-TOKEN", csrf);
  }

  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      ...init,
      headers,
      credentials: "include",
    });
  } catch {
    throw new AdminApiError(0, "NETWORK_ERROR", "Không thể kết nối tới máy chủ quản trị.");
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

export const adminApi = {
  async login(email: string, password: string): Promise<AdminLoginResult> {
    const res = await request<AdminLoginResult>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    if (res.status === "AUTHENTICATED" && res.accessToken) {
      inMemoryToken = res.accessToken;
      inMemoryChallengeToken = null;
    } else if ("challengeToken" in res) {
      inMemoryChallengeToken = res.challengeToken;
      inMemoryToken = null;
    }
    return res;
  },

  async mfaSetupInit(challengeToken: string): Promise<MfaSetupPayload> {
    return request<MfaSetupPayload>("/auth/mfa/setup", {
      method: "POST",
      body: JSON.stringify({ challengeToken }),
    });
  },

  async mfaSetupVerify(challengeToken: string, code: string): Promise<MfaVerifySetupResult> {
    const res = await request<MfaVerifySetupResult>("/auth/mfa/setup/verify", {
      method: "POST",
      body: JSON.stringify({ challengeToken, code }),
    });
    if (res.accessToken) inMemoryToken = res.accessToken;
    inMemoryChallengeToken = null;
    return res;
  },

  async mfaChallengeVerify(challengeToken: string, code: string): Promise<{ accessToken?: string; user: AdminUser }> {
    const res = await request<{ accessToken?: string; user: AdminUser }>("/auth/mfa/verify", {
      method: "POST",
      body: JSON.stringify({ challengeToken, code }),
    });
    if (res.accessToken) inMemoryToken = res.accessToken;
    inMemoryChallengeToken = null;
    return res;
  },

  async mfaRecoveryVerify(challengeToken: string, recoveryCode: string): Promise<{ accessToken?: string; user: AdminUser }> {
    const res = await request<{ accessToken?: string; user: AdminUser }>("/auth/mfa/recovery", {
      method: "POST",
      body: JSON.stringify({ challengeToken, recoveryCode }),
    });
    if (res.accessToken) inMemoryToken = res.accessToken;
    inMemoryChallengeToken = null;
    return res;
  },

  async getSession(): Promise<AdminUser> {
    return request<AdminUser>("/auth/me", { method: "GET" });
  },

  async logout(): Promise<void> {
    try {
      await request<void>("/auth/logout", { method: "POST" });
    } finally {
      clearAdminClientState();
    }
  },

  async getDashboardSummary(): Promise<DashboardSummary> {
    return request<DashboardSummary>("/dashboard", { method: "GET" });
  },
};
