document.addEventListener("DOMContentLoaded", () => {
	const C = window.Carnival,
		s = C.state,
		$ = C.$;
	const wheel = $("#fortuneWheel"),
		spin = $("#spinWheel"),
		again = $("#replayWheel"),
		status = $("#wheelStatus");
	let stake = 10,
		busy = false;
	const multipliers = [0, 0, 1, 1.5, 2, 3, 5];
	spin.addEventListener("click", () => {
		if (busy) return;
		stake = Math.max(1, Math.min(100, +$("#wheelWager").value || 10));
		if (!C.isTutorial() && s.coins < stake) {
			status.textContent = "Not enough tokens for that spin.";
			return;
		}
		if (!C.isTutorial()) {
			s.coins -= stake;
			C.save();
			C.updateHud();
		}
		busy = true;
		spin.disabled = true;
		again.hidden = true;
		const turn = 1440 + Math.random() * 1440;
		wheel.style.transform = `rotate(${turn}deg)`;
		status.textContent = "The wheel is turning…";
		C.playBlip(300, 0.14);
		setTimeout(() => {
			const mult = multipliers[Math.floor(Math.random() * multipliers.length)];
			const prize = Math.floor(stake * mult);
			const won = mult >= 1.5;
			status.textContent =
				mult === 0
					? "The pointer lands on an empty segment."
					: `The wheel lands on ×${mult}. Your prize: ${prize} tokens.`;
			if (won)
				C.finish("wheel", true, prize, stake, `The wheel paid ×${mult}.`);
			else C.finish("wheel", false, prize, stake, `The wheel paid ×${mult}.`);
		}, 3650);
	});
	again.addEventListener("click", () => location.reload());
	$("#wheelDifficulty").textContent =
		`Wheel prize multipliers adjust with the dial. Current notch: ${s.dial}.`;
});
