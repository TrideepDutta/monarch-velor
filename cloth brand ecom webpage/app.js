const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const money = (n) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);

const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

const STORAGE_KEY = "mv_cart_v1";

function toast(message) {
  const el = $("[data-toast]");
  if (!el) return;
  el.textContent = message;
  el.dataset.show = "true";
  window.clearTimeout(toast._t);
  toast._t = window.setTimeout(() => {
    el.dataset.show = "false";
  }, 2200);
}

function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
}

function cartCount(cart) {
  return cart.reduce((sum, it) => sum + it.qty, 0);
}

function cartSubtotal(cart) {
  return cart.reduce((sum, it) => sum + it.qty * it.price, 0);
}

function uidVariant(productId, size) {
  return `${productId}__${size}`;
}

function buildGrad(variant = "default") {
  const base = {
    noir: ["rgba(17,17,17,0.92)", "rgba(200,173,131,0.30)"],
    ivory: ["rgba(255,255,255,0.9)", "rgba(17,17,17,0.16)"],
    champagne: ["rgba(200,173,131,0.55)", "rgba(17,17,17,0.14)"],
    studio: ["rgba(255,255,255,0.85)", "rgba(200,173,131,0.38)"],
    detail: ["rgba(17,17,17,0.22)", "rgba(200,173,131,0.42)"],
    default: ["rgba(200,173,131,0.42)", "rgba(17,17,17,0.18)"],
  }[variant] || ["rgba(200,173,131,0.42)", "rgba(17,17,17,0.18)"];

  return `radial-gradient(420px 320px at 15% 12%, rgba(255,255,255,0.22), transparent 60%),
    linear-gradient(135deg, ${base[0]}, ${base[1]})`;
}

const PRODUCTS = [
  {
    id: "mv-noir-set",
    name: "Velour Noir Set",
    category: "set",
    price: 148,
    badge: "New",
    date: "2026-03-25",
    desc: "A premium two-piece with a soft velour feel and clean matte finish. Built for comfort, cut for structure.",
    sizes: ["S", "M", "L", "XL"],
    stock: 18,
    details: ["Relaxed fit", "Soft-touch velour blend", "Hidden drawcord", "Minimal tonal branding"],
    placeholder: "noir",
  },
  {
    id: "mv-ivory-hoodie",
    name: "Ivory Signature Hoodie",
    category: "hoodie",
    price: 92,
    badge: "Drop 01",
    date: "2026-03-28",
    desc: "Structured drape, heavyweight comfort, and a crisp ivory tone that pairs with everything.",
    sizes: ["S", "M", "L", "XL"],
    stock: 26,
    details: ["Heavyweight fleece", "Double-stitched seams", "Roomy hood", "Soft brushed interior"],
    placeholder: "ivory",
  },
  {
    id: "mv-noir-tee",
    name: "Noir Essential Tee",
    category: "tee",
    price: 44,
    badge: "Featured",
    date: "2026-03-10",
    desc: "A premium tee with a clean neckline, smooth hand-feel, and an effortless everyday fit.",
    sizes: ["S", "M", "L", "XL"],
    stock: 40,
    details: ["Premium cotton blend", "Pre-shrunk", "Soft-touch finish", "Designed for layering"],
    placeholder: "noir",
  },
  {
    id: "mv-champagne-jacket",
    name: "Champagne Trim Jacket",
    category: "outerwear",
    price: 168,
    badge: "Limited",
    date: "2026-02-18",
    desc: "A modern jacket with subtle champagne contrast details and a sharp, everyday silhouette.",
    sizes: ["S", "M", "L", "XL"],
    stock: 9,
    details: ["Lightweight outer shell", "Contrast trim", "Zipper pockets", "Clean structured collar"],
    placeholder: "champagne",
  },
  {
    id: "mv-ivory-tee",
    name: "Ivory Essential Tee",
    category: "tee",
    price: 44,
    badge: "Drop 01",
    date: "2026-03-10",
    desc: "Bright ivory tone with a premium finish—minimal, clean, and easy to style.",
    sizes: ["S", "M", "L", "XL"],
    stock: 34,
    details: ["Premium cotton blend", "Pre-shrunk", "Soft-touch finish", "Designed for layering"],
    placeholder: "ivory",
  },
  {
    id: "mv-noir-hoodie",
    name: "Noir Signature Hoodie",
    category: "hoodie",
    price: 92,
    badge: "Featured",
    date: "2026-02-22",
    desc: "Deep black hoodie with structured drape—clean details, premium feel, and everyday durability.",
    sizes: ["S", "M", "L", "XL"],
    stock: 22,
    details: ["Heavyweight fleece", "Double-stitched seams", "Roomy hood", "Soft brushed interior"],
    placeholder: "noir",
  },
  {
    id: "mv-champagne-cap",
    name: "Champagne Detail Cap",
    category: "outerwear",
    price: 38,
    badge: "New",
    date: "2026-03-30",
    desc: "Minimal cap with champagne-toned embroidery detail. Clean, elevated, and easy to pair.",
    sizes: ["One size"],
    stock: 50,
    details: ["Adjustable strap", "Curved brim", "Minimal embroidery", "All-day comfort"],
    placeholder: "champagne",
  },
  {
    id: "mv-velour-track",
    name: "Velour Track Pants",
    category: "set",
    price: 78,
    badge: "Drop 01",
    date: "2026-03-20",
    desc: "Velour-soft track pants with a premium drape and clean taper for an elevated casual look.",
    sizes: ["S", "M", "L", "XL"],
    stock: 16,
    details: ["Soft velour blend", "Tapered fit", "Zip pockets", "Hidden drawcord"],
    placeholder: "detail",
  },
];

function applyPlaceholders() {
  $$("[data-placeholder]").forEach((el) => {
    const key = el.getAttribute("data-placeholder");
    el.style.background = buildGrad(key);
  });
}

function initReveal() {
  const els = $$(".reveal");
  if (!("IntersectionObserver" in window)) {
    els.forEach((el) => el.classList.add("is-visible"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add("is-visible");
        io.unobserve(e.target);
      }
    },
    { threshold: 0.14 }
  );
  els.forEach((el) => io.observe(el));
}

function initHeaderElevate() {
  const header = $("[data-elevate]");
  if (!header) return;
  const onScroll = () => {
    header.dataset.elevated = window.scrollY > 10 ? "true" : "false";
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

function initNav() {
  const btn = $(".nav-toggle");
  const links = $("#nav-links");
  if (!btn || !links) return;

  const close = () => {
    btn.setAttribute("aria-expanded", "false");
    links.dataset.open = "false";
  };
  const open = () => {
    btn.setAttribute("aria-expanded", "true");
    links.dataset.open = "true";
  };

  btn.addEventListener("click", () => {
    const expanded = btn.getAttribute("aria-expanded") === "true";
    expanded ? close() : open();
  });

  $$("#nav-links a").forEach((a) => a.addEventListener("click", close));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });
  document.addEventListener("click", (e) => {
    if (window.matchMedia("(max-width: 980px)").matches) {
      const isOpen = btn.getAttribute("aria-expanded") === "true";
      if (!isOpen) return;
      const t = e.target;
      if (!(t instanceof HTMLElement)) return;
      if (t.closest(".nav")) return;
      close();
    }
  });
}

function initSmoothScroll() {
  document.addEventListener("click", (e) => {
    const t = e.target;
    if (!(t instanceof HTMLElement)) return;
    const btn = t.closest("[data-scroll-to]");
    if (!btn) return;
    const id = btn.getAttribute("data-scroll-to");
    const el = id ? document.getElementById(id) : null;
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

function initActiveNav() {
  const page = document.body.getAttribute("data-page");
  if (!page) return;
  $$(`[data-nav="${page}"]`).forEach((el) => el.setAttribute("aria-current", "page"));
}

function initSlider() {
  const root = $("[data-hero-slider]");
  if (!root) return;
  const track = root.querySelector("[data-slider-track]");
  const slides = $$("[data-slide]", root);
  const dotsWrap = root.querySelector("[data-slider-dots]");
  const prev = root.querySelector("[data-slider-prev]");
  const next = root.querySelector("[data-slider-next]");
  if (!track || slides.length === 0 || !dotsWrap || !prev || !next) return;

  let index = 0;
  let timer = null;
  let startX = null;

  const setIndex = (i, user = false) => {
    index = (i + slides.length) % slides.length;
    track.style.transform = `translateX(${index * -100}%)`;
    slides.forEach((s, idx) => {
      s.setAttribute("aria-label", `Slide ${idx + 1} of ${slides.length}`);
    });
    $$(".dot", dotsWrap).forEach((d, idx) => {
      d.setAttribute("aria-current", idx === index ? "true" : "false");
    });
    if (user) restart();
  };

  const restart = () => {
    window.clearInterval(timer);
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;
    timer = window.setInterval(() => setIndex(index + 1), 5200);
  };

  dotsWrap.innerHTML = "";
  slides.forEach((_, idx) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "dot";
    b.setAttribute("aria-label", `Go to slide ${idx + 1}`);
    b.setAttribute("aria-current", idx === 0 ? "true" : "false");
    b.addEventListener("click", () => setIndex(idx, true));
    dotsWrap.appendChild(b);
  });

  prev.addEventListener("click", () => setIndex(index - 1, true));
  next.addEventListener("click", () => setIndex(index + 1, true));

  track.addEventListener("pointerdown", (e) => {
    startX = e.clientX;
  });
  track.addEventListener("pointerup", (e) => {
    if (startX == null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) < 40) return;
    dx < 0 ? setIndex(index + 1, true) : setIndex(index - 1, true);
  });

  setIndex(0);
  restart();
}

function renderProducts(products) {
  const grid = $("[data-products-grid]");
  if (!grid) return;
  grid.innerHTML = "";

  if (products.length === 0) {
    const empty = document.createElement("div");
    empty.className = "card";
    empty.innerHTML = `<h3>No matches</h3><p class="muted">Try a different search or clear filters.</p>`;
    grid.appendChild(empty);
    return;
  }

  for (const p of products) {
    const el = document.createElement("article");
    el.className = "product";
    el.innerHTML = `
      <div class="product-media" data-product-media></div>
      <div class="product-body">
        <div class="product-row">
          <div class="product-title">${escapeHtml(p.name)}</div>
          <div class="pill">${escapeHtml(p.badge || "Featured")}</div>
        </div>
        <div class="product-row">
          <div class="muted">${escapeHtml(labelCategory(p.category))}</div>
          <div class="price">${money(p.price)}</div>
        </div>
        <div class="product-actions">
          <button class="button compact ghost" type="button" data-view="${p.id}">View</button>
          <button class="button compact primary" type="button" data-quick="${p.id}">Add</button>
        </div>
      </div>
    `;
    const media = $("[data-product-media]", el);
    media.style.background = buildGrad(p.placeholder);
    grid.appendChild(el);
  }
}

function labelCategory(c) {
  return (
    {
      hoodie: "Hoodie",
      tee: "Tee",
      set: "Set",
      outerwear: "Outerwear",
    }[c] || "Product"
  );
}

function escapeHtml(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function initCatalog(cartState) {
  const search = $("#search");
  const category = $("#category");
  const sort = $("#sort");
  const clear = $("[data-clear-filters]");
  if (!search || !category || !sort || !clear) return;

  const getFiltered = () => {
    const q = search.value.trim().toLowerCase();
    const cat = category.value;
    let list = PRODUCTS.slice();

    if (cat !== "all") list = list.filter((p) => p.category === cat);
    if (q) {
      list = list.filter((p) => {
        const hay = `${p.name} ${p.category} ${p.badge || ""} ${p.desc}`.toLowerCase();
        return hay.includes(q);
      });
    }

    switch (sort.value) {
      case "price-asc":
        list.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        list.sort((a, b) => b.price - a.price);
        break;
      case "new":
        list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        break;
      case "featured":
      default:
        list.sort((a, b) => (b.badge === "Featured") - (a.badge === "Featured"));
        break;
    }
    return list;
  };

  const refresh = () => renderProducts(getFiltered());

  ["input", "change"].forEach((evt) => {
    search.addEventListener(evt, refresh);
    category.addEventListener(evt, refresh);
    sort.addEventListener(evt, refresh);
  });

  clear.addEventListener("click", () => {
    search.value = "";
    category.value = "all";
    sort.value = "featured";
    refresh();
    toast("Filters cleared.");
  });

  document.addEventListener("click", (e) => {
    const t = e.target;
    if (!(t instanceof HTMLElement)) return;
    const view = t.closest("[data-view]");
    const quick = t.closest("[data-quick]");
    if (view) {
      openProductModal(view.getAttribute("data-view"), cartState);
    }
    if (quick) {
      const id = quick.getAttribute("data-quick");
      const p = PRODUCTS.find((x) => x.id === id);
      if (!p) return;
      addToCart(cartState, p, p.sizes[0], 1);
      toast("Added to cart.");
    }
  });

  refresh();
}

function updateCartUI(cartState) {
  const cart = cartState.cart;
  const countEl = $("[data-cart-count]");
  const subs = $$("[data-cart-subtotal]");
  if (countEl) countEl.textContent = String(cartCount(cart));
  subs.forEach((el) => (el.textContent = money(cartSubtotal(cart))));

  const itemsWrap = $("[data-cart-items]");
  const empty = $("[data-cart-empty]");
  if (!itemsWrap || !empty) return;

  itemsWrap.innerHTML = "";
  empty.style.display = cart.length ? "none" : "block";

  for (const it of cart) {
    const row = document.createElement("div");
    row.className = "cart-item";
    row.innerHTML = `
      <div class="cart-thumb" aria-hidden="true"></div>
      <div class="cart-info">
        <div class="cart-title">
          <div>
            <strong>${escapeHtml(it.name)}</strong>
            <div class="cart-meta">
              <span>Size: ${escapeHtml(it.size)}</span>
              <span>${money(it.price)}</span>
            </div>
          </div>
          <button class="text-link" type="button" data-remove="${escapeHtml(it.variantId)}">Remove</button>
        </div>
        <div class="qty" aria-label="Quantity controls">
          <button type="button" aria-label="Decrease" data-dec="${escapeHtml(it.variantId)}">−</button>
          <span aria-label="Quantity">${it.qty}</span>
          <button type="button" aria-label="Increase" data-inc="${escapeHtml(it.variantId)}">+</button>
        </div>
      </div>
    `;
    const thumb = $(".cart-thumb", row);
    thumb.style.background = buildGrad(it.placeholder || "default");
    itemsWrap.appendChild(row);
  }
}

function addToCart(cartState, product, size, qty) {
  const cart = cartState.cart;
  const variantId = uidVariant(product.id, size);
  const existing = cart.find((x) => x.variantId === variantId);
  const safeQty = clamp(Number(qty) || 1, 1, 99);
  if (existing) existing.qty = clamp(existing.qty + safeQty, 1, 99);
  else {
    cart.push({
      variantId,
      productId: product.id,
      name: product.name,
      size,
      price: product.price,
      qty: safeQty,
      placeholder: product.placeholder,
    });
  }
  saveCart(cart);
  updateCartUI(cartState);
}

function removeFromCart(cartState, variantId) {
  cartState.cart = cartState.cart.filter((x) => x.variantId !== variantId);
  saveCart(cartState.cart);
  updateCartUI(cartState);
}

function bumpQty(cartState, variantId, delta) {
  const item = cartState.cart.find((x) => x.variantId === variantId);
  if (!item) return;
  item.qty = clamp(item.qty + delta, 1, 99);
  saveCart(cartState.cart);
  updateCartUI(cartState);
}

function clearCart(cartState) {
  cartState.cart = [];
  saveCart(cartState.cart);
  updateCartUI(cartState);
}

function initCartDrawer(cartState) {
  const drawer = $("[data-cart-drawer]");
  const openers = $$("[data-open-cart]");
  const closeBtn = $("[data-close-cart-btn]");
  const backdrop = drawer ? $("[data-close-cart]", drawer) : null;
  const clearBtn = $("[data-clear-cart]");
  const checkoutBtn = $("[data-checkout]");
  if (!drawer) return;

  let lastFocus = null;

  const open = () => {
    lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    drawer.dataset.open = "true";
    drawer.setAttribute("aria-hidden", "false");
    updateCartUI(cartState);
    window.setTimeout(() => {
      const focusTarget = $("[data-close-cart-btn]") || drawer;
      if (focusTarget instanceof HTMLElement) focusTarget.focus();
    }, 0);
  };

  const close = () => {
    drawer.dataset.open = "false";
    drawer.setAttribute("aria-hidden", "true");
    if (lastFocus) lastFocus.focus();
  };

  openers.forEach((b) => b.addEventListener("click", open));
  if (closeBtn) closeBtn.addEventListener("click", close);
  if (backdrop) backdrop.addEventListener("click", close);

  document.addEventListener("keydown", (e) => {
    if (drawer.dataset.open !== "true") return;
    if (e.key === "Escape") close();
  });

  drawer.addEventListener("click", (e) => {
    const t = e.target;
    if (!(t instanceof HTMLElement)) return;
    const rem = t.closest("[data-remove]");
    const inc = t.closest("[data-inc]");
    const dec = t.closest("[data-dec]");
    if (rem) removeFromCart(cartState, rem.getAttribute("data-remove"));
    if (inc) bumpQty(cartState, inc.getAttribute("data-inc"), +1);
    if (dec) bumpQty(cartState, dec.getAttribute("data-dec"), -1);
  });

  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      clearCart(cartState);
      toast("Cart cleared.");
    });
  }

  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", () => {
      const total = money(cartSubtotal(cartState.cart));
      if (!cartState.cart.length) {
        toast("Your cart is empty.");
        return;
      }
      toast(`Checkout (demo): ${total}`);
    });
  }

  cartState.openCart = open;
  cartState.closeCart = close;
}

function openProductModal(productId, cartState) {
  const dlg = $("[data-product-modal]");
  if (!(dlg instanceof HTMLDialogElement)) return;
  const p = PRODUCTS.find((x) => x.id === productId);
  if (!p) return;

  const media = $("[data-modal-media]", dlg);
  const pill = $("[data-modal-pill]", dlg);
  const title = $("[data-modal-title]", dlg);
  const desc = $("[data-modal-desc]", dlg);
  const price = $("[data-modal-price]", dlg);
  const stock = $("[data-modal-stock]", dlg);
  const size = $("[data-modal-size]", dlg);
  const qty = $("[data-modal-qty]", dlg);
  const details = $("[data-modal-details]", dlg);
  const add = $("[data-modal-add]", dlg);
  const buy = $("[data-modal-buy]", dlg);

  media.style.background = buildGrad(p.placeholder);
  pill.textContent = p.badge || "Featured";
  title.textContent = p.name;
  desc.textContent = p.desc;
  price.textContent = money(p.price);
  stock.textContent = p.stock > 0 ? "In stock" : "Sold out";

  size.innerHTML = "";
  p.sizes.forEach((s) => {
    const opt = document.createElement("option");
    opt.value = s;
    opt.textContent = s;
    size.appendChild(opt);
  });
  qty.value = "1";

  details.innerHTML = "";
  (p.details || []).forEach((d) => {
    const li = document.createElement("li");
    li.textContent = d;
    details.appendChild(li);
  });

  const onAdd = () => {
    if (p.stock <= 0) {
      toast("This item is sold out.");
      return;
    }
    addToCart(cartState, p, size.value, qty.value);
    toast("Added to cart.");
  };
  const onBuy = () => {
    onAdd();
    if (cartState.openCart) cartState.openCart();
  };

  add.onclick = onAdd;
  buy.onclick = onBuy;

  dlg.showModal();
}

function initSizeGuide() {
  const dlg = $("[data-size-modal]");
  if (!(dlg instanceof HTMLDialogElement)) return;
  $$("[data-open-size-guide]").forEach((b) => b.addEventListener("click", () => dlg.showModal()));
}

function initEvents() {
  document.addEventListener("click", (e) => {
    const t = e.target;
    if (!(t instanceof HTMLElement)) return;
    const rsvp = t.closest("[data-rsvp]");
    const remind = t.closest("[data-remind]");
    if (rsvp) toast(`RSVP saved (demo): ${rsvp.getAttribute("data-rsvp")}`);
    if (remind) toast(`Reminder added (demo): ${remind.getAttribute("data-remind")}`);
  });
}

function initNewsletter() {
  const form = $("[data-newsletter]");
  const note = $("[data-newsletter-note]");
  if (!form || !note) return;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const email = String(fd.get("email") || "").trim();
    if (!email || !email.includes("@")) {
      note.textContent = "Please enter a valid email.";
      return;
    }
    note.textContent = "You’re in. Early access details will be sent before the drop.";
    form.reset();
    toast("Subscribed.");
  });
}

function initYear() {
  const y = $("[data-year]");
  if (y) y.textContent = String(new Date().getFullYear());
}

function main() {
  applyPlaceholders();
  initReveal();
  initHeaderElevate();
  initNav();
  initActiveNav();
  initSmoothScroll();
  initSlider();
  initSizeGuide();
  initEvents();
  initNewsletter();
  initYear();

  const cartState = { cart: loadCart(), openCart: null, closeCart: null };
  initCartDrawer(cartState);
  updateCartUI(cartState);
  initCatalog(cartState);
}

main();

