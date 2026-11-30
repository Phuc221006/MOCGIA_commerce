export type User = { id: string; email: string; fullName: string; phone?: string | null; birthDate?: string | null; emailVerified: boolean };
export type Address = { id: string; label: string | null; recipientName: string; phone: string; line1: string; line2: string | null; ward: string | null; district: string; province: string; postalCode: string | null; isDefault: boolean };
type Session = { accessToken: string; user: User };
type Envelope<T> = { data: T };
const base = `${process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8081"}/api/v1`;
let accessToken: string | null = null;
let refreshPromise: Promise<Session> | null = null;
let cartSessionChecked = false;
let cartMergePending = false;
let cartPreparation: Promise<void> | null = null;

export class ApiError extends Error {
  constructor(public status: number, message: string, public fieldErrors: Record<string, string> = {}) { super(message); }
}

const fieldLabels: Record<string, string> = {
  email: "Email", password: "Mật khẩu", newPassword: "Mật khẩu mới", confirmPassword: "Xác nhận mật khẩu",
  fullName: "Họ và tên", phone: "Số điện thoại", token: "Mã xác nhận", birthDate: "Ngày sinh",
  recipientName: "Người nhận", label: "Tên gợi nhớ", line1: "Địa chỉ", line2: "Địa chỉ bổ sung",
  ward: "Phường / xã", district: "Quận / huyện", province: "Tỉnh / thành phố", postalCode: "Mã bưu chính",
};

function fieldMessage(field: string, code: string): string {
  if (code === "INVALID_LENGTH") return "Mật khẩu phải có độ dài từ 12 đến 72 byte UTF-8.";
  return `${fieldLabels[field] || "Thông tin"} chưa hợp lệ.`;
}

const errorMessages: Record<string, string> = {
  INVALID_CREDENTIALS: "Email hoặc mật khẩu chưa đúng.",
  EMAIL_NOT_VERIFIED: "Vui lòng xác nhận email trước khi đăng nhập.",
  EMAIL_IN_USE: "Email này không thể đăng ký. Hãy thử đăng nhập hoặc dùng email khác.",
  INVALID_TOKEN: "Mã xác nhận không hợp lệ hoặc đã hết hạn.",
  SESSION_EXPIRED: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
  RATE_LIMITED: "Bạn đã thử quá nhiều lần. Vui lòng chờ một lát rồi thử lại.",
  ADDRESS_NOT_FOUND: "Không tìm thấy địa chỉ.",
  INVALID_ORIGIN: "Yêu cầu không được phép.",
  INVALID_REQUEST: "Thông tin gửi lên chưa hợp lệ.",
  INTERNAL_ERROR: "Đã có lỗi xảy ra. Vui lòng thử lại sau.",
  NOT_FOUND: "Không tìm thấy nội dung yêu cầu.",
};

async function csrf(): Promise<string> {
  const response = await fetch(`${base}/auth/csrf`, { credentials: "include", cache: "no-store" });
  if (!response.ok) throw new ApiError(response.status, "Không thể kết nối. Vui lòng thử lại.");
  const body: Envelope<{ token: string }> = await response.json();
  return body.data.token;
}

async function request<T>(path: string, method = "GET", body?: unknown, authenticated = false, extraHeaders: Record<string, string> = {}): Promise<T> {
  const headers: Record<string, string> = { ...extraHeaders };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (method !== "GET") headers["X-XSRF-TOKEN"] = await csrf();
  if (authenticated && accessToken) headers.Authorization = `Bearer ${accessToken}`;
  let response: Response;
  try { response = await fetch(`${base}${path}`, { method, headers, credentials: "include", cache: "no-store", ...(body !== undefined ? { body: JSON.stringify(body) } : {}) }); }
  catch { throw new ApiError(0, "Không thể kết nối. Vui lòng thử lại."); }
  if (!response.ok) {
    const result = await response.json().catch(() => null);
    const errors: Record<string, string> = {};
    if (Array.isArray(result?.error?.field_errors)) for (const field of result.error.field_errors) {
      if (typeof field.field === "string") errors[field.field] = fieldMessage(field.field, typeof field.code === "string" ? field.code : "");
    }
    throw new ApiError(response.status, errorMessages[result?.error?.code] || "Không thể hoàn tất yêu cầu. Vui lòng thử lại.", errors);
  }
  if (response.status === 204) return undefined as T;
  return (await response.json() as Envelope<T>).data;
}

export async function refresh(): Promise<Session> {
  if (!refreshPromise) refreshPromise = request<Session>("/auth/refresh", "POST")
    .then((session) => { accessToken = session.accessToken; cartSessionChecked = true; cartMergePending = true; return session; })
    .catch((error) => { accessToken = null; throw error; })
    .finally(() => { refreshPromise = null; });
  return refreshPromise;
}

export async function login(email: string, password: string): Promise<User> {
  const session = await request<Session>("/auth/login", "POST", { email, password });
  accessToken = session.accessToken;
  cartSessionChecked = true;
  cartMergePending = true;
  try { await request("/cart/merge", "POST", undefined, true); cartMergePending = false; }
  catch (error) {
    if (!(error instanceof ApiError) || (error.status !== 404 && error.status !== 400)) throw error;
    cartMergePending = false;
  }
  return session.user;
}

export async function logout(): Promise<void> {
  try { await request("/auth/logout", "POST"); } finally { accessToken = null; cartSessionChecked = true; cartMergePending = false; }
}

// Cart accepts either the current account or its opaque guest cookie. A failed network
// refresh is not treated as proof that the customer is a guest.
async function prepareCart(): Promise<void> {
  if (!accessToken && !cartSessionChecked) {
    try { await refresh(); }
    catch (error) {
      if (!(error instanceof ApiError) || error.status !== 401) throw error;
      cartSessionChecked = true;
    }
  }
  if (accessToken && cartMergePending) {
    await request("/cart/merge", "POST", undefined, true);
    cartMergePending = false;
  }
}

export async function cartRequest<T>(path: string, method = "GET", body?: unknown, headers?: Record<string, string>): Promise<T> {
  if (!cartPreparation) cartPreparation = prepareCart().finally(() => { cartPreparation = null; });
  await cartPreparation;
  try { return await request<T>(path, method, body, true, headers); }
  catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401 || !accessToken) throw error;
    await refresh();
    await request("/cart/merge", "POST", undefined, true);
    cartMergePending = false;
    return request<T>(path, method, body, true, headers);
  }
}

export async function accountRequest<T>(path: string, method = "GET", body?: unknown, headers?: Record<string, string>): Promise<T> {
  try { return await request<T>(path, method, body, true, headers); }
  catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401) throw error;
    await refresh();
    return request<T>(path, method, body, true, headers);
  }
}

export function authRequest<T>(path: string, body: unknown): Promise<T> { return request<T>(`/auth/${path}`, "POST", body); }
