// --- 1. CONFIG TELEGRAM ---
const TELEGRAM_BOT_TOKEN = "9185595607:AAFcQQ3NPus4zHj3y4LsLI-Rm9nbtqfFrtk";
const TELEGRAM_CHAT_ID = "-1005917510607";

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

// --- 4. APPEL SERVEUR / ADDITION (TELEGRAM + ANTI-SPAM) ---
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

async function sendTelegramAlert(actionText, button, defaultLabel) {
  const time = new Date().toLocaleTimeString("fr-TN", { hour: "2-digit", minute: "2-digit" });
  const message = `🔔 *Table ${tableNumber}*\nAction : ${actionText}\nHeure : ${time}`;

  button.disabled = true;
  button.textContent = "Envoi...";

  try {
    const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text: message,
        parse_mode: "Markdown",
      }),
    });

    if (!res.ok) throw new Error("Erreur Telegram");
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

callBtn.addEventListener("click", () =>
  sendTelegramAlert("Appelle le serveur", callBtn, "🔔 Appeler le serveur")
);

billBtn.addEventListener("click", () =>
  sendTelegramAlert("Demande l'addition", billBtn, "💳 L'addition")
);