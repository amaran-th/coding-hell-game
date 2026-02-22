# 처음 만든 웹 게임을 2년 만에 뜯어고치며 배운 것들

> **Coding Hell** 리팩터링 개발 일지 — Phase 1 & 2

---

## 프로젝트 소개

**Coding Hell**은 C언어를 블록 코딩 드래그앤드롭으로 배우는 웹 게임이다. 처음 막 개발을 배우기 시작했을 때 친구들과 함께 만든 프로젝트로, Phaser 3 게임 엔진 위에 Express.js 백엔드를 얹은 구조다.

게임을 직접 플레이하며 C 문법을 익히는 콘셉트 자체는 지금도 재미있다고 생각한다. 문제는 코드였다.

포트폴리오로 다시 꺼내려다 코드를 펼쳐보고 나서 한동안 화면을 멍하니 바라봤다.

---

## 기존 코드: 무엇이 문제였나

### 1. 터질 것 같은 백엔드

가장 먼저 눈에 띈 건 세션 시크릿이었다.

```js
// index.js
app.use(session({
  secret: "pipi", // 쿠키 서명필요. 요거 중요함!!!! 나중에는 아무도 모를 변수로 저장해야함
  ...
}));
```

주석에 본인도 문제를 알고 있었다. "나중에"는 오지 않았다.

그것보다 심각한 건 **경쟁 조건(race condition)** 이었다.

```js
// router/stage.js — 실제 코드
User.update({ stage: req.session.stage + 1 }, { where: { id: req.session.uid }});
req.session.stage++;  // DB 업데이트를 기다리지도 않고 세션을 증가시킴
res.json({ is_logined: true, stage: req.session.stage });
```

`User.update()`는 Promise를 반환하는 비동기 함수인데 `await`를 쓰지 않았다. DB가 업데이트되기도 전에 세션을 바꾸고 응답을 보내는 구조다. 서버가 이 순간에 죽으면 DB와 세션이 영원히 어긋난다.

로그인 라우터에는 null 크래시가 숨어 있었다.

```js
// router/login.js
User.findOne({ where: { id: id }}).then((result) => {
  if(result == null) {
    res.redirect('/');
    // 여기서 return을 안 하면...
  }
  // result가 null인데 result.dataValues에 접근 → TypeError 크래시
  var nick = result.dataValues.nickname;
});
```

C 코드 컴파일 기능도 위험했다.

```js
// index.js
fs.writeFile(file, source, 'utf8', function(error) {
  console.log('write end');
  // error 파라미터를 받았지만 아무것도 안 함
});

var compile = spawn('gcc', [file]);
// 타임아웃 없음 → 무한 루프 코드를 컴파일하면 서버가 영원히 기다림
// 컴파일 후 test.c, a.out 파일 삭제 없음 → 디스크에 계속 쌓임
```

### 2. 프론트엔드: 31개의 script 태그

`game.html`을 열면 이런 장면이 나타났다.

```html
<script src="assets/js/StageClear.js" type="module"></script>
<script src="assets/js/Dialog.js" type="module"></script>
<script src="assets/js/Player.js" type="module"></script>
<script src="assets/js/TestScene.js" type="module"></script>
<script src="assets/js/ZeroStage.js" type="module"></script>
<script src="assets/js/main.js" type="module"></script>
<script src="assets/js/Inventory.js" type="module"></script>
<script src="assets/js/stages/FirstStage.js" type="module"></script>
<!-- ... 23줄 더 ... -->
<script src="assets/js/phaser.min.js"></script>
<script src="assets/js/Start.js"></script>
<script src="assets/js/MiniMap.js"></script>
<script src="assets/js/CodePiece.js"></script>
<script src="assets/js/UniqueCodepiece.js"></script>
<script src="assets/js/Stage.js"></script>
```

번들러 없이 파일 31개를 개별로 로드했다. 모듈(`type="module"`)과 전통 스크립트가 뒤섞여 있고, 실행 순서가 뒤죽박죽이었다.

### 3. DragAndDrop.js: 복사-붙여넣기의 극한

드롭존이 14개였는데, 처리 코드는 이랬다.

```js
// DragAndDrop.js — 실제 코드
if(dropZone.name == "1") { scene.code_zone_1 = gameObject._text; this.dropzone = 1; }
else if(dropZone.name == "2") { scene.code_zone_2 = gameObject._text; this.dropzone = 2; }
else if(dropZone.name == "3") { scene.code_zone_3 = gameObject._text; this.dropzone = 3; }
// ... 이게 14까지 이어진다
```

그리고 이 패턴이 파일 안에서 **3번** 반복되었다. 리셋 코드도 마찬가지였다.

```js
// Command.js
scene.drop_state_1 = 0;
scene.drop_state_2 = 0;
scene.drop_state_3 = 0;
// ... drop_state_14 = 0; 까지
```

당시에 반복문을 몰랐던 것 같다.

### 4. 메모리 누수: 매 프레임 이벤트 리스너 등록

```js
// Command.js — update() 안에서 매 프레임 실행됨
update(scene) {
  this.compile_button.on('pointerdown', () => {  // ← 60fps면 초당 60번 리스너 추가
    // ...
  });
}
```

게임이 오래 실행될수록 `compile_button`에 리스너가 수만 개씩 쌓인다.

### 5. Dialog.js: 1800줄의 하드코딩

대사 데이터가 코드 안에 배열 형태로 박혀 있었다.

```js
// Dialog.js — 2000줄짜리 파일의 실제 일부
intro = [
  ['bubbleVisible', true],
  ['setFace', 4],  // 4가 뭔지는 이 파일 안에 문서화된 곳이 없다
  ['text', '안녕...! 나는 악마야.'],
  ['wait'],
  // ... 이게 1800줄
]
```

표정 인덱스 `4`가 뭘 의미하는지는 오직 당시의 나만 알았다.

---

## 방향 설정

문제를 파악한 뒤 리팩터링 방향을 세 가지로 잡았다.

1. **백엔드 버그·보안 수정** — 실질적인 크래시와 위험 요소부터
2. **빌드 시스템 현대화** — Vite + TypeScript 도입
3. **프론트엔드 아키텍처 정비** — 중복 제거, 기반 클래스, 이벤트 정리 (Phase 3, 진행 예정)

그리고 한 가지 큰 결정을 내렸다. **로그인·회원가입 기능을 없애기로 했다.**

게임 특성상 멀티 계정이 필요하지 않았다. 진행 상태를 DB에 저장할 이유가 없었다. `localStorage`로 충분했다. 이 결정으로 Sequelize, MySQL2, express-session, 6개의 라우터 파일, 2개의 모델 파일이 한꺼번에 날아갔다.

---

## Phase 1: 백엔드 정비

### DB·인증 제거

```bash
# 삭제된 파일들
router/login.js
router/register.js
router/logout.js
router/terminate.js
router/stage.js
router/game.js
models/index.js
models/user.js
views/index.html   (로그인 페이지)
views/index2.html  (계정 페이지)
views/register.html
```

의존성도 함께 정리했다. 22개이던 dependencies가 4개로 줄었다.

```json
// 이전 — 22개
"dependencies": {
  "body-parser", "child-process", "child_process", "dotenv",
  "ejs", "express", "express-session", "fs", "morgan",
  "mysql2", "nodemon", "parse", "parse-json", "path",
  "phaser", "pug", "sequelize", "sequelize-cli"
  // ...
}

// 이후 — 4개
"dependencies": {
  "dotenv": "^8.2.0",
  "express": "^4.17.1",
  "morgan": "^1.10.0",
  "nodemon": "^2.0.9"
}
```

### 스테이지 진행 상태: 서버 → localStorage

서버가 관리하던 스테이지 번호를 브라우저 localStorage로 옮겼다.

```js
// 이전 — Stage.js (서버 XHR)
var stage;
var xhr = new XMLHttpRequest();
xhr.open('POST', '/stage/check', true);
xhr.send();
xhr.addEventListener('load', function() {
  stage = JSON.parse(xhr.responseText).stage;
});

// 이후 — Stage.js (localStorage)
var stage = parseInt(localStorage.getItem('codingHell_stage') || '0');

class Stage extends Phaser.Scene {
  plus() {
    stage++;
    localStorage.setItem('codingHell_stage', stage);
  }
}
```

여기서 예상치 못한 버그가 하나 생겼다.

원래 코드에서 `stage`는 XHR이 비동기였기 때문에, `ZeroStage.create()`가 실행될 때 항상 `undefined`였다. 덕분에 `if(stage == 0)` 조건이 **항상 false**가 되어 인트로 대화창 분기로 절대 진입하지 않았다.

```js
// ZeroStage.js
if(stage == 0) {
  // 플레이어를 얼려두고 인트로 대화 실행
  // → 원래 코드에서 stage가 undefined라 여기 들어온 적이 없었음
  this.player.playerPaused = true;
  var seq = this.plugins.get('rexsequenceplugin').add();
  ...
}
```

localStorage로 바꾸니 `stage = 0`이 동기적으로 할당되어 처음으로 이 분기가 실행됐다. 의도치 않게 **1년 넘게 묻혀있던 기능을 발굴**한 셈이다.

처음에는 플레이어가 완전히 얼어버리는 버그로 보였지만, 알고 보니 인트로 대화창이 뜨고 **X키**로 진행해야 하는 정상 흐름이었다.

### C 컴파일 강화

```js
// 이전
var compile = spawn('gcc', [file]);
// 타임아웃 없음, 파일 삭제 없음, 에러 처리 없음

// 이후
const compile = spawn('gcc', [srcFile, '-o', outFile]);

// 타임아웃: 컴파일 30초, 실행 10초
const compileTimeout = setTimeout(() => {
  compile.kill();
  cleanup();
  res.json({ result: 'compile_error', message: 'Compilation timed out (30s)' });
}, 30_000);

// 동시 요청 충돌 방지: 파일명에 타임스탬프 추가
const uid = Date.now();
const srcFile = `_compile_${uid}.c`;
const outFile = `_compile_${uid}`;

// 실행 후 항상 임시 파일 삭제
async function cleanup() {
  await unlink(srcFile).catch(() => {});
  await unlink(outFile).catch(() => {});
}
```

### 닉네임 입력 화면

로그인 페이지를 없앤 대신, 처음 방문 시 닉네임을 입력받는 오버레이를 추가했다.

```html
<div id="nickname-overlay">
  <h2>Coding Hell</h2>
  <p>사용할 닉네임을 입력해주세요.</p>
  <input id="nickname-input" type="text" maxlength="12" />
  <button id="nickname-submit">시작하기</button>
</div>

<script>
  (function () {
    // 이미 닉네임이 있으면 오버레이 건너뜀
    if (localStorage.getItem('codingHell_nickname')) {
      document.getElementById('nickname-overlay').style.display = 'none';
    }

    document.getElementById('nickname-submit').addEventListener('click', function () {
      var nickname = document.getElementById('nickname-input').value.trim();
      if (!nickname) return;
      localStorage.setItem('codingHell_nickname', nickname);
      document.getElementById('nickname-overlay').style.display = 'none';
    });
  })();
</script>
```

---

## Phase 2: Vite + TypeScript 도입

### 기존 구조의 문제

번들러 없이 스크립트 31개를 로드하는 방식은 여러 문제가 있었다.

- **성능:** 브라우저가 파일 31개에 개별 HTTP 요청을 보냄
- **유지보수:** 순서가 어긋나면 게임이 깨짐
- **타입 안전성:** 없음
- **HMR(Hot Module Replacement):** 없음 — 코드 한 줄 바꿀 때마다 전체 새로고침

### 파일 분류

가장 먼저 한 작업은 파일을 두 종류로 분류하는 것이었다.

**① 비모듈 전역 스크립트** — `Phaser`, `Start`, `Stage`, `MiniMap` 등 `window` 전역에 클래스와 변수를 올리는 파일. Vite가 번들링하면 안 된다.

```
client/public/assets/js/
├── phaser.min.js      ← window.Phaser
├── Start.js           ← window.Start (Phaser Scene), window.stage, window.codepiece_string_arr ...
├── MiniMap.js         ← window.MiniMap
├── Stage.js           ← window.Stage
├── CodePiece.js       ← window.CodePiece
└── UniqueCodepiece.js
```

**② ES 모듈** — `import/export`를 사용하는 파일. Vite가 묶어서 번들로 만든다.

```
client/src/
├── main.js            ← Phaser 게임 설정, 씬 등록
├── Dialog.js
├── Player.js
├── Command.js
├── DragAndDrop.js
└── stages/
    ├── FirstStage.js
    └── ...
```

이 분류가 핵심이었다. 기존에 혼재하던 두 방식을 공간으로 분리했다.

### 새 폴더 구조

```
coding-hell-game/
├── client/                  ← 프론트엔드 (Vite 담당)
│   ├── src/                 ← ES 모듈 (번들링됨)
│   ├── public/assets/       ← 정적 자산 (그대로 서빙됨)
│   └── index.html           ← 진입점 HTML
├── server/
│   └── index.ts             ← Express API (TypeScript)
├── vite.config.ts
└── tsconfig.json
```

### client/index.html: 31개 → 7개

```html
<!-- 이전: 31개의 script 태그 -->
<script src="assets/js/StageClear.js" type="module"></script>
<script src="assets/js/Dialog.js" type="module"></script>
<!-- ... 29개 더 ... -->

<!-- 이후: 7개 (비모듈 6개 + Vite 번들 1개) -->
<script src="/assets/js/phaser.min.js"></script>
<script src="/assets/js/Start.js"></script>
<script src="/assets/js/MiniMap.js"></script>
<script src="/assets/js/CodePiece.js"></script>
<script src="/assets/js/UniqueCodepiece.js"></script>
<script src="/assets/js/Stage.js"></script>

<!-- Vite가 아래 하나에서 출발해 client/src/ 전체를 번들로 만든다 -->
<script type="module" src="/src/main.js"></script>
```

여기서 중요한 규칙이 하나 있다. **비모듈 스크립트는 Vite 번들 태그보다 반드시 먼저 위치해야 한다.**

ES 모듈 스크립트(`type="module"`)는 브라우저에서 기본적으로 지연(defer) 로드된다. 반면 일반 `<script>`는 동기적으로 실행된다. 따라서 일반 스크립트들이 먼저 실행되어 `Phaser`, `Start` 등의 전역이 등록된 뒤, Vite 번들이 로드되어 이것들을 참조하는 구조가 된다.

### Vite 설정

```ts
// vite.config.ts
import { defineConfig } from 'vite';

export default defineConfig({
  root: 'client',        // index.html의 위치
  publicDir: 'public',   // 정적 자산 디렉토리
  build: {
    outDir: '../dist',   // 빌드 결과물 위치
    emptyOutDir: true,
  },
  server: {
    proxy: {
      // 개발 중 /form_receive 요청을 Express로 포워딩
      '/form_receive': 'http://localhost:3000',
    },
  },
});
```

### TypeScript 점진적 적용

기존 파일을 한꺼번에 TypeScript로 바꾸면 타입 오류가 폭발적으로 늘어난다. `allowJs: true`로 시작해 새 파일부터 TypeScript로 작성하는 전략을 택했다.

```json
// tsconfig.json
{
  "compilerOptions": {
    "target": "ESNext",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowJs": true,    // 기존 JS 파일을 그대로 허용
    "checkJs": false,   // JS 파일에 타입 검사는 아직 안 함
    "strict": false,    // strict 모드는 점진적으로 활성화 예정
    "skipLibCheck": true
  }
}
```

전역 스크립트에서 제공하는 클래스와 변수들은 TypeScript가 모르기 때문에, `globals.d.ts`에 선언했다.

```ts
// client/src/globals.d.ts
declare const Phaser: typeof import('phaser');
declare class Start extends Phaser.Scene {}
declare class MiniMap extends Phaser.Scene {}
declare class Stage extends Phaser.Scene {
  plus(): void;
}
declare let stage: number;
declare let stagenum: number;
declare let codepiece_string_arr: string[];
```

### 백엔드 TypeScript 전환

Express 서버도 TypeScript로 이전했다.

```ts
// server/index.ts (일부)
import 'dotenv/config';
import express from 'express';
import { spawn } from 'child_process';
import { writeFile, unlink } from 'fs/promises';  // callback 대신 Promise

app.post('/form_receive', async (req, res) => {
  const code: string = req.body.code;

  if (!code || typeof code !== 'string') {
    res.status(400).json({ result: 'error', message: 'No code provided' });
    return;
  }
  // ...
});
```

콜백 기반의 `fs.writeFile` 대신 `fs/promises`의 `writeFile`을 써서 async/await로 깔끔하게 처리할 수 있었다.

### 개발 환경

이제 개발은 두 서버를 동시에 띄운다.

```bash
npm run dev
# concurrently로 아래 두 개를 동시 실행:
#   tsx watch server/index.ts  → Express API (localhost:3000)
#   vite                        → Vite dev server (localhost:5173)
```

`http://localhost:5173`으로 접속하면 Vite의 HMR이 동작한다. 코드 수정 시 전체 새로고침 없이 변경 사항이 즉시 반영된다. `/form_receive`로 향하는 API 요청은 Vite가 자동으로 `localhost:3000`으로 프록시한다.

### 빌드 결과

```bash
npm run build

vite v7.3.1 building client environment for production...
✓ 21 modules transformed.
../dist/index.html                  3.41 kB │ gzip:  1.59 kB
../dist/assets/index-BbL3fwjx.js  213.70 kB │ gzip: 38.21 kB
✓ built in 2.19s
```

21개 ES 모듈이 단일 JS 파일로 묶였다. gzip 기준 38KB.

---

## Before / After

| 항목 | 이전 | 이후 |
|------|------|------|
| script 태그 수 | 31개 | **7개** |
| 번들 크기 | 미번들 (개별 요청) | **213KB (gzip 38KB)** |
| dependencies 수 | 22개 | **4개** |
| 서버 DB 연결 | MySQL + Sequelize | **없음** |
| 인증 | 세션 기반 로그인 | **없음 (localStorage)** |
| TypeScript | 없음 | **점진적 적용 중** |
| HMR | 없음 | **Vite HMR** |
| 비동기 처리 | 콜백 + await 누락 | **async/await 일관 적용** |
| 컴파일 타임아웃 | 없음 | **컴파일 30초, 실행 10초** |

---

## 배운 것들

**비동기 코드에서 `await`를 빠뜨리면 생기는 일**

당시엔 `await`가 없어도 코드가 돌아가는 것처럼 보였다. 사실 DB 업데이트가 완료되기 전에 응답이 나가고 있었을 뿐이다. 대부분의 경우엔 타이밍이 맞아서 괜찮았고, 드물게 어긋날 때만 문제가 생겼다. 이런 버그는 발견하기도, 재현하기도 어렵다.

**전역 변수와 비동기의 조합은 예측하기 어렵다**

`stage` 변수가 XHR 응답 전에 참조되어 `undefined`가 되는 버그는, 오히려 의도치 않게 인트로를 건너뛰게 해서 게임이 "정상적으로" 보이게 만들었다. 버그가 버그를 숨기고 있었다. 로그를 찍어가며 추적하지 않으면 절대 모르는 종류의 문제다.

**파일 수가 아니라 역할이 분리되어야 한다**

31개 파일을 개별 로드하는 것도 문제지만, 진짜 문제는 어떤 파일이 전역 상태를 건드리는지 예측할 수 없다는 점이었다. Vite를 도입하면서 "이 파일은 전역을 제공한다", "이 파일은 모듈이다"를 폴더로 명시적으로 구분하니 훨씬 명확해졌다.

**리팩터링은 한 번에 다 하려 하면 안 된다**

Phase 1과 2를 나눈 게 옳았다. 백엔드 버그를 먼저 잡고, 그 위에서 빌드 시스템을 바꿨다. 만약 동시에 했다면 어느 쪽이 문제인지 추적하기 훨씬 어려웠을 것이다.

---

## 다음 계획 (Phase 3)

아직 남은 문제들이 있다.

- `DragAndDrop.js`의 14개 if-else → 배열 기반으로 교체
- 스테이지 파일 간 100줄 이상의 중복 코드 → `BaseStage` 추상 클래스 도입
- `Command.js`의 이벤트 리스너 누수 수정
- `Dialog.js` 1800줄 하드코딩 대사 → JSON 파일 분리
- JavaScript → TypeScript 전환 (파일별 점진적)

기반 공사가 끝났으니, 이제 본격적인 코드 품질 개선을 시작할 차례다.
