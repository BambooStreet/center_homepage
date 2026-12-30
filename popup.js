// 메인 팝업의 공용 규칙 — 홈페이지(index.html)와 관리자 화면(admin.html)의 미리보기가 같이 쓴다.
// 한쪽만 고쳐서 관리자에서 본 모양과 실제 팝업이 달라지는 일을 막는다.
(function () {
  const MAX = 3;  // 한 번에 띄우는 개수
  const COLORS = [['#2168B4', '#EAF3FB'], ['#1F7482', '#E3F4F3'], ['#6A4FA8', '#F0EBFA']];  // [진한색, 연한색] 자리 순서대로

  // 본문 나누기: '* 대상 - 내용' · '대상 : 내용' 줄 → 표의 한 줄, 바로 아래 이어 쓴 줄은 그 칸에 붙인다.
  // 나머지는 안내 문단.  센터가 쓰던 안내문을 그대로 붙여 넣어도 기호(*)가 보이지 않는다.
  function parts(body) {
    const rows = [], note = [];
    let open = null;
    for (const raw of String(body || '').split('\n')) {
      const line = raw.replace(/[ \t\u00a0]+/g, ' ').trim();
      if (!line) { open = null; if (note.length) note.push(''); continue; }
      const bullet = /^[*•·▪■●○\-–]\s*/.test(line);
      const text = line.replace(/^[*•·▪■●○\-–]\s*/, '');
      const m = text.match(bullet ? /^([^\-–:：]{1,8}?)\s*[-–:：]\s*(.+)$/ : /^([가-힣]{2,5})\s*[:：]\s*(.+)$/);
      if (m) rows.push(open = { label: m[1], text: m[2] });
      else if (bullet) rows.push(open = { label: '•', text });
      else if (open) open.text += '\n' + line;
      else note.push(line);
    }
    return { rows, note: note.join('\n').replace(/\n{2,}/g, '\n').trim() };
  }

  // 관리자 '팝업·배너' 한 건 → 화면에 그릴 내용
  const fromBanner = (b) => ({ badge: b.badge || '안내', title: b.title || '', cta: '문의하기', ...parts(b.body_text) });

  // 자리(0~2)에 맞는 색과 표시 여부를 붙인다
  const dress = (p, slot) => {
    const c = COLORS[slot % COLORS.length];
    return { ...p, color: c[0], tint: c[1], hasRows: p.rows.length > 0, hasNote: !!p.note, notePad: p.rows.length ? '14px' : '0' };
  };

  window.SCYC_POPUP = { MAX, parts, fromBanner, dress };
})();
