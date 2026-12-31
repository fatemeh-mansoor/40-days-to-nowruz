import type { Language, TaskListOption } from '../hooks/useI18n';

/**
 * Get a list's menu name, falling back to English and then to its id
 */
export function getTaskListName(option: TaskListOption, language: Language): string {
  return option.names[language] ?? option.names.en ?? option.id;
}
