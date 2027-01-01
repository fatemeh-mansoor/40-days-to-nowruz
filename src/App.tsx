import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { DEFAULT_TASKLIST, useI18n } from './hooks/useI18n';
import { isDayCompleted, toggleDayCompleted, clearAllCompleted } from './utils/storage';
import { getCelebrationDay, getCurrentDayNumber, getDaysUntilNowruz } from './utils/dateUtils';
import { Header } from './components/Header';
import { LanguageSwitcher } from './components/LanguageSwitcher';
import { DayCardCentered } from './components/DayCardCentered';
import { NowruzCelebration } from './components/NowruzCelebration';
import { NewcomerSection } from './components/NewcomerSection';
import { TaskListPicker } from './components/TaskListPicker';
import { getTaskListName } from './utils/taskLists';
import { InstallPWA } from './components/InstallPWA';

/**
 * Main application component
 * Manages the 40-day Nowruz countdown with single card view
 */
export function App() {
  const { language, setLanguage, translations, taskList, taskListId, taskListOptions, isLoading } =
    useI18n();

  // Track completion state to trigger re-renders
  const [_, setCompletionVersion] = useState(0);

  // Refresh the date-based parts, so an open page changes over at the equinox
  const [, setTick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setTick(t => t + 1), 30_000);
    return () => clearInterval(timer);
  }, []);

  // Track which day to display
  const [displayDay, setDisplayDay] = useState<number>(() => {
    const currentDay = getCurrentDayNumber();
    const daysUntil = getDaysUntilNowruz();

    if (daysUntil > 40) {
      return 1;
    } else if (currentDay !== null && currentDay >= 1 && currentDay <= 40) {
      return currentDay;
    } else if (daysUntil < 1) {
      return 40;
    }
    return 1;
  });

  const handleToggleComplete = (dayNumber: number) => {
    if (taskList) {
      toggleDayCompleted(taskList.id, dayNumber);
      setCompletionVersion(v => v + 1);
    }
  };

  const handleResetAll = () => {
    if (taskList && window.confirm(translations?.resetAll + '?')) {
      clearAllCompleted(taskList.id);
      setCompletionVersion(v => v + 1);
    }
  };

  const handlePrevious = () => {
    if (displayDay > 1) {
      setDisplayDay(displayDay - 1);
    }
  };

  const handleNext = () => {
    if (displayDay < 40) {
      setDisplayDay(displayDay + 1);
    }
  };

  if (isLoading || !translations || !taskList) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-green-50 to-yellow-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-b-4 border-green-500" role="status">
            <span className="sr-only">Loading...</span>
          </div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  const currentDayNumber = getCurrentDayNumber();
  const celebrationDay = getCelebrationDay();
  const isCurrentDay = currentDayNumber === displayDay;

  // Get the task for the display day
  const dayTask = taskList.days.find(d => d.day === displayDay);

  if (!dayTask) {
    return <div>Error: Task not found for day {displayDay}</div>;
  }

  const listOption = taskListOptions.find(option => option.id === taskList.id);
  const listName = listOption ? getTaskListName(listOption, language) : taskList.name;
  const pageTitle =
    taskList.id === DEFAULT_TASKLIST
      ? `${translations.title} | ${translations.subtitle}`
      : `${listName} | ${translations.title}`;
  const newcomerText = taskList.newcomer ?? translations.newcomer;

  const title = dayTask.title;
  const description = dayTask.description;

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-yellow-50 flex flex-col">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={`${translations.title} - ${taskList.description}`} />
        <html lang={language} dir={translations.dir} />
      </Helmet>
      <div className="container mx-auto px-4 py-4 md:py-8 max-w-6xl flex-1 flex flex-col relative">
        {/* Language Switcher - Fixed to top right */}
        <div className="absolute top-4 md:top-8 right-4 z-10">
          <LanguageSwitcher
            currentLanguage={language}
            onLanguageChange={setLanguage}
            label={translations.selectLanguage}
          />
        </div>

        {/* Header */}
        <div className="mt-12">
          <Header
            taskListName={taskList.name}
            taskListDescription={taskList.description}
            daysRemainingText={translations.daysRemaining}
            springEquinoxText={translations.springEquinox}
            locale={translations.locale}
            timeZone={translations.timeZone}
          />
        </div>

        <TaskListPicker
          options={taskListOptions}
          currentId={taskListId}
          language={language}
        />

        {celebrationDay !== null && translations.celebration && (
          <NowruzCelebration
            day={celebrationDay}
            text={translations.celebration}
            locale={translations.locale}
          />
        )}

        {newcomerText && <NewcomerSection text={newcomerText} />}

        {/* Main Card - Single Day View */}
        <main className="flex-1 flex items-start md:items-center py-4 md:py-8">
          <DayCardCentered
            day={displayDay}
            title={title}
            subtitle={dayTask.subtitle}
            description={description}
            linkText={translations.links}
            isCompleted={isDayCompleted(taskList.id, displayDay)}
            onToggleComplete={handleToggleComplete}
            onPrevious={handlePrevious}
            onNext={handleNext}
            markCompleteText={translations.markComplete}
            markIncompleteText={translations.markIncomplete}
            dayCompletedText={translations.dayCompleted}
            previousDayText={translations.previousDay}
            nextDayText={translations.nextDay}
            currentDayText={translations.currentDay}
            lockedText={translations.locked}
            unlocksOnText={translations.unlocksOn}
            locale={translations.locale}
            canGoPrevious={displayDay > 1}
            canGoNext={displayDay < 40}
            isCurrentDay={isCurrentDay}
          />
        </main>

        {/* Phones only: the header hides this so the task is reachable without scrolling */}
        <p className="md:hidden mt-4 text-center text-gray-600">{taskList.description}</p>

        {/* Progress Indicator */}
        <div className="mt-8 text-center">
          <div className="inline-flex items-center gap-2 text-sm text-gray-600">
            <span>Day {displayDay} of 40</span>
            <span>•</span>
            <span>
              {taskList.days.filter((_, i) => isDayCompleted(taskList.id, i + 1)).length} completed
            </span>
          </div>
        </div>


        {/* only show reset if there is at least one completed day */}
        {
          taskList.days.some((_, i) => isDayCompleted(taskList.id, i + 1)) && (
            <div className="mt-8 text-center">
              <button
                onClick={handleResetAll}
                className="px-4 py-2 text-sm bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors shadow-sm"
              >
                {translations.resetAll}
              </button>
            </div>)
        }


        {/* Footer */}
        <footer className="mt-12 text-center text-sm text-gray-500">
          <p>
            {listName}
          </p>
          <p className="mt-2">
            Open source project • MIT License •{' '}
            <a
              href="https://github.com/fatemeh-mansoor/40-days-to-nowruz"
              className="text-green-600 hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              Contribute on GitHub
            </a>
          </p>
          <a
            href="https://buymeacoffee.com/fatemehmansoor"
            className="inline-block mt-4 px-4 py-2 rounded-lg bg-yellow-300 hover:bg-yellow-400 text-gray-900 font-medium transition-colors shadow-sm"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span aria-hidden="true">☕</span> {translations.buyCoffee ?? 'Buy me a coffee'}
          </a>
        </footer>
      </div>
      
      {/* PWA Install Button - Fixed bottom corner */}
      <div className="fixed bottom-6 right-6 rtl:right-auto rtl:left-6 z-50">
        <InstallPWA label={translations.installApp} />
      </div>
    </div>
  );
}
