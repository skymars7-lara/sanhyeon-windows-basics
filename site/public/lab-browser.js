(function () {
  'use strict';
  const ACCOUNT = { email: 'practice@example.invalid', password: 'Hello123!' };
  const SCHOOL = 'https://school.example.invalid/library';
  function normalize(input) {
    const value = String(input || '').trim();
    if (!value || value === 'newtab' || value === 'about:newtab') return 'newtab';
    if (/^https?:\/\//i.test(value)) {
      try { return new URL(value).href; } catch (_) { /* Invalid addresses become a search. */ }
    } else if (/^[a-z\d-]+(?:\.[a-z\d-]+)+(?:[/:?#].*)?$/i.test(value)) {
      try { return new URL('https://' + value).href; } catch (_) { /* Search below. */ }
    }
    return 'https://www.google.com/search?q=' + encodeURIComponent(value);
  }
  function host(url) {
    try { return new URL(url).hostname.toLowerCase().replace(/^www\./, ''); } catch (_) { return ''; }
  }
  function validAccount(email, password) {
    return String(email).trim().toLowerCase() === ACCOUNT.email && password === ACCOUNT.password;
  }
  LAB.browserHelpers = { normalize, host, validAccount, account: { ...ACCOUNT }, school: SCHOOL };
  const event = (action, data = {}) => emit('lab', { action, ...data });
  const current = w => w.chrome.tabs[w.chrome.active];
  function label(url) {
    const h = host(url);
    return url === 'newtab' ? '새 탭' : h === 'accounts.google.com' ? '연습 계정' : h === 'school.example.invalid' ? '학교 도서관' : h || 'Google 검색';
  }
  LAB.navigate = function (w, input) {
    const tab = current(w), url = normalize(input);
    tab.history.splice(tab.index + 1);
    tab.history.push(url);
    tab.index = tab.history.length - 1;
    tab.url = url;
    LAB.state.browserUrl = url;
    if (host(url) === 'school.example.invalid') LAB.state.selectedOfficial = true;
    if (host(url) === 'google.com' && new URL(url).pathname === '/search') {
      LAB.state.searchText = new URL(url).searchParams.get('q') || '';
    }
    LAB.chromeRender(w);
    event('navigate', { url });
    if (host(url) === 'google.com' && new URL(url).pathname === '/search') event('search', { query: LAB.state.searchText });
    return w;
  };
  LAB.openChrome = function (url = 'newtab') { return openWin('chrome', { url }); };
  APP.chrome = {
    name: 'Google Chrome', icon: 'edge', geo: { w: .88, h: .88, x: .03, y: .02 },
    title: () => 'Google Chrome · 연습 브라우저',
    mount(w) {
      const url = normalize(w.url);
      w.chrome = { active: 0, tabs: [{ url: 'newtab', history: ['newtab'], index: 0 }] };
      if (url === 'newtab') LAB.chromeRender(w); else LAB.navigate(w, url);
    }
  };
  LAB.chromeRender = function (w) {
    const tab = current(w);
    LAB.state.browserUrl = tab.url;
    w.body.innerHTML = `<div class="lab-chrome">
      <div class="lab-tabs" role="tablist" aria-label="브라우저 탭">${w.chrome.tabs.map((t, i) => `<div class="lab-tab${i === w.chrome.active ? ' active' : ''}"><button role="tab" aria-selected="${i === w.chrome.active}" data-tab="${i}" tabindex="${i === w.chrome.active ? '0' : '-1'}">${esc(label(t.url))}</button><button data-close-tab="${i}" aria-label="${esc(label(t.url))} 탭 닫기">×</button></div>`).join('')}<button class="lab-new-tab" data-lab="tab-new" aria-label="새 탭 열기">＋</button></div>
      <form class="lab-address"><button type="button" data-lab="back" aria-label="뒤로" ${tab.index === 0 ? 'disabled' : ''}>←</button><button type="button" data-lab="reload" title="새로고침 (F5 또는 Ctrl+R)" aria-label="새로고침">↻</button><button type="button" data-lab="home" aria-label="새 탭 페이지">⌂</button><input data-lab="address" aria-label="주소 또는 검색어" autocomplete="off" spellcheck="false" value="${esc(tab.url === 'newtab' ? '' : tab.url)}" placeholder="주소 또는 검색어 입력"><button type="submit">이동</button><button type="button" data-lab="account-open" aria-expanded="false">계정</button></form>
      <div class="lab-profile" hidden><strong>${LAB.state.signedIn ? esc(LAB.state.email) : '로그인하지 않았어요'}</strong><button data-lab="account-page">${LAB.state.signedIn ? '계정 보기' : '연습 계정 로그인'}</button>${LAB.state.signedIn ? '<button data-lab="logout">로그아웃</button>' : ''}</div>
      <div class="lab-practice-label">연습용 Chrome · 실제 가입과 전송은 되지 않아요. 연습용 정보만 입력하세요.</div>
      <main class="lab-web" aria-label="웹 페이지"></main></div>`;
    const body = w.body, page = body.querySelector('.lab-web');
    body.querySelector('.lab-address').onsubmit = e => { e.preventDefault(); LAB.navigate(w, body.querySelector('[data-lab="address"]').value); };
    const address = body.querySelector('[data-lab="address"]');
    address.onfocus = () => address.select();
    body.querySelector('[data-lab="home"]').onclick = () => LAB.navigate(w, 'newtab');
    const profile = body.querySelector('.lab-profile'), accountButton = body.querySelector('[data-lab="account-open"]');
    accountButton.onclick = () => {
      profile.hidden = !profile.hidden;
      accountButton.setAttribute('aria-expanded', String(!profile.hidden));
      if (!profile.hidden) event('account-open');
    };
    body.querySelector('[data-lab="account-page"]').onclick = () => LAB.navigate(w, 'https://accounts.google.com');
    const logout = profile.querySelector('[data-lab="logout"]');
    if (logout) logout.onclick = () => { LAB.state.signedIn = false; LAB.chromeRender(w); event('logout'); };
    body.querySelector('[data-lab="back"]').onclick = () => {
      if (!tab.index) return;
      tab.url = tab.history[--tab.index];
      LAB.state.browserUrl = tab.url;
      LAB.chromeRender(w);
      event('back', { url: tab.url });
    };
    body.querySelector('[data-lab=reload]').onclick = () => {
      const notice=host(tab.url)==='class.example.invalid';
      if(notice) LAB.state.refreshed=true;
      LAB.chromeRender(w);
      if(notice) event('notice-refresh');
    };
    const addTab = () => {
      w.chrome.tabs.push({ url: 'newtab', history: ['newtab'], index: 0 });
      w.chrome.active = w.chrome.tabs.length - 1;
      LAB.chromeRender(w);
      event('tab-open', { count: w.chrome.tabs.length });
    };
    body.querySelector('[data-lab="tab-new"]').onclick = addTab;
    body.querySelectorAll('[data-tab]').forEach(button => {
      button.onclick = () => { w.chrome.active = Number(button.dataset.tab); LAB.chromeRender(w); };
      button.onkeydown = e => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
        e.preventDefault();
        const n = w.chrome.tabs.length;
        w.chrome.active = e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : (w.chrome.active + (e.key === 'ArrowRight' ? 1 : -1) + n) % n;
        LAB.chromeRender(w);
        body.querySelector('[aria-selected="true"]').focus();
      };
    });
    body.querySelectorAll('[data-close-tab]').forEach(button => { button.onclick = () => {
      const index = Number(button.dataset.closeTab);
      w.chrome.tabs.splice(index, 1);
      if (index < w.chrome.active) w.chrome.active--;
      w.chrome.active = Math.max(0, Math.min(w.chrome.active, w.chrome.tabs.length - 1));
      if (w.chrome.tabs.length) LAB.chromeRender(w);
      event('tab-close', { count: w.chrome.tabs.length });
      if (!w.chrome.tabs.length) closeWin(w);
    }; });
    page.addEventListener('click', e => {
      const link = e.target.closest('[data-url]');
      if (!link) return;
      e.preventDefault();
      const url = normalize(link.dataset.url);
      if (link.hasAttribute('data-result') && host(url) === 'school.example.invalid') LAB.state.selectedOfficial = true;
      LAB.navigate(w, url);
      if (link.hasAttribute('data-result')) event('open-result', { url });
    });
    const h = host(tab.url);
    const routeKey = h === 'google.com' && new URL(tab.url).pathname === '/search' ? 'google.com/search' : h;
    const route = LAB.routes[routeKey] || LAB.routes[h];
    if (route) { route(w, page); return; }
    if (tab.url === 'newtab') return newTab(w, page);
    if (h === 'accounts.google.com') return account(w, page);
    if (h === 'goedu.kr') return portal(w, page);
    if (h === 'google.com') return google(w, page, tab.url);
    if (h === 'school.example.invalid') return school(w, page);
    page.innerHTML = `<div class="lab-page"><h1>${esc(h || '페이지')}</h1><p>이 주소는 연습 사이트에 없어요. 주소창에 Google 검색어를 입력하거나 새 탭의 바로가기를 눌러 보세요.</p><button data-url="newtab">새 탭 페이지</button></div>`;
  };
  function links() {
    return `<nav class="lab-shortcuts" aria-label="사이트 바로가기"><a href="#" data-url="https://mail.google.com">Gmail</a><a href="#" data-url="https://drive.google.com">Drive</a><a href="#" data-url="https://classroom.google.com">Classroom</a><a href="#" data-url="https://goedu.kr">goedu.kr</a></nav>`;
  }
  function searchForm(value, id) {
    return `<form class="lab-search-form" role="search"><label for="${esc(id)}-search">Google 검색</label><div><input id="${esc(id)}-search" data-lab="search" placeholder="검색어를 직접 입력하세요" autocomplete="off" value="${esc(value)}"><button type="submit">검색</button></div></form>`;
  }
  function wireSearch(w, page) {
    page.querySelector('.lab-search-form').onsubmit = e => {
      e.preventDefault();
      const query = page.querySelector('[data-lab="search"]').value.trim();
      if (!query) { page.querySelector('[data-lab="search"]').focus(); return; }
      LAB.navigate(w, 'https://www.google.com/search?q=' + encodeURIComponent(query));
    };
  }
  function newTab(w, page) {
    page.innerHTML = `<div class="lab-page lab-newtab"><img src="assets/chrome.svg?v=color" alt="" width="48" height="48"><h1>새 탭</h1>${searchForm('', w.id)}${links()}<p>주소창에 사이트 주소를 입력해 이동할 수도 있어요.</p></div>`;
    wireSearch(w, page);
  }
  function google(w, page, url) {
    const params = new URL(url), searching = params.pathname === '/search', query = params.searchParams.get('q') || '';
    page.innerHTML = `<div class="lab-page"><div class="lab-site-heading"><h1>Google 검색</h1><a href="#" data-url="https://accounts.google.com">${LAB.state.signedIn ? '내 연습 계정' : '로그인'}</a></div>${searchForm(query, w.id)}${searching ? `<p class="lab-small">“${esc(query)}”의 가상 검색 결과 · 제목과 출처 주소를 함께 살펴보세요.</p><article class="lab-result lab-ad"><small>광고 · 가상 광고 사이트</small><a href="#" data-result data-url="https://ad.example.invalid/books">인기 도서 무료 쿠폰 받기</a><div>ad.example.invalid/books</div><p>앱 설치를 권하는 광고입니다. 학교의 공식 안내가 아닙니다.</p></article><article class="lab-result"><small>가상 학교 공식 안내</small><a href="#" data-result data-lab="official-result" data-url="${SCHOOL}">산현중학교 도서관 이용 안내</a><div>school.example.invalid/library</div><p>도서관 이용 시간, 책 대출 안내와 연습 과제 파일을 확인하세요.</p></article>` : links()}</div>`;
    wireSearch(w, page);
  }
  function school(w, page) {
    page.innerHTML = `<div class="lab-page"><p class="lab-small">가상 학교 공식 안내 · 실제 학교 웹사이트가 아닙니다.</p><h1>산현중학교 도서관</h1><p>평일 점심시간에 도서관에서 책을 빌릴 수 있어요. 대출할 책과 학생증을 준비해 주세요.</p><section class="lab-source"><strong>자료 출처</strong><p>${SCHOOL}</p><button data-lab="source-copy">출처 주소 복사</button><span role="status" class="lab-copy-status"></span></section><h2>연습 과제 자료</h2><p>파일을 내려받은 뒤 Windows의 다운로드 폴더에서 확인하세요.</p><button data-lab="download">산현중_연습과제.txt 다운로드</button><p class="lab-download-status" role="status"></p></div>`;
    page.querySelector('[data-lab="source-copy"]').onclick = async () => {
      // The source also lives in the simulation clipboard when browser clipboard access is unavailable.
      LAB.state.clipboardText = SCHOOL;
      LAB.state.sourceCopied = true;
      page.querySelector('.lab-copy-status').textContent = ' 연습 클립보드에 복사했어요.';
      event('copy-source', { url: SCHOOL });
      try { if (navigator.clipboard) await navigator.clipboard.writeText(SCHOOL); } catch (_) { /* The simulation clipboard remains available. */ }
    };
    page.querySelector('[data-lab="download"]').onclick = () => {
      LAB.download('산현중_연습과제.txt', '연습 과제\n산현중학교 도서관 이용 안내를 읽고 메모를 작성하세요.\n출처: ' + SCHOOL);
      page.querySelector('.lab-download-status').textContent = '다운로드 폴더에 저장했어요.';
    };
  }
  function account(w, page, message = '') {
    if (LAB.state.signedIn) {
      page.innerHTML = `<div class="lab-page lab-account"><h1>연습 계정</h1><p>${esc(LAB.state.email)}</p><p>연습용 Google 계정에 로그인했어요.</p>${links()}<button data-lab="logout">로그아웃</button></div>`;
      page.querySelector('[data-lab="logout"]').onclick = () => { LAB.state.signedIn = false; LAB.chromeRender(w); event('logout'); };
      return;
    }
    page.innerHTML = `<div class="lab-page lab-account"><h1>Google 로그인 연습</h1><div class="lab-login-layout"><div class="lab-account-guide"><strong>화면에 있는 가짜 계정만 사용하세요.</strong><p>연습 ID: <b>${ACCOUNT.email}</b><br>연습 비밀번호: <b>${ACCOUNT.password}</b></p><p>실제 비밀번호는 입력하지 마세요. 입력 내용은 전송하거나 저장하지 않아요.</p></div><form class="lab-login"><label>연습 이메일<input data-lab="login-email" type="email" required autocomplete="off" spellcheck="false" placeholder="practice@example.invalid"></label><label>연습 비밀번호<input data-lab="login-password" type="password" required autocomplete="off" placeholder="Hello123!"></label><p role="status" class="lab-form-message">${esc(message)}</p><button data-lab="login-submit" type="submit">로그인</button></form></div></div>`;
    page.querySelector('.lab-login').onsubmit = e => {
      e.preventDefault();
      const email = page.querySelector('[data-lab="login-email"]').value;
      const passwordField = page.querySelector('[data-lab="login-password"]');
      const valid = validAccount(email, passwordField.value);
      passwordField.value = '';
      if (!valid) { page.querySelector('.lab-form-message').textContent = '화면의 연습 ID와 비밀번호를 정확하게 입력해 주세요. 비밀번호의 대소문자도 확인하세요.'; passwordField.focus(); return; }
      LAB.state.signedIn = true;
      LAB.state.email = ACCOUNT.email;
      LAB.chromeRender(w);
      event('login', { email: ACCOUNT.email });
    };
  }
  function portal(w, page) {
    const joined = LAB.state.portalJoined;
    const joining = !joined && new URL(current(w).url).pathname === '/join';
    const join = 'data-url="https://goedu.kr/join"';
    page.innerHTML = `<section class="edu-portal">
      <aside class="edu-side">
        <button class="edu-logo" data-url="https://goedu.kr">
          <svg viewBox="0 0 60 55" aria-hidden="true"><circle cx="32" cy="8" r="6" fill="#099678" stroke="white" stroke-width="2"/><path fill="#ed3038" stroke="white" d="M2 18 Q60 5 9 52 Q35 20 2 18"/><path fill="#114887" stroke="white" d="M14 50 Q38 17 58 8 Q35 29 50 41 Q34 36 38 25Z"/></svg>
          <span>경기도교육청<strong>교육용 클라우드 지원시스템</strong></span>
        </button>
        <div class="edu-access"><b>LOGIN</b><p>교직원 또는 학생 계정으로<br>로그인해 주세요.</p>
          <button data-url="https://accounts.google.com"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="3"/><path fill="currentColor" fill-rule="evenodd" d="M4 9h16v13H4z M11 13h2v5h-2z"/></svg> 로그인</button>
        </div>
        <button data-info="실제 학교 계정 가입 일정은 선생님께 확인하세요.">소식/정보</button>
        <button data-info="처음이라면 회원가입을, 가입한 뒤에는 로그인을 눌러요. 여기서는 가상 계정만 사용해요.">이용안내</button>
        <button data-lab="join-menu" ${join}>회원가입</button>
        <div class="edu-foot">☁<span>클라우드 서비스</span></div>
      </aside>
      <div class="edu-content">
        ${joining ? `<form class="lab-join">
          <h2>학생 회원가입 <small>연습용</small></h2>
          <label>연습용 닉네임<input data-lab="join-name" required placeholder="예) 산현냥이" maxlength="20" autocomplete="off"></label>
          <p>연습용 ID <b>${ACCOUNT.email}</b></p>
          <label class="lab-check"><input type="checkbox" required data-lab="join-agree"> 실제 계정이 만들어지지 않음을 확인했어요.</label>
          <button type="submit" data-lab="join-submit">Google Workspace 연습 가입</button>
        </form>` : `<div class="edu-banner">
          <div class="edu-dots" aria-hidden="true">● <i></i> Ⅱ</div>
          ${joined ? `<h1 role="status">연습 계정 가입 완료</h1><p>왼쪽 <b>로그인</b>을 눌러 연습 계정으로 들어가세요.</p>` :
          `<h1>교육용 클라우드 지원시스템의 하나의 계정으로<strong>Google Workspace, Microsoft 365, Hancom Docs를</strong><b>이용할 수 있습니다.</b></h1>
          <button data-lab="join-open" ${join}>회원가입</button>`}
          <div class="edu-services"><b>교육용 클라우드 서비스</b><div><span>Google<br>Workspace</span><span>Microsoft</span><span>Docs</span></div></div>
        </div>`}
        <p class="edu-info" role="status"></p>
      </div>
    </section>`;
    page.querySelectorAll('[data-info]').forEach(button => {
      button.onclick = () => { page.querySelector('.edu-info').textContent = button.dataset.info; };
    });
    const form = page.querySelector('.lab-join');
    if (form) form.onsubmit = e => {
      e.preventDefault();
      const nickname = page.querySelector('[data-lab="join-name"]');
      if (!nickname.value.trim()) { nickname.setCustomValidity('연습용 닉네임을 입력하세요.'); nickname.reportValidity(); nickname.oninput = () => nickname.setCustomValidity(''); return; }
      if (!page.querySelector('[data-lab="join-agree"]').checked) return;
      LAB.state.portalJoined = true;
      LAB.navigate(w, 'https://goedu.kr');
      event('portal-join');
    };
  }
})();
