"use strict";

const lookSection = byId("runway");
const scene = byId("stage-lane");
const slots = ["Верхняя одежда", "Верх", "Низ", "Обувь", "Аксессуары", "Головной убор"];
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
if ("IntersectionObserver" in window) {
  new IntersectionObserver(([entry]) => {
    scene.toggleAttribute("data-hotspots-visible", entry.intersectionRatio >= 0.35);
  }, { threshold: 0.35 }).observe(scene);
}
const chosenLooks = { women: 0, men: outfits.findIndex(look => look.audience === "men") };
let collection = "women";
const currentLook = () => outfits[chosenLooks[collection]];
const lookNumbers = () => outfits.map((_, index) => index).filter(index => outfits[index].audience === collection);
const pieces = () => currentLook().items.map(([id, variantIndex, x, y]) => {
  const product = models.get(id);
  return { product, variant: product.variants[variantIndex], x, y };
});
const photo = variant => variant.photo || `assets/${variant.image}.jpg`;
const portrait = index => `assets/looks/${outfits[index].image}.webp?v=2`;
const total = items => money(items.reduce((sum, {variant}) => sum + variant.price, 0));

function renderRunway(direction = 0) {
  const index = chosenLooks[collection];
  const list = lookNumbers();
  const position = list.indexOf(index);
  const items = pieces();
  const preview = byId("look-previews");
  const origins = new Map([...preview.children].map(el => [el.dataset.look, el.getBoundingClientRect().left]));
  byId("look-items").innerHTML = items.map(({product,variant}, i) =>
    `<article class="look-card">
      <button class="look-item" data-piece="${i}" type="button" aria-label="${slots[i]} — ${product.name}">
        <img src="${photo(variant)}" alt="" loading="lazy">
        <span>${nbsp(slots[i])}</span><strong>${money(variant.price)}</strong>
      </button>
      <button class="look-bag" type="button" data-add-piece="${i}" aria-label="В корзину — ${product.name}"><span class="bag-icon icon" aria-hidden="true"></span></button>
    </article>`).join("");
  const previous = scene.firstElementChild;
  const figure = document.createElement("div");
  figure.className = "look-figure";
  figure.innerHTML = `<img src="${portrait(index)}" alt="${currentLook().title}" draggable="false">` +
    items.map(({product,x,y}, i) => `<button class="look-dot" type="button" data-piece="${i}" style="left:${x}%;top:${y}%" aria-label="${slots[i]} — ${product.name}"><span aria-hidden="true"></span></button>`).join("");
  scene.replaceChildren(figure);
  const other = list.slice(position + 1).concat(list.slice(0,position));
  preview.innerHTML = other.map(i =>
    `<button type="button" data-look="${i}" aria-label="Выбрать образ «${outfits[i].title}»"><img src="${portrait(i)}" alt="" draggable="false"></button>`).join("");
  if (direction && previous && !reduceMotion.matches) {
    previous.inert = true;
    scene.append(previous);
    const timing = {duration:380,easing:"cubic-bezier(.22,.72,.25,1)"};
    previous.animate([{opacity:1,transform:"none"},{opacity:0,transform:`translateX(${-direction * 35}%) scale(.86)`}], {...timing,fill:"forwards"}).finished.then(() => previous.remove());
    figure.animate([{opacity:0,transform:`translateX(${direction * 40}%) scale(.86)`},{opacity:1,transform:"none"}],timing);
    for (const thumb of preview.children) {
      const origin = origins.get(thumb.dataset.look);
      const dx = origin === undefined ? direction * thumb.offsetWidth : origin - thumb.getBoundingClientRect().left;
      thumb.animate([{transform:`translateX(${dx}px)`,opacity:.4},{transform:"none",opacity:1}],timing);
    }
  }
  byId("look-index").textContent = `${position + 1} / ${list.length}`;
  byId("look-total").textContent = total(items);
  for (const button of byId("look-genders").children) button.setAttribute("aria-pressed",String(button.dataset.collection === collection));
}

function advanceLook(step) {
  const list = lookNumbers();
  const position = list.indexOf(chosenLooks[collection]);
  chosenLooks[collection] = list[(position + step + list.length) % list.length];
  renderRunway(step);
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
  dialogs.product.innerHTML = dialogTitle("product","Весь образ") +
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
    collection = data.collection;
    renderRunway();
  } else if (data.step) advanceLook(Number(data.step));
  else if (data.look !== undefined) {
    chosenLooks[collection] = Number(data.look);
    renderRunway(1);
    byId("look-previews").firstElementChild.focus({preventScroll:true});
  } else if (data.piece !== undefined) openLookPiece(Number(data.piece),false);
  else if (data.addPiece !== undefined) openLookPiece(Number(data.addPiece),true);
  else if (button.id === "buy-look") openLookBundle();
});

let swipeStart;
const stage = byId("stage");
stage.addEventListener("pointerdown", event => {
  if (!event.target.closest("button")) swipeStart = [event.clientX,event.clientY];
});
stage.addEventListener("pointerup", event => {
  if (!swipeStart) return;
  const dx = event.clientX - swipeStart[0], dy = event.clientY - swipeStart[1];
  swipeStart = null;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) advanceLook(dx < 0 ? 1 : -1);
});
stage.addEventListener("pointercancel", () => { swipeStart = null; });
renderRunway();
