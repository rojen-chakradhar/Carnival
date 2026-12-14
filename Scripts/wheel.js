document.addEventListener("DOMContentLoaded", () => {
  const C = window.Carnival;
  const s = C.state;
  const $ = C.$;
  const wheel = $("#fortuneWheel");
  const spin = $("#spinWheel");
  const status = $("#wheelStatus");
  const multipliers = [0, 0, 1, 1.5, 2, 0, 3, 5];
  let busy = false;

  spin.addEventListener("click", () => {
    if (busy) return;
    const stake = Math.max(1, Math.min(100, Number($("#wheelWager").value) || 10));
    if (!C.isTutorial() && s.coins < stake) {
      status.textContent = "Not enough tokens for that spin.";
      return;
    }
    if (!C.isTutorial()) s.coins -= stake;
    C.save();
    C.updateHud();
    busy = true;
    spin.disabled = true;

    const chosen = Math.floor(Math.random() * multipliers.length);
    const segment = 360 / multipliers.length;
    const landingAngle = 360 - (chosen * segment);
    const turns = 360 * 5 + landingAngle;
    wheel.style.transform = `rotate(${turns}deg)`;
    status.textContent = "The wheel is turning…";
    C.playBlip(300, 0.14);

    setTimeout(() => {
      const multiplier = multipliers[chosen];
      const payout = Math.floor(stake * multiplier);
      const won = multiplier >= 1.5;
      status.textContent = multiplier === 0
        ? "The pointer lands on an empty segment."
        : `The wheel lands on ×${multiplier}. Your return is ${payout} tokens.`;
      C.finish("wheel", won, payout, stake, multiplier === 0 ? "The wheel landed on an empty segment." : `The wheel landed on ×${multiplier}.`);
    }, 3900);
  });

  $("#wheelDifficulty").textContent = `Eight segments. The available outcomes are shown on the wheel. Current notch: ${s.dial}.`;
});