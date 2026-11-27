// Size only this local figure; never communicate with a third-party origin.
const root = document.getElementById('demo-root');
let previousHeight = 0;
const reportHeight = () => {
  const height = Math.ceil(root.getBoundingClientRect().height) + 8;
  if (height !== previousHeight) {
    previousHeight = height;
    parent.postMessage({ type: 'pure-ui:height', height }, location.origin);
  }
};
new ResizeObserver(reportHeight).observe(root);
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
