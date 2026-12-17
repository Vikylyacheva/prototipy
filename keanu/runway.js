"use strict";

const lookSection = byId("runway");
const stage = byId("stage");
const scene = byId("stage-lane");
const track = byId("look-track");
const slots = ["Верхняя одежда", "Верх", "Низ", "Обувь", "Аксессуары", "Головной убор"];
// Ракурсы того же артикула без надписей для витрины и списка вещей образа.
const lookProductPhotos = new Map([
  [175958816, "assets/look-product-photos/175958816-8.webp"],
  [257974062, "assets/look-product-photos/257974062-9.webp"],
  [341396976, "assets/look-product-photos/341396976-10.webp"],
  [395689, "assets/look-product-photos/395689-8.webp"],
  [395726, "assets/look-product-photos/395726-9.webp"],
  [424624, "assets/look-product-photos/424624-12.webp"],
  [424680, "assets/look-product-photos/424680-11.webp"],
  [424685, "assets/look-product-photos/424685-11.webp"],
  [431312, "assets/look-product-photos/431312-10.webp"],
  [446847, "assets/rf-views/446847-2.webp"],
  [446855, "assets/rf-views/446855-2.webp"],
  [484508, "assets/rf-views/484508-2.webp"],
  [484536, "assets/rf-views/484536-2.webp"],
  [491755, "assets/look-product-photos/491755-clean.webp"],
  [491855, "assets/look-product-photos/491855-clean.webp"],
  [500184697, "assets/look-product-photos/500184697-7.webp"],
  [517101, "assets/rf-views/517101-2.webp"],
  [518132517, "assets/look-product-photos/518132517-10.webp"],
  [892353695, "assets/look-product-photos/892353695-7.webp"],
  [986741071, "assets/look-product-photos/986741071-10.webp"],
  [1288851945, "assets/product-views/1288851945-3.webp"],
  [1288851948, "assets/product-views/1288851948-3.webp"],
]);
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const mobileRunway = matchMedia("(max-width: 760px)");
if ("IntersectionObserver" in window) {
  new IntersectionObserver(([entry]) => {
    scene.toggleAttribute("data-hotspots-visible", entry.intersectionRatio >= 0.35);
  }, { threshold: 0.35 }).observe(scene);
}
const chosenLooks = { women: 0, men: outfits.findIndex(look => look.audience === "men") };
let collection = "women";
let transition;
let gesture;
let queuedMove;
let ignoreClickUntil = 0;
const runwayEase = getComputedStyle(lookSection).getPropertyValue("--ease").trim();
const lookNumbers = () => outfits.map((_, index) => index).filter(index => outfits[index].audience === collection);
const atOffset = (list, position, step) => list[(position + step + list.length) % list.length];
const piecesFor = look => look.items.flatMap((entry, slot) => {
  if (!entry) return [];
  const [id, variantIndex, x, y] = entry;
  const product = models.get(id);
  const variant = product?.variants[variantIndex];
  if (!variant || (product.audience !== look.audience && product.audience !== "all")) return [];
  return [{ product, variant, x, y, label: slots[slot] }];
});
const pieces = () => piecesFor(outfits[chosenLooks[collection]]);
const photo = variant => lookProductPhotos.get(variant.sku) || variant.photo || `assets/${variant.image}.jpg`;
const portrait = index => `assets/looks/${outfits[index].image}.webp?v=2`;
const total = items => money(items.reduce((sum, {variant}) => sum + variant.price, 0));
const figures = new Map();

function figureFor(index) {
  if (!figures.has(index)) {
    const look = outfits[index];
    const figure = document.createElement("div");
    figure.className = "look-figure";
    figure.innerHTML = `<img src="${portrait(index)}" alt="${look.title}" draggable="false">
      <img class="look-mirror" src="${portrait(index)}" alt="" aria-hidden="true" draggable="false">
      <img class="look-reflection" src="${portrait(index)}" alt="" aria-hidden="true" draggable="false">
      <button class="look-preview-hit" type="button" data-look="${index}" aria-label="Выбрать образ «${look.title}»" hidden></button>
      <div class="look-hotspots">${piecesFor(look).map(({product,x,y,label}, i) =>
        `<button class="look-dot" type="button" data-piece="${i}" style="left:${x}%;top:${y}%" aria-label="${label} — ${product.name}"><span aria-hidden="true"></span></button>`).join("")}</div>`;
    figures.set(index, figure);
  }
  return figures.get(index);
}

function modelSlots() {
  const width = scene.clientWidth;
  const figureHeight = track.querySelector(".look-figure")?.offsetHeight || scene.clientHeight;
  const halfModel = figureHeight * 440 / 960 / 2;
  const compact = mobileRunway.matches;
  const previewScale = compact ? .53 : .57;
  return offset => {
    if (offset < 0) return { x: -halfModel + offset * width * .07, scale: 1 };
    if (offset === 0) return { x: Math.max(halfModel, width * (compact ? .44 : .37)), scale: 1 };
    if (offset === 1) return { x: width * (compact ? .94 : .78), scale: previewScale };
    return { x: width + halfModel + (offset - 2) * width * .12, scale: previewScale };
  };
}

function lookFrames(shift = 0) {
  const list = lookNumbers();
  const position = list.indexOf(chosenLooks[collection]);
  return list.map((index, i) => {
    const distance = (i - position + list.length) % list.length;
    const offset = distance === list.length - 1 && shift < 2 ? -1 : distance;
    return { figure: figureFor(index), offset };
  });
}

function modelTransform(slot, offset, progress = 0) {
  const from = slot(offset);
  const to = slot(offset - Math.sign(progress));
  const amount = Math.abs(progress);
  const x = from.x + (to.x - from.x) * amount;
  const scale = from.scale + (to.scale - from.scale) * amount;
  return `translateX(calc(${x}px - 50%)) scale(${scale})`;
}

function placeModels() {
  const slot = modelSlots();
  for (const { figure, offset } of lookFrames()) {
    figure.style.transform = modelTransform(slot, offset);
    figure.dataset.offset = offset;
    figure.querySelector("img").setAttribute("aria-hidden", String(offset !== 0));
    figure.querySelector(".look-hotspots").hidden = offset !== 0;
    figure.querySelector(".look-preview-hit").hidden = offset !== 1;
  }
  scene.removeAttribute("data-look-changing");
}

function renderRunway(animateItems = false) {
  const index = chosenLooks[collection];
  const items = pieces();
  byId("look-items").innerHTML = items.map(({product,variant,label}, i) =>
    `<article class="look-card">
      <button class="look-item" data-piece="${i}" type="button" aria-label="${label} — ${product.name}">
        <img src="${photo(variant)}" alt="" loading="lazy">
        <span>${nbsp(label)}</span><strong>${money(variant.price)}</strong>
      </button>
      <button class="look-bag" type="button" data-add-piece="${i}" aria-label="В корзину — ${product.name}"><span class="bag-icon icon" aria-hidden="true"></span></button>
    </article>`).join("");
  placeModels();
  byId("look-index").textContent = outfits[index].title;
  if (animateItems && !reduceMotion.matches) {
    byId("look-items").animate([{ opacity:.4, transform:"translateY(5px)" }, { opacity:1, transform:"none" }], { duration:210, easing:runwayEase });
  }
  byId("look-total").textContent = total(items);
  byId("look-total-label").textContent = collection === "men" ? "Подобранные вещи" : "Весь образ";
  byId("buy-look").textContent = collection === "men" ? "В\u00A0корзину подборку" : "В\u00A0корзину весь образ";
  for (const button of byId("look-genders").children) button.setAttribute("aria-pressed",String(button.dataset.collection === collection));
}

function mountCollection() {
  track.replaceChildren(...lookNumbers().map(figureFor));
  renderRunway();
}

function moveLook(step, { progress = 0, keyboard = false, focusControls = false } = {}) {
  if (transition) {
    if (step) queuedMove = { step, keyboard, focusControls };
    return;
  }
  const list = lookNumbers();
  const position = list.indexOf(chosenLooks[collection]);
  const index = atOffset(list, position, step);
  const request = { animations: [], finish: null };
  const finish = () => {
    if (transition !== request) return;
    transition = null;
    chosenLooks[collection] = index;
    if (step) renderRunway(!keyboard);
    else placeModels();
    request.animations.forEach(animation => animation.cancel());
    if (focusControls) stage.focus({ preventScroll:true });
    const queued = queuedMove;
    queuedMove = null;
    if (queued) moveLook(queued.step, queued);
  };
  const start = () => {
    if (transition !== request) return;
    if (!track.animate || reduceMotion.matches || keyboard || (!step && !progress)) {
      finish();
      return;
    }
    const slot = modelSlots();
    scene.setAttribute("data-look-changing", "");
    // У каждой модели одна позиция до и после шага. Скрытый край переносим за
    // пределами зоны просмотра, поэтому начало и конец ряда визуально совпадают.
    request.animations = lookFrames(step).map(({ figure, offset }) =>
      figure.animate([
        { transform: modelTransform(slot, offset, progress) },
        { transform: modelTransform(slot, offset - step) },
      ], { duration: step ? (progress ? 260 : 400) : 200, easing: runwayEase, fill:"both" }));
    request.animations[0].onfinish = finish;
  };
  request.finish = finish;
  transition = request;
  const image = step ? figureFor(index).querySelector("img") : null;
  if (!image || image.complete && image.naturalWidth) start();
  else image.decode().then(start, () => {
    if (transition !== request) return;
    transition = null;
    queuedMove = null;
    placeModels();
  });
}

function openLookPiece(index, buy) {
  const {product,variant} = pieces()[index];
  if (buy && !product.sizes.length) {
    addBasketLine(product,variant,"");
    persistBasket({ added: true });
    renderCart();
    show("cart");
    return;
  }
  selected = {product,variant,size:null};
  renderProduct(product);
  selectColor(variant.sku);
  show("product");
  if (buy) dialogs.product.querySelector('[data-action="size"]')?.focus();
}

function openLookBundle() {
  const items = pieces();
  dialogs.product.innerHTML = dialogTitle("product", collection === "men" ? "Подобранные вещи" : "Весь образ") +
    `<form class="look-bundle">${items.map(({product,variant}, i) =>
      `<div class="look-line"><img src="${photo(variant)}" alt=""><div><strong>${nbsp(product.name)}</strong>
        <p>${money(variant.price)}</p>${product.sizes.length ? `<label>Размер <select name="size-${i}" required><option value="">Выберите</option>${product.sizes.map(([size])=>`<option>${size}</option>`).join("")}</select></label>` : ""}</div></div>`).join("")}
      <button type="submit" class="button primary">В&nbsp;корзину · ${total(items)}</button></form>`;
  dialogs.product.querySelector("form").addEventListener("submit", event => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    items.forEach(({product,variant}, i) => addBasketLine(product,variant,values.get("size-"+i) || ""));
    persistBasket({ added: true });
    renderCart();
    show("cart");
  });
  show("product");
}

byId("look-genders").innerHTML = [["women","Женщины"],["men","Мужчины"]].map(([key,title]) =>
  `<button type="button" data-collection="${key}">${title}</button>`).join("");
lookSection.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  const data = button.dataset;
  if (data.collection && collection !== data.collection) {
    transition?.animations.forEach(animation => animation.cancel());
    transition = null;
    queuedMove = null;
    gesture = null;
    collection = data.collection;
    mountCollection();
  } else if (gesture?.dragging || (stage.contains(button) && event.detail && performance.now() < ignoreClickUntil)) return;
  else if (transition) return;
  else if (data.look !== undefined) {
    const list = lookNumbers();
    const index = Number(data.look);
    const distance = (list.indexOf(index) - list.indexOf(chosenLooks[collection]) + list.length) % list.length;
    moveLook(distance, { keyboard:event.detail === 0, focusControls:event.detail === 0 });
  } else if (data.piece !== undefined) openLookPiece(Number(data.piece),false);
  else if (data.addPiece !== undefined) openLookPiece(Number(data.addPiece),true);
  else if (button.id === "buy-look") openLookBundle();
});

stage.addEventListener("pointerdown", event => {
  if (!event.isPrimary || event.button !== 0 || transition) return;
  gesture = { id:event.pointerId, x:event.clientX, y:event.clientY, dragging:false, progress:0 };
});

stage.addEventListener("pointermove", event => {
  if (gesture?.id !== event.pointerId) return;
  const dx = event.clientX - gesture.x;
  const dy = event.clientY - gesture.y;
  if (!gesture.dragging) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 9) return;
    if (Math.abs(dy) > Math.abs(dx)) {
      gesture = null;
      return;
    }
    gesture.dragging = true;
    stage.setPointerCapture(event.pointerId);
  }
  if (reduceMotion.matches) return;
  const direction = dx <= 0 ? 1 : -1;
  const slot = modelSlots();
  const travel = Math.abs(slot(0).x - slot(-direction).x);
  gesture.progress = direction * Math.min(.94, Math.abs(dx) / travel);
  scene.setAttribute("data-look-changing", "");
  for (const { figure, offset } of lookFrames()) {
    figure.style.transform = modelTransform(slot, offset, gesture.progress);
  }
});

stage.addEventListener("pointerup", event => {
  if (gesture?.id !== event.pointerId) return;
  const { x, dragging, progress } = gesture;
  gesture = null;
  if (!dragging) return;
  ignoreClickUntil = performance.now() + 400;
  const dx = event.clientX - x;
  const step = Math.abs(dx) >= Math.min(54, scene.clientWidth * .26) ? (dx < 0 ? 1 : -1) : 0;
  moveLook(step, { progress });
});

for (const name of ["pointercancel", "lostpointercapture"]) {
  stage.addEventListener(name, event => {
    // Потеря захвата дочерней кнопкой при передаче жеста сцене не прерывает свайп.
    if (name === "lostpointercapture" && event.target !== stage) return;
    if (gesture?.id !== event.pointerId) return;
    const { dragging, progress } = gesture;
    gesture = null;
    if (dragging) {
      ignoreClickUntil = performance.now() + 400;
      moveLook(0, { progress });
    }
  });
}

let wheelDistance = 0;
let wheelMoved = false;
let wheelTimer;
stage.addEventListener("wheel", event => {
  if (event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
  event.preventDefault();
  clearTimeout(wheelTimer);
  wheelTimer = setTimeout(() => {
    wheelDistance = 0;
    wheelMoved = false;
  }, 150);
  if (wheelMoved || gesture?.dragging) return;
  wheelDistance += event.deltaX;
  if (Math.abs(wheelDistance) >= (event.deltaMode ? 3 : 32)) {
    wheelMoved = true;
    moveLook(wheelDistance > 0 ? 1 : -1);
  }
}, { passive:false });

stage.closest(".look-gallery").addEventListener("keydown", event => {
  if (event.altKey || event.ctrlKey || event.metaKey || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
  event.preventDefault();
  moveLook(event.key === "ArrowRight" ? 1 : -1, {
    keyboard:true, focusControls:stage.contains(event.target),
  });
});

function resetLayout() {
  gesture = null;
  if (transition) transition.finish();
  else placeModels();
}

reduceMotion.addEventListener("change", () => {
  if (reduceMotion.matches) resetLayout();
});
mobileRunway.addEventListener("change", resetLayout);
new ResizeObserver(resetLayout).observe(scene);
mountCollection();
