# Coding Hell Game — 리팩터링 계획서

> **작성 목적:** 어느 시점에서든 작업을 재개할 수 있도록, 현재 코드의 문제점과 단계별 개선 계획을 기록한다.
> 이 문서를 읽는 Claude는 바로 Phase 1부터 실행에 옮길 수 있어야 한다.

---

## 현재 프로젝트 개요

- **장르:** Phaser 3 기반 웹 게임 (C언어 교육용, 블록 코딩 드래그앤드롭)
- **목적:** 포트폴리오 / 학습
- **현재 스택:** Node.js + Express (JS) + Sequelize + MySQL + Phaser 3.55.2
- **목표 스택:** Node.js + Express (TypeScript) + Sequelize + MySQL + Phaser 3 + Vite

---

## 발견된 주요 문제 목록

### 백엔드 (`server/` 또는 현재 루트)

| 파일 | 문제 | 심각도 |
|------|------|--------|
| `index.js:26` | 세션 시크릿 `"pipi"` 하드코딩 | 🔴 Critical |
| `index.js:66,81` | GCC 컴파일 실행 타임아웃 없음, 파일 미삭제 | 🔴 Critical |
| `router/stage.js:14-20` | `User.update()` await 없음 → race condition | 🔴 Critical |
| `router/terminate.js:13-16` | `User.destroy()` await 없음 → race condition | 🔴 Critical |
| `router/login.js:58-66` | `findOne()` 결과 null 체크 없이 `.dataValues` 접근 → 크래시 | 🔴 Critical |
| `router/login.js:19` | 주석과 반대로 동작하는 조건문 (로직 버그) | 🟠 High |
| `models/user.js:20` | `id` 필드에 `unique: true` 없음 → 중복 ID 생성 가능 | 🟠 High |
| `router/register.js:12-27` | ID 중복 체크와 실제 생성 사이 race condition | 🟡 Medium |
| 전체 라우터 | try-catch 없거나 부실함 | 🟠 High |

### 프론트엔드 (`assets/js/`)

| 파일 | 문제 | 심각도 |
|------|------|--------|
| `Command.js:1-8` | 전역 변수 8개 (`state`, `code_text`, `code_on` 등) — 씬 전환 시 오염 | 🔴 Critical |
| `Command.js:299-309` | 매 프레임(`update()`) 이벤트 리스너 중복 등록 → 메모리 누수 | 🔴 Critical |
| `Dialog.js:26-31` | Dialog 생성 시마다 키 리스너 누적 | 🟠 High |
| `DragAndDrop.js:39-244` | 14개 드롭존을 if-else 14개로 처리 — 동일 로직 3곳 이상 중복 | 🟠 High |
| `CodePiece.js:29-52` | 드롭존 번호마다 개별 if 14개 반복 | 🟠 High |
| `Command.js:240-269` | `drop_state_1 = 0; drop_state_2 = 0; ...` 14줄 반복 | 🟠 High |
| `Player.js:1` | `extends Phaser.Scene` 인데 컴포넌트로 사용 (잘못된 상속) | 🟠 High |
| `Player.js:8-13` | 매 인스턴스마다 애니메이션 재생성 (중복 등록) | 🟡 Medium |
| `Dialog.js:165-1998` | 1800줄 하드코딩 대사 데이터 | 🟡 Medium |
| 스테이지 파일 전체 | 카메라 설정, 충돌 설정, 키 바인딩 100줄 이상 매 스테이지 반복 | 🟡 Medium |
| 전체 | 매직 넘버 50개 이상, 상수 없음 | 🟡 Medium |
| 전체 | `console.log` 디버그 출력 프로덕션 코드에 잔재 | 🟢 Low |

### 뷰 / 빌드

| 문제 | 설명 |
|------|------|
| 31개 `<script>` 태그 | `game.html`에서 개별 파일 로드 — 번들러 없음 |
| XHR 8곳 중복 | 동일한 XHR 보일러플레이트가 Stage.js, StageClear.js, MiniMap.js, Command.js 등에 분산 |
| 세션 로직 인라인 | `game.html` 내 `<script>` 태그에 세션 체크 로직 삽입 |
| 혼합 모듈 방식 | 일부는 `type="module"`, 일부는 기존 스크립트 (Start.js, MiniMap.js 등) |

---

## 목표 폴더 구조

```
coding-hell-game/
├── server/                        # 백엔드 (TypeScript)
│   ├── index.ts
│   ├── routes/
│   │   ├── auth.ts                # login, register, logout, terminate 통합
│   │   ├── stage.ts
│   │   └── compile.ts             # C 코드 컴파일 (index.js에서 분리)
│   ├── middleware/
│   │   ├── requireLogin.ts        # 로그인 확인 미들웨어
│   │   └── errorHandler.ts
│   └── models/
│       ├── index.ts
│       └── User.ts
├── client/                        # 프론트엔드 (Vite + TypeScript)
│   ├── src/
│   │   ├── main.ts                # Phaser 게임 진입점
│   │   ├── api.ts                 # 중앙화된 fetch 래퍼
│   │   ├── constants.ts           # 매직 넘버 → 상수
│   │   ├── scenes/
│   │   │   ├── BaseStage.ts       # 공통 스테이지 로직 추상 클래스 (NEW)
│   │   │   ├── StartScene.ts
│   │   │   ├── ZeroStage.ts
│   │   │   ├── MiniMap.ts
│   │   │   └── stages/
│   │   │       ├── FirstStage.ts  ~ SixthStage.ts
│   │   │       ├── Quiz.ts
│   │   │       └── Quiz2.ts
│   │   ├── game-objects/
│   │   │   ├── Player.ts
│   │   │   ├── Dialog.ts
│   │   │   ├── Command.ts
│   │   │   ├── DragAndDrop.ts
│   │   │   ├── CodePiece.ts
│   │   │   └── Inventory.ts
│   │   └── data/
│   │       └── dialogues/         # Dialog.js 대사 → JSON
│   │           ├── zero-stage.json
│   │           ├── stage1.json ~ stage6.json
│   ├── public/
│   │   ├── images/                # assets/images/ 이동
│   │   └── maps/                  # assets/*.json (Tiled 맵) 이동
│   └── index.html
├── .env                           # gitignored
├── .env.example
├── tsconfig.json
├── vite.config.ts
└── package.json
```

---

## Phase 1: 백엔드 버그 및 보안 수정

> **전제:** 폴더 구조는 아직 바꾸지 않는다. 현재 파일을 그대로 수정.

### 1-1. `dotenv` 도입

**설치:**
```bash
npm install dotenv
```

**`.env` 파일 생성 (gitignore에 추가 확인):**
```
SESSION_SECRET=여기에_긴_랜덤_문자열
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=비밀번호
DB_NAME=데이터베이스명
```

**`.env.example` 파일 생성 (커밋용 템플릿):**
```
SESSION_SECRET=
DB_HOST=localhost
DB_USER=
DB_PASSWORD=
DB_NAME=
```

**`index.js` 수정:**
```js
require('dotenv').config();
// secret: "pipi" → secret: process.env.SESSION_SECRET
```

**`models/index.js` 수정:**
```js
// config/config.json 읽는 부분 → process.env.DB_* 로 교체
```

---

### 1-2. Race Condition 수정 (await 추가)

**`router/stage.js`:**
```js
// 수정 전
User.update({ stage: req.session.stage + 1 }, { where: { id: req.session.uid }});
req.session.stage++;

// 수정 후
await User.update({ stage: req.session.stage + 1 }, { where: { id: req.session.uid }});
req.session.stage++;
```
→ `/` (increment)와 `/reset` 두 엔드포인트 모두 수정.

**`router/terminate.js`:**
```js
// 수정 전
User.destroy({ where: { id: req.session.uid }});
req.session.destroy();

// 수정 후
await User.destroy({ where: { id: req.session.uid }});
req.session.destroy();
```

**`router/login.js`:**
```js
// 수정 전 (await 없음)
User.findOne({ where: {id: id}}).then((result) => { ... });

// 수정 후
try {
  const result = await User.findOne({ where: { id } });
  if (!result) return res.redirect('/');   // null guard
  // 이후 result.dataValues 접근 안전
} catch(err) {
  next(err);
}
```

---

### 1-3. C 코드 컴파일 보호 (`index.js`)

```js
// 타임아웃 추가
const compile = spawn('gcc', ['test.c'], { timeout: 30000 });

// 실행 타임아웃 추가
const run = spawn('./a.out', [], { timeout: 10000 });

// 컴파일 완료 후 파일 삭제
compile.on('close', () => {
  fs.unlink('test.c', () => {});
  fs.unlink('a.out', () => {});
});
```

---

### 1-4. User 모델 수정 (`models/user.js`)

```js
id: {
  type: DataTypes.STRING(20),
  unique: true,    // ← 추가
  allowNull: false,
},
```

---

### 1-5. 전역 에러 핸들러 추가 (`index.js`)

```js
// 모든 라우터 등록 후 마지막에:
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal Server Error' });
});
```

---

## Phase 2: Vite + TypeScript 빌드 도입

> 이 단계부터 폴더 구조가 바뀐다.

### 2-1. 의존성 설치

```bash
npm install --save-dev vite typescript @types/node ts-node tsx
npm install --save-dev phaser  # 또는 타입만: @types/phaser (없으면 phaser 자체 타입 사용)
```

### 2-2. `vite.config.ts`

```ts
import { defineConfig } from 'vite';

export default defineConfig({
  root: 'client',
  publicDir: 'public',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
  },
  server: {
    proxy: {
      '/login': 'http://localhost:3000',
      '/register': 'http://localhost:3000',
      '/stage': 'http://localhost:3000',
      '/form_receive': 'http://localhost:3000',
      '/get_session': 'http://localhost:3000',
    }
  }
});
```

### 2-3. `package.json` 스크립트 업데이트

```json
{
  "scripts": {
    "dev:server": "tsx watch server/index.ts",
    "dev:client": "vite",
    "build": "vite build",
    "start": "node dist/server/index.js"
  }
}
```

### 2-4. 파일 이동 순서

1. `assets/js/` → `client/src/`
2. `assets/images/` → `client/public/images/`
3. `assets/*.json` (Tiled 맵) → `client/public/maps/`
4. `views/game.html` → `client/index.html` (script 태그 31개 제거, Vite 진입점으로 교체)
5. 백엔드 파일: `index.js` → `server/index.ts`, `router/` → `server/routes/`, `models/` → `server/models/`

### 2-5. `client/index.html` 최종 형태

```html
<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8" />
    <title>Coding Hell</title>
  </head>
  <body>
    <div id="game"></div>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
```

---

## Phase 3: 프론트엔드 아키텍처 정비

### 3-1. `api.ts` — XHR → Fetch 중앙화

```ts
// client/src/api.ts
export async function apiPost<T>(endpoint: string, body?: object): Promise<T> {
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}
```

**사용처 교체:** Stage.js, StageClear.js, MiniMap.js, Command.js, game.html 인라인 스크립트

---

### 3-2. `constants.ts` — 매직 넘버 제거

```ts
// client/src/constants.ts
export const GAME_WIDTH = 1100;
export const GAME_HEIGHT = 600;
export const DROP_ZONE_COUNT = 14;
export const COMPILE_TIMEOUT_MS = 30_000;

// UI 포지션
export const COMPILE_BUTTON_X = 850;
export const COMPILE_BUTTON_Y = 425;

// 애니메이션
export const FACE = {
  NEUTRAL: 0,
  HAPPY: 1,
  SAD: 4,
  ANGRY: 6,
} as const;
```

---

### 3-3. `BaseStage.ts` — 스테이지 공통 로직 추출

```ts
// client/src/scenes/BaseStage.ts
export abstract class BaseStage extends Phaser.Scene {
  protected player!: Player;
  protected map!: Phaser.Tilemaps.Tilemap;

  // 모든 스테이지에서 반복되는 보일러플레이트
  protected setupMap(mapKey: string, tilesetName: string): Phaser.Tilemaps.Tilemap { ... }
  protected setupCamera(): void { ... }
  protected setupCollisions(worldLayer: Phaser.Tilemaps.TilemapLayer): void { ... }
  protected setupKeys(): void { ... }

  // 각 스테이지가 구현
  abstract setupStage(): void;

  // 씬 종료 시 정리 (메모리 누수 방지)
  shutdown(): void {
    this.input.removeAllListeners();
    this.events.removeAllListeners();
  }
}
```

---

### 3-4. `DragAndDrop.ts` — if-else 14개 → 배열

```ts
// 수정 전 (3곳에서 반복)
if (dropZone.name == "1") { scene.code_zone_1 = gameObject._text; this.dropzone = 1; }
else if (dropZone.name == "2") { scene.code_zone_2 = gameObject._text; this.dropzone = 2; }
// ... × 14

// 수정 후
const idx = parseInt(dropZone.name);
scene.codeZones[idx] = (gameObject as any)._text;
this.activeDropzone = idx;
```

`drop_state_1 ~ drop_state_14` → `dropStates: boolean[]` 배열로 교체.

---

### 3-5. 이벤트 리스너 누수 수정

**`Command.ts` 핵심 수정:**
```ts
// 수정 전: update()에서 매 프레임 리스너 등록
update() {
  this.compile_button.on('pointerdown', () => { ... }); // ← 매 프레임!
}

// 수정 후: create()에서 한 번만
create() {
  this.compile_button.on('pointerdown', () => { ... }); // ← 1회
}
```

**모든 씬에 shutdown 추가:**
```ts
// 각 Stage 파일
shutdown() {
  super.shutdown();  // BaseStage.shutdown() 호출
  // 씬 고유 정리 작업
}
```

---

### 3-6. `Player.ts` 수정

```ts
// 수정 전
export default class Player extends Phaser.Scene { // ← 잘못된 상속
  constructor(scene, x, y) { super("Player"); ... }
}

// 수정 후
export default class Player {
  player: Phaser.Physics.Arcade.Sprite;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    // Phaser.Scene을 상속하지 않고, scene을 주입받아 사용
    if (!scene.anims.exists('playerWalk')) {  // 중복 생성 방지
      scene.anims.create({ key: 'playerWalk', ... });
    }
    this.player = scene.physics.add.sprite(x, y, 'player');
  }
}
```

---

## Phase 4: 대사 데이터 분리

`Dialog.ts`에서 1800줄 하드코딩 배열들을 JSON으로 추출.

**JSON 구조 예시 (`data/dialogues/stage1.json`):**
```json
{
  "intro": [
    { "type": "bubbleVisible", "value": true },
    { "type": "setFace", "value": "HAPPY" },
    { "type": "text", "value": "안녕하세요! C언어를 배워봅시다." },
    { "type": "wait" }
  ]
}
```

**`Dialog.ts`는 로딩 + 실행 로직만:**
```ts
class Dialog {
  async loadDialogue(stageName: string) {
    const data = await import(`../data/dialogues/${stageName}.json`);
    return data.default;
  }
}
```

---

## Phase 5: 정리

- `console.log` 전부 제거 (또는 `import.meta.env.DEV` 조건부)
- 주석 처리된 코드 블록 삭제 (DragAndDrop.js 247줄, CodePiece.js 등)
- `test.c`, `a.out` `.gitignore`에 추가 확인
- `README.md` 갱신: `.env.example` 기반 로컬 셋업 방법 기술

---

## 작업 재개 시 체크리스트

```
[x] Phase 1: 백엔드 버그/보안 수정          ← 완료
    [x] dotenv 도입, 시크릿 .env로 이동
    [x] race condition 수정 (await 추가)
    [x] C 컴파일 타임아웃 및 파일 삭제
    [x] User 모델 unique 제약
    [x] 전역 에러 핸들러

[x] Phase 2: Vite + TypeScript 도입         ← 완료
    [x] 의존성 설치
    [x] vite.config.ts 작성
    [x] 파일 구조 이동
    [x] game.html → client/index.html (script 태그 제거)

[x] Phase 3: 프론트엔드 아키텍처            ← 완료
    [x] gameState.ts (전역 변수 → 모듈)
    [x] api.ts (XHR → fetch)
    [x] constants.ts
    [x] BaseStage.ts 추상 클래스
    [x] DragAndDrop 배열 기반 리팩터링
    [x] 이벤트 리스너 누수 수정
    [x] Player.ts 상속 수정
    [x] 글로벌 스크립트 → ES 모듈 전환
        (StartScene.js, MiniMap.js, StageManager.js, CodePiece.js)
    [x] 모든 스테이지 파일 업데이트
        (ZeroStage, FirstStage~SixthStage, ThirdStage_0)
    [x] index.html script 태그 7개 → 2개

[x] Phase 4: 대사 데이터 분리                      ← 완료
    [x] dialogues/*.json 생성 (stage0~6, final 8개 파일)
    [x] Dialog.js 하드코딩 배열 제거 → JSON import + Object.assign

[x] Phase 5: 정리                                  ← 완료
    [x] console.log 제거 (132개, 15개 파일)
    [x] 주석 코드 삭제 (534줄, 11개 파일)
    [x] README.md 갱신

[x] Phase 3 잔여 (UniqueCodePiece ES 모듈 전환)  ← 완료
    [x] client/src/UniqueCodepiece.js 생성 (update() 배열 기반으로 재작성)
    [x] index.html UniqueCodepiece.js 전역 태그 제거
    [x] globals.d.ts UniqueCodePiece 선언 제거
```

---

## 실제 구현 내용 (Phase 1 ~ 3)

> 계획 대비 실제로 수행된 작업을 기록. 주요 변경사항 위주.

---

### Phase 1 — 백엔드 보안/버그 수정 (완료)

- `server/index.ts`: `require('dotenv').config()` 추가, `SESSION_SECRET` 환경변수화
- `server/routes/stage.ts`: `User.update()` / `User.destroy()` 앞에 `await` 추가
- `server/routes/login.ts`: `null` 가드 추가, try-catch 보강
- `server/index.ts`: GCC 컴파일·실행에 `timeout` 옵션 추가, 사후 파일 삭제(`fs.unlink`)
- `server/models/User.ts`: `id` 필드 `unique: true` 추가
- `server/index.ts`: 전역 에러 핸들러 미들웨어 추가

---

### Phase 2 — Vite + TypeScript 빌드 도입 (완료)

- `vite.config.ts` 생성: `root: 'client'`, 백엔드 프록시 설정
- `client/` 폴더 신설, `client/src/`, `client/public/` 구조화
- `assets/js/` → `client/src/` 이동
- `assets/images/` → `client/public/images/`, `assets/*.json` → `client/public/` 이동
- `views/game.html` → `client/index.html` (script 태그 31개 제거 후 Vite 진입점 적용)
- `client/src/main.js` 작성 (Phaser 게임 설정 + 씬 등록)
- `tsconfig.json` 작성 (strict, ES2020)
- `package.json` 스크립트: `dev:server`, `dev:client`, `build`, `start` 추가

---

### Phase 3 — 프론트엔드 아키텍처 정비 (완료)

#### 새로 생성된 파일

| 파일 | 역할 |
|------|------|
| `client/src/gameState.ts` | 전역 변수(`stage`, `stagenum`, `playerX`, `username`, `codepieceStringArr`) → 단일 모듈 |
| `client/src/api.ts` | `compileCode()` fetch 래퍼 (XHR 대체) |
| `client/src/constants.ts` | `PLAYER_SPEED`, `JUMP_VELOCITY`, `CODE_PIECE_FONT` 등 공통 상수 |
| `client/src/BaseStage.ts` | 모든 스테이지의 공통 필드/메서드 추상 클래스 |
| `client/src/StartScene.js` | `public/assets/js/Start.js` → ES 모듈 전환 |
| `client/src/MiniMap.js` | `public/assets/js/MiniMap.js` → ES 모듈 전환 |
| `client/src/StageManager.js` | `public/assets/js/Stage.js` → ES 모듈 전환 |
| `client/src/CodePiece.js` | `public/assets/js/CodePiece.js` → ES 모듈 전환 |

#### BaseStage.ts 핵심 필드 (모든 스테이지에서 공유)

```ts
dragAndDropZones: any[] = []        // draganddrop_1~N 대체
dropZoneOffsets: number[] = []      // dropzone_N_x 대체
dropStates: number[] = []           // drop_state_N 대체
codeZones: (string|undefined)[] = [] // code_zone_N 대체
codeapp_onoff_state: number = 0
app_code_text: string = ''
contenttext: string = ''
out: string = ''
```

#### DragAndDrop.js — if-else 14개 → 배열 인덱스

```js
// 수정 전: 14개 if-else 블록
if (dropZone.name == "1") { scene.code_zone_1 = ...; this.dropzone = 1; }
else if (dropZone.name == "2") { scene.code_zone_2 = ...; this.dropzone = 2; }
// ... × 14

// 수정 후: 인덱스 하나로
const idx = parseInt(dropZone.name) - 1;
scene.codeZones[idx] = gameObject._text;
this.dropzone = idx;
```

`setTimeout` → `scene.time.delayedCall` 교체 (Phaser 씬 라이프사이클과 연동)

#### Command.js — 이벤트 리스너 누수 수정

```js
// 수정 전: update()에서 매 프레임 등록
update() { this.entire_code_button.on('pointerdown', () => { ... }); }

// 수정 후: constructor에서 1회 등록 + state 변수로 토글
constructor(...) {
  this.entire_code_button.on('pointerdown', () => {
    if (state === 0) { ...; state = 1; }
    else { ...; state = 0; }
  });
}
```

#### Inventory.js — 이벤트 리스너 누수 수정 + 루프

```js
// update()에서 매 프레임 등록하던 것 → create()에서 1회
this.inventory_button.on('pointerdown', () => {
  scene.invenIn = !scene.invenIn;
  this.inventoryBody.y = scene.invenIn ? 120 : 600;
});

// 14개 if → 루프
for (let i = 0; i < (scene.dragAndDropZones?.length ?? 0); i++) {
  if (scene.dragAndDropZones[i]) scene.dragAndDropZones[i].onoffwithcommand(scene, scene.invenIn);
}
```

#### Player.js — 잘못된 상속 수정

```js
// 수정 전
export default class Player extends Phaser.Scene { constructor(...) { super("Player"); } }

// 수정 후
export default class Player { constructor(scene, x, y) { ... } }
```

#### Command.js — XHR → api.ts의 compileCode()

```js
// 수정 전: 20줄 XHR 보일러플레이트
const xhr = new XMLHttpRequest();
xhr.open('POST', '/form_receive');
...

// 수정 후
import { compileCode } from './api.js';
const result = await compileCode(code);
```

#### ThirdStage_0.js — XHR 스테이지 동기화 제거

`update_stage()` 메서드 전체 삭제. `gameState.stage`가 항상 최신 상태이므로 서버 폴링 불필요.

#### 각 스테이지 파일 변경 요약

| 파일 | 주요 변경 |
|------|-----------|
| `ZeroStage.js` | `stage` 전역 → `gameState.stage`, `StageManager` import |
| `FirstStage.js` | `BaseStage` 상속, `StageManager` import, `gameState` 전환 |
| `SecondStage.js` | `BaseStage` 상속, `dragAndDropZones[]` 배열, `gameState` 전환 |
| `ThirdStage.js` | `BaseStage` 상속, `reset_before_mission()` 루프화, `gameState` 전환 |
| `ThirdStage_0.js` | `StageManager` import, `gameState` 전환, XHR `update_stage()` 삭제 |
| `FourthStage.js` | `BaseStage` 상속, 3개 드롭존 배열화, `gameState` 전환 |
| `FifthStage.js` | `BaseStage` 상속, 8개 드롭존 배열화, `gameState` 전환 |
| `SixthStage.js` | `BaseStage` 상속, `CodePiece` import, `gameState` 전환 |

#### index.html — script 태그 정리

```html
<!-- 수정 전: 7개 전역 태그 -->
<script src="/assets/js/phaser.min.js"></script>
<script src="/assets/js/Start.js"></script>
<script src="/assets/js/MiniMap.js"></script>
<script src="/assets/js/Stage.js"></script>
<script src="/assets/js/CodePiece.js"></script>
<script src="/assets/js/UniqueCodepiece.js"></script>
<script type="module" src="/src/main.js"></script>

<!-- 수정 후: 2개 -->
<script src="/assets/js/phaser.min.js"></script>
<script type="module" src="/src/main.js"></script>
```

#### 삭제된 파일

- `client/public/assets/js/Start.js`
- `client/public/assets/js/MiniMap.js`
- `client/public/assets/js/Stage.js`
- `client/public/assets/js/CodePiece.js`

#### 빌드 결과

```
✓ 29 modules transformed.
✓ built in 496ms
```

---

### Phase 3 잔여 — UniqueCodePiece ES 모듈 전환 (완료)

- `client/src/UniqueCodepiece.js` 생성: `update()`를 `scene.dragAndDropZones[]`, `scene.codeZones[]`, `scene.dropZoneOffsets[]` 기반으로 재작성
- `FourthStage.js`, `FifthStage.js`에 `import UniqueCodePiece from '../UniqueCodepiece.js'` 추가
- `index.html`에서 `UniqueCodepiece.js` 전역 태그 제거 → script 태그 2개로 정리
- `globals.d.ts`에서 `UniqueCodePiece` 전역 선언 제거

---

## 참고: 현재 파일별 라인 수 (주요 파일)

| 파일 | 라인 수 | 비고 |
|------|---------|------|
| `Dialog.js` | ~2000 | 1800줄이 하드코딩 대사 |
| `assets/js/stages/SecondStage.js` | 1695 | 가장 큰 스테이지 파일 |
| `assets/js/stages/FifthStage.js` | 1533 | |
| `assets/js/stages/FourthStage.js` | 1226 | |
| `Command.js` | ~400 | |
| `DragAndDrop.js` | ~400 | 247줄 주석 코드 포함 |
| `assets/js/Start.js` | ~200 | 에셋 프리로드 |
