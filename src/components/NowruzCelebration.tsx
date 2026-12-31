import { CelebrationText } from '../hooks/useI18n';
import { CELEBRATION_DAYS, getSizdahBedarDate } from '../utils/dateUtils';

interface NowruzCelebrationProps {
  day: number;
  text: CelebrationText;
  locale?: string;
}

/**
 * Greeting shown from the equinox until Sizdah Bedar, the 13th day of the new year
 */
export function NowruzCelebration({ day, text, locale }: NowruzCelebrationProps) {
  const isSizdahBedar = day === CELEBRATION_DAYS;
  const sizdahBedarDate = getSizdahBedarDate().toLocaleDateString(locale, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
  const dayLabel = text.dayLabel
    .replace('{day}', day.toLocaleString(locale))
    .replace('{total}', CELEBRATION_DAYS.toLocaleString(locale));

  return (
    <section className="w-full max-w-3xl mx-auto mb-4 md:mb-8 rounded-2xl border-4 border-green-500 bg-white p-4 md:p-8 text-center shadow-lg">
      <h2 className="text-2xl md:text-4xl font-bold text-gray-900">{text.greeting}</h2>
      <p className="mt-2 text-lg font-semibold text-green-700">{dayLabel}</p>
      <p className="mt-2 md:mt-4 text-gray-700 leading-relaxed">
        {isSizdahBedar ? text.sizdahBedarToday : text.message}
      </p>
      {!isSizdahBedar && (
        <p className="mt-2 md:mt-4 text-sm font-medium text-gray-600">
          {text.sizdahBedarLabel}: {sizdahBedarDate}
        </p>
      )}
    </section>
  );
}
