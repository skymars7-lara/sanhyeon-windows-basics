import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const source = readFileSync(new URL('../public/lab-services.js', import.meta.url), 'utf8');
const decode = text => text.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const plain = value => JSON.parse(JSON.stringify(value));

// The services only need scoped selectors, values, and event handlers from the DOM.
class Container {
  set innerHTML(html) {
    this.html = html;
    this.elements = [...html.matchAll(/<(button|input|textarea|select|form|p)\b([^>]*)>/g)].map(match => {
      const attrs = Object.fromEntries([...match[2].matchAll(/([\w-]+)(?:="([^"]*)")?/g)].map(attr => [attr[1], decode(attr[2] || '')]));
      const events = {};
      const element = {
        attrs, events, value: attrs.value || '', textContent: '',
        dataset: Object.fromEntries(Object.entries(attrs).filter(([name]) => name.startsWith('data-')).map(([name, value]) => [name.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase()), value])),
        addEventListener(event, callback) { events[event] = callback; },
        focus() {},
      };
      if (match[1] === 'textarea') element.value = decode(html.slice(match.index + match[0].length).split('</textarea>')[0]);
      if (match[1] === 'select') {
        const options = html.slice(match.index + match[0].length).split('</select>')[0];
        element.value = options.match(/<option value="([^"]*)" selected/)?.[1] || options.match(/<option value="([^"]*)"/)?.[1];
      }
      return element;
    });
  }
  querySelectorAll(selector) {
    const [, name, value] = selector.match(/^\[([^=\]]+)(?:="([^"]*)")?\]$/);
    return this.elements.filter(element => name in element.attrs && (value === undefined || element.attrs[name] === value));
  }
  querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
  async trigger(selector, event = 'click', value) {
    const element = this.querySelector(selector);
    assert.ok(element, `Missing element ${selector}`);
    if (value !== undefined) element.value = value;
    assert.ok(element.events[event], `Missing ${event} handler on ${selector}`);
    await element.events[event]({ target: element, preventDefault() {} });
  }
}

function setup(host, signedIn = true) {
  const container = new Container();
  const events = [];
  const files = { report: { id: 'report', name: '나의계획.txt', content: '학교생활 목표', type: 'file' } };
  let picked = files.report;
  const downloads = [];
  const LAB = {
    state: { signedIn, email: 'practice@example.invalid' }, routes: {},
    pickFile: async () => picked,
    download(name, content) { const file = { id: `download-${downloads.length}`, name, content }; downloads.push(file); return file; },
    navigate(w, url) { LAB.navigation = url; },
    chromeRender() { LAB.routes[host]({}, container); },
  };
  vm.runInNewContext(source, { LAB, N: id => files[id], esc: text => String(text).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]), emit(type, data) { events.push({ type, ...plain(data) }); } });
  LAB.chromeRender();
  return { LAB, container, events, downloads, files, pick: file => { picked = file; } };
}

test('all services offer virtual login without asking for a password', async () => {
  for (const host of ['mail.google.com', 'drive.google.com', 'classroom.google.com']) {
    const { LAB, container } = setup(host, false);
    assert.doesNotMatch(container.html, /type="password"/);
    await container.trigger('[data-action="login"]');
    assert.equal(LAB.navigation, 'https://accounts.google.com');
  }
});

test('mail validates safe recipient, preserves fields through attachment, and sends a snapshot', async () => {
  const { LAB, container, events } = setup('mail.google.com');
  await container.trigger('[data-action="mail-compose"]');
  await container.trigger('[data-mail-recipient]', 'input', 'someone@real.example');
  await container.trigger('[data-mail-subject]', 'input', '계획 <확인>');
  await container.trigger('[data-mail-body]', 'input', '선생님, 준비했습니다.');
  await container.trigger('[data-mail-form]', 'submit');
  assert.equal(LAB.state.sent.length, 0);
  assert.match(container.querySelector('[data-service-message]').textContent, /teacher@example.invalid/);
  await container.trigger('[data-mail-recipient]', 'input', 'teacher@example.invalid');
  await container.trigger('[data-mail-attach]');
  assert.equal(container.querySelector('[data-mail-subject]').value, '계획 <확인>');
  assert.equal(container.querySelector('[data-mail-body]').value, '선생님, 준비했습니다.');
  await container.trigger('[data-mail-form]', 'submit');
  assert.equal(LAB.state.sent.length, 1);
  assert.equal(LAB.state.lastSent.attachments[0].id, 'report');
  assert.equal(LAB.state.mailDraft.subject, '');
  LAB.state.sent[0].attachments[0].name = 'changed';
  assert.equal(LAB.state.lastSent.attachments[0].name, '나의계획.txt');
  assert.equal(events.filter(event => event.action === 'mail-send').length, 1);
  await container.trigger('[data-mail-sent]');
  await container.trigger('[data-open-sent="0"]');
  assert.equal(LAB.state.mailMessageOpened, 'mail-1');
  assert.match(container.html, /계획 &lt;확인&gt;/);
});

test('a draft stays in the simulated inbox and can be reopened without sending', async () => {
  const { LAB, container } = setup('mail.google.com');
  await container.trigger('[data-action="mail-compose"]');
  assert.ok(container.querySelector('[data-action="mail-open-message"]'));
  await container.trigger('[data-mail-subject]', 'input', '컴퓨터 수업 연습');
  await container.trigger('[data-action="mail-close-draft"]');
  assert.ok(container.querySelector('[data-mail-resume]'));
  assert.equal(container.querySelector('[data-mail-form]'), null);
  await container.trigger('[data-mail-resume]');
  assert.equal(container.querySelector('[data-mail-subject]').value, '컴퓨터 수업 연습');
  assert.equal(LAB.state.sent.length, 0);
});

test('mail opens teacher message, downloads, replies and removes attachment', async () => {
  const { LAB, container, downloads, events, pick } = setup('mail.google.com');
  await container.trigger('[data-action="mail-open-message"]');
  await container.trigger('[data-action="mail-download"]');
  assert.equal(downloads[0].name, '수업안내.txt');
  await container.trigger('[data-mail-reply]');
  assert.equal(LAB.state.mailDraft.recipient, 'teacher@example.invalid');
  assert.match(LAB.state.mailDraft.subject, /^Re:/);
  await container.trigger('[data-mail-attach]');
  await container.trigger('[data-remove-attachment="0"]');
  assert.equal(LAB.state.mailDraft.attachments.length, 0);
  assert.equal(events.at(-1).action, 'mail-remove-attachment');
  pick(null);
  await container.trigger('[data-mail-attach]');
  assert.equal(LAB.state.mailDraft.attachments.length, 0);
});

test('Drive uploads virtual file, previews escaped content and saves explicit safe sharing', async () => {
  const { LAB, container, events, files } = setup('drive.google.com');
  files.report.content = '<script>unsafe</script>';
  await container.trigger('[data-drive-upload]');
  await container.trigger('[data-drive-upload]');
  assert.equal(LAB.state.driveFiles.length, 1);
  await container.trigger('[data-drive-file="0"]');
  assert.match(container.html, /&lt;script&gt;unsafe&lt;\/script&gt;/);
  await container.trigger('[data-drive-share="0"]');
  assert.deepEqual(plain(LAB.state.driveShare), { fileId: 'report', email: '', role: 'viewer', audience: 'specific' });
  await container.trigger('[data-share-email]', 'input', 'real@school.example');
  await container.trigger('[data-share-form]', 'submit');
  assert.equal(LAB.state.lastShare, undefined);
  await container.trigger('[data-share-email]', 'input', 'teacher@example.invalid');
  await container.trigger('[data-share-role]', 'change', 'editor');
  await container.trigger('[data-share-audience]', 'change', 'anyone');
  await container.trigger('[data-share-form]', 'submit');
  assert.deepEqual(plain(LAB.state.lastShare), { fileId: 'report', email: 'teacher@example.invalid', role: 'editor', audience: 'anyone' });
  assert.equal(events.at(-1).action, 'share');
});

test('Classroom requires attach, upload, final submit and supports undo/replacement', async () => {
  const { LAB, container, events, downloads, pick } = setup('classroom.google.com');
  await container.trigger('[data-action="assignment-open"]');
  await container.trigger('[data-action="assignment-sample"]');
  assert.equal(downloads[0].name, '과제양식.txt');
  pick({ id: 'bad', name: '실행.exe' });
  await container.trigger('[data-assignment-attach]');
  assert.equal(LAB.state.assignmentFile, undefined);
  pick({ id: 'pres', name: '발표자료.hwp' });
  await container.trigger('[data-assignment-attach]');
  assert.equal(LAB.state.assignmentUploaded, false);
  await container.trigger('[data-assignment-submit]');
  assert.equal(LAB.state.assignmentSubmitted, false);
  await container.trigger('[data-assignment-upload]');
  assert.equal(LAB.state.assignmentUploaded, true);
  assert.equal(LAB.state.assignmentSubmitted, false);
  await container.trigger('[data-assignment-submit]');
  assert.equal(LAB.state.assignmentSubmitted, true);
  assert.match(container.html, /제출 완료/);
  await container.trigger('[data-action="assignment-unsubmit"]');
  assert.equal(LAB.state.assignmentSubmitted, false);
  await container.trigger('[data-action="assignment-remove"]');
  assert.equal(LAB.state.assignmentFile, null);
  assert.equal(LAB.state.assignmentUploaded, false);
  assert.ok(events.some(event => event.action === 'assignment-submit' && event.id === 'pres'));
});

test('validation covers empty fields and invalid share choices; reset initializes fresh state', () => {
  const { LAB } = setup('mail.google.com');
  const { mailError, shareError } = LAB.serviceValidation;
  assert.match(mailError({ recipient: 'teacher@example.invalid', subject: ' ', body: 'text' }), /제목/);
  assert.match(mailError({ recipient: 'teacher@example.invalid', subject: '제목', body: ' ' }), /내용/);
  assert.equal(mailError({ recipient: ' TEACHER@example.invalid ', subject: '제목', body: '내용' }), '');
  assert.match(shareError({ email: 'teacher@example.invalid', role: 'owner', audience: 'specific' }), /권한/);
  assert.match(shareError({ email: 'teacher@example.invalid', role: 'viewer', audience: 'world' }), /범위/);
  LAB.state = { signedIn: true, email: 'practice@example.invalid' };
  LAB.chromeRender();
  assert.equal(LAB.state.sent.length, 0);
  assert.deepEqual(plain(LAB.state.mailDraft), { recipient: '', subject: '', body: '', attachments: [] });
});
