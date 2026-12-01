(() => {
  "use strict";

  const aliases = { main: "intro", when: "timing", synthesis: "takeaway" };
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let chapters = [], scenery = [], links = [];
  let active, header, meter, frame;

  function syncArt() {
    const world = active.dataset.world || document.body.dataset.world || active.dataset.scene;
    for (const layer of scenery) layer.classList.toggle("is-visible", layer.dataset.world === world);
  }

  function activate(section) {
    if (active === section) return;
    active = section;
    document.body.dataset.chapter = section.id;
    for (const link of links) {
      if (link.hash === "#" + section.id) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
    meter.value = chapters.indexOf(section) + 1;
    syncArt();
  }

  function trackScroll() {
    frame = 0;
    const top = header.getBoundingClientRect().bottom;
    const threshold = top + (innerHeight - top) * .24;
    const current = chapters.filter(section => section.getBoundingClientRect().top <= threshold).pop();
    const atEnd = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    activate(atEnd ? chapters[chapters.length - 1] : current || chapters[0]);
  }

  function scheduleRead() {
    if (!frame) frame = requestAnimationFrame(trackScroll);
  }

  function resolve(fragment) {
    const id = fragment.split("?")[0];
    return chapters.find(section => section.id === (aliases[id] || id));
  }

  function moveTo(section, smooth, focus) {
    const behavior = smooth && !reducedMotion.matches ? "smooth" : "instant";
    if (focus) {
      const heading = section.querySelector("h1,h2");
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
    if (section === chapters[0]) window.scrollTo({ top: 0, behavior });
    else section.scrollIntoView({ block: "start", behavior });
    scheduleRead();
  }

  function go(id, options = {}) {
    const section = resolve(id);
    if (!section) return false;
    if (location.hash !== "#" + section.id) history.pushState(null, "", "#" + section.id);
    moveTo(section, true, options.focus !== false);
    return true;
  }

  function restoreLink() {
    const section = resolve(location.hash.slice(1));
    if (!section) { scheduleRead(); return; }
    // Keep saved chapter links from earlier editions usable.
    if (location.hash !== "#" + section.id) history.replaceState(null, "", "#" + section.id);
    moveTo(section, false, false);
  }

  function init() {
    if (active) return;
    chapters = Array.from(document.querySelectorAll("[data-story-chapter]"));
    header = document.querySelector(".masthead");
    meter = document.querySelector("[data-story-progress]");
    meter.max = chapters.length;
    scenery = document.querySelectorAll(".story-scenery i");
    const rail = document.querySelector(".scene-rail");
    for (const section of chapters) {
      const link = document.createElement("a");
      link.href = "#" + section.id;
      link.textContent = section.dataset.title;
      link.setAttribute("aria-label", section.dataset.title);
      rail.append(link);
    }
    links = document.querySelectorAll("[data-story-nav] a");
    const sizeHeader = () => {
      document.documentElement.style.setProperty("--story-header", header.offsetHeight + "px");
      scheduleRead();
    };
    sizeHeader();
    new ResizeObserver(sizeHeader).observe(header);
    activate(chapters[0]);
    const themes = new MutationObserver(syncArt);
    for (const node of [document.body, document.getElementById("path")]) {
      themes.observe(node, { attributes: true, attributeFilter: ["data-world"] });
    }
    document.addEventListener("click", event => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest("a[href^='#']");
      if (link && go(link.hash.slice(1))) event.preventDefault();
    });
    window.addEventListener("scroll", scheduleRead, { passive: true });
    window.addEventListener("resize", scheduleRead);
    window.addEventListener("hashchange", restoreLink);
    restoreLink();
  }

  window.UpdateNavigation = { init, go };
})();
