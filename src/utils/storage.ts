/**
 * LocalStorage utilities for managing completed days
 * Simple key-value storage without external dependencies
 */

const STORAGE_KEY = 'nowruz-completed-days';

export interface CompletedDays {
  [dayNumber: number]: boolean;
}

/**
 * Get all completed days from localStorage
 */
export function getCompletedDays(): CompletedDays {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch (error) {
    console.error('Error reading from localStorage:', error);
    return {};
  }
}

/**
 * Check if a specific day is completed
 */
export function isDayCompleted(dayNumber: number): boolean {
  const completed = getCompletedDays();
  return completed[dayNumber] === true;
}

/**
 * Mark a day as completed or incomplete
 */
export function setDayCompleted(dayNumber: number, completed: boolean): void {
  try {
    const days = getCompletedDays();
    
    if (completed) {
      days[dayNumber] = true;
    } else {
      delete days[dayNumber];
    }
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(days));
  } catch (error) {
    console.error('Error writing to localStorage:', error);
  }
}

/**
 * Toggle a day's completion status
 */
export function toggleDayCompleted(dayNumber: number): boolean {
  const isCompleted = isDayCompleted(dayNumber);
  const newStatus = !isCompleted;
  setDayCompleted(dayNumber, newStatus);
  return newStatus;
}

/**
 * Clear all completed days
 */
export function clearAllCompleted(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Error clearing localStorage:', error);
  }
}

const NEWCOMER_KEY = 'nowruz-newcomer-expanded';

/**
 * Whether the newcomer introduction should start open.
 * Until the visitor chooses, it is open on wide screens and collapsed on phones.
 */
export function isNewcomerSectionOpen(): boolean {
  try {
    const stored = localStorage.getItem(NEWCOMER_KEY);
    if (stored !== null) {
      return stored === 'true';
    }
  } catch {
    // Storage unavailable: use the screen-size default
  }
  return window.matchMedia('(min-width: 768px)').matches;
}

/**
 * Remember whether the visitor left the newcomer introduction open
 */
export function setNewcomerSectionOpen(open: boolean): void {
  try {
    localStorage.setItem(NEWCOMER_KEY, String(open));
  } catch (error) {
    console.error('Error writing to localStorage:', error);
  }
}
