(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Year
  const y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  // Nav border on scroll
  const nav = document.querySelector(".nav");
  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Reveal on enter
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  // Active nav link
  const links = [...document.querySelectorAll(".nav-links a")];
  const targets = links.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  const spy = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
    }
  }, { rootMargin: "-40% 0px -55% 0px" });
  targets.forEach((t) => spy.observe(t));

  // Gentle 3D tilt on figures (pointer devices only)
  if (!reduce && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll(".tilt").forEach((el) => {
      let raf = 0;
      el.addEventListener("pointermove", (ev) => {
        const r = el.getBoundingClientRect();
        const px = (ev.clientX - r.left) / r.width - 0.5;
        const py = (ev.clientY - r.top) / r.height - 0.5;
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          el.style.transform = `perspective(1100px) rotateX(${(-py * 5).toFixed(2)}deg) rotateY(${(px * 6).toFixed(2)}deg) translateY(-3px)`;
          el.style.boxShadow = "0 2px 4px rgba(22,20,18,.08), 0 30px 60px -18px rgba(22,20,18,.35)";
        });
      });
      el.addEventListener("pointerleave", () => {
        cancelAnimationFrame(raf);
        el.style.transform = "";
        el.style.boxShadow = "";
      });
    });
  }
})();

/* ---------------- lightbox ---------------- */
(() => {
  const lb = document.getElementById("lightbox");
  if (!lb || typeof lb.showModal !== "function") return;
  const img = document.getElementById("lb-img");
  const cap = document.getElementById("lb-cap");
  let items = [], idx = 0;

  const show = (i) => {
    idx = (i + items.length) % items.length;
    const it = items[idx];
    img.src = it.full; img.alt = it.alt || ""; cap.textContent = it.cap || "";
    lb.classList.toggle("single", items.length < 2);
    // warm the neighbours
    [idx + 1, idx - 1].forEach((k) => { if (items[k]) { const p = new Image(); p.src = items[k].full; } });
  };
  const open = (list, i) => { items = list; show(i); lb.showModal(); document.body.style.overflow = "hidden"; };
  const close = () => { lb.close(); };
  const unlock = () => { document.body.style.overflow = ""; };
  lb.addEventListener("cancel", unlock);
  lb.addEventListener("close", () => { unlock(); img.src = ""; });

  // Slide strips: siblings form one set
  document.querySelectorAll(".strip").forEach((strip) => {
    const thumbs = [...strip.querySelectorAll(".thumb")];
    const list = thumbs.map((t) => ({ full: t.dataset.full, cap: t.dataset.cap, alt: t.querySelector("img")?.alt }));
    thumbs.forEach((t, i) => t.addEventListener("click", () => open(list, i)));
  });
  // Poster and any single zoomable figure
  document.querySelectorAll(".poster").forEach((p) => {
    p.addEventListener("click", () => open([{ full: p.dataset.full, cap: p.dataset.cap, alt: p.querySelector("img")?.alt }], 0));
  });
  document.querySelectorAll(".frame > img").forEach((im) => {
    if (im.closest(".thumb, .poster")) return;
    im.classList.add("zoomable");
    im.addEventListener("click", () => {
      const fig = im.closest("figure");
      open([{ full: im.currentSrc || im.src, cap: fig?.querySelector("figcaption")?.textContent || "", alt: im.alt }], 0);
    });
  });

  lb.addEventListener("click", (e) => {
    const act = e.target.closest("[data-lb]")?.dataset.lb;
    if (act === "close") close();
    else if (act === "prev") show(idx - 1);
    else if (act === "next") show(idx + 1);
    else if (e.target === lb) close(); // backdrop
  });
  lb.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") show(idx + 1);
    else if (e.key === "ArrowLeft") show(idx - 1);
  });
})();
