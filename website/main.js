(function () {
  function initMusic() {
    const player = document.getElementById("music-player");
    const summary = player.querySelector("summary");
    const audio = document.getElementById("background-music");
    const toggle = document.getElementById("music-toggle");
    const status = document.getElementById("music-status");
    const volume = document.getElementById("music-volume");
    const level = document.getElementById("music-level");
    const autoplayFallback = new AbortController();
    audio.volume = Number(volume.value) / 100;

    function syncPlayback() {
      const playing = !audio.paused && !audio.error;
      toggle.textContent = playing ? "Pause music" : "Play music";
      status.textContent = playing ? "Playing" : "Paused";
      if (audio.error) status.textContent = "Audio unavailable";
    }

    async function startPlayback() {
      try {
        await audio.play();
      } catch (error) {
        if (!audio.paused || error.name === "AbortError") return;
        if (error.name === "NotAllowedError") {
          status.textContent = autoplayFallback.signal.aborted ? "Press Play music" : "Starts on first interaction";
          return;
        }
        autoplayFallback.abort();
        status.textContent = "Audio unavailable";
      }
    }

    function startOnInteraction(event) {
      if (!event.isTrusted || toggle.contains(event.target)) return;
      if (event.type === "keydown" && event.key !== "Enter" && event.key !== " ") return;
      autoplayFallback.abort();
      if (audio.paused) startPlayback();
    }

    toggle.addEventListener("click", () => {
      autoplayFallback.abort();
      if (audio.paused) startPlayback();
      else audio.pause();
    });
    audio.addEventListener("playing", () => {
      autoplayFallback.abort();
      syncPlayback();
    });
    for (const event of ["pause", "error"]) audio.addEventListener(event, syncPlayback);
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

    const fallbackOptions = { capture: true, signal: autoplayFallback.signal };
    document.addEventListener("click", startOnInteraction, fallbackOptions);
    document.addEventListener("keydown", startOnInteraction, fallbackOptions);
    startPlayback();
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
