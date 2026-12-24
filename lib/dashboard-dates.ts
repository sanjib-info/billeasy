const indiaOffsetMs = 5.5 * 60 * 60 * 1000;
const dayMs = 24 * 60 * 60 * 1000;

export function dashboardDateRanges(now: Date) {
  const indiaDate = new Date(now.getTime() + indiaOffsetMs);
  const year = indiaDate.getUTCFullYear();
  const month = indiaDate.getUTCMonth();
  const day = indiaDate.getUTCDate();

  return {
    today: {
      gte: new Date(Date.UTC(year, month, day) - indiaOffsetMs),
      lt: new Date(Date.UTC(year, month, day + 1) - indiaOffsetMs),
    },
    month: {
      gte: new Date(Date.UTC(year, month, 1) - indiaOffsetMs),
      lt: new Date(Date.UTC(year, month + 1, 1) - indiaOffsetMs),
    },
    last30Days: { gte: new Date(now.getTime() - 30 * dayMs), lt: now },
  };
}
