document.addEventListener("DOMContentLoaded", () => {
  const C = window.Carnival;
  const s = C.state;
  const q = new URLSearchParams(location.search);
  const game = q.get("game") || "attraction";
  const won = q.get("won") === "1";
  const practice = q.get("practice") === "1";
  const changed = q.get("levelChanged") === "1";
  const tenDone = q.get("levelTenComplete") === "1";
  const payout = Number(q.get("payout") || 0);
  const titles = { cups: "Cup Shuffle", cards: "Higher or Lower", wheel: "Spin the Wheel", ducks: "Shoot the Ducks" };
  document.getElementById("resultEyebrow").textContent = titles[game] || "CARNIVAL";
  const title = document.getElementById("resultTitle");
  const desc = document.getElementById("resultDescription");
  const message = q.get("message");

  C.updateHud();
  if (practice) {
    title.textContent = "PRACTICE COMPLETE";
    desc.textContent = message || "You have tried this attraction. Practice rounds do not use tokens or move the dial.";
  } else if (won) {
    title.textContent = tenDone ? "THE DIAL REACHES 11" : changed ? "THE DIAL HAS TURNED" : "A WIN";
    desc.textContent = tenDone
      ? `You won ${payout} tokens. Five wins at notch 10 have pushed the dial beyond its limit.`
      : changed
        ? `You won ${payout} tokens. This victory moved the dial to ${s.dial}.`
        : `You won ${payout} tokens. The carnival is waiting for your next game.`;
  } else {
    title.textContent = "NOT THIS TIME";
    desc.textContent = message || "Your dial stays where it is. Try another attraction.";
  }

  const tenPanel = document.getElementById("levelTenResult");
  tenPanel.hidden = !(s.tutorialComplete && s.dial === 10);
  document.getElementById("levelTenResultCount").textContent = `${s.winsAtTen} / 5`;
  const next = document.getElementById("resultContinue");
  if (changed) {
    next.href = `level-up.html?level=${s.dial}`;
    next.textContent = tenDone ? "ENTER OVERDRIVE" : "SEE THE NEXT NOTCH";
  } else if (practice) {
    next.href = "main.html?mode=tutorial";
    next.textContent = "RETURN TO THE MIDWAY";
  }
  if (practice && C.countTutorial() === 4) {
    desc.textContent = "All four attractions have been tried. Return to the midway to turn the dial to 2.";
  }
});