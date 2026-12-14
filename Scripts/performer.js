document.addEventListener("DOMContentLoaded", () => {
	const C = window.Carnival,
		game = document.querySelector(".performer-page")?.dataset.game;
	const data = {
		cups: {
			greeting:
				"Ah, a curious eye. Watch closely; the ball never stays where you expect.",
			help: "Choose a wager. The ball begins beneath the leftmost cup. Follow the cup through every exchange, then choose where it stopped.",
		},
		cards: {
			greeting: "A card has been chosen. But can you see what comes next?",
			help: "Place your wager, reveal the first card, then predict whether the next card will be higher or lower. A tie returns your wager.",
		},
		wheel: {
			greeting:
				"One little coin. One little turn. Fortune has a theatrical sense of humour.",
			help: "Choose your wager, place your coin and spin. The pointer lands on a prize multiplier. Some segments pay nothing.",
		},
		ducks: {
			greeting:
				"Steady hands, dear guest. The ducks are quicker than they look.",
			help: "Pay the entry fee. Click moving ducks to score hits. You have five shots; two hits are needed to win.",
		},
	}[game];
	const caption = document.getElementById("dialogueCaption"),
		portrait = document.querySelector(".performer-portrait"),
		opts = document.getElementById("dialogueOptions"),
		cont = document.getElementById("continueDialogue");
	let timer = null;
	function type(text, done) {
		clearInterval(timer);
		caption.textContent = "";
		let i = 0;
		portrait.classList.add("talking");
		timer = setInterval(() => {
			caption.textContent = text.slice(0, ++i);
			if (i % 3 === 0) C.playBlip(215 + Math.random() * 80, 0.04);
			if (i >= text.length) {
				clearInterval(timer);
				portrait.classList.remove("talking");
				done?.();
			}
		}, 28);
	}
	function showOptions() {
		opts.hidden = false;
		cont.hidden = true;
		document.getElementById("skipDialogue").hidden = true;
	}
	type(data.greeting, () => {
		cont.hidden = false;
		cont.textContent = "CONTINUE";
	});
	cont.addEventListener("click", () => {
		type(data.help, showOptions);
	});
	document
		.getElementById("howToPlay")
		.addEventListener("click", () => type(data.help, showOptions));
	document.getElementById("skipDialogue").addEventListener("click", () => {
		clearInterval(timer);
		portrait.classList.remove("talking");
		caption.textContent = data.greeting;
		showOptions();
	});
});