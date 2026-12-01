/* eslint-disable @next/next/no-img-element -- homepage editorial frames use optimized local WebP assets with explicit dimensions. */
import Link from "next/link";
import { Suspense } from "react";
import Header from "@/components/Header";
import Collection from "@/components/Collection";
import EditorialMotion from "@/components/EditorialMotion";

function CollectionFallback() {
  return (
    <section className="collection section-pad" id="collections">
      <div className="wrap">
        <div className="section-heading">
          <div>
            <p className="eyebrow">
              NHỮNG MÓN ĐỒ ĐƯỢC YÊU MẾN <span>02 / 03</span>
            </p>
            <h2>
              Chạm vào <em>tự nhiên.</em>
            </h2>
          </div>
          <Link className="text-link" href="/catalog">
            Xem toàn bộ sản phẩm <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <p className="sample-note" role="status">Đang tải bộ sưu tập nổi bật…</p>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <a className="skip" href="#main">
        Đến nội dung chính
      </a>

      <Header />
      <main id="main">
        <section className="hero" id="top" aria-labelledby="hero-title">
          <div className="hero-photo">
            <img
              src="/images/editorial/hero.webp"
              alt="Không gian phòng khách với nội thất gỗ và gam màu tự nhiên"
              width={1800}
              height={1186}
              fetchPriority="high"
            />
          </div>
          <div className="hero-content wrap">
            <div className="hero-copy">
              <p className="eyebrow light">SỐNG CHẬM · SỐNG SÂU</p>
              <h1 id="hero-title">
                Một khoảng yên
                <br />
                <em>để trở về.</em>
              </h1>
              <p>Những đường nét giản dị, chất liệu tự nhiên và vẻ đẹp ở lại cùng năm tháng.</p>
              <a className="button button-light" href="#collections">
                Khám phá bộ sưu tập <span aria-hidden="true">↗</span>
              </a>
            </div>
            <div className="hero-footer">
              <span>THIẾT KẾ CHO NHỮNG ĐIỀU THÂN THUỘC</span>
              <span>01 — 04</span>
            </div>
          </div>
        </section>

        <section className="intro wrap section-pad" id="spaces">
          <div>
            <p className="eyebrow">
              KHÔNG GIAN CỦA RIÊNG BẠN <span>01 / 03</span>
            </p>
            <h2>
              Vẻ đẹp của
              <br />
              <em>những điều giản dị.</em>
            </h2>
          </div>
          <div className="intro-copy">
            <p>
              Một ngôi nhà đẹp không cần quá nhiều. Chỉ cần những món đồ được chọn lựa kỹ càng, để mỗi ngày đều có một chút bình yên.
            </p>
            <a className="text-link" href="#story">
              Tìm hiểu về Mộc Gia <span aria-hidden="true">↗</span>
            </a>
          </div>
        </section>

        <section className="room-grid wrap" aria-label="Khám phá theo không gian">
          <Link className="room room-large" href="/catalog?room=phong-khach">
            <span className="editorial-media">
              <img
                src="/images/editorial/room-living.webp"
                alt="Không gian phòng khách tông gỗ ấm và vải tự nhiên"
                width={1400}
                height={1000}
                loading="lazy"
              />
            </span>
            <span className="room-label">
              <span>
                <small>01 / KHÔNG GIAN</small>
                <strong>Phòng khách</strong>
              </span>
              <span aria-hidden="true">↗</span>
            </span>
          </Link>
          <Link className="room room-small" href="/catalog?room=phong-an">
            <span className="editorial-media">
              <img
                src="/images/editorial/room-dining.webp"
                alt="Không gian phòng ăn gỗ tự nhiên tối giản"
                width={1000}
                height={1000}
                loading="lazy"
              />
            </span>
            <span className="room-label">
              <span>
                <small>02 / KHÔNG GIAN</small>
                <strong>Góc ăn uống</strong>
              </span>
              <span aria-hidden="true">↗</span>
            </span>
          </Link>
        </section>

        <Suspense fallback={<CollectionFallback />}>
          <Collection />
        </Suspense>

        <section className="story" id="story">
          <div className="story-photo">
            <span className="editorial-media">
              <img
                src="/images/editorial/story.webp"
                alt="Không gian nội thất sáng với vật liệu tự nhiên"
                width={1500}
                height={1100}
                loading="lazy"
              />
            </span>
          </div>
          <div className="story-copy">
            <p className="eyebrow">
              CHUYỆN NHÀ MỘC GIA <span>03 / 03</span>
            </p>
            <h2>
              Ở nhà,
              <br />
              <em>theo cách của bạn.</em>
            </h2>
            <p>
              Chúng tôi tin rằng một không gian đáng sống bắt đầu từ cảm giác thuộc về. Từ vân gỗ, ánh sáng, đến khoảng trống để bạn thở.
            </p>
            <a className="text-link" href="#contact">
              Kết nối cùng Mộc Gia <span aria-hidden="true">↗</span>
            </a>
          </div>
        </section>

        <section className="closing wrap section-pad" id="contact">
          <p className="eyebrow">CÙNG NHAU TẠO NÊN MỘT NGÔI NHÀ</p>
          <h2>
            Mỗi câu chuyện đẹp
            <br />
            <em>bắt đầu từ một cuộc trò chuyện.</em>
          </h2>
          <p>Thông tin liên hệ và chính sách sẽ được bổ sung sau khi xác nhận.</p>
        </section>
      </main>

      <footer>
        <div className="wrap footer-inner">
          <div>
            <a className="brand footer-brand" href="#top">
              <span>MỘC GIA</span> <small>FURNITURE &amp; LIVING</small>
            </a>
            <p>Chọn sự giản dị. Giữ lấy điều thân thuộc.</p>
          </div>
          <div>
            <p>BẢN MẪU THIẾT KẾ</p>
            <p>Hình ảnh minh họa · Open License &amp; Unsplash</p>
          </div>
          <a href="#top">Về đầu trang ↑</a>
        </div>
      </footer>

      <EditorialMotion />
    </>
  );
}
