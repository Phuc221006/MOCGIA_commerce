"use client";
/* eslint-disable @next/next/no-img-element -- prototype uses explicitly sized external sample images. */
import Link from "next/link";
import { useState } from "react";

const searchCorpus = ["gh\u1ebf sofa ph\u00f2ng kh\u00e1ch     kh\u00f4ng gian s\u1ed1ng     gh\u1ebf sofa n\u1eafng  v\u1ea3i d\u1ec7t \u00b7 t\u00f4ng t\u1ef1 nhi\u00ean   \u2197   gi\u00e1 minh h\u1ecda \u00b7 18.900.000 \u20ab  ", "b\u00e0n g\u1ed7 ph\u00f2ng kh\u00e1ch     ch\u1ea5t li\u1ec7u m\u1ed9c     b\u00e0n tr\u00e0 m\u00e2y  g\u1ed7 \u00b7 \u0111\u01b0\u1eddng n\u00e9t m\u1ec1m m\u1ea1i   \u2197   gi\u00e1 minh h\u1ecda \u00b7 6.500.000 \u20ab  ", "gh\u1ebf g\u1ed7 th\u01b0 gi\u00e3n     g\u00f3c b\u00ecnh y\u00ean     gh\u1ebf th\u01b0 gi\u00e3n m\u1ed9c  g\u1ed7 \u00b7 \u0111\u1ec7m v\u1ea3i   \u2197   gi\u00e1 minh h\u1ecda \u00b7 8.200.000 \u20ab  "];

export default function Collection() {
  const [visible, setVisible] = useState([true, true, true]);
  const [status, setStatus] = useState("");
  function onSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = String(new FormData(event.currentTarget).get("q") ?? "").trim().toLocaleLowerCase("vi");
    const matches = searchCorpus.map((text) => !query || text.includes(query));
    const count = matches.filter(Boolean).length;
    setVisible(matches);
    setStatus(query ? (count ? `Tìm thấy ${count} mẫu minh họa.` : 'Không tìm thấy mẫu minh họa. Hãy thử từ khóa khác.') : 'Đang hiển thị tất cả mẫu minh họa.');
  }
  return (
<section className="collection section-pad" id="collections"><div className="wrap"><div className="section-heading"><div><p className="eyebrow">NHỮNG MÓN ĐỒ ĐƯỢC YÊU MẾN <span>02 / 03</span></p><h2>Chạm vào <em>tự nhiên.</em></h2></div><Link className="text-link" href="/catalog">Xem toàn bộ sản phẩm <span aria-hidden="true">↗</span></Link></div><p className="sample-note">Bộ sưu tập minh họa · Giá và thông tin chưa được xác nhận</p><form className="search-form" id="search" role="search" onSubmit={onSearch}><label htmlFor="product-search">Tìm trong sản phẩm minh họa</label><div><input id="product-search" name="q" type="search" placeholder="Ví dụ: ghế, bàn" autoComplete="off" /><button type="submit">Tìm kiếm <span aria-hidden="true">↗</span></button></div></form><noscript><style>{".search-form{display:none}"}</style><p className="sample-note">T&#236;m ki&#7871;m m&#7851;u ch&#7881; ho&#7841;t &#273;&#7897;ng khi b&#7853;t JavaScript. Vui l&#242;ng xem c&#225;c m&#7851;u b&#234;n d&#432;&#7899;i.</p></noscript><p className="search-status" role="status" aria-live="polite">{status}</p><div className="product-grid">
<article className="product" data-search="ghế sofa phòng khách" hidden={!visible[0]}><Link className="product-image" href="/products/ghe-sofa-nang" aria-label="Xem Ghế sofa Nắng minh họa"><img src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=80" alt="Mẫu ghế sofa trong phòng khách" width="900" height="1050" loading="lazy" /><span>KHÔNG GIAN SỐNG</span></Link><div className="product-info"><div><h3>Ghế sofa Nắng</h3><p>Vải dệt · tông tự nhiên</p></div><span className="product-arrow" aria-hidden="true">↗</span></div><p className="price">Giá minh họa · 18.900.000 ₫</p></article>
<article className="product" data-search="bàn gỗ phòng khách" hidden={!visible[1]}><Link className="product-image" href="/products/ban-tra-may" aria-label="Xem Bàn trà Mây minh họa"><img src="https://images.unsplash.com/photo-1499933374294-4584851497cc?auto=format&fit=crop&w=900&q=80" alt="Mẫu bàn gỗ trong không gian sống" width="900" height="1050" loading="lazy" /><span>CHẤT LIỆU MỘC</span></Link><div className="product-info"><div><h3>Bàn trà Mây</h3><p>Gỗ · đường nét mềm mại</p></div><span className="product-arrow" aria-hidden="true">↗</span></div><p className="price">Giá minh họa · 6.500.000 ₫</p></article>
<article className="product" data-search="ghế gỗ thư giãn" hidden={!visible[2]}><Link className="product-image" href="/products/ghe-thu-gian-moc" aria-label="Xem Ghế thư giãn Mộc minh họa"><img src="https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=900&q=80" alt="Mẫu ghế thư giãn" width="900" height="1050" loading="lazy" /><span>GÓC BÌNH YÊN</span></Link><div className="product-info"><div><h3>Ghế thư giãn Mộc</h3><p>Gỗ · đệm vải</p></div><span className="product-arrow" aria-hidden="true">↗</span></div><p className="price">Giá minh họa · 8.200.000 ₫</p></article>
</div></div></section>
  );
}
