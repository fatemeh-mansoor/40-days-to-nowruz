import React from 'react';
import type { LinkText } from '../hooks/useI18n';

/**
 * Get the text to show for a link instead of its address.
 * After a colon ("Learn more: ...") only the site name is needed.
 */
function getLinkLabel(url: string, textBefore: string, linkText?: LinkText): string {
  const host = new URL(url).hostname.replace(/^www\./, '');
  const site = host.endsWith('wikipedia.org')
    ? linkText?.wikipedia
    : host === 'youtu.be' || host.endsWith('youtube.com')
      ? linkText?.youtube
      : undefined;

  if (host === 'filmaffinity.com') {
    return 'FilmAffinity';
  }
  if (!site) {
    return host;
  }
  return /:\s*$/.test(textBefore) ? site.name : site.phrase;
}

/**
 * Converts text with URLs into React elements with clickable links
 * @param text - Text that may contain URLs
 * @param linkText - Link labels in the current language
 * @returns Array of React nodes (text and anchor elements)
 */
export function linkify(text: string, linkText?: LinkText): React.ReactNode[] {
  // URL regex pattern
  // Punctuation right after a URL belongs to the sentence, not the link
  const urlRegex = /(https?:\/\/[^\s]*[^\s.,;:!?،؛؟])/g;
  
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = urlRegex.exec(text)) !== null) {
    const url = match[0];
    const index = match.index;

    // Add text before the URL
    if (index > lastIndex) {
      parts.push(text.substring(lastIndex, index));
    }

    // Add the clickable link
    parts.push(
      <a
        key={index}
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-green-600 hover:text-green-700 underline hover:no-underline transition-colors"
      >
        {getLinkLabel(url, text.substring(lastIndex, index), linkText)}
      </a>
    );

    lastIndex = index + url.length;
  }

  // Add any remaining text after the last URL
  if (lastIndex < text.length) {
    parts.push(text.substring(lastIndex));
  }

  return parts.length > 0 ? parts : [text];
}
