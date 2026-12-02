
const ADMIN_PASSWORD = "Blueshop1405";

let products = JSON.parse(localStorage.getItem("blueProducts") || "[]");
let cart = JSON.parse(localStorage.getItem("blueCart") || "[]");
let currentCategory = "all";
let editingId = null;
let isAdmin = false;

function saveData() {
  localStorage.setItem("blueProducts", JSON.stringify(products));
}

function setCategory(category) {
  currentCategory = category;
  renderProducts();
}

function renderProducts() {
  const grid = document.getElementById("productsGrid");
  const search = document.getElementById("search").value.trim().toLowerCase();

  const filtered = products.filter(p =>
    (currentCategory === "all" || p.category === currentCategory) &&
    p.name.toLowerCase().includes(search)
  );

  grid.innerHTML = filtered.length ? filtered.map(p => `
    <div class="product-card">
      ${p.image ? `<img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}">` : ""}
      <h3>${escapeHTML(p.name)}</h3>
      <p>${escapeHTML(p.description || "")}</p>
      <strong>${Number(p.price).toLocaleString("fa-IR")} تومان</strong>
      <br><br>
      <button onclick="addToCart(${p.id})">افزودن به سبد خرید</button>
    </div>
  `).join("") : "<p>هنوز محصولی ثبت نشده است.</p>";
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;",
    '"': "&quot;", "'": "&#39;"
  })[char]);
}

function addToCart(id) {
  const product = products.find(p => p.id === id);
  if (!product) return;

  const item = cart.find(p => p.id === id);
  if (item) item.quantity++;
  else cart.push({ id, quantity: 1 });

  localStorage.setItem("blueCart", JSON.stringify(cart));
  renderCart();
  alert("به سبد خرید اضافه شد 💙");
}

function renderCart() {
  document.getElementById("cartCount").textContent =
    cart.reduce((sum, p) => sum + p.quantity, 0).toLocaleString("fa-IR");

  const items = document.getElementById("cartItems");
  let total = 0;

  items.innerHTML = cart.map(item => {
    const p = products.find(product => product.id === item.id);
    if (!p) return "";

    total += p.price * item.quantity;

    return `
      <div class="admin-item">
        <b>${escapeHTML(p.name)}</b>
        <p>${item.quantity} عدد</p>
        <button onclick="changeQuantity(${p.id}, -1)">−</button>
        <button onclick="changeQuantity(${p.id}, 1)">+</button>
        <button class="danger" onclick="removeFromCart(${p.id})">حذف</button>
      </div>
    `;
  }).join("") || "<p>سبد خرید خالی است.</p>";

  document.getElementById("cartTotal").textContent =
    "مجموع: " + total.toLocaleString("fa-IR") + " تومان";
}

function changeQuantity(id, amount) {
  const item = cart.find(p => p.id === id);
  if (!item) return;

  item.quantity += amount;
  if (item.quantity <= 0) cart = cart.filter(p => p.id !== id);

  localStorage.setItem("blueCart", JSON.stringify(cart));
  renderCart();
}

function removeFromCart(id) {
  cart = cart.filter(p => p.id !== id);
  localStorage.setItem("blueCart", JSON.stringify(cart));
  renderCart();
}

function toggleCart() {
  const panel = document.getElementById("cartPanel");
  panel.style.display = panel.style.display === "flex" ? "none" : "flex";
  renderCart();
}

function orderNow() {
  if (!cart.length) {
    alert("سبد خرید خالی است!");
    return;
  }

  document.getElementById("cartPanel").style.display = "none";
  document.getElementById("orderModal").style.display = "flex";
}

function closeOrder() {
  document.getElementById("orderModal").style.display = "none";
}

function openAdmin() {
  document.getElementById("adminModal").style.display = "flex";
  document.getElementById("adminLogin").hidden = false;
  document.getElementById("adminPanel").hidden = !isAdmin;
}

function closeAdmin() {
  document.getElementById("adminModal").style.display = "none";
}

function loginAdmin() {
  const password = document.getElementById("adminPassword").value;

  if (password === ADMIN_PASSWORD) {
    isAdmin = true;
    document.getElementById("adminLogin").hidden = true;
    document.getElementById("adminPanel").hidden = false;
    renderAdminProducts();
  } else {
    alert("رمز اشتباه است!");
  }
}

function logoutAdmin() {
  isAdmin = false;
  editingId = null;
  document.getElementById("adminPanel").hidden = true;
  document.getElementById("adminLogin").hidden = false;
  document.getElementById("adminPassword").value = "";
  cancelEdit();
}

function saveProduct() {
  if (!isAdmin) return;

  const name = document.getElementById("productName").value.trim();
  const category = document.getElementById("productCategory").value;
  const price = Number(document.getElementById("productPrice").value);
  const image = document.getElementById("productImage").value.trim();
  const description = document.getElementById("productDescription").value.trim();

  if (!name || !Number.isFinite(price) || price < 0) {
    alert("نام و قیمت معتبر وارد کن.");
    return;
  }

  if (editingId !== null) {
    const product = products.find(p => p.id === editingId);
    if (product) Object.assign(product, { name, category, price, image, description });
  } else {
    products.push({
      id: Date.now(),
      name, category, price, image, description
    });
  }

  saveData();
  cancelEdit();
  renderProducts();
  renderAdminProducts();
  alert("محصول ذخیره شد 💙");
}

function renderAdminProducts() {
  const search = document.getElementById("adminSearch").value.trim().toLowerCase();
  const list = document.getElementById("adminProducts");

  const filtered = products.filter(p => p.name.toLowerCase().includes(search));

  list.innerHTML = filtered.map(p => `
    <div class="admin-item">
      <b>${escapeHTML(p.name)}</b>
      <p>${Number(p.price).toLocaleString("fa-IR")} تومان</p>
      <button onclick="editProduct(${p.id})">ویرایش</button>
      <button class="danger" onclick="deleteProduct(${p.id})">حذف</button>
    </div>
  `).join("") || "<p>محصولی پیدا نشد.</p>";
}

function editProduct(id) {
  const p = products.find(product => product.id === id);
  if (!p || !isAdmin) return;

  editingId = id;
  document.getElementById("productName").value = p.name;
  document.getElementById("productCategory").value = p.category;
  document.getElementById("productPrice").value = p.price;
  document.getElementById("productImage").value = p.image || "";
  document.getElementById("productDescription").value = p.description || "";
}

function deleteProduct(id) {
  if (!isAdmin || !confirm("این محصول حذف شود؟")) return;

  products = products.filter(p => p.id !== id);
  cart = cart.filter(p => p.id !== id);

  saveData();
  localStorage.setItem("blueCart", JSON.stringify(cart));
  renderProducts();
  renderCart();
  renderAdminProducts();
}

function cancelEdit() {
  editingId = null;
  ["productName", "productPrice", "productImage", "productDescription"]
    .forEach(id => document.getElementById(id).value = "");

  document.getElementById("productCategory").value = "bracelet";
}

const music = document.getElementById("music");

function toggleMusic() {
  const button = document.getElementById("musicButton");

  if (music.paused) {
    music.play().then(() => {
      button.textContent = "❚❚ توقف موسیقی";
    }).catch(() => alert("فایل موسیقی پیدا نشد یا قابل پخش نیست."));
  } else {
    music.pause();
    button.textContent = "▶ پخش موسیقی";
  }
}

document.getElementById("volume").addEventListener("input", e => {
  music.volume = Number(e.target.value);
});

music.volume = 0.5;

renderProducts();
renderCart();
