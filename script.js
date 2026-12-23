// --- 1. CONFIG WORKER (CLOUDFLARE) ---
const WORKER_URL = "https://resto.hatemhasni577.workers.dev";

// --- 2. TABLE NUMBER FROM URL (?table=5) ---
const params = new URLSearchParams(window.location.search);
const tableNumber = params.get("table") || "Inconnue";
document.getElementById("table-display").textContent = `Table ${tableNumber}`;

// --- 3. MENU DATA ---
const menuItems = [
  { name: "Salade César", desc: "Poulet grillé, parmesan, croûtons", price: "14 DT", category: "Entrées" },
  { name: "Brik à l'œuf", desc: "Thon, câpres, persil", price: "6 DT", category: "Entrées" },
  { name: "Pizza Margherita", desc: "Tomate, mozzarella, basilic", price: "18 DT", category: "Plats" },
  { name: "Escalope Grillée", desc: "Avec frites et légumes sautés", price: "22 DT", category: "Plats" },
  { name: "Tiramisu", desc: "Café, mascarpone", price: "10 DT", category: "Desserts" },
  { name: "Eau 1L", desc: "Plate ou gazeuse", price: "3 DT", category: "Boissons" },
];

const categoriesEl = document.getElementById("categories");
const menuListEl = document.getElementById("menu-list");
const categories = ["Tous", ...new Set(menuItems.map(item => item.category))];

function renderCategories(activeCat) {
  categoriesEl.innerHTML = categories
    .map(
      cat =>
        `<button class="cat-btn ${cat === activeCat ? "active" : ""}" data-cat="${cat}">${cat}</button>`
    )
    .join("");

  categoriesEl.querySelectorAll(".cat-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      renderCategories(btn.dataset.cat);
      renderMenu(btn.dataset.cat);
    });
  });
}

function renderMenu(filter) {
  const filtered = filter === "Tous" ? menuItems : menuItems.filter(i => i.category === filter);
  menuListEl.innerHTML = filtered
    .map(
      item => `
      <div class="menu-item">
        <div class="item-info">
          <h3>${item.name}</h3>
          <p>${item.desc}</p>
        </div>
        <div class="item-price">${item.price}</div>
      </div>`
    )
    .join("");
}

renderCategories("Tous");
renderMenu("Tous");

// --- 4. APPEL SERVEUR / ADDITION (WORKER + ANTI-SPAM) ---
const callBtn = document.getElementById("call-btn");
const billBtn = document.getElementById("bill-btn");
const statusMsg = document.getElementById("status-msg");

function showStatus(text) {
  statusMsg.textContent = text;
  statusMsg.style.display = "block";
  setTimeout(() => {
    statusMsg.style.display = "none";
  }, 4000);
}

async function sendAlert(actionType, button, defaultLabel) {
  button.disabled = true;
  button.textContent = "Envoi...";

  try {
    const res = await fetch(WORKER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        table: tableNumber,
        action: actionType,
      }),
    });

    if (!res.ok) throw new Error("Erreur Worker");
    showStatus("Serveur prévenu !");
    button.textContent = "Envoyé ✓";
  } catch (err) {
    showStatus("Erreur d'envoi, réessayez.");
    button.textContent = defaultLabel;
    button.disabled = false;
    return;
  }

  // Anti-spam : cooldown 60 secondes
  setTimeout(() => {
    button.disabled = false;
    button.textContent = defaultLabel;
  }, 60000);
}

if (callBtn) {
  callBtn.addEventListener("click", () =>
    sendAlert("call", callBtn, "🔔 Appeler le serveur")
  );
}

if (billBtn) {
  billBtn.addEventListener("click", () =>
    sendAlert("bill", billBtn, "💳 L'addition")
  );
}
billBtn.addEventListener("click", () =>
  sendTelegramAlert("Demande l'addition", billBtn, "💳 L'addition")
);
