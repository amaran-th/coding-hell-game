// 스테이지 진행 상태를 localStorage로 관리
var stage = parseInt(localStorage.getItem('codingHell_stage') || '0');

class Stage extends Phaser.Scene {
    constructor(scene) {
        super(scene);
        scene.add.existing(this);
        console.log("Stage.js - 현재 스테이지:", stage);
    }

    create(scene) {}

    plus() {
        stage++;
        localStorage.setItem('codingHell_stage', stage);
        console.log("[스테이지 증가]", stage);
    }
}
