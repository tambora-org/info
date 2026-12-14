// Videobänder: laden und laufen nur, wenn sichtbar; bei reduzierter Bewegung nur Standbild mit Startknopf
(() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll(".band").forEach((band) => {
    const video = band.querySelector("video");
    const btn = band.querySelector(".band__toggle");
    let userPaused = reduced;

    const show = (playing) => {
      btn.textContent = playing ? "Pause" : "Play";
      btn.setAttribute("aria-pressed", String(!playing));
    };
    show(!userPaused);

    btn.addEventListener("click", () => {
      userPaused = !video.paused;
      if (userPaused) video.pause(); else video.play().catch(() => {});
      show(!userPaused);
    });

    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !userPaused) {
        video.preload = "auto";
        video.play().catch(() => show(false));
      } else {
        video.pause();
      }
    }, { threshold: 0.25 }).observe(band);
  });
})();
