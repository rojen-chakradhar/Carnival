document.addEventListener("DOMContentLoaded", () => {
  const C = window.Carnival;
  const game = document.querySelector(".performer-page")?.dataset.game;
  const data = {
    cups: {
      greeting: "Ah, a curious eye. Watch closely; the pearl is quicker than it looks.",
      help: "Choose your wager and press Cover and Shuffle. The pearl begins beneath the first cup. Follow that cup through every exchange, then choose where it stopped."
    },
    cards: {
      greeting: "A card has been chosen. But can you see what comes next?",
      help: "Place your wager and draw the first card. Then choose Higher or Lower for the next card. A correct prediction wins; a tie returns your wager."
    },
    wheel: {
      greeting: "One little coin. One little turn. Fortune has a theatrical sense of humour.",
      help: "Choose your wager, insert your coin and spin. The pointer will land on a prize segment. Some segments pay nothing."
    },
    ducks: {
      greeting: "Steady hands, dear guest. The ducks are quicker than they look.",
      help: "Pay the entry fee and shoot the moving ducks. You have five shots; hit at least two to win."
    }
  }[game];

  const caption = document.getElementById("dialogueCaption");
  const portrait = document.querySelector(".performer-portrait");
  const options = document.getElementById("dialogueOptions");
  const continueButton = document.getElementById("continueDialogue");
  const skipButton = document.getElementById("skipDialogue");
  const howButton = document.getElementById("howToPlay");
  if (!data || !caption || !portrait || !options || !continueButton || !skipButton || !howButton) return;

  let timer = null;
  let typing = false;
  function stopTyping() {
    clearInterval(timer);
    typing = false;
    portrait.classList.remove("talking");
  }
  function typeText(text, done) {
    stopTyping();
    caption.textContent = "";
    let index = 0;
    typing = true;
    portrait.classList.add("talking");
    timer = setInterval(() => {
      caption.textContent = text.slice(0, ++index);
      if (index % 3 === 0) C.playBlip(215 + Math.random() * 80, 0.04);
      if (index >= text.length) {
        stopTyping();
        if (done) done();
      }
    }, 25);
  }
  function showOptions() {
    stopTyping();
    options.hidden = false;
    continueButton.hidden = true;
    skipButton.hidden = true;
    howButton.focus();
  }
  function showGreetingDone() {
    continueButton.hidden = false;
    continueButton.textContent = "CONTINUE";
    skipButton.hidden = false;
  }

  continueButton.addEventListener("click", () => typeText(data.help, showOptions));
  howButton.addEventListener("click", () => typeText(data.help, showOptions));
  skipButton.addEventListener("click", () => {
    caption.textContent = data.greeting;
    showOptions();
  });
  typeText(data.greeting, showGreetingDone);
});