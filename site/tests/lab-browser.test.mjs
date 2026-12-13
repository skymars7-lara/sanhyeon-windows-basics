import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source = fs.readFileSync(new URL('../public/lab-browser.js', import.meta.url), 'utf8');
function context() {
  const sandbox = { LAB: { state: {}, routes: {} }, APP: {}, URL };
  vm.runInNewContext(source, sandbox);
  return sandbox;
}
test('address navigation normalizes sites and safely turns text and script schemes into searches', () => {
  const { normalize, host } = context().LAB.browserHelpers;
  assert.equal(normalize(''), 'newtab');
  assert.equal(normalize('about:newtab'), 'newtab');
  assert.equal(normalize('GOEDU.kr'), 'https://goedu.kr/');
  assert.equal(normalize('mail.google.com/mail/u/0'), 'https://mail.google.com/mail/u/0');
  assert.equal(host('https://WWW.GOOGLE.COM/search?q=test'), 'google.com');
  assert.equal(host('newtab'), '');
  assert.equal(normalize('산현중 도서관'), 'https://www.google.com/search?q=' + encodeURIComponent('산현중 도서관'));
  assert.ok(normalize('javascript:alert(1)').startsWith('https://www.google.com/search?q='));
  assert.ok(normalize('https://[').startsWith('https://www.google.com/search?q='));
});
test('only the displayed fake credentials can log in, with a case-sensitive password', () => {
  const { validAccount } = context().LAB.browserHelpers;
  assert.equal(validAccount('practice@example.invalid', 'Hello123!'), true);
  assert.equal(validAccount(' PRACTICE@example.invalid ', 'Hello123!'), true);
  assert.equal(validAccount('student@goedu.kr', 'Hello123!'), false);
  assert.equal(validAccount('practice@example.invalid', 'hello123!'), false);
  assert.equal(validAccount('practice@example.invalid', 'Hello123! '), false);
});
test('navigation updates history and lesson state before emitting actions', () => {
  const sandbox = context(), events = [];
  sandbox.emit = (type, data) => events.push({ type, ...data, state: { ...sandbox.LAB.state } });
  sandbox.LAB.chromeRender = () => {};
  const w = { chrome: { active: 0, tabs: [{ url: 'newtab', history: ['newtab'], index: 0 }] } };
  sandbox.LAB.navigate(w, '산현중 도서관');
  assert.equal(sandbox.LAB.state.searchText, '산현중 도서관');
  assert.equal(events.at(-1).action, 'search');
  sandbox.LAB.navigate(w, sandbox.LAB.browserHelpers.school);
  assert.equal(events.at(-1).state.selectedOfficial, true);
  assert.equal(w.chrome.tabs[0].index, 2);
  w.chrome.tabs[0].index = 1;
  sandbox.LAB.navigate(w, 'goedu.kr');
  assert.equal(w.chrome.tabs[0].history.length, 3);
  assert.equal(w.chrome.tabs[0].history[2], 'https://goedu.kr/');
});
