"use client";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion, useReducedMotion } from "motion/react";

const subscribe = () => () => {};
const getSnapshot = () => true;
const getServerSnapshot = () => false;

export default function Header() {
  const hydrated = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const reducedMotion = useReducedMotion();
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && open) { setOpen(false); toggleRef.current?.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);
  function onNavigate(event: React.MouseEvent<HTMLElement>) {
    const link = (event.target as HTMLElement).closest("a");
    if (!link) return;
    if (link.pathname !== window.location.pathname || !link.hash) { setOpen(false); return; }
    const target = document.querySelector<HTMLElement>(link.hash);
    setOpen(false);
    if (target) {
      event.preventDefault();
      target.setAttribute("tabindex", "-1");
      window.location.hash = link.hash;
      target.focus();
    } else toggleRef.current?.focus();
  }
  return (
<header className="site-header"><div className="preview-note">BẢN MẪU THIẾT KẾ · HÌNH ẢNH VÀ SẢN PHẨM MINH HỌA</div>
  <div className="header-inner wrap">


    
    <Link className="brand" href="/" aria-label="Mộc Gia — trang chủ"><span>MỘC GIA</span><small aria-hidden="true">FURNITURE &amp; LIVING</small></Link>
    <nav className="desktop-nav" aria-label="Điều hướng chính"><Link href="/catalog">Bộ sưu tập</Link><Link href="/#spaces">Không gian</Link><Link href="/#story">Câu chuyện</Link></nav>
    <div className="header-actions"><Link className="header-account" href="/account">Tài khoản</Link><Link href="/cart">Giỏ hàng</Link><Link className="search-link" href="/catalog" aria-label="Đến tìm kiếm"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg><span>Tìm kiếm</span></Link><Link className="header-contact" href="/#contact">Liên hệ <span aria-hidden="true">↗</span></Link><button className="menu-toggle" hidden={!hydrated} ref={toggleRef} onClick={() => setOpen((value) => !value)} type="button" aria-expanded={open} aria-controls="mobile-nav"><span>Menu</span><motion.span aria-hidden="true" animate={{ opacity: open ? 0.65 : 1 }} transition={{ duration: reducedMotion ? 0 : 0.16 }}>☰</motion.span></button></div>
  </div>
  <nav id="mobile-nav" hidden={hydrated && !open} onClick={onNavigate} className="mobile-nav wrap" aria-label="Điều hướng di động"><Link href="/catalog">Bộ sưu tập</Link><Link href="/#spaces">Không gian</Link><Link href="/#story">Câu chuyện</Link><Link href="/cart">Giỏ hàng</Link><Link href="/orders/lookup">Tra cứu đơn hàng</Link><Link href="/account">Tài khoản</Link><Link href="/#contact">Liên hệ</Link></nav>
</header>
  );
}
