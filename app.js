const products = [
  { id: 1, name: "The Sunday Shirt", category: "Women", type: "Easy layers", price: 1290, colour: "sand", image: "fashion-01.webp", tag: "New in" },
  { id: 2, name: "Studio Knit Tee", category: "Men", type: "Daily uniform", price: 890, colour: "dark", image: "fashion-02.webp", tag: "Bestseller" },
  { id: 3, name: "The Soft Form Set", category: "Women", type: "Made to move", price: 1890, colour: "rose", image: "fashion-03.webp", tag: "Just landed" },
  { id: 4, name: "Weekend Denim", category: "Men", type: "Off-duty edit", price: 2190, colour: "blue", image: "fashion-04.webp", tag: "New in" },
  { id: 5, name: "Cloudline Layer", category: "Women", type: "Lightweight layers", price: 2490, colour: "sand", image: "fashion-05.webp", tag: "Easy favourite" },
  { id: 6, name: "Everyday Classic", category: "Men", type: "The good basics", price: 1490, colour: "dark", image: "fashion-06.webp", tag: "New in" },
  { id: 7, name: "After Hours Dress", category: "Women", type: "Made for plans", price: 2790, colour: "rose", image: "fashion-07.webp", tag: "A little extra" },
  { id: 8, name: "The Easy Pair", category: "Shoes", type: "Walk everywhere", price: 1990, colour: "sand", image: "fashion-08.webp", tag: "Bestseller" },
  { id: 9, name: "On the Move", category: "Shoes", type: "Everyday comfort", price: 2390, colour: "blue", image: "fashion-09.webp", tag: "Just landed" },
  { id: 10, name: "Soft Structure Coat", category: "Women", type: "The finishing touch", price: 3290, colour: "dark", image: "fashion-10.webp", tag: "Small run" },
];

const productGrid = document.querySelector("#product-grid");
const emptyState = document.querySelector("#empty-state");
const searchInput = document.querySelector("#search");
const sortSelect = document.querySelector("#sort");
const bagDialog = document.querySelector("#bag-dialog");
const bagItems = document.querySelector("#bag-items");
const bagCount = document.querySelector("#bag-count");
const savedCount = document.querySelector("#saved-count");
const toast = document.querySelector("#toast");
let activeCategory = "All";
const saved = new Set();
const cart = new Map();
let toastTimer;

const money = value => `INR ${value.toLocaleString("en-IN")}`;

function visibleProducts() {
  const query = searchInput.value.trim().toLowerCase();
  let list = products.filter(product => {
    const matchesCategory = activeCategory === "All" ||
      (activeCategory === "Saved" ? saved.has(product.id) : product.category === activeCategory);
    const matchesSearch = `${product.name} ${product.category} ${product.type}`.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });
  if (sortSelect.value === "price-low") list = [...list].sort((a, b) => a.price - b.price);
  if (sortSelect.value === "price-high") list = [...list].sort((a, b) => b.price - a.price);
  return list;
}

function renderProducts() {
  const list = visibleProducts();
  emptyState.hidden = list.length > 0;
  productGrid.innerHTML = list.map((product, index) => `
    <article class="product-card" style="animation-delay:${Math.min(index * 35, 210)}ms">
      <div class="product-image-wrap">
        <img class="product-image" src="assets/${product.image}" alt="${product.name} - ${product.category.toLowerCase()} fashion look" loading="lazy" />
        <span class="product-tag">${product.tag}</span>
        <button class="favorite-button" type="button" data-save="${product.id}" aria-label="${saved.has(product.id) ? "Remove" : "Save"} ${product.name}" aria-pressed="${saved.has(product.id)}">${saved.has(product.id) ? "♥" : "♡"}</button>
      </div>
      <div class="product-meta">
        <div><p class="product-type">${product.type}</p><h3 class="product-name">${product.name}</h3></div>
        <p class="product-price">${money(product.price)}</p>
      </div>
      <div class="product-actions"><span class="product-colour"><i class="colour-dot ${product.colour}"></i> Easy neutrals</span><button class="add-button" type="button" data-add="${product.id}">Add to bag +</button></div>
    </article>
  `).join("");
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 1900);
}

function renderCart() {
  const rows = [...cart.entries()];
  const totalQuantity = rows.reduce((sum, [, quantity]) => sum + quantity, 0);
  const subtotal = rows.reduce((sum, [id, quantity]) => sum + products.find(product => product.id === id).price * quantity, 0);
  bagCount.textContent = totalQuantity;
  document.querySelector("#bag-title-count").textContent = `(${totalQuantity})`;
  document.querySelector("#bag-subtotal").textContent = money(subtotal);
  if (!rows.length) {
    bagItems.innerHTML = '<p class="bag-empty">Your bag is taking a little breather.<br />Add a favourite to get started.</p>';
    return;
  }
  bagItems.innerHTML = rows.map(([id, quantity]) => {
    const product = products.find(item => item.id === id);
    return `<article class="bag-row">
      <img src="assets/${product.image}" alt="" />
      <div><h3>${product.name}</h3><p>${product.type}</p><strong>${money(product.price)}</strong>
        <div class="quantity-control"><button type="button" data-quantity="${id}" data-step="-1" aria-label="Remove one ${product.name}">−</button><span>${quantity}</span><button type="button" data-quantity="${id}" data-step="1" aria-label="Add one ${product.name}">+</button></div>
      </div>
      <button class="remove-button" type="button" data-remove="${id}">Remove</button>
    </article>`;
  }).join("");
}

document.querySelectorAll(".filter-chip").forEach(button => button.addEventListener("click", () => {
  activeCategory = button.dataset.category;
  document.querySelectorAll(".filter-chip").forEach(chip => chip.classList.toggle("active", chip === button));
  renderProducts();
}));

document.querySelectorAll("[data-nav-category]").forEach(link => link.addEventListener("click", () => {
  activeCategory = link.dataset.navCategory;
  document.querySelectorAll(".filter-chip").forEach(chip => chip.classList.toggle("active", chip.dataset.category === activeCategory));
  renderProducts();
}));

searchInput.addEventListener("input", renderProducts);
sortSelect.addEventListener("change", renderProducts);

productGrid.addEventListener("click", event => {
  const saveButton = event.target.closest("[data-save]");
  if (saveButton) {
    const id = Number(saveButton.dataset.save);
    if (saved.has(id)) saved.delete(id); else saved.add(id);
    savedCount.textContent = saved.size;
    renderProducts();
    return;
  }
  const addButton = event.target.closest("[data-add]");
  if (addButton) {
    const id = Number(addButton.dataset.add);
    cart.set(id, (cart.get(id) || 0) + 1);
    renderCart();
    showToast(`${products.find(product => product.id === id).name} added to your bag`);
  }
});

document.querySelector("#bag-open").addEventListener("click", () => bagDialog.showModal());
document.querySelector("#bag-close").addEventListener("click", () => bagDialog.close());
bagDialog.addEventListener("click", event => {
  if (event.target === bagDialog) bagDialog.close();
  const quantityButton = event.target.closest("[data-quantity]");
  if (quantityButton) {
    const id = Number(quantityButton.dataset.quantity);
    const next = (cart.get(id) || 0) + Number(quantityButton.dataset.step);
    if (next <= 0) cart.delete(id); else cart.set(id, next);
    renderCart();
  }
  const removeButton = event.target.closest("[data-remove]");
  if (removeButton) {
    cart.delete(Number(removeButton.dataset.remove));
    renderCart();
  }
});

document.querySelector("#checkout").addEventListener("click", () => showToast("This storefront demo has no live checkout"));
document.querySelector("#newsletter-form").addEventListener("submit", event => {
  event.preventDefault();
  showToast("Thanks for stopping by - this is a demo form");
  event.currentTarget.reset();
});

document.querySelector("#all-count").textContent = products.length;
savedCount.textContent = saved.size;
renderProducts();
renderCart();
