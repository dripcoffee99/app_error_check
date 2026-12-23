#!/usr/bin/env node
/* 말없는 무반응 찾기: 웹 화면의 단추·칸·고르기·끌어 놓기를 종류마다 하나씩 해 보고, 아무 변화가 없는 것을 적습니다.
   쓰는 법: node silent.mjs <파일.html | 주소> [--secs 60] [--setup 준비.js] [--frame "선택자"] [--undo "선택자"] [--skip "정규식"] [--accept] [--verbose] [--lang ko|en]
   Finds silent no-ops: tries every kind of button, field and drag-and-drop once and lists those that change nothing. Add --lang en for English output. */
import { createRequire } from 'module';
import { existsSync, readFileSync } from 'fs';
import { resolve, join } from 'path';
import { pathToFileURL } from 'url';

const av = process.argv.slice(2),
  opt = { secs: 60 };
let target = '';
for (let i = 0; i < av.length; i++) {
  const a = av[i];
  if (a === '--accept' || a === '--verbose') opt[a.slice(2)] = true;
  else if (a.startsWith('--')) opt[a.slice(2)] = av[++i];
  else target = a;
}
const t = (ko, en) => (opt.lang === 'en' ? en : ko);
if (!target) {
  console.log(
    t(
      '쓰는 법: node silent.mjs <파일.html | 주소> [--secs 60] [--setup 준비.js] [--frame "선택자"] [--undo "선택자"] [--skip "정규식"] [--accept] [--lang en]',
      'Usage: node silent.mjs <file.html | url> [--secs 60] [--setup setup.js] [--frame "selector"] [--undo "selector"] [--skip "regex"] [--accept] [--lang en]'
    )
  );
  process.exit(2);
}
// playwright 는 점검하는 프로젝트의 것을 먼저 씀
let chromium;
for (const base of [join(process.cwd(), 'x.js'), import.meta.url])
  try {
    chromium = createRequire(base)('playwright').chromium;
    break;
  } catch (e) {
    /* 다음 곳 */
  }
if (!chromium) {
  console.log(t('Playwright 가 없습니다: ', 'Playwright not found: ') + 'npm i playwright && npx playwright install chromium');
  process.exit(2);
}
const url = existsSync(target) ? pathToFileURL(resolve(target)).href : target,
  skip = opt.skip ? new RegExp(opt.skip) : null;
const b = await chromium.launch(),
  p = await (await b.newContext({ viewport: { width: 1400, height: 1000 }, acceptDownloads: true })).newPage(),
  errs = [];
let ev = 0; // 화면 밖의 반응: 확인 창·파일 저장·파일 고르기·새 창
p.on('pageerror', (e) => errs.push(e.message));
p.on('dialog', (d) => {
  ev++;
  (opt.accept ? d.accept() : d.dismiss()).catch(() => {});
});
p.on('download', () => ev++);
p.on('filechooser', () => ev++);
p.context().on('page', (q) => {
  ev++;
  q.close().catch(() => {});
});
await p.goto(url);
await p.waitForTimeout(1500);
const F = opt.frame ? await (await p.waitForSelector(opt.frame)).contentFrame() : p.mainFrame();
if (opt.setup) {
  await F.evaluate(readFileSync(opt.setup, 'utf8'));
  await p.waitForTimeout(1000);
}

await F.evaluate((undoSel) => {
  const vis = (e) => {
    const r = e.getBoundingClientRect(),
      c = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && c.pointerEvents !== 'none';
  };
  const norm = (t) => (t || '').replace(/\s+/g, ' ').trim().replace(/\d+/g, '#').slice(0, 30);
  const kind = (e) => `${e.tagName.toLowerCase()}${e.id ? '#' + e.id.replace(/\d+/g, '#') : ''}|${Object.keys(e.dataset).sort().join(',')}`;
  // 같은 일을 하는 단추(표의 줄마다 있는 [삭제] 등)는 한 종류로
  const key = (e) => `${kind(e)}|${e.type || ''}|${/^(BUTTON|A|SUMMARY)$/.test(e.tagName) || e.getAttribute('role') ? norm(e.textContent) || norm(e.getAttribute('aria-label')) : norm(e.name || e.getAttribute('aria-label'))}`;
  const root = () => [...document.querySelectorAll('dialog[open]')].pop() || document.body;
  const SEL = 'button, a[href], summary, select, input:not([type=file]):not([type=hidden]), textarea, [role=button], [role=tab], [role=menuitem]';
  const list = () => [...root().querySelectorAll(SEL)].filter((e) => !e.disabled && !e.readOnly && vis(e) && !e.closest('[inert]'));
  const sig = () =>
    [...document.body.children].filter((e) => !/^(SCRIPT|STYLE)$/.test(e.tagName)).map((e) => e.outerHTML).join('') +
    '\u0001' +
    [...document.querySelectorAll('input,select,textarea')].map((e) => (/^(checkbox|radio)$/.test(e.type) ? +e.checked : e.value)).join('\u0002') +
    '\u0001' +
    [scrollX, scrollY, location.hash, document.documentElement.className, JSON.stringify(document.documentElement.dataset)].join();
  // 떠 있는 창 뒤에 가려 안 보이는 알림(role=status·alert)
  const veiled = () => {
    const d = [...document.querySelectorAll('dialog[open]')].filter((x) => x.matches(':modal')).pop();
    return !!d && [...document.querySelectorAll('[role=status],[role=alert]')].some((t) => t.textContent.trim() && vis(t) && !d.contains(t) && !t.closest(':popover-open'));
  };
  const undo = () => {
    const u = undoSel && document.querySelector(undoSel);
    if (u && !u.disabled) u.click();
  };
  window.__chk = { vis, kind, key, root, list, sig, veiled, undo };
}, opt.undo || '');

const bad = [],
  seen = new Set(),
  end = Date.now() + opt.secs * 1000;
let done = 0;
// 가만히 두어도 바뀌는 화면(시계·움직임)이면 '변화 없음'을 가릴 수 없음
if (await F.evaluate(async () => { const a = __chk.sig(); await new Promise((r) => setTimeout(r, 700)); return a !== __chk.sig(); }))
  console.log(t('알림: 가만히 두어도 화면이 바뀝니다. 움직임을 끄고 돌려야 정확합니다.', 'Note: the page changes on its own. Turn animations off for accurate results.'));

async function act(k) {
  const e0 = ev,
    er0 = errs.length;
  const r = await F.evaluate(async (k) => {
    const S = window.__chk,
      wait = (m) => new Promise((r) => setTimeout(r, m)),
      L = S.list().filter((e) => S.key(e) === k),
      ON = '.on,.active,.selected,[aria-pressed=true],[aria-selected=true],[aria-current]:not([aria-current=false])',
      e = L.find((x) => !x.matches(ON)) || L[0];
    if (!e) return null;
    const a = S.sig(),
      at = L.indexOf(e),
      name = (e.getAttribute('aria-label') || e.title || e.textContent || e.name || '').replace(/\s+/g, ' ').trim().slice(0, 60),
      on = e.matches(ON) || (e.type === 'radio' && e.checked),
      field = /^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName) && !/^(checkbox|radio|button|submit|reset)$/.test(e.type);
    let was, want;
    if (field) {
      was = e.value;
      if (e.tagName === 'SELECT') {
        const o = [...e.options].filter((x) => !x.disabled && x.value !== was);
        if (!o.length) return { name, on: true };
        want = o[0].value;
      } else if (/^(number|range)$/.test(e.type)) {
        const st = +e.step || 1;
        want = String(e.max !== '' && +was + st > +e.max ? +was - st : (+was || 0) + st);
      } else if (e.type === 'date') want = was === '2026-05-06' ? '2026-05-07' : '2026-05-06';
      else if (e.type === 'time') want = was === '09:10' ? '09:20' : '09:10';
      else if (e.type === 'color') want = '#336699';
      else want = was + '가';
      e.focus();
      Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), 'value').set.call(e, want); // React 등에서도 바뀐 것으로 알게
      e.dispatchEvent(new Event('input', { bubbles: true }));
      e.dispatchEvent(new Event('change', { bubbles: true }));
    } else e.click();
    await wait(200);
    let same = a === S.sig();
    if (same) {
      await wait(500); // 조금 늦게 반응하는 것
      same = a === S.sig();
    }
    const e2 = S.list().filter((x) => S.key(x) === k)[at],
      r = { name, on, veil: S.veiled(), same: !field && same, back: field && same && !!e2 && e2.value === was, was, want };
    if (!same) S.undo();
    return r;
  }, k).catch((e) => ({ err: String(e.message).split('\n')[0] }));
  if (!r) return;
  done++;
  if (opt.verbose) console.log('·', k, '|', r.name || r.err);
  if (r.err) return void (/destroyed|navigat/i.test(r.err) ? 0 : bad.push([t('실행 오류', 'run error'), k, r.err]));
  if (errs.length > er0) bad.push([t('화면 오류', 'page error'), r.name || k, errs.slice(er0).join(' / ').slice(0, 200)]);
  if (r.veil) bad.push([t('알림이 창 뒤에 가려짐', 'message hidden behind a dialog'), r.name || k]);
  if (ev === e0 && r.same && !r.on) bad.push([t('눌러도 변화 없음', 'nothing changes when pressed'), r.name || k, k]);
  if (ev === e0 && r.back) bad.push([t('고친 값이 말없이 되돌아감', 'edited value silently reverts'), r.name || k, `${r.was} → ${r.want}`]);
}
const CLOSE = /닫기|취소|×|✕|close|cancel|undo|되돌리기|로그아웃|logout/i;
const opened = new Set();
async function reveal() {
  while (Date.now() < end) {
    const got = await F.evaluate(
      ({ done, skip }) => {
        const S = window.__chk,
          id = (e) => S.key(e) + '~' + Object.values(e.dataset).join('|') + '~' + (e.textContent || '').trim().slice(0, 30),
          e = S.list().find(
            (e) =>
              e.matches('[role=tab],[data-tab],[data-view],[aria-selected],[aria-current],[aria-pressed],[aria-expanded],summary,.tab,.tabs button,nav button') &&
              !done.includes(id(e)) &&
              !(skip && new RegExp(skip).test(S.key(e)))
          );
        if (!e) return null;
        const k = id(e);
        e.click();
        return k;
      },
      { done: [...opened], skip: opt.skip || '' }
    ).catch(() => null);
    if (!got) return false;
    opened.add(got);
    await p.waitForTimeout(200);
    const ks = await F.evaluate(() => __chk.list().map(__chk.key)).catch(() => []);
    if (ks.some((k) => !seen.has(k) && !(skip && skip.test(k)) && !CLOSE.test(k))) return true;
  }
  return false;
}
for (let idle = 0; Date.now() < end && idle < 2; ) {
  const ks = [...new Set(await F.evaluate(() => __chk.list().map(__chk.key)).catch(() => []))].filter((k) => !seen.has(k) && !(skip && skip.test(k))),
    k = ks.find((x) => !CLOSE.test(x)) || ks[0];
  if (!k) {
    // 탭 단추를 먼저 모두 누르면 마지막 탭의 단추만 보게 되므로, 탭·접힌 칸을 하나씩 다시 열어 안 누른 것이 있는지 봄
    if (await reveal()) continue;
    idle++;
    await F.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close())).catch(() => {});
    await p.keyboard.press('Escape');
    continue;
  }
  idle = 0;
  seen.add(k);
  await act(k);
}
console.log(t(`단추·칸: ${seen.size}종류, ${done}번`, `Buttons and fields: ${seen.size} kinds, ${done} tries`));

// 끌어 놓기: 끌 것을 모두 한 번씩, 종류마다 처음 4개는 놓을 곳 종류를 모두
const d = await F.evaluate(async (ms) => {
  const S = window.__chk,
    wait = (m) => new Promise((r) => setTimeout(r, m)),
    srcs = () => [...S.root().querySelectorAll('[draggable=true]')].filter(S.vis),
    fire = (t, el, dt) => {
      const r = el.getBoundingClientRect(),
        e = new DragEvent(t, { bubbles: true, cancelable: true, dataTransfer: dt, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 });
      el.dispatchEvent(e);
      return e.defaultPrevented;
    },
    txt = (e) => e.textContent.replace(/\s+/g, ' ').trim().slice(0, 24),
    out = { src: srcs().length, n: 0, bad: [] },
    cnt = new Map(),
    end = Date.now() + ms;
  for (let i = 0; i < out.src && Date.now() < end; i++) {
    const s0 = srcs()[i];
    if (!s0) break;
    const k = S.kind(s0),
      c = cnt.get(k) || 0,
      did = new Set();
    cnt.set(k, c + 1);
    for (let n = 0; n < (c < 4 ? 10 : 1); n++) {
      const s = srcs()[i];
      if (!s || S.kind(s) !== k) break;
      const a = S.sig(),
        dt = new DataTransfer(),
        from = s.parentElement;
      fire('dragstart', s, dt);
      await wait(5);
      const Z = [...S.root().querySelectorAll('*')].filter((z) => z !== from && !z.contains(s) && !s.contains(z) && z.parentElement !== from && S.vis(z)),
        st = (i * 37) % Math.max(1, Z.length);
      let z = null;
      for (let q = 0; q < Z.length && !z; q++) {
        const y = Z[(st + q) % Z.length];
        if (!did.has(S.kind(y)) && fire('dragover', y, dt)) z = y;
      }
      if (!z) {
        fire('dragend', s, dt);
        break;
      }
      did.add(S.kind(z));
      const nm = `${txt(s)} → ${S.kind(z)} ${txt(z)}`;
      fire('drop', z, dt);
      fire('dragend', s.isConnected ? s : document.body, dt);
      await wait(80);
      out.n++;
      if (S.sig() === a) out.bad.push([k, nm]);
      else S.undo();
      await wait(10);
    }
  }
  return out;
}, opt.secs * 1000).catch((e) => ({ src: 0, n: 0, bad: [], err: e.message.split('\n')[0] }));
if (d.err) bad.push([t('끌어 놓기 점검 멈춤', 'drag-and-drop check stopped'), d.err]);
console.log(t(`끌어 놓기: 끌 것 ${d.src}개, ${d.n}번`, `Drag and drop: ${d.src} items, ${d.n} tries`));
const by = {};
for (const [k, n] of d.bad) (by[k] = by[k] || []).push(n);
for (const k in by) bad.push([t('놓아도 반응 없음', 'nothing happens when dropped'), k, t(`${by[k].length}번`, `${by[k].length} times`), by[k].slice(0, 6).join(' / ')]);
for (const x of bad) console.log('  !! ' + x.join(' | '));
if (errs.length) console.log(t('화면 오류:', 'Page errors:'), [...new Set(errs)].slice(0, 5).join(' / '));
console.log(t(`볼 곳 ${bad.length}곳`, `Places to look at: ${bad.length}`));
await b.close();
process.exit(bad.length ? 1 : 0);
