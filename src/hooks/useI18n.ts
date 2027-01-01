import { useState, useEffect } from 'react';
/**
 * Supported languages
 */
export type Language = 'en' | 'fa' | 'es' | 'ca';

/**
 * Text for the greeting shown during the Nowruz holiday
 */
export interface CelebrationText {
  greeting: string;
  dayLabel: string;
  message: string;
  sizdahBedarLabel: string;
  sizdahBedarToday: string;
}

/**
 * Text for the introduction to Nowruz
 */
export interface NewcomerText {
  title: string;
  items: Array<{ question: string; answer: string }>;
}

/**
 * Labels for links: the phrase stands alone, the name follows "Learn more:"
 */
export interface LinkText {
  wikipedia: { name: string; phrase: string };
  youtube: { name: string; phrase: string };
}

/**
 * Translation data structure (UI text only)
 */
export interface TranslationData {
  lang: Language;
  dir: 'ltr' | 'rtl';
  locale?: string;
  timeZone?: string;
  title: string;
  subtitle: string;
  daysRemaining: string;
  dayCompleted: string;
  markComplete: string;
  markIncomplete: string;
  selectLanguage: string;
  previousDay: string;
  nextDay: string;
  locked: string;
  unlocksOn: string;
  springEquinox: string;
  currentDay: string;
  resetAll: string;
  installApp: string;
  // Optional: a browser may briefly pair new code with a cached older file
  buyCoffee?: string;
  celebration?: CelebrationText;
  links?: LinkText;
  // Also omitted in languages whose readers already know Nowruz
  newcomer?: NewcomerText;
}

/**
 * An entry in task-lists/index.json; the id is the list's folder name
 */
export interface TaskListOption {
  id: string;
  path: string;
  names: Partial<Record<Language, string>>;
}

/**
 * Task list structure
 */
export interface TaskList {
  id: string;
  mainLanguage: string;
  name: string;
  description: string;
  days: Array<{
    day: number;
    title: string;
    // Shown on its own line under the title, e.g. a film's original title
    subtitle?: string;
    description: string;
  }>;
  // Replaces the general newcomer introduction for this list
  newcomer?: NewcomerText;
}

const STORAGE_KEY_LANG = 'nowruz-language';
const DEFAULT_LANGUAGE: Language = 'en';
export const DEFAULT_TASKLIST = 'traditional-spring-cleaning';

/**
 * Custom hook for internationalization and task lists
 * Loads translation data and task lists from JSON files
 */
export function useI18n() {
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_LANG);
      return (stored as Language) || DEFAULT_LANGUAGE;
    } catch {
      return DEFAULT_LANGUAGE;
    }
  });

  // Each list has its own page, which names the list in its <html> tag
  const taskListId = document.documentElement.dataset.taskList ?? DEFAULT_TASKLIST;

  const [translations, setTranslations] = useState<TranslationData | null>(null);
  const [taskList, setTaskList] = useState<TaskList | null>(null);
  const [taskListOptions, setTaskListOptions] = useState<TaskListOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load the available task lists. Without them the current list still works.
  useEffect(() => {
    fetch('/translations/task-lists/index.json')
      .then(res => res.json())
      .then((options: TaskListOption[]) => setTaskListOptions(options))
      .catch(error => {
        console.error('Error loading the task list index:', error);
      });
  }, []);

  // Load translation data when language changes
  useEffect(() => {
    let cancelled = false;
    
    fetch(`/translations/locales/${language}.json`)
      .then(res => res.json())
      .then(data => {
        if (!cancelled) {
          setTranslations(data);
          
          // Update document direction
          document.documentElement.setAttribute('dir', data.dir);
          document.documentElement.setAttribute('lang', data.lang);
        }
      })
      .catch(error => {
        console.error('Error loading translations:', error);
      });
    
    return () => {
      cancelled = true;
    };
  }, [language]);

  // Load task list when taskListId or language changes
  useEffect(() => {
    let cancelled = false;
    
    const loadTaskList = async () => {
      if (!taskListId) {
        setTaskList(null);
        return;
      }
      
      try {
        // Load the main task list file
        const mainResponse = await fetch(`/translations/task-lists/${taskListId}/${taskListId}.json`);
        if (!mainResponse.ok) {
          throw new Error('Failed to load task list');
        }
        const mainData = await mainResponse.json();
        
        // Try to load the translation file for the current language
        let translationData = null;
        if (language !== mainData.mainLanguage) {
          try {
            const translationResponse = await fetch(`/translations/task-lists/${taskListId}/translations/${language}.json`);
            if (translationResponse.ok) {
              translationData = await translationResponse.json();
            }
          } catch (error) {
            // Translation file not found, will use main language
            console.log(`Translation file for ${language} not found, using ${mainData.mainLanguage}`);
          }
        }
        
        // Merge main data with translations
        const mergedDays = mainData.days.map((day: any) => {
          const translation = translationData?.days?.find((d: any) => d.day === day.day);
          
          return {
            day: day.day,
            title: translation?.title || day.title,
            subtitle: translation?.subtitle || day.subtitle,
            description: translation?.description || day.description
          };
        });
        
        if (!cancelled) {
          setTaskList({
            // The folder name, which progress is saved under
            id: taskListId,
            mainLanguage: mainData.mainLanguage,
            name: translationData?.name || mainData.name,
            description: translationData?.description || mainData.description,
            days: mergedDays,
            newcomer:
              translationData?.newcomer ??
              (language === mainData.mainLanguage ? mainData.newcomer : undefined)
          });
        }
      } catch (error) {
        console.error('Error loading task list:', error);
        if (!cancelled) {
          setTaskList(null);
        }
      }
    };
    
    loadTaskList();
    
    return () => {
      cancelled = true;
    };
  }, [taskListId, language]);

  // Set loading state based on whether both are loaded
  useEffect(() => {
    setIsLoading(!translations || !taskList);
  }, [translations, taskList]);

  // Change language and persist to localStorage
  const setLanguage = (newLanguage: Language) => {
    setLanguageState(newLanguage);
    try {
      localStorage.setItem(STORAGE_KEY_LANG, newLanguage);
    } catch (error) {
      console.error('Error saving language preference:', error);
    }
  };

  return {
    language,
    setLanguage,
    translations,
    taskList,
    taskListId,
    taskListOptions,
    isLoading,
  };
}
