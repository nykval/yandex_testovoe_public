const tokenSources = {
  barrel: "assets/demo-icons/barrel.png",
  cannon: "assets/demo-icons/cannon.png",
  mortar: "assets/demo-icons/mortar.png",
  shield: "assets/demo-icons/shield.png",
  sword: "assets/demo-icons/sword.png",
  wheel: "assets/demo-icons/wheel.png",
};

const boardPattern = [
  ["shield", "barrel", "sword", "cannon", "wheel", "mortar", "barrel"],
  ["cannon", "cannon", "cannon", "shield", "sword", "wheel", "mortar"],
  ["wheel", "barrel", "shield", "sword", "sword", "sword", "cannon"],
  ["mortar", "shield", "barrel", "wheel", "cannon", "barrel", "shield"],
  ["barrel", "wheel", "wheel", "wheel", "wheel", "shield", "sword"],
  ["shield", "mortar", "cannon", "barrel", "barrel", "barrel", "wheel"],
  ["sword", "shield", "mortar", "cannon", "cannon", "cannon", "wheel"],
];

const demoSteps = [
  {
    title: "Ход 1",
    guide: "Собери три пушки.",
    pirate: "Начинаем просто, капитан: три пушки в ряд — и Черная Борода почувствует первый залп.",
    cells: [7, 8, 9],
    hp: 82,
    status: "Пушки заряжены!",
  },
  {
    title: "Ход 2",
    guide: "Отправь залп по кораблю.",
    pirate: "Вот так! Теперь нажми подсвеченные сабли — они пробьют защиту и откроют линию атаки.",
    cells: [16, 17, 18],
    hp: 62,
    status: "Прямое попадание!",
  },
  {
    title: "Ход 3",
    guide: "Собери комбо из штурвалов.",
    pirate: "Видишь штурвалы? Они закрутят поле. Сделай комбо — хочу увидеть, как он занервничает.",
    cells: [29, 30, 31, 32],
    hp: 36,
    combo: true,
    status: "COMBO x4",
  },
  {
    title: "Ход 4",
    guide: "Добери бочки для усиления.",
    pirate: "Неплохо! Ты явно опытный капитан. Бочки дадут порох для финального удара.",
    cells: [38, 39, 40],
    hp: 18,
    status: "Порох собран!",
  },
  {
    title: "Ход 5",
    guide: "Финальный залп!",
    pirate: "Финал, капитан. Собери пушки — и отправим Черную Бороду считать пробоины.",
    cells: [45, 46, 47],
    hp: 0,
    final: true,
    status: "Финальный удар!",
  },
];

let currentMove = 0;
let demoStarted = false;
let moveLocked = false;

const board = document.querySelector("#matchBoard");
const guideTitle = document.querySelector("#guideTitle");
const guideText = document.querySelector("#guideText");
const demoAction = document.querySelector("#demoAction");
const demoStatus = document.querySelector("#demoStatus");
const moveCounter = document.querySelector("#moveCounter");
const enemyHp = document.querySelector("#enemyHp");
const enemyBar = document.querySelector("#enemyBar");
const enemyShip = document.querySelector("#enemyShip");
const cannonShot = document.querySelector("#cannonShot");
const explosion = document.querySelector("#explosion");
const comboBurst = document.querySelector("#comboBurst");
const fireLayer = document.querySelector("#fireLayer");
const pirateGuide = document.querySelector("#pirateGuide");
const pirateMessage = document.querySelector("#pirateMessage");
const victoryModal = document.querySelector("#victoryModal");
const fakeDoorModal = document.querySelector("#fakeDoorModal");
const fakeDoorClose = document.querySelector("#fakeDoorClose");
const demoSection = document.querySelector("#demo");

function createBoard() {
  if (!board) return;

  board.innerHTML = "";

  boardPattern.flat().forEach((token, index) => {
    const tile = document.createElement("button");
    tile.className = "tile";
    tile.type = "button";
    tile.dataset.index = String(index);
    tile.dataset.token = token;
    tile.setAttribute("aria-label", `Фишка ${token}`);

    const img = document.createElement("img");
    img.src = tokenSources[token];
    img.alt = "";
    tile.append(img);

    tile.addEventListener("click", () => {
      const step = demoSteps[currentMove];
      if (!step || moveLocked) return;
      if (step.cells.includes(index)) playMove();
      else nudgeTile(tile);
    });

    board.append(tile);
  });
}

function nudgeTile(tile) {
  tile.animate(
    [
      { transform: "translateX(0)" },
      { transform: "translateX(-5px)" },
      { transform: "translateX(5px)" },
      { transform: "translateX(0)" },
    ],
    { duration: 220, easing: "ease-out" },
  );
}

function updateStep() {
  const step = demoSteps[currentMove];
  const tiles = [...document.querySelectorAll(".tile")];
  tiles.forEach((tile) => {
    tile.classList.remove("highlight", "combo-highlight", "pop");
    const index = Number(tile.dataset.index);
    if (step?.cells.includes(index)) {
      tile.classList.add(step.combo ? "combo-highlight" : "highlight");
    }
  });

  if (!step) return;
  guideTitle.textContent = step.title;
  guideText.textContent = step.guide;
  demoStatus.textContent = "Нажми подсвеченную комбинацию";
  pirateMessage.textContent = step.pirate;
  demoAction.textContent = currentMove === 0 ? "Сделать первый ход" : "Сделать подсказанный ход";
}

function startDemo() {
  demoStarted = true;
  currentMove = 0;
  moveLocked = false;
  enemyHp.textContent = "100";
  enemyBar.style.width = "100%";
  moveCounter.textContent = "0 / 5";
  enemyShip.classList.remove("burning", "hit");
  fireLayer.classList.remove("show");
  victoryModal.classList.remove("show");
  createBoard();
  updateStep();
  pirateGuide.classList.add("show");
}

function playMove() {
  const step = demoSteps[currentMove];
  if (!step || moveLocked) return;

  moveLocked = true;
  demoStatus.textContent = step.status;
  moveCounter.textContent = `${currentMove + 1} / 5`;

  step.cells.forEach((index, offset) => {
    const tile = document.querySelector(`.tile[data-index="${index}"]`);
    if (!tile) return;
    setTimeout(() => tile.classList.add("pop"), offset * 80);
  });

  if (step.combo) {
    setTimeout(() => comboBurst.classList.add("show"), 260);
  }

  setTimeout(() => fireCannon(step), 430);
  setTimeout(() => applyDamage(step), 980);
  setTimeout(() => {
    refillCells(step.cells);
    comboBurst.classList.remove("show");
    currentMove += 1;

    if (step.final) {
      finishDemo();
      return;
    }

    moveLocked = false;
    updateStep();
  }, 1320);
}

function fireCannon(step) {
  cannonShot.classList.remove("fire");
  explosion.classList.remove("boom");
  void cannonShot.offsetWidth;
  cannonShot.classList.add("fire");

  setTimeout(() => {
    explosion.classList.add("boom");
    enemyShip.classList.add("hit");
  }, 620);

  setTimeout(() => {
    enemyShip.classList.remove("hit");
    if (step.final || step.hp <= 18) {
      enemyShip.classList.add("burning");
      fireLayer.classList.add("show");
    }
  }, 920);
}

function applyDamage(step) {
  enemyHp.textContent = String(step.hp);
  enemyBar.style.width = `${step.hp}%`;
}

function refillCells(cells) {
  const refill = ["shield", "barrel", "mortar", "sword", "wheel", "cannon"];
  cells.forEach((index, offset) => {
    const tile = document.querySelector(`.tile[data-index="${index}"]`);
    if (!tile) return;
    const token = refill[(currentMove + offset) % refill.length];
    tile.dataset.token = token;
    tile.innerHTML = `<img src="${tokenSources[token]}" alt="" />`;
    tile.classList.remove("highlight", "combo-highlight", "pop");
    tile.animate(
      [
        { opacity: 0, transform: "translateY(-16px) scale(0.7)" },
        { opacity: 1, transform: "translateY(0) scale(1)" },
      ],
      { duration: 260, easing: "ease-out" },
    );
  });
}

function finishDemo() {
  moveLocked = true;
  guideTitle.textContent = "Победа";
  guideText.textContent = "Черная Борода повержен!";
  demoStatus.textContent = "Победа за 5 ходов";
  pirateMessage.textContent = "Победа! Черная Борода повержен. Готов к следующим уровням?";

  setTimeout(() => {
    victoryModal.classList.add("show");
  }, 620);
}

function openFakeDoor() {
  fakeDoorModal.classList.add("show");
  console.info("lead_continue_game", {
    source: "pirates_and_puzzles_fake_door",
    movesCompleted: currentMove,
  });
}

document.querySelectorAll(".js-start-demo").forEach((button) => {
  button.addEventListener("click", () => {
    demoSection.scrollIntoView({ behavior: "smooth", block: "start" });
    if (!demoStarted) setTimeout(startDemo, 420);
  });
});

document.querySelectorAll(".js-fake-door").forEach((button) => {
  button.addEventListener("click", openFakeDoor);
});

demoAction?.addEventListener("click", playMove);
fakeDoorClose?.addEventListener("click", () => fakeDoorModal.classList.remove("show"));

fakeDoorModal?.addEventListener("click", (event) => {
  if (event.target === fakeDoorModal) fakeDoorModal.classList.remove("show");
});

victoryModal?.addEventListener("click", (event) => {
  if (event.target === victoryModal) victoryModal.classList.remove("show");
});

const observer = new IntersectionObserver(
  ([entry]) => {
    if (!entry.isIntersecting) return;
    if (!demoStarted) startDemo();
    else pirateGuide.classList.add("show");
  },
  { threshold: 0.45 },
);

if (demoSection) observer.observe(demoSection);

const statsObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting || entry.target.dataset.done) return;
      entry.target.dataset.done = "true";
      animateCounter(entry.target);
    });
  },
  { threshold: 0.7 },
);

document.querySelectorAll("[data-count]").forEach((item) => statsObserver.observe(item));

function animateCounter(element) {
  const target = Number(element.dataset.count);
  const isFloat = !Number.isInteger(target);
  const duration = 900;
  const start = performance.now();

  function frame(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = target * eased;
    element.textContent = isFloat
      ? value.toFixed(1)
      : `${Math.round(value).toLocaleString("ru-RU")}+`;
    if (progress < 1) requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

createBoard();
updateStep();
