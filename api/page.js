// /api/page?path=/about/greeting — 서브페이지 HTML (vercel.json rewrite 로 연결, 주소창은 그대로)
// index.html 에 그 페이지의 제목·설명·공유(OG) 태그를 채워 내려준다.  화면 렌더는 기존대로 브라우저가 한다.
// 메인(/)은 정적 index.html 이 그대로 나가므로 이 함수를 거치지 않는다.
import { sql, methodNotAllowed } from './_lib.js';
import { site, routeFromPath, renderPage, isSample } from './_seo.js';

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return methodNotAllowed(res, ['GET', 'HEAD']);

  const route = routeFromPath(req.query?.path);
  let post = null;
  let maxAge = 3600;   // 배포할 때마다 CDN 캐시는 새로 시작한다

  if (route.id) {
    maxAge = 60;       // 관리자가 고친 제목이 곧 반영되도록 짧게
    try {
      [post = null] = await sql`select id, board, title, body, updated_at from posts where id=${route.id} and status in ('게시중','주요공지')`;
      // 없는 글이면 post=null → noindex.  상태코드는 200 을 유지한다: support.js 가 같은 주소를
      // 다시 fetch 해 원본 템플릿을 읽는데, 200 이 아니면 그 단계를 건너뛰기 때문.
    } catch (e) {
      // DB 장애로 페이지 자체가 막히면 안 된다 → 게시판 공통 문구로 내려준다
      console.error('page: post lookup failed', e);
      maxAge = 0;
    }
  }

  const meta = site().seo.metaFor(route, post);
  if (post && isSample(post)) meta.index = false;

  res.statusCode = 200;
  res.setHeader('content-type', 'text/html; charset=utf-8');
  res.setHeader('cache-control', maxAge ? `public, max-age=0, s-maxage=${maxAge}, stale-while-revalidate=600` : 'no-store');
  res.end(req.method === 'HEAD' ? undefined : renderPage(meta));
}
