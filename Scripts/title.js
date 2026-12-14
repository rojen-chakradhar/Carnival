document.addEventListener("DOMContentLoaded", () => {
	const C = window.Carnival;
	const play = document.getElementById("playButton");
	if (play)
		play.href = C.state.tutorialComplete ? "main.html" : "tutorial-dial.html";
});
