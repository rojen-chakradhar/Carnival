document.addEventListener("DOMContentLoaded", () => {
	const C = window.Carnival,
		s = C.state,
		$ = C.$;
	let first = 0,
		stake = 10,
		used = false;
	const ranks = [
		"2",
		"3",
		"4",
		"5",
		"6",
		"7",
		"8",
		"9",
		"10",
		"J",
		"Q",
		"K",
		"A",
	];
	const firstEl = $("#firstCardValue"),
		nextEl = $("#nextCardValue"),
		status = $("#cardsStatus"),
		draw = $("#drawFirstCard"),
		opts = $("#guessOptions"),
		again = $("#replayCards");
	function drawRank() {
		return Math.floor(Math.random() * 13) + 2;
	}
	function label(v) {
		return ranks[v - 2] || String(v);
	}
	function reset() {
		first = 0;
		used = false;
		firstEl.textContent = "?";
		nextEl.textContent = "?";
		opts.hidden = true;
		draw.hidden = false;
		again.hidden = true;
		status.textContent = "Place your wager to begin the reading.";
	}
	draw.addEventListener("click", () => {
		stake = Math.max(1, Math.min(100, +$("#cardWager").value || 10));
		if (!C.isTutorial() && s.coins < stake) {
			status.textContent = "Not enough tokens. Lower your wager.";
			return;
		}
		if (!C.isTutorial()) {
			s.coins -= stake;
			C.save();
			C.updateHud();
		}
		first = drawRank();
		firstEl.textContent = label(first);
		status.textContent = "The first card is revealed. Higher or lower?";
		draw.hidden = true;
		opts.hidden = false;
	});
	opts.querySelectorAll("[data-guess]").forEach((btn) =>
		btn.addEventListener("click", () => {
			if (used) return;
			used = true;
			const next = drawRank(),
				guess = btn.dataset.guess;
			nextEl.textContent = label(next);
			opts.hidden = true;
			const win =
				(guess === "higher" && next > first) ||
				(guess === "lower" && next < first);
			if (next === first) {
				status.textContent = "A perfect tie. Your wager is returned.";
				C.finish(
					"cards",
					false,
					stake,
					0,
					"The cards tied. Your wager was returned.",
				);
			} else if (win) {
				status.textContent = `Correct! ${label(next)} is ${guess}.`;
				C.finish(
					"cards",
					true,
					stake * 2,
					stake,
					`You predicted ${guess} and won.`,
				);
			} else {
				status.textContent = `The cards disagree. It was ${label(next)}.`;
				C.finish("cards", false, 0, stake, "The prediction was wrong.");
			}
		}),
	);
	again.addEventListener("click", reset);
	$("#cardDifficulty").textContent =
		`One prediction at notch ${s.dial}. The house uses a standard 13-rank deck.`;
	reset();
});