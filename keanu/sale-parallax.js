"use strict";

(() => {
  const photos = document.querySelectorAll("#sale-products .sale-photo img");
  const { gsap, ScrollTrigger } = window;
  if (!photos.length || !gsap || !ScrollTrigger) return;

  gsap.registerPlugin(ScrollTrigger);
  gsap.matchMedia().add({
    enabled: "(prefers-reduced-motion: no-preference)",
    narrow: "(max-width: 680px)",
  }, ({ conditions }) => {
    if (!conditions.enabled) return;
    const depths = [4.4, 2.8, 4.9, 3.7];
    const amplitude = conditions.narrow ? 0.48 : 1;
    const scale = conditions.narrow ? 0.95 : 0.90;

    // Двигается только фото. Положение названия и кнопки остаётся стабильным.
    photos.forEach((photo, index) => {
      const depth = depths[index % depths.length] * amplitude;
      const drift = conditions.narrow ? 0 : (index % 2 === 0 ? 1 : -1);
      gsap.fromTo(photo, { yPercent: depth, xPercent: drift, scale }, {
        yPercent: -depth,
        xPercent: -drift,
        scale,
        ease: "none",
        scrollTrigger: {
          trigger: photo.parentElement,
          start: "top 92%",
          end: "bottom 8%",
          scrub: conditions.narrow ? true : 0.22,
        },
      });
    });
  });
})();
