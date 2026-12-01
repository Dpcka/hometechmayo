import { renderCard } from "./reviews-ui.mjs";
const track = document.querySelector("#home-reviews-track");
const carousel = document.querySelector(".unified-review-carousel");
if (track && carousel) {
  let timer, paused = false, touching = false, visible = false, targetIndex = null;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const pause = carousel.querySelector("[data-unified-pause]");
  const indicators = carousel.querySelector("[data-unified-indicators]");
  const step = () => track.children[0].getBoundingClientRect().width + 20;
  const last = () => Math.max(0, Math.round((track.scrollWidth - track.clientWidth) / step()));
  const current = () => Math.min(last(), Math.round(track.scrollLeft / step()));
  let fitFrame;
  function fitVisibleCards() {
    const cards = [...track.children];
    const count = Math.max(1, Math.round((track.clientWidth + 20) / step()));
    cards.forEach(card => {card.style.minHeight = "";});
    const visibleCards = cards.slice(current(), current() + count);
    const height = Math.max(0, ...visibleCards.map(card => card.getBoundingClientRect().height));
    visibleCards.forEach(card => {card.style.minHeight = `${height}px`;});
    // Reserve only the height required by the visible group, not a tall off-screen review.
    track.style.height = `${height + 20}px`;
  }
  function queueFit() {
    cancelAnimationFrame(fitFrame);
    fitFrame = requestAnimationFrame(fitVisibleCards);
  }
  function go(index) {
    targetIndex = index;
    track.scrollTo({left: index * step(), behavior: motion.matches ? "instant" : "smooth"});
  }
  function move(direction) {
    go(((targetIndex ?? current()) + direction + last() + 1) % (last() + 1));
  }
  function updateIndicators() {
    const count = last() + 1;
    if (indicators.children.length !== count) {
      indicators.replaceChildren();
      for (let index = 0; index < count; index++) {
        const button = document.createElement("button");
        button.type = "button";
        button.setAttribute("aria-label", `Show reviews from ${index + 1}`);
        button.addEventListener("click", () => { go(index); schedule(); });
        indicators.append(button);
      }
    }
    [...indicators.children].forEach((button, index) => {
      if (index === current()) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
    });
    indicators.hidden = count < 2;
    for (const selector of ["[data-unified-prev]", "[data-unified-next]"])
      carousel.querySelector(selector).disabled = count < 2;
  }
  function schedule() {
    clearTimeout(timer);
    pause.hidden = motion.matches || last() === 0;
    if (!visible || paused || touching || motion.matches || document.hidden ||
        carousel.matches(":hover") || carousel.contains(document.activeElement)) return;
    timer = setTimeout(() => { move(1); schedule(); }, 6000);
  }
  for (const [selector, direction] of [["[data-unified-prev]", -1], ["[data-unified-next]", 1]])
    carousel.querySelector(selector).addEventListener("click", () => {move(direction); schedule();});
  pause.addEventListener("click", () => {
    paused = !paused;
    pause.textContent = paused ? "▶" : "Ⅱ";
    pause.setAttribute("aria-label", paused ? "Play review slideshow" : "Pause review slideshow");
    schedule();
  });
  carousel.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault(); move(e.key === "ArrowRight" ? 1 : -1); schedule();
    }
  });
  for (const event of ["mouseenter", "mouseleave", "focusin", "focusout"])
    carousel.addEventListener(event, () => queueMicrotask(schedule));
  track.addEventListener("touchstart", () => { targetIndex = null; touching = true; schedule(); }, {passive:true});
  for (const event of ["touchend", "touchcancel"])
    track.addEventListener(event, () => {touching = false; schedule();}, {passive:true});
  track.addEventListener("wheel", () => {targetIndex = null;}, {passive:true});
  track.addEventListener("scrollend", () => {targetIndex = null; updateIndicators();});
  track.addEventListener("scroll", () => {updateIndicators(); queueFit(); schedule();}, {passive:true});
  document.addEventListener("visibilitychange", schedule);
  motion.addEventListener("change", schedule);
  const sizeObserver = new ResizeObserver(() => {updateIndicators(); queueFit(); schedule();});
  sizeObserver.observe(track);
  [...track.children].forEach(card => sizeObserver.observe(card));
  document.fonts?.ready.then(queueFit);
  new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    schedule();
  }).observe(carousel);
  updateIndicators();
  fitVisibleCards();
  schedule();
  try {
    const response = await fetch("/api/reviews?limit=3");
    if (response.ok) {
      const {reviews} = await response.json();
      for (const review of reviews)
        if (!document.getElementById("review-" + review.id))
          track.append(renderCard(review, {compact:true}));
      [...track.children].forEach(card => sizeObserver.observe(card));
      updateIndicators();
      fitVisibleCards();
      schedule();
    }
  } catch { /* Existing attributed reviews remain available without the API. */ }
}
// Explicit project associations only. Existing card photographs/carousels are untouched.
const cards = document.querySelectorAll("[data-project-id]");
for (const card of cards) {
  const id = card.dataset.projectId;
  // New portfolio entries may not have an authorised Reviews database association.
  if (!id || card.dataset.websiteReviewAssociation === "disabled") continue;
  try {
    const response = await fetch(
      "/api/reviews?limit=1&project=" + encodeURIComponent(id),
    );
    if (!response.ok) continue;
    const { reviews } = await response.json();
    if (reviews[0]) {
      const link = document.createElement("a");
      link.className = "project-website-review";
      link.href = "/reviews#review-" + reviews[0].id;
      link.textContent = "Read the customer’s website review";
      card.append(link);
    }
  } catch {
    /* Association is optional. */
  }
}
