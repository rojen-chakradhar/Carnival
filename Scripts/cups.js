document.addEventListener("DOMContentLoaded", () => {
	const C = window.Carnival,
		s = C.state,
		$ = C.$;
	const row = $("#cupRow"),
		status = $("#cupsStatus"),
		start = $("#startCups"),
		replay = $("#replayCups"),
		stakeInput = $("#cupWager"),
		pearl = $("#pearlImage");
	let cups = [],
		ballCup = 0,
		locked = false,
		stake = 10,
		ballSlot = 0;
	const level = s.dial;
	function createCups() {
		const count = level >= 8 ? 5 : level >= 5 ? 4 : 3;
		row.innerHTML = "";
		cups = [];
		for (let i = 0; i < count; i++) {
			const b = document.createElement("button");
			b.className = "cup-piece";
			b.type = "button";
			b.dataset.id = i;
			b.setAttribute("aria-label", `Cup ${i + 1}`);
			const img = document.createElement("img");
			img.src =
				"Assets/Images/Cups/Cup.webp";
			img.alt = "Antique porcelain cup placeholder";
			b.append(img);
			b.addEventListener("click", () => choose(b));
			row.append(b);
			cups.push(b);
		}
		placeCups();
		$("#cupDifficulty").textContent =
			`${count} cups · ${Math.min(2.5, 0.7 + level * 0.18).toFixed(1)}× shuffle pace · ${3 + Math.floor(level / 2)} exchanges`;
	}
	function placeCups() {
		const n = cups.length;
		const slotW = 100 / n;
		cups.forEach((cup, i) => {
			cup.style.left = `${i * slotW + slotW / 2}%`;
			cup.style.transform = "translateX(-50%)";
			cup.dataset.slot = i;
		});
	}
	function setPearl() {
		const n = cups.length;
		const slotW = 100 / n;
		pearl.style.left = `calc(${(ballSlot + 0.5) * slotW}% - 32px)`;
		pearl.classList.add("visible");
	}
	function startGame() {
		if (locked) return;
		stake = Math.max(1, Math.min(100, +stakeInput.value || 10));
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
		ballCup = 0;
		ballSlot = 0;
		placeCups();
		setPearl();
		status.textContent = "The ball is placed beneath the first cup";
		setTimeout(() => {
			pearl.classList.remove("visible");
			status.textContent = "Watch the cups carefully.";
			shuffle(3 + Math.floor(level / 2));
		}, 700);
	}
	function shuffle(left) {
		if (left <= 0) {
			locked = false;
			status.textContent = "Where is the ball? Choose a cup.";
			return;
		}
		const a = Math.floor(Math.random() * cups.length);
		let b = Math.floor(Math.random() * cups.length);
		while (b === a) b = Math.floor(Math.random() * cups.length);
		const cupA = cups.find((c) => +c.dataset.slot === a),
			cupB = cups.find((c) => +c.dataset.slot === b);
		if (!cupA || !cupB) {
			shuffle(left - 1);
			return;
		}
		const speed = Math.max(300, 850 - level * 45);
		const temp = cupA.dataset.slot;
		cupA.dataset.slot = cupB.dataset.slot;
		cupB.dataset.slot = temp;
		const slotW = 100 / cups.length;
		cupA.style.left = `${(+cupA.dataset.slot + 0.5) * slotW}%`;
		cupB.style.left = `${(+cupB.dataset.slot + 0.5) * slotW}%`;
		if (ballSlot === a) ballSlot = b;
		else if (ballSlot === b) ballSlot = a;
		C.playBlip(180 + Math.random() * 60, 0.08);
		setTimeout(() => shuffle(left - 1), speed);
	}
	function choose(cup) {
		if (locked) return;
		locked = true;
		cups.forEach((c) => (c.disabled = true));
		const selectedSlot = +cup.dataset.slot;
		const correct = selectedSlot === ballSlot;
		status.textContent = correct
			? "The ball is beneath this cup!"
			: "The ball was hiding elsewhere…";
		pearl.style.left = `calc(${(ballSlot + 0.5) * (100 / cups.length)}% - 32px)`;
		pearl.classList.add("visible");
		const ballCupEl = cups.find((c) => +c.dataset.slot === ballSlot);
		cups.forEach((c) => {
			c.classList.add("lifted");
		});
		const won = correct;
		const payout = won ? stake * 2 : 0;
		setTimeout(() => {
			C.finish(
				"cups",
				won,
				payout,
				stake,
				won ? "You found the ball." : "The ball escaped your guess.",
			);
		}, 1200);
	}
	start.addEventListener("click", startGame);
	replay.addEventListener("click", () => location.reload());
	createCups();
});