---
name: error-check
description: 웹 프로그램(HTML·JavaScript 화면)의 오류를 끝까지 찾아 고칠 때 씁니다. "오류 있는지 점검해줘", "모든 버튼 눌러 봐", "정밀 검사", "버그 찾아줘", "왜 눌러도 안 돼?" 같은 요청이나 배포 전 확인에 사용합니다. 단추·끌어 놓기 무반응, 되돌리기, 저장·열기, 다시 계산, 결과 검산, 경계값을 차례로 확인합니다. Finds and fixes bugs in web apps (HTML/JavaScript UIs). Use for requests like "check this app for errors", "press every button", "find bugs", "why does nothing happen when I click?", or before a release.
---

# 웹 프로그램 오류 점검 · Web App Error Check

사용자가 쓰는 언어로 답합니다. 아래 한국어와 영어는 같은 내용이므로 한쪽만 읽으면 됩니다.
Reply in the user's language. The Korean and English parts below say the same thing, so read only one.

---

# 한국어

자동 시험이 모두 통과해도 사용자는 오류를 찾아냅니다. 시험은 만든 사람이 떠올린 것만 보기 때문입니다. 이 스킬은 **떠올리지 못한 오류**를 찾는 차례입니다.

## 먼저 정할 것

1. 화면과 기능의 목록을 만듭니다. 메뉴, 단계, 창, 접힌 칸, 끌어 놓기까지 적습니다.
2. 자료를 준비합니다. 빈 상태, 예시 자료, 사용자가 실제로 쓰는 크기의 자료 세 가지입니다. 빈 화면만 눌러 보면 대부분의 단추를 지나칩니다.
3. 실제 자료에 개인정보가 있으면 저장소 밖에만 두고, 커밋과 보고에 이름을 쓰지 않습니다.

## 차례

아래를 위에서부터 합니다. 항목마다 무엇을 보는지와 실제 사례는 [references/checks.md](references/checks.md)에 있습니다. 점검을 시작하기 전에 읽습니다.

1. **무반응**: 눌러도, 놓아도, 고쳐도 아무 일이 없는 것. `scripts/silent.mjs`로 모든 화면을 돌립니다.
2. **화면 오류**: 콘솔 오류, 알림에 나온 영어 오류 글, 창 뒤에 가려진 알림.
3. **되돌리기**: 한 가지를 바꿀 때마다 되돌리기 → 앞과 같은지, 다시 하기 → 뒤와 같은지.
4. **다시 계산·다시 가져오기**: 손으로 고친 값이 말없이 사라지지 않는지.
5. **저장 → 열기**: 새 창에서 열어 모든 값이 같은지. 받은 양식을 고치지 않고 다시 넣어도 그대로인지.
6. **취소와 실패**: 확인 창에서 [취소], 손상된 파일, 중간에 실패한 일. 전부 되거나 전부 그대로여야 합니다.
7. **결과 검산**: 프로그램의 계산을 쓰지 않고 결과 파일만 읽어 따로 셉니다.
8. **경계값**: 0, 빈 칸, 최댓값, 같은 이름, 전각 숫자, 이모지, 연말·연초 날짜, 아주 큰 파일.
9. **겹침**: 두 번 누르기, 계산 중에 다른 단추, 두 자료를 번갈아 열기.
10. **화면 모양**: 좁은 폭, 어두운 화면, 키보드만으로, 창 닫기(×·Esc·바깥).

## 무반응 찾기 스크립트

```bash
node scripts/silent.mjs 화면.html --secs 120
```

- `--setup 준비.js`: 자료를 채우는 브라우저 코드입니다. 점검 전에 한 번 실행합니다.
- `--frame "#app iframe"`: 화면이 iframe 안에 있을 때 씁니다.
- `--undo "[data-act=undo]"`: 값을 바꾼 뒤 누를 되돌리기 단추입니다.
- `--skip "인쇄|초기화"`: 누르지 않을 단추의 글(정규식)입니다.
- `--accept`: 확인 창에서 [확인]을 누릅니다. 기본은 [취소]입니다.

Playwright 가 필요합니다. 없으면 `npm i playwright && npx playwright install chromium`.

나온 줄은 '볼 곳 목록'입니다. 줄마다 직접 재현해서 오류인지 가립니다. 지금 보는 탭을 다시 누른 것처럼 변화가 없는 것이 맞는 경우도 있습니다.

## 오류를 찾은 뒤

1. **재현**합니다. 고치기 전 프로그램에서 똑같이 일어나는 것을 확인합니다.
2. **원인**을 코드에서 찾습니다. 보이는 증상만 막지 않습니다.
3. **같은 모양**을 찾습니다. 한 곳에서 나온 오류는 다른 화면에도 있는 경우가 많습니다.
4. 고친 뒤 **같은 길로 다시** 확인합니다.
5. **시험으로 남깁니다.** 그 시험이 고치기 전 코드에서 실패하는지 확인합니다. 실패하지 않으면 아무것도 지키지 못하는 시험입니다.
6. 점검 스크립트는 저장소에 남깁니다.

## 사용자가 오류를 알려 왔을 때

고치는 데서 끝내지 않습니다. **지금의 점검이 왜 못 찾았는지** 적고, 그 종류를 찾는 점검을 새로 만들어 모든 화면에 돌립니다. 이 스킬의 무반응 점검도 그렇게 생겼습니다.

## 보고

- 돌린 점검, 누른 수, 찾은 수, 고친 수를 적습니다.
- 오류마다 증상 · 원인 · 고친 뒤 확인을 한 줄씩 씁니다.
- 돌리지 못한 것과 확인하지 못한 것을 따로 적습니다. "오류가 하나도 없다"고 쓰지 않습니다. 점검한 범위에서 찾지 못했다고 씁니다.

---

# English

Users find bugs even when every automated test passes, because tests only cover what their author thought of. This skill is an order of work for finding **the bugs nobody thought of**.

## Decide first

1. List the screens and features, including menus, steps, dialogs, collapsed sections and drag-and-drop.
2. Prepare data in three states: empty, sample data, and data of the size users really have. On an empty screen most buttons are never reached.
3. If real data contains personal information, keep it outside the repository and leave names out of commits and reports.

## Order

Work from the top. [references/checks.en.md](references/checks.en.md) explains what to look for in each item, with real cases. Read it before you start.

1. **No response**: pressing, dropping or editing does nothing. Run `scripts/silent.mjs` on every screen.
2. **Page errors**: console errors, raw error text in messages, messages hidden behind a dialog.
3. **Undo**: after each single change, undo must match the state before it, and redo the state after it.
4. **Recalculate and re-import**: values edited by hand must not disappear silently.
5. **Save, then open**: open in a new window and compare every value. A template that is downloaded and put back unchanged must change nothing.
6. **Cancel and failure**: [Cancel] in a confirmation, a damaged file, a task that fails halfway. Either everything happens or nothing does.
7. **Recount results**: read only the result file and count separately, without the app's own code.
8. **Edge values**: 0, blank, maximum, duplicate names, full-width digits, emoji, dates around the new year, very large files.
9. **Overlap**: double clicks, other buttons during a calculation, switching between two sets of data.
10. **Appearance**: narrow width, dark mode, keyboard only, closing dialogs (×, Esc, outside click).

## The no-response script

```bash
node scripts/silent.mjs page.html --secs 120 --lang en
```

- `--setup setup.js`: browser code that fills in data. It runs once before the check.
- `--frame "#app iframe"`: use when the screen is inside an iframe.
- `--undo "[data-act=undo]"`: the undo button to press after a value changes.
- `--skip "Print|Reset"`: a regular expression for buttons not to press.
- `--accept`: press [OK] in confirmations. The default is [Cancel].
- `--lang en`: print the results in English. The default is Korean.

It needs Playwright. If missing: `npm i playwright && npx playwright install chromium`.

The output is a list of places to look at. Reproduce each one yourself and decide whether it is a bug. Sometimes no change is correct, such as pressing the tab that is already open.

## After finding a bug

1. **Reproduce** it. Confirm that it happens the same way in the app before the fix.
2. Find the **cause** in the code. Do not only cover the visible symptom.
3. Look for **the same pattern**. A bug in one place often exists on other screens too.
4. After the fix, **follow the same path again**.
5. **Keep a test.** Confirm that the test fails on the code before the fix. If it does not, it protects nothing.
6. Keep the checking scripts in the repository.

## When a user reports a bug

Do not stop at the fix. Write down **why the current checks missed it**, build a check for that kind of bug, and run it on every screen. The no-response check in this skill came about that way.

## Reporting

- State which checks ran, how many things were tried, how many bugs were found and how many were fixed.
- For each bug, write one line with the symptom, the cause and how the fix was confirmed.
- List separately what was not run and what was not confirmed. Do not write "there are no bugs". Say that none were found within the range checked.
