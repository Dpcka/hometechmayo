export function newestFirst(cards) {
  return [...cards].sort((a, b) => {
    const date = card => {
      const value = card.querySelector("time")?.dateTime;
      return value && Number.isFinite(Date.parse(value)) ? Date.parse(value) : -Infinity;
    };
    const first = date(a), second = date(b);
    return first === second ? 0 : second > first ? 1 : -1;
  });
}
