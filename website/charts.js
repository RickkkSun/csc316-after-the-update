"use strict";

(() => {
  // All four engravings share a 24-unit canvas. The silhouette carries the game
  // identity even at plot size. Interior details appear progressively at larger sizes.
  const games = {
    "Genshin Impact": {
      label: "Genshin", world: "genshin-impact", motif: "Primogem", color: "#0072B2", enamel: "#ffe6a1",
      stamp: "M0-11.5 3.4-4.1 10.6-.8 4 3.2 .3 11.5-3.6 4-10.6 1-4-3.2Z",
      facet: "M0-10.2 1.2-.7-3.5-2.8Z M1.2-.7 9.4-.8 3.4 2.6Z M1.2-.7 .3 10.1-2.8 3.5Z",
      engraving: "M0-10.2 1.2-.7 .3 10.1 M-9.3 1 1.2-.7 9.4-.8"
    },
    "Honkai: Star Rail": {
      label: "Star Rail", world: "honkai-star-rail", motif: "Star Rail Pass", color: "#A8518A", enamel: "#ffdf96",
      stamp: "M-10-7.5H10L11-6.5V-3Q6.5 0 11 3V6.5L10 7.5H-10L-11 6.5V3Q-6.5 0-11-3V-6.5Z",
      facet: "M-3.5-4.8-2.2-1.5 1.2 0-2.2 1.1-3.5 4.7-4.9 1.1-8 0-4.9-1.5Z",
      engraving: "M3.3-6V-4.5 M3.3-2.7V-1.2 M3.3 .7V2.2 M3.3 4V6 M5.6-4.5H8.5 M5.6 4.5H8.5 M-8-5.5H-5.5 M-8 5.5H-5.5"
    },
    "Wuthering Waves": {
      label: "Wuthering", world: "wuthering-waves", motif: "Resonance wave", color: "#B84F00", enamel: "#fff1b8",
      stamp: "M-11 0Q-9.3-2.7-7.5-2.5L-5.3.1-2.1-8.8Q-1.5-11.3-.3-8.6L2.2-1.9 4.2-5.5Q5.2-7.1 5.9-5.1L7.3-1.4 10.8-2.8 8.8 2.4 5.8 4.6 4.7 2.1 2.4 7.2Q1.6 9.1.8 6.9L-1.1 1.7-4.1 9.2Q-4.7 10.3-5.3 8.9L-7.9 2.2-10.5 3.5Z",
      facet: "M-6.7.4-4.7 3.5-1.3-5.2-.8-2.3-4.6 6.5Z",
      engraving: "M.3-.5 1.8 3.2 4.9-2.9 6 .2 8.3-.7"
    },
    "Arknights": {
      label: "Arknights", world: "arknights", motif: "Rhodes Island shield", color: "#007A59", enamel: "#eaf6c6",
      stamp: "M-9.7-9.3-2.8-8.4 0-10 2.8-8.4 9.7-9.3 9 1Q8 5.6 0 11-8 5.6-9 1Z",
      facet: "M-5.3 3.5-3.5 2.6-3.1-3.2-4.3-4-4.3-6.7-2.8-6.7-2.8-5.6-1.1-5.6-1.1-7.3H1.1V-5.6H2.8V-6.7H4.3V-4L3.1-3.2 3.5 2.6 5.3 3.5V4.5H1V1.2Q0-.4-1 1.2V4.5H-5.3Z",
      engraving: "M-7.6-5.9-7.1 0Q-6.7 3.9 0 8.6 6.7 3.9 7.1 0L7.6-5.9"
    }
  };
  const opening = ["Wuthering Waves-2025-03-06", "Genshin Impact-2025-01-01"];
  const march = ["Genshin Impact-2025-03-04", "Genshin Impact-2025-03-26"];
  const color = {
    ink: "#262439",
    muted: "#605c72",
    faint: "#7f798d",
    line: "#e2dde7",
    base: "#f3eff5",
    white: "#fffdfa",
    accent: "#57469e",
    top50: "#eaf3ee"
  };
  const calendar = d3.utcParse("%Y-%m-%d");
  const iso = d3.utcFormat("%Y-%m-%d");
  const shortDate = d3.utcFormat("%b %-d");
  const n = d3.format("~g");
  const DAYS = d3.range(13);
  const clips = new WeakMap();
  let current = null;

  const gameInfo = event => games[event.game] || { label: event.game, color: color.accent };
  const rankText = rank => rank == null ? "Missing" : "#" + n(rank);
  const dateText = event => shortDate(calendar(event.date));
  const eventTitle = event => event.game + " · " + (event.featured || "Selectable rerun pool") + " · " + event.name;
  const pathLine = event => new Map(event.path.map(entry => [entry.day, entry.rank]));
  const seasonalStart = calendar("2025-01-01");
  const seasonalEnd = calendar("2025-03-31");
  const thresholds = [20, 30, 40, 60, 80];
  const mobile = width => width < 575;
  const host = (chapter, suffix) => document.getElementById(chapter + "-" + suffix);

  const popup = document.createElement("aside");
  popup.className = "point-popup";
  popup.hidden = true;
  popup.setAttribute("aria-live", "polite");
  const popupClose = document.createElement("button");
  popupClose.type = "button";
  popupClose.setAttribute("aria-label", "Close data point details");
  popupClose.textContent = "×";
  const popupTitle = document.createElement("strong");
  const popupValue = document.createElement("p");
  const popupNote = document.createElement("small");
  const popupIdentity = document.createElement("div");
  popupIdentity.className = "point-identity";
  const popupFace = document.createElement("i");
  popupFace.setAttribute("aria-hidden", "true");
  const popupEmblem = d3.create("svg").attr("viewBox", "-14 -14 28 28").attr("aria-hidden", "true");
  const popupName = document.createElement("span");
  popupIdentity.append(popupFace, popupEmblem.node(), popupName);
  popup.append(popupClose, popupIdentity, popupTitle, popupValue, popupNote);
  let popupAnchor;
  let anchorOffsetX = 0;
  let anchorOffsetY = 0;
  function closePopup() {
    popup.hidden = true;
    popupAnchor?.removeAttribute("data-inspected");
    popupAnchor = null;
  }
  popupClose.addEventListener("click", closePopup);
  document.addEventListener("pointerdown", event => {
    if (!popup.contains(event.target)) closePopup();
  }, true);
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      const mark = popupAnchor?.closest(".chart-mark");
      closePopup();
      mark?.focus({ preventScroll: true });
    }
  });
  window.addEventListener("scroll", () => {
    if (!popupAnchor) return;
    const box = popupAnchor.getBoundingClientRect();
    if (!popupAnchor.isConnected || box.bottom < document.querySelector(".masthead").getBoundingClientRect().bottom || box.top > innerHeight) {
      closePopup();
    } else {
      placePopup(box);
    }
  }, { passive: true });
  window.addEventListener("resize", closePopup);

  function showPoint(input, row) {
    const mark = input.currentTarget;
    const target = input.target.closest("[data-grid-day], [data-rank-point]");
    const event = row.event || row;
    const game = event.game;
    const info = games[game];
    const release = mark.hasAttribute("data-jump-date") ? row.event : event;
    popupFace.className = info.world;
    popupFace.dataset.face = release ? faceKey(release) : "";
    popupFace.hidden = false;
    popupEmblem.selectAll("*").remove();
    stamp(popupEmblem, game, 0, 0, 11.5, info.color, info.color);
    popupName.textContent = release ? (release.featured || "Selectable rerun pool") + " · " + release.name : game + " · Game icon";
    let title, value, note;
    if (mark.hasAttribute("data-jump-date")) {
      title = shortDate(row.date) + " · daily jump";
      value = rankText(row.before) + " → " + rankText(row.after) + "   (+" + row.gain + " places)";
      note = row.event ? row.event.name + (row.event.date === row.iso ? " · Update day" : " · Day after update") : "Outside an update window";
    } else if (mark.closest("#climb-chart")) {
      const point = target?.dataset.rankPoint;
      const when = day => shortDate(d3.utcDay.offset(calendar(event.date), day));
      if (point === "start") {
        title = "Starting rank · " + when(-3) + " – " + when(-1);
        value = rankText(event.baselineRank) + " median starting rank";
        note = "Daily ranks before release: " + [-3, -2, -1].map(day => rankText(event.ranks.get(day))).join(" · ");
      } else if (point === "peak") {
        const peakDates = [0, 1, 2, 3].filter(day => event.ranks.get(day) === event.peakRank).map(when);
        title = "Early peak · " + peakDates.join(" / ");
        value = rankText(event.peakRank) + " peak · Up " + n(event.earlyGain) + " places";
        note = "Starting rank " + rankText(event.baselineRank) + " before the " + dateText(event) + " release.";
      } else {
        title = "Climb · " + dateText(event) + " release";
        value = rankText(event.baselineRank) + " start → " + rankText(event.peakRank) + " peak";
        note = "Up " + n(event.earlyGain) + " places from the pre-release median.";
      }
    } else {
      const day = row.day ?? (target?.hasAttribute("data-grid-day") ? Number(target.dataset.gridDay) : null);
      title = day == null ? dateText(event) + " release" : formatDay(day) + " · " + shortDate(d3.utcDay.offset(calendar(event.date), day));
      const rank = day == null ? event.day7Rank : event.ranks.get(day);
      value = (day == null ? "Day 7 · " : "") + rankText(rank) + (rank == null ? "" : rank <= 50 ? " · Top 50" : " · Outside Top 50");
      const prior = day == null ? null : event.ranks.get(day - 1);
      const delta = prior == null || rank == null ? "" : prior === rank ? "Unchanged from yesterday. " :
        (prior > rank ? "Up " : "Down ") + Math.abs(prior - rank) + " from yesterday. ";
      note = delta + event.top50Days + " of 13 days in the Top 50.";
    }
    popupTitle.textContent = games[game].label + " · " + title;
    popupValue.textContent = value;
    popupNote.textContent = note;
    popup.style.setProperty("--popup-ink", games[game].color);
    if (!popup.isConnected) document.body.append(popup);
    popupAnchor?.removeAttribute("data-inspected");
    popupAnchor = target || mark;
    popupAnchor.setAttribute("data-inspected", "true");
    popup.hidden = false;
    const box = popupAnchor.getBoundingClientRect();
    const pointer = input.type === "click" && input.detail > 0;
    anchorOffsetX = pointer ? Math.max(0, Math.min(box.width, input.clientX - box.left)) : Math.min(box.width / 2, 70);
    anchorOffsetY = pointer ? Math.max(0, Math.min(box.height, input.clientY - box.top)) : 0;
    placePopup(box);
  }

  function placePopup(box) {
    const x = box.left + anchorOffsetX;
    const y = box.top + anchorOffsetY;
    const left = Math.max(8, Math.min(innerWidth - popup.offsetWidth - 8, x - popup.offsetWidth / 2));
    const top = y - popup.offsetHeight - 12;
    const navBottom = document.querySelector(".masthead").getBoundingClientRect().bottom;
    const above = top >= Math.max(8, navBottom + 3) || y + 15 + popup.offsetHeight > innerHeight - 8;
    popup.dataset.side = above ? "above" : "below";
    popup.style.setProperty("--tip-x", Math.max(13, Math.min(popup.offsetWidth - 13, x - left)) + "px");
    popup.style.left = left + "px";
    popup.style.top = Math.max(8, Math.min(innerHeight - popup.offsetHeight - 8, above ? top : y + 15)) + "px";
  }

  function accessibleMark(selection, label, onPreview, onPin, onLeave) {
    selection.attr("tabindex", 0).attr("role", "button")
      .attr("aria-label", label).attr("aria-pressed", "false").classed("chart-mark", true)
      .style("cursor", "pointer").style("outline", "none")
      .on("pointerenter focus", (event, datum) => {
        d3.select(event.currentTarget).select(".plot-focus").attr("opacity", 1);
        onPreview(datum);
      })
      .on("pointerleave blur", (event, datum) => {
        d3.select(event.currentTarget).select(".plot-focus").attr("opacity", 0);
        onLeave(datum);
      })
      .on("click", (event, datum) => {
        event.stopPropagation();
        onPin(datum);
        showPoint(event, datum);
      })
      .on("keydown", (event, datum) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          event.stopPropagation();
          onPin(datum);
          showPoint(event, datum);
        }
      });
    return selection;
  }

  function addSvg(chapter, height, title, description) {
    const container = host(chapter, "chart");
    if (!container) return null;
    const measured = container.clientWidth;
    const width = measured >= 220 ? measured : clips.get(container);
    if (!width) return null;
    if (popupAnchor && container.contains(popupAnchor)) closePopup();
    clips.set(container, width);
    const tag = "plot-" + chapter;
    const svg = d3.select(container).selectAll("svg").data([null]).join("svg")
      .attr("width", "100%").attr("viewBox", [0, 0, width, height])
      .attr("role", "group").attr("aria-labelledby", tag + "-title " + tag + "-desc")
      .attr("focusable", "false").style("display", "block")
      .style("font-family", "inherit").style("font-variant-numeric", "tabular-nums");
    svg.selectAll("*").remove();
    svg.append("title").attr("id", tag + "-title").text(title);
    svg.append("desc").attr("id", tag + "-desc").text(description);
    return { svg, width, height };
  }

  function label(root, x, y, value, options = {}) {
    return root.append("text").attr("x", x).attr("y", y)
      .attr("font-size", options.size || 11).attr("font-weight", options.weight || 550)
      .attr("text-anchor", options.anchor || "start").attr("fill", options.fill || color.muted)
      .attr("dominant-baseline", "middle").attr("pointer-events", "none").text(value);
  }

  function line(root, x1, x2, y1, y2, options = {}) {
    return root.append("line").attr("x1", x1).attr("x2", x2).attr("y1", y1).attr("y2", y2)
      .attr("stroke", options.stroke || color.line).attr("stroke-width", options.weight || 1)
      .attr("stroke-linecap", options.cap || "butt")
      .attr("stroke-dasharray", options.dash || null).attr("pointer-events", "none");
  }

  function rectangle(root, x, y, width, height, options = {}) {
    return root.append("rect").attr("x", x).attr("y", y)
      .attr("width", Math.max(0, width)).attr("height", Math.max(0, height))
      .attr("rx", options.radius || 0).attr("fill", options.fill || "transparent")
      .attr("stroke", options.stroke || null).attr("stroke-width", options.weight || null);
  }

  function circle(root, x, y, radius, fill, stroke, weight = 1) {
    return root.append("circle").attr("cx", x).attr("cy", y).attr("r", radius)
      .attr("fill", fill).attr("stroke", stroke || null).attr("stroke-width", weight);
  }

  function stamp(root, game, x, y, radius, fill, stroke, weight = 1) {
    const info = games[game];
    const solid = fill !== color.white && fill !== "none";
    const symbol = root.append("g").attr("class", "game-symbol")
      .attr("transform", "translate(" + x + "," + y + ") scale(" + radius / 11.5 + ")");
    symbol.append("path").attr("class", "game-stamp").attr("d", info.stamp)
      .attr("fill", fill).attr("stroke", stroke).attr("stroke-width", weight)
      .attr("stroke-linejoin", "round").attr("vector-effect", "non-scaling-stroke");
    if (radius >= 4.6) {
      const detailInk = solid ? info.enamel : (stroke || info.color);
      symbol.append("path").attr("d", info.facet).attr("fill", detailInk)
        .attr("opacity", solid ? .94 : .55).attr("pointer-events", "none");
      if (radius >= 7) {
        symbol.append("path").attr("d", info.engraving).attr("fill", "none")
          .attr("stroke", detailInk).attr("stroke-width", 1).attr("stroke-linecap", "round")
          .attr("stroke-linejoin", "round").attr("pointer-events", "none");
      }
    }
    return symbol;
  }

  // Ornament follows the measured segment exactly. Ranking coordinates never change.
  function gameRoute(root, game, geometry) {
    const info = games[game];
    const track = root.append("g").attr("class", "game-route " + info.world)
      .attr("aria-hidden", "true").attr("pointer-events", "none").attr("fill", "none");
    const shapes = {
      "Genshin Impact": [[2, info.color], [1.2, "#fff2bc", "1 7"]],
      "Honkai: Star Rail": [[4.4, info.color], [1.8, "#eee7ff"], [1.8, info.color, "1.3 5"]],
      "Wuthering Waves": [[7, info.color, null, .15], [2.5, info.color]],
      "Arknights": [[2.1, info.color], [4.2, info.color, "1.7 9"]]
    };
    for (const [width, paint, dash, opacity] of shapes[game]) {
      track.append("path").attr("d", geometry).attr("stroke", paint).attr("stroke-width", width)
        .attr("stroke-linecap", "round").attr("stroke-linejoin", "round")
        .attr("stroke-dasharray", dash || null).attr("opacity", opacity ?? 1);
    }
  }

  function faceKey(event) {
    if (!event.featured) return null;
    return event.featured === "Yumemizuki Mizuki" ? "mizuki" : event.featured.toLowerCase().replaceAll(" ", "-");
  }

  function portrait(group, event, cx, cy, size, variant = "color") {
    group.append("foreignObject").attr("x", cx - size / 2).attr("y", cy - size / 2)
      .attr("width", size).attr("height", size).attr("pointer-events", "none").attr("aria-hidden", "true")
      .append("xhtml:span").attr("class", "mark-portrait " + gameInfo(event).world)
      .attr("data-face", faceKey(event)).attr("data-release", event.id).attr("data-variant", variant);
  }

  function rowLabel(group, event, y, small, focused) {
    const game = gameInfo(event);
    const who = event.featured === "Yumemizuki Mizuki" ? "Mizuki" : event.featured || "Rerun pool";
    const text = small ? dateText(event) : (focused ? who : game.label) + " · " + dateText(event);
    portrait(group, event, 12, y, 20);
    label(group, 27, y, text, { size: small ? 9.4 : 11, weight: 650, fill: game.color });
  }

  function chartKey(chapter, game) {
    const head = document.querySelector("#" + chapter + " .figure-head");
    const key = d3.select(head).selectAll("span.plot-game-key").data(game ? [games[game]] : []).join("span")
      .attr("class", "plot-game-key").style("--key-color", item => item.color);
    key.each(function(item) {
      if (this.dataset.world === item.world) return;
      this.dataset.world = item.world;
      this.replaceChildren();
      const svg = d3.select(this).append("svg").attr("viewBox", "-14 -14 28 28").attr("aria-hidden", "true");
      stamp(svg, game, 0, 0, 11.5, item.color, item.color, .8);
      d3.select(this).append("span").text(game + " releases");
    });
  }

  function focusRing(root, x, y, radius) {
    return circle(root, x, y, radius, "none", color.accent, 1.5)
      .attr("class", "plot-focus").attr("opacity", 0).attr("pointer-events", "none");
  }

  function buttonSet(chapter, values, active, attribute, onClick) {
    const parent = host(chapter, "controls");
    if (!parent) return;
    d3.select(parent).selectAll("button.chart-control").data(values, value => value.key)
      .join("button")
      .attr("type", "button").attr("class", "chart-control")
      .attr("data-" + attribute, value => value.key)
      .attr("aria-pressed", value => String(value.key === active))
      .attr("aria-label", value => value.aria || null)
      .text(value => value.label)
      .on("click", (_, value) => onClick(value.key));
  }

  function detail(chapter, title, description, options = {}) {
    const container = host(chapter, "detail");
    if (!container) return;
    container.setAttribute("aria-live", "polite");
    container.setAttribute("aria-atomic", "true");
    // Keep focused controls mounted while an identical pinned detail is revisited.
    const detailKey = JSON.stringify([title, description, options.pinned, options.event?.id, options.jumpLabel, !!options.action]);
    if (container.dataset.detailKey === detailKey) return;
    container.dataset.detailKey = detailKey;
    container.dataset.pinned = String(!!options.pinned);
    container.replaceChildren();
    const titleNode = document.createElement("strong");
    titleNode.textContent = title;
    const text = document.createElement("span");
    text.textContent = description;
    const paragraph = document.createElement("p");
    paragraph.className = "chart-detail-copy";
    paragraph.append(titleNode, " ", text);
    container.append(paragraph);
    if (options.action) {
      const action = document.createElement("button");
      action.type = "button";
      action.className = "chart-detail-action";
      action.dataset.chartJump = "path";
      action.textContent = options.jumpLabel || "See daily ranks";
      action.addEventListener("click", options.action);
      container.append(action);
    }
  }

  function formatDay(day) {
    return day === 0 ? "Launch day" : "Day " + day;
  }

  function buildJumps(data) {
    const byGame = d3.group(data.daily, row => row.game);
    return Object.keys(games).flatMap(game => {
      const dates = new Map((byGame.get(game) || []).map(row => [row.date, row.rank]));
      const gameEvents = data.events.filter(event => event.game === game);
      const windows = new Map(gameEvents.flatMap(event => [[event.date, event], [iso(d3.utcDay.offset(calendar(event.date), 1)), event]]));
      return d3.utcDay.range(seasonalStart, d3.utcDay.offset(seasonalEnd, 1)).flatMap(date => {
        const exact = iso(date);
        const before = dates.get(iso(d3.utcDay.offset(date, -1)));
        const after = dates.get(exact);
        if (before == null || after == null) return [];
        return [{ game, date, iso: exact, before, after, gain: before - after, event: windows.get(exact) }];
      });
    });
  }

  function render(data, options = {}) {
    current?.destroy();
    const allEvents = data.events.map(event => ({ ...event, ranks: pathLine(event) }));
    let events = allEvents;
    const comparable = events => events.filter(event => event.baselineRank != null && event.peakRank != null && event.earlyGain != null);
    const byId = new Map(events.map(event => [event.id, event]));
    let paired = comparable(events);
    const allJumps = buildJumps(data);
    let jumps = allJumps;
    let comparableWindows = jumps.filter(jump => jump.event).length;
    const maxGain = Math.max(100, d3.max(jumps, jump => jump.gain) || 0);
    const state = {
      threshold: 40,
      game: null,
      climbSort: "gain",
      holdSort: "game",
      pathPreset: "march",
      selected: null,
      timingPin: null,
      pathPin: null
    };

    function paintSelections() {
      for (const chapter of ["climb", "hold"]) {
        const container = host(chapter, "chart");
        if (!container) continue;
        for (const mark of container.querySelectorAll("[data-event-id]")) {
          const active = mark.dataset.eventId === state.selected;
          mark.setAttribute("aria-pressed", String(active));
          const tint = mark.querySelector(".plot-selected");
          if (tint) tint.setAttribute("opacity", active ? 1 : 0);
        }
      }
    }

    function setEvent(event, switchPath = true) {
      if (!event) return;
      state.selected = event.id;
      if (switchPath) {
        state.pathPreset = "selected";
        state.pathPin = null;
        drawPath();
      }
      paintSelections();
      options.onEvent?.(event);
    }

    function jumpToPath(event) {
      setEvent(event);
      options.onJump?.("path");
    }

    function timingGroup(row) {
      if (!row.event) return "outside";
      return row.event.date === row.iso ? "release" : "next";
    }

    function timingWindowLabel(row) {
      const group = timingGroup(row);
      if (group === "outside") return "outside the selected update windows";
      return group === "release" ? "on the update date" : "one day after the update";
    }

    let timingOverview = "";
    function timingDetail(row = state.timingPin) {
      if (!row) {
        detail("timing", timingOverview,
          "Select a symbol for the exact date and ranks. Its height shows how many places the game gained.");
        return;
      }
      const pinned = row === state.timingPin;
      detail("timing", gameInfo(row).label + " · " + shortDate(row.date),
        "+" + row.gain + " places in a day, from " + rankText(row.before) + " to " + rankText(row.after) + ". " +
        (row.event ? row.event.name + (row.event.date === row.iso ? " · update day." : " · next day.") : "Outside the selected update windows."),
        { pinned, event: row.event, action: row.event ? () => jumpToPath(byId.get(row.event.id)) : null });
    }

    function bridge(id, releases, recap, question) {
      const scene = d3.select("#" + id);
      const portraits = scene.select(".bridge-portraits").selectAll("figure").data(releases, row => row.id)
        .join(enter => {
          const figure = enter.append("figure");
          figure.append("i").attr("aria-hidden", "true");
          figure.append("figcaption");
          return figure;
        });
      portraits.select("i").attr("class", row => gameInfo(row).world).attr("data-face", faceKey);
      portraits.select("figcaption").text(row => row.featured || row.name);
      scene.select(".bridge-recap").text(recap);
      scene.select("h2").text(question);
    }

    function drawTiming() {
      chartKey("timing", state.game);
      const points = jumps.filter(jump => jump.gain >= state.threshold);
      const releases = state.game ? [...new Set(points.map(point => point.event).filter(Boolean))]
        .sort((a, b) => a.date.localeCompare(b.date)) : [];
      const entries = d3.select("#timing-releases").selectAll("li").data(releases, event => event.id).join(enter => {
        const item = enter.append("li");
        const button = item.append("button").attr("type", "button");
        button.append("i").attr("aria-hidden", "true");
        const copy = button.append("span");
        copy.append("strong");
        copy.append("small");
        return item;
      });
      entries.select("button").attr("aria-label", event => "See daily ranks for " + eventTitle(event))
        .on("click", (_, event) => jumpToPath(byId.get(event.id)));
      entries.select("i").attr("class", event => "mark-portrait " + gameInfo(event).world)
        .attr("data-face", faceKey);
      entries.select("strong").text(event => event.featured || event.name);
      entries.select("small").text(event => dateText(event) + (event.name === "Selectable rerun pool" ? " · Rerun" : ""));
      const inWindow = points.filter(jump => jump.event).length;
      const onRelease = points.filter(jump => timingGroup(jump) === "release").length;
      const cutoff = state.threshold + "+";
      host("timing", "base").textContent = "Update day and the next day covered " + comparableWindows + " of " + jumps.length + " comparable game-days.";
      host("timing", "lead").textContent = points.length ? "They accounted for " + inWindow + " of " + points.length +
        " jumps of at least " + state.threshold + " places." : "No jumps reached " + state.threshold + " places.";
      host("timing", "breakdown").textContent = "At " + cutoff + " places: " + onRelease +
        " on update day, " + (inWindow - onRelease) + " the next day, and " + (points.length - inWindow) + " outside the window.";
      timingOverview = points.length ? inWindow + " of " + points.length + " jumps of " + cutoff + " places occurred in update windows." :
        "No jumps reached " + cutoff + " places.";
      const largest = d3.greatest(points.filter(row => row.event), row => row.gain);
      const example = largest ? " The " + (largest.event.featured || largest.event.name) +
        " update saw a one-day gain of " + largest.gain + " places." : "";
      bridge("from-timing", largest ? [largest.event] : [], timingOverview + example,
        points.length ? "Where did those climbs end?" : "How high did these updates reach?");
      const summary = host("timing", "stat");
      if (summary) summary.textContent = points.length ? inWindow + " / " + points.length : "No jumps";
      buttonSet("timing", thresholds.map(value => ({ key: value, label: value + "+", aria: value + " or more places" })),
        state.threshold, "threshold", threshold => {
          state.threshold = threshold;
          state.timingPin = null;
          drawTiming();
        });
      const dims = addSvg("timing", 370, "Rank gains by timing relative to a game update",
        inWindow + " of " + points.length + " jumps of at least " + state.threshold +
        " places fell on an update day or the next day. Those days account for " + comparableWindows + " of " +
        jumps.length + " comparable days. Portraits identify the update behind each window. Outside-window jumps use a dotted game icon. Height is the number of places gained.");
      if (!dims) return;
      const { svg, width, height } = dims;
      const small = mobile(width);
      const groups = [
        { id: "outside", label: "Outside window" },
        { id: "release", label: "Update day" },
        { id: "next", label: "Next day" }
      ];
      const x0 = small ? 32 : 47;
      const x1 = width - 7;
      const y0 = 104;
      const y1 = height - 45;
      const cardWidth = (width - 10) / 2;
      const x = d3.scaleBand().domain(groups.map(group => group.id)).range([x0, x1]);
      const y = d3.scaleLinear().domain([0, maxGain]).nice(5).range([y1, y0]);
      const center = group => x(group) + x.bandwidth() / 2;
      const percentage = d3.format(".0%");
      const radius = state.game ? (small ? 11 : 17) : (small ? 8.3 : 13);

      for (const card of [
        { left: 0, count: comparableWindows, total: jumps.length, heading: "Comparable days in window" },
        { left: cardWidth + 10, count: inWindow, total: points.length, heading: "Large jumps in window" }
      ]) {
        const emphatic = card.left > 0;
        const inset = card.left + (small ? 8 : 12);
        rectangle(svg, card.left + .5, 2, cardWidth - 1, 64, {
          fill: emphatic ? "#eeedf6" : "#f6f4f7", stroke: "#e5e1ea", weight: 1, radius: 7
        });
        label(svg, inset, 17, card.heading, { size: width < 288 ? 7.6 : small ? 9.5 : 11, weight: 650 });
        label(svg, inset, 42, card.total ? percentage(card.count / card.total) : "—",
          { size: small ? 24 : 28, weight: 790, fill: emphatic ? color.accent : color.ink });
        label(svg, card.left + cardWidth - (small ? 8 : 12), 44, card.count + " of " + card.total,
          { size: small ? 9 : 11, anchor: "end", weight: 630 });
      }

      const windowX = x("release") + 2;
      rectangle(svg, windowX, y0 - 12, x1 - windowX, y1 - y0 + 15, { fill: "#f4f1f8", radius: 6 });
      line(svg, x("next"), x("next"), y0 - 5, y1, { dash: "2 4" });
      label(svg, x0, y0 - 22, "PLACES GAINED", { size: 9, weight: 740 });
      label(svg, x1 - 5, y0 - 22, "TWO-DAY UPDATE WINDOW", { size: small ? 8.7 : 10, anchor: "end", fill: color.accent, weight: 720 });
      for (const tick of y.ticks(5)) {
        line(svg, x0, x1, y(tick), y(tick), { stroke: tick === 0 ? "#d2cbdc" : color.line });
        label(svg, x0 - 6, y(tick), n(tick), { anchor: "end", size: small ? 9.5 : 11, weight: 570 });
      }

      const positions = new Map();
      for (const group of groups) {
        const mid = center(group.id);
        const placed = [];
        const step = 2 * radius + (state.game ? 7 : 3);
        const offsets = [0];
        for (let offset = step; offset < x.bandwidth() / 2 - radius; offset += step) offsets.push(offset, -offset);
        const rows = points.filter(point => timingGroup(point) === group.id)
          .sort((a, b) => b.gain - a.gain || a.iso.localeCompare(b.iso) || a.game.localeCompare(b.game));
        for (const point of rows) {
          const py = y(point.gain);
          const clearance = offset => d3.min(placed, other => Math.hypot(mid + offset - other.x, py - other.y)) ?? Infinity;
          const best = offsets.find(offset => clearance(offset) >= step);
          const limit = Math.max(0, Math.floor(x.bandwidth() / 2 - radius));
          const fallback = best == null ? d3.greatest(d3.range(-limit, limit + 1), clearance) : best;
          const px = mid + fallback;
          const position = { x: px, y: py };
          placed.push(position);
          positions.set(point, position);
        }
        if (!rows.length) label(svg, mid, (y0 + y1) / 2, "No jumps", { anchor: "middle", size: 10, fill: color.faint });
        label(svg, mid, y1 + 17, group.label, { anchor: "middle", size: width < 288 ? 9 : small ? 11 : 12, weight: 700, fill: color.ink });
        label(svg, mid, y1 + 33, rows.length + (rows.length === 1 ? " jump" : " jumps"),
          { anchor: "middle", size: small ? 9 : 10 });
      }

      const marks = svg.append("g").selectAll("g").data(points).join("g")
        .attr("data-jump-game", row => row.game).attr("data-jump-timing", timingGroup)
        .attr("data-jump-date", row => row.iso);
      accessibleMark(marks, point => gameInfo(point).label + " " + shortDate(point.date) + ", gained " + point.gain + " places, " +
        timingWindowLabel(point),
        point => timingDetail(point), point => {
          state.timingPin = point;
          paintTimingPin();
          timingDetail(point);
        }, () => timingDetail());
      const paintTimingPin = () => {
        marks.attr("aria-pressed", point => String(point === state.timingPin));
        marks.select(".plot-selected").attr("opacity", point => point === state.timingPin ? 1 : 0);
      };
      marks.each(function(point) {
        const mark = d3.select(this);
        const { x: cx, y: cy } = positions.get(point);
        const paint = gameInfo(point).color;
        circle(mark, cx, cy, radius + 3, "transparent");
        if (point.event) {
          portrait(mark, point.event, cx, cy, radius * 2);
        } else {
          portrait(mark, point, cx, cy, radius * 2, "game");
        }
        circle(mark, cx, cy, radius + 2.3, "none", paint, 1.25)
          .attr("class", "plot-selected").attr("pointer-events", "none");
        focusRing(mark, cx, cy, radius + 4.4);
      });
      paintTimingPin();
      timingDetail();
    }

    function climbDetail(event = byId.get(state.selected)) {
      if (!event || event.baselineRank == null) {
        detail("climb", "The left end is the early peak.",
          "A longer line shows more places gained. Click any row to pin its starting rank, early peak and follow-up.");
        return;
      }
      detail("climb", eventTitle(event) + " · " + dateText(event),
        rankText(event.baselineRank) + " before release → " + rankText(event.peakRank) + " at its early peak, up " + n(event.earlyGain) + " places.",
        { pinned: state.selected === event.id, event, action: () => jumpToPath(event) });
    }

    function drawClimb() {
      chartKey("climb", state.game);
      const sorter = state.climbSort === "peak"
        ? (a, b) => a.peakRank - b.peakRank || b.earlyGain - a.earlyGain
        : (a, b) => b.earlyGain - a.earlyGain || a.peakRank - b.peakRank;
      const rows = [...paired].sort(sorter);
      const examples = state.game ? [d3.greatest(paired, row => row.earlyGain)].filter(Boolean) : opening.map(id => byId.get(id));
      const peaks = examples.map(row => (row.featured || row.name) + " climbed " + n(row.earlyGain) +
        " places to " + rankText(row.peakRank) + ".").join(" ");
      bridge("after-peak", examples, peaks, examples.length === 1 ?
        "Where was that release a week later?" : "Who was still in the Top 50 a week later?");
      buttonSet("climb", [{ key: "gain", label: "Biggest climb" }, { key: "peak", label: "Highest peak" }],
        state.climbSort, "sort", value => {
          state.climbSort = value;
          drawClimb();
        });
      const rowHeight = 35;
      const header = 55;
      const dims = addSvg("climb", header + rows.length * rowHeight + 10,
        "Paired rank rails showing the climb and early peak for each update",
        "The axis starts with rank one on the left. A square portrait with a dashed rim shows the starting rank. A round portrait shows the early peak. Line length counts places climbed.");
      if (!dims) return;
      const { svg, width } = dims;
      const small = mobile(width);
      const x0 = small ? Math.min(103, width * 0.32) : Math.min(210, width * 0.3);
      const x1 = width - (small ? 35 : 56);
      const x = d3.scaleLinear().domain([1, 200]).range([x0, x1]);
      const positions = small ? [1, 50, 100, 150, 200] : [1, 25, 50, 100, 150, 200];
      label(svg, 5, 11, "UPDATE", { size: 9, weight: 760 });
      label(svg, x0, 11, small ? "BEST RANK ←" : "BETTER RANKS TO THE LEFT", { size: 9, weight: 760 });
      label(svg, width - 3, 11, "GAIN", { size: 9, weight: 760, anchor: "end" });

      const marks = svg.append("g").selectAll("g").data(rows).join("g").attr("data-event-id", event => event.id);
      const grids = svg.insert("g", ":first-child").attr("aria-hidden", "true");
      for (const tick of positions) {
        line(grids, x(tick), x(tick), 34, header + rows.length * rowHeight - 11, { dash: "2 4" });
        label(svg, x(tick), 27, "#" + tick, { size: small ? 9 : 10, anchor: "middle", weight: 610 });
      }
      accessibleMark(marks, event => eventTitle(event) + ", " + dateText(event) + ", climbed " + event.earlyGain + " places from " +
        rankText(event.baselineRank) + " to " + rankText(event.peakRank), event => climbDetail(event),
        event => { setEvent(event); climbDetail(event); holdDetail(event); }, () => climbDetail());
      marks.each(function(event, index) {
        const group = d3.select(this);
        const y = header + index * rowHeight;
        const game = gameInfo(event);
        const isOpening = opening.includes(event.id);
        rectangle(group, 0, y - 11, width, 23, { radius: 3 })
          .attr("fill", isOpening ? "#f1edf7" : "transparent")
          .attr("opacity", isOpening ? .65 : 1);
        rectangle(group, 1, y - 11, width - 2, 22, { radius: 3, fill: "#e9dff6" })
          .attr("class", "plot-selected").attr("opacity", 0).attr("pointer-events", "none");
        rectangle(group, 1, y - 11, width - 2, 22, { radius: 3, stroke: color.accent, weight: 1.2 })
          .attr("class", "plot-focus").attr("opacity", 0).attr("pointer-events", "none");
        rowLabel(group, event, y, small, state.game);
        if (state.game) {
          gameRoute(group, event.game, "M" + x(event.peakRank) + "," + y + "H" + x(event.baselineRank));
        } else {
          line(group, x(event.peakRank), x(event.baselineRank), y, y, { stroke: game.color, weight: isOpening ? 3.5 : 2, cap: "round" });
        }
        const endpoints = [
          { key: "start", x: x(event.baselineRank) },
          { key: "peak", x: x(event.peakRank) }
        ];
        for (const point of endpoints) {
          const end = group.append("g").attr("data-rank-point", point.key);
          const closePair = Math.abs(endpoints[1].x - endpoints[0].x) < (small ? 18 : 25);
          const size = closePair ? 15 : small ? 17 : 24;
          const cy = closePair ? y + (point.key === "start" ? 8 : -8) : y;
          if (closePair) line(end, point.x, point.x, y, cy, { stroke: game.color });
          circle(end, point.x, cy, size / 2 + 1, "transparent");
          portrait(end, event, point.x, cy, size, point.key === "start" ? "muted" : "color");
        }
        label(group, width - 5, y, "+" + n(event.earlyGain), { anchor: "end", fill: game.color, size: small ? 10 : 12, weight: 770 });
      });
      paintSelections();
      climbDetail();
    }


    function holdDetail(event = byId.get(state.selected), day = null) {
      if (!event) {
        const top50Count = events.filter(update => update.day7Rank != null && update.day7Rank <= 50).length;
        detail("hold", top50Count + " of " + events.length + " updates held a Top-50 position on Day 7.",
          "The outlined column marks Day 7. Select an update to pin its count and one-week rank.");
        return;
      }
      const checkpointRank = event.day7Rank;
      const dayText = day == null ? "" : " " + formatDay(day) + " was " + rankText(event.ranks.get(day)) + ".";
      detail("hold", eventTitle(event) + " · " + dateText(event),
        event.top50Days + " of 13 days in the Top 50. Day 7 rank " + rankText(checkpointRank) + "." + dayText,
        { pinned: state.selected === event.id, event, action: () => jumpToPath(event) });
    }

    function drawHold() {
      chartKey("hold", state.game);
      const rows = [...events].sort((a, b) => {
        if (state.holdSort === "day7") return a.day7Rank - b.day7Rank;
        if (state.holdSort === "days") return b.top50Days - a.top50Days || a.day7Rank - b.day7Rank;
        return Object.keys(games).indexOf(a.game) - Object.keys(games).indexOf(b.game) || a.date.localeCompare(b.date);
      });
      buttonSet("hold", [{ key: "game", label: state.game ? "By release date" : "By game" }, { key: "days", label: "Most Top-50 days" },
        { key: "day7", label: "Best on Day 7" }], state.holdSort, "view", value => {
        state.holdSort = value;
        drawHold();
      });
      const header = 58;
      const rowHeight = 31;
      const dims = addSvg("hold", header + rows.length * rowHeight + 24, "Day-by-day Top-50 grid for " + rows.length + " updates",
        "Each row is one update. A portrait means the title ranked in the Top 50 that day. A small hollow dot means it ranked outside. Day 7 is outlined.");
      if (!dims) return;
      const { svg, width, height } = dims;
      const small = mobile(width);
      const x0 = small ? Math.min(95, width * 0.29) : Math.min(184, width * 0.27);
      const x1 = width - (small ? 49 : 98);
      const cell = (x1 - x0) / DAYS.length;
      const markSize = Math.max(5, Math.min(24, cell - 1.5));
      const dayX = day => x0 + (day + .5) * cell;
      const rowsEnd = header + (rows.length - 1) * rowHeight + 12;

      label(svg, 5, 16, "UPDATE", { size: 9, weight: 760 });
      label(svg, x0, 16, "DAYS SINCE RELEASE", { size: 9, weight: 760 });
      label(svg, width - (small ? 21 : 60), 16, small ? "TOP 50" : "TOTAL", { size: 9, weight: 760, anchor: "middle" });
      if (!small) label(svg, width - 20, 16, "DAY 7", { size: 9, weight: 760, anchor: "middle" });

      rectangle(svg, dayX(7) - cell / 2 + 1, 28, cell - 2, rowsEnd - 27,
        { fill: "#eff1f5", stroke: "#aeb3be", weight: 1, radius: 4 });
      for (const day of DAYS) {
        const priority = [0, 7, 12].includes(day);
        const abbreviate = small && !priority && day % 2 !== 0;
        if (abbreviate) continue;
        label(svg, dayX(day), 39, day === 0 ? "D0" : n(day), {
          size: small ? 8 : 10, anchor: "middle", weight: priority ? 770 : 530, fill: day === 7 ? color.ink : color.muted
        });
      }
      const marks = svg.append("g").selectAll("g").data(rows).join("g").attr("data-event-id", event => event.id);
      accessibleMark(marks, event => eventTitle(event) + ", " + dateText(event) + ", " + event.top50Days +
        " Top-50 days, rank " + event.day7Rank + " on day seven",
        event => holdDetail(event), event => { setEvent(event); holdDetail(event); climbDetail(event); }, () => holdDetail());
      marks.each(function(event, index) {
        const group = d3.select(this);
        const y = header + index * rowHeight;
        const isExample = march.includes(event.id);
        const game = gameInfo(event);
        rectangle(group, 0, y - 10, width, 21, { radius: 3 })
          .attr("fill", isExample ? "#edf4f380" : "transparent");
        rectangle(group, 1, y - 10, width - 2, 20, { radius: 3, fill: "#e8ddf5" })
          .attr("class", "plot-selected").attr("opacity", 0).attr("pointer-events", "none");
        rectangle(group, 1, y - 10, width - 2, 20, { radius: 3, stroke: color.accent, weight: 1.2 })
          .attr("class", "plot-focus").attr("opacity", 0).attr("pointer-events", "none");
        rowLabel(group, event, y, small, state.game);
        for (const day of DAYS) {
          const rank = event.ranks.get(day);
          const within = rank != null && rank <= 50;
          const cellGroup = group.append("g").attr("data-grid-day", day).classed("day-cell", true)
            .on("pointerenter", () => holdDetail(event, day));
          rectangle(cellGroup, dayX(day) - cell / 2, y - rowHeight / 2, cell, rowHeight);
          // Outside the Top 50: a small hollow dot, so Top-50 days pop out as portraits.
          if (within) portrait(cellGroup, event, dayX(day), y, markSize, "color");
          else cellGroup.append("circle").attr("cx", dayX(day)).attr("cy", y).attr("r", Math.max(2.5, markSize * .16))
            .attr("fill", "none").attr("stroke", "#a39cad").attr("stroke-width", 1.2).attr("pointer-events", "none");
        }
        label(group, width - (small ? 21 : 60), y, n(event.top50Days) + "/13", {
          size: small ? 10 : 12, anchor: "middle", fill: color.ink, weight: 740
        });
        if (!small) label(group, width - 20, y, rankText(event.day7Rank), {
          size: 11, anchor: "middle", fill: event.day7Rank <= 50 ? game.color : color.muted,
          weight: event.day7Rank <= 50 ? 760 : 560
        });
      });
      if (rows.length) {
        portrait(svg, rows[0], 10, height - 12, 17);
        label(svg, 23, height - 12, "Top 50", { size: 10 });
        svg.append("circle").attr("cx", 84).attr("cy", height - 12).attr("r", 3.2)
          .attr("fill", "none").attr("stroke", "#a39cad").attr("stroke-width", 1.2);
        label(svg, 97, height - 12, "Outside Top 50", { size: 10 });
      }
      paintSelections();
      holdDetail();
    }

    function pathDetail(row = state.pathPin) {
      if (!row) {
        if (state.pathPreset === "march") {
          detail("path", "Both updates recorded seven Top-50 days.",
            "The March 4 release held #48 on Day 7. March 26 fell to #51, just outside the cutoff. Select a symbol for its daily rank.");
        } else if (state.pathPreset === "opening") {
          detail("path", "The two releases from the opening, aligned on launch day.",
            "Wuthering Waves climbed farther. Genshin stayed in the Top 50 on all 13 observed days.");
        } else {
          const selected = byId.get(state.selected);
          detail("path", selected ? eventTitle(selected) + " · " + dateText(selected) : "Select an update to see its daily path.",
            selected ? "Day 7 rank " + rankText(selected.day7Rank) + ". Select a symbol for its daily rank." :
              "Every trace is aligned on its release date.");
        }
        return;
      }
      const rank = row.event.ranks.get(row.day);
      const prior = row.event.ranks.get(row.day - 1);
      const change = (prior == null || rank == null) ? "" :
        prior === rank ? " Same rank as the previous date." :
        prior > rank ? " Up " + (prior - rank) + " places from the previous date." :
          " Down " + (rank - prior) + " places from the previous date.";
      detail("path", gameInfo(row.event).label + " · " + dateText(row.event) + " release",
        formatDay(row.day) + " ranked " + rankText(rank) + (rank <= 50 ? ", in the Top 50." : ", outside the Top 50.") + change,
        { pinned: state.pathPin?.event.id === row.event.id && state.pathPin.day === row.day });
    }

    function drawPathControls() {
      const presets = [];
      if (!state.game || state.game === "Genshin Impact") presets.push({ key: "march", label: "Compare March releases" });
      if (!state.game) presets.push({ key: "opening", label: "Opening examples" });
      if (state.selected && presets.length) presets.push({ key: "selected", label: "Selected update" });
      buttonSet("path", presets, state.pathPreset, "preset", value => {
        state.pathPreset = value;
        state.pathPin = null;
        drawPath();
      });
      const chosen = state.pathPreset === "selected" ? byId.get(state.selected) : null;
      const group = chosen?.game || state.game || (state.pathPreset === "march" ? "Genshin Impact" : null);
      const gameButtons = d3.select("#path-games").selectAll("button").data(Object.keys(games)).join(enter => {
        const button = enter.append("button").attr("type", "button")
          .attr("class", game => "game-key " + games[game].world).attr("data-path-game", game => game);
        button.append("i").attr("class", "game-portrait").attr("aria-hidden", "true");
        button.append("span").text(game => games[game].label);
        button.append("svg").attr("class", "motif-key").attr("viewBox", "-13 -13 26 26")
          .attr("aria-hidden", "true").each(function(game) {
            stamp(d3.select(this), game, 0, 0, 11.5, "currentColor", "currentColor", .5);
          });
        return button;
      });
      gameButtons.attr("aria-pressed", game => String(game === group))
        .attr("aria-controls", "path-releases").attr("aria-label", game => "Browse releases for " + game)
        .on("click", (_, game) => {
          if (state.game && state.game !== game) changeGame(game);
          else if (chosen?.game !== game) selectRelease(allEvents.find(row => row.game === game));
        });
      const releases = allEvents.filter(row => row.game === group);
      const choices = d3.select("#path-releases").selectAll("button").data(releases, row => row.id).join(enter => {
        const button = enter.append("button").attr("type", "button").attr("class", "release-choice");
        button.append("i").attr("aria-hidden", "true");
        const label = button.append("span");
        label.append("strong");
        label.append("small");
        return button;
      });
      choices.attr("data-release-choice", row => row.id)
        .attr("aria-pressed", row => String(chosen?.id === row.id)).on("click", (_, row) => selectRelease(row));
      choices.select("i").attr("class", row => "mark-portrait " + gameInfo(row).world).attr("data-face", faceKey);
      choices.select("strong").text(row => row.featured || row.name);
      choices.select("small").text(dateText);
    }

    function selectRelease(row) {
      setEvent(row);
      holdDetail(row);
      climbDetail(row);
    }

    function drawPath() {
      drawPathControls();
      const series = (state.pathPreset === "march" ? march : state.pathPreset === "opening" ? opening : [state.selected])
        .map(id => byId.get(id)).filter(Boolean);
      const [first, second] = series;
      chartKey("path", first && (!second || first.game === second.game) ? first.game : null);
      const chapter = document.getElementById("path");
      const card = document.getElementById("release-card");
      card.hidden = series.length !== 1;
      if (!card.hidden) {
        chapter.dataset.world = gameInfo(first).world;
        card.className = "release-card " + gameInfo(first).world;
        card.dataset.face = faceKey(first);
        card.href = first.sourceUrl;
        document.getElementById("release-name").textContent = first.featured || "Selectable rerun pool";
        document.getElementById("release-label").textContent = dateText(first) + " · " + (first.name === "Selectable rerun pool" ? "Selectable returning operator" : "Featured character");
      } else {
        delete chapter.dataset.world;
      }
      const recap = series.map(row => (row.featured || row.name) + " spent " + row.top50Days +
        (row.top50Days === 1 ? " day" : " days") + " in the Top 50.").join(" ");
      bridge("inside-week", series, state.pathPreset === "march" ?
        "Furina and Varesa each spent seven days in the Top 50." : recap,
        state.pathPreset === "march" ? "Were they the same seven days?" :
        second ? "When did their paths diverge?" : "What happened between launch and Day 7?");
      const title = host("path", "title");
      const lead = host("path", "lead");
      if (state.pathPreset === "march") {
        title.textContent = "Seven days each. Different days.";
        lead.textContent = "Both March updates spent seven days in the Top 50. On Day 7, the " +
          dateText(first) + " Genshin Impact release ranked " + rankText(first.day7Rank) +
          " and the " + dateText(second) + " release ranked " + rankText(second.day7Rank) + ".";
      } else if (state.pathPreset === "opening") {
        title.textContent = "After the two climbs, who stayed in the Top 50?";
        lead.textContent = first.game + " (" + dateText(first) + ") spent " + first.top50Days +
          " of 13 days in the Top 50. " + second.game + " (" + dateText(second) + ") spent " +
          second.top50Days + ". On Day 7 they ranked " + rankText(first.day7Rank) + " and " + rankText(second.day7Rank) + ".";
      } else if (first) {
        title.textContent = first.game + " · " + dateText(first) + " update";
        lead.textContent = first.name + " ranked " + rankText(first.day7Rank) + " on Day 7 and spent " +
          first.top50Days + " of the 13 days in the Top 50.";
      }
      const dims = addSvg("path", 329, "Daily rank paths aligned on release date",
        "Higher on the page is better. The shaded band is the Top 50, and the vertical line marks Day 7. When comparing two updates, the first has a solid line and the second has a dashed line. Each observation uses the portrait of its featured release. Nearby portraits are separated with short leaders.");
      if (!dims) return;
      const { svg, width, height } = dims;
      const small = mobile(width);
      const x0 = small ? 30 : 46;
      const x1 = width - (small ? 25 : 35);
      const y0 = 57;
      const y1 = height - 41;
      const maxRank = state.pathPreset === "march" ? 100 : 200;
      const x = d3.scaleLinear().domain([0, 12]).range([x0, x1]);
      const y = d3.scaleLinear().domain([1, maxRank]).range([y0, y1]);
      const seriesStyle = row => {
        const second = series.indexOf(row) === 1;
        return { game: row.game, paint: gameInfo(row).color, dash: second ? "6 4" : null };
      };
      rectangle(svg, x0, y(1), x1 - x0, y(50) - y(1), { fill: color.top50 });
      label(svg, x1 - 5, y(1) + 13, "TOP 50", { anchor: "end", fill: "#396952", size: 9, weight: 760 });
      for (const rank of maxRank === 100 ? [1, 25, 50, 75, 100] : [1, 50, 100, 150, 200]) {
        line(svg, x0, x1, y(rank), y(rank), { stroke: rank === 50 ? "#7a9c88" : color.line, dash: rank === 50 ? "4 4" : null });
        label(svg, x0 - 6, y(rank), "#" + rank, { anchor: "end", size: 9, weight: rank === 50 ? 760 : 550 });
      }
      line(svg, x(7), x(7), y0, y1, { stroke: color.muted, dash: "3 4" });
      for (const day of [0, 2, 4, 7, 10, 12]) {
        label(svg, x(day), y1 + 17, day === 0 ? "Launch" : day === 7 ? "Day 7" : n(day), {
          anchor: "middle", size: 10, weight: day === 7 ? 760 : 570, fill: day === 7 ? color.ink : color.muted
        });
      }
      const legend = svg.append("g").attr("aria-hidden", "true");
      series.forEach((event, index) => {
        const style = seriesStyle(event);
        const lx = x0 + index * (x1 - x0) / 2;
        line(legend, lx, lx + 23, 30, 30, { stroke: style.paint, dash: style.dash, weight: 2, cap: "round" });
        portrait(legend, event, lx + 7, 30, small ? 17 : 23);
        const title = (event.featured || "Rerun pool") + " · " + dateText(event);
        label(legend, lx + 30, 30, title, { size: small ? 9 : 11, weight: 690, fill: style.paint });
        const points = DAYS.map(day => ({ day, rank: event.ranks.get(day) }));
        const path = d3.line().defined(point => point.rank != null).x(point => x(point.day)).y(point => y(point.rank));
        if (series.length === 1) {
          gameRoute(svg, event.game, path(points));
        } else {
          svg.append("path").attr("d", path(points)).attr("fill", "none")
            .attr("stroke", style.paint).attr("stroke-width", 2.7).attr("stroke-dasharray", style.dash)
            .attr("stroke-linecap", "round").attr("stroke-linejoin", "round").attr("pointer-events", "none");
        }
      });
      const rows = series.flatMap(event => DAYS.map(day => ({ event, day })).filter(row => event.ranks.get(row.day) != null));
      const marks = svg.append("g").selectAll("g").data(rows).join("g")
        .attr("data-path-day", row => row.day).attr("data-path-event", row => row.event.id);
      const paintPath = () => {
        marks.attr("aria-pressed", row => String(state.pathPin?.event.id === row.event.id && state.pathPin.day === row.day));
        marks.select(".plot-selected")
          .attr("opacity", row => state.pathPin?.event.id === row.event.id && state.pathPin.day === row.day ? 1 : 0);
      };
      accessibleMark(marks, row => gameInfo(row.event).label + " " + dateText(row.event) + " release, " + formatDay(row.day) +
        ", rank " + row.event.ranks.get(row.day), row => pathDetail(row), row => {
        state.pathPin = row;
        paintPath();
        pathDetail(row);
      }, () => pathDetail());
      marks.each(function(row) {
        const group = d3.select(this);
        const rank = row.event.ranks.get(row.day);
        const style = seriesStyle(row.event);
        const marked = row.day === 7;
        const px = x(row.day);
        const py = y(rank);
        const within = rank <= 50;
        const size = Math.min(marked || row.day === 0 ? 30 : 23, (x(1) - x(0)) * .86);
        let cy = py;
        if (series.length === 2) {
          const peer = series.find(event => event !== row.event);
          const peerRank = peer.ranks.get(row.day);
          if (peerRank != null) {
            const separation = size + 3 - Math.abs(py - y(peerRank));
            if (separation > 0) {
              const above = rank < peerRank || (rank === peerRank && row.event === first);
              cy += (above ? -1 : 1) * separation / 2;
              line(group, px, px, py, cy, { stroke: style.paint, weight: 1.4 });
              rectangle(group, px - 1.5, py - 1.5, 3, 3, { fill: style.paint });
            }
          }
        }
        circle(group, px, cy, size / 2 + 1, "transparent");
        portrait(group, row.event, px, cy, size, within ? "color" : "muted");
        circle(group, px, cy, size / 2 + 1.5, "none", style.paint, 1.4)
          .attr("class", "plot-selected").attr("opacity", 0).attr("pointer-events", "none");
        focusRing(group, px, cy, size / 2 + 3);
        if (marked) {
          const offset = state.pathPreset === "march" ? (series.indexOf(row.event) === 0 ? -14 : 15) : (within ? -12 : 13);
          const labelX = px + size / 2 + 3;
          const labelY = cy + offset;
          line(svg, px + 4, labelX - 2, py, labelY, { stroke: style.paint });
          rectangle(svg, labelX - 2, labelY - 7, 35, 14, { fill: color.white, radius: 3 }).attr("pointer-events", "none");
          label(svg, labelX, labelY, rankText(rank), { size: 10, weight: 780, fill: style.paint });
        }
      });
      paintPath();
      pathDetail();
    }

    const redraw = { timing: drawTiming, climb: drawClimb, hold: drawHold, path: drawPath };
    const scopedCopy = ["#hero-title", ".hero-deck", ".hero-study", "#timing-title", "#climb-title",
      "#climb .section-intro > p:last-child", "#climb .figure-head p", "#hold-title", "#hold .figure-head p"];
    const hookTitle = document.getElementById("hook-title");
    const openingQuestion = hookTitle.textContent;
    const initialCopy = scopedCopy.map(selector => document.querySelector(selector).innerHTML);
    function changeGame(game) {
      if (state.game === game) return;
      closePopup();
      state.game = game;
      events = game ? allEvents.filter(row => row.game === game) : allEvents;
      paired = comparable(events);
      jumps = game ? allJumps.filter(row => row.game === game) : allJumps;
      comparableWindows = jumps.filter(row => row.event).length;
      state.selected = game ? events[0].id : null;
      state.pathPreset = game ? "selected" : "march";
      state.pathPin = state.timingPin = null;
      document.getElementById("all-proof").hidden = !!game;
      document.getElementById("all-proof").open = false;
      hookTitle.textContent = game ? "How close did " + games[game].label + " get to the top?" : openingQuestion;
      document.getElementById("game-summary").hidden = !game;
      if (game) {
        const info = games[game];
        document.body.dataset.world = info.world;
        const peak = d3.min(events, row => row.peakRank);
        const best = events.find(row => row.peakRank === peak);
        const within = events.filter(row => row.day7Rank != null && row.day7Rank <= 50).length;
        const copy = [game, "Follow the selected releases through their launch-week climbs and their next 12 days on the chart.",
          events.length + " selected updates · Jan–Mar 2025", "When did " + info.label + " jump?",
          "How high did " + info.label + " climb?", "Across " + paired.length + " releases with a starting rank, the median climb was " +
          n(d3.median(paired, row => row.earlyGain)) + " places.", paired.length + " updates with both ranks",
          within + " of " + events.length + " updates were in the Top 50 on Day 7.", events.length + " updates · Days 0–12"];
        scopedCopy.forEach((selector, i) => { document.querySelector(selector).textContent = copy[i]; });
        const heroFace = document.querySelector("#game-summary i");
        heroFace.className = "game-portrait " + info.world;
        heroFace.dataset.face = faceKey(best);
        document.querySelector("#game-summary h2").textContent = rankText(peak) + " best early rank";
        document.querySelector("#game-summary p").textContent = (best.featured || best.name) + " · " + dateText(best) + " release · launch through Day 3";
      } else {
        delete document.body.dataset.world;
        scopedCopy.forEach((selector, i) => { document.querySelector(selector).innerHTML = initialCopy[i]; });
      }
      d3.selectAll(".world-selector [data-game]").attr("aria-pressed", function() { return String(this.dataset.game === (game || "")); });
      Object.values(redraw).forEach(draw => draw());
    }
    d3.selectAll(".world-selector [data-game]").on("click.world", function() { changeGame(this.dataset.game || null); });
    d3.selectAll(".world-selector [data-game]").filter(function() { return !!this.dataset.game; }).each(function() {
      const key = d3.select(this).selectAll("svg.motif-key").data([this.dataset.game]).join("svg")
        .attr("class", "motif-key").attr("viewBox", "-13 -13 26 26").attr("aria-hidden", "true");
      key.selectAll("*").remove();
      stamp(key, this.dataset.game, 0, 0, 11.5, "currentColor", "currentColor", 0.5);
      this.title = this.dataset.game + " · " + games[this.dataset.game].motif;
    });
    d3.selectAll(".cake-mark").each(function() {
      const game = this.dataset.cakeGame;
      const motif = d3.select(this);
      motif.selectAll("g.game-symbol").remove();
      stamp(motif, game, 0, 0, 11.5, games[game].color, "#503f39", 1);
    });
    const renderedWidths = new Map();
    const observer = new ResizeObserver(entries => {
      for (const entry of entries) {
        const chapter = entry.target.id.replace(/-chart$/, "");
        const width = Math.round(entry.contentRect.width);
        if (width < 220 || width === renderedWidths.get(chapter)) continue;
        renderedWidths.set(chapter, width);
        redraw[chapter]();
      }
    });
    for (const [chapter, draw] of Object.entries(redraw)) {
      const container = host(chapter, "chart");
      if (!container) continue;
      renderedWidths.set(chapter, container.clientWidth);
      draw();
      observer.observe(container);
    }
    const initialWorld = new URLSearchParams(location.search).get("game");
    const initialGame = Object.keys(games).find(game => games[game].world === initialWorld);
    if (initialGame) changeGame(initialGame);
    current = {
      openEvent(id) {
        const event = byId.get(id);
        if (event) {
          if (state.game && state.game !== event.game) changeGame(event.game);
          setEvent(event);
          climbDetail(event);
          holdDetail(event);
        }
        return !!event;
      },
      destroy() { observer.disconnect(); }
    };
    return current;
  }

  window.UpdateCharts = { render, openEvent: id => current?.openEvent(id) || false };
})();

