'use strict';
const reviewTrack=document.getElementById('reviews-track');
if(reviewTrack){
  const prev=document.getElementById('reviews-prev');
  const next=document.getElementById('reviews-next');
  function updateReviewControls(){prev.disabled=reviewTrack.scrollLeft<=4;next.disabled=reviewTrack.scrollLeft>=reviewTrack.scrollWidth-reviewTrack.clientWidth-4;}
  function moveReview(direction){const card=reviewTrack.querySelector('.review-card');const gap=parseFloat(getComputedStyle(reviewTrack).gap)||0;reviewTrack.scrollBy({left:direction*(card.getBoundingClientRect().width+gap),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}
  prev.addEventListener('click',()=>moveReview(-1));next.addEventListener('click',()=>moveReview(1));
  reviewTrack.addEventListener('scroll',updateReviewControls,{passive:true});window.addEventListener('resize',updateReviewControls);updateReviewControls();
}

const drawer = document.getElementById('mobile-menu');
const menuButton = document.querySelector('.menu-toggle');

menuButton.addEventListener('click', () => {
  drawer.showModal();
  menuButton.setAttribute('aria-expanded', 'true');
  drawer.querySelector('.menu-close').focus();
});
drawer.querySelector('.menu-close').addEventListener('click', () => drawer.close());
drawer.addEventListener('click', event => {
  if (event.target !== drawer) return;
  const {left, right, top, bottom} = drawer.getBoundingClientRect();
  if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) drawer.close();
});
drawer.addEventListener('close', () => {
  menuButton.setAttribute('aria-expanded', 'false');
  if (!drawer.managedFocus && menuButton.offsetWidth) menuButton.focus();
  drawer.managedFocus = false;
});
drawer.querySelector('a[target="_blank"]').addEventListener('click', () => drawer.close());
drawer.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', () => {
    drawer.managedFocus = true;
    drawer.close();
    document.querySelector(link.getAttribute('href'))?.focus({preventScroll:true});
  });
});
matchMedia('(min-width: 681px)').addEventListener('change', event => {
  if (event.matches && drawer.open) drawer.close();
});

const photoGallery = document.querySelector('.hero-photo');
const photoSlides = Array.from(photoGallery.querySelectorAll('.hero-slides img'));
const photoSurface = photoGallery.querySelector('.hero-slides');
const photoDots = [...photoGallery.querySelectorAll('.photo-dot')];
let activePhoto = 0;
let swipeOrigin;

function changePhoto(direction) {
  activePhoto = (activePhoto + direction + photoSlides.length) % photoSlides.length;
  photoSlides.forEach((slide, index) => {
    const active = index === activePhoto;
    slide.classList.toggle('active', active);
    photoDots[index].setAttribute('aria-pressed', String(active));
    if (active) slide.removeAttribute('aria-hidden');
    else slide.setAttribute('aria-hidden', 'true');
  });
}

photoDots.forEach((dot, index) => {
  dot.addEventListener('click', () => showManualPhoto(index - activePhoto));
});
photoGallery.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  showManualPhoto(event.key === 'ArrowRight' ? 1 : -1);
});
photoSurface.addEventListener('touchstart', event => {
  swipeOrigin = event.touches.length === 1 ? event.touches[0] : null;
}, { passive:true });
photoSurface.addEventListener('touchend', event => {
  if (!swipeOrigin || !event.changedTouches.length) return;
  const end = event.changedTouches[0];
  const dx = end.clientX - swipeOrigin.clientX;
  const dy = end.clientY - swipeOrigin.clientY;
  swipeOrigin = null;
  if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.3) showManualPhoto(dx < 0 ? 1 : -1);
}, { passive:true });
photoSurface.addEventListener('touchcancel', () => { swipeOrigin = null; }, { passive:true });

const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
let autoPlaying = !motionPreference.matches;
let autoTimer;

function schedulePhotos() {
  clearInterval(autoTimer);
  if (autoPlaying && !document.hidden) {
    autoTimer = setInterval(() => changePhoto(1), 7000);
  }
}

function stopAutoPhotos() {
  autoPlaying = false;
  schedulePhotos();
}

function showManualPhoto(direction) {
  stopAutoPhotos();
  changePhoto(direction);
}

photoGallery.addEventListener('focusin', stopAutoPhotos);
photoSurface.addEventListener('pointerdown', stopAutoPhotos);
motionPreference.addEventListener('change', event => {
  if (event.matches) autoPlaying = false;
  schedulePhotos();
});
document.addEventListener('visibilitychange', schedulePhotos);
schedulePhotos();
