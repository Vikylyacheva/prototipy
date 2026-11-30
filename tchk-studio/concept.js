
'use strict';

const motionAllowed = matchMedia('(prefers-reduced-motion: no-preference)').matches;
if (motionAllowed && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('arrival');
      observer.unobserve(entry.target);
    });
  }, {threshold: 0.16});
  document.querySelectorAll('.room-main, .room-details, .portrait, .work-gallery').forEach(el => observer.observe(el));
}

const portfolioReel = document.querySelector('.portfolio-reel');
const portfolioSequence = portfolioReel.firstElementChild;

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let reelPlaying = !reducedMotion.matches;
let reelVisible = !('IntersectionObserver' in window);
let reelHovered = false;
let reelOffset = 0;
let previousFrame = 0;
let reelFrame;

function movePortfolio(now) {
  if (previousFrame) {
    const elapsed = Math.min(now - previousFrame, 50);
    reelOffset += elapsed * 0.035;
    const firstCard = portfolioSequence.firstElementChild;
    const cardStep = firstCard.nextElementSibling.offsetLeft - firstCard.offsetLeft;
    if (cardStep > 0 && reelOffset >= cardStep) {
      portfolioSequence.append(firstCard);
      reelOffset %= cardStep;
    }
    portfolioReel.scrollLeft = reelOffset;
  }
  previousFrame = now;
  reelFrame = requestAnimationFrame(movePortfolio);
}

function syncPortfolio() {
  cancelAnimationFrame(reelFrame);
  if (reelPlaying && reelVisible && !reelHovered && !document.hidden) {
    reelOffset = portfolioReel.scrollLeft;
    previousFrame = 0;
    reelFrame = requestAnimationFrame(movePortfolio);
  }
}

function pausePortfolio() {
  reelPlaying = false;
  syncPortfolio();
}

portfolioReel.addEventListener('pointerenter', event => {
  if (event.pointerType === 'mouse') {
    reelHovered = true;
    syncPortfolio();
  }
});
portfolioReel.addEventListener('pointerleave', () => {
  reelHovered = false;
  syncPortfolio();
});
portfolioReel.addEventListener('pointerdown', pausePortfolio);
portfolioReel.addEventListener('focusin', pausePortfolio);
portfolioReel.addEventListener('wheel', event => {
  if (event.deltaX || event.shiftKey) pausePortfolio();
}, { passive:true });
document.addEventListener('visibilitychange', syncPortfolio);
reducedMotion.addEventListener('change', event => {
  if (event.matches) pausePortfolio();
});
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(([entry]) => {
    reelVisible = entry.isIntersecting;
    syncPortfolio();
  });
  observer.observe(portfolioReel);
}
syncPortfolio();

const photoViewer = document.querySelector('.image-view');
const enlargedPhoto = photoViewer.querySelector('img');
document.querySelectorAll('.portfolio-reel a').forEach(link => {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const thumbnail = link.querySelector('img');
    enlargedPhoto.src = link.href;
    enlargedPhoto.alt = thumbnail.alt;
    photoViewer.showModal();
  });
});
photoViewer.querySelector('.image-close').addEventListener('click', () => photoViewer.close());
photoViewer.addEventListener('click', event => {
  if (event.target === photoViewer) photoViewer.close();
});
