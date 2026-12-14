"use strict";

const byId = id => document.getElementById(id);
const quietMotion = matchMedia("(prefers-reduced-motion: reduce)");
const money = amount => new Intl.NumberFormat("ru-RU").format(amount) + "\u00A0₽";
const diagonalArrow = (className = "") => `<svg class="ui-arrow ${className}" aria-hidden="true" focusable="false"><use href="assets/arrows.svg#up-right"></use></svg>`;
const nbsp = text => text.replace(/(^|[\s(])(в|во|к|ко|на|по|о|об|с|со|у|из|за|до|от|под|при|для|без|над) /giu, "$1$2\u00A0");
const word = (n, variants) => new Intl.PluralRules("ru").select(n) === "one" ? variants[0] :
  new Intl.PluralRules("ru").select(n) === "few" ? variants[1] : variants[2];
const audienceName = { women: "Женщинам", men: "Мужчинам", all: "Keanu" };
const models = new Map(products.map(product => [product.id, product]));
const catalogSkus = new Set(products.flatMap(product => product.variants.map(variant => String(variant.sku))));
const dialogs = { product: byId("product-dialog"), cart: byId("cart-dialog"), checkout: byId("checkout-dialog") };
const filter = { audience: "all", department: "", query: "", category: "", size: "", sort: "", capsuleCategories: [], capsuleSkus: [], sale: false, saleSku: 0 };
let favoritesOnly = false;
let favorites;
try { favorites = new Set(JSON.parse(localStorage.getItem("keanu-favorites") || "[]")); }
catch { favorites = new Set(); }
const storageKey = "keanu-prototype-basket-v1";

let selected = null;
let basket;
let toastTimer;
let basketCueTimer;
let shouldReturnFocus = true;
let focusOrigin = null;

function loadBasket() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
    return saved.filter(line => {
      const model = models.get(line.id);
      return model && (model.sizes.length ? model.sizes.some(size => size[0] === line.size) : line.size === "") &&
        model.variants.some(variant => variant.sku === line.sku && hasPrice(variant)) &&
        Number.isInteger(line.quantity) && line.quantity > 0 && line.quantity <= 99;
    });
  } catch {
    return [];
  }
}

function persistBasket({ added = false } = {}) {
  try { localStorage.setItem(storageKey, JSON.stringify(basket)); } catch {}
  const count = basket.reduce((sum, line) => sum + line.quantity, 0);
  const badge = byId("bag-count");
  if (added && Number(badge.textContent) !== count) {
    badge.classList.add("bag-added");
    clearTimeout(basketCueTimer);
    basketCueTimer = setTimeout(() => badge.classList.remove("bag-added"), 180);
  }
  badge.textContent = count;
  document.querySelector(".bag-button").setAttribute("aria-label", "Корзина, " + count + " " + word(count, ["товар", "товара", "товаров"]));
}

const catalogLeaf = new Map(catalogDepartments.flatMap(department => department.categories.map(name => [name, department])));
const variantUrl = variant => variant.url || source(variant.sku);
const sellerName = variant => variant.seller || "Wildberries";
const hasPrice = variant => Number.isFinite(variant.price);
const productPrice = variant => hasPrice(variant) ? money(variant.price) : "Цена на странице товара";
const reviewsByProduct = new Map(reviewGroups.map(group => [group.productId, group]));
const saleItems = new Map();
for (const product of products) {
  for (const variant of product.variants) {
    const oldPrice = salePreviousPrices.get(variant.sku);
    if (!oldPrice || !hasPrice(variant)) continue;
    const discount = (oldPrice - variant.price) * 100 / oldPrice;
    if (discount >= 50 && discount <= 70) {
      saleItems.set(variant.sku, { product, variant, oldPrice, discount: Math.floor(discount) });
    }
  }
}

const saleBadge = offer => `<span class="sale-off">−${offer.discount}%</span>`;
function salePrice(offer) {
  return `<span class="sale-prices"><strong>${productPrice(offer.variant)}</strong><del aria-label="Прежняя цена ${money(offer.oldPrice)}">${money(offer.oldPrice)}</del></span>`;
}

// Открываем фото при первом появлении артикула, сохраняя доступность самой карточки.
const seenProductPhotos = new Set();
const productPhotoObserver = "IntersectionObserver" in window ? new IntersectionObserver((entries, observer) => {
  let stagger = 0;
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting || !target.isConnected) continue;
    observer.unobserve(target);
    const sku = target.dataset.revealSku;
    if (seenProductPhotos.has(sku)) continue;
    seenProductPhotos.add(sku);
    target.style.animationDelay = `${Math.min(stagger++, 2) * 32}ms`;
    target.classList.add("product-photo-enter");
  }
}, { threshold: 0.12 }) : null;

function observeProductPhotos(grid) {
  if (!productPhotoObserver) return;
  productPhotoObserver.disconnect();
  for (const item of grid.querySelectorAll("[data-reveal-sku]")) {
    if (!seenProductPhotos.has(item.dataset.revealSku)) productPhotoObserver.observe(item);
  }
}

function renderHomeSale() {
  const grid = byId("sale-products");
  const featured = [...salePreviousPrices.keys()].map(sku => saleItems.get(sku)).filter(Boolean).slice(0, 4);
  if (!featured.length) return;
  grid.innerHTML = featured.map(offer => {
    const { product, variant } = offer;
    return `<a class="sale-item" href="catalog.html?sale=1&amp;sku=${variant.sku}#product">
      <span class="sale-photo" data-reveal-sku="${variant.sku}"><img loading="lazy" decoding="async" src="${variant.photo || `assets/${variant.image}.jpg`}" alt="">
        ${saleBadge(offer)}${diagonalArrow("sale-arrow")}
      </span>
      <span class="sale-title">${nbsp(product.name)}</span>${salePrice(offer)}
    </a>`;
  }).join("");
  byId("sale").hidden = false;
  observeProductPhotos(grid);
}

function matchesAudience(product) {
  return filter.audience === "all" || product.audience === "all" || product.audience === filter.audience;
}

function matchesDepartment(product) {
  return (!filter.department || catalogLeaf.get(product.category).id === filter.department) &&
    (!filter.capsuleCategories.length || filter.capsuleCategories.includes(product.category)) &&
    (!filter.capsuleSkus.length || product.variants.some(variant => filter.capsuleSkus.includes(String(variant.sku)))) &&
    (!filter.sale || product.variants.some(variant => saleItems.has(variant.sku)));
}

const capsuleActive = () => filter.capsuleCategories.length > 0 || filter.capsuleSkus.length > 0;
function listedVariant(product) {
  if (filter.sale) {
    return product.variants.find(variant => variant.sku === filter.saleSku) ||
      product.variants.find(variant => saleItems.has(variant.sku));
  }
  return product.variants.find(variant => filter.capsuleSkus.includes(String(variant.sku))) || product.variants[0];
}

function visibleProducts() {
  const query = filter.query.toLocaleLowerCase("ru").trim().replaceAll("ё", "е");
  const matches = products.filter(product =>
    (!favoritesOnly || favorites.has(product.id)) && matchesAudience(product) && matchesDepartment(product) &&
    (!filter.category || product.category === filter.category) &&
    (!filter.size || product.sizes.some(size => size[0] === filter.size)) &&
    query.split(/\s+/).every(term => [product.name, product.category, ...product.variants.filter(item => !filter.sale || saleItems.has(item.sku)).flatMap(item => [item.sku, item.color])]
      .join(" ").toLocaleLowerCase("ru").replaceAll("ё", "е").includes(term))
  );
  if (filter.sort) matches.sort((a, b) => {
    const first = listedVariant(a).price;
    const second = listedVariant(b).price;
    if (first === null || second === null) return Number(first === null) - Number(second === null);
    return (first - second) * (filter.sort === "low" ? 1 : -1);
  });
  return matches;
}

function setupDepartment() {
  const params = new URLSearchParams(location.search);
  const department = catalogDepartments.find(group => group.id === params.get("section"));
  const audience = params.get("audience");
  if (audience === "women" || audience === "men") {
    filter.audience = audience;
  }
  const nav = byId("departments");
  if (params.get("sale") === "1") {
    filter.sale = true;
    const sku = Number(params.get("sku"));
    if (saleItems.has(sku)) filter.saleSku = sku;
    byId("catalog-heading").textContent = "SALE";
    document.title = "Распродажа KEANU";
    byId("sale-scope").hidden = false;
    nav.hidden = true;
    return;
  }
  if (!department) {
    filter.capsuleCategories = [...new Set(params.getAll("capsule").filter(name => catalogLeaf.has(name)))];
    filter.capsuleSkus = [...new Set(params.getAll("sku").filter(sku => catalogSkus.has(sku)))];
    byId("capsule-scope").hidden = !capsuleActive();
    nav.innerHTML = catalogDepartments.map(group =>
      `<a class="department-button" href="catalog.html?section=${group.id}&amp;audience=${filter.audience}">${nbsp(group.name)}</a>`
    ).join("");
    return;
  }
  filter.department = department.id;
  byId("catalog-heading").textContent = nbsp(department.name);
  document.title = department.name + " — Keanu";
  nav.setAttribute("aria-label", "Подкатегории");
  nav.innerHTML = ["", ...department.categories].map(name =>
    `<button type="button" class="department-button" data-action="subcategory" data-category="${name}">${nbsp(name || "Все")}</button>`
  ).join("");
  byId("category").closest("label").hidden = true;
}

function updateFilterOptions() {
  const category = byId("category");
  category.replaceChildren(new Option("Все категории", ""));
  const groups = filter.department
    ? catalogDepartments.filter(department => department.id === filter.department)
    : catalogDepartments;
  const scopedCategories = filter.sale || capsuleActive() ? new Set(products.filter(matchesDepartment).map(product => product.category)) : null;
  for (const department of groups) {
    const group = document.createElement("optgroup");
    group.label = department.name;
    const categories = scopedCategories
      ? department.categories.filter(name => scopedCategories.has(name))
      : department.categories;
    categories.forEach(name => group.append(new Option(name, name)));
    if (categories.length) category.append(group);
  }
  category.value = filter.category;
  const options = products.filter(product => matchesAudience(product) && matchesDepartment(product) &&
    (!filter.category || product.category === filter.category));
  const sizeLabels = [...new Set(options.flatMap(product => product.sizes.map(([size]) => size)))];
  const sizeSelect = byId("size-filter");
  sizeSelect.replaceChildren(new Option("Все размеры", ""));
  sizeLabels.forEach(size => sizeSelect.add(new Option(size, size)));
  if (!sizeLabels.includes(filter.size)) filter.size = "";
  sizeSelect.value = filter.size;
  sizeSelect.disabled = sizeLabels.length === 0;
}

let catalogLimit = 36;
let previousFilter = "";
byId("more-products")?.addEventListener("click", () => {
  catalogLimit += 36;
  renderCatalog();
});
function renderCatalog() {
  const activeFilter = JSON.stringify([filter, favoritesOnly]);
  const filterChanged = previousFilter && previousFilter !== activeFilter;
  if (previousFilter !== activeFilter) {
    previousFilter = activeFilter;
    catalogLimit = 36;
  }
  byId("favorites-filter").setAttribute("aria-pressed", String(favoritesOnly));
  const matches = visibleProducts();
  const department = catalogDepartments.find(item => item.id === filter.department);
  const scope = filter.category || department?.name || (filter.sale ? "Распродажа" : capsuleActive() ? "Вещи для капсулы" : "Все разделы");
  const results = matches.length + " " + word(matches.length, ["модель", "модели", "моделей"]);
  byId("results").textContent = results + " · " + scope;
  const selectedDepartment = filter.category ? catalogLeaf.get(filter.category) : department;
  const hasSample = products.some(product => matchesDepartment(product) && (!filter.category || product.category === filter.category));
  const empty = selectedDepartment && !hasSample && !filter.query
    ? `<div class="empty"><p>В&nbsp;этом разделе пока нет товаров.</p>
         <a class="button" href="catalog.html?audience=${filter.audience}">Все товары каталога ${diagonalArrow()}</a></div>`
    : `<div class="empty"><p>По вашему запросу ничего не нашлось.</p>
         <button class="button" type="button" data-action="reset">Сбросить фильтры</button></div>`;
  byId("more-products").hidden = matches.length <= catalogLimit;
  byId("products").innerHTML = matches.slice(0, catalogLimit).map(product => {
    const { id, name, category, variants } = product;
    const variant = listedVariant(product);
    const offer = filter.sale ? saleItems.get(variant.sku) : null;
    const variantLabel = offer && variant.color ? ` · ${nbsp(variant.color)}` :
      variant.color ? ` · ${variants.length} ${word(variants.length, ["цвет", "цвета", "цветов"])}` : ` · № ${variant.sku}`;
    return `<article class="product-card">
      ${favoriteControl(id)}
      <button type="button" class="product-open" data-action="product" data-id="${id}" data-sku="${variant.sku}">
        <span class="product-picture" style="background:${variant.ground}" data-reveal-sku="${variant.sku}">
          <img loading="lazy" src="${variant.photo || `assets/${variant.image}.jpg`}" alt="">
          ${offer ? saleBadge(offer) : ""}
          ${diagonalArrow("card-arrow")}
        </span>
        <span class="product-meta"><span class="product-name">${nbsp(name)}</span>${offer ? salePrice(offer) : `<span class="price">${productPrice(variant)}</span>`}</span>
        <span class="card-sub">${nbsp(category)}${variantLabel}</span>
      </button>
    </article>`;
  }).join("") || empty;
  const grid = byId("products");
  observeProductPhotos(grid);
  if (filterChanged && !quietMotion.matches) {
    grid.getAnimations().forEach(animation => animation.cancel());
    grid.animate([{ opacity:.65 }, { opacity:1 }], { duration:190, easing:"ease-out" });
  }
  document.querySelectorAll("a.department-button").forEach(link => {
    const target = new URL(link.href);
    target.searchParams.set("audience", filter.audience);
    link.href = target.href;
  });
  if (capsuleActive()) {
    byId("capsule-clear").href = "catalog.html?audience=" + filter.audience;
  }
  if (filter.sale) byId("sale-clear").href = "catalog.html?audience=" + filter.audience;
  document.querySelectorAll(".tabs button").forEach(button => button.setAttribute("aria-pressed", button.dataset.audience === filter.audience));
  document.querySelectorAll("[data-action=subcategory]").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.category === filter.category)));
}

function resetFilters() {
  Object.assign(filter, { query: "", category: "", size: "", sort: "" });
  ["query", "sort"].forEach(id => byId(id).value = "");
  updateFilterOptions();
}

function reviewCard(review) {
  return `<article class="review">
    <div class="review-person"><span aria-hidden="true">${review.name[0]}</span><div><strong>${review.name}</strong><time>${review.date}</time></div></div>
    <blockquote>«${nbsp(review.text)}»</blockquote>
  </article>`;
}

function ratingSection() {
  const byRow = reviewGroups.reduce((ordered, group) => {
    group.entries.forEach((review, index) => (ordered[index] ??= []).push(review));
    return ordered;
  }, []).flat();
  const viewport = byId("rating-list");
  viewport.innerHTML = '<div class="voices-track"></div>';
  const track = viewport.firstElementChild;
  // Keep a neighbouring card on each end so crossing the last review uses the same slide.
  byRow.push(byRow.shift());
  let first = 0;
  const count = byRow.length;
  let cardStep = 0;
  function render(direction = 0, dragOffset = 0) {
    const visible = Number(getComputedStyle(viewport).getPropertyValue("--visible"));
    track.replaceChildren();
    for (let slot = -1; slot <= visible; slot++) {
      const review = byRow[(first + slot + count) % count];
      track.insertAdjacentHTML("beforeend", reviewCard(review));
      track.lastElementChild.inert = slot < 0 || slot === visible;
    }
    const step = track.children[1].offsetLeft - track.children[0].offsetLeft;
    cardStep = step;
    track.style.transform = `translateX(${-step}px)`;
    track.getAnimations().forEach(animation => animation.cancel());
    if ((direction || dragOffset) && !quietMotion.matches) {
      track.animate([
        { transform: `translateX(${(direction - 1) * step + dragOffset}px)` },
        { transform: `translateX(${-step}px)` }
      ], { duration: 330, easing: "cubic-bezier(.2,.7,.2,1)" });
    }
  }
  function move(direction, dragOffset = 0) {
    first = (first + direction + count) % count;
    render(direction, dragOffset);
  }
  byId("voice-prev").onclick = () => move(-1);
  byId("voice-next").onclick = () => move(1);
  viewport.addEventListener("keydown", event => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    move(event.key === "ArrowLeft" ? -1 : 1);
  });
let drag;
  viewport.addEventListener("pointerdown", event => {
    if (event.isPrimary && event.pointerType === "touch") {
      drag = { id:event.pointerId, x:event.clientX, y:event.clientY, dx:0, active:false };
    }
  });
  viewport.addEventListener("pointermove", event => {
    if (drag?.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.active) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
      if (Math.abs(dy) > Math.abs(dx)) { drag = null; return; }
      drag.active = true;
      viewport.setPointerCapture(event.pointerId);
      track.getAnimations().forEach(animation => animation.cancel());
    }
    drag.dx = Math.max(-cardStep, Math.min(cardStep, dx));
    if (!quietMotion.matches) track.style.transform = "translateX(" + (-cardStep + drag.dx) + "px)";
  });
  viewport.addEventListener("pointercancel", () => {
    if (drag?.active) render(0, drag.dx);
    drag = null;
  });
  viewport.addEventListener("pointerup", event => {
    if (drag?.id !== event.pointerId) return;
    const { dx, active } = drag;
    drag = null;
    if (active && Math.abs(dx) >= Math.min(42, cardStep * .22)) move(dx < 0 ? 1 : -1, dx);
    else if (active) render(0, dx);
  });
  let width;
  new ResizeObserver(([entry]) => {
    if (width !== entry.contentRect.width) {
      width = entry.contentRect.width;
      render();
    }
  }).observe(viewport);
  render();
}

function show(name) {
  const current = Object.values(dialogs).find(dialog => dialog.open);
  if (current) {
    shouldReturnFocus = false;
    current.close();
    shouldReturnFocus = true;
  } else {
    focusOrigin = document.activeElement;
  }
  dialogs[name].showModal();
  dialogs[name].scrollTop = 0;
  dialogs[name].querySelector(".close")?.focus({ preventScroll: true });
}

function dialogTitle(kind, title) {
  return `<div class="modal-top">
    <h2 id="${kind}-heading">${title}</h2>
    <button class="icon-button close" type="button" data-action="close" aria-label="Закрыть">×</button>
  </div>`;
}

function measurements(product) {
  if (product.shoe) return `<details><summary>Таблица размеров</summary>
    <table class="measurements" aria-label="Размеры обуви"><thead><tr><th scope="col">Размер</th><th scope="col">Длина стопы, см</th></tr></thead>
    <tbody>${product.sizes.map(([size, length]) => `<tr><th scope="row">${size}</th><td>${length}</td></tr>`).join("")}</tbody></table></details>`;
  if (!product.sizes.some(size => size[3] || size[4])) return "";
  const hasChest = product.sizes.some(size => size[2]);
  return `<details><summary>Таблица размеров</summary><p class="note">Обхваты тела в&nbsp;сантиметрах</p><div class="table-scroll"><table class="measurements" aria-label="Обхваты тела в сантиметрах"><thead>
    <tr><th scope="col">Размер</th>${hasChest ? '<th scope="col">Грудь</th>' : ""}
    <th scope="col">Талия</th><th scope="col">Бёдра</th></tr></thead><tbody>
    ${product.sizes.map(([size, russian, chest, waist, hips]) => `<tr>
      <th scope="row">${size} · ${russian}</th>${hasChest ? `<td>${chest}</td>` : ""}<td>${waist}</td><td>${hips}</td>
    </tr>`).join("")}
  </tbody></table></div></details>`;
}

function galleryPhotos(variant) {
  const primary = variant.photo || `assets/${variant.image}.jpg`;
  const sellerGallery = verifiedRichFamilyDetails.get(variant.sku)?.gallery;
  if (sellerGallery) {
    const [photoSku, ...views] = sellerGallery;
    return views.map(view => view === 0 ? primary : `assets/rf-views/${photoSku}-${view}.webp`);
  }
  const count = productPhotoCounts.get(variant.sku);
  if (!count) return [primary];
  return Array.from({ length: count }, (_, index) => `assets/product-views/${variant.sku}-${index + 1}.webp`);
}

function renderGallery(product, variant) {
  const photos = galleryPhotos(variant);
  const multiple = photos.length > 1;
  const isProductPhoto = multiple || variant.photo || verifiedRichFamilyDetails.get(variant.sku)?.gallery;
  return `<div class="product-picture detail-picture">
    <img src="${photos[0]}" alt="${isProductPhoto ? product.name : "Иллюстрация · " + product.name}">
  </div>
  ${multiple ? `<div class="detail-thumbnails" role="group" aria-label="Фотографии товара">
    ${photos.map((photo, index) => `<button class="detail-thumbnail" type="button" data-action="product-photo"
      data-index="${index}" aria-label="Фото ${index + 1} из ${photos.length}" aria-pressed="${index === 0}">
      <img src="${photo}" alt="" loading="lazy"></button>`).join("")}
    </div><p class="note" id="detail-photo-status" role="status">Фото 1 из ${photos.length}</p>` : ""}`;
}


function transitionProductPhoto(oldPhoto, nextPhoto) {
  if (quietMotion.matches || !oldPhoto || !nextPhoto || oldPhoto.src === nextPhoto.src) return;
  const picture = nextPhoto.parentElement;
  picture.querySelector(".detail-photo-previous")?.remove();
  const previous = oldPhoto.cloneNode();
  previous.classList.add("detail-photo-previous");
  previous.alt = "";
  previous.setAttribute("aria-hidden", "true");
  picture.append(previous);
  nextPhoto.decode().then(() => {
    if (!previous.isConnected) return;
    if (quietMotion.matches) { previous.remove(); return; }
    previous.animate([{ opacity:1 }, { opacity:0 }], { duration:230, easing:"ease-out" }).onfinish = () => previous.remove();
  }, () => previous.remove());
}

function selectProductPhoto(index) {
  const photos = galleryPhotos(selected.variant);
  const photo = dialogs.product.querySelector(".detail-picture img");
  if (!photos[index] || photo.getAttribute("src") === photos[index]) return;
  const previous = photo.parentElement.querySelector(".detail-photo-previous") || photo;
  const oldPhoto = previous.cloneNode();
  photo.src = photos[index];
  transitionProductPhoto(oldPhoto, photo);
  photo.alt = `${selected.product.name} · фото ${index + 1}`;
  byId("detail-photo-status").textContent = `Фото ${index + 1} из ${photos.length}`;
  dialogs.product.querySelectorAll(".detail-thumbnail").forEach(button => {
    button.setAttribute("aria-pressed", String(Number(button.dataset.index) === index));
  });
}

function renderProductFacts(product, variant) {
  const details = verifiedProductDetails.get(variant.sku) || verifiedRichFamilyDetails.get(variant.sku) || {};
  const material = details.composition || product.composition;
  const localCare = details.care || product.care;
  const marketCare = !localCare && variant.seller === "Rich Family"
    ? richFamilyCareFromWildberries.get(variant.sku)
    : undefined;
  const careSource = marketCare
    ? `<p><a class="text-link" href="${source(marketCare.wbSku)}" target="_blank" rel="noopener">Уход по&nbsp;данным Wildberries</a></p>`
    : "";
  const unknown = '<span class="note">Нет данных для&nbsp;этой модели</span>';
  // Тексты продавцов выводятся как текст, даже если в источнике были HTML-символы.
  const field = value => value ? nbsp(value).replace(/[&<>]/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;",
  })[character]) : unknown;
  const icons = (marketCare?.symbols || details.symbols || []).map(key => {
    const [shape, mark] = careSymbols[key];
    return `<svg class="product-care-symbol" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <use href="assets/care-icons.svg#${shape}"></use>
      ${mark ? `<text x="16" y="22" font-size="8" text-anchor="middle" fill="currentColor">${mark}</text>` : ""}
    </svg>`;
  }).join("");
  return `<dl class="product-facts">
    <div><dt>Артикул</dt><dd>${variant.sku}</dd></div>
    <div><dt>Состав и&nbsp;материалы</dt><dd>${field(material)}</dd></div>
    <div><dt>Страна производства</dt><dd>${field(details.country)}</dd></div>
    <div><dt>Уход</dt><dd>${icons ? `<div class="product-care-symbols">${icons}</div>` : ""}${field(localCare || marketCare?.care)}${careSource}</dd></div>
  </dl>`;
}

function renderProduct(product, variant = product.variants[0]) {
  const group = reviewsByProduct.get(product.id);
  const offer = filter.sale ? saleItems.get(variant.sku) : null;
  const department = catalogLeaf.get(product.category)?.id;
  const guideSection = { clothing: "clothing", shoes: "shoes", headwear: "headwear" }[department] || "accessories";
  const sizes = product.sizes.length ? `<div><span class="field-label">Размер</span><div class="choices" role="group" aria-label="Размер">
    ${product.sizes.map(([size]) => `<button class="choice" type="button" data-action="size" data-size="${size}" aria-pressed="false">${size}</button>`).join("")}
    </div><p class="error" id="size-error" role="status"></p>${measurements(product) || '<p class="note">Для&nbsp;подбора размера используйте общую таблицу.</p>'}</div>` : "";
  const buy = hasPrice(variant)
    ? '<button class="button primary modal-action" type="button" data-action="add">В корзину <span aria-hidden="true">+</span></button>'
    : '<p class="note">Цена этой модели пока не&nbsp;указана.</p>';
  dialogs.product.innerHTML = dialogTitle("product", product.name) +
    `<div class="product-detail">
      <div class="detail-gallery" id="detail-gallery">${renderGallery(product, variant)}</div>
      <div class="detail-main">
        <p class="note">${audienceName[product.audience]} · ${nbsp(product.category)}</p>
        <p class="price" id="detail-price">${offer ? salePrice(offer) : productPrice(variant)}</p>
        <p>${nbsp(product.description)}</p>
        <div ${variant.color ? "" : "hidden"}><span class="field-label">Цвет</span><div class="choices" role="group" aria-label="Цвет">
          ${product.variants.map(item => `<button class="choice" type="button" data-action="color" data-sku="${item.sku}" aria-pressed="${item.sku === variant.sku}">
            <span class="swatch" aria-hidden="true" style="--swatch:${item.swatch}"></span>${nbsp(item.color)}
          </button>`).join("")}
        </div></div>
        ${sizes}
        <a class="text-link detail-size-guide" href="sizes.html#${guideSection}" target="_blank" rel="noopener" aria-label="Общая таблица размеров, в новой вкладке">Общая таблица размеров</a>
        ${buy}
        <details open><summary>Состав, страна и&nbsp;уход</summary><div id="detail-facts">${renderProductFacts(product, variant)}</div></details>
        <a id="product-source" class="text-link" href="${variantUrl(variant)}" target="_blank" rel="noopener"><span>Карточка товара · ${sellerName(variant)}</span> ${diagonalArrow()}</a>
      </div>
    </div>
    ${group ? `<details class="product-reviews"><summary>Отзывы покупателей</summary>
      <div class="product-review-grid">${group.entries.map(reviewCard).join("")}</div></details>` : ""}`;
}

function selectColor(sku) {
  const variant = selected.product.variants.find(item => item.sku === Number(sku));
  selected.variant = variant;
  const offer = filter.sale ? saleItems.get(variant.sku) : null;
  if (offer) byId("detail-price").innerHTML = salePrice(offer);
  else byId("detail-price").textContent = productPrice(variant);
  byId("product-source").href = variantUrl(variant);
  byId("product-source").querySelector("span").textContent = "Карточка товара · " + sellerName(variant);
  const gallery = byId("detail-gallery");
  const oldPhoto = gallery.querySelector(".detail-photo-previous") || gallery.querySelector(".detail-picture img");
  gallery.innerHTML = renderGallery(selected.product, variant);
  const nextPhoto = gallery.querySelector(".detail-picture img");
  if (oldPhoto?.src !== nextPhoto?.src) transitionProductPhoto(oldPhoto, nextPhoto);
  byId("detail-facts").innerHTML = renderProductFacts(selected.product, variant);
  dialogs.product.querySelectorAll('[data-action="color"]').forEach(button => button.setAttribute("aria-pressed", button.dataset.sku === sku));
}

function describeBasket() {
  return basket.map((line, index) => {
    const product = models.get(line.id);
    const variant = product.variants.find(item => item.sku === line.sku);
    return { ...line, index, name: product.name, variant, sum: variant.price * line.quantity };
  });
}

const orderKey = "keanu-training-order-v1";
const receivingOptions = new Map([
  ["pickup", { label: "Самовывоз", price: 0, hint: "Новосибирск · 1–2 рабочих дня" }],
  ["point", { label: "Пункт выдачи", price: 300, hint: "По России · 2–7 рабочих дней", addressLabel: "Город и пункт выдачи" }],
  ["courier", { label: "Курьер", price: 400, hint: "Новосибирск · 1–3 рабочих дня", addressLabel: "Улица, дом и квартира в Новосибирске" }],
]);

const basketSum = lines => lines.reduce((sum, line) => sum + line.sum, 0);
const basketPhoto = variant => variant.photo || "assets/" + variant.image + ".jpg";
const basketDetails = (variant, size) => [variant.color, size && "Размер " + size].filter(Boolean).join(" · ");

function renderCart() {
  const lines = describeBasket();
  dialogs.cart.innerHTML = dialogTitle("cart", "Корзина") + (lines.length
    ? '<ul class="basket-lines">' + lines.map(({index,size,quantity,name,variant,sum}) =>
      '<li class="basket-line"><img src="' + basketPhoto(variant) + '" alt="">' +
      '<div class="basket-info"><strong>' + name + '</strong><p>' + basketDetails(variant,size) + '</p><strong class="price">' + money(sum) + '</strong></div>' +
      '<button class="icon-button basket-remove" type="button" data-action="remove-line" data-index="' + index + '" aria-label="Удалить: ' + name + '">×</button>' +
      '<div class="quantity"><button type="button" data-action="decrease" data-index="' + index + '" aria-label="Уменьшить количество: ' + name + '"' + (quantity === 1 ? ' disabled' : '') + '>−</button>' +
      '<output aria-label="Количество">' + quantity + '</output><button type="button" data-action="increase" data-index="' + index + '" aria-label="Увеличить количество: ' + name + '"' + (quantity === 99 ? ' disabled' : '') + '>+</button></div></li>'
    ).join("") + '</ul><p class="total" aria-live="polite"><span>Итого</span><strong>' + money(basketSum(lines)) + '</strong></p>' +
      '<button class="button primary order-action" type="button" data-action="checkout">Оформить заказ</button>' +
      '<button class="order-back text-link" type="button" data-action="close">Продолжить выбор</button>'
    : '<div class="empty"><p>В&nbsp;корзине пока нет товаров.</p><a class="button" href="catalog.html">Перейти в&nbsp;каталог</a></div>');
}

function renderCheckout() {
  const lines = describeBasket();
  if (!lines.length) return;
  dialogs.checkout.innerHTML = dialogTitle("checkout", "Оформление заказа") +
    '<form class="order-form" method="dialog">' +
      '<section class="order-panel"><h3>Ваши товары</h3><ul class="order-items">' + lines.map(({name,variant,size,quantity,sum}) =>
        '<li><img src="' + basketPhoto(variant) + '" alt=""><div><strong>' + name + '</strong><span>' +
        [basketDetails(variant,size), quantity + ' шт.'].filter(Boolean).join(' · ') +
        '</span></div><b class="price">' + money(sum) + '</b></li>'
      ).join("") + '</ul></section>' +
      '<section class="order-panel"><h3>Контакты</h3><div class="order-contacts">' +
        '<label class="form-field">Имя <input name="name" maxlength="80" autocomplete="off" placeholder="Например, Анна" required></label>' +
        '<label class="form-field">Телефон <input type="tel" name="phone" maxlength="25" autocomplete="off" placeholder="+7 (___) ___-__-__" required></label>' +
      '</div></section>' +
      '<section class="order-panel"><h3>Получение</h3><label class="form-field">Способ получения<select name="receiving">' +
        [...receivingOptions].map(([key,option]) => '<option value="' + key + '">' + option.label + ' · ' + (option.price ? money(option.price) : 'бесплатно') + '</option>').join("") +
      '</select></label><p class="note" id="order-receiving-hint"></p>' +
      '<label class="form-field order-address" id="order-address" hidden><span></span><input name="address" maxlength="140" autocomplete="off" disabled></label></section>' +
      '<div class="order-totals" aria-live="polite"><p><span>Товары</span><span>' + money(basketSum(lines)) + '</span></p>' +
        '<p><span>Получение</span><span id="order-receiving-price"></span></p><p class="total"><span>Итого</span><strong id="order-total"></strong></p></div>' +
      '<p class="error" id="order-error" role="alert"></p>' +
      '<button class="button primary order-action" type="submit">Подтвердить заказ</button>' +
      '<p class="note order-note">Учебный заказ без&nbsp;оплаты. Используйте условные контакты. <a class="text-link" href="privacy.html#storage" target="_blank" rel="noopener">О&nbsp;данных</a></p>' +
      '<button class="order-back text-link" type="button" data-action="cart">Вернуться в&nbsp;корзину</button>' +
    '</form>';
  const form = dialogs.checkout.querySelector("form");
  form.elements.receiving.addEventListener("change", () => updateReceiving(form));
  updateReceiving(form);
  show("checkout");
}

function updateReceiving(form) {
  const option = receivingOptions.get(form.elements.receiving.value);
  const address = byId("order-address");
  address.hidden = !option.addressLabel;
  address.querySelector("span").textContent = option.addressLabel || "";
  form.elements.address.disabled = !option.addressLabel;
  form.elements.address.required = !!option.addressLabel;
  byId("order-receiving-hint").textContent = option.hint;
  byId("order-receiving-price").textContent = option.price ? money(option.price) : "Бесплатно";
  byId("order-total").textContent = money(basketSum(describeBasket()) + option.price);
}

function showOrderConfirmation(order, option) {
  dialogs.checkout.innerHTML = dialogTitle("checkout", "Заказ оформлен") +
    '<div class="order-confirmation"><p class="note">Учебный заказ сохранён в&nbsp;этом браузере.</p>' +
    '<dl><div><dt>Номер заказа</dt><dd>' + order.number + '</dd></div>' +
      '<div><dt>Получение</dt><dd>' + option.label + '</dd></div>' +
      '<div><dt>Итого</dt><dd>' + money(order.total) + '</dd></div></dl>' +
    '<a class="button primary order-action" href="catalog.html">Вернуться в&nbsp;каталог</a></div>';
  dialogs.checkout.scrollTop = 0;
  dialogs.checkout.querySelector(".close").focus({preventScroll:true});
}

function notify(message) {
  const toast = byId("toast");
  toast.textContent = message;
  toast.classList.add("shown");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("shown"), 2600);
}

function favoriteControl(id) {
  const saved = favorites.has(id);
  return `<button class="save-item" type="button" data-action="favorite" data-id="${id}" aria-label="${saved ? "Убрать из избранного" : "В избранное"}: ${models.get(id).name}" aria-pressed="${saved}">${saved ? "♥" : "♡"}</button>`;
}

function addItem() {
  if (selected.product.sizes.length && !selected.size) {
    byId("size-error").textContent = "Выберите размер перед добавлением.";
    dialogs.product.querySelector('[data-action="size"]').focus();
    return;
  }
  if (!hasPrice(selected.variant)) return;
  addBasketLine(selected.product, selected.variant, selected.size || "");
  persistBasket({ added: true });
  dialogs.product.close();
  notify("Товар в корзине");
}

function addBasketLine(product, variant, size) {
  const line = basket.find(item => item.id === product.id && item.sku === variant.sku && item.size === size);
  if (line) {
    line.quantity = Math.min(99, line.quantity + 1);
  } else {
    basket.push({ id: product.id, sku: variant.sku, size: size || "", quantity: 1 });
  }
}

function changeQuantity(index, difference) {
  const line = basket[index];
  if (!line) return;
  line.quantity = Math.min(99, line.quantity + difference);
  if (line.quantity < 1) basket.splice(index, 1);
  persistBasket();
  renderCart();
  const next = dialogs.cart.querySelector(`[data-index="${index}"][data-action="${difference > 0 ? "increase" : "decrease"}"]:not(:disabled)`)
    || dialogs.cart.querySelector('[data-action="checkout"]') || dialogs.cart.querySelector(".close");
  next.focus({ preventScroll: true });
}

document.addEventListener("click", event => {
  const button = event.target.closest("[data-action],[data-audience]");
  if (!button) return;
  const { action, audience, id, sku, size, index } = button.dataset;
  if (audience) {
    favoritesOnly = false;
    filter.audience = audience;
    updateFilterOptions();

    renderCatalog();
  }
  switch (action) {
    case "subcategory":
      filter.category = button.dataset.category;
      filter.size = "";
      updateFilterOptions();
      renderCatalog();
      break;
    case "favorite":
      if (favorites.has(id)) favorites.delete(id); else favorites.add(id);
      try { localStorage.setItem("keanu-favorites", JSON.stringify([...favorites])); } catch {}
      document.querySelectorAll(`[data-action="favorite"][data-id="${id}"]`).forEach(control => {
        const saved = favorites.has(id);
        control.textContent = saved ? "♥" : "♡";
        control.setAttribute("aria-pressed", String(saved));
        control.setAttribute("aria-label", (saved ? "Убрать из избранного: " : "В избранное: ") + models.get(id).name);
      });
      if (favoritesOnly) renderCatalog();
      break;
    case "product": {
      const product = models.get(id);
      selected = { product, variant: product.variants.find(variant => String(variant.sku) === sku) || product.variants[0], size: null };
      renderProduct(product, selected.variant);
      show("product");
      break;
    }
    case "color": selectColor(sku); break;
    case "product-photo": selectProductPhoto(Number(index)); break;
    case "size":
      selected.size = size;
      dialogs.product.querySelectorAll('[data-action="size"]').forEach(item => item.setAttribute("aria-pressed", item.dataset.size === size));
      byId("size-error").textContent = "";
      break;
    case "add": addItem(); break;
    case "cart": renderCart(); show("cart"); break;
    case "checkout": renderCheckout(); break;
    case "increase": changeQuantity(Number(index), 1); break;
    case "decrease": changeQuantity(Number(index), -1); break;
    case "remove-line": {
      const position = Number(index);
      if (basket[position]) changeQuantity(position, -basket[position].quantity);
      break;
    }
    case "close": button.closest("dialog").close(); break;
    case "reset":
      favoritesOnly = false;
      filter.audience = "all";
      resetFilters();
  
      renderCatalog();
      byId("query").focus();
      break;
  }
});

Object.values(dialogs).forEach(dialog => dialog.addEventListener("close", () => {
  if (dialog === dialogs.checkout && !dialog.open) dialog.querySelector("form")?.reset();
  if (shouldReturnFocus && !Object.values(dialogs).some(item => item.open)) {
    focusOrigin?.focus({ preventScroll: true });
  }
}));
dialogs.checkout.addEventListener("submit", event => {
  event.preventDefault();
  const form = event.target;
  const lines = describeBasket();
  if (!lines.length) return;
  const option = receivingOptions.get(form.elements.receiving.value);
  if (!option) return;
  const phone = form.elements.phone.value.replace(/\D/g, "");
  const error = byId("order-error");
  if (phone.length < 10 || phone.length > 15 || !form.elements.name.value.trim() ||
      (option.addressLabel && !form.elements.address.value.trim())) {
    error.textContent = "Проверьте имя, телефон и данные для получения.";
    return;
  }
  const order = {
    number: "KE-" + crypto.randomUUID().slice(0, 8).toUpperCase(),
    items: basket,
    receiving: form.elements.receiving.value,
    total: basketSum(lines) + option.price,
  };
  // Контактные данные остаются только в форме. В браузере сохраняется последний учебный заказ.
  try {
    localStorage.setItem(orderKey, JSON.stringify(order));
  } catch {
    error.textContent = "Не удалось сохранить заказ. Разрешите хранение данных сайта и повторите попытку.";
    return;
  }
  basket = [];
  persistBasket();
  showOrderConfirmation(order, option);
});

document.querySelectorAll("#help details").forEach(details => {
  details.addEventListener("toggle", () => {
    if (!details.open || quietMotion.matches) return;
    details.querySelector("p")?.animate([{ opacity:0, transform:"translateY(-4px)" }, { opacity:1, transform:"none" }], { duration:210, easing:"ease-out" });
  });
});

basket = loadBasket();
persistBasket();
window.addEventListener("pageshow", event => {
  if (!event.persisted) return;
  basket = loadBasket();
  persistBasket();
  try { favorites = new Set(JSON.parse(localStorage.getItem("keanu-favorites") || "[]")); }
  catch { favorites = new Set(); }
  if (byId("products")) renderCatalog();
});
if (byId("rating-list")) ratingSection();
if (byId("sale-products")) renderHomeSale();
if (byId("products")) {
  setupDepartment();
  updateFilterOptions();
  renderCatalog();
  if (location.hash === "#query") byId("query").focus();
  const requestedSku = filter.sale ? filter.saleSku : filter.capsuleSkus.length === 1 ? filter.capsuleSkus[0] : null;
  if (location.hash === "#product" && requestedSku) {
    const card = byId("products").querySelector(`.product-open[data-sku="${requestedSku}"]`);
    card?.focus({ preventScroll: true });
    card?.click();
  }
  byId("search-link").addEventListener("click", event => {
    event.preventDefault();
    byId("query").focus();
    byId("query").scrollIntoView({block:"center"});
  });
  byId("favorites-filter").addEventListener("click", () => {
    favoritesOnly = !favoritesOnly;
    filter.audience = "all";
    resetFilters();
    renderCatalog();
  });
  for (const [id, key] of Object.entries({ query: "query", category: "category", "size-filter": "size", sort: "sort" })) {
    byId(id).addEventListener(id === "query" ? "input" : "change", event => {
      filter[key] = event.target.value;
      if (key === "category") updateFilterOptions();
      renderCatalog();
    });
  }
}
