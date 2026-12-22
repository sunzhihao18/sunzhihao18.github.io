// Nav border once the page is scrolled
const nav = document.querySelector(".nav");
const updateNav = () => nav.classList.toggle("is-scrolled", window.scrollY > 8);
updateNav();
window.addEventListener("scroll", updateNav, { passive: true });

// Light/dark button: without a saved choice the page follows the system (prefers-color-scheme)
const themeButton = document.querySelector("[data-theme-toggle]");
const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
const isDark = () =>
  (document.documentElement.dataset.theme || (systemDark.matches ? "dark" : "light")) === "dark";
const labelTheme = () => {
  const dark = isDark();
  themeButton.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
  document
    .querySelectorAll('meta[name="theme-color"]')
    .forEach((m) => m.setAttribute("content", dark ? "#111113" : "#ffffff"));
};
if (themeButton) {
  labelTheme();
  systemDark.addEventListener("change", labelTheme);
  themeButton.addEventListener("click", () => {
    const theme = isDark() ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("theme", theme);
    } catch (e) {}
    labelTheme();
  });
}

// List each benchmark's methods in display order.
const benchmarks = [
  {
    name: "RoboDojo",
    logo: "static/images/benchmarks/robodojo.png",
    url: "https://robodojo-benchmark.com/leaderboard",
    metric: "Sim · Success Rate (%)",
    axisMax: 40,
    scores: {
      "π₀.₅": 6.93,
      OpenWAM: 11.92,
      "GPT-6 Astra": 22.48,
      InternW0: 23.91,
      WAX: 27.75,
    },
  },
  {
    name: "Mind2Act",
    logo: "static/images/benchmarks/mind2act.png",
    url: "https://mind2act-world.com/leaderboard.html#board-e2e",
    metric: "Clean · Success Rate (%)",
    axisMax: 20,
    // WAX Table 4 uses 900 public Clean validation episodes for WAX and 4,500 per baseline.
    scores: {
      FastWAM: 4.4,
      "π₀.₅": 7.56,
      OpenWAM: 8.76,
      InternW0: 9.04,
      WAX: 16.89,
    },
  },
  {
    name: "LocoMan",
    logo: "static/images/benchmarks/locoman.svg",
    url: "https://zhutengjie.github.io/LocoMan_page/#benchmark",
    showName: true,
    metric: "Base · Success Rate (%)",
    // Placeholder values for the local preview. Replace before publishing.
    scores: {
      OpenWAM: 50,
      "π₀.₅": 50,
      "GR00T N1.7": 50,
      "WB-WAM": 50,
      WAX: 50,
    },
  },
  {
    name: "Bench2Dex",
    logo: "static/images/benchmarks/bench2dex.png",
    url: "https://bench2dex.github.io/Bench2Dex-Leaderboard/?policy_scope=without-tactile#policy-leaderboard",
    metric: "Vision-Only · Score",
    axisBreak: [10, 30],
    scores: {
      "π₀.₅": 42.05,
      "Phoenix-MWA": 59.07,
      "GigaWorld-Policy-0.6": 64.64,
      DexWLA: 75.55,
      WAX: 75.63,
    },
  },
  {
    name: "DexJoCo",
    logo: "static/images/benchmarks/dexjoco.svg",
    url: "https://dexjoco.github.io/#dexjoco",
    metric: "Rand-Obj w/o iPad · Success Rate (%)",
    // WAX Table 2, one policy for all tasks, averaged over the ten tasks excluding iPad.
    scores: {
      "π₀.₅": 38.5,
      FastWAM: 52.9,
      DECO: 58,
      PointWAM: 69,
      WAX: 71.5,
    },
  },
  {
    name: "HandsOn",
    logo: "static/images/benchmarks/handson.svg",
    url: "https://llltttwww.github.io/HandsOn-website/leaderboard.html",
    metric: "Core-50 · Success Rate (%)",
    axisMax: 60,
    scores: {
      "GPT-6 Astra": 5.2,
      "π₀.₅": 24.86,
      FastWAM: 26.38,
      OpenWAM: 29.06,
      WAX: 49.86,
    },
  },
];

const benchmarkGrid = document.querySelector("[data-benchmarks]");
const chartTemplate = document.getElementById("benchmark-chart");
const barTemplate = document.getElementById("benchmark-bar");

for (const benchmark of benchmarks) {
  const chart = chartTemplate.content.firstElementChild.cloneNode(true);
  const link = chart.querySelector(".benchmark-link");
  const logo = link.querySelector("img");
  link.href = benchmark.url;
  logo.src = benchmark.logo;
  if (benchmark.showName) link.append(benchmark.name);
  else logo.alt = benchmark.name;
  chart.querySelector(".benchmark-metric").textContent =
    benchmark.metric ?? "Success Rate (%) · Illustrative data";
  const bars = chart.querySelector(".benchmark-bars");
  const axis = chart.querySelector(".benchmark-axis");
  const [lower, upper] = benchmark.axisBreak ?? [0, 0];
  const omitted = Math.min(...Object.values(benchmark.scores)) > upper ? upper - lower : 0;
  const range = (benchmark.axisMax ?? 100) - omitted;
  if (omitted > 0) {
    chart.style.setProperty("--break-position", `${(lower / range) * 100}%`);
    chart.classList.add("has-axis-break");
    chart.setAttribute("aria-description", `The vertical axis skips ${lower} to ${upper}.`);
  }
  for (let step = 0; step <= 4; step++) {
    const tick = document.createElement("span");
    const value = ((4 - step) * range) / 4;
    tick.textContent = value > lower ? value + omitted : value;
    axis.append(tick);
  }

  let selectedMethod = null;

  function highlightMethod(method) {
    for (const bar of bars.children) {
      bar.classList.toggle("is-muted", method !== null && bar.dataset.method !== method);
      bar.setAttribute("aria-pressed", bar.dataset.method === selectedMethod);
    }
  }

  for (const [method, value] of Object.entries(benchmark.scores)) {
    const bar = barTemplate.content.firstElementChild.cloneNode(true);
    const score = benchmark.metric ? value.toFixed(2) : value + "%";
    bar.dataset.method = method;
    const height = ((value - omitted) / range) * 100;
    bar.style.setProperty("--score", height + "%");
    bar.querySelector(".benchmark-value").textContent = score;
    bar.querySelector(".benchmark-method").textContent = method;
    bar.title = method;
    bar.setAttribute("aria-label", `${benchmark.name}, ${method}, ${score}`);

    bar.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "mouse" && selectedMethod === null) highlightMethod(method);
    });
    bar.addEventListener("pointerleave", () => highlightMethod(selectedMethod));
    bar.addEventListener("focus", () => {
      if (bar.matches(":focus-visible")) highlightMethod(method);
    });
    bar.addEventListener("blur", () => highlightMethod(selectedMethod));
    bar.addEventListener("click", () => {
      selectedMethod = selectedMethod === method ? null : method;
      highlightMethod(selectedMethod);
    });
    bars.append(bar);
  }
  chart.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      selectedMethod = null;
      highlightMethod(null);
    }
  });
  benchmarkGrid.append(chart);
}

// Each task tab selects a pair of robot rollouts; videos pause when off screen.
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const visibleVideos = new Set();
const film = document.querySelector("#hero-video");
const players = [...document.querySelectorAll("[data-clip-player]")];
const playVisible = (video) => {
  if (visibleVideos.has(video) && !reducedMotion.matches) video.play().catch(() => {});
};
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (isIntersecting) {
        visibleVideos.add(target);
        if (target === film) playFilmIfVisible();
        else playVisible(target);
      } else {
        visibleVideos.delete(target);
        target.pause();
      }
    });
  },
  { threshold: 0.4 },
);
players.forEach((player) => {
  const videos = [...player.querySelectorAll("video")];
  const tabs = [...player.querySelectorAll(".clip-tab")];
  const caption = player.querySelector("[data-clip-caption]");
  const strip = player.querySelector(".clip-tabs");
  const scrollButtons = [...player.querySelectorAll("[data-clip-scroll]")];
  const scrollBehavior = () => (reducedMotion.matches ? "auto" : "smooth");
  const updateScrollButtons = () => {
    const limit = Math.max(0, strip.scrollWidth - strip.clientWidth);
    scrollButtons.forEach((button) => {
      button.disabled =
        Number(button.dataset.clipScroll) < 0
          ? strip.scrollLeft <= 1
          : strip.scrollLeft >= limit - 1;
    });
  };
  scrollButtons.forEach((button) => {
    button.addEventListener("click", () => {
      strip.scrollBy({
        left: Number(button.dataset.clipScroll) * strip.clientWidth * 0.8,
        behavior: scrollBehavior(),
      });
    });
  });
  strip.addEventListener("scroll", updateScrollButtons, { passive: true });
  new ResizeObserver(updateScrollButtons).observe(strip);
  updateScrollButtons();

  const revealTab = (tab) => {
    const bounds = strip.getBoundingClientRect();
    const item = tab.getBoundingClientRect();
    let offset = 0;
    if (item.left < bounds.left + 4) offset = item.left - bounds.left - 4;
    else if (item.right > bounds.right - 4) offset = item.right - bounds.right + 4;
    if (offset) strip.scrollBy({ left: offset, behavior: scrollBehavior() });
  };

  // Touch scrolling stays native; mouse dragging moves only the thumbnail strip.
  let dragStart = null;
  let dragged = false;
  strip.addEventListener("dragstart", (event) => event.preventDefault());
  strip.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    dragged = false;
    dragStart = { x: event.clientX, scroll: strip.scrollLeft, pointerId: event.pointerId };
  });
  strip.addEventListener("pointermove", (event) => {
    if (!dragStart || event.pointerId !== dragStart.pointerId) return;
    const distance = event.clientX - dragStart.x;
    if (!dragged && Math.abs(distance) < 5) return;
    dragged = true;
    strip.classList.add("is-dragging");
    strip.setPointerCapture(event.pointerId);
    strip.scrollLeft = dragStart.scroll - distance;
    event.preventDefault();
  });
  const endDrag = (event) => {
    if (!dragStart || event.pointerId !== dragStart.pointerId) return;
    dragStart = null;
    strip.classList.remove("is-dragging");
    if (strip.hasPointerCapture(event.pointerId)) strip.releasePointerCapture(event.pointerId);
  };
  strip.addEventListener("pointerup", endDrag);
  strip.addEventListener("pointercancel", (event) => {
    endDrag(event);
    dragged = false;
  });
  strip.addEventListener(
    "click",
    (event) => {
      if (dragged && event.detail !== 0) {
        event.preventDefault();
        event.stopPropagation();
      }
      dragged = false;
    },
    true,
  );

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => {
      revealTab(tab);
      if (tab.classList.contains("is-active")) return;
      videos.forEach((video) => video.pause());
      tabs.forEach((item) => {
        item.classList.toggle("is-active", item === tab);
        item.setAttribute("aria-pressed", String(item === tab));
      });
      caption.textContent = tab.dataset.caption;
      videos.forEach((video, slot) => {
        video.poster = slot === 0 ? tab.dataset.poster : tab.dataset.posterSecond;
        video.src = slot === 0 ? tab.dataset.src : tab.dataset.srcSecond;
        video.setAttribute("aria-label", `${tab.dataset.caption}: rollout ${slot + 1}`);
        video.load();
        playVisible(video);
      });
    });
    tab.addEventListener("keydown", (event) => {
      let next;
      if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
      else if (event.key === "ArrowLeft") next = (index + tabs.length - 1) % tabs.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = tabs.length - 1;
      else return;
      event.preventDefault();
      tabs[next].focus({ preventScroll: true });
      tabs[next].click();
    });
  });
  videos.forEach((video) => observer.observe(video));
});
reducedMotion.addEventListener("change", () =>
  players.forEach((player) => {
    player.querySelectorAll("video").forEach((video) => {
      if (reducedMotion.matches) video.pause();
      else playVisible(video);
    });
  }),
);

// Play once, leaving the final frame visible until the visitor chooses replay.
const filmToggle = document.querySelector(".film-toggle");
let playRequested = !reducedMotion.matches;

function showClosingPose() {
  if (playRequested) return;
  if (film.readyState < 1) {
    film.addEventListener("loadedmetadata", showClosingPose, { once: true });
    return;
  }
  film.currentTime = Math.max(0, film.duration - 0.01);
}

function playFilmIfVisible() {
  if (!playRequested || document.hidden || !visibleVideos.has(film) || film.ended) return;
  film.play().catch((error) => {
    if (error.name === "NotAllowedError") {
      playRequested = false;
      showClosingPose();
    }
    updateFilmToggle();
  });
}

function updateFilmToggle() {
  filmToggle.classList.toggle("is-playing", !film.paused);
  filmToggle.setAttribute("aria-label", film.paused ? "Play video" : "Pause video");
}

filmToggle.hidden = false;
filmToggle.addEventListener("click", () => {
  if (!film.paused) {
    playRequested = false;
    film.pause();
    return;
  }
  if (film.ended || film.duration - film.currentTime < 0.02) film.currentTime = 0;
  playRequested = true;
  playFilmIfVisible();
});
film.addEventListener("play", updateFilmToggle);
film.addEventListener("pause", updateFilmToggle);
film.addEventListener("error", () => {
  film.hidden = true;
  filmToggle.hidden = true;
});
if (reducedMotion.matches) showClosingPose();
document.addEventListener("visibilitychange", () => {
  if (document.hidden) film.pause();
  else playFilmIfVisible();
});
observer.observe(film);

// Copy BibTeX
const copyBtn = document.querySelector(".copy-btn");
if (copyBtn) {
  const label = copyBtn.querySelector("span");
  copyBtn.addEventListener("click", async () => {
    const code = document.getElementById("bibtex-code");
    try {
      await navigator.clipboard.writeText(code.textContent);
      label.textContent = "Copied";
    } catch {
      // No clipboard access (e.g. plain http): select the text instead
      window.getSelection().selectAllChildren(code);
      label.textContent = "Selected";
    }
    setTimeout(() => (label.textContent = "Copy"), 1800);
  });
}
