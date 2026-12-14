document.addEventListener("DOMContentLoaded", () => {
  const C = window.Carnival;
  const s = C.state;
  const $ = C.$;
  const ranks = [2,3,4,5,6,7,8,9,11,12,13,14];
  const firstCard = $("#firstCardImage");
  const nextCard = $("#nextCardImage");
  const firstValue = $("#firstCardValue");
  const nextValue = $("#nextCardValue");
  const status = $("#cardsStatus");
  const draw = $("#drawFirstCard");
  const options = $("#guessOptions");
  const again = $("#replayCards");
  let first = null;
  let stake = 10;
  let used = false;
  let charged = false;
  let pendingResult = null;

  function label(value) {
    return value <= 9 ? String(value) : ({11:"J",12:"Q",13:"K",14:"A"})[value];
  }
  function drawRank() { return ranks[Math.floor(Math.random() * ranks.length)]; }

  function showCard(image, value, valueElement) {
    const name = label(value);
    const file = `Assets/Images/Cards/${name}.webp`;
    const wrap = image.closest(".playing-card");
    wrap.classList.add("flipping");
    return new Promise(resolve => {
      window.setTimeout(() => {
        image.src = file;
        image.alt = `${name} playing card`;
        if (valueElement) valueElement.textContent = "";
        wrap.classList.remove("card-back", "flipping");
        resolve();
      }, 220);
    });
  }

  function reset() {
    first = null;
    used = false;
    charged = false;
    pendingResult = null;
    firstCard.src = "Assets/Images/Cards/Back2.webp";
    nextCard.src = "Assets/Images/Cards/Back2.webp";
    firstCard.alt = "Face-down playing card";
    nextCard.alt = "Face-down playing card";
    firstCard.closest(".playing-card").classList.add("card-back");
    nextCard.closest(".playing-card").classList.add("card-back");
    firstValue.textContent = "?";
    nextValue.textContent = "?";
    options.hidden = true;
    draw.hidden = false;
    draw.disabled = false;
    again.hidden = true;
    again.textContent = "ANOTHER READING";
    status.textContent = "Place your wager, then draw your first card.";
    $("#cardWager").disabled = false;
  }

  draw.addEventListener("click", async () => {
    if (first !== null || used) return;
    stake = Math.max(1, Math.min(100, Number($("#cardWager").value) || 10));
    if (!C.isTutorial() && s.coins < stake) {
      status.textContent = "Not enough tokens. Lower your wager.";
      return;
    }
    if (!C.isTutorial()) s.coins -= stake;
    C.save();
    C.updateHud();
    charged = true;
    first = drawRank();
    draw.hidden = true;
    draw.disabled = true;
    $("#cardWager").disabled = true;
    status.textContent = "The magician is turning over your first card...";
    await showCard(firstCard, first, firstValue);
    status.textContent = `Your first card is ${label(first)}. Will the next be higher or lower?`;
    options.hidden = false;
    options.querySelector("button")?.focus();
  });

  options.querySelectorAll("[data-guess]").forEach(button => {
    button.addEventListener("click", async () => {
      if (first === null || used || !charged || pendingResult) return;
      used = true;
      options.hidden = true;
      const next = drawRank();
      const guess = button.dataset.guess;
      status.textContent = "The magician is revealing the next card...";
      await showCard(nextCard, next, nextValue);

      if (next === first) {
        pendingResult = {
          won: false,
          payout: stake,
          message: "The cards tied. Your wager has been returned."
        };
        status.textContent = `IT'S A TIE! Both cards are ${label(first)}. Your wager is returned.`;
      } else {
        const won = (guess === "higher" && next > first) || (guess === "lower" && next < first);
        pendingResult = {
          won,
          payout: won ? stake * 2 : 0,
          message: won ? "You predicted correctly." : "The prediction was wrong."
        };
        status.textContent = won
          ? `YOU WIN! ${label(next)} is ${guess} than ${label(first)}. Your reward is ${stake * 2} tokens.`
          : `YOU LOSE! The next card was ${label(next)}, not ${guess} than ${label(first)}.`;
      }

      again.textContent = "CONTINUE";
      again.hidden = false;
      again.focus();
    });
  });

  again.addEventListener("click", () => {
    if (pendingResult) {
      const result = pendingResult;
      pendingResult = null;
      C.finish("cards", result.won, result.payout, stake, result.message);
      return;
    }
    reset();
  });

  $("#cardDifficulty").textContent = `One prediction at notch ${s.dial}. Face cards use your illustrated card assets.`;
  reset();
});