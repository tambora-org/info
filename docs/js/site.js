// E-Mail-Adressen erst im Browser zusammensetzen (Schutz vor Adresssammlern)
document.querySelectorAll("a.mail[data-u][data-d]").forEach((a) => {
  const addr = `${a.dataset.u}@${a.dataset.d}`;
  a.href = `mailto:${addr}`;
  a.textContent = addr;
});

// Aktiven Abschnitt in der Leiste markieren
const ticks = new Map([...document.querySelectorAll(".topbar__nav a")].map((a) => [a.hash.slice(1), a]));
const observer = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    ticks.forEach((a) => a.removeAttribute("aria-current"));
    ticks.get(e.target.id)?.setAttribute("aria-current", "true");
  }
}, { rootMargin: "-45% 0px -50% 0px" });
ticks.forEach((_, id) => { const el = document.getElementById(id); if (el) observer.observe(el); });

// Leiste über dem Foto transparent, danach hell
const bar = document.getElementById("topbar");
const cover = document.getElementById("cover");
if (bar && cover) {
  new IntersectionObserver(([e]) => bar.classList.toggle("is-solid", !e.isIntersecting), { rootMargin: "-64px 0px 0px 0px" }).observe(cover);
}
