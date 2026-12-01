(function () {
  function initMusic() {
    const player = document.getElementById("music-player");
    const summary = player.querySelector("summary");
    const frame = player.querySelector("iframe");

    player.addEventListener("toggle", () => {
      if (player.open && !frame.hasAttribute("src")) frame.src = frame.dataset.src;
    });
    document.addEventListener("click", event => {
      if (player.open && !player.contains(event.target)) player.open = false;
    });
    document.addEventListener("keydown", event => {
      if (event.key !== "Escape" || !player.open) return;
      player.open = false;
      summary.focus();
    });
  }

  function start() {
    initMusic();
    const navigation = window.UpdateNavigation;
    const charts = window.UpdateCharts;
    const data = window.PROTOTYPE_DATA;
    if (!navigation || !charts || !data) {
      const message = document.createElement("p");
      message.className = "error-message";
      message.setAttribute("role", "status");
      message.textContent = "The interactive charts could not load. The story and source links are still available.";
      document.querySelector("main").prepend(message);
      return;
    }

    navigation.init();
    charts.render(data, {
      onJump: chapter => navigation.go(chapter, { focus: true })
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
