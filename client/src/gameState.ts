/**
 * 게임 전체에서 공유되는 mutable 상태.
 * 기존 Start.js/Stage.js 전역변수(stage, stagenum, playerX, username, codepiece_string_arr)를 통합.
 */

const _savedPieces = localStorage.getItem('codingHell_codepieces');

export const gameState = {
  stage: parseInt(localStorage.getItem('codingHell_stage') || '0'),
  stagenum: 0,
  playerX: 0,
  username: localStorage.getItem('codingHell_nickname') || 'AAA',
  /** 획득한 코드 조각 목록 — localStorage에 영구 저장 */
  codepieceStringArr: (_savedPieces ? JSON.parse(_savedPieces) : []) as string[],
};

export function advanceStage(): void {
  gameState.stage++;
  localStorage.setItem('codingHell_stage', String(gameState.stage));
}

/** 코드 조각 획득: 중복 없이 추가하고 localStorage에 저장 */
export function addCodePiece(piece: string): void {
  if (!gameState.codepieceStringArr.includes(piece)) {
    gameState.codepieceStringArr.push(piece);
    localStorage.setItem('codingHell_codepieces', JSON.stringify(gameState.codepieceStringArr));
  }
}

/** 새 게임 시작 시 코드 조각 초기화 */
export function resetCodePieces(): void {
  gameState.codepieceStringArr = [];
  localStorage.removeItem('codingHell_codepieces');
}
