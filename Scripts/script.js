document.addEventListener("DOMContentLoaded", () => {
  const C = window.Carnival;
  const s = C.state;
  const params = new URLSearchParams(location.search);
  if (params.get("mode") === "tutorial") C.setTutorialMode();

  const tutorial = C.isTutorial();
  const tutorialPanel = document.getElementById("tutorialProgress");
  const levelTenPanel = document.getElementById("levelTenProgress");
  const tutorialCount = document.getElementById("tutorialCount");
  const completeButton = document.getElementById("completeTutorial");
  const count = C.countTutorial();

  if (tutorial) {
    tutorialPanel.hidden = false;
    tutorialCount.textContent = `${count} / 4 ATTRACTIONS TRIED`;
    document.getElementById("hubMessage").textContent = "Your first visit: meet each performer and try every attraction.";
    if (completeButton) {
      completeButton.hidden = count < 4;
      completeButton.addEventListener("click", () => {
        if (C.countTutorial() < 4) return;
        s.tutorialComplete = true;
        s.dial = 2;
        s.winsAtTen = 0;
        C.clearTutorialMode();
        C.save();
        C.go("level-up.html?tutorial=1&level=2");
      });
    }
  } else {
    tutorialPanel.hidden = true;
    document.getElementById("hubMessage").textContent = "Choose any attraction, in any order. Every win turns the dial one notch higher.";
  }

  levelTenPanel.hidden = !(s.tutorialComplete && s.dial === 10);
  document.getElementById("levelTenCount").textContent = s.winsAtTen;
  document.querySelectorAll(".performer-station").forEach(link => {
    link.addEventListener("click", () => {
      try { sessionStorage.setItem("midnight-current-mode", tutorial ? "tutorial" : "normal"); } catch (e) {}
    });
  });
});