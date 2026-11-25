// Live estimate of what this page view costs, using the operational model of
// BIRDS (Shi & Ding, Findings of EMNLP 2026; github.com/TianyaoShi/BIRDS).
// Nothing is stored except the grid you pick, and nothing is sent anywhere.
(() => {
  const meter = document.querySelector("[data-meter]");
  if (!meter) return;

  // --- Electricity ---------------------------------------------------------
  // Data transfer: Sustainable Web Design Model v4, operational energy of
  // data centres (0.055) + networks (0.059) in kWh per GB.
  const KWH_PER_GB = 0.114;
  // Your device while the page is visible (attributional accounting, display
  // included): about 1.5 W for a phone or tablet, 20 W for a laptop or desktop.
  const mobile = (() => {
    const uad = navigator.userAgentData;
    if (uad && typeof uad.mobile === "boolean" && uad.mobile) return true;
    const ua = navigator.userAgent || "";
    if (/Android|iPhone|iPad|iPod|Mobile|Windows Phone/i.test(ua)) return true;
    if (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) return true; // iPadOS
    return matchMedia("(pointer: coarse) and (hover: none)").matches;
  })();
  const WATTS = mobile ? 1.5 : 20;

  // --- BIRDS operational model ----------------------------------------------
  // Grid midpoint intensities for 1 kWh of serving energy, 100-year horizon:
  // BIRDS Table 1, produced by bi_modeling/visualization/
  // analyze_operational_region_energy_impacts.py (year 2024, PUE 1.16, direct
  // cooling water from regional data or 0.36 L/kWh).
  // GW in kg CO2-eq, WC in m3, TA in kg SO2-eq, POF in kg NOx-eq.
  const GRIDS = {
    california: { name: "California", GW: 1.98e-1, WC: 5.58e-3, TA: 6.52e-5, POF: 1.57e-4 },
    uk: { name: "United Kingdom", GW: 1.59e-1, WC: 1.71e-3, TA: 1.72e-4, POF: 2.14e-4 },
    france: { name: "France", GW: 4.02e-2, WC: 6.4e-3, TA: 1.54e-4, POF: 1.53e-4 },
    norway: { name: "Norway", GW: 1.06e-2, WC: 2.38e-2, TA: 2.08e-5, POF: 1.6e-5 },
  };
  // Midpoint-to-endpoint factors Phi_c(100), ReCiPe 2016 hierarchist, summed
  // over terrestrial and freshwater ecosystems (BIRDS Table 4), species·yr per unit.
  const PHI = { GW: 2.8e-9, WC: 1.35e-8, TA: 2.12e-7, POF: 1.29e-7 };

  let grid = "california";
  try {
    const saved = localStorage.getItem("meter-grid");
    if (saved && GRIDS[saved]) grid = saved;
  } catch (_) { /* storage unavailable */ }

  const outs = {};
  document.querySelectorAll("[data-out]").forEach((el) => {
    (outs[el.dataset.out] ||= []).push(el);
  });
  const set = (key, html) => (outs[key] || []).forEach((el) => {
    if (el.innerHTML !== html) el.innerHTML = html;
  });

  // Bytes that crossed the network for this page (0 when cached).
  let transferred = 0;
  let weight = 0;
  const seen = new Set();
  const count = (entry) => {
    const key = entry.entryType + entry.name + entry.startTime;
    if (seen.has(key)) return;
    seen.add(key);
    transferred += entry.transferSize || 0;
    weight += entry.encodedBodySize || entry.transferSize || 0;
  };
  try {
    performance.getEntriesByType("navigation").forEach(count);
    performance.getEntriesByType("resource").forEach(count);
    new PerformanceObserver((list) => list.getEntries().forEach(count))
      .observe({ type: "resource", buffered: true });
  } catch (_) { /* older browsers: time-based estimate only */ }

  // Time the page has been visible.
  let visibleMs = document.hidden ? 0 : performance.now();
  let last = performance.now();
  document.addEventListener("visibilitychange", () => {
    const now = performance.now();
    if (document.hidden) visibleMs += now - last;
    last = now;
  });

  // --- Formatting ------------------------------------------------------------
  const sig3 = (x) => {
    if (!(x > 0)) return "0";
    const d = Math.max(0, 2 - Math.floor(Math.log10(x)));
    return x.toFixed(d);
  };
  const THIN = " ";
  // 4.51e-13 -> "0.000 000 000 000 451", significant digits marked.
  const tiny = (x) => {
    if (!(x > 0)) return "0." + ["000", "000", "000", "000", "000"].join(THIN);
    if (x >= 1) return '<span class="sig">' + x.toPrecision(3) + "</span>";
    let places = Math.max(3, 2 - Math.floor(Math.log10(x)));
    let n = Math.round(x * 10 ** places);
    if (n >= 1000) { places -= 1; n = Math.round(x * 10 ** places); }
    const digits = String(n).padStart(places, "0");
    let zeros = "0.";
    let sig = "";
    for (let i = 0; i < digits.length; i++) {
      const sep = i > 0 && i % 3 === 0 ? THIN : "";
      if (!sig && digits[i] === "0") zeros += sep + "0";
      else sig += sep + digits[i];
    }
    return zeros + '<span class="sig">' + sig + "</span>";
  };
  const sup = (e) => "<sup>" + String(e).replace("-", "\u2212") + "</sup>";
  const sci = (x, plain) => {
    if (!(x > 0)) return "0";
    const e = Math.floor(Math.log10(x));
    const m = (x / 10 ** e).toFixed(2);
    return plain ? m + " times 10 to the minus " + -e : m + "×10" + sup(e);
  };
  const mass = (kg) => {
    const g = kg * 1000;
    return g < 1 ? sig3(g * 1000) + "<small>mg CO<sub>2</sub>e</small>" : sig3(g) + "<small>g CO<sub>2</sub>e</small>";
  };
  const volume = (m3) => {
    const l = m3 * 1000;
    return l < 1 ? sig3(l * 1000) + "<small>mL</small>" : sig3(l) + "<small>L</small>";
  };
  const clock = (ms) => {
    const s = Math.floor(ms / 1000);
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  };
  const pct = (x) => (x >= 0.995 ? "99%" : x < 0.005 ? "<1%" : Math.round(x * 100) + "%");

  // --- Static text that depends on the device and grid ------------------------
  const showGrid = () => {
    const g = GRIDS[grid];
    set("grid-name", g.name);
    set("grid-gw", sci(g.GW) + " kg CO<sub>2</sub>e");
    set("grid-wc", sci(g.WC) + " m³");
    set("grid-ta", sci(g.TA) + " kg SO<sub>2</sub>e");
    set("grid-pof", sci(g.POF) + " kg NO<sub>x</sub>e");
    const perKwh = g.GW * PHI.GW + g.WC * PHI.WC + g.TA * PHI.TA + g.POF * PHI.POF;
    set("grid-bi", sci(perKwh));
  };
  set("device", mobile ? "a phone or tablet at 1.5 W" : "a laptop or desktop at 20 W");
  showGrid();

  const picker = meter.querySelector("[data-grid]");
  if (picker) {
    picker.value = grid;
    picker.addEventListener("change", () => {
      if (!GRIDS[picker.value]) return;
      grid = picker.value;
      try { localStorage.setItem("meter-grid", grid); } catch (_) { /* ignore */ }
      showGrid();
      render();
    });
  }

  // --- The running total -------------------------------------------------------
  function render() {
    const now = performance.now();
    if (!document.hidden) visibleMs += now - last;
    last = now;

    const kwh = (transferred / 1e9) * KWH_PER_GB + (WATTS * visibleMs) / 3.6e9;
    const g = GRIDS[grid];
    const mid = { GW: kwh * g.GW, WC: kwh * g.WC, TA: kwh * g.TA, POF: kwh * g.POF };
    const part = {
      GW: mid.GW * PHI.GW, WC: mid.WC * PHI.WC, TA: mid.TA * PHI.TA, POF: mid.POF * PHI.POF,
    };
    const bi = part.GW + part.WC + part.TA + part.POF;

    set("wh", sig3(kwh * 1000) + "<small>Wh</small>");
    set("co2", mass(mid.GW));
    set("water", volume(mid.WC));
    set("bio", tiny(bi));
    set("bio-sr", sci(bi, true) + " species-years");
    for (const k of ["GW", "WC", "TA", "POF"]) set("share-" + k, bi > 0 ? pct(part[k] / bi) : "–");
    set("kb", Math.max(1, Math.round(transferred / 1000)) + " kB");
    set("time", clock(visibleMs));
    if (weight) set("weight", Math.round(weight / 1000) + " kB");
  }

  // Once a second is enough, and keeps this tab's own wake-ups low.
  render();
  setInterval(render, 1000);
})();
