"use client";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function EditorialMotion() {
  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(min-width: 600px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray<HTMLElement>(".editorial-media").forEach((element) => {
        gsap.fromTo(element, { scale: 1.02 }, {
          scale: 1, duration: 0.48, ease: "power2.out", immediateRender: false,
          scrollTrigger: { trigger: element.parentElement, start: "top 80%", once: true },
        });
      });
    });
    return () => media.revert();
  });
  return null;
}
