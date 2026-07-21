/**
 * Count the number of calendar days between two dates (inclusive).
 * e.g. startDate = July 1, endDate = July 3  →  3 days
 */
const countDays = (startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  // reset to midnight to avoid timezone drift issues
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  const diff = end - start;
  return Math.floor(diff / (1000 * 60 * 60 * 24)) + 1;
};

/**
 * Check if two date ranges overlap.
 * Two ranges overlap when one starts before the other ends.
 */
const datesOverlap = (start1, end1, start2, end2) => {
  return new Date(start1) <= new Date(end2) && new Date(end1) >= new Date(start2);
};

module.exports = { countDays, datesOverlap };
