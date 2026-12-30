// 공용 — 서버에서 페이지 정보(제목·설명·정식 주소)를 만들고 index.html 에 채워 넣는다.
// 메뉴·문구를 두 번 적지 않도록, 브라우저가 쓰는 menu.js / content-pages.js / seo.js 를
// 그대로 읽어 실행한다 (vercel.json 의 includeFiles 로 함수에 함께 배포된다).
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const read = (name) => fs.readFileSync(path.join(process.cwd(), name), 'utf8');

let _site = null;
export function site() {
  if (_site && process.env.NODE_ENV !== 'development') return _site;
  const window = {};
  const ctx = vm.createContext({ window });
  for (const f of ['menu.js', 'content-pages.js', 'seo.js']) vm.runInContext(read(f), ctx, { filename: f });
  const html = read('index.html');
  // 사이트 주소의 단일 출처는 index.html 의 canonical 태그 (도메인을 바꿀 때 거기만 고친다)
  const origin = (html.match(/<link rel="canonical" href="(https?:\/\/[^/"]+)/) || [])[1] || '';
  _site = { menu: window.SCYC_MENU.menu, legacy: window.SCYC_MENU.legacy, seo: window.SCYC_SEO, html, origin };
  return _site;
}

// index.html 의 routeFromPath() 와 같은 규칙
export function routeFromPath(p) {
  const { menu, legacy } = site();
  let segs = String(p || '').split('/').filter(Boolean);
  if (segs.length === 1 && Object.hasOwn(legacy, segs[0])) segs = legacy[segs[0]].split('/');
  const sec = menu.find((m) => m.key === segs[0]);
  if (!sec) return { sec: 'home', sub: '', id: '' };
  const sub = sec.children.find((c) => c.key === segs[1]) || sec.children[0];
  return { sec: sec.key, sub: sub ? sub.key : '', id: /^[0-9]{1,9}$/.test(segs[2] || '') ? segs[2] : '' };
}

// 리뉴얼 때 넣어 둔 예시 글(2026-07-17 일괄 등록)은 실제 소식이 아니므로 검색에 노출하지 않는다.
// 센터가 글을 수정하거나 새로 올리면 updated_at 이 바뀌어 자동으로 노출 대상이 된다.
export const isSample = (post) => new Date(post.updated_at) < new Date('2026-07-18T00:00:00Z');

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function renderPage(meta) {
  const { html, origin, seo } = site();
  const url = esc(origin + meta.path);
  const title = esc(meta.title);
  const desc = esc(meta.desc);
  const tags = [
    `<title>${title}</title>`,
    `<meta name="description" content="${desc}">`,
    ...(meta.index ? [] : ['<meta name="robots" content="noindex">']),
    `<link rel="canonical" href="${url}">`,
    `<meta property="og:type" content="${meta.article ? 'article' : 'website'}">`,
    `<meta property="og:site_name" content="${esc(seo.SITE)}">`,
    '<meta property="og:locale" content="ko_KR">',
    `<meta property="og:title" content="${title}">`,
    `<meta property="og:description" content="${desc}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${esc(origin)}/og-image.png">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    '<meta name="twitter:card" content="summary_large_image">'
  ].join('\n');
  // 치환 문자열이 아니라 함수로 넘겨야 글 제목의 "$&" 같은 문자가 특수 처리되지 않는다
  return html.replace(/(<!-- SEO:START[^>]*-->)[\s\S]*?(<!-- SEO:END -->)/, (_, a, b) => `${a}\n${tags}\n${b}`);
}
