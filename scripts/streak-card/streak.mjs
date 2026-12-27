const DAY_MS = 86_400_000;

const isNextDay = (previous, next) =>
  Date.parse(next) - Date.parse(previous) === DAY_MS;

export function calculateStreaks(days, today) {
  const past = days
    .filter((day) => day.date <= today || day.count > 0)
    .sort((a, b) => a.date.localeCompare(b.date));
  const active = past.filter((day) => day.count > 0);

  const streaks = [];
  for (const { date } of active) {
    const last = streaks.at(-1);
    if (last && isNextDay(last.end, date)) {
      last.end = date;
      last.length += 1;
    } else {
      streaks.push({ start: date, end: date, length: 1 });
    }
  }

  const latest = streaks.at(-1);
  // A day without contributions yet doesn't break the streak until it is over.
  const alive = latest && (latest.end >= today || isNextDay(latest.end, today));

  return {
    total: active.reduce((sum, day) => sum + day.count, 0),
    first: active[0]?.date ?? null,
    current: alive ? latest : null,
    longest: streaks.reduce(
      (best, streak) => (!best || streak.length > best.length ? streak : best),
      null,
    ),
  };
}
