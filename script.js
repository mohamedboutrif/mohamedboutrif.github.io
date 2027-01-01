(() => {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const projects = [...document.querySelectorAll(".project")];
  let revealObserver;

  function configureReveals() {
    if (revealObserver) revealObserver.disconnect();
    document.documentElement.classList.remove("motion-ready");
    if (reducedMotion.matches || !("IntersectionObserver" in window)) return;

    revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08 });
    projects.forEach((project) => revealObserver.observe(project));
    document.documentElement.classList.add("motion-ready");
  }

  configureReveals();
  reducedMotion.addEventListener("change", configureReveals);

  const progress = document.querySelector(".scroll-progress");
  const navigation = [...document.querySelectorAll("[data-nav]")];
  const sections = ["home", "projects", "contact"].map((id) => document.getElementById(id));
  let scrollFrame = 0;

  function updateScroll() {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const fraction = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
    progress.style.transform = "scaleX(" + fraction + ")";

    const marker = window.scrollY + 130;
    let active = sections[0];
    sections.forEach((section) => {
      if (section.offsetTop <= marker) active = section;
    });
    if (fraction > 0.99) active = sections[sections.length - 1];
    navigation.forEach((link) => {
      if (link.getAttribute("href") === "#" + active.id) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
    scrollFrame = 0;
  }

  function scheduleScroll() {
    if (!scrollFrame) scrollFrame = window.requestAnimationFrame(updateScroll);
  }
  window.addEventListener("scroll", scheduleScroll, { passive: true });
  window.addEventListener("resize", scheduleScroll);
  updateScroll();

  const artwork = document.querySelector(".hero-art");
  const finePointer = window.matchMedia("(pointer: fine)");
  let pointerFrame = 0;
  let position;

  artwork.addEventListener("pointermove", (event) => {
    if (reducedMotion.matches || !finePointer.matches) return;
    const bounds = artwork.getBoundingClientRect();
    position = {
      x: ((event.clientX - bounds.left) / bounds.width - 0.5) * 12,
      y: ((event.clientY - bounds.top) / bounds.height - 0.5) * 9
    };
    if (!pointerFrame) {
      pointerFrame = window.requestAnimationFrame(() => {
        artwork.style.setProperty("--art-x", position.x.toFixed(2) + "px");
        artwork.style.setProperty("--art-y", position.y.toFixed(2) + "px");
        pointerFrame = 0;
      });
    }
  });
  function resetArtwork() {
    if (pointerFrame) window.cancelAnimationFrame(pointerFrame);
    pointerFrame = 0;
    artwork.style.removeProperty("--art-x");
    artwork.style.removeProperty("--art-y");
  }
  artwork.addEventListener("pointerleave", resetArtwork);
  reducedMotion.addEventListener("change", resetArtwork);
})();
