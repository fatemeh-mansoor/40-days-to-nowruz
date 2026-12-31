import { useRef, useState } from 'react';
import { NewcomerText } from '../hooks/useI18n';
import { isNewcomerSectionOpen, setNewcomerSectionOpen } from '../utils/storage';

interface NewcomerSectionProps {
  text: NewcomerText;
}

/**
 * Short introduction for people who have never celebrated Nowruz.
 * Remembers whether the visitor opened or closed it.
 */
export function NewcomerSection({ text }: NewcomerSectionProps) {
  const [initiallyOpen] = useState(isNewcomerSectionOpen);
  const detailsRef = useRef<HTMLDetailsElement>(null);

  // Runs before the browser toggles the section. The toggle event is not used
  // because it also fires on page load, which would overwrite the default.
  const handleSummaryClick = () => {
    if (detailsRef.current) {
      setNewcomerSectionOpen(!detailsRef.current.open);
    }
  };

  return (
    <details
      ref={detailsRef}
      open={initiallyOpen}
      className="w-full max-w-3xl mx-auto mb-2 md:mb-8 rounded-2xl border border-green-200 bg-white px-4 py-3 md:p-6 shadow-sm"
    >
      <summary
        onClick={handleSummaryClick}
        className="cursor-pointer text-base md:text-xl font-bold text-gray-900"
      >
        {text.title}
      </summary>
      <dl className="mt-5 grid gap-5 md:grid-cols-2">
        {text.items.map((item) => (
          <div key={item.question}>
            <dt className="font-semibold text-green-700">{item.question}</dt>
            <dd className="mt-1 text-gray-700 leading-relaxed">{item.answer}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
