# Pure UI article figures

Source: [Pure UI in the Agentic Era](https://mattrothenberg.com/notes/pure-ui-agentic-era/) by Matt Rothenberg.

These are the seven original interactive figures included in the authorized Korean translation at `/blog/pure-ui-agentic-era`. The permission record and article attribution are in `_workspace/translations/pure-ui-agentic-era/manifest.json`. `source.json` records the upstream assets, retrieval time, and original SHA-256 hashes.

The figures use the author's published React/Astro bundles and styles, rather than a screenshot or an approximation. Each figure is a local HTML document so the author's styles and runtime cannot collide with the blog's styles and React runtime. Shared assets are cached at the same local URLs. No original-site requests are needed at runtime. Navigation, analytics, Cloudflare challenge scripts, and unrelated site branding fonts are excluded. The demo’s Inter variable font is self-hosted with its OFL license.

Presentation changes:

- Original UI labels, state values, test code, and interactions remain intact.
- Static English captions are hidden because their Korean translations appear immediately outside each frame.
- The component tree's two changing captions are translated in both initial HTML and its client bundle.
- `embed.js` and `PureUiDemoHandler.tsx` synchronize height and theme. The state grid's lightbox temporarily fills the browser viewport, with the original page position preserved on close. Keyboard focus stays in the lightbox and returns to its opening button.
- `embed.css` removes article-wide margins and unrelated branding font dependencies, and adds visible keyboard focus. Tooltip gutters are allocated before interaction and clipped while unused, so overlays can extend outside a figure without moving its controls or covering adjacent article links.

To intentionally refresh the snapshot, review the current original article and run `node scripts/sync-pure-ui-demos.mjs` from the repository root. This is not part of the build: deployments use the committed snapshot. Review changed bundles, hydration bootstrap, import graph, captions, and interaction behavior before committing an update. Do not hand-edit generated HTML or files under `assets/`; update the script instead.

Verification should cover four state inputs, the state tooltip, source highlighting, the agent report, role comparison, test assertions and four rendered screens, the 16-state switch and lightbox (next/previous/Escape), and both tree modes. Check desktop and narrow mobile widths, no horizontal page overflow, frame resizing, and focus/scroll restoration after closing the lightbox.
