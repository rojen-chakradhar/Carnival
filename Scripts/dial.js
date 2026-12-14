document.addEventListener("DOMContentLoaded", () => {
	const s = window.Carnival.state;
	document
		.querySelectorAll("[data-dial]")
		.forEach((el) => (el.textContent = s.dial));
});