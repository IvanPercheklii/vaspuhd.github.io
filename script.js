// ===== НАСТРОЙКИ =====
const SECRET_CODE = "2303";   // секретный код
const WELCOME_TIME = 3500;    // сколько мс показывать приветствие

// ===== переключение экранов =====
function showScreen(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
}

// ===== проверка кода =====
const codeInput = document.getElementById("code");
const errorBox = document.getElementById("error");
const lockCard = document.getElementById("lockCard");

function unlock() {
  if (codeInput.value.trim() === SECRET_CODE) {
    showScreen("welcome");
    setTimeout(() => showScreen("main"), WELCOME_TIME);
  } else {
    errorBox.textContent = "Неправильно, попробуй ещё 😿";
    lockCard.classList.remove("shake");
    void lockCard.offsetWidth;
    lockCard.classList.add("shake");
    codeInput.value = "";
  }
}
document.getElementById("enterBtn").addEventListener("click", unlock);
codeInput.addEventListener("keydown", e => { if (e.key === "Enter") unlock(); });

// ===== вкладки =====
const noBtn = document.getElementById("noBtn");

document.querySelectorAll(".tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
    document.querySelectorAll(".panel").forEach(p => p.classList.remove("active"));
    tab.classList.add("active");
    document.getElementById(tab.dataset.tab).classList.add("active");
    // убежавшую кнопку "Нет" показываем только на вкладке с письмом
    if (noBtn) noBtn.style.display = tab.dataset.tab === "letter" ? "" : "none";
  });
});

// ===== письмо + появление вопроса =====
const letterBody = document.getElementById("letterBody");
const question = document.getElementById("question");

document.getElementById("letterHead").addEventListener("click", () => {
  letterBody.classList.toggle("open");
  if (letterBody.classList.contains("open")) {
    setTimeout(() => question.classList.add("show"), 900);
  }
});

// ===== убегающая кнопка "Нет" =====
const yesBtn = document.getElementById("yesBtn");
const noTexts = ["Нет", "Точно? 🥺", "Подумай ещё", "Ну пожалуйста 🙏", "Не-а 😼", "Кнопка сломалась", "Попробуй «Да» 💗"];
let noCount = 0;
let yesScale = 1;

function runAway(e) {
  if (e) e.preventDefault();

  // при первом побеге переносим кнопку в body, чтобы она могла летать по всему экрану
  if (!noBtn.classList.contains("runaway")) {
    const r = noBtn.getBoundingClientRect();
    document.body.appendChild(noBtn);
    noBtn.classList.add("runaway");
    noBtn.style.left = r.left + "px";
    noBtn.style.top = r.top + "px";
  }

  noCount++;
  noBtn.textContent = noTexts[noCount % noTexts.length];

  requestAnimationFrame(() => {
    const pad = 20;
    const maxX = window.innerWidth - noBtn.offsetWidth - pad;
    const maxY = window.innerHeight - noBtn.offsetHeight - pad;
    noBtn.style.left = pad + Math.random() * (maxX - pad) + "px";
    noBtn.style.top = pad + Math.random() * (maxY - pad) + "px";
  });

  // кнопка "Да" растёт
  yesScale = Math.min(yesScale + 0.15, 2.2);
  yesBtn.style.transform = `scale(${yesScale})`;
}

noBtn.addEventListener("mouseenter", runAway);
noBtn.addEventListener("touchstart", runAway, { passive: false });
noBtn.addEventListener("click", runAway);

// ===== кнопка "Да" =====
yesBtn.addEventListener("click", () => {
  noBtn.remove();
  document.getElementById("yay").classList.add("show");
  for (let i = 0; i < 60; i++) {
    setTimeout(() => spawnHeart(true), i * 60);
  }
});

// ===== летящие сердечки =====
const hearts = ["💗", "💖", "💕", "🤍", "💞"];

function spawnHeart(front = false) {
  const h = document.createElement("span");
  h.className = "heart-float";
  h.textContent = hearts[Math.floor(Math.random() * hearts.length)];
  h.style.left = Math.random() * 100 + "vw";
  h.style.fontSize = 14 + Math.random() * 22 + "px";
  h.style.animationDuration = 5 + Math.random() * 6 + "s";
  if (front) h.style.zIndex = 300; // поверх экрана "Ура"
  document.body.appendChild(h);
  setTimeout(() => h.remove(), 12000);
}
setInterval(spawnHeart, 600);

// ===== КУПОНЫ =====
// Куда тебе придёт уведомление об активации:
//   "telegram" — она выберет тебя в списке чатов, текст уже будет вставлен
//   "whatsapp" — сразу откроется чат с тобой (номер укажи ниже)
//   ""         — без уведомления, только штамп
const MESSENGER = "telegram";
const WHATSAPP_PHONE = "48123456789"; // только цифры, с кодом страны, без +

const STORAGE_KEY = "used-coupons";

function loadUsed() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
  catch { return []; }
}
function saveUsed(list) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); } catch {}
}

function markUsed(coupon) {
  coupon.classList.add("used");
  const btn = coupon.querySelector(".coupon-btn");
  btn.textContent = "Активирован ✅";
  btn.disabled = true;
  btn.classList.remove("confirm");
}

function notify(name) {
  const msg = "Активирую купон: " + name + " 💗";
  if (MESSENGER === "whatsapp" && WHATSAPP_PHONE) {
    window.open("https://wa.me/" + WHATSAPP_PHONE + "?text=" + encodeURIComponent(msg), "_blank");
  } else if (MESSENGER === "telegram") {
    window.open("https://t.me/share/url?url=" + encodeURIComponent(location.href) + "&text=" + encodeURIComponent(msg), "_blank");
  }
}

const usedCoupons = loadUsed();

document.querySelectorAll(".coupon").forEach((coupon, i) => {
  const btn = coupon.querySelector(".coupon-btn");
  const name = coupon.querySelector(".coupon-front").textContent.trim();

  if (usedCoupons.includes(i)) markUsed(coupon);

  // переворот по нажатию на карточку
  coupon.addEventListener("click", () => {
    coupon.classList.toggle("flipped");
    // если передумала и перевернула обратно — сбрасываем "Точно?"
    if (!coupon.classList.contains("used")) {
      btn.textContent = "Активировать";
      btn.classList.remove("confirm");
    }
  });

  // активация (два нажатия)
  btn.addEventListener("click", e => {
    e.stopPropagation(); // чтобы карточка не перевернулась
    if (coupon.classList.contains("used")) return;

    if (!btn.classList.contains("confirm")) {
      btn.classList.add("confirm");
      btn.textContent = "Точно? Нажми ещё раз";
      return;
    }

    markUsed(coupon);
    coupon.classList.add("just-used");
    usedCoupons.push(i);
    saveUsed(usedCoupons);
    for (let k = 0; k < 20; k++) setTimeout(() => spawnHeart(true), k * 50);
    notify(name);

    // через секунду переворачиваем лицом, чтобы был виден штамп
    setTimeout(() => {
      coupon.classList.remove("flipped", "just-used");
    }, 1000);
  });
});