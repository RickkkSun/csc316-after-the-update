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
    let pendingPlayback = null;
    audio.volume = Number(volume.value) / 100;

    function syncPlayback() {
      const active = (pendingPlayback || !audio.paused) && !audio.error;
      toggle.textContent = active ? "Pause music" : "Play music";
      if (audio.error) status.textContent = "Audio unavailable";
      else if (pendingPlayback) status.textContent = "Loading music…";
      else status.textContent = active ? "Playing" : "Paused";
    }

    async function startPlayback() {
      if (pendingPlayback || !audio.paused) return;
      const request = Symbol();
      pendingPlayback = request;
      syncPlayback();
      try {
        await audio.play();
      } catch (error) {
        if (pendingPlayback !== request) return;
        pendingPlayback = null;
        syncPlayback();
        if (error.name === "AbortError") return;
        if (error.name === "NotAllowedError") {
          status.textContent = autoplayFallback.signal.aborted ? "Press Play music" : "Starts on first interaction";
          return;
        }
        autoplayFallback.abort();
        status.textContent = "Audio unavailable";
        return;
      }
      if (pendingPlayback !== request) return;
      pendingPlayback = null;
      autoplayFallback.abort();
      syncPlayback();
    }

    function startOnInteraction(event) {
      if (!event.isTrusted || toggle.contains(event.target)) return;
      if (event.type === "keydown" && event.key !== "Enter" && event.key !== " ") return;
      startPlayback();
    }

    toggle.addEventListener("click", () => {
      autoplayFallback.abort();
      if (!pendingPlayback && audio.paused) {
        startPlayback();
        return;
      }
      pendingPlayback = null;
      audio.pause();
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
