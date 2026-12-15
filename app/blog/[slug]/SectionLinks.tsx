'use client';

import { useEffect } from 'react';

export default function SectionLinks() {
  useEffect(() => {
    const headings = document.querySelectorAll('article .prose :is(h2,h3)[id]');
    const cleanups = Array.from(headings, heading => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', heading.textContent + ' 링크 복사');
      button.append(...heading.childNodes);
      heading.append(button);
      let timer: number | undefined;
      button.onclick = async () => {
        const url = new URL(location.href);
        url.hash = heading.id;
        try {
          await navigator.clipboard.writeText(url.href);
          button.dataset.copied = 'true';
          window.clearTimeout(timer);
          timer = window.setTimeout(() => delete button.dataset.copied, 1600);
        } catch {
          // Keep the section URL available in the address bar.
          location.hash = heading.id;
        }
      };
      return () => {
        window.clearTimeout(timer);
        button.replaceWith(...button.childNodes);
      };
    });
    return () => cleanups.forEach(cleanup => cleanup());
  }, []);

  return null;
}
