"use strict";

const scene = byId("stage-lane");
const itemPanel = byId("look-items");
let currentLook = 0;
let collection = "all";
let detailIndex = null;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const lookNumbers = () => outfits.map((look, i) => i).filter(i => collection === "all" || outfits[i].audience === collection);
const pieces = () => outfits[currentLook].items.map(([id, colorIndex, x, y]) => {
  const product = models.get(id);
  return { product, variant: product.variants[colorIndex], x, y };
});
const sizeField = (product, i) => `<label class="form-field">Размер<select required name="size-${i}"><option value="">Выберите размер</option>${product.sizes.map(([size]) => `<option>${size}</option>`).join("")}</select></label>`;
const priceOfLook = () => money(pieces().reduce((sum, item) => sum + item.variant.price, 0));
const portrait = (i, alt = "") => `<img src="assets/${outfits[i].image}.jpg" alt="${alt}" draggable="false">`;

function drawItems() {
  const items = pieces();
  if (detailIndex === null) {
    itemPanel.innerHTML = `<h3>В&nbsp;этом образе</h3><div class="piece-grid">${items.map(({product, variant}, i) =>
      `<div class="piece"><button type="button" class="piece-open" data-piece="${i}"><img src="assets/${variant.image}.jpg" alt=""><span>${nbsp(product.name)}</span><strong>${money(variant.price)}</strong></button>${favoriteControl(product.id)}</div>`
    ).join("")}</div>`;
    return;
  }
  const {product, variant} = items[detailIndex];
  itemPanel.innerHTML = `<button class="back-link" type="button" data-items>← Все вещи</button>
    <div class="piece-detail"><img src="assets/${variant.image}.jpg" alt=""><div>${favoriteControl(product.id)}<h3>${nbsp(product.name)}</h3><strong>${money(variant.price)}</strong>
    <p>${nbsp(product.description)}</p><p>${nbsp(variant.color)}</p>
    <form data-single>${sizeField(product, detailIndex)}<button class="button primary">В&nbsp;корзину</button></form></div></div>`;
}

function renderRunway(direction = 0) {
  const list = lookNumbers();
  const index = list.indexOf(currentLook);
  const previousPositions = new Map(Array.from(byId("look-previews").children,
    button => [Number(button.dataset.look), button.getBoundingClientRect()]));
  const old = scene.firstElementChild;
  const figure = document.createElement("div");
  figure.className = "figure";
  figure.innerHTML = portrait(currentLook, outfits[currentLook].title) + pieces().map(({product, x, y}, i) =>
    `<button type="button" class="pin" data-piece="${i}" style="left:${x}%;top:${y}%" aria-label="${product.name}"><span></span></button>`).join("");
  scene.replaceChildren(figure);
  if (old && direction && !reduceMotion.matches) {
    old.inert = true;
    old.className = "figure outgoing";
    scene.append(old);
    old.animate([{transform:"translateX(0) scale(1)"},{transform:`translateX(${-direction * 100}%) scale(.48)`,opacity:0}], {duration:480,fill:"forwards"}).finished.then(() => old.remove());
    figure.animate([{transform:`translateX(${direction * 90}%) scale(.52)`,opacity:.45},{transform:"translateX(0) scale(1)",opacity:1}], {duration:480,easing:"cubic-bezier(.22,.7,.25,1)"});
  }
  drawItems();
  byId("look-title").textContent = outfits[currentLook].title;
  byId("look-total").textContent = priceOfLook();
  byId("look-styling").hidden = outfits[currentLook].audience !== "men";
  byId("look-index").textContent = String(index+1).padStart(2,"0") + " / " + String(list.length).padStart(2,"0");
  byId("look-previews").innerHTML = list.slice(index+1).concat(list.slice(0,index)).map(i =>
    `<button type="button" data-look="${i}" aria-label="Образ «${outfits[i].title}»">${portrait(i)}</button>`).join("");
  if (direction && !reduceMotion.matches) {
    for (const thumb of byId("look-previews").children) {
      const before = previousPositions.get(Number(thumb.dataset.look));
      const after = thumb.getBoundingClientRect();
      const start = before ? `translate(${before.x-after.x}px,${before.y-after.y}px)` : "scale(.65)";
      thumb.animate([{transform:start, opacity:.55},{transform:"none", opacity:1}], {duration:420,easing:"ease-out"});
    }
  }
  for (const button of byId("look-genders").children) button.setAttribute("aria-pressed", String(button.dataset.collection === collection));
}
function changeLook(i, direction = 1) {
  currentLook = i;
  detailIndex = null;
  renderRunway(direction);
}
function advanceLook(step) {
  const list = lookNumbers();
  changeLook(list[(list.indexOf(currentLook) + step + list.length) % list.length], step);
}

byId("look-genders").innerHTML = [["all","Все"],["women","Женские"],["men","Мужские"]].map(([key,title]) =>
  `<button type="button" data-collection="${key}">${title}</button>`).join("");
byId("runway").addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  const data = button.dataset;
  if (data.collection) {
    collection = data.collection;
    const list = lookNumbers();
    changeLook(list.includes(currentLook) ? currentLook : list[0], 0);
  } else if (data.step) advanceLook(Number(data.step));
  else if (data.look !== undefined) changeLook(Number(data.look));
  else if (data.piece !== undefined) {
    detailIndex = Number(data.piece);
    const item = pieces()[detailIndex];
    const figure = scene.firstElementChild;
    figure.style.transformOrigin = item.x + "% " + item.y + "%";
    figure.classList.add("zoom");
    drawItems();
    itemPanel.querySelector("[data-items]").focus({preventScroll:true});
    if (matchMedia("(max-width:760px)").matches) itemPanel.scrollIntoView({block:"nearest"});
  } else if (data.items !== undefined) {
    const index = detailIndex;
    detailIndex = null;
    scene.firstElementChild.classList.remove("zoom");
    drawItems();
    itemPanel.querySelector(`[data-piece="${index ?? 0}"]`)?.focus({preventScroll:true});
  } else if (button.id === "buy-look") {
    scene.firstElementChild.classList.remove("zoom");
    detailIndex = null;
    itemPanel.innerHTML = `<button class="back-link" type="button" data-items>← Все вещи</button><form data-bundle><h3>Собрать образ</h3>
      ${pieces().map(({product,variant},i) => `<div class="bundle-line"><strong>${nbsp(product.name)}</strong><small>${nbsp(variant.color)} · ${money(variant.price)}</small>${sizeField(product,i)}</div>`).join("")}
      <button class="button primary">В&nbsp;корзину · ${priceOfLook()}</button></form>`;
    itemPanel.querySelector("select").focus();
  }
});
itemPanel.addEventListener("submit", event => {
  event.preventDefault();
  const form = event.target;
  const values = new FormData(form);
  pieces().forEach(({product,variant}, i) => {
    if (form.hasAttribute("data-bundle") || i === detailIndex) addBasketLine(product, variant, values.get("size-"+i));
  });
  persistBasket();
  renderCart();
  show("cart");
});

let swipeStart;
byId("stage").addEventListener("pointerdown",event => { swipeStart = [event.clientX,event.clientY]; });
byId("stage").addEventListener("pointerup",event => {
  if (!swipeStart || event.target.closest("button")) return;
  const dx = event.clientX-swipeStart[0];
  if (Math.abs(dx)>50 && Math.abs(dx)>Math.abs(event.clientY-swipeStart[1])) advanceLook(dx<0?1:-1);
  swipeStart = null;
});
byId("stage").addEventListener("pointercancel", () => { swipeStart = null; });
renderRunway();

const campaign = document.querySelector(".campaign");
const picker = document.createElement("nav");
picker.className = "campaign-picker";
picker.setAttribute("aria-label","Открыть образ");
picker.innerHTML = outfits.map((look,i) => `<a href="#runway" data-preview="${i}" aria-label="Открыть образ «${look.title}»">${portrait(i)}</a>`).join("");
const explore = document.createElement("a");
explore.className = "explore-look";
explore.href = "#runway";
explore.dataset.preview = "0";
explore.textContent = "Смотреть образ ↗";
picker.append(explore);
campaign.append(picker);
const preview = document.createElement("div");
preview.className = "campaign-preview";
preview.setAttribute("aria-hidden","true");
campaign.append(preview);
function previewLook(event) {
  const link = event.target.closest("[data-preview]");
  if (!link) return;
  const i = Number(link.dataset.preview);
  explore.dataset.preview = String(i);
  preview.style.setProperty("--portrait", `url("assets/${outfits[i].image}.jpg")`);
  preview.innerHTML = portrait(i);
  preview.classList.add("visible");
}
picker.addEventListener("pointerover", previewLook);
picker.addEventListener("focusin", previewLook);
picker.addEventListener("pointerleave", () => preview.classList.remove("visible"));
picker.addEventListener("focusout", () => preview.classList.remove("visible"));
picker.addEventListener("click", event => {
  const link = event.target.closest("[data-preview]");
  if (!link) return;
  collection = "all";
  changeLook(Number(link.dataset.preview),0);
  preview.classList.remove("visible");
});
