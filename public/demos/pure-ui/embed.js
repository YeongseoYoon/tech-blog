// Size only this local figure; never communicate with a third-party origin.
const root = document.getElementById('demo-root');
let previousHeight = 0;
// Allocate space before interaction so pointer entry never moves the target.
// The parent clips unused space, allowing clicks on the surrounding article.
const gutters = document.body.dataset.demo === 'inputs' ? { top: 16, bottom: 192 }
  : document.body.dataset.demo === 'states' ? { top: 40, bottom: 16 } : { top: 0, bottom: 0 };
root.style.paddingTop = `${4 + gutters.top}px`;
root.style.paddingBottom = `${4 + gutters.bottom}px`;
let previousReveal = '';
const reportHeight = () => {
  // Tooltips are absolutely positioned in the original figures and can extend
  // outside them. Reserve matching frame gutters while the parent cancels
  // those gutters with margins, preserving the figure's position in the prose.
  const rect = root.getBoundingClientRect();
  const baseHeight = rect.height - gutters.top - gutters.bottom;
  const tips = [...root.querySelectorAll('[role="tooltip"]')].map(tip => tip.getBoundingClientRect());
  const top = Math.ceil(Math.max(0, ...tips.map(tip => 4 - (tip.top - rect.top - gutters.top))));
  const bottom = Math.ceil(Math.max(0, ...tips.map(tip => tip.bottom - rect.top - gutters.top - baseHeight + 4)));
  const reveal = `${top}:${bottom}`;
  const height = Math.ceil(root.getBoundingClientRect().height) + 8;
  if (height !== previousHeight || reveal !== previousReveal) {
    previousHeight = height;
    previousReveal = reveal;
    parent.postMessage({ type: 'pure-ui:height', height, overflowTop: gutters.top, overflowBottom: gutters.bottom,
      clipTop: Math.max(0, gutters.top - top), clipBottom: Math.max(0, gutters.bottom - bottom) }, location.origin);
  }
};
new ResizeObserver(reportHeight).observe(root);
new MutationObserver(reportHeight).observe(root, { childList: true, subtree: true, characterData: true });
addEventListener('message', (event) => {
  if (event.source !== parent || event.origin !== location.origin || event.data?.type !== 'pure-ui:theme') return;
  document.documentElement.classList.toggle('dark', event.data.dark === true);
  previousHeight = 0;
  reportHeight();
});
addEventListener('load', reportHeight);
parent.postMessage({ type: 'pure-ui:ready' }, location.origin);
reportHeight();

// The source's lightbox is fixed to its document. Let the parent expand this
// frame to the browser viewport so long mobile grids do not hide the dialog.
let lightboxOpen = false;
let trigger = null;
document.addEventListener('click', (event) => {
  const button = event.target.closest?.('button[aria-label^="Open screen "]');
  if (button) trigger = button;
}, true);
new MutationObserver(() => {
  const dialog = document.querySelector('[role="dialog"]');
  const open = Boolean(dialog);
  if (open === lightboxOpen) return;
  lightboxOpen = open;
  parent.postMessage({ type: 'pure-ui:lightbox', open }, location.origin);
  root.inert = open;
  if (!open) trigger?.focus({ preventScroll: true });
}).observe(document.body, { childList: true });
document.addEventListener('keydown', (event) => {
  if (!lightboxOpen || event.key !== 'Tab') return;
  const buttons = [...document.querySelectorAll('[role="dialog"] button')].filter(button => button.getClientRects().length);
  const first = buttons[0], last = buttons.at(-1);
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault(); last?.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault(); first?.focus();
  }
});
