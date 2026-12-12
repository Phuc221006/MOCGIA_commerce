"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ApiError, authRequest, googleLoginUrl, login } from "@/lib/account-api";

export type AuthPage = "login" | "register" | "forgot-password" | "reset-password" | "verify-email";
const copy: Record<AuthPage, { title: string; intro: string; button: string }> = {
  login: { title: "Chào mừng trở lại", intro: "Một không gian riêng dành cho bạn tại Mộc Gia.", button: "Đăng nhập" },
  register: { title: "Bắt đầu cùng Mộc Gia", intro: "Tạo tài khoản để lưu thông tin cho những lần ghé thăm sau.", button: "Tạo tài khoản" },
  "forgot-password": { title: "Quên mật khẩu?", intro: "Nhập email để nhận hướng dẫn đặt lại mật khẩu.", button: "Gửi yêu cầu" },
  "reset-password": { title: "Đặt lại mật khẩu", intro: "Nhập mã xác nhận và chọn một mật khẩu mới.", button: "Lưu mật khẩu mới" },
  "verify-email": { title: "Xác nhận email", intro: "Nhập mã xác nhận để hoàn tất tạo tài khoản.", button: "Xác nhận" },
};
type DevelopmentResult = { message?: string; devVerificationToken?: string | null; developmentVerificationToken?: string | null; devResetToken?: string | null };

export default function AuthForm({ page }: { page: AuthPage }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [devToken, setDevToken] = useState("");
  const meta = copy[page];
  const bytes = new TextEncoder().encode(password).length;
  const strength = bytes < 12 ? "Cần ít nhất 12 byte" : bytes > 72 ? "Tối đa 72 byte" : password.length >= 16 && /\d/.test(password) && /[^\p{L}\p{N}]/u.test(password) ? "Mạnh" : "Hợp lệ — thêm số và ký tự đặc biệt để tăng độ mạnh";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setFieldErrors({}); setMessage(""); setDevToken("");
    const form = event.currentTarget;
    const data = new FormData(form);
    const value = (key: string) => String(data.get(key) || "").trim();
    // Read the password from FormData: browser autofill can populate the field without
    // firing onChange, so the controlled state may be stale at submit time.
    const passwordValue = String(data.get("password") || "");
    const passwordBytes = new TextEncoder().encode(passwordValue).length;
    const invalid = (field: string, message: string) => { setError("Vui lòng kiểm tra thông tin được đánh dấu."); setFieldErrors({ [field]: message }); (form.elements.namedItem(field) as HTMLElement | null)?.focus(); };
    if ((page === "register" || page === "reset-password") && (passwordBytes < 12 || passwordBytes > 72)) { invalid("password", "Mật khẩu phải có độ dài từ 12 đến 72 byte UTF-8."); return; }
    if ((page === "register" || page === "reset-password") && passwordValue !== String(data.get("confirmPassword") || "")) { invalid("confirmPassword", "Mật khẩu xác nhận chưa khớp."); return; }
    setPending(true);
    try {
      if (page === "login") { await login(value("email"), passwordValue); router.push("/account"); router.refresh(); return; }
      if (page === "register") {
        const result = await authRequest<DevelopmentResult>("register", { fullName: value("fullName"), email: value("email"), password: passwordValue });
        setMessage("Vui lòng xác nhận email trước khi đăng nhập."); setDevToken(result.devVerificationToken || result.developmentVerificationToken || "");
      } else if (page === "forgot-password") {
        const result = await authRequest<DevelopmentResult>("forgot-password", { email: value("email") });
        setMessage("Nếu email đã đăng ký, bạn sẽ nhận được hướng dẫn đặt lại mật khẩu."); setDevToken(result.devResetToken || "");
      } else if (page === "reset-password") {
        await authRequest("reset-password", { token: value("token"), newPassword: passwordValue }); setPassword(""); setMessage("Mật khẩu đã được cập nhật. Bạn có thể đăng nhập.");
      } else { await authRequest("verify-email", { token: value("token") }); setMessage("Email đã được xác nhận. Bạn có thể đăng nhập."); }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Có lỗi xảy ra. Vui lòng thử lại.");
      if (cause instanceof ApiError) {
        const fields = { ...cause.fieldErrors };
        if (fields.newPassword) { fields.password = fields.newPassword; delete fields.newPassword; }
        setFieldErrors(fields);
        const first = Object.keys(fields).find((field) => form.elements.namedItem(field));
        if (first) (form.elements.namedItem(first) as HTMLElement | null)?.focus();
      }
    }
    finally { setPending(false); }
  }

  function attributes(name: string) { return { "aria-invalid": fieldErrors[name] ? true as const : undefined, "aria-describedby": fieldErrors[name] ? `${name}-error` : undefined }; }
  function fieldError(name: string) { return fieldErrors[name] ? <span id={`${name}-error`} className="auth-field-error">{fieldErrors[name]}</span> : null; }
  return <main id="main-content" className="auth-main"><div className="auth-wrap"><div className="auth-side"><p className="auth-kicker">MỘC GIA / ACCOUNT</p><h1>{meta.title}</h1><p>{meta.intro}</p><div className="auth-side-note">Một khoảng yên, <em>để trở về.</em></div></div><div className="auth-panel"><p className="auth-kicker">{page === "login" ? "01 / ĐĂNG NHẬP" : "TÀI KHOẢN CỦA BẠN"}</p><form onSubmit={submit} onChange={(event) => { const target = event.target; if (target instanceof HTMLInputElement) { const name = target.name; if (fieldErrors[name]) setFieldErrors((current) => { const next = { ...current }; delete next[name]; return next; }); } }} className="auth-form">
    {page === "register" && <label>Họ và tên<input name="fullName" autoComplete="name" required maxLength={120} {...attributes("fullName")} />{fieldError("fullName")}</label>}
    {(page === "login" || page === "register" || page === "forgot-password") && <label>Email<input name="email" type="email" autoComplete="email" spellCheck={false} required maxLength={254} {...attributes("email")} />{fieldError("email")}</label>}
    {(page === "reset-password" || page === "verify-email") && <label>Mã xác nhận<input name="token" required autoComplete="off" spellCheck={false} {...attributes("token")} />{fieldError("token")}</label>}
    {(page === "login" || page === "register" || page === "reset-password") && <label>Mật khẩu{page === "reset-password" && " mới"}<input name="password" type="password" required autoComplete={page === "login" ? "current-password" : "new-password"} value={password} onChange={(event) => setPassword(event.target.value)} aria-invalid={fieldErrors.password ? true : undefined} aria-describedby={[page === "login" ? "" : "password-strength", fieldErrors.password ? "password-error" : ""].filter(Boolean).join(" ") || undefined} />{fieldError("password")}</label>}
    {(page === "register" || page === "reset-password") && <><p id="password-strength" className="auth-hint" aria-live="polite">{password ? strength : "Từ 12 đến 72 byte UTF-8. Nên dùng mật khẩu dài và riêng biệt."}</p><label>Xác nhận mật khẩu<input name="confirmPassword" type="password" autoComplete="new-password" required {...attributes("confirmPassword")} />{fieldError("confirmPassword")}</label></>}
    {page === "login" && <Link className="auth-inline-link" href="/forgot-password">Quên mật khẩu?</Link>}
    {error && <p className="auth-alert" role="alert">{error}</p>}{message && <p className="auth-success" role="status">{message}</p>}
    {devToken && <div className="auth-dev" role="status"><strong>Mã kiểm thử trên môi trường phát triển</strong><code>{devToken}</code><Link href={page === "register" ? "/verify-email" : "/reset-password"}>Nhập mã xác nhận →</Link></div>}
    <button className="auth-submit" type="submit" disabled={pending}>{pending ? "Đang xử lý…" : meta.button}<span aria-hidden="true">↗</span></button>
  </form>{(page === "login" || page === "register") && <a className="auth-submit" href={googleLoginUrl()}>Tiếp tục với Google</a>}<div className="auth-switch">{page === "login" ? <>Chưa có tài khoản? <Link href="/register">Đăng ký</Link></> : <>Đã có tài khoản? <Link href="/login">Đăng nhập</Link></>}</div></div></div></main>;
}
