"use client";
/* eslint-disable @next/next/no-img-element -- homepage hero frames use local optimized WebP assets with explicit dimensions and GSAP Ken Burns transforms. */

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";

export interface HeroSlide {
  id: string;
  roomLabel: string;
  eyebrow: string;
  headline: string;
  italicHeadline: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  imageSrc: string;
  imageAlt: string;
  width: number;
  height: number;
}

const SLIDES: HeroSlide[] = [
  {
    id: "living",
    roomLabel: "Phòng khách",
    eyebrow: "SỐNG CHẬM · SỐNG SÂU",
    headline: "Một khoảng yên",
    italicHeadline: "để trở về.",
    description:
      "Những đường nét giản dị, chất liệu tự nhiên và vẻ đẹp ở lại cùng năm tháng.",
    ctaLabel: "Khám phá bộ sưu tập",
    ctaHref: "#collections",
    imageSrc: "/images/editorial/hero.webp",
    imageAlt: "Không gian phòng khách với nội thất gỗ và gam màu tự nhiên",
    width: 1800,
    height: 1186,
  },
  {
    id: "dining",
    roomLabel: "Phòng ăn",
    eyebrow: "GẮN KẾT · SẺ CHIA",
    headline: "Nơi yêu thương",
    italicHeadline: "được vun đầy.",
    description:
      "Từ những bữa cơm giản dị đến những khoảnh khắc sum vầy đáng nhớ.",
    ctaLabel: "Khám phá phòng ăn",
    ctaHref: "/catalog?room=phong-an",
    imageSrc: "/images/editorial/hero-dining.webp",
    imageAlt: "Không gian phòng ăn gỗ sồi tự nhiên và ánh sáng dịu nhẹ",
    width: 1800,
    height: 1200,
  },
  {
    id: "bedroom",
    roomLabel: "Phòng ngủ",
    eyebrow: "THƯ THÁI · AN YÊN",
    headline: "Dịu dàng",
    italicHeadline: "sau một ngày dài.",
    description:
      "Một không gian riêng tư, nơi mọi bộn bề được đặt lại phía sau.",
    ctaLabel: "Khám phá phòng ngủ",
    ctaHref: "/catalog?room=phong-ngu",
    imageSrc: "/images/editorial/hero-bedroom.webp",
    imageAlt: "Không gian phòng ngủ tối giản với giường gỗ và vải linen trung tính",
    width: 1800,
    height: 1200,
  },
  {
    id: "woodcraft",
    roomLabel: "Nội thất gỗ",
    eyebrow: "TỪ THIÊN NHIÊN · ĐẾN TỔ ẤM",
    headline: "Vẻ đẹp mộc mạc,",
    italicHeadline: "giá trị dài lâu.",
    description:
      "Trân trọng từng đường vân gỗ, từng chi tiết và vẻ đẹp của sự giản đơn.",
    ctaLabel: "Câu chuyện Mộc Gia",
    ctaHref: "#story",
    imageSrc: "/images/editorial/hero-woodcraft.webp",
    imageAlt: "Chi tiết nội thất gỗ óc chó và gỗ sồi thủ công trong không gian tĩnh tại",
    width: 1800,
    height: 1200,
  },
];

const AUTOPLAY_DURATION_MS = 7000;
const CROSSFADE_DURATION_S = 1.2;

function formatCounter(index: number, total: number): string {
  const current = String(index + 1).padStart(2, "0");
  const all = String(total).padStart(2, "0");
  return `${current} — ${all}`;
}

export default function HeroCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [contentIndex, setContentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isPageHidden, setIsPageHidden] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const slideLayerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const slideImgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const copyRef = useRef<HTMLDivElement>(null);
  const progressBarRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const activeIndexRef = useRef(0);
  const isTransitioningRef = useRef(false);
  const autoplayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const remainingMsRef = useRef(AUTOPLAY_DURATION_MS);
  const cycleStartedAtRef = useRef<number | null>(null);
  const transitionTlRef = useRef<gsap.core.Timeline | null>(null);
  const kenBurnsTweenRef = useRef<gsap.core.Tween | null>(null);
  const progressTweenRef = useRef<gsap.core.Tween | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const clearAutoplayTimer = useCallback(() => {
    if (autoplayTimerRef.current !== null) {
      clearTimeout(autoplayTimerRef.current);
      autoplayTimerRef.current = null;
    }
  }, []);

  // Preload next and previous slide images before transition
  useEffect(() => {
    const nextIdx = (activeIndex + 1) % SLIDES.length;
    const prevIdx = (activeIndex - 1 + SLIDES.length) % SLIDES.length;
    [nextIdx, prevIdx].forEach((idx) => {
      const img = new window.Image();
      img.src = SLIDES[idx].imageSrc;
    });
  }, [activeIndex]);

  // Respect prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPrefersReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Pause autoplay when the page is hidden
  useEffect(() => {
    const onVisibilityChange = () => {
      setIsPageHidden(document.visibilityState === "hidden");
    };
    onVisibilityChange();
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  // Start subtle Ken Burns zoom on the active slide image
  const runKenBurns = useCallback(
    (index: number) => {
      kenBurnsTweenRef.current?.kill();
      const img = slideImgRefs.current[index];
      if (!img) return;
      if (prefersReducedMotion) {
        gsap.set(img, { scale: 1 });
        return;
      }
      gsap.set(img, { scale: 1, transformOrigin: "center center" });
      kenBurnsTweenRef.current = gsap.to(img, {
        scale: 1.06,
        duration: AUTOPLAY_DURATION_MS / 1000 + CROSSFADE_DURATION_S,
        ease: "none",
      });
    },
    [prefersReducedMotion],
  );

  // Initial setup on mount
  useEffect(() => {
    slideLayerRefs.current.forEach((layer, idx) => {
      if (!layer) return;
      gsap.set(layer, {
        autoAlpha: idx === 0 ? 1 : 0,
        zIndex: idx === 0 ? 2 : 0,
      });
    });
    runKenBurns(0);

    return () => {
      clearAutoplayTimer();
      transitionTlRef.current?.kill();
      kenBurnsTweenRef.current?.kill();
      progressTweenRef.current?.kill();
    };
  }, [clearAutoplayTimer, runKenBurns]);

  // Reset progress bars when activeIndex changes
  useEffect(() => {
    remainingMsRef.current = AUTOPLAY_DURATION_MS;
    cycleStartedAtRef.current = null;
    progressTweenRef.current?.kill();
    progressTweenRef.current = null;

    progressBarRefs.current.forEach((bar, idx) => {
      if (!bar) return;
      gsap.set(bar, { scaleX: idx < activeIndex ? 1 : 0 });
    });
  }, [activeIndex]);

  const goToSlide = useCallback(
    (targetIndex: number) => {
      const normalized =
        ((targetIndex % SLIDES.length) + SLIDES.length) % SLIDES.length;
      const current = activeIndexRef.current;

      if (normalized === current || isTransitioningRef.current) {
        return;
      }

      isTransitioningRef.current = true;
      clearAutoplayTimer();

      const outgoingLayer = slideLayerRefs.current[current];
      const incomingLayer = slideLayerRefs.current[normalized];
      const copyEl = copyRef.current;

      if (!outgoingLayer || !incomingLayer) {
        activeIndexRef.current = normalized;
        setActiveIndex(normalized);
        setContentIndex(normalized);
        isTransitioningRef.current = false;
        return;
      }

      transitionTlRef.current?.kill();

      if (prefersReducedMotion) {
        gsap.set(incomingLayer, { autoAlpha: 0, zIndex: 2 });
        gsap.set(outgoingLayer, { zIndex: 1 });
        setContentIndex(normalized);
        activeIndexRef.current = normalized;
        setActiveIndex(normalized);
        gsap.set(incomingLayer, { autoAlpha: 1 });
        gsap.set(outgoingLayer, { autoAlpha: 0, zIndex: 0 });
        runKenBurns(normalized);
        isTransitioningRef.current = false;
        return;
      }

      // Prepare incoming layer on top of outgoing layer for seamless crossfade
      gsap.set(outgoingLayer, { zIndex: 1, autoAlpha: 1 });
      gsap.set(incomingLayer, { zIndex: 2, autoAlpha: 0 });

      activeIndexRef.current = normalized;
      setActiveIndex(normalized);
      runKenBurns(normalized);

      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set(outgoingLayer, { autoAlpha: 0, zIndex: 0 });
          const outImg = slideImgRefs.current[current];
          if (outImg) gsap.set(outImg, { scale: 1 });
          isTransitioningRef.current = false;
        },
      });
      transitionTlRef.current = tl;

      // 1.2s smooth crossfade on image layer
      tl.to(
        incomingLayer,
        {
          autoAlpha: 1,
          duration: CROSSFADE_DURATION_S,
          ease: "power2.inOut",
        },
        0,
      );

      if (copyEl) {
        const outItems = copyEl.querySelectorAll("[data-hero-exit]");
        // Smooth exit animation before next content appears
        tl.to(
          outItems,
          {
            y: -14,
            opacity: 0,
            duration: 0.32,
            stagger: 0.03,
            ease: "power2.in",
          },
          0,
        );

        tl.call(
          () => {
            setContentIndex(normalized);
          },
          [],
          0.34,
        );

        // Staggered masked headline & copy entrance after React swaps content
        tl.call(
          () => {
            const currentCopy = copyRef.current;
            if (!currentCopy) return;
            const lines = currentCopy.querySelectorAll(".hero-line-inner");
            const eyebrow = currentCopy.querySelector("[data-hero-eyebrow]");
            const desc = currentCopy.querySelector("[data-hero-desc]");
            const cta = currentCopy.querySelector("[data-hero-cta]");

            gsap.set([eyebrow, desc, cta].filter(Boolean), {
              y: 18,
              opacity: 0,
            });
            gsap.set(lines, { y: 0, yPercent: 108, opacity: 0 });

            const enterTl = gsap.timeline();
            if (eyebrow) {
              enterTl.to(
                eyebrow,
                { y: 0, opacity: 1, duration: 0.55, ease: "power3.out" },
                0,
              );
            }
            if (lines.length) {
              enterTl.to(
                lines,
                {
                  yPercent: 0,
                  opacity: 1,
                  duration: 0.72,
                  stagger: 0.09,
                  ease: "power3.out",
                },
                0.08,
              );
            }
            if (desc) {
              enterTl.to(
                desc,
                { y: 0, opacity: 1, duration: 0.58, ease: "power3.out" },
                0.24,
              );
            }
            if (cta) {
              enterTl.to(
                cta,
                { y: 0, opacity: 1, duration: 0.56, ease: "power3.out" },
                0.34,
              );
            }
          },
          [],
          0.4,
        );
      } else {
        setContentIndex(normalized);
      }
    },
    [clearAutoplayTimer, prefersReducedMotion, runKenBurns],
  );

  // Autoplay loop every 7 seconds, synchronized with progress indicator
  useEffect(() => {
    clearAutoplayTimer();

    if (isPaused || isPageHidden) {
      if (cycleStartedAtRef.current !== null) {
        const elapsed = Date.now() - cycleStartedAtRef.current;
        remainingMsRef.current = Math.max(100, remainingMsRef.current - elapsed);
        cycleStartedAtRef.current = null;
      }
      progressTweenRef.current?.pause();
      kenBurnsTweenRef.current?.pause();
      return;
    }

    const activeBar = progressBarRefs.current[activeIndex];
    const waitMs = remainingMsRef.current;
    cycleStartedAtRef.current = Date.now();

    if (activeBar) {
      if (progressTweenRef.current) {
        progressTweenRef.current.resume();
      } else {
        progressTweenRef.current = gsap.fromTo(
          activeBar,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: waitMs / 1000,
            ease: "none",
          },
        );
      }
    }
    kenBurnsTweenRef.current?.resume();

    autoplayTimerRef.current = setTimeout(() => {
      goToSlide(activeIndexRef.current + 1);
    }, waitMs);

    return clearAutoplayTimer;
  }, [activeIndex, isPaused, isPageHidden, clearAutoplayTimer, goToSlide]);

  const handlePrev = () => goToSlide(activeIndexRef.current - 1);
  const handleNext = () => goToSlide(activeIndexRef.current + 1);
  const togglePause = () => setIsPaused((prev) => !prev);

  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start) return;
    const touch = e.changedTouches[0];
    if (!touch) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) {
        goToSlide(activeIndexRef.current + 1);
      } else {
        goToSlide(activeIndexRef.current - 1);
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      handlePrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      handleNext();
    }
  };

  const slide = SLIDES[contentIndex];
  const isHashCta = slide.ctaHref.startsWith("#");

  return (
    <section
      ref={sectionRef}
      className="hero"
      id="top"
      aria-labelledby="hero-title"
      aria-roledescription="carousel"
      aria-label="Không gian nổi bật Mộc Gia"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onKeyDown={handleKeyDown}
    >
      <div className="hero-slides" aria-hidden="true">
        {SLIDES.map((item, idx) => (
          <div
            key={item.id}
            ref={(el) => {
              slideLayerRefs.current[idx] = el;
            }}
            className={`hero-slide-layer${idx === 0 ? " is-initial" : ""}`}
          >
            <img
              ref={(el) => {
                slideImgRefs.current[idx] = el;
              }}
              src={item.imageSrc}
              alt={idx === activeIndex ? item.imageAlt : ""}
              width={item.width}
              height={item.height}
              fetchPriority={idx === 0 ? "high" : "auto"}
              loading={idx === 0 ? "eager" : "lazy"}
              decoding={idx === 0 ? "sync" : "async"}
            />
          </div>
        ))}
      </div>

      <div className="hero-content wrap">
        <div
          ref={copyRef}
          className="hero-copy"
          aria-live="polite"
          aria-atomic="true"
        >
          <p className="eyebrow light" data-hero-exit="" data-hero-eyebrow="">
            {slide.eyebrow.normalize("NFC")}
          </p>
          <h1 id="hero-title">
            <span className="hero-line-mask">
              <span className="hero-line-inner" data-hero-exit="">
                {slide.headline.normalize("NFC")}
              </span>
            </span>
            <span className="hero-line-mask">
              <span className="hero-line-inner" data-hero-exit="">
                <em>{slide.italicHeadline.normalize("NFC")}</em>
              </span>
            </span>
          </h1>
          <p data-hero-exit="" data-hero-desc="">
            {slide.description.normalize("NFC")}
          </p>
          <div className="hero-cta-wrap" data-hero-exit="" data-hero-cta="">
            {isHashCta ? (
              <a className="button button-light" href={slide.ctaHref}>
                {slide.ctaLabel.normalize("NFC")} <span aria-hidden="true">↗</span>
              </a>
            ) : (
              <Link className="button button-light" href={slide.ctaHref}>
                {slide.ctaLabel.normalize("NFC")} <span aria-hidden="true">↗</span>
              </Link>
            )}
          </div>
        </div>

        <div className="hero-footer">
          <div className="hero-progress-group" role="tablist" aria-label="Chọn slide">
            {SLIDES.map((item, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-label={`Slide ${idx + 1}: ${item.roomLabel}`}
                  className={`hero-progress-btn${selected ? " is-active" : ""}`}
                  onClick={() => goToSlide(idx)}
                >
                  <span className="hero-progress-track">
                    <span
                      ref={(el) => {
                        progressBarRefs.current[idx] = el;
                      }}
                      className="hero-progress-fill"
                    />
                  </span>
                </button>
              );
            })}
          </div>

          <div className="hero-controls">
            <span className="hero-counter" aria-label={`Slide ${activeIndex + 1} trên ${SLIDES.length}`}>
              {formatCounter(activeIndex, SLIDES.length)}
            </span>
            <div className="hero-nav-buttons">
              <button
                type="button"
                className="hero-control-btn"
                onClick={handlePrev}
                aria-label="Slide trước"
              >
                <span aria-hidden="true">←</span>
              </button>
              <button
                type="button"
                className="hero-control-btn"
                onClick={togglePause}
                aria-label={isPaused ? "Tiếp tục tự động chuyển" : "Tạm dừng tự động chuyển"}
                aria-pressed={isPaused}
              >
                <span aria-hidden="true">{isPaused ? "▶" : "❚❚"}</span>
              </button>
              <button
                type="button"
                className="hero-control-btn"
                onClick={handleNext}
                aria-label="Slide tiếp theo"
              >
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
