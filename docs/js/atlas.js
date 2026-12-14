// Karte und Zeitleiste: dieselben kuratierten Ereignisse, Auswahl in beiden synchron
(async () => {
  const pins = document.getElementById("atlas-pins");
  const time = document.getElementById("atlas-time");
  if (!pins || !time) return;
  const $ = (id) => document.getElementById(id);
  const T0 = 1300, T1 = 1800;

  const { width, height, events } = await fetch("data/events.json?v=d8510344").then((r) => r.json());
  const label = (e) => `${e.year}, ${e.place}`;

  const mapBtns = events.map((e, i) => {
    const b = document.createElement("button");
    b.className = "pin";
    b.dataset.cat = e.category;
    b.style.left = `${(e.x / width) * 100}%`;
    b.style.top = `${(e.y / height) * 100}%`;
    b.setAttribute("aria-label", label(e));
    b.addEventListener("click", () => select(i));
    pins.append(b);
    return b;
  });

  // Zeitleiste: Achse mit Jahrhunderten, Ereignisse als Striche
  const axis = document.createElement("div");
  axis.className = "tl__axis";
  for (let y = T0; y <= T1; y += 100) {
    const s = document.createElement("span");
    s.style.left = `${((y - T0) / (T1 - T0)) * 100}%`;
    s.textContent = y;
    axis.append(s);
  }
  time.append(axis);
  const timeBtns = events.map((e, i) => {
    const b = document.createElement("button");
    b.className = "tick";
    b.dataset.cat = e.category;
    b.style.left = `${((e.year - T0) / (T1 - T0)) * 100}%`;
    b.setAttribute("aria-label", label(e));
    b.innerHTML = `<span>${e.year}</span>`;
    b.addEventListener("click", () => select(i));
    time.append(b);
    return b;
  });

  function select(i) {
    const e = events[i];
    [mapBtns, timeBtns].forEach((list) => list.forEach((b, j) => b.setAttribute("aria-pressed", String(i === j))));
    $("entry-year").textContent = e.year;
    $("entry-place").textContent = e.place;
    $("entry-quote").textContent = e.quote;
    $("entry-gloss").textContent = e.gloss;
    const src = $("entry-src");
    src.textContent = [e.author, e.title_short].filter(Boolean).join(", ");
    src.title = e.title;
  }

  // Pfeiltasten blättern durch die Zeit
  time.addEventListener("keydown", (ev) => {
    const cur = timeBtns.findIndex((b) => b.getAttribute("aria-pressed") === "true");
    const order = events.map((e, i) => i).sort((a, b) => events[a].year - events[b].year);
    const pos = order.indexOf(cur);
    if (ev.key === "ArrowRight" && pos < order.length - 1) { select(order[pos + 1]); timeBtns[order[pos + 1]].focus(); }
    if (ev.key === "ArrowLeft" && pos > 0) { select(order[pos - 1]); timeBtns[order[pos - 1]].focus(); }
  });

  select(0);
})();
