document.addEventListener("DOMContentLoaded", () => {
  const C = window.Carnival;
  const play = document.getElementById("playButton");
  const exit = document.getElementById("exitGameButton");

  if (play) {
    play.href = C.state.tutorialComplete ? "main.html" : "tutorial-dial.html";
  }

  if (exit) {
    exit.addEventListener("click", async () => {
      // If the game is fullscreen, leave fullscreen first.
      if (document.fullscreenElement || document.webkitFullscreenElement) {
        try {
          if (document.exitFullscreen) await document.exitFullscreen();
          else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
        } catch (error) {
          console.warn("Could not exit fullscreen:", error);
        }
        return;
      }

      // In the itch.io embed, return to the game's project page.
      const projectUrl = "https://rojenrandom.itch.io/carnival";
      if (window.self !== window.top) {
        try {
          window.top.location.href = projectUrl;
          return;
        } catch (error) {
          // A sandboxed browser may block navigation out of the game frame.
        }
      }

      // Browsers only allow scripts to close tabs opened by scripts.
      if (window.opener) {
        window.close();
      } else {
        window.location.href = projectUrl;
      }
    });
  }
});