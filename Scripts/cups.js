document.addEventListener("DOMContentLoaded", () => {
  const C = window.Carnival;
  const s = C.state;
  const $ = C.$;
  const row = $("#cupRow");
  const status = $("#cupsStatus");
  const start = $("#startCups");
  const replay = $("#replayCups");
  const stakeInput = $("#cupWager");
  const pearl = $("#pearlImage");
  let cups = [];
  let ballSlot = 0;
  let locked = false;
  let stake = 10;
  const level = s.dial;
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

  function cupCount() { return level >= 8 ? 5 : level >= 5 ? 4 : 3; }
  function slotLeft(slot) { return `${((slot + 0.5) * 100) / cups.length}%`; }
  function transformFor(lift = 0) { return `translateX(-50%) translateY(${lift}%)`; }

  function createCups() {
    const count = cupCount();
    row.innerHTML = "";
    cups = [];
    for (let i = 0; i < count; i++) {
      const button = document.createElement("button");
      button.className = "cup-piece hovering";
      button.type = "button";
      button.dataset.slot = String(i);
      button.setAttribute("aria-label", `Cup ${i + 1}`);
      const image = document.createElement("img");
      image.src = "Assets/Images/Cups/Cup.webp";
      image.alt = "Cup";
      button.append(image);
      button.addEventListener("click", () => choose(button));
      row.append(button);
      cups.push(button);
    }
    placeCups(-16);
    $("#cupDifficulty").textContent = `${count} cups · ${3 + Math.floor(level / 2)} swaps · ${level >= 7 ? "quick" : level >= 4 ? "steady" : "slow"} pace`;
  }

  function placeCups(lift = 0) {
    cups.forEach((cup, slot) => {
      cup.dataset.slot = String(slot);
      cup.style.left = slotLeft(slot);
      cup.style.transform = transformFor(lift);
    });
  }

  function setPearl(slot) {
    pearl.style.left = slotLeft(slot);
    pearl.style.transform = "translateX(-50%)";
    pearl.classList.add("visible");
  }

  async function swapCups(a, b, speed) {
    const cupA = cups.find(cup => Number(cup.dataset.slot) === a);
    const cupB = cups.find(cup => Number(cup.dataset.slot) === b);
    if (!cupA || !cupB) return;

    // One cup travels high while the other passes underneath it.
    cupA.style.transform = transformFor(-48);
    await wait(Math.max(180, speed * 0.32));

    cupA.style.left = slotLeft(b);
    cupB.style.left = slotLeft(a);
    cupA.dataset.slot = String(b);
    cupB.dataset.slot = String(a);
    if (ballSlot === a) ballSlot = b;
    else if (ballSlot === b) ballSlot = a;

    await wait(Math.max(760, speed * 0.82));
    cupA.style.transform = transformFor(0);
    await wait(Math.max(180, speed * 0.32));
  }

  async function shuffle(numberOfSwaps) {
    const speed = Math.max(430, 1050 - level * 65);
    for (let i = 0; i < numberOfSwaps; i++) {
      let a = Math.floor(Math.random() * cups.length);
      let b = Math.floor(Math.random() * cups.length);
      while (b === a) b = Math.floor(Math.random() * cups.length);
      status.textContent = `Watch the raised cup. Exchange ${i + 1} of ${numberOfSwaps}.`;
      await swapCups(a, b, speed);
      await wait(Math.max(100, speed * 0.18));
    }
    locked = false;
    cups.forEach(cup => cup.disabled = false);
    status.textContent = "The cups have stopped. Which one hides the pearl?";
  }

  async function startGame() {
    if (locked) return;
    stake = Math.max(1, Math.min(100, Number(stakeInput.value) || 10));
    if (!C.isTutorial() && s.coins < stake) {
      status.textContent = "Not enough tokens. Lower your wager.";
      return;
    }
    if (!C.isTutorial()) s.coins -= stake;
    C.save();
    C.updateHud();
    locked = true;
    start.disabled = true;
    replay.hidden = true;
    cups.forEach(cup => cup.disabled = true);
    ballSlot = 0;
    placeCups(-16);
    setPearl(0);
    status.textContent = "The pearl is resting beneath the first cup. Watch as the cups come down…";

    await wait(750);
    cups.forEach(cup => cup.style.transform = transformFor(0));
    status.textContent = "The cups cover the pearl. Keep your eyes on the cup that moves above the others.";
    await wait(700);
    pearl.classList.remove("visible");
    await wait(250);
    await shuffle(3 + Math.floor(level / 2));
  }

  function choose(cup) {
    if (locked || cup.disabled) return;
    locked = true;
    cups.forEach(item => item.disabled = true);
    const selectedSlot = Number(cup.dataset.slot);
    const won = selectedSlot === ballSlot;
    setPearl(ballSlot);
    cups.forEach(item => item.style.transform = transformFor(-48));
    status.textContent = won ? "There it is! You followed the pearl." : "Not quite. The pearl was beneath another cup.";
    const payout = won ? stake * 2 : 0;
    setTimeout(() => C.finish("cups", won, payout, stake, won ? "You found the pearl." : "The pearl escaped your guess."), 1250);
  }

  start.addEventListener("click", startGame);
  replay.addEventListener("click", () => location.reload());
  createCups();
});