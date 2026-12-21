// Two small things: reveal on scroll, and a lightbox for images and slides.
(() => {
  document.getElementById("year").textContent = new Date().getFullYear();

  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
})();

(() => {
  const lb = document.getElementById("lightbox");
  if (!lb || !lb.showModal) return;
  const img = document.getElementById("lb-img");
  const cap = document.getElementById("lb-cap");
  let items = [], idx = 0;

  const show = (i) => {
    idx = (i + items.length) % items.length;
    img.src = items[idx].src; img.alt = items[idx].alt || ""; cap.textContent = items[idx].cap || "";
    lb.classList.toggle("single", items.length < 2);
    const n = items[(idx + 1) % items.length]; if (n) new Image().src = n.src;
  };
  const open = (list, i) => { items = list; show(i); lb.showModal(); document.body.style.overflow = "hidden"; };
  const unlock = () => { document.body.style.overflow = ""; };
  lb.addEventListener("cancel", unlock);
  lb.addEventListener("close", () => { unlock(); img.src = ""; });

  const thumbs = [...document.querySelectorAll(".strip .thumb")];
  const deck = thumbs.map((b) => ({ src: b.dataset.full, cap: b.dataset.cap, alt: b.querySelector("img")?.alt }));
  thumbs.forEach((b, i) => b.addEventListener("click", () => open(deck, i)));

  document.querySelectorAll("img.zoomable").forEach((im) => {
    im.addEventListener("click", () => {
      const fc = im.closest("figure")?.querySelector("figcaption");
      open([{ src: im.currentSrc || im.src, alt: im.alt, cap: fc ? fc.textContent : "" }], 0);
    });
  });

  lb.addEventListener("click", (e) => {
    const act = e.target.closest("[data-lb]")?.dataset.lb;
    if (act === "close") lb.close();
    else if (act === "prev") show(idx - 1);
    else if (act === "next") show(idx + 1);
    else if (e.target === lb) lb.close();
  });
  document.addEventListener("keydown", (e) => {
    if (!lb.open || items.length < 2) return;
    if (e.key === "ArrowRight") show(idx + 1);
    if (e.key === "ArrowLeft") show(idx - 1);
  });
})();
