/* Digital Alignment Solutions — shared interactions */
(function () {
  "use strict";

  /* ---- Mobile nav ---- */
  document.addEventListener("click", function (e) {
    const t = e.target.closest(".nav-toggle");
    if (t) {
      const links = document.querySelector(".nav-links");
      if (links) links.classList.toggle("open");
    }
    if (e.target.closest(".nav-links a")) {
      const links = document.querySelector(".nav-links");
      if (links) links.classList.remove("open");
    }
  });

  /* ---- Scroll reveal ---- */
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          io.unobserve(en.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  /* ---- Currency toggle (cars) ---- */
  // Items carry data-jmd and data-usd. Buttons .cur-toggle button[data-cur]
  window.DAS_RATE = 156; // JMD per 1 USD (sample)
  function fmt(n, cur) {
    const v = Math.round(n);
    if (cur === "USD")
      return "US$" + v.toLocaleString("en-US");
    return "J$" + v.toLocaleString("en-US");
  }
  function applyCurrency(cur) {
    document.querySelectorAll("[data-jmd]").forEach((el) => {
      const jmd = parseFloat(el.getAttribute("data-jmd"));
      el.textContent = cur === "USD" ? fmt(jmd / window.DAS_RATE, "USD") : fmt(jmd, "JMD");
    });
    document.querySelectorAll(".cur-toggle button").forEach((b) =>
      b.classList.toggle("active", b.getAttribute("data-cur") === cur)
    );
    try { localStorage.setItem("das_cur", cur); } catch (e) {}
  }
  document.addEventListener("click", function (e) {
    const b = e.target.closest(".cur-toggle button");
    if (b) applyCurrency(b.getAttribute("data-cur"));
  });
  (function initCur() {
    let saved = "JMD";
    try { saved = localStorage.getItem("das_cur") || "JMD"; } catch (e) {}
    if (document.querySelector("[data-jmd]")) applyCurrency(saved);
  })();

  /* ---- Generic catalog filtering (cars & parts) ---- */
  function setupFilter(scopeSel) {
    const scope = document.querySelector(scopeSel);
    if (!scope) return;
    const items = Array.from(scope.querySelectorAll("[data-item]"));
    const search = scope.querySelector("[data-filter='search']");
    const selects = Array.from(scope.querySelectorAll("select[data-filter-key]"));
    const chips = Array.from(scope.querySelectorAll(".chip[data-chip-key]"));
    const countEl = scope.querySelector("[data-count]");
    const noRes = scope.querySelector(".no-results");
    const state = { chip: {} };

    function run() {
      const q = (search && search.value || "").toLowerCase().trim();
      const selVals = {};
      selects.forEach((s) => { if (s.value) selVals[s.dataset.filterKey] = s.value.toLowerCase(); });
      let shown = 0;
      items.forEach((it) => {
        let ok = true;
        if (q) {
          const hay = (it.getAttribute("data-search") || it.textContent).toLowerCase();
          if (!hay.includes(q)) ok = false;
        }
        Object.keys(selVals).forEach((k) => {
          if ((it.getAttribute("data-" + k) || "").toLowerCase() !== selVals[k]) ok = false;
        });
        Object.keys(state.chip).forEach((k) => {
          const want = state.chip[k];
          if (want && want !== "all") {
            if ((it.getAttribute("data-" + k) || "").toLowerCase() !== want.toLowerCase()) ok = false;
          }
        });
        it.classList.toggle("hidden", !ok);
        if (ok) shown++;
      });
      if (countEl) countEl.textContent = shown;
      if (noRes) noRes.classList.toggle("hidden", shown !== 0);
    }
    if (search) search.addEventListener("input", run);
    selects.forEach((s) => s.addEventListener("change", run));
    chips.forEach((c) =>
      c.addEventListener("click", function () {
        const key = c.dataset.chipKey;
        const grp = chips.filter((x) => x.dataset.chipKey === key);
        grp.forEach((x) => x.classList.remove("active"));
        c.classList.add("active");
        state.chip[key] = c.dataset.chipVal;
        run();
      })
    );
    run();
  }
  setupFilter("[data-catalog]");

  /* ---- Forms (demo) ---- */
  function toast(msg) {
    let t = document.querySelector(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add("show");
    setTimeout(() => t.classList.remove("show"), 3800);
  }
  document.querySelectorAll("form[data-demo]").forEach((f) => {
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      toast(f.getAttribute("data-demo") || "Thank you! We’ll be in touch shortly.");
      f.reset();
    });
  });

  /* ---- Footer year ---- */
  document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
})();
