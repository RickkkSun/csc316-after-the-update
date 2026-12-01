(function () {
  function start() {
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
