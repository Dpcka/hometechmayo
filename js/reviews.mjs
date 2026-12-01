import { renderCard } from "./reviews-ui.mjs";
import { newestFirst } from "./reviews-order.mjs";
import { reviewMasonry } from "./reviews-masonry.mjs";
const status = document.querySelector("#reviews-status"),
  list = document.querySelector("#website-reviews"),
  more = document.querySelector("#reviews-more");
const masonry = reviewMasonry(list);
let offset = 0;
let source = "All";
const filters = document.querySelectorAll("[data-source]");
function filterReviews() {
  for (const card of newestFirst(list.children)) list.append(card);
  for (const card of list.children)
    card.hidden = source !== "All" && card.dataset.reviewSource !== source;
  for (const button of filters) {
    button.setAttribute("aria-pressed", String(button.dataset.source === source));
    button.hidden = button.dataset.source !== "All" &&
      !Array.from(list.children).some(card => card.dataset.reviewSource === button.dataset.source);
  }
  masonry.refresh();
}
for (const button of filters) button.addEventListener("click", () => {
  source = button.dataset.source;
  filterReviews();
});
filterReviews();
async function load() {
  try {
    more.disabled = true;
    const response = await fetch("/api/reviews?offset=" + offset);
    const data = await response.json();
    if (!response.ok) throw Error(data.error);
    for (const review of data.reviews)
      if (!document.getElementById("review-" + review.id))
        list.append(renderCard(review));
    status.textContent = list.children.length
      ? ""
      : "No website reviews have been published yet. You are welcome to share your experience.";
    filterReviews();
    offset = data.nextOffset;
    more.hidden = offset === null;
  } catch {
    status.textContent =
      "Website reviews are not available yet. Please try again later.";
  } finally {
    more.disabled = false;
  }
}
async function linkedReview() {
  const id = location.hash.replace("#review-", "");
  if (!location.hash.startsWith("#review-")) return;
  if (document.getElementById("review-" + id)) {
    source = "All";
    filterReviews();
    document.getElementById("review-" + id).scrollIntoView({block: "start"});
    return;
  }
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;
  try {
    if (!document.getElementById("review-" + id)) {
      const response = await fetch("/api/reviews?review=" + id);
      if (!response.ok) return;
      const data = await response.json();
      if (data.reviews[0]) list.prepend(renderCard(data.reviews[0]));
    }
    source = "All";
    filterReviews();
    document.getElementById("review-" + id)?.scrollIntoView({ block: "start" });
  } catch {
    /* Missing or withdrawn reviews are never substituted. */
  }
}
more.addEventListener("click", load);
load().then(linkedReview);
window.addEventListener("hashchange", linkedReview);
