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

// ===== переворот купонов =====
document.querySelectorAll(".coupon").forEach(c => {
  c.addEventListener("click", () => c.classList.toggle("flipped"));
});