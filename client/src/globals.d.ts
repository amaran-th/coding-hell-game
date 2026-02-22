/**
 * 비모듈 스크립트에서 window 전역으로 제공되는 타입 선언.
 * UniqueCodepiece.js만 아직 전역으로 로드됨 (Phase 3 미완료 부분).
 */

// phaser.min.js → Phaser 전역
declare const Phaser: typeof import('phaser');

// UniqueCodepiece.js → UniqueCodepiece 클래스 (전역)
declare class UniqueCodePiece {
  constructor(scene: any, x: number, y: number);
  update(scene: any): void;
  onoffwithcommand(scene: any, invenIn: boolean): void;
  reset_unique_codepiece_position(scene: any): void;
  unique_code_piece_for_repetition(scene: any, code: string, x: number, y: number, num: number): void;
  delete_unique_codepiece(): void;
}
