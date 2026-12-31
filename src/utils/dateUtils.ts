/**
 * Get the exact date and time of the Spring Equinox for a given year
 * These are approximate times for the vernal equinox in UTC
 * Source: Astronomical calculations (these should be updated yearly for precision)
 */
function getSpringEquinox(year: number): Date {
  // Spring equinox times in UTC (approximate)
  const equinoxTimes: { [key: number]: string } = {
    2024: '2024-03-20T03:06:00Z',
    2025: '2025-03-20T09:01:00Z',
    2026: '2026-03-20T14:46:00Z',
    2027: '2027-03-20T20:25:00Z',
    2028: '2028-03-20T02:17:00Z',
    2029: '2029-03-20T08:02:00Z',
    2030: '2030-03-20T13:52:00Z',
  };

  // If we have the exact time, use it; otherwise approximate
  if (equinoxTimes[year]) {
    return new Date(equinoxTimes[year]);
  }
  
  // Fallback to March 20 at noon UTC
  return new Date(Date.UTC(year, 2, 20, 12, 0, 0));
}

/** The holiday runs from the equinox to Sizdah Bedar, the 13th day of the new year */
export const CELEBRATION_DAYS = 13;

/**
 * Get the first day of the Persian year (1 Farvardin) as a local calendar date.
 * If the equinox falls after noon in Tehran, the year starts the next day.
 */
function getFirstOfFarvardin(year: number): Date {
  const TEHRAN_OFFSET_MS = 3.5 * 60 * 60 * 1000;
  const tehran = new Date(getSpringEquinox(year).getTime() + TEHRAN_OFFSET_MS);
  const day = tehran.getUTCDate() + (tehran.getUTCHours() >= 12 ? 1 : 0);
  return new Date(year, tehran.getUTCMonth(), day);
}

/**
 * Get the date of Sizdah Bedar in the current year
 */
export function getSizdahBedarDate(): Date {
  const date = getFirstOfFarvardin(new Date().getFullYear());
  date.setDate(date.getDate() + CELEBRATION_DAYS - 1);
  return date;
}

/**
 * Get the current day of the Nowruz holiday (1-13)
 * Returns null outside the holiday
 */
export function getCelebrationDay(): number | null {
  const now = new Date();
  const year = now.getFullYear();

  if (now < getSpringEquinox(year)) {
    return null;
  }

  const today = new Date(year, now.getMonth(), now.getDate());
  // Rounded because a daylight saving change makes one day 23 or 25 hours long
  const daysSinceFirst = Math.round(
    (today.getTime() - getFirstOfFarvardin(year).getTime()) / (1000 * 60 * 60 * 24)
  );
  // The hours between the equinox and 1 Farvardin count as day 1
  const day = Math.max(1, daysSinceFirst + 1);

  return day <= CELEBRATION_DAYS ? day : null;
}

/**
 * Get the spring equinox to display: this year's until the holiday ends, then next year's
 */
export function getNowruzDate(): Date {
  const today = new Date();
  const currentYear = today.getFullYear();
  let nowruz = getSpringEquinox(currentYear);
  
  // Once this year's holiday is over, count down to next year
  if (today >= nowruz && getCelebrationDay() === null) {
    nowruz = getSpringEquinox(currentYear + 1);
  }
  
  return nowruz;
}

/**
 * Calculate days remaining until Nowruz (Persian New Year)
 * Nowruz occurs at the exact moment of the vernal equinox
 */
export function getDaysUntilNowruz(): number {
  const today = new Date();
  const nowruz = getNowruzDate();
  
  const diffTime = nowruz.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays;
}

/**
 * Get the current day number in the 40-day countdown (1-40)
 * Returns null if we're not in the 40-day window
 */
export function getCurrentDayNumber(): number | null {
  const daysRemaining = getDaysUntilNowruz();
  
  if (daysRemaining > 40 || daysRemaining < 1) {
    return null;
  }
  
  // Day 1 is when there are 40 days remaining
  return 41 - daysRemaining;
}

/**
 * Check if a specific day is accessible (current or past)
 * All days stay open during the Nowruz holiday
 */
export function isDayAccessible(dayNumber: number): boolean {
  if (getCelebrationDay() !== null) {
    return true;
  }

  const currentDay = getCurrentDayNumber();
  
  if (currentDay === null) {
    return false;
  }
  
  return dayNumber <= currentDay;
}

/**
 * Get the date when a specific day will be unlocked
 */
export function getDayUnlockDate(dayNumber: number): Date {
  const nowruz = getNowruzDate();
  const daysBeforeNowruz = 40 - dayNumber;
  const unlockDate = new Date(nowruz);
  unlockDate.setDate(unlockDate.getDate() - daysBeforeNowruz);
  return unlockDate;
}
