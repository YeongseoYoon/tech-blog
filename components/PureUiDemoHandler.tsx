'use client';

import { useEffect } from 'react';

/** Connect the self-hosted article figures without executing scripts in Markdown. */
export default function PureUiDemoHandler() {
  useEffect(() => {
    const frames = Array.from(document.querySelectorAll<HTMLIFrameElement>('iframe[data-pure-ui-demo]'));
    let lightbox: { frame: HTMLIFrameElement; placeholder: HTMLDivElement; style: string; overflow: string } | null = null;
    const closeLightbox = () => {
      if (!lightbox) return;
      lightbox.frame.style.cssText = lightbox.style;
      lightbox.placeholder.remove();
      document.body.style.overflow = lightbox.overflow;
      lightbox = null;
    };
    const sendTheme = () => {
      const dark = document.documentElement.classList.contains('dark');
      frames.forEach(frame => frame.contentWindow?.postMessage({ type: 'pure-ui:theme', dark }, location.origin));
    };
    const receive = (event: MessageEvent) => {
      if (event.origin !== location.origin) return;
      const frame = frames.find(frame => frame.contentWindow === event.source);
      if (!frame) return;
      if (event.data?.type === 'pure-ui:ready') sendTheme();
      if (event.data?.type === 'pure-ui:lightbox') {
        if (event.data.open === true && !lightbox) {
          const placeholder = document.createElement('div');
          placeholder.style.height = `${frame.getBoundingClientRect().height}px`;
          placeholder.style.margin = frame.style.margin;
          placeholder.setAttribute('aria-hidden', 'true');
          frame.before(placeholder);
          lightbox = { frame, placeholder, style: frame.style.cssText, overflow: document.body.style.overflow };
          frame.style.cssText = 'position:fixed;inset:0;width:100vw;height:100dvh;max-width:none;margin:0;border:0;z-index:9999;background:transparent;';
          document.body.style.overflow = 'hidden';
        } else if (event.data.open === false && lightbox?.frame === frame) closeLightbox();
      }
      if (event.data?.type === 'pure-ui:height' && lightbox?.frame !== frame && Number.isFinite(event.data.height)) {
        frame.style.height = `${Math.min(4000, Math.max(100, event.data.height))}px`;
        const top = Number.isFinite(event.data.overflowTop) ? Math.min(1000, Math.max(0, event.data.overflowTop)) : 0;
        const bottom = Number.isFinite(event.data.overflowBottom) ? Math.min(1000, Math.max(0, event.data.overflowBottom)) : 0;
        frame.style.marginTop = `calc(2rem - ${top}px)`;
        frame.style.marginBottom = `calc(2rem - ${bottom}px)`;
        const clipTop = Number.isFinite(event.data.clipTop) ? Math.min(top, Math.max(0, event.data.clipTop)) : top;
        const clipBottom = Number.isFinite(event.data.clipBottom) ? Math.min(bottom, Math.max(0, event.data.clipBottom)) : bottom;
        frame.style.clipPath = `inset(${clipTop}px 0 ${clipBottom}px 0)`;
        frame.style.position = 'relative';
        frame.style.zIndex = '1';
      }
    };
    window.addEventListener('message', receive);
    frames.forEach(frame => frame.addEventListener('load', sendTheme));
    const observer = new MutationObserver(sendTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    sendTheme();
    return () => {
      window.removeEventListener('message', receive);
      frames.forEach(frame => frame.removeEventListener('load', sendTheme));
      observer.disconnect();
      closeLightbox();
    };
  }, []);
  return null;
}
