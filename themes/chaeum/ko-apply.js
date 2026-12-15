// 채움 한국어(ko.json)를 앱별 번역 위에 다시 얹는다.
// OpenCloud Web 은 config.json 의 customTranslations 를 먼저 넣고, 그 뒤에 앱(파일·미리보기·검색 등)이 가진 번역을 덮어써서
// 앱에 이미 있는 문구는 우리 번역이 지워진다. 앱 번역은 로그인·언어 바꿀 때 다시 실리므로, 표지 문구 하나만 계속 보고 달라졌으면 다시 얹는다.
(function () {
  var base = (document.currentScript && document.currentScript.src) || '';
  var url = base.replace(/[^/]*$/, '') + 'ko.json';
  var ours = null;

  function gettext() {
    var el = document.getElementById('opencloud');
    var app = el && el.__vue_app__;
    return app && app.config.globalProperties.$language;
  }

  function apply() {
    var g = gettext();
    if (!ours || !g || !g.translations || !g.translations.ko) return;
    var cur = g.translations.ko;
    var probe = 'Deleted files';
    if (cur[probe] === ours[probe]) return;
    var ko = Object.assign({}, cur, ours);
    var next = Object.assign({}, g.translations);
    next.ko = ko;
    g.translations = next;
  }

  // AGPL-3.0 13조: 웹을 쓰는 사람이 우리 수정분 소스를 찾을 수 있게 왼쪽 아래(숨긴 판 줄 자리)에 링크를 단다.
  var SOURCE = 'https://github.com/ceo-chaeum-ai/chaeum-drive-web';
  function sourceLink() {
    var box = document.querySelector('#web-nav-sidebar div.pb-4.px-4.text-xs');
    if (!box || box.querySelector('a.chaeum-source')) return;
    var a = document.createElement('a');
    a.className = 'chaeum-source';
    a.href = SOURCE;
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = '소스 코드';
    box.appendChild(a);
  }
  setInterval(sourceLink, 1000);

  // PC 앱 받기(사람 11-30 09:46 「storage.aiuniv.me 에 다운로드 링크」, aidev-main 청): 위 막대 오른쪽 알림 단추 앞에 한 줄.
  // 주소 정본은 도움말 help/site.json 의 downloads.files_win(업무 공간 앱 받기 묶음과 같은 값). 모니터 그림은 그 묶음(portal/src/dl.js)의 win 그림.
  var DL_WIN = 'https://apps.microsoft.com/detail/9NPF2R9QVF8S?mode=direct';
  function dlLink() {
    var box = document.querySelector('#oc-topbar > div.col-3');
    if (!box || box.querySelector('a.chaeum-dl')) return;
    var a = document.createElement('a');
    a.className = 'chaeum-dl';
    a.href = DL_WIN;
    a.target = '_blank';
    a.rel = 'noopener';
    a.title = 'Windows 용 한채움드라이브 (Microsoft Store)';
    a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="12.5" rx="2"/><path d="M12 16.5v3.5M8 20h8"/></svg><span>PC 앱 받기</span>';
    box.insertBefore(a, box.firstChild);
  }

  // 왼쪽 메뉴 접기·펴기(사람 12-12 09:55 「아래 왼쪽 패널은 열고 닫을 수 있게」). 웹 7.5.0 에는 접는 단추가 없다.
  // 위 막대 로고 앞에 줄 셋 단추를 두고, 누르면 메뉴가 그림만 남은 좁은 띠(64px)가 된다. 다시 누르면 편다.
  // 고른 것은 localStorage 「chaeum-nav-closed」 에 남는다. 첫 화면이 펼쳤다 접히지 않게 mobile-view.js(<head>)도 같은 값을 먼저 본다.
  var NAV_KEY = 'chaeum-nav-closed';
  function navClosed() { try { return localStorage.getItem(NAV_KEY) === '1'; } catch (e) { return false; } }
  function navToggle() {
    var box = document.querySelector('#oc-topbar .oc-logo-wrapper');
    var btn = box && box.querySelector('button.chaeum-nav-toggle');
    if (box && !btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chaeum-nav-toggle';
      btn.setAttribute('aria-controls', 'web-nav-sidebar');
      btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';
      btn.addEventListener('click', function () {
        var closed = !navClosed();
        try { localStorage.setItem(NAV_KEY, closed ? '1' : '0'); } catch (e) {}
        navState();
      });
      box.insertBefore(btn, box.firstChild);
    }
    navState();
  }
  function navState() {
    var closed = navClosed();
    document.documentElement.classList.toggle('chaeum-nav-closed', closed);
    var btn = document.querySelector('button.chaeum-nav-toggle');
    if (btn && btn.getAttribute('aria-expanded') !== String(!closed)) {
      btn.setAttribute('aria-expanded', String(!closed));
      btn.title = closed ? '메뉴 펴기' : '메뉴 접기';
      btn.setAttribute('aria-label', btn.title);
    }
    // 접었을 때 그림만 보이니 줄 이름을 풍선 도움말로 단다.
    document.querySelectorAll('#web-nav-sidebar .oc-sidebar-nav-item-link, #web-nav-sidebar .oc-app-floating-action-button').forEach(function (a) {
      var label = a.querySelector('.ml-4') || a.querySelector('span:not(.oc-icon)');
      var t = closed && label ? label.textContent.trim() : '';
      if ((a.getAttribute('title') || '') !== t) { if (t) a.setAttribute('title', t); else a.removeAttribute('title'); }
    });
  }

  // 앱 이름(Text Editor, PDF Viewer, Epub Reader 등)이 번역 전 글로 탭 제목과 화면 읽기 알림에 박혀 들어온다.
  // 우리 번역에 있으면 그것으로, 없으면 앱이 가진 한국어 번역으로 바꾼다. 딱 맞는 글 조각만 바꾼다(파일 이름은 그대로).
  function ko(s) {
    var v = ours && ours[s];
    if (typeof v !== 'string') {
      var g = gettext();
      v = g && g.translations && g.translations.ko && g.translations.ko[s];
    }
    return typeof v === 'string' && v !== s ? v : null;
  }
  // 탭 제목: 「… - Text Editor - 한채움드라이브」 의 가운데 앱 이름
  function title() {
    var parts = document.title.split(' - ');
    if (parts.length < 3) return;
    var i = parts.length - 2, name = ko(parts[i]);
    if (name) { parts[i] = name; document.title = parts.join(' - '); }
  }
  // 화면 읽기 알림: 「회의록.pdf - PDF Viewer 화면」 의 끝 앱 이름
  var SCREEN = ' 화면';
  function announcer() {
    var els = document.querySelectorAll('.oc-hidden-announcer');
    for (var k = 0; k < els.length; k++) {
      var t = els[k].textContent || '';
      var tail = t.slice(-SCREEN.length) === SCREEN ? SCREEN : '';
      var parts = t.slice(0, t.length - tail.length).split(' - ');
      if (parts.length < 2) continue;
      var name = ko(parts[parts.length - 1]);
      if (name) { parts[parts.length - 1] = name; els[k].textContent = parts.join(' - ') + tail; }
    }
  }
  // 공개 링크 만료일 기본 2주(사람 11-30 16:45). 서버(7.5.0)에도 웹에도 기본값 설정이 없어, 링크를 만드는 요청(createLink)에
  // 만료일이 비어 있을 때만 14일 뒤 그날 끝을 넣는다. 막는 것이 아니라 기본값이라, 만든 뒤 링크 설정에서 날짜를 바꾸거나 지울 수 있다.
  var LINK_DAYS = 14;
  (function linkExpiry() {
    var open = XMLHttpRequest.prototype.open, send = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.open = function (method, u) {
      this._chaeumLink = /^post$/i.test(method) && /\/createLink(\?|$)/.test(String(u));
      return open.apply(this, arguments);
    };
    XMLHttpRequest.prototype.send = function (body) {
      if (this._chaeumLink && typeof body === 'string') {
        try {
          var j = JSON.parse(body);
          if (j && !j.expirationDateTime) {
            var d = new Date(); d.setDate(d.getDate() + LINK_DAYS); d.setHours(23, 59, 59, 0);
            j.expirationDateTime = d.toISOString();
            body = JSON.stringify(j);
          }
        } catch (e) {}
      }
      return send.call(this, body);
    };
  })();

  // 짧은 주소(사람 12-03 16:03 「링크를 생성하는 곳에서 기본적으로 다 저 짧은 링크로」, 서비스 주인 shortlink-main).
  // 웹이 링크를 클립보드에 넣을 때(공개 링크 만들기·복사, 파일 링크 복사) 이 드라이브의 파일 번호 링크(/f/<id>)와
  // 공개 공유 링크(/s/<token>)면 짧은 주소로 바꿔 넣는다. 짧은 주소는 서비스 기본(1년)이고 같은 주소는 같은 짧은 주소다.
  // 짧은 주소 서비스가 없거나 답하지 않으면 긴 주소를 그대로 넣는다. 창구는 드라이브 주소 끝으로 고른다(CORS 가 그 도메인에만 열림).
  var SHORT_API = [['aiuniv.me', 'https://s.aiuniv.me/api/short'], ['hdev.kr', 'https://s.hdev.kr/api/short']];
  var SHORT_WAIT = 4000;
  (function shortLinks() {
    var host = location.hostname, api = null;
    for (var i = 0; i < SHORT_API.length; i++) {
      var d = SHORT_API[i][0];
      if (host === d || host.slice(-d.length - 1) === '.' + d) { api = SHORT_API[i][1]; break; }
    }
    var clip = navigator.clipboard;
    if (!api || !clip || !clip.writeText) return;
    var writeText = clip.writeText.bind(clip), write = clip.write && clip.write.bind(clip);
    var done = {};
    function target(s) {
      try {
        var u = new URL(String(s).trim());
        return u.origin === location.origin && /^\/(f|s)\/[^/]+\/?$/.test(u.pathname) ? u.href : null;
      } catch (e) { return null; }
    }
    function token() {
      var best = '';
      [localStorage, sessionStorage].forEach(function (st) {
        for (var k = 0; k < st.length; k++) {
          try {
            var v = JSON.parse(st.getItem(st.key(k)) || 'null');
            if (v && typeof v.access_token === 'string') best = v.access_token;
          } catch (e) {}
        }
      });
      return best;
    }
    function shorten(long) {
      if (done[long]) return Promise.resolve(done[long]);
      var t = token();
      if (!t) return Promise.resolve(long);
      var ctl = window.AbortController ? new AbortController() : null;
      var timer = ctl && setTimeout(function () { ctl.abort(); }, SHORT_WAIT);
      return fetch(api, {
        method: 'POST', signal: ctl && ctl.signal,
        headers: { 'Authorization': 'Bearer ' + t, 'Content-Type': 'application/json' },
        body: JSON.stringify({ target: long })
      })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) {
          var s = j && typeof j.link === 'string' && /^https:\/\//.test(j.link) ? j.link : null;
          if (s) done[long] = s;
          return s || long;
        })
        .catch(function () { return long; })
        .then(function (v) { if (timer) clearTimeout(timer); return v; });
    }
    clip.writeText = function (text) {
      var long = target(text);
      if (!long) return writeText(text);
      if (done[long]) return writeText(done[long]);
      var p = shorten(long);
      // Safari·Firefox 는 누른 순간에만 클립보드를 열어 준다. 내용을 나중에 채우는 ClipboardItem 으로 지금 자리를 잡는다.
      if (write && window.ClipboardItem) {
        try {
          return write([new ClipboardItem({ 'text/plain': p.then(function (v) { return new Blob([v], { type: 'text/plain' }); }) })])
            .catch(function () { return p.then(writeText); });
        } catch (e) {}
      }
      return p.then(writeText);
    };
    // 웹 7.5.0 의 「링크 복사」는 writeText 가 아니라 write([ClipboardItem]) 로 넣는다. 글(text/plain)이 링크면
    // 같은 자리에서 내용만 짧은 주소로 바꾼 ClipboardItem 을 넘긴다(text/html 이 같이 있으면 그 안의 주소도 바꾼다).
    if (write && window.ClipboardItem) clip.write = function (items) {
      try {
        var it = items && items.length === 1 && items[0];
        if (!it || it.types.indexOf('text/plain') < 0) return write(items);
        var pair = it.getType('text/plain').then(function (b) { return b.text(); }).then(function (t) {
          var long = target(t);
          return long ? shorten(long).then(function (s) { return { from: t.trim(), to: s }; }) : { from: t, to: t };
        });
        var parts = {};
        it.types.forEach(function (ty) {
          if (ty === 'text/plain') parts[ty] = pair.then(function (p) { return new Blob([p.to], { type: ty }); });
          else if (ty === 'text/html') parts[ty] = Promise.all([it.getType(ty).then(function (b) { return b.text(); }), pair])
            .then(function (a) { return new Blob([a[1].from === a[1].to ? a[0] : a[0].split(a[1].from).join(a[1].to)], { type: ty }); });
          else parts[ty] = it.getType(ty);
        });
        return write([new ClipboardItem(parts)]);
      } catch (e) { return write(items); }
    };
  })();

  setInterval(function () { title(); announcer(); }, 500);
  // 위 막대가 생기는 순간 넣어야 가운데 검색 칸이 늦게 밀리지 않는다(0.5초 간격이면 한 번 움찔한다).
  dlLink();
  navToggle();
  new MutationObserver(function () { dlLink(); navToggle(); }).observe(document.documentElement, { childList: true, subtree: true });

  fetch(url, { credentials: 'same-origin' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) {
      ours = j && j.ko;
      if (!ours) return;
      // 처음 20초는 50ms 마다 봐서 앱 번역이 실린 직후 바로 얹고(깜빡임 줄임), 그 뒤로는 1초마다 본다.
      apply();
      var fast = setInterval(apply, 50);
      setTimeout(function () { clearInterval(fast); setInterval(apply, 1000); }, 20000);
    })
    .catch(function () {});
})();
