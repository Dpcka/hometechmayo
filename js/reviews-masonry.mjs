// Greedy shortest-column placement never reorders or duplicates review nodes.
export function packReviews(heights, columns, gap = 20) {
  const bottoms = Array(columns).fill(0);
  const positions = heights.map(height => {
    const column = bottoms.indexOf(Math.min(...bottoms));
    const top = bottoms[column];
    bottoms[column] += height + gap;
    return {column, top};
  });
  return {positions, height:Math.max(0, ...bottoms) - (heights.length ? gap : 0)};
}
export function reviewMasonry(list) {
  let frame;
  function refresh() {
    const width = list.clientWidth;
    if (!width) return;
    const columns = Number(getComputedStyle(list).getPropertyValue("--review-columns")) || 1;
    const gap = 20, cardWidth = (width - gap * (columns - 1)) / columns;
    list.dataset.masonry = "";
    list.style.setProperty("--review-card-width", `${cardWidth}px`);
    const cards = [...list.children].filter(card => !card.hidden);
    const {positions, height} = packReviews(cards.map(card => card.getBoundingClientRect().height), columns, gap);
    cards.forEach((card, index) => {
      card.style.left = `${positions[index].column * (cardWidth + gap)}px`;
      card.style.top = `${positions[index].top}px`;
      resize.observe(card);
    });
    list.style.height = `${height}px`;
  }
  function schedule() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(refresh);
  }
  if (!window.ResizeObserver) return {refresh() {}};
  const resize = new ResizeObserver(schedule);
  resize.observe(list);
  new MutationObserver(schedule).observe(list, {childList:true, subtree:true, attributes:true, attributeFilter:["hidden"]});
  document.fonts?.ready.then(schedule);
  refresh();
  return {refresh};
}
