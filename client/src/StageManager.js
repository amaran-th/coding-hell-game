import { gameState, advanceStage } from './gameState.js';

export default class StageManager {
    constructor(scene) {
        // 생성 시 현재 스테이지 로그
    }

    plus() {
        advanceStage();
    }
}
