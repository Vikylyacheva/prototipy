(() => {
  "use strict";

  const copy = document.querySelector(".brand-copy");
  if (!copy || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const threshold = 0.12;
  const reveal = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio < threshold) return;
    copy.classList.add("is-revealed");
    reveal.disconnect();
  }, { threshold });

  copy.classList.add("has-enter-animation");
  reveal.observe(copy);
})();
