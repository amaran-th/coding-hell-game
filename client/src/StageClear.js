export default class StageClear extends Phaser.Scene {
    constructor(scene) {
        super("StageClear");

        this.npc3 = scene.add.image(150, 400, 'npc3').setOrigin(0, 0);
        this.npc3.setInteractive();

        this.npc3.on('pointerdown', () => {
            // 스테이지 진행 상태를 localStorage로 증가
            const current = parseInt(localStorage.getItem('codingHell_stage') || '0');
            localStorage.setItem('codingHell_stage', current + 1);
            console.log("Stage Clear! 현재 스테이지:", current + 1);
        });
    }
}
