// Panorama: die Zahl der Ereignisse je Jahr als Gebirgssilhouette, Gipfel mit Hinweislinien
(async () => {
  const stage = document.getElementById("panorama");
  const svg = document.getElementById("panorama-svg");
  const axis = document.getElementById("panorama-axis");
  const cursor = document.getElementById("cursor");
  const readout = document.getElementById("readout");
  const peaks = [...document.querySelectorAll(".peaks li")];

  const NAMES = ["thunderstorms and hail", "wind and sky", "rain, snow, floods and ice", "plants, harvests and prices", "temperature", "society and nature"];
  const Y0 = 1000, Y1 = 1822;
  const NS = "http://www.w3.org/2000/svg";

  const data = await fetch("data/spectrum.json?v=a9ab9fc2").then((r) => r.json());
  const years = new Map(Object.entries(data.years).map(([y, v]) => [+y, v]));
  const totals = new Map([...years].map(([y, v]) => [y, v.reduce((a, b) => a + b, 0)]));

  // Höhenprofil: Ereignisse hoch 0,45 (frühe, dünn belegte Jahre bleiben Vorberge), mit Gauß geglättet
  function profile(sigma) {
    const n = Y1 - Y0 + 1, raw = new Float32Array(n), out = new Float32Array(n);
    for (const [y, t] of totals) raw[y - Y0] = Math.pow(t, 0.45);
    const r = Math.ceil(sigma * 3);
    for (let i = 0; i < n; i++) {
      let s = 0, w = 0;
      for (let d = -r; d <= r; d++) {
        const j = i + d;
        if (j < 0 || j >= n) continue;
        const k = Math.exp(-(d * d) / (2 * sigma * sigma));
        s += raw[j] * k; w += k;
      }
      out[i] = s / w;
    }
    const max = Math.max(...out);
    return out.map((v) => v / max);
  }
  const near = profile(2.4), far = profile(16);

  let w = 0, h = 0, rise = 0, selected = null;
  const x = (y) => ((y - Y0) / (Y1 - Y0)) * w;
  const yNear = (yr) => h - near[yr - Y0] * rise;

  function path(p, scale) {
    let d = `M0 ${h}`;
    for (let i = 0; i < p.length; i++) d += ` L${x(Y0 + i).toFixed(1)} ${(h - p[i] * rise * scale).toFixed(1)}`;
    return d + ` L${w} ${h} Z`;
  }

  // Beschriftungen in Etagen über dem Gebirge; je Etage erst rechts, dann links vom Gipfel versuchen
  function layoutLabels() {
    const tiers = [], GAP = 20;
    let tierH = 0;
    for (const li of peaks) {
      const px = x(+li.dataset.year), lw = li.offsetWidth;
      tierH = Math.max(tierH, li.offsetHeight + 18);
      for (let t = 0; ; t++) {
        const used = tiers[t] || [];
        const free = (a, b) => a >= 0 && b <= w && !used.some(([c, d]) => a < d + GAP && b > c - GAP);
        const side = free(px, px + lw) ? "right" : free(px - lw, px) ? "left" : null;
        if (!side) continue;
        (tiers[t] ||= []).push(side === "right" ? [px, px + lw] : [px - lw, px]);
        li.dataset.side = side;
        li.dataset.tier = t;
        break;
      }
    }
    peaks.forEach((li) => {
      li.style.left = `${(x(+li.dataset.year) / w) * 100}%`;
      li.style.top = `${li.dataset.tier * tierH}px`;
    });
    return tiers.length * tierH;
  }

  function draw() {
    const r = stage.getBoundingClientRect();
    w = r.width; h = r.height;
    const zone = layoutLabels();
    rise = Math.max(h * 0.5, h - zone - 24);
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    svg.innerHTML = "";
    const mk = (cls, d) => { const el = document.createElementNS(NS, "path"); el.setAttribute("class", cls); el.setAttribute("d", d); svg.append(el); };
    mk("range range--far", path(far, 0.78));
    mk("range range--near", path(near, 1));

    // Hinweislinie von der Beschriftung hinunter zum Grat
    peaks.forEach((li) => {
      const px = x(+li.dataset.year), line = document.createElementNS(NS, "line");
      line.setAttribute("class", "leader");
      line.setAttribute("x1", px); line.setAttribute("x2", px);
      line.setAttribute("y1", li.offsetTop + 2); line.setAttribute("y2", yNear(+li.dataset.year) - 3);
      svg.append(line);
    });

    axis.innerHTML = "";
    for (let y = 1000; y <= 1800; y += 100) {
      const s = document.createElement("span");
      s.style.left = `${((y - Y0) / (Y1 - Y0)) * 100}%`;
      s.textContent = y;
      axis.append(s);
    }
    if (selected) place(selected);
  }

  function sentence(yr) {
    const v = years.get(yr);
    if (!v) return `${yr}: no events recorded yet.`;
    const t = totals.get(yr), top = v.indexOf(Math.max(...v));
    return `${yr}: ${t.toLocaleString("en")} event${t === 1 ? "" : "s"}, mostly about ${NAMES[top]}.`;
  }

  function place(yr) {
    cursor.hidden = false;
    cursor.style.left = `${(x(yr) / w) * 100}%`;
    cursor.style.top = `${(yNear(yr) / h) * 100}%`;
    cursor.querySelector(".cursor__year").textContent = yr;
  }

  function yearAt(evt) {
    const r = stage.getBoundingClientRect();
    return Math.max(Y0, Math.min(Y1, Math.round(Y0 + ((evt.clientX - r.left) / r.width) * (Y1 - Y0))));
  }

  stage.addEventListener("pointermove", (e) => { const yr = yearAt(e); place(yr); readout.textContent = sentence(yr); });
  stage.addEventListener("pointerleave", () => {
    if (selected) { place(selected); readout.textContent = sentence(selected); }
    else { cursor.hidden = true; readout.textContent = "Events per year in the HISKLID collection, 1000–1822."; }
  });
  stage.addEventListener("click", (e) => { selected = yearAt(e); place(selected); readout.textContent = sentence(selected); });


  new ResizeObserver(draw).observe(stage);
  document.documentElement.classList.add("is-drawn");
})();
