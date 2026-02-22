# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# 개발 (터미널 두 개 필요, 또는 단일 명령)
npm run dev           # Express(3000) + Vite(5173) 동시 실행
npm run dev:server    # Express API 서버만 (포트 3000)
npm run dev:client    # Vite 프론트엔드 서버만 (포트 5173)

# 빌드 / 프리뷰
npm run build         # Vite 프로덕션 빌드 → dist/
npm run preview       # 빌드 결과물 프리뷰 (Express가 dist/ 서빙)
```

> **Node 버전 주의:** Vite 7은 Node 20.19+ 또는 22.12+ 필요. `nvm use 24` 후 실행.

개발 중 접속: **http://localhost:5173** (Vite dev server, HMR 지원)
`/form_receive` API 요청은 Vite가 자동으로 localhost:3000으로 프록시.

## Setup Requirements

GCC가 설치되어 있어야 C 코드 컴파일 기능이 동작합니다.

## Architecture

**Coding Hell**은 C언어 교육용 웹 게임. 블록 코딩 드래그앤드롭으로 C 문법을 학습합니다.

### 폴더 구조

```
client/                        # 프론트엔드 (Vite)
├── src/                       # ES 모듈 파일 (Vite가 번들링)
│   ├── main.js                # Phaser 게임 진입점 (씬 등록 + 게임 생성)
│   ├── globals.d.ts           # 전역 변수 TypeScript 타입 선언
│   ├── Dialog.js / Command.js / Player.js / DragAndDrop.js / ...
│   └── stages/                # 각 스테이지 씬
├── public/assets/             # 정적 자산 (Vite가 그대로 서빙)
│   ├── images/                # 게임 스프라이트·배경
│   ├── *.json                 # Tiled 타일맵
│   └── js/                   # 비모듈 전역 스크립트 (Vite가 번들링 안 함)
│       ├── phaser.min.js      # Phaser 3.55.2 (전역 Phaser 객체 제공)
│       ├── Start.js           # 타이틀 씬 + 전역 변수 선언
│       ├── MiniMap.js         # 미니맵 씬
│       ├── Stage.js           # 스테이지 상태 (localStorage)
│       ├── CodePiece.js       # 코드 조각 클래스
│       └── UniqueCodepiece.js
└── index.html                 # 진입 HTML (script 태그 7개)

server/
└── index.ts                   # Express API 서버 (TypeScript)

dist/                          # Vite 빌드 결과물 (gitignored)
vite.config.ts                 # Vite 설정
tsconfig.json                  # TypeScript 설정 (allowJs: true)
```

### 스택

- **백엔드:** Node.js + Express (TypeScript, `tsx`로 실행)
- **프론트엔드:** Phaser 3 + Vite + TypeScript (점진적 적용 중, allowJs: true)
- **인증:** 없음 — 닉네임·진행상태는 `localStorage`

### 핵심 아키텍처: 전역 스크립트 vs ES 모듈

| 방식 | 파일 위치 | 특징 |
|------|-----------|------|
| **비모듈 전역** | `client/public/assets/js/` | Vite가 건드리지 않음. `Phaser`, `Start`, `Stage` 등을 `window` 전역으로 제공 |
| **ES 모듈** | `client/src/` | Vite가 단일 번들로 묶음. `import/export` 사용 |

`client/index.html`의 비모듈 `<script>` 태그는 Vite 번들보다 먼저 로드되어야 함 — **순서 변경 금지**

### 스테이지 진행 상태

- `localStorage.getItem('codingHell_stage')` — 현재 스테이지 번호
- `Stage.plus()` — localStorage + 전역 `stage` 변수 동시 업데이트
- `MiniMap.create()` — localStorage에서 읽어 미니맵 언락 결정

### C 코드 컴파일 흐름

```
프론트엔드 POST /form_receive { code }
  → server/index.ts
  → _compile_{timestamp}.c 생성 → gcc 컴파일 (30초 타임아웃)
  → 실행 (10초 타임아웃) → JSON 반환 → 임시 파일 자동 삭제
```

### Phaser 씬 등록 순서 (client/src/main.js)

```js
scene: [Start, TestScene, ZeroStage, MiniMap, FirstStage, Quiz,
        SecondStage, ThirdStage, FourthStage, Quiz2, FifthStage,
        SixthStage, Select, ThirdStage_0]
```

`Start`, `MiniMap`은 전역 클래스 (비모듈). 나머지는 ES 모듈로 임포트.
