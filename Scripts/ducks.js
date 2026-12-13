document.addEventListener("DOMContentLoaded", () => {
	const C = window.Carnival,
		s = C.state,
		$ = C.$;
	const layer = $("#duckTargetLayer"),
		status = $("#ducksStatus"),
		start = $("#startDucks"),
		again = $("#replayDucks"),
		shots = $("#shotsLeft"),
		hits = $("#hitsMade");
	let active = false,
		shotsLeft = 5,
		hitsCount = 0,
		stake = 10,
		raf = 0,
		targets = [];
	function setup() {
		layer.innerHTML = "";
		targets = [];
		const count = Math.min(7, 3 + Math.floor(s.dial / 2));
		for (let i = 0; i < count; i++) {
			const b = document.createElement("button");
			b.className = "duck-target";
			b.type = "button";
			b.setAttribute("aria-label", "Shoot duck target");
			const img = document.createElement("img");
			img.src =
				"https://images.pexels.com/photos/2764989/pexels-photo-2764989.jpeg?auto=compress&cs=tinysrgb&w=700";
			img.alt = "Rubber duck from a carnival pond";
			img.style.setProperty("--duck-x", `${15 + ((i * 17) % 70)}%`);
			img.style.setProperty("--duck-y", `${22 + ((i * 19) % 62)}%`);
			b.append(img);
			b.addEventListener("click", () => hit(b));
			layer.append(b);
			targets.push({
				el: b,
				x: Math.random() * 70,
				y: Math.random() * 70,
				dx: (Math.random() * 0.6 + 0.22) * (Math.random() < 0.5 ? -1 : 1),
				dy: Math.random() * 0.2 * (Math.random() < 0.5 ? -1 : 1),
			});
		}
	}
	function startGame() {
		stake = Math.max(1, Math.min(100, +$("#duckEntry").value || 10));
		if (!C.isTutorial() && s.coins < stake) {
			status.textContent = "Not enough tokens for the entry fee.";
			return;
		}
		if (!C.isTutorial()) {
			s.coins -= stake;
			C.save();
			C.updateHud();
		}
		active = true;
		shotsLeft = 5;
		hitsCount = 0;
		shots.textContent = shotsLeft;
		hits.textContent = hitsCount;
		start.hidden = true;
		again.hidden = true;
		status.textContent = "Take your shots! Hit at least two ducks to win.";
		setup();
		let last = performance.now();
		function move(now) {
			if (!active) return;
			const dt = Math.min(32, now - last);
			last = now;
			targets.forEach((t) => {
				t.x += t.dx * dt * 0.025;
				t.y += t.dy * dt * 0.012;
				if (t.x < 0 || t.x > 83) t.dx *= -1;
				if (t.y < 0 || t.y > 70) t.dy *= -1;
				t.el.style.left = t.x + "%";
				t.el.style.top = t.y + "%";
			});
			raf = requestAnimationFrame(move);
		}
		raf = requestAnimationFrame(move);
	}
	function hit(b) {
		if (!active || b.classList.contains("hit")) return;
		b.classList.add("hit");
		hitsCount++;
		shotsLeft--;
		hits.textContent = hitsCount;
		shots.textContent = shotsLeft;
		C.playBlip(650, 0.06);
		if (shotsLeft <= 0) {
			finish();
		}
	}
	function finish() {
		active = false;
		cancelAnimationFrame(raf);
		const won = hitsCount >= 2;
		const payout = won ? stake + hitsCount * stake : 0;
		status.textContent = won
			? `A fine shot! ${hitsCount} hits and ${payout} tokens.`
			: `Only ${hitsCount} hits. The ducks escape.`;
		setTimeout(
			() =>
				C.finish("ducks", won, payout, stake, `You hit ${hitsCount} ducks.`),
			850,
		);
	}
	start.addEventListener("click", startGame);
	again.addEventListener("click", () => location.reload());
	layer.addEventListener("keydown", (e) => {
		if (e.key === "Escape") active = false;
	});
	$("#duckDifficulty").textContent =
		`${Math.min(7, 3 + Math.floor(s.dial / 2))} moving targets · 5 shots · ${s.dial >= 7 ? "fast" : "steady"} pace.`;
});