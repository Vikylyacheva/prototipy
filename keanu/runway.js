"use strict";

const lookSection = byId("runway");
const stage = byId("stage");
const scene = byId("stage-lane");
const track = byId("look-track");
const preview = byId("look-previews");
const slots = ["Верхняя одежда", "Верх", "Низ", "Обувь", "Аксессуары", "Головной убор"];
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
let blendedFigure;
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
const photo = variant => variant.photo || `assets/${variant.image}.jpg`;
const portrait = index => `assets/looks/${outfits[index].image}.webp?v=2`;
const total = items => money(items.reduce((sum, {variant}) => sum + variant.price, 0));
const figures = new Map();

function figureFor(index, offset) {
  if (!figures.has(index)) {
    const look = outfits[index];
    const figure = document.createElement("div");
    figure.className = "look-figure";
    figure.innerHTML = `<img src="${portrait(index)}" alt="${look.title}" draggable="false">` +
      piecesFor(look).map(({product,x,y,label}, i) => `<button class="look-dot" type="button" data-piece="${i}" style="left:${x}%;top:${y}%" aria-label="${label} — ${product.name}"><span aria-hidden="true"></span></button>`).join("");
    figures.set(index, figure);
  }
  const figure = figures.get(index);
  figure.dataset.offset = offset;
  figure.inert = offset !== 0;
  return figure;
}

function blendFigure(figure, opacity = 0) {
  if (blendedFigure !== figure) {
    blendedFigure?.classList.remove("is-incoming");
    blendedFigure?.style.removeProperty("opacity");
    blendedFigure = figure;
    figure?.classList.add("is-incoming");
  }
  if (figure) figure.style.opacity = opacity;
  scene.toggleAttribute("data-look-changing", Boolean(figure));
}

function renderRunway() {
  const index = chosenLooks[collection];
  const list = lookNumbers();
  const position = list.indexOf(index);
  const items = pieces();
  blendFigure(null);
  byId("look-items").innerHTML = items.map(({product,variant,label}, i) =>
    `<article class="look-card">
      <button class="look-item" data-piece="${i}" type="button" aria-label="${label} — ${product.name}">
        <img src="${photo(variant)}" alt="" loading="lazy">
        <span>${nbsp(label)}</span><strong>${money(variant.price)}</strong>
      </button>
      <button class="look-bag" type="button" data-add-piece="${i}" aria-label="В корзину — ${product.name}"><span class="bag-icon icon" aria-hidden="true"></span></button>
    </article>`).join("");
  track.replaceChildren(figureFor(index, 0), ...[-1, 1].map(step => figureFor(atOffset(list, position, step), step)));
  const other = list.slice(position + 1).concat(list.slice(0,position));
  preview.innerHTML = other.map(i =>
    `<button type="button" data-look="${i}" aria-label="Выбрать образ «${outfits[i].title}»"><img src="${portrait(i)}" alt="" draggable="false"></button>`).join("");
  preview.scrollLeft = 0;
  byId("look-index").textContent = `${position + 1} / ${list.length}`;
  byId("look-total").textContent = total(items);
  byId("look-total-label").textContent = collection === "men" ? "Подобранные вещи" : "Весь образ";
  byId("buy-look").textContent = collection === "men" ? "В\u00A0корзину подборку" : "В\u00A0корзину весь образ";
  for (const button of byId("look-genders").children) button.setAttribute("aria-pressed",String(button.dataset.collection === collection));
}

function moveLook(index, direction, focusPreview = false) {
  if (transition) return;
  const changing = index !== chosenLooks[collection];
  const request = { animation: null };
  const finish = () => {
    if (transition !== request) return;
    transition = null;
    chosenLooks[collection] = index;
    if (changing) renderRunway();
    else blendFigure(null);
    request.animation?.cancel();
    if (focusPreview) preview.firstElementChild?.focus({preventScroll:true});
  };
  let figure = blendedFigure;
  if (changing) {
    figure = figures.get(index);
    if (figure?.parentElement !== track || Number(figure.dataset.offset) !== direction) {
      figure = figureFor(index, direction);
      track.querySelector(`[data-offset="${direction}"]`).replaceWith(figure);
    }
  }
  const start = () => {
    if (transition !== request) return;
    if (!figure?.animate || reduceMotion.matches) {
      finish();
      return;
    }
    // Следующая модель проявляется поверх текущей, пока обе стоят на месте.
    const opacity = figure === blendedFigure ? Number(figure.style.opacity) : 0;
    blendFigure(figure, opacity);
    request.animation = figure.animate([{ opacity }, { opacity: changing ? 1 : 0 }], {
      duration: changing ? 440 : 220, easing:"cubic-bezier(.33,0,.2,1)", fill:"forwards",
    });
    request.animation.onfinish = finish;
  };
  transition = request;
  const image = changing ? figure.querySelector("img") : null;
  if (!image || (image.complete && image.naturalWidth)) start();
  else image.decode().then(start, () => {
    if (transition !== request) return;
    transition = null;
    blendFigure(null);
  });
}

function advanceLook(step) {
  const list = lookNumbers();
  const position = list.indexOf(chosenLooks[collection]);
  moveLook(atOffset(list, position, step), step);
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
    transition?.animation?.cancel();
    transition = null;
    gesture = null;
    collection = data.collection;
    renderRunway();
  } else if (transition || gesture?.dragging) return;
  else if (data.step) advanceLook(Number(data.step));
  else if (data.look !== undefined) {
    const list = lookNumbers();
    const index = Number(data.look);
    const distance = (list.indexOf(index) - list.indexOf(chosenLooks[collection]) + list.length) % list.length;
    moveLook(index, distance <= list.length / 2 ? 1 : -1, true);
  } else if (data.piece !== undefined) openLookPiece(Number(data.piece),false);
  else if (data.addPiece !== undefined) openLookPiece(Number(data.addPiece),true);
  else if (button.id === "buy-look") openLookBundle();
});

for (const surface of [stage, preview]) {
  surface.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0 || transition || (surface === preview && !mobileRunway.matches)) return;
    if (event.pointerType === "mouse" && event.target.closest("button")) return;
    gesture = { id:event.pointerId, x:event.clientX, y:event.clientY, dragging:false };
  });
  surface.addEventListener("pointermove", event => {
    if (gesture?.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    if (!gesture.dragging) {
      if (Math.max(Math.abs(dx),Math.abs(dy)) < 9) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        gesture = null;
        return;
      }
      gesture.dragging = true;
      surface.setPointerCapture(event.pointerId);
    }
    if (!reduceMotion.matches) {
      const figure = dx ? track.querySelector(`[data-offset="${dx < 0 ? 1 : -1}"]`) : null;
      const progress = Math.min(.8, Math.abs(dx) / (scene.clientWidth * .72));
      blendFigure(figure?.querySelector("img").naturalWidth ? figure : null, progress);
    }
  });
  surface.addEventListener("pointerup", event => {
    if (gesture?.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x;
    const dragging = gesture.dragging;
    gesture = null;
    if (!dragging) return;
    if (Math.abs(dx) >= Math.min(54, scene.clientWidth * .28)) advanceLook(dx < 0 ? 1 : -1);
    else moveLook(chosenLooks[collection], 0);
  });
  for (const name of ["pointercancel", "lostpointercapture"]) {
    surface.addEventListener(name, event => {
      // При передаче захвата от изображения родителю вложенный элемент теряет захват первым.
      if (name === "lostpointercapture" && event.target !== surface) return;
      if (gesture?.id !== event.pointerId) return;
      const dragging = gesture.dragging;
      gesture = null;
      if (dragging) moveLook(chosenLooks[collection], 0);
    });
  }
}
reduceMotion.addEventListener("change", () => {
  if (!reduceMotion.matches) return;
  if (transition?.animation) transition.animation.finish();
  else blendFigure(null);
});
renderRunway();
