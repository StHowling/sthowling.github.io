// Sticky navigation: a rule under the bar once the page scrolls, the current
// section marked in the bar, and a back-to-top button after the first screen.
(() => {
  const bar = document.querySelector(".top");
  const toTop = document.querySelector(".to-top");
  if (!bar) return;

  let ticking = false;
  const update = () => {
    ticking = false;
    const y = window.scrollY;
    bar.classList.toggle("is-stuck", y > 4);
    if (toTop) toTop.classList.toggle("is-shown", y > window.innerHeight * 0.8);
  };
  window.addEventListener("scroll", () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();

  const links = new Map();
  bar.querySelectorAll('nav a[href^="#"]').forEach((a) => {
    const section = document.getElementById(a.getAttribute("href").slice(1));
    if (section) links.set(section, a);
  });
  if (!links.size || !("IntersectionObserver" in window)) return;

  const visible = new Set();
  const mark = () => {
    // The first section in page order that crosses the band below the bar.
    let current = null;
    for (const section of links.keys()) {
      if (visible.has(section)) { current = section; break; }
    }
    links.forEach((a, section) => {
      if (section === current) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  };
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
    mark();
  }, { rootMargin: "-80px 0px -60% 0px" });
  links.forEach((_, section) => observer.observe(section));
})();
