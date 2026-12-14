document.addEventListener("DOMContentLoaded", () => {
	const C = window.Carnival,
		s = C.state,
		q = new URLSearchParams(location.search),
		game = q.get("game") || "attraction",
		won = q.get("won") === "1",
		practice = q.get("practice") === "1",
		changed = q.get("levelChanged") === "1",
		tenDone = q.get("levelTenComplete") === "1",
		payout = +(q.get("payout") || 0),
		stake = +(q.get("stake") || 0);
	const titles = {
		cups: "Cup Shuffler",
		cards: "Higher or Lower",
		wheel: "Spin the Wheel",
		ducks: "Shoot the Ducks",
	};
	document.getElementById("resultEyebrow").textContent =
		titles[game] || "CARNIVAL";
	const title = document.getElementById("resultTitle"),
		desc = document.getElementById("resultDescription");
	if (practice) {
		title.textContent = "PRACTICE COMPLETE";
		desc.textContent =
			"The performer has shown you the attraction. The tutorial records it as tried; practice does not change the dial.";
	} else if (won) {
		title.textContent = tenDone
			? "THE DIAL REACHES 11"
			: changed
				? "THE DIAL HAS TURNED"
				: "A WIN";
		desc.textContent = tenDone
			? "Five victories at notch 10 have pushed the pointer beyond its limit. The carnival is cranked to eleven."
			: changed
				? `You won ${payout} tokens. This individual victory moved the dial to ${s.dial}.`
				: `You won ${payout} tokens. Keep playing to reach the next notch.`;
	} else {
		title.textContent = "NOT THIS TIME";
		desc.textContent =
			"The house keeps its secrets. Your dial stays where it is. Try another attraction.";
	}
	const tenPanel = document.getElementById("levelTenResult");
	tenPanel.hidden = !(s.tutorialComplete && s.dial === 10);
	document.getElementById("levelTenResultCount").textContent =
		`${s.winsAtTen} / 5`;
	const next = document.getElementById("resultContinue");
	if (changed) {
		next.href = `level-up.html?level=${s.dial}`;
		next.textContent = tenDone ? "ENTER OVERDRIVE" : "SEE THE NEXT NOTCH";
	}
	if (practice && C.countTutorial() === 4) {
		desc.textContent =
			"All four practice attractions are complete. Return to the midway and use the new button to turn the dial to 2.";
	}
});
