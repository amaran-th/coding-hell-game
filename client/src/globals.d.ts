/**
 * 비모듈 스크립트(Start.js, MiniMap.js 등)에서 window 전역으로 제공되는
 * 클래스·변수들의 TypeScript 타입 선언.
 * Phase 3에서 ES 모듈로 전환되면 이 파일은 제거된다.
 */

// phaser.min.js → Phaser 전역
declare const Phaser: typeof import('phaser');

// Start.js → Start 씬 클래스 및 전역 변수
declare class Start extends Phaser.Scene {}
declare let stage: number;
declare let stagenum: number;
declare let playerX: number;
declare let username: string;
declare let codepiece_string_arr: string[];

// MiniMap.js → MiniMap 씬 클래스
declare class MiniMap extends Phaser.Scene {}

// CodePiece.js → CodePiece 클래스
declare class CodePiece {
  codepiece_textObject_arr: any[];
  code_piece_for_repetition_arr: any[];
  add_new_stage_codepiece(scene: any): void;
}

// UniqueCodepiece.js → UniqueCodepiece 클래스
declare class UniqueCodepiece {}

// Stage.js → Stage 클래스
declare class Stage extends Phaser.Scene {
  plus(): void;
}
