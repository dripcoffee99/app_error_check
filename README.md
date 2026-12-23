# 웹 프로그램 오류 점검 스킬 · Web App Error Check Skill

[한국어](#한국어) | [English](#english)

# 한국어

웹 프로그램의 오류를 끝까지 찾는 Claude Code 스킬입니다. 프로그램을 만들면서 실제로 겪은 오류와 점검 방법을 정리했습니다.

## 무엇을 하나요

- 모든 단추, 칸, 끌어 놓기를 하나씩 해 보고 **아무 반응이 없는 곳**을 찾습니다.
- 되돌리기, 다시 계산, 저장 후 열기, 취소, 겹쳐 누르기, 경계값을 차례로 점검합니다.
- 결과 파일을 프로그램과 따로 다시 셈합니다.
- 찾은 오류를 재현하고, 고치고, 시험으로 남기는 차례를 알려 줍니다.

## 설치

Claude Code 에서 두 줄을 차례로 입력합니다.

```
/plugin marketplace add dripcoffee99/app_error_check
```

```
/plugin install web-app-error-check@web-app-error-check
```

플러그인을 쓰지 않으려면 `skills/error-check` 폴더를 프로젝트의 `.claude/skills/` 안에 복사합니다.

## 쓰는 법

Claude 에게 이렇게 말합니다.

> 이 프로그램에 오류가 있는지 모든 버튼을 눌러 보며 점검해 줘.

점검 스크립트만 따로 쓸 수도 있습니다. Node.js 와 Playwright 가 필요합니다.

```bash
node skills/error-check/scripts/silent.mjs 화면.html --secs 120
```

일부러 오류를 넣은 `test/sample.html`로 먼저 해 볼 수 있습니다. 볼 곳 5곳이 나오면 정상입니다.

## 주의

- 실제로 단추를 누릅니다. 운영 중인 서비스 주소에는 쓰지 말고 시험용 화면에 씁니다.
- 나온 줄은 오류가 아니라 '볼 곳'입니다. 하나씩 직접 확인합니다.
- 점검에 쓴 자료에 개인정보가 있으면 저장소에 올리지 않습니다.

## 사용 허가

MIT 허가입니다. 저작권 표시와 허가 글을 남기면 누구나 자유롭게 쓰고, 고치고, 나눌 수 있습니다. [영어 원문](LICENSE) · [한국어 번역](LICENSE.ko.md)

Copyright (c) 2026 장익제 (JANG IKJE)

---

# English

A Claude Code skill for finding errors in web apps thoroughly. It collects checking methods and real bugs met while building software.

## What it does

- Tries every kind of button, field and drag-and-drop, and finds the places where **nothing happens**.
- Checks undo, recalculation, save and reopen, cancel, overlapping clicks and edge values, in order.
- Recounts result files independently of the app.
- Guides you through reproducing each bug, fixing it and keeping a test for it.

## Install

Enter these two lines in Claude Code, one after the other.

```
/plugin marketplace add dripcoffee99/app_error_check
```

```
/plugin install web-app-error-check@web-app-error-check
```

To use it without the plugin, copy the `skills/error-check` folder into your project's `.claude/skills/`.

## Use

Ask Claude something like this:

> Check this app for errors by pressing every button.

You can also run the script on its own. It needs Node.js and Playwright.

```bash
node skills/error-check/scripts/silent.mjs page.html --secs 120 --lang en
```

Try it first on `test/sample.html`, which contains bugs on purpose. It should report 5 places to look at.

The skill's instructions are in both Korean and English. The script prints Korean by default. Add `--lang en` for English.

## Cautions

- It really presses the buttons. Use it on a test page, not on a live service.
- The lines it prints are places to look at, not confirmed bugs. Check each one yourself.
- If your test data contains personal information, do not commit it to a repository.

## License

MIT License. Anyone may use, modify and share it, as long as the copyright and permission notices are kept. [English original](LICENSE) · [Korean translation](LICENSE.ko.md)

Copyright (c) 2026 JANG IKJE
