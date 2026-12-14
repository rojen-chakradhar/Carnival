document.addEventListener("DOMContentLoaded", () => {
  const C = window.Carnival;
  const s = C.state;
  const $ = C.$;
  const layer = $("#duckTargetLayer");
  const status = $("#ducksStatus");
  const start = $("#startDucks");
  const again = $("#replayDucks");
  const shots = $("#shotsLeft");
  const hits = $("#hitsMade");
  let active = false;
  let finishing = false;
  let shotsLeft = 5;
  let hitsCount = 0;
  let stake = 10;
  let raf = 0;
  let targets = [];

  function setup() {
    layer.innerHTML = "";
    targets = [];
    const count = Math.min(7, 3 + Math.floor(s.dial / 2));
    for (let i = 0; i < count; i++) {
      const button = document.createElement("button");
      button.className = "duck-target";
      button.type = "button";
      button.setAttribute("aria-label", `Duck ${i + 1}`);
      const image = document.createElement("img");
      image.src = "Assets/Images/Duck/Duck.webp";
      image.alt = "Duck target";
      button.append(image);
      layer.append(button);
      targets.push({
        el: button,
        x: 3 + Math.random() * 72,
        y: 5 + Math.random() * 65,
        dx: (0.25 + Math.random() * 0.45) * (Math.random() < 0.5 ? -1 : 1),
        dy: s.dial >= 5 ? (0.08 + Math.random() * 0.17) * (Math.random() < 0.5 ? -1 : 1) : 0
      });
    }
    placeTargets();
  }

  function placeTargets() {
    targets.forEach(target => {
      if (target.el.classList.contains("hit")) return;
      target.el.style.left = `${target.x}%`;
      target.el.style.top = `${target.y}%`;
    });
  }

  function startGame() {
    if (active || finishing) return;
    stake = Math.max(1, Math.min(100, Number($("#duckEntry").value) || 10));
    if (!C.isTutorial() && s.coins < stake) {
      status.textContent = "Not enough tokens for the entry fee.";
      return;
    }
    if (!C.isTutorial()) s.coins -= stake;
    C.save();
    C.updateHud();
    active = true;
    shotsLeft = 5;
    hitsCount = 0;
    shots.textContent = shotsLeft;
    hits.textContent = hitsCount;
    start.hidden = true;
    again.hidden = true;
    setup();
    status.textContent = "Take five shots. Click the pond to fire; hit at least two ducks to win.";
    let last = performance.now();
    function move(now) {
      if (!active) return;
      const dt = Math.min(32, now - last);
      last = now;
      targets.forEach(target => {
        if (target.el.classList.contains("hit")) return;
        target.x += target.dx * dt * 0.025;
        target.y += target.dy * dt * 0.018;
        if (target.x < 0 || target.x > 83) target.dx *= -1;
        if (target.y < 0 || target.y > 72) target.dy *= -1;
        target.x = Math.max(0, Math.min(83, target.x));
        target.y = Math.max(0, Math.min(72, target.y));
        target.el.style.left = `${target.x}%`;
        target.el.style.top = `${target.y}%`;
      });
      raf = requestAnimationFrame(move);
    }
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(move);
  }

  function finishRound(reason) {
    if (finishing) return;
    finishing = true;
    active = false;
    cancelAnimationFrame(raf);
    const won = hitsCount >= 2;
    const payout = won ? stake + hitsCount * stake : 0;
    status.textContent = won
      ? `A fine shot! ${hitsCount} hits. You win ${payout} tokens.`
      : `${hitsCount} hits. You needed two. The ducks got away.`;
    setTimeout(() => C.finish("ducks", won, payout, stake, `${hitsCount} hits. ${reason}`), 900);
  }

  layer.addEventListener("click", event => {
    if (!active || finishing) return;
    const targetButton = event.target.closest(".duck-target");
    if (targetButton && targetButton.classList.contains("hit")) return;
    shotsLeft -= 1;
    if (targetButton) {
      targetButton.classList.add("hit");
      hitsCount += 1;
      status.textContent = "Hit! Keep going.";
      C.playBlip(650, 0.06);
    } else {
      status.textContent = "Miss! Keep your aim steady.";
      C.playBlip(150, 0.05);
    }
    shots.textContent = shotsLeft;
    hits.textContent = hitsCount;
    const remaining = targets.filter(target => !target.el.classList.contains("hit")).length;
    if (remaining === 0) finishRound("Every duck was hit.");
    else if (shotsLeft <= 0) finishRound("All shots have been used.");
  });

  start.addEventListener("click", startGame);
  again.addEventListener("click", () => location.reload());
  $("#duckDifficulty").textContent = `${Math.min(7, 3 + Math.floor(s.dial / 2))} moving targets · 5 shots · ${s.dial >= 7 ? "fast" : "steady"} pace.`;
});