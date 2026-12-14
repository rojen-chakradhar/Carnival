document.addEventListener("DOMContentLoaded", () => {
	const C = window.Carnival;
	document
		.querySelectorAll("[data-dial]")
		.forEach((e) => (e.textContent = "1"));
	const img = document.getElementById("tutorialDialImage");
	img?.addEventListener("click", () => C.go("main.html?mode=tutorial"));
});
