/**
 * LocalStorage utilities for managing completed days
 * Simple key-value storage without external dependencies
 */

const STORAGE_KEY = 'nowruz-completed-days';

// This list was the only one at first, so its saved progress has no list id in the key
const ORIGINAL_LIST_ID = 'traditional-spring-cleaning';

function getStorageKey(listId: string): string {
  return listId === ORIGINAL_LIST_ID ? STORAGE_KEY : `${STORAGE_KEY}:${listId}`;
}

export interface CompletedDays {
  [dayNumber: number]: boolean;
}

/**
 * Get a list's completed days from localStorage
 */
export function getCompletedDays(listId: string): CompletedDays {
  try {
    const stored = localStorage.getItem(getStorageKey(listId));
    return stored ? JSON.parse(stored) : {};
  } catch (error) {
    console.error('Error reading from localStorage:', error);
    return {};
  }
}

/**
 * Check if a specific day is completed
 */
export function isDayCompleted(listId: string, dayNumber: number): boolean {
  const completed = getCompletedDays(listId);
  return completed[dayNumber] === true;
}

/**
 * Mark a day as completed or incomplete
 */
export function setDayCompleted(listId: string, dayNumber: number, completed: boolean): void {
  try {
    const days = getCompletedDays(listId);
    
    if (completed) {
      days[dayNumber] = true;
    } else {
      delete days[dayNumber];
    }
    
    localStorage.setItem(getStorageKey(listId), JSON.stringify(days));
  } catch (error) {
    console.error('Error writing to localStorage:', error);
  }
}

/**
 * Toggle a day's completion status
 */
export function toggleDayCompleted(listId: string, dayNumber: number): boolean {
  const isCompleted = isDayCompleted(listId, dayNumber);
  const newStatus = !isCompleted;
  setDayCompleted(listId, dayNumber, newStatus);
  return newStatus;
}

/**
 * Clear a list's completed days
 */
export function clearAllCompleted(listId: string): void {
  try {
    localStorage.removeItem(getStorageKey(listId));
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
