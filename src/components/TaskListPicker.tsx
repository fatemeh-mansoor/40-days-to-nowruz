import { Language, TaskListOption } from '../hooks/useI18n';
import { getTaskListName } from '../utils/taskLists';

interface TaskListPickerProps {
  options: TaskListOption[];
  currentId: string;
  language: Language;
}

/**
 * Links for switching between task lists. Hidden while there is only one list.
 */
export function TaskListPicker({ options, currentId, language }: TaskListPickerProps) {
  if (options.length < 2) {
    return null;
  }

  return (
    <nav className="flex flex-wrap justify-center gap-2 mb-4">
      {options.map((option) => {
        const isCurrent = option.id === currentId;
        return (
          <a
            key={option.id}
            href={option.path}
            aria-current={isCurrent ? 'page' : undefined}
            className={`px-3 py-1.5 rounded-full border text-sm font-medium ${
              isCurrent
                ? 'border-green-700 bg-green-700 text-white'
                : 'border-green-200 bg-white text-green-800 hover:bg-green-50'
            }`}
          >
            {getTaskListName(option, language)}
          </a>
        );
      })}
    </nav>
  );
}
