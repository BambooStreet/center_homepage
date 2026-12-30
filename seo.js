// 페이지별 제목·설명 (검색 결과 / 카톡·인스타 공유 미리보기).
// 두 곳에서 같은 파일을 읽는다:
//   · 브라우저(index.html)  — 메뉴를 이동할 때 탭 제목(document.title)을 바꾼다.
//   · 서버(api/page.js, api/sitemap.js) — 공유 크롤러는 JS 를 실행하지 않으므로,
//     HTML 을 내려줄 때 제목·설명·OG 태그를 미리 채워 넣는다.
// menu.js · content-pages.js 다음에 로드해야 한다.
//
// 심리평가·상담 하위페이지의 설명은 content-pages.js 원고에서 자동으로 만든다.
// 그 밖의 페이지 설명은 아래 DESC 를 고치면 된다.
(function () {
  const SITE = '서울아동청소년센터';
  const HOME = {
    title: SITE + ' | 아동·청소년 심리상담 전문기관',
    desc: '아이와 청소년, 부모와 가족이 함께 성장하는 전문 심리상담센터입니다. 심리평가, 놀이·언어·인지학습 치료, 청소년 상담, 부모 및 가족상담을 운영합니다.'
  };
  const DESC = {
    'about/greeting': '마음이 자라고, 삶이 피어나는 곳. 서울아동청소년센터 센터장 인사말입니다.',
    'about/intro': '아동과 청소년의 심리·정서적 어려움을 이해하고, 부모와 가족이 함께 건강하게 성장하도록 돕는 전문 심리상담기관입니다.',
    'about/values': '마음돌봄, 나다운 성장, 함께살이. 서울아동청소년센터가 지향하는 핵심가치를 소개합니다.',
    'about/history': '2010년 개소한 서울아동청소년센터가 걸어온 길입니다.',
    'about/people': '심리평가, 놀이치료, 언어치료, 인지학습치료, 가족상담 등 영역별 전문가를 소개합니다.',
    'about/facility': '놀이치료실, 인지학습치료실, 언어치료실, 사회성 그룹치료실, 부모상담실, 접수면접실을 소개합니다.',
    'about/directions': '서울특별시 서초구 서초중앙로33길 6-6 신청담빌딩 501호. 찾아오시는 길과 이용 시간을 안내합니다.',
    'intensive': '느린학습자, ADHD, 자폐스펙트럼, 청소년 위기, 이혼 가정 등 특화 영역별로 평가·상담·부모지원을 묶은 통합 프로그램입니다.',
    'outreach': '학교, 아동복지기관, 교육청 등과 연계한 부모교육, 부모집단상담, 아동·청소년 집단, 청년교육을 안내합니다.',
    'guide/apply': '상담 신청 방법을 안내합니다. 대표전화 02-3477-7942로 문의해 주세요.',
    'guide/process': '문의·접수부터 접수면접, 심리평가, 상담·치료, 경과 점검까지 상담이 진행되는 과정을 안내합니다.',
    'guide/faq': '상담 횟수, 소요 시간, 보호자 참여 등 자주 묻는 질문을 모았습니다.',
    'guide/notice': '서울아동청소년센터의 공지사항입니다.',
    'guide/archive': '센터 자료와 부모교육 자료, 영상자료를 확인하실 수 있습니다.',
    'guide/news': '서울아동청소년센터의 행사 안내와 보도자료입니다.'
  };
  // 게시판 → 글 상세가 놓이는 메뉴
  const BOARD_PATH = { '공지사항': 'guide/notice', '행사안내': 'guide/news', '보도자료': 'guide/news' };

  const clip = (s, n) => {
    const t = String(s || '').replace(/\s+/g, ' ').trim();
    return t.length > n ? t.slice(0, n - 1).trim() + '…' : t;
  };

  // route = { sec, sub, id }, post = 글 상세일 때 해당 글(없으면 null)
  //   → { title, desc, path(정식 주소), index(검색 노출 여부), article }
  function metaFor(route, post) {
    const M = window.SCYC_MENU || { menu: [] };
    const sec = M.menu.filter((m) => m.key === route.sec)[0];
    if (!sec) return { title: HOME.title, desc: HOME.desc, path: '/', index: true, article: false };

    const sub = sec.children.filter((c) => c.key === route.sub)[0];
    const key = sec.key + (sub ? '/' + sub.key : '');
    const pages = window.SCYC_PAGES || {};
    const group = { assessment: pages.assessments, therapy: pages.therapies }[sec.key];
    const page = group && sub && group[sub.key];
    const ready = sub ? sub.ready : true;

    // 심리평가 '놀이평가'와 상담 '놀이치료'처럼 이름만으로 구분되므로 대메뉴는 붙이지 않는다
    const meta = {
      title: (sub ? sub.label : sec.label) + ' | ' + SITE,
      desc: DESC[key] || (page ? clip(page.lead + '. ' + page.intro[0], 110) : sec.desc),
      path: '/' + key, index: ready, article: false
    };
    if (!route.id) return meta;

    // ── 글 상세 ──
    if (!post) return Object.assign(meta, { path: '/' + key + '/' + route.id, index: false });
    return {
      title: clip(post.title, 60) + ' | ' + SITE,
      desc: clip(post.body, 110) || meta.desc,
      path: '/' + (BOARD_PATH[post.board] || key) + '/' + post.id,
      index: true, article: true
    };
  }

  window.SCYC_SEO = { SITE, metaFor, BOARD_PATH };
})();
