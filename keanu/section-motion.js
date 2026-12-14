"use strict";

(() => {
  const { gsap, ScrollTrigger } = window;
  if (!gsap || !ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
    const reveal = (trigger, targets, options) => {
      if (!trigger || !targets.length) return;
      gsap.from(targets, {
        opacity:0, y:12, duration:.38, stagger:.055, ease:"power2.out",
        clearProps:"transform,opacity",
        scrollTrigger:{ trigger, start:"top 94%", once:true },
        ...options,
      });
    };

    const covers = document.querySelector(".cover-grid");
    if (covers) {
      Array.from(covers.children).forEach((column, index) => {
        reveal(column, [column], { duration:.48, y:17, delay:Math.min(index * .055, .165) });
      });
    }

    const features = document.querySelector(".brand-features");
    if (features) {
      gsap.timeline({ scrollTrigger:{ trigger:features, start:"top 94%", once:true } })
        .fromTo(features.querySelector(".brand-features-rule"), { scaleX:0 }, { scaleX:1, duration:.42, ease:"power2.out" })
        .from(features.querySelectorAll(".brand-benefits li"), { opacity:0, y:9, duration:.3, stagger:.045, clearProps:"transform,opacity" }, "-=.24");
    }
    const footer = document.querySelector(".footer-documents");
    if (footer) gsap.fromTo(footer.querySelector(".footer-motion-rule"), { scaleX:0 }, {
      scaleX:1, duration:.45, ease:"power2.out",
      scrollTrigger:{ trigger:footer, start:"top 97%", once:true },
    });
  });
})();
