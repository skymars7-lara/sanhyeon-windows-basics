/* Virtual Google services: all files and messages stay in this training desktop. */
(() => {
  const teacher = 'teacher@example.invalid';
  const notice = '교육용 가상 서비스 · 실제 메일 전송이나 외부 공유는 이루어지지 않습니다.';
  const blankDraft = () => ({ recipient: '', subject: '', body: '', attachments: [] });
  const fire = (action, data = {}) => emit('lab', { action, ...data });
  const rerender = w => LAB.chromeRender(w);
  const $ = (container, selector) => container.querySelector(selector);
  const on = (container, selector, event, handler) => $(container, selector)?.addEventListener(event, handler);
  const message = (container, text) => {
    const target = $(container, '[data-service-message]');
    if (target) target.textContent = text;
  };
  const frame = (title, body) => `<section class="lab-service"><header class="lab-service-head"><strong>${title}</strong><span>${esc(LAB.state.email || 'practice@example.invalid')}</span></header><p class="lab-service-disclaimer">${notice}</p>${body}</section>`;
  const feedback = () => '<p class="lab-service-feedback" data-service-message role="status" aria-live="polite"></p>';
  function login(container, title, w) {
    if (LAB.state.signedIn) return false;
    container.innerHTML = frame(title, '<div class="lab-service-empty"><h2>가상 계정으로 로그인하세요</h2><p>실제 비밀번호는 입력하지 않습니다.</p><button type="button" class="lab-primary" data-action="login">로그인</button></div>');
    on(container, '[data-action="login"]', 'click', () => LAB.navigate(w, 'https://accounts.google.com'));
    return true;
  }
  function mailError(draft) {
    if (draft.recipient.trim().toLowerCase() !== teacher) return `연습 받는 사람은 ${teacher}만 사용할 수 있어요.`;
    if (!draft.subject.trim()) return '제목을 입력하세요.';
    if (!draft.body.trim()) return '메일 내용을 입력하세요.';
    return '';
  }
  function shareError(share) {
    if (share.email.trim().toLowerCase() !== teacher) return `연습 공유 대상은 ${teacher}만 사용할 수 있어요.`;
    if (!['viewer', 'editor'].includes(share.role)) return '보기 또는 편집 권한을 선택하세요.';
    if (!['specific', 'anyone'].includes(share.audience)) return '일반 액세스 범위를 선택하세요.';
    return '';
  }
  // Small pure checks are also used by the no-browser regression tests.
  LAB.serviceValidation = { mailError, shareError };

  const icon = path => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="${path}"/></svg>`;
  LAB.routes['mail.google.com'] = function mail(w, container) {
    if (login(container, 'Gmail', w)) return;
    const state = LAB.state;
    state.mailDraft ||= blankDraft();
    state.sent ||= [];
    state.mailBox ||= 'inbox';
    const draft = state.mailDraft;
    const attachments = items => items.map((file, index) => `<span class="lab-attachment">📎 ${esc(file.name)} <button type="button" data-remove-attachment="${index}" aria-label="${esc(file.name)} 첨부 삭제">×</button></span>`).join('');
    const compose = state.mailComposing ? `<form class="lab-mail-compose" data-mail-form aria-label="새 메일" autocomplete="off">
      <header><strong>새 메일</strong><button type="button" data-action="mail-close-draft" aria-label="작성 창 닫기">×</button></header>
      <label>받는 사람<input data-mail-recipient data-field="recipient" type="email" value="${esc(draft.recipient)}" placeholder="${teacher}" autocomplete="off" required></label>
      <input aria-label="제목" data-mail-subject data-field="subject" placeholder="제목" value="${esc(draft.subject)}" required>
      <textarea aria-label="메일 본문" data-mail-body data-field="body" required>${esc(draft.body)}</textarea>
      <div class="lab-attachments">${attachments(draft.attachments)}</div>${feedback()}
      <div class="lab-service-actions">
        <button type="submit" class="lab-primary" data-mail-send data-action="mail-send">보내기 <span aria-hidden="true">▾</span></button>
        <button type="button" data-mail-attach data-action="mail-attach" title="파일 첨부">${icon('M16 6v11a4 4 0 1 1-8 0V5a3 3 0 0 1 6 0v11a2 2 0 0 1-4 0V6')}파일 첨부</button>
      </div>
    </form>` : '';
    let body;
    if (state.mailMessageOpened === 'inbox') {
      body = `<article class="lab-mail-message"><button type="button" data-action="mail-back">← 목록</button><h2>윈도우 수업 준비 안내</h2><p class="lab-service-muted">선생님 &lt;${teacher}&gt; → 나</p><p>안녕하세요! 가상 윈도우에서 파일과 이메일을 연습해 봅시다.</p><p>첨부한 안내 파일을 내려받고, 준비가 끝나면 답장을 보내 주세요.</p><button type="button" data-action="mail-download">📎 수업안내.txt · 다운로드</button>${feedback()}<div class="lab-service-actions"><button type="button" data-mail-reply data-action="mail-reply">답장</button></div></article>`;
    } else if (state.mailBox === 'sent' && state.mailMessageOpened) {
      const sent = state.sent.find(item => item.id === state.mailMessageOpened);
      body = sent ? `<article class="lab-mail-message"><button type="button" data-action="mail-back">← 목록</button><h2>${esc(sent.subject)}</h2><p class="lab-service-muted">받는 사람: ${esc(sent.recipient)}</p><p class="lab-preserve">${esc(sent.body)}</p><div class="lab-attachments">${sent.attachments.map(file => `<span class="lab-attachment">📎 ${esc(file.name)}</span>`).join('')}</div><p class="lab-service-success">가상 메일 전송 완료</p></article>` : '<p>보낸 메일을 선택하세요.</p>';
    } else {
      body = `<h2>${state.mailBox === 'sent' ? '보낸편지함' : '기본'}</h2>${state.mailNotice ? `<p class="lab-service-success" role="status">${esc(state.mailNotice)}</p>` : ''}<div class="lab-mail-list">${state.mailBox === 'sent' ? (state.sent.length ? state.sent.map((item, index) => `<button type="button" class="lab-mail-row" data-open-sent="${index}"><span>${esc(item.recipient)}</span><strong>${esc(item.subject)}</strong><span>전송 완료</span></button>`).join('') : '<p class="lab-service-muted">보낸 메일이 없습니다.</p>') : `<button type="button" class="lab-mail-row ${state.mailRead?'':'unread'}" data-action="mail-open-message"><span>선생님</span><strong>윈도우 수업 준비 안내</strong><span>📎 오늘</span></button>`}</div>`;
    }
    const count = state.mailBox === 'sent' ? state.sent.length : 1;
    container.innerHTML = `<section class="lab-service gmail">
      <header class="gmail-top">
        <button data-mail-menu aria-label="기본 메뉴" aria-expanded="true">${icon('M3 6h18M3 12h18M3 18h18')}</button>
        <div class="gmail-logo"><svg aria-hidden="true" viewBox="0 0 32 24"><path fill="#4285f4" d="M0 4v18q0 2 2 2h5V9Z"/><path fill="#34a853" d="M32 4v18q0 2-2 2h-5V9Z"/><path fill="#ea4335" d="M7 2l9 7 9-7v9l-9 7-9-7Z"/><path fill="#c5221f" d="M0 6V4Q0-2 5 .5L7 2v9Z"/><path fill="#fbbc04" d="M32 6V4q0-6-5-3.5L25 2v9Z"/></svg>Gmail</div>
        <label>${icon('M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0')}<input data-mail-search type="search" placeholder="메일 검색" aria-label="메일 검색"></label>
        <button class="gmail-avatar" data-mail-profile aria-label="연습 계정 보기" title="${esc(state.email || 'practice@example.invalid')}">연</button>
      </header>
      <div class="lab-service-layout">
        <nav class="lab-service-nav" aria-label="메일함">
          <button class="lab-compose-button" data-action="mail-compose">${icon('M3 21l5-1L21 7l-4-4L4 16zM14 6l4 4')}<span>편지쓰기</span></button>
          <button data-mail-inbox data-action="mail-inbox" aria-current="${state.mailBox==='inbox'?'page':'false'}">${icon('M5 4h14l3 10v6H2v-6zM2 14h6l2 3h4l2-3h6')}<span>받은편지함</span><small>${state.mailRead?'':1}</small></button>
          <button data-mail-sent data-action="mail-sent" aria-current="${state.mailBox==='sent'?'page':'false'}">${icon('M3 3l19 9-19 9 3-9zM6 12h16')}<span>보낸편지함</span></button>
          ${!state.mailComposing && (draft.recipient||draft.subject||draft.body||draft.attachments.length) ? '<button data-mail-resume>임시보관함 <small>1</small></button>' : ''}
        </nav>
        <main class="lab-service-main">
          ${state.mailMessageOpened?'':`<div class="gmail-tools"><button data-mail-refresh aria-label="새로고침">${icon('M19 9a8 8 0 1 0 .5 6M19 4v5h-5')}</button><small>${count?'1–'+count+' / '+count:'0 / 0'}</small></div>`}
          ${body}
        </main>
      </div>
      ${compose}
    </section>`;
    on(container,'[data-mail-menu]','click',e=>{
      const collapsed=container.firstElementChild.classList.toggle('collapsed');
      e.currentTarget.setAttribute('aria-expanded',String(!collapsed));
    });
    on(container,'[data-mail-profile]','click',()=>w.body.querySelector('[data-lab=account-open]').click());
    on(container,'[data-mail-refresh]','click',()=>rerender(w));
    on(container,'[data-mail-search]','input',e=>{
      const query=e.target.value.trim().toLowerCase();
      for(const row of container.querySelectorAll('.lab-mail-row')) row.hidden=!row.textContent.toLowerCase().includes(query);
    });
    const openDraft = () => {
      state.mailComposing = true; state.mailMessageOpened = null; state.mailNotice = ''; rerender(w); fire('mail-compose');
    };
    on(container, '[data-action="mail-compose"]', 'click', openDraft);
    on(container, '[data-mail-resume]', 'click', openDraft);
    for (const box of ['inbox', 'sent']) on(container, `[data-action="mail-${box}"]`, 'click', () => {
      state.mailBox = box; state.mailComposing = false; state.mailMessageOpened = null; state.mailNotice = ''; rerender(w); fire(`mail-open-${box}`);
    });
    on(container, '[data-action="mail-close-draft"]', 'click', () => { state.mailComposing = false; rerender(w); });
    on(container, '[data-action="mail-back"]', 'click', () => { state.mailMessageOpened = null; rerender(w); });
    on(container, '[data-action="mail-open-message"]', 'click', () => { state.mailComposing = false; state.mailRead = true; state.mailMessageOpened = 'inbox'; rerender(w); fire('mail-open-message', { id: 'teacher-message' }); });
    container.querySelectorAll('[data-open-sent]').forEach(button => button.addEventListener('click', () => {
      const sent = state.sent[Number(button.dataset.openSent)];
      state.mailComposing = false; state.mailMessageOpened = sent.id; rerender(w); fire('mail-open-message', { id: sent.id, box: 'sent' });
    }));
    on(container, '[data-action="mail-reply"]', 'click', () => {
      state.mailDraft = { ...blankDraft(), recipient: teacher, subject: 'Re: 윈도우 수업 준비 안내' };
      state.mailComposing = true; state.mailMessageOpened = null; rerender(w); fire('mail-reply');
    });
    on(container, '[data-action="mail-download"]', 'click', () => {
      const file = LAB.download('수업안내.txt', '윈도우 수업 준비 안내\n파일을 저장하고 선생님께 연습 메일을 보내 보세요.');
      message(container, `${file.name} 파일을 가상 다운로드 폴더에 저장했어요.`); fire('mail-download', { id: file.id, name: file.name });
    });
    container.querySelectorAll('[data-field]').forEach(input => input.addEventListener('input', () => {
      draft[input.dataset.field] = input.value; fire('mail-edit', { field: input.dataset.field });
    }));
    on(container, '[data-action="mail-attach"]', 'click', async () => {
      const file = await LAB.pickFile({ title: '메일에 첨부할 파일', folder: 'docs' });
      if (!file || LAB.state !== state) return;
      if (!draft.attachments.some(item => item.id === file.id)) draft.attachments.push({ id: file.id, name: file.name });
      rerender(w); fire('mail-attach', { id: file.id, name: file.name });
    });
    container.querySelectorAll('[data-remove-attachment]').forEach(button => button.addEventListener('click', () => {
      const [file] = draft.attachments.splice(Number(button.dataset.removeAttachment), 1);
      rerender(w); fire('mail-remove-attachment', { id: file.id });
    }));
    on(container, '[data-mail-form]', 'submit', event => {
      event.preventDefault();
      const error = mailError(draft);
      if (error) { message(container, error); return; }
      const sent = { id: `mail-${state.sent.length + 1}`, recipient: teacher, subject: draft.subject.trim(), body: draft.body, attachments: draft.attachments.map(file => ({ ...file })) };
      state.lastSent = { ...sent, attachments: sent.attachments.map(file => ({ ...file })) };
      state.sent.push(sent); state.mailDraft = blankDraft(); state.mailComposing = false; state.mailMessageOpened = null;
      state.mailNotice = '가상 메일을 보냈어요. 보낸편지함에서 확인할 수 있어요.';
      rerender(w); fire('mail-send', { mail: state.lastSent });
    });
  };

  LAB.routes['drive.google.com'] = function drive(w, container) {
    if (login(container, 'Google Drive', w)) return;
    const state = LAB.state;
    state.driveFiles ||= [];
    const file = state.driveFiles.find(item => item.id === state.drivePreview);
    const share = state.driveShare;
    container.innerHTML = frame('Google Drive', `<div class="lab-service-layout"><nav class="lab-service-nav" aria-label="드라이브"><button type="button" class="lab-compose-button" data-drive-upload data-action="drive-upload">＋ 파일 업로드</button><button type="button" aria-current="page" data-action="drive-home">내 드라이브</button></nav><main class="lab-service-main"><h2>내 드라이브</h2><p class="lab-service-muted">가상 윈도우의 파일을 업로드하고 공유해 보세요.</p>${state.driveNotice ? `<p class="lab-service-success" role="status">${esc(state.driveNotice)}</p>` : ''}<div class="lab-drive-files">${state.driveFiles.length ? state.driveFiles.map((item, index) => `<div class="lab-drive-row"><button type="button" class="lab-file-name" data-drive-file="${index}">📄 ${esc(item.name)}</button><button type="button" data-drive-share="${index}">공유</button></div>`).join('') : '<p class="lab-service-empty">아직 파일이 없어요. 파일 업로드를 눌러 보세요.</p>'}</div>${file ? `<section class="lab-preview"><div class="lab-service-actions"><strong>${esc(file.name)}</strong><button type="button" data-action="drive-close-preview">닫기</button></div><pre>${esc(N(file.id)?.content || '이 파일에는 미리 볼 텍스트가 없습니다.')}</pre></section>` : ''}${feedback()}</main></div>${share ? `<div class="lab-service-overlay"><section class="lab-share-dialog" role="dialog" aria-modal="true" aria-labelledby="lab-share-title"><h2 id="lab-share-title">‘${esc(state.driveFiles.find(item => item.id === share.fileId)?.name || '')}’ 공유</h2><form data-share-form><label>사용자 추가<input type="email" data-share-email value="${esc(share.email)}" placeholder="${teacher}" autocomplete="off" required></label><label>사용자 권한<select data-share-role><option value="viewer" ${share.role === 'viewer' ? 'selected' : ''}>뷰어 · 보기만 가능</option><option value="editor" ${share.role === 'editor' ? 'selected' : ''}>편집자 · 수정 가능</option></select></label><label>일반 액세스<select data-share-audience><option value="specific" ${share.audience === 'specific' ? 'selected' : ''}>제한됨 · 추가한 사용자만</option><option value="anyone" ${share.audience === 'anyone' ? 'selected' : ''}>링크가 있는 모든 사용자</option></select></label><p class="lab-service-muted">실제 사용 시에는 필요한 사람에게 필요한 권한만 주세요.</p><p data-share-message role="status" aria-live="polite"></p><div class="lab-service-actions"><button type="button" data-action="share-cancel">취소</button><button type="submit" class="lab-primary" data-action="share-save">저장</button></div></form></section></div>` : ''}`);
    on(container, '[data-action="drive-upload"]', 'click', async () => {
      const file = await LAB.pickFile({ title: '드라이브에 업로드할 파일', folder: 'docs' });
      if (!file || LAB.state !== state) return;
      if (!state.driveFiles.some(item => item.id === file.id)) state.driveFiles.push({ id: file.id, name: file.name });
      state.driveNotice = `${file.name} 업로드 완료`; rerender(w); fire('drive-upload', { id: file.id, name: file.name });
    });
    on(container, '[data-action="drive-home"]', 'click', () => { state.drivePreview = null; rerender(w); });
    on(container, '[data-action="drive-close-preview"]', 'click', () => { state.drivePreview = null; rerender(w); });
    container.querySelectorAll('[data-drive-file]').forEach(button => button.addEventListener('click', () => {
      const file = state.driveFiles[Number(button.dataset.driveFile)]; state.drivePreview = file.id; rerender(w); fire('drive-open-file', { id: file.id });
    }));
    container.querySelectorAll('[data-drive-share]').forEach(button => button.addEventListener('click', () => {
      const file = state.driveFiles[Number(button.dataset.driveShare)];
      state.driveShare = { fileId: file.id, email: '', role: 'viewer', audience: 'specific' }; rerender(w); fire('drive-share-open', { id: file.id });
    }));
    if (share) {
      for (const field of ['email', 'role', 'audience']) on(container, `[data-share-${field}]`, field === 'email' ? 'input' : 'change', event => { share[field] = event.target.value; });
      on(container, '[data-action="share-cancel"]', 'click', () => { state.driveShare = null; rerender(w); });
      on(container, '[data-share-form]', 'keydown', event => {
        if (event.key === 'Escape') { event.preventDefault(); state.driveShare = null; rerender(w); }
        if (event.key === 'Tab') {
          const first = $(container, '[data-share-email]');
          const last = $(container, '[data-action="share-save"]');
          if (event.shiftKey && event.target === first) { event.preventDefault(); last.focus(); }
          if (!event.shiftKey && event.target === last) { event.preventDefault(); first.focus(); }
        }
      });
      on(container, '[data-share-form]', 'submit', event => {
        event.preventDefault();
        const error = shareError(share);
        if (error) { $(container, '[data-share-message]').textContent = error; return; }
        state.lastShare = { ...share, email: teacher };
        state.driveNotice = `공유 설정 저장: ${teacher} · ${share.role === 'viewer' ? '뷰어' : '편집자'} · ${share.audience === 'specific' ? '제한됨' : '링크가 있는 모든 사용자'}`;
        state.driveShare = null; rerender(w); fire('share', { ...state.lastShare });
      });
      $(container, '[data-share-email]')?.focus();
    }
  };

  LAB.routes['classroom.google.com'] = function classroom(w, container) {
    if (login(container, 'Google Classroom', w)) return;
    const state = LAB.state;
    state.assignmentSubmitted ??= false;
    state.assignmentUploaded ??= false;
    const file = state.assignmentFile;
    container.innerHTML = frame('Google Classroom', `<main class="lab-classroom"><div class="lab-class-banner"><strong>1학년 윈도우 연습 교실</strong><span>선생님 · 가상 수업</span></div>${state.assignmentOpened ? `<div class="lab-assignment-grid"><article><button type="button" data-action="assignment-back">← 수업 과제</button><h2>나의 학교생활 계획</h2><p class="lab-service-muted">과제 · 마감일 없음</p><p>문서에 이름과 이번 학기 목표를 적어 제출하세요.</p><p>파일 형식: TXT, PDF, DOCX 또는 HWP<br>① 파일 추가 → ② 업로드 → ③ 제출</p><button type="button" data-action="assignment-sample">📄 과제양식.txt 다운로드</button></article><section class="lab-assignment-work"><div class="lab-service-actions"><h3>내 과제</h3><strong class="${state.assignmentSubmitted ? 'lab-service-success' : 'lab-service-muted'}" data-assignment-status>${state.assignmentSubmitted ? '제출 완료' : state.assignmentUploaded ? '업로드 완료 · 미제출' : '미제출'}</strong></div>${file ? `<div class="lab-assignment-file">📎 ${esc(file.name)}<span>${state.assignmentUploaded ? '업로드됨' : '업로드 대기'}</span>${state.assignmentSubmitted ? '' : '<button type="button" data-action="assignment-remove" aria-label="첨부 파일 삭제">×</button>'}</div>` : '<p class="lab-service-muted">제출할 파일을 추가하세요.</p>'}${state.assignmentSubmitted ? '<p>선생님께 가상 과제를 제출했어요.</p><button type="button" data-action="assignment-unsubmit">제출 취소</button>' : `<div class="lab-assignment-controls"><button type="button" data-assignment-attach data-action="assignment-attach">＋ ${file ? '파일 바꾸기' : '파일 추가'}</button><button type="button" data-assignment-upload data-action="assignment-upload" ${!file || state.assignmentUploaded ? 'disabled' : ''}>업로드</button><button type="button" class="lab-primary" data-assignment-submit data-action="assignment-submit" ${!file || !state.assignmentUploaded ? 'disabled' : ''}>제출</button></div>`}${feedback()}</section></div>` : '<h2>수업 과제</h2><button type="button" class="lab-class-assignment" data-action="assignment-open"><span>📋 과제</span><strong>나의 학교생활 계획</strong><span>열기 →</span></button>'}</main>`);
    on(container, '[data-action="assignment-open"]', 'click', () => { state.assignmentOpened = true; rerender(w); fire('assignment-open'); });
    on(container, '[data-action="assignment-back"]', 'click', () => { state.assignmentOpened = false; rerender(w); });
    on(container, '[data-action="assignment-sample"]', 'click', () => {
      const sample = LAB.download('과제양식.txt', '이름: \n이번 학기 목표: \n목표를 이루기 위한 실천: ');
      message(container, `${sample.name} 파일을 가상 다운로드 폴더에 저장했어요.`); fire('assignment-download', { id: sample.id, name: sample.name });
    });
    on(container, '[data-action="assignment-attach"]', 'click', async () => {
      const file = await LAB.pickFile({ title: '과제로 제출할 파일', folder: 'docs' });
      if (!file || LAB.state !== state || state.assignmentSubmitted) return;
      if (!/\.(txt|pdf|docx|hwp)$/i.test(file.name)) { message(container, 'TXT, PDF, DOCX 또는 HWP 파일을 선택하세요.'); return; }
      state.assignmentFile = { id: file.id, name: file.name }; state.assignmentUploaded = false;
      rerender(w); fire('assignment-attach', { id: file.id, name: file.name });
    });
    on(container, '[data-action="assignment-remove"]', 'click', () => {
      if (state.assignmentSubmitted) return;
      const id = state.assignmentFile?.id; state.assignmentFile = null; state.assignmentUploaded = false; rerender(w); fire('assignment-remove', { id });
    });
    on(container, '[data-action="assignment-upload"]', 'click', () => {
      if (!state.assignmentFile || state.assignmentSubmitted) return;
      state.assignmentUploaded = true; rerender(w); fire('assignment-upload', { ...state.assignmentFile });
    });
    on(container, '[data-action="assignment-submit"]', 'click', () => {
      if (!state.assignmentFile || !state.assignmentUploaded || state.assignmentSubmitted) return;
      state.assignmentSubmitted = true; rerender(w); fire('assignment-submit', { ...state.assignmentFile });
    });
    on(container, '[data-action="assignment-unsubmit"]', 'click', () => {
      state.assignmentSubmitted = false; rerender(w); fire('assignment-unsubmit');
    });
  };
})();
