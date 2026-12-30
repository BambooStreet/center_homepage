// /sitemap.xml — 검색엔진용 페이지 목록 (vercel.json rewrite 로 연결)
// 메뉴(menu.js)와 게시글(DB)에서 자동 생성한다.  '준비 중' 페이지와 예시 글은 제외.
import { sql, methodNotAllowed } from './_lib.js';
import { site, esc, isSample } from './_seo.js';

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return methodNotAllowed(res, ['GET', 'HEAD']);
  const { menu, seo, origin } = site();

  const urls = [{ path: '/' }];
  for (const sec of menu) {
    if (!sec.children.length) urls.push({ path: '/' + sec.key });
    for (const sub of sec.children) if (sub.ready) urls.push({ path: `/${sec.key}/${sub.key}` });
  }

  let maxAge = 3600;
  try {
    const posts = await sql`select id, board, updated_at from posts where status in ('게시중','주요공지') order by created_at desc limit 1000`;
    for (const p of posts) {
      const base = seo.BOARD_PATH[p.board];
      if (base && !isSample(p)) urls.push({ path: `/${base}/${p.id}`, lastmod: new Date(p.updated_at).toISOString() });
    }
  } catch (e) {
    console.error('sitemap: posts query failed', e);
    maxAge = 0;
  }

  const body = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map((u) => `  <url><loc>${esc(origin + u.path)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`).join('\n') +
    '\n</urlset>\n';
  res.statusCode = 200;
  res.setHeader('content-type', 'application/xml; charset=utf-8');
  res.setHeader('cache-control', maxAge ? `public, max-age=0, s-maxage=${maxAge}` : 'no-store');
  res.end(req.method === 'HEAD' ? undefined : body);
}
