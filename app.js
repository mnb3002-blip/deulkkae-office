/* 들깨 비서실 — 대시보드 렌더러
   모든 내용은 data.json에서 읽어 옵니다. 매일 data.json만 갱신하면 화면이 바뀝니다. */

(function () {
  'use strict';

  var el = function (id) { return document.getElementById(id); };
  var state = { data: null, bubbleIndex: 0, bubbleTimer: null, happyTimer: null, lastFocus: null };

  /* ---------- util ---------- */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
  // highlights에서는 <strong>만 허용
  function mini(s) {
    return esc(s).replace(/&lt;strong&gt;/g, '<strong>').replace(/&lt;\/strong&gt;/g, '</strong>');
  }
  function fmtUpdated(d) {
    if (!d.updatedLabel) return '';
    return '마지막 업데이트 ' + d.updatedLabel;
  }

  /* ---------- render ---------- */
  function renderHeader(d) {
    var h = d.header || {};
    if (h.title) el('brandTitle').textContent = h.title;
    if (h.dateLabel) el('liveDate').textContent = '· ' + h.dateLabel;
    if (h.live) {
      var badge = el('liveBadge');
      badge.childNodes[1].nodeValue = h.live; // 텍스트 노드만 교체
    }
  }

  function renderBubble(d) {
    var o = d.office || {};
    if (o.bubble) el('bubbleText').textContent = o.bubble;
    if (o.hint) el('tapHint').textContent = o.hint;
  }

  function renderSummary(d) {
    var host = el('summary');
    host.innerHTML = (d.summary || []).map(function (cell) {
      var tone = cell.tone ? ' tone-' + esc(cell.tone) : '';
      return '<div class="cell">' +
        '<span class="v' + tone + '">' + esc(cell.value) + '</span>' +
        '<span class="k">' + esc(cell.label) + '</span>' +
        '</div>';
    }).join('');
    requestAnimationFrame(function () { host.classList.add('in'); });
  }

  function renderCards(d) {
    var host = el('cards');
    host.innerHTML = '';
    (d.cards || []).forEach(function (card, i) {
      var node = document.createElement('article');
      node.className = 'card';
      node.style.transitionDelay = (0.06 * (i + 1)) + 's';

      var highlights = (card.highlights || []).map(function (line) {
        return '<li><span>' + mini(line) + '</span></li>';
      }).join('');

      node.innerHTML =
        '<div class="card-head">' +
          '<span class="card-icon" aria-hidden="true">' + esc(card.icon || '•') + '</span>' +
          '<h2 class="card-title">' + esc(card.title || '') + '</h2>' +
          (card.badge ? '<span class="badge tone-' + esc(card.tone || 'yellow') + '">' + esc(card.badge) + '</span>' : '') +
        '</div>' +
        (highlights ? '<ul class="highlights">' + highlights + '</ul>' : '') +
        '<button class="more" type="button" data-card="' + i + '">상세 보기 <span>→</span></button>';

      host.appendChild(node);
    });

    host.querySelectorAll('.more').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        openSheet(parseInt(btn.getAttribute('data-card'), 10));
      });
    });

    requestAnimationFrame(function () {
      host.querySelectorAll('.card').forEach(function (c) { c.classList.add('in'); });
    });
  }

  function renderFooter(d) {
    el('updated').textContent = fmtUpdated(d);
  }

  /* ---------- bottom sheet ---------- */
  function openSheet(index) {
    var card = (state.data.cards || [])[index];
    if (!card) return;
    state.lastFocus = document.activeElement;

    el('sheetIcon').textContent = card.icon || '•';
    el('sheetTitle').textContent = card.title || '상세';

    var html = '';
    if (card.sheetNote) html += '<p class="sheet-note">' + esc(card.sheetNote) + '</p>';
    (card.sections || []).forEach(function (sec) {
      html += '<section class="sheet-section"><h3>' + esc(sec.title) + '</h3><div class="rows">';
      (sec.items || []).forEach(function (it) {
        var dday = it.dday
          ? '<span class="dday' + (it.ddayTone ? ' ' + esc(it.ddayTone) : '') + '">' + esc(it.dday) + '</span>'
          : '';
        html += '<div class="row">' +
          '<div class="row-main">' +
            '<span class="row-name">' + esc(it.name) + '</span>' +
            (it.sub ? '<span class="row-sub">' + esc(it.sub) + '</span>' : '') +
          '</div>' +
          '<div class="row-side">' + (it.side ? '<span>' + esc(it.side) + '</span>' : '') + dday + '</div>' +
        '</div>';
      });
      html += '</div></section>';
    });

    el('sheetBody').innerHTML = html;

    var wrap = el('sheetWrap');
    wrap.hidden = false;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { wrap.classList.add('open'); });
    });
    document.body.style.overflow = 'hidden';
    el('sheetClose').focus({ preventScroll: true });
  }

  function closeSheet() {
    var wrap = el('sheetWrap');
    if (wrap.hidden) return;
    wrap.classList.remove('open');
    document.body.style.overflow = '';
    setTimeout(function () {
      wrap.hidden = true;
      el('sheetBody').innerHTML = '';
    }, 300);
    if (state.lastFocus && state.lastFocus.focus) state.lastFocus.focus({ preventScroll: true });
  }

  /* ---------- character interaction ---------- */
  function cycleBubble() {
    var d = state.data || {};
    var o = d.office || {};
    var list = [o.bubble].concat(o.bubbles || []).filter(Boolean);
    if (!list.length) return;

    state.bubbleIndex = (state.bubbleIndex + 1) % list.length;
    var text = el('bubbleText');
    var next = list[state.bubbleIndex];

    text.classList.add('swap');
    clearTimeout(state.bubbleTimer);
    state.bubbleTimer = setTimeout(function () {
      text.textContent = next;
      text.classList.remove('swap');
    }, 170);
  }

  function tapScene() {
    var scene = el('scene');
    scene.classList.add('happy');
    clearTimeout(state.happyTimer);
    state.happyTimer = setTimeout(function () { scene.classList.remove('happy'); }, 2400);
    cycleBubble();
  }

  /* ---------- boot ---------- */
  function boot(d) {
    state.data = d;
    renderHeader(d);
    renderBubble(d);
    renderSummary(d);
    renderCards(d);
    renderFooter(d);

    var scene = el('scene');
    scene.addEventListener('click', tapScene);
    scene.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tapScene(); }
    });
    scene.setAttribute('tabindex', '0');
    scene.setAttribute('role', 'button');

    el('sheetClose').addEventListener('click', closeSheet);
    el('sheetVeil').addEventListener('click', closeSheet);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeSheet();
    });

    // 말풍선은 가끔 스스로 다음 인사로 바뀝니다 (12초 간격)
    setInterval(function () {
      if (document.hidden) return;
      cycleBubble();
    }, 12000);
  }

  function fail(err) {
    console.error(err);
    el('bubbleText').textContent = '현황판 데이터를 불러오지 못했어요. 잠시 뒤 새로고침해 주세요.';
    el('updated').textContent = 'data.json을 읽지 못했습니다';
  }

  fetch('data.json', { cache: 'no-cache' })
    .then(function (r) {
      if (!r.ok) throw new Error('data.json HTTP ' + r.status);
      return r.json();
    })
    .then(boot)
    .catch(fail);
})();
