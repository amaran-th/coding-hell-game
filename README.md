# Coding Hell Game

C언어 문법을 블록 코딩 드래그앤드롭으로 배우는 웹 게임.

## 요구 사항

- Node.js 20+
- GCC (C 코드 컴파일용)

## 로컬 실행

```bash
# 1. 의존성 설치
npm install

# 2. 환경변수 설정
cp .env.example .env
# .env 파일을 열어 PORT 등 필요한 값 입력

# 3. 개발 서버 실행 (백엔드 + 프론트엔드 동시)
npm run dev
```

- 프론트엔드: http://localhost:5173 (Vite dev server)
- 백엔드: http://localhost:3000 (Express)

## 빌드 & 프로덕션 실행

```bash
npm run build       # Vite로 client/ 빌드 → dist/
npm run preview     # Express가 dist/ 서빙
```

## 스크립트

| 명령어 | 설명 |
|--------|------|
| `npm run dev` | 백엔드 + 프론트엔드 동시 실행 |
| `npm run dev:server` | 백엔드만 실행 (tsx watch) |
| `npm run dev:client` | 프론트엔드만 실행 (Vite) |
| `npm run build` | 프로덕션 빌드 |
| `npm run preview` | 빌드 결과물로 서버 실행 |

## 스택

- **백엔드:** Node.js + Express (TypeScript)
- **프론트엔드:** Phaser 3 + Vite
- **C 코드 실행:** 서버에서 GCC로 컴파일 후 결과 반환
