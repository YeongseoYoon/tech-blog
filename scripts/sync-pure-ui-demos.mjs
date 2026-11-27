// Snapshot the author's seven interactive figures for this authorized translation.
// Run deliberately when updating the article, never during a production build.
import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';

const origin = 'https://mattrothenberg.com';
const sourceUrl = `${origin}/notes/pure-ui-agentic-era/`;
const output = path.resolve('public/demos/pure-ui');
const figures = [
  ['inputs', 'FnHero', '입력에 따라 달라지는 화면'],
  ['sources', 'Xray', '화면 상태의 출처'],
  ['agent', 'AgentReport', '에이전트의 작업 보고와 스크린샷'],
  ['roles', 'RoleCompare', '소유자와 조회자 화면 비교'],
  ['tests', 'StatefulTest', '테스트 코드와 렌더링한 화면'],
  ['states', 'StateWall', '열여섯 가지 UI 상태'],
  ['tree', 'HiddenInputs', '컴포넌트의 숨은 입력과 명시적인 입력'],
];
const fetchText = async (url) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status}: ${url}`);
  return response.text();
};
const html = await fetchText(sourceUrl);
const islands = [...html.matchAll(/<astro-island\b[^>]*>[\s\S]*?<\/astro-island>/g)].map(m => m[0]);
// Only Astro's island hydration bootstrap. No page router, analytics, or challenge scripts.
const bootstrap = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
  .map(m => m[1]).filter(s => s.includes('customElements.define("astro-island"') || s.includes('astro:visible'));
if (bootstrap.length !== 2) throw new Error('Source hydration bootstrap changed; review before updating.');
const styles = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map(m => m[1]);
const assets = new Map();
async function collect(url) {
  if (assets.has(url)) return;
  assets.set(url, '');
  const text = await fetchText(new URL(url, origin));
  assets.set(url, text);
  if (url.endsWith('.js')) {
    for (const m of text.matchAll(/(?:from|import)\s*["'](\.\.?\/[^"']+\.js)["']/g)) {
      await collect(new URL(m[1], new URL(url, origin)).pathname);
    }
  }
}
const selected = figures.map(([id, name, title]) => {
  const island = islands.find(s => s.includes(`component-export="${name}"`));
  if (!island) throw new Error(`Missing source figure: ${name}`);
  return { id, name, title, island };
});
for (const { island } of selected) {
  for (const m of island.matchAll(/(?:component|renderer)-url="([^"]+)"/g)) await collect(m[1]);
}
for (const url of styles) await collect(url);
await fs.mkdir(path.join(output, 'assets'), { recursive: true });
const fontUrl = `${origin}/fonts/inter/InterVariable.woff2`;
const fontResponse = await fetch(fontUrl);
if (!fontResponse.ok) throw new Error(`Font download failed: ${fontResponse.status}`);
const font = Buffer.from(await fontResponse.arrayBuffer());
await fs.writeFile(path.join(output, 'assets', 'InterVariable.woff2'), font);
const fontLicense = await fetchText('https://raw.githubusercontent.com/rsms/inter/master/LICENSE.txt');
await fs.writeFile(path.join(output, 'assets', 'Inter-LICENSE.txt'), fontLicense);
for (const [url, text] of assets) {
  // Font files belong to the author's site branding, not these figures.
  let local = url.endsWith('.css') ? text.replace(/@font-face\s*\{[^}]*\}/g, '') : text;
  if (url.includes('/HiddenInputs.')) {
    local = local
      .replace('The same tree with one input at the top. Every component\'s props now say what it depends on.', '같은 트리가 맨 위에서 하나의 입력을 받습니다. 이제 각 컴포넌트의 프롭에 무엇에 의존하는지가 드러납니다.')
      .replace('The tree declares seven props. The dashed lines are the ${_.length} reads it doesn\'t declare.', '트리에 선언된 프롭은 일곱 개입니다. 점선은 프롭에 드러나지 않은 읽기 ${_.length}회를 나타냅니다.');
  }
  await fs.writeFile(path.join(output, 'assets', path.basename(url)), local);
}
for (const { id, title, island } of selected) {
  const markup = island.replaceAll('/_astro/', './assets/').replace(
    'The tree declares seven props. The dashed lines are the 15 reads it doesn&#x27;t declare.',
    '트리에 선언된 프롭은 일곱 개입니다. 점선은 프롭에 드러나지 않은 읽기 15회를 나타냅니다.',
  ).replace(
    "The tree declares seven props. The dashed lines are the 15 reads it doesn't declare.",
    '트리에 선언된 프롭은 일곱 개입니다. 점선은 프롭에 드러나지 않은 읽기 15회를 나타냅니다.',
  );
  const document = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'none'">
<title>${title} — Matt Rothenberg, Pure UI</title>
${styles.map(s => `<link rel="stylesheet" href="./assets/${path.basename(s)}">`).join('\n')}
<link rel="stylesheet" href="./embed.css"></head><body data-demo="${id}">
<main id="demo-root">${markup}</main>
${bootstrap.map(s => `<script>${s}</script>`).join('\n')}
<script src="./embed.js" defer></script></body></html>`;
  await fs.writeFile(path.join(output, `${id}.html`), document);
}
await fs.writeFile(path.join(output, 'source.json'), JSON.stringify({
  source: sourceUrl, author: 'Matt Rothenberg', retrievedAt: new Date().toISOString(),
  note: 'Original interactive figures for the authorized Korean translation. Captions are translated in the surrounding article. Site navigation, telemetry and unrelated branding fonts are excluded; the original Inter demo font is self-hosted under its OFL license.',
  font: { url: fontUrl, sha256: createHash('sha256').update(font).digest('hex'), license: 'assets/Inter-LICENSE.txt' },
  figures: selected.map(({ id, name }) => ({ id, component: name })),
  assets: [...assets].map(([url, text]) => ({ url: origin + url, sha256: createHash('sha256').update(text).digest('hex') })),
}, null, 2) + '\n');
console.log(`Saved ${selected.length} figures and ${assets.size} local dependencies.`);
