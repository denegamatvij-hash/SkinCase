
let coins = Number(localStorage.getItem("skincase_coins")) || 2500;
let rewardClaimed = localStorage.getItem("skincase_reward") === "true";

let inventory = JSON.parse(
  localStorage.getItem("skincase_inventory") || "[]"
);

let isOpeningCase = false;
let currentCollectionFilter = "all";

const rarityNames = {
  "mil-spec": "Mil-Spec",
  restricted: "Restricted",
  classified: "Classified",
  covert: "Covert"
};

// Каталог предметів
const caseRewards = {
  starter: {
    name: "Starter Case",
    price: 100,
    items: [
      
        {
  name: "AK-47 | Slate",
  rarity: "mil-spec",
  price: 150,
  icon: "🔫",
  image: "https://i.postimg.cc/hPWf6VRz/i0Co-Z81Ui0m-9Kwl-BY1L-18myu-Guq1wfh-WSa-Zg-Mtty-Vf-Pa-ERSR0Wqmu7LAoc-GIGz3Uql-XOLrx-M-v-MGm-W8VNxu5.png"
},

      { name: "Glock-18 | Vogue", rarity: "restricted", price: 220, icon: "🔫" },
      { name: "MP9 | Food Chain", rarity: "classified", price: 350, icon: "🔫" },
      { name: "M4A1-S | Decimator", rarity: "restricted", price: 240, icon: "🔫" },
      { name: "AWP | Atheris", rarity: "restricted", price: 250, icon: "🎯" },
      { name: "USP-S | Cortex", rarity: "classified", price: 380, icon: "🔫" },
      { name: "AK-47 | Asiimov", rarity: "covert", price: 700, icon: "🔫" },
      { name: "AWP | Hyper Beast", rarity: "covert", price: 900, icon: "🎯" }
    ]
  },

  premium: {
    name: "Premium Case",
    price: 250,
    items: [
      { name: "AWP | Atheris", rarity: "mil-spec", price: 250, icon: "🎯" },
      { name: "AK-47 | Neon Rider", rarity: "restricted", price: 400, icon: "🔫" },
      { name: "M4A4 | Neo-Noir", rarity: "restricted", price: 450, icon: "🔫" },
      { name: "USP-S | Kill Confirmed", rarity: "classified", price: 650, icon: "🔫" },
      { name: "AWP | Hyper Beast", rarity: "classified", price: 750, icon: "🎯" },
      { name: "AK-47 | Bloodsport", rarity: "classified", price: 800, icon: "🔫" },
      { name: "M4A1-S | Printstream", rarity: "covert", price: 1100, icon: "🔫" },
      { name: "AWP | Dragon Lore", rarity: "covert", price: 1800, icon: "🎯" }
    ]
  },

  gift: {
    name: "Gift Case",
    price: 150,
    items: [
      { name: "Telegram Teddy Bear", rarity: "mil-spec", price: 100, icon: "🧸" },
      { name: "Golden Gift", rarity: "mil-spec", price: 130, icon: "🎁" },
      { name: "Silver Gift", rarity: "restricted", price: 180, icon: "🎁" },
      { name: "Crystal Bear", rarity: "restricted", price: 220, icon: "🐻" },
      { name: "Diamond Gift", rarity: "classified", price: 350, icon: "💎" },
      { name: "Golden Teddy", rarity: "classified", price: 400, icon: "🧸" },
      { name: "Royal Gift", rarity: "covert", price: 650, icon: "👑" },
      { name: "Legendary Bear", rarity: "covert", price: 900, icon: "🐻" }
    ]
  },

  collectible: {
    name: "Collectible Case",
    price: 400,
    items: [
      { name: "Bronze Collectible", rarity: "mil-spec", price: 200, icon: "🏆" },
      { name: "Silver Collectible", rarity: "restricted", price: 300, icon: "🥈" },
      { name: "Golden Collectible", rarity: "restricted", price: 400, icon: "🥇" },
      { name: "Crystal Trophy", rarity: "classified", price: 550, icon: "💎" },
      { name: "Royal Trophy", rarity: "classified", price: 700, icon: "👑" },
      { name: "Diamond Trophy", rarity: "classified", price: 850, icon: "💎" },
      { name: "Legendary Trophy", rarity: "covert", price: 1200, icon: "🏆" },
      { name: "Golden Crown", rarity: "covert", price: 1600, icon: "👑" }
    ]
  }
};

// Оновлення балансу
function updateBalance() {
  document.getElementById("coins").textContent = coins;
  localStorage.setItem("skincase_coins", coins);

  const profileCoins = document.getElementById("profile-coins");
  if (profileCoins) profileCoins.textContent = coins;
}

// Щоденна нагорода
function dailyReward() {
  if (rewardClaimed) {
    alert("Ти вже отримав нагороду!");
    return;
  }

  coins += 100;
  rewardClaimed = true;

  localStorage.setItem("skincase_reward", "true");

  updateBalance();

  document.getElementById("reward").textContent =
    "Нагороду отримано ✓";

  alert("Ти отримав 100 SC!");
}

// Інвентар
function saveInventory() {
  localStorage.setItem(
    "skincase_inventory",
    JSON.stringify(inventory)
  );
}

function renderInventory() {
  const area = document.getElementById("inventory");
  if (!area) return;

  if (inventory.length === 0) {
    area.innerHTML = "<p>Тут поки немає предметів</p>";
    return;
  }

  area.innerHTML = inventory.map((item, index) => `
    <div class="inventory-item ${item.rarity}">
      <div class="item-icon">
  ${item.image
    ? `<img src="${item.image}" alt="${item.name}">`
    : item.icon}
</div>
      <h4>${item.name}</h4>
      <p class="rarity-name">${rarityNames[item.rarity]}</p>
      <p>${item.price} SC</p>
      <button onclick="sellItem(${index})">Продати</button>
    </div>
  `).join("");
}

// Випадковий предмет
function getRandomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

// Відкриття кейса
function openCase(type) {
  if (isOpeningCase) return;

  const selectedCase = caseRewards[type];
  if (!selectedCase) return;

  if (coins < selectedCase.price) {
    alert("Недостатньо SC!");
    return;
  }

  coins -= selectedCase.price;
  updateBalance();

  isOpeningCase = true;

  const result = document.getElementById("case-result");
  if (!result) {
    isOpeningCase = false;
    return;
  }

  const rouletteItems = [];

  for (let i = 0; i < 24; i++) {
    rouletteItems.push(getRandomItem(selectedCase.items));
  }

  const winnerIndex = 19;
  const winner = getRandomItem(selectedCase.items);

  rouletteItems[winnerIndex] = winner;

  result.className = "case-result show";

  result.innerHTML = `
    <h3>🎰 Відкриття ${selectedCase.name}</h3>
    <div class="roulette" id="roulette">
      <div class="roulette-marker"></div>
      <div class="roulette-track" id="roulette-track">
        ${rouletteItems.map((item, index) => `
          <div class="roulette-card ${item.rarity}"
               data-index="${index}">
            <div class="roulette-icon">
  ${item.image
    ? `<img src="${item.image}" alt="${item.name}">`
    : item.icon}
</div>
            <small>${item.name}</small>
          </div>
        `).join("")}
      </div>
    </div>
    <p>Відкриваємо кейс...</p>
  `;

  result.scrollIntoView({
    behavior: "smooth",
    block: "center"
  });

  const track = document.getElementById("roulette-track");
  const roulette = document.getElementById("roulette");

  const cardWidth = 110;
  const gap = 8;
  const step = cardWidth + gap;

  const targetPosition =
    roulette.clientWidth / 2 -
    (winnerIndex * step + cardWidth / 2);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      track.style.transition =
        "transform 5s cubic-bezier(0.12, 0.65, 0.12, 1)";

      track.style.transform =
        `translateX(${targetPosition}px)`;
    });
  });

  setTimeout(() => {
    inventory.push({ ...winner });

    saveInventory();
    renderInventory();
    renderCollection();

    const winningCard = track.querySelector(
      `[data-index="${winnerIndex}"]`
    );

    if (winningCard) winningCard.classList.add("winner");

    result.innerHTML += `
      <h3>🎉 ТИ ОТРИМАВ!</h3>
      <div class="case-reveal-icon">
  ${winner.image
    ? `<img src="${winner.image}" alt="${winner.name}">`
    : winner.icon}
</div>
      <div class="case-reveal-name">${winner.name}</div>
      <div class="case-reveal-rarity">
        ${rarityNames[winner.rarity]}
      </div>
      <p>Вартість: ${winner.price} SC</p>
      <p>Предмет додано до інвентаря!</p>
    `;

    isOpeningCase = false;
  }, 5300);
}

// Продаж предмета
function sellItem(index) {
  const item = inventory[index];
  if (!item) return;

  if (!confirm(
    `Продати ${item.name} за ${item.price} SC?`
  )) return;

  coins += item.price;
  inventory.splice(index, 1);

  updateBalance();
  saveInventory();
  renderInventory();
  renderCollection();

  alert(`Предмет продано! +${item.price} SC`);
}

// Колекції
function filterCollection(rarity) {
  currentCollectionFilter = rarity;
  renderCollection();
}

function renderCollection() {
  const area = document.getElementById("collection-list");
  if (!area) return;

  const allItems = Object.values(caseRewards)
    .flatMap(c => c.items);

  const uniqueItems = [
    ...new Map(allItems.map(item => [item.name, item])).values()
  ];

  const filtered = currentCollectionFilter === "all"
    ? uniqueItems
    : uniqueItems.filter(
        item => item.rarity === currentCollectionFilter
      );

  area.innerHTML = filtered.map(item => {
    const owned = inventory.some(
      inv => inv.name === item.name
    );

    return `
      <div class="inventory-item ${item.rarity}">
        <div class="item-icon">${item.icon}</div>
        <h4>${item.name}</h4>
        <p class="rarity-name">${rarityNames[item.rarity]}</p>
        <p>${item.price} SC</p>
        <p class="collection-status">
          ${owned ? "✓ Є в інвентарі" : "🔒 Ще не отримано"}
        </p>
      </div>
    `;
  }).join("");
}

// Навігація
function showProfile() {
  updateBalance();
  document.getElementById("profile-section")
    .scrollIntoView({ behavior: "smooth" });
}

function showHistory() {
  document.getElementById("history-section")
    .scrollIntoView({ behavior: "smooth" });
}

function showInventory() {
  document.getElementById("inventory-section")
    .scrollIntoView({ behavior: "smooth" });
}

function showMessage(section) {
  alert("Розділ: " + section + " — скоро буде доступний!");
}

// Початкове завантаження
if (rewardClaimed) {
  const reward = document.getElementById("reward");
  if (reward) reward.textContent = "Нагороду отримано ✓";
}

updateBalance();
renderInventory();
renderCollection();
