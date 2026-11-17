"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { accountRequest, ApiError, logout, refresh, type Address, type User } from "@/lib/account-api";

export type AccountSection = "overview" | "profile" | "addresses" | "orders";
const titles: Record<AccountSection, string> = { overview: "Tài khoản của bạn", profile: "Thông tin cá nhân", addresses: "Sổ địa chỉ", orders: "Đơn hàng của tôi" };
const links: { href: string; label: string; section: AccountSection }[] = [
  { href: "/account", label: "Tổng quan", section: "overview" }, { href: "/account/profile", label: "Thông tin cá nhân", section: "profile" },
  { href: "/account/addresses", label: "Sổ địa chỉ", section: "addresses" }, { href: "/account/orders", label: "Đơn hàng", section: "orders" },
];
const emptyAddress = { label: "", recipientName: "", phone: "", line1: "", line2: "", ward: "", district: "", province: "", postalCode: "", isDefault: false };

export default function AccountPage({ section }: { section: AccountSection }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [editing, setEditing] = useState<Address | "new" | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        await refresh();
        const profile = await accountRequest<User>("/auth/me");
        const list = section === "addresses" ? await accountRequest<Address[]>("/account/addresses") : [];
        if (active) { setUser(profile); setAddresses(list); }
      } catch (cause) {
        if (!active) return;
        if (cause instanceof ApiError && (cause.status === 401 || cause.status === 403)) router.replace("/login");
        else setError(cause instanceof Error ? cause.message : "Không thể tải tài khoản.");
      } finally { if (active) setLoading(false); }
    }
    void load(); return () => { active = false; };
  }, [router, section]);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    const data = new FormData(event.currentTarget);
    try { const updated = await accountRequest<User>("/account/profile", "PATCH", { fullName: String(data.get("fullName") || "").trim(), phone: String(data.get("phone") || "").trim() || null, birthDate: String(data.get("birthDate") || "") || null }); setUser(updated); setMessage("Đã cập nhật thông tin cá nhân."); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Không thể lưu thông tin."); } finally { setBusy(false); }
  }
  async function saveAddress(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    const data = new FormData(event.currentTarget); const value = (key: string) => String(data.get(key) || "").trim();
    const body = { label: value("label") || null, recipientName: value("recipientName"), phone: value("phone"), line1: value("line1"), line2: value("line2") || null, ward: value("ward") || null, district: value("district"), province: value("province"), postalCode: value("postalCode") || null, isDefault: data.has("isDefault") };
    try { await accountRequest(editing === "new" ? "/account/addresses" : `/account/addresses/${(editing as Address).id}`, editing === "new" ? "POST" : "PATCH", body); setAddresses(await accountRequest<Address[]>("/account/addresses")); setEditing(null); setMessage("Đã lưu địa chỉ."); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Không thể lưu địa chỉ."); } finally { setBusy(false); }
  }
  async function removeAddress(id: string) {
    if (!window.confirm("Bạn muốn xóa địa chỉ này?")) return;
    setBusy(true); setError(""); setMessage("");
    try { await accountRequest(`/account/addresses/${id}`, "DELETE"); setAddresses(await accountRequest<Address[]>("/account/addresses")); setMessage("Đã xóa địa chỉ."); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Không thể xóa địa chỉ."); } finally { setBusy(false); }
  }
  async function signOut() {
    setBusy(true); setError("");
    try { await logout(); router.replace("/login"); router.refresh(); }
    catch { setError("Không thể đăng xuất. Vui lòng thử lại."); } finally { setBusy(false); }
  }

  return <main id="main-content" className="account-main"><div className="account-wrap"><div className="account-heading"><p className="auth-kicker">MỘC GIA / ACCOUNT</p><h1>{titles[section]}</h1><p>Chào mừng bạn đến với không gian riêng của mình.</p></div><div className="account-layout"><nav className="account-nav" aria-label="Tài khoản">{links.map((link) => <Link key={link.href} href={link.href} aria-current={section === link.section ? "page" : undefined}>{link.label}<span aria-hidden="true">↗</span></Link>)}<button type="button" onClick={signOut} disabled={busy || !user}>Đăng xuất <span aria-hidden="true">↗</span></button></nav><section className="account-content" aria-label={titles[section]}>
    {loading ? <p role="status">Đang tải thông tin…</p> : !user ? <div><p role="alert">{error || "Đang chuyển đến trang đăng nhập…"}</p><Link href="/login">Đăng nhập</Link></div> : <>
      {error && <p className="auth-alert" role="alert">{error}</p>}{message && <p className="auth-success" role="status">{message}</p>}
      {section === "overview" && <><p className="auth-kicker">XIN CHÀO</p><h2>{user.fullName}</h2><p>Quản lý thông tin và địa chỉ của bạn tại đây.</p><div className="account-quick"><Link href="/account/profile">Thông tin cá nhân <span>↗</span></Link><Link href="/account/addresses">Sổ địa chỉ <span>↗</span></Link></div></>}
      {section === "profile" && <form className="auth-form account-form" onSubmit={saveProfile}><label>Họ và tên<input name="fullName" defaultValue={user.fullName} required maxLength={120} autoComplete="name" /></label><label>Email<input value={user.email} readOnly type="email" /></label><label>Số điện thoại<input name="phone" type="tel" autoComplete="tel" defaultValue={user.phone || ""} /></label><label>Ngày sinh<input name="birthDate" type="date" defaultValue={user.birthDate || ""} /></label><button className="auth-submit" disabled={busy}>{busy ? "Đang lưu…" : "Lưu thay đổi"}<span>↗</span></button></form>}
      {section === "orders" && <div className="account-empty"><p className="auth-kicker">ĐƠN HÀNG</p><h2>Chưa có thông tin đơn hàng</h2><p>Tính năng theo dõi đơn hàng đang được chuẩn bị.</p><Link className="auth-inline-link" href="/catalog">Khám phá bộ sưu tập →</Link></div>}
      {section === "addresses" && <><div className="account-section-head"><div><p className="auth-kicker">ĐỊA CHỈ CỦA BẠN</p><h2>Sổ địa chỉ</h2></div><button type="button" className="account-text-button" onClick={() => setEditing("new")}>+ Thêm địa chỉ</button></div>{addresses.length === 0 && !editing && <p>Bạn chưa lưu địa chỉ nào.</p>}{addresses.map((address) => <article className="address-entry" key={address.id}><div><strong>{address.recipientName}</strong>{address.isDefault && <span className="address-default">Mặc định</span>}<p>{address.phone}<br />{[address.line1, address.line2, address.ward, address.district, address.province, address.postalCode].filter(Boolean).join(", ")}</p></div><div className="address-actions"><button type="button" onClick={() => setEditing(address)}>Chỉnh sửa</button><button type="button" disabled={busy} onClick={() => void removeAddress(address.id)}>Xóa</button></div></article>)}
        {editing && <form key={editing === "new" ? "new" : editing.id} className="auth-form account-form address-form" onSubmit={saveAddress}><h3>{editing === "new" ? "Thêm địa chỉ" : "Chỉnh sửa địa chỉ"}</h3>{(() => { const address = editing === "new" ? emptyAddress : editing; return <><label>Tên gợi nhớ<input name="label" defaultValue={address.label || ""} /></label><label>Người nhận<input name="recipientName" defaultValue={address.recipientName} required autoComplete="name" /></label><label>Số điện thoại<input name="phone" type="tel" defaultValue={address.phone} required autoComplete="tel" /></label><label>Địa chỉ<input name="line1" defaultValue={address.line1} required autoComplete="address-line1" /></label><label>Địa chỉ bổ sung<input name="line2" defaultValue={address.line2 || ""} autoComplete="address-line2" /></label><label>Phường / xã<input name="ward" defaultValue={address.ward || ""} /></label><label>Quận / huyện<input name="district" defaultValue={address.district} required /></label><label>Tỉnh / thành phố<input name="province" defaultValue={address.province} required autoComplete="address-level1" /></label><label>Mã bưu chính<input name="postalCode" defaultValue={address.postalCode || ""} autoComplete="postal-code" /></label><label className="account-check"><input type="checkbox" name="isDefault" defaultChecked={address.isDefault} /> Đặt làm địa chỉ mặc định</label></>; })()}<div className="address-actions"><button className="auth-submit" disabled={busy}>{busy ? "Đang lưu…" : "Lưu địa chỉ"} <span>↗</span></button><button type="button" onClick={() => setEditing(null)}>Hủy</button></div></form>}</>}
    </>}
  </section></div></div></main>;
}
