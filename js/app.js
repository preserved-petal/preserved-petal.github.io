// ============================================================
// Preserved Petals — front-end logic
// Order list persisted in localStorage; checkout hands off to WhatsApp.
// ============================================================
(function () {
  "use strict";

  const WHATSAPP_NUMBER = "919448482206"; // country code + number, no +/spaces
  const STORAGE_KEY = "pp_order_list_v1";

  const productGrid = document.getElementById("productGrid");
  const filterRow = document.getElementById("filterRow");
  const cartCountEl = document.getElementById("cartCount");
  const orderItemsEl = document.getElementById("orderItems");
  const drawerEmpty = document.getElementById("drawerEmpty");
  const orderDrawer = document.getElementById("orderDrawer");
  const drawerOverlay = document.getElementById("drawerOverlay");
  const openCartBtn = document.getElementById("openCartBtn");
  const closeCartBtn = document.getElementById("closeCartBtn");
  const checkoutForm = document.getElementById("checkoutForm");
  const priceTable = document.getElementById("priceTable");
  const toastEl = document.getElementById("toast");
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCat = document.getElementById("lightboxCat");
  const lightboxTitle = document.getElementById("lightboxTitle");
  const lightboxPrice = document.getElementById("lightboxPrice");
  const lightboxAddBtn = document.getElementById("lightboxAddBtn");
  const lightboxClose = document.getElementById("lightboxClose");
  const copyUpiBtn = document.getElementById("copyUpiBtn");

  let cart = loadCart();
  let activeCategory = "all";
  let lightboxProductId = null;

  // ---------- storage ----------
  function loadCart() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }
  function saveCart() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch (e) {}
  }

  // ---------- render: filter chips ----------
  function renderChips() {
    CATEGORIES.forEach((c) => {
      const btn = document.createElement("button");
      btn.className = "chip";
      btn.dataset.cat = c.slug;
      btn.textContent = c.name;
      btn.addEventListener("click", () => setActiveCategory(c.slug));
      filterRow.appendChild(btn);
    });
    filterRow.querySelector('[data-cat="all"]').addEventListener("click", () => setActiveCategory("all"));
  }

  function setActiveCategory(slug) {
    activeCategory = slug;
    filterRow.querySelectorAll(".chip").forEach((c) => {
      c.classList.toggle("active", c.dataset.cat === slug);
    });
    renderGrid();
  }

  // ---------- render: product grid ----------
  function renderGrid() {
    productGrid.innerHTML = "";
    const list = activeCategory === "all" ? PRODUCTS : PRODUCTS.filter((p) => p.category === activeCategory);
    const frag = document.createDocumentFragment();
    list.forEach((p) => frag.appendChild(buildCard(p)));
    productGrid.appendChild(frag);
  }

  function buildCard(p) {
    const card = document.createElement("div");
    card.className = "card";
    card.dataset.id = p.id;

    const priceLabel = p.price ? p.price : "Price on request";

    card.innerHTML = `
      <div class="card-img-wrap">
        <span class="card-num">No. ${zeroPad(p.num, 3)}</span>
        <img src="${p.image}" alt="${escapeHtml(p.title)}" loading="lazy">
      </div>
      <div class="card-body">
        <p class="card-cat">${escapeHtml(p.categoryName)}</p>
        <p class="card-title">${escapeHtml(p.title)}</p>
        <div class="card-foot">
          <span class="card-price">${escapeHtml(priceLabel)}</span>
          <button class="add-btn" aria-label="Add ${escapeHtml(p.title)} to order" title="Add to order">+</button>
        </div>
      </div>
    `;

    card.querySelector(".card-img-wrap").addEventListener("click", () => openLightbox(p.id));
    card.querySelector(".card-title").addEventListener("click", () => openLightbox(p.id));
    const addBtn = card.querySelector(".add-btn");
    addBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      addToCart(p.id);
      flashAdded(addBtn);
    });

    return card;
  }

  function flashAdded(btn) {
    btn.classList.add("added");
    btn.textContent = "✓";
    setTimeout(() => { btn.classList.remove("added"); btn.textContent = "+"; }, 900);
  }

  // ---------- cart operations ----------
  function addToCart(id) {
    cart[id] = (cart[id] || 0) + 1;
    saveCart();
    renderCart();
    showToast("Added to your order slip");
  }
  function changeQty(id, delta) {
    if (!cart[id]) return;
    cart[id] += delta;
    if (cart[id] <= 0) delete cart[id];
    saveCart();
    renderCart();
  }
  function removeItem(id) {
    delete cart[id];
    saveCart();
    renderCart();
  }

  function cartTotalCount() {
    return Object.keys(cart).reduce((sum, k) => sum + cart[k], 0);
  }

  function renderCart() {
    cartCountEl.textContent = cartTotalCount();
    orderItemsEl.innerHTML = "";
    const ids = Object.keys(cart);
    drawerEmpty.style.display = ids.length ? "none" : "block";
    orderItemsEl.style.display = ids.length ? "flex" : "none";

    ids.forEach((id) => {
      const p = PRODUCTS.find((x) => x.id === id);
      if (!p) return;
      const li = document.createElement("li");
      li.className = "order-item";
      li.innerHTML = `
        <img src="${p.image}" alt="">
        <div class="oi-info">
          <p class="oi-cat">${escapeHtml(p.categoryName)}</p>
          <p class="oi-title">${escapeHtml(p.title)}</p>
          <div class="oi-controls">
            <button class="qty-btn" data-action="dec">&minus;</button>
            <span class="oi-qty">${cart[id]}</span>
            <button class="qty-btn" data-action="inc">+</button>
            <button class="oi-remove">Remove</button>
          </div>
        </div>
      `;
      li.querySelector('[data-action="inc"]').addEventListener("click", () => changeQty(id, 1));
      li.querySelector('[data-action="dec"]').addEventListener("click", () => changeQty(id, -1));
      li.querySelector(".oi-remove").addEventListener("click", () => removeItem(id));
      orderItemsEl.appendChild(li);
    });
  }

  // ---------- drawer open/close ----------
  function openDrawer() {
    orderDrawer.classList.add("open");
    drawerOverlay.classList.add("open");
    document.body.style.overflow = "hidden";
  }
  function closeDrawer() {
    orderDrawer.classList.remove("open");
    drawerOverlay.classList.remove("open");
    document.body.style.overflow = "";
  }
  openCartBtn.addEventListener("click", openDrawer);
  closeCartBtn.addEventListener("click", closeDrawer);
  drawerOverlay.addEventListener("click", closeDrawer);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { closeDrawer(); closeLightbox(); }
  });

  // ---------- checkout -> WhatsApp ----------
  checkoutForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const ids = Object.keys(cart);
    if (!ids.length) {
      showToast("Add at least one item to your order slip first");
      return;
    }
    const fd = new FormData(checkoutForm);
    const name = (fd.get("name") || "").trim();
    const phone = (fd.get("phone") || "").trim();
    const address = (fd.get("address") || "").trim();
    const notes = (fd.get("notes") || "").trim();

    let msg = `Hi Preserved Petals! I'd like to place an order.\n\n`;
    msg += `*Order List:*\n`;
    ids.forEach((id) => {
      const p = PRODUCTS.find((x) => x.id === id);
      if (!p) return;
      msg += `• ${p.title} (${p.categoryName}) x${cart[id]} — ${p.price || "price on request"}\n`;
    });
    msg += `\n*Name:* ${name}\n*WhatsApp:* ${phone}\n*Delivery address:* ${address}\n`;
    if (notes) msg += `*Notes:* ${notes}\n`;
    msg += `\nPlease confirm final pricing and delivery date. Thank you!`;

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
    window.open(url, "_blank", "noopener");
  });

  // ---------- lightbox ----------
  function openLightbox(id) {
    const p = PRODUCTS.find((x) => x.id === id);
    if (!p) return;
    lightboxProductId = id;
    lightboxImg.src = p.image;
    lightboxImg.alt = p.title;
    lightboxCat.textContent = p.categoryName;
    lightboxTitle.textContent = p.title;
    lightboxPrice.textContent = p.price || "Price on request — ask us on WhatsApp";
    lightbox.classList.add("open");
    document.body.style.overflow = "hidden";
  }
  function closeLightbox() {
    lightbox.classList.remove("open");
    document.body.style.overflow = "";
  }
  lightboxClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLightbox(); });
  lightboxAddBtn.addEventListener("click", () => {
    if (lightboxProductId) {
      addToCart(lightboxProductId);
      closeLightbox();
      openDrawer();
    }
  });

  // ---------- pricing table ----------
  function renderPriceTable() {
    const rows = CATEGORIES.filter((c) => c.price).map(
      (c) => `<tr><td class="p-name">${escapeHtml(c.name)}</td><td class="p-val">${escapeHtml(c.price)}</td></tr>`
    ).join("");
    priceTable.innerHTML = `
      <thead><tr><th>Product</th><th style="text-align:right">Starting price</th></tr></thead>
      <tbody>${rows}</tbody>
    `;
  }

  // ---------- misc ----------
  function showToast(text) {
    toastEl.textContent = text;
    toastEl.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toastEl.classList.remove("show"), 2200);
  }

  copyUpiBtn.addEventListener("click", () => {
    const upi = document.getElementById("upiId").textContent.trim();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(upi).then(() => showToast("UPI ID copied")).catch(() => {});
    } else {
      showToast("Copy this UPI ID: " + upi);
    }
  });

  function zeroPad(n, width) {
    let s = String(n);
    while (s.length < width) s = "0" + s;
    return s;
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (m) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[m]));
  }

  // ---------- header shadow on scroll ----------
  const header = document.getElementById("siteHeader");
  window.addEventListener("scroll", () => {
    header.style.boxShadow = window.scrollY > 8 ? "0 2px 10px rgba(24,36,23,0.08)" : "none";
  });

  // ---------- init ----------
  renderChips();
  renderGrid();
  renderCart();
  renderPriceTable();
})();
