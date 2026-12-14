document.addEventListener("DOMContentLoaded", () => {
	const C = window.Carnival,
		s = C.state,
		q = new URLSearchParams(location.search),
		level = +(q.get("level") || s.dial),
		tutorial = q.get("tutorial") === "1";
	document
		.querySelectorAll("[data-dial]")
		.forEach((e) => (e.textContent = level));
	const title = document.getElementById("levelUpTitle"),
		desc = document.getElementById("levelUpDescription"),
		panel = document.getElementById("levelTenWinsPanel");
	if (tutorial) {
		title.textContent = "THE DIAL TURNS TO 2";
		desc.textContent =
			"The tutorial is complete. From now on, choose any attraction in any order. Every individual win advances the dial by one.";
	} else if (level === 11) {
		title.textContent = "CRANKED TO 11";
		desc.textContent =
			"Five victories at notch 10 have pushed the dial beyond its limit. The carnival is at maximum intensity.";
	} else if (level === 10) {
		title.textContent = "FIVE WINS TO GO";
		desc.textContent =
			"You have reached notch 10. Win five more rounds in any attraction to reach 11.";
		panel.hidden = false;
		document.getElementById("levelTenWinsLabel").textContent =
			`${s.winsAtTen} / 5 WINS`;
	} else {
		title.textContent = `THE DIAL TURNS TO ${level}`;
		desc.textContent =
			"A victory moves the carnival one notch higher. Choose your next attraction.";
	}
});