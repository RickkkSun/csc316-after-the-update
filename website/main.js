(function () {
  function initMusic() {
    const player = document.getElementById("music-player");
    const summary = player.querySelector("summary");
    const audio = document.getElementById("background-music");
    const toggle = document.getElementById("music-toggle");
    const status = document.getElementById("music-status");
    const volume = document.getElementById("music-volume");
    const level = document.getElementById("music-level");
    audio.volume = Number(volume.value) / 100;

    function syncPlayback() {
      const playing = !audio.paused && !audio.error;
      toggle.textContent = playing ? "Pause music" : "Play music";
      status.textContent = playing ? "Playing" : "Paused";
      if (audio.error) status.textContent = "Audio unavailable";
    }

    toggle.addEventListener("click", async () => {
      if (!audio.paused) {
        audio.pause();
        return;
      }
      try {
        await audio.play();
      } catch (error) {
        if (error.name !== "AbortError" && audio.paused) status.textContent = "Audio unavailable";
      }
    });
    for (const event of ["playing", "pause", "error"]) audio.addEventListener(event, syncPlayback);
    volume.addEventListener("input", () => {
      audio.volume = Number(volume.value) / 100;
      level.value = volume.value + "%";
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
