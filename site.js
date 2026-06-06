const photoSlider = document.querySelector(".photo-slider");
const shipScrollThumb = document.querySelector("#shipScrollThumb");
const fakeDoorModal = document.querySelector("#fakeDoorModal");
const fakeDoorClose = document.querySelector("#fakeDoorClose");
const fakeDoorConfirm = document.querySelector("#fakeDoorConfirm");
const blackbeardGuide = document.querySelector("#blackbeardGuide");
const blackbeardClose = document.querySelector("#blackbeardClose");
const blackbeardImage = document.querySelector("#blackbeardImage");
const blackbeardCopy = document.querySelector("#blackbeardCopy");
const blackbeardChallenge = document.querySelector("#blackbeardChallenge");
const blackbeardEscape = document.querySelector("#blackbeardEscape");
const teamAssembleButton = document.querySelector("#teamAssembleButton");
const teamDrawModal = document.querySelector("#teamDrawModal");
const teamDrawClose = document.querySelector("#teamDrawClose");
const teamDrawCopy = document.querySelector("#teamDrawCopy");
const teamDrawActions = document.querySelector(".team-draw-actions");
const teamRerollButton = document.querySelector("#teamRerollButton");
const teamDrawSlots = [...document.querySelectorAll(".team-draw-slot")];
const teamPool = [...new Set(
  [...document.querySelectorAll(".characters .team-card img")]
    .map((img) => img.getAttribute("src"))
    .filter(Boolean)
)];
const shipClaimButton = document.querySelector("#shipClaimButton");
const shipRewardModal = document.querySelector("#shipRewardModal");
const shipRewardClose = document.querySelector("#shipRewardClose");
const shipRewardCopy = document.querySelector("#shipRewardCopy");
const shipRewardTitle = document.querySelector("#shipRewardTitle");
const shipRewardStage = document.querySelector("#shipRewardStage");
const shipRewardRoulette = document.querySelector("#shipRewardRoulette");
const shipRewardTrack = document.querySelector("#shipRewardTrack");
const shipRewardImage = document.querySelector("#shipRewardImage");
const shipRewardName = document.querySelector("#shipRewardName");
const shipRewardAbility = document.querySelector("#shipRewardAbility");
const shipRewardInfo = document.querySelector("#shipRewardInfo");
const shipRewardActions = document.querySelector(".ship-reward-actions");
const shipRewardRarity = document.querySelector("#shipRewardRarity");
const allShips = [...document.querySelectorAll(".fleet-ship")].flatMap((ship) => {
  const rarity = ship.querySelector(".ship-tooltip-rarity")?.textContent?.trim();
  const src = ship.querySelector("img")?.getAttribute("src");
  const name = ship.querySelector("strong")?.textContent?.trim();
  const ability = ship.querySelector("p")?.textContent?.trim();

  return rarity && src && name && ability ? [{ rarity, src, name, ability }] : [];
});
const legendaryShips = allShips.filter((ship) => ship.rarity === "Легендарный");

let teamDrawTimers = [];
let shipRewardTimers = [];
let blackbeardEligible = false;
let blackbeardShown = false;
let blackbeardDelayTimer = null;
let blackbeardState = "intro";

const blackbeardIntroHtml = `
  <p>ХО-ХО-ХО! Очередной смелый капитан?</p>
  <p>Меня зовут Чёрная Борода!</p>
  <p>Я самый опасный пират этих морей. Сотни капитанов пытались победить меня… и все отправились кормить рыб!</p>
  <p>А ты рискнёшь бросить мне вызов?</p>
`;

const blackbeardLaughHtml = `
  <p>ХО-ХО-ХО!</p>
  <p>Так я и думал!</p>
  <p>Возвращайся, когда наберёшься храбрости, салага!</p>
`;

function anyBlockingModalOpen() {
  return Boolean(
    fakeDoorModal?.classList.contains("show")
    || teamDrawModal?.classList.contains("show")
    || shipRewardModal?.classList.contains("show")
  );
}

function resetBlackbeardIntro() {
  blackbeardState = "intro";
  if (blackbeardImage) {
    blackbeardImage.src = "борода.png";
    blackbeardImage.alt = "Чёрная Борода";
  }
  if (blackbeardCopy) {
    blackbeardCopy.innerHTML = blackbeardIntroHtml;
  }
  if (blackbeardChallenge) {
    blackbeardChallenge.textContent = "Бросить вызов";
  }
  if (blackbeardEscape) {
    blackbeardEscape.textContent = "Сбежать";
  }
}

function hideBlackbeard() {
  blackbeardGuide?.classList.remove("show");
  blackbeardGuide?.setAttribute("aria-hidden", "true");
}

function showBlackbeard() {
  if (blackbeardShown || anyBlockingModalOpen()) return;
  blackbeardShown = true;
  resetBlackbeardIntro();
  blackbeardGuide?.classList.add("show");
  blackbeardGuide?.setAttribute("aria-hidden", "false");
}

function scheduleBlackbeard(delay) {
  if (blackbeardShown || !blackbeardEligible) return;
  if (blackbeardDelayTimer) window.clearTimeout(blackbeardDelayTimer);
  blackbeardDelayTimer = window.setTimeout(() => {
    blackbeardDelayTimer = null;
    if (!anyBlockingModalOpen()) {
      showBlackbeard();
    }
  }, delay);
}

function handleModalClosedForBlackbeard() {
  if (!blackbeardEligible || blackbeardShown || anyBlockingModalOpen()) return;
  scheduleBlackbeard(3000);
}

function openFakeDoor() {
  hideBlackbeard();
  if (teamDrawModal?.classList.contains("show")) {
    closeTeamDraw();
  }
  if (shipRewardModal?.classList.contains("show")) {
    closeShipReward();
  }
  fakeDoorModal?.classList.add("show");
  console.info("lead_continue_game", { source: "pirates_and_puzzles_fake_door" });
}

function closeFakeDoor() {
  fakeDoorModal?.classList.remove("show");
  handleModalClosedForBlackbeard();
}

function updateShipScroll() {
  if (!photoSlider || !shipScrollThumb) return;

  const track = shipScrollThumb.parentElement;
  const maxScroll = photoSlider.scrollWidth - photoSlider.clientWidth;
  const maxTravel = track.clientWidth - shipScrollThumb.clientWidth;
  const progress = maxScroll > 0 ? photoSlider.scrollLeft / maxScroll : 0;

  shipScrollThumb.style.transform = `translateX(${Math.max(0, maxTravel * progress)}px)`;
}

photoSlider?.addEventListener("scroll", updateShipScroll, { passive: true });
window.addEventListener("resize", updateShipScroll);
window.addEventListener("load", updateShipScroll);
updateShipScroll();

function resetTeamDraw() {
  teamDrawTimers.forEach((timer) => window.clearTimeout(timer));
  teamDrawTimers = [];
  teamDrawActions?.classList.remove("ready");

  if (teamDrawCopy) {
    teamDrawCopy.textContent = "Сейчас выпадут 5 героев, которые готовы отправиться с тобой покорять океан.";
  }

  teamDrawSlots.forEach((slot) => {
    slot.classList.remove("revealed", "burst");
    const image = slot.querySelector("img");
    if (image) {
      image.removeAttribute("src");
      image.alt = "";
    }
  });
}

function shuffle(array) {
  const copy = [...array];

  for (let index = copy.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[randomIndex]] = [copy[randomIndex], copy[index]];
  }

  return copy;
}

function runTeamDraw() {
  if (!teamDrawSlots.length || !teamPool.length) return;

  resetTeamDraw();

  const selectedTeam = shuffle(teamPool).slice(0, teamDrawSlots.length);

  selectedTeam.forEach((src, index) => {
    const timer = window.setTimeout(() => {
      const slot = teamDrawSlots[index];
      if (!slot) return;

      const image = slot.querySelector("img");
      if (image) {
        image.src = src;
        image.alt = `Герой команды ${index + 1}`;
      }

      slot.classList.add("revealed", "burst");
      window.setTimeout(() => slot.classList.remove("burst"), 520);
    }, 380 + index * 420);

    teamDrawTimers.push(timer);
  });

  const doneTimer = window.setTimeout(() => {
    if (teamDrawCopy) {
      teamDrawCopy.textContent = "Команда готова, капитан. Теперь можно выходить в море и покорять океан.";
    }

    teamDrawActions?.classList.add("ready");
  }, 380 + selectedTeam.length * 420 + 320);

  teamDrawTimers.push(doneTimer);
}

function openTeamDraw() {
  hideBlackbeard();
  teamDrawModal?.classList.add("show");
  runTeamDraw();
}

function closeTeamDraw() {
  teamDrawModal?.classList.remove("show");
  resetTeamDraw();
  handleModalClosedForBlackbeard();
}

teamAssembleButton?.addEventListener("click", openTeamDraw);
teamRerollButton?.addEventListener("click", runTeamDraw);
teamDrawClose?.addEventListener("click", closeTeamDraw);
teamDrawModal?.addEventListener("click", (event) => {
  if (event.target === teamDrawModal) closeTeamDraw();
});

function resetShipReward() {
  shipRewardTimers.forEach((timer) => window.clearTimeout(timer));
  shipRewardTimers = [];
  shipRewardActions?.classList.remove("ready");
  shipRewardInfo?.classList.remove("show");
  shipRewardStage?.classList.remove("show-result");

  if (shipRewardTitle) {
    shipRewardTitle.textContent = "Капитан, на каком корабле отправляемся?";
  }
  if (shipRewardCopy) {
    shipRewardCopy.textContent = "Рулетка уже крутится — сейчас узнаем, какой легендарный флагман станет твоим.";
  }

  shipRewardTrack?.classList.remove("spinning");
  if (shipRewardTrack) {
    shipRewardTrack.innerHTML = "";
    shipRewardTrack.style.transform = "translate3d(0, 0, 0)";
  }

  if (shipRewardImage) {
    shipRewardImage.removeAttribute("src");
    shipRewardImage.alt = "";
  }

  if (shipRewardRarity) shipRewardRarity.textContent = "Легендарный";
  if (shipRewardName) shipRewardName.textContent = "";
  if (shipRewardAbility) shipRewardAbility.textContent = "";
}

function rarityClass(rarity) {
  if (rarity === "Легендарный") return "legendary-item";
  if (rarity === "Эпический") return "epic-item";
  if (rarity === "Редкий") return "rare-item";
  return "common-item";
}

function buildShipRewardTrack(reward) {
  if (!shipRewardTrack) return { rewardIndex: -1, items: [] };

  const filler = shuffle(allShips);
  const sequence = [
    ...shuffle(filler).slice(0, 8),
    ...shuffle(filler).slice(0, 8),
    reward,
    ...shuffle(filler).slice(0, 8),
  ];

  shipRewardTrack.innerHTML = sequence.map((ship, index) => `
    <article class="ship-reward-item ${rarityClass(ship.rarity)}" data-index="${index}">
      <img src="${ship.src}" alt="${ship.name}" />
      <span>${ship.rarity}</span>
    </article>
  `).join("");

  return { rewardIndex: 16, items: [...shipRewardTrack.querySelectorAll(".ship-reward-item")] };
}

function runShipRewardDraw() {
  if (!legendaryShips.length || !shipRewardTrack) return;

  resetShipReward();

  const reward = legendaryShips[Math.floor(Math.random() * legendaryShips.length)];
  const { rewardIndex, items } = buildShipRewardTrack(reward);

  const startTimer = window.setTimeout(() => {
    const viewport = shipRewardRoulette;
    const rewardItem = items[rewardIndex];
    if (!viewport || !rewardItem) return;

    const itemCenter = rewardItem.offsetLeft + rewardItem.offsetWidth / 2;
    const viewportCenter = viewport.clientWidth / 2;
    const maxTranslate = Math.max(0, shipRewardTrack.scrollWidth - viewport.clientWidth);
    const targetTranslate = Math.min(maxTranslate, Math.max(0, itemCenter - viewportCenter));

    shipRewardTrack.classList.add("spinning");
    shipRewardTrack.style.transform = `translate3d(${-targetTranslate}px, 0, 0)`;
  }, 80);

  const revealTimer = window.setTimeout(() => {
    if (shipRewardTitle) {
      shipRewardTitle.textContent = "Капитан, тебе выпал легендарный корабль";
    }
    if (shipRewardName) shipRewardName.textContent = reward.name;
    if (shipRewardAbility) shipRewardAbility.textContent = reward.ability;
    if (shipRewardRarity) shipRewardRarity.textContent = reward.rarity;
    if (shipRewardCopy) shipRewardCopy.textContent = "Легендарный корабль готов выйти под твоим флагом.";
    if (shipRewardImage) {
      shipRewardImage.src = reward.src;
      shipRewardImage.alt = reward.name;
    }

    items[rewardIndex]?.classList.add("selected");
    shipRewardTrack.classList.remove("spinning");
    shipRewardStage?.classList.add("show-result");
  }, 10200);

  const infoTimer = window.setTimeout(() => {
    shipRewardInfo?.classList.add("show");
    shipRewardActions?.classList.add("ready");
  }, 10450);

  shipRewardTimers.push(startTimer, revealTimer, infoTimer);
}

function openShipReward() {
  hideBlackbeard();
  shipRewardModal?.classList.add("show");
  runShipRewardDraw();
}

function closeShipReward() {
  shipRewardModal?.classList.remove("show");
  resetShipReward();
  handleModalClosedForBlackbeard();
}

shipClaimButton?.addEventListener("click", openShipReward);
shipRewardClose?.addEventListener("click", closeShipReward);
shipRewardModal?.addEventListener("click", (event) => {
  if (event.target === shipRewardModal) closeShipReward();
});

document.querySelectorAll(".js-fake-door").forEach((button) => {
  button.addEventListener("click", () => {
    openFakeDoor();
  });
});

fakeDoorClose?.addEventListener("click", closeFakeDoor);
fakeDoorConfirm?.addEventListener("click", closeFakeDoor);
fakeDoorModal?.addEventListener("click", (event) => {
  if (event.target === fakeDoorModal) closeFakeDoor();
});

blackbeardChallenge?.addEventListener("click", openFakeDoor);
blackbeardEscape?.addEventListener("click", () => {
  if (blackbeardState === "intro") {
    blackbeardState = "laugh";
    if (blackbeardImage) {
      blackbeardImage.src = "борода смех.png";
      blackbeardImage.alt = "Чёрная Борода смеётся";
    }
    if (blackbeardCopy) {
      blackbeardCopy.innerHTML = blackbeardLaughHtml;
    }
    if (blackbeardChallenge) {
      blackbeardChallenge.textContent = "Ладно, бросаю вызов";
    }
    blackbeardEscape.textContent = "Закрыть";
    return;
  }

  hideBlackbeard();
});

blackbeardClose?.addEventListener("click", hideBlackbeard);

window.setTimeout(() => {
  blackbeardEligible = true;
  if (anyBlockingModalOpen()) {
    return;
  }
  showBlackbeard();
}, 15000);
