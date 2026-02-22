import { gameState } from './gameState.js';

export default class MiniMap extends Phaser.Scene {
    constructor() {
        super("minimap");
    }

    preload() {}

    create() {
        const stage = gameState.stage;

        var background = this.add.image(0, 0, "map_background").setOrigin(0, 0);
        var stage_1 = this.add.image(80, 70, "stage_1_button").setOrigin(0, 0);
        var stage_2 = this.add.image(350, 70, "stage_2_button").setOrigin(0, 0);
        var stage_3 = this.add.image(620, 50, "stage_3_button").setOrigin(0, 0);
        var stage_4 = this.add.image(850, 280, "stage_4_button").setOrigin(0, 0);
        var stage_5 = this.add.image(560, 350, "stage_5_button").setOrigin(0, 0);
        var stage_6 = this.add.image(260, 340, "stage_6_button").setOrigin(0, 0);
        var back_button = this.add.image(50, 550, "back_map").setOrigin(0, 1);

        var link_1 = this.add.image(0, 0, "link_1").setOrigin(0, 0);
        var link_2 = this.add.image(0, 0, "link_2").setOrigin(0, 0);
        var link_3 = this.add.image(0, 0, "link_3").setOrigin(0, 0);
        var link_4 = this.add.image(0, 0, "link_4").setOrigin(0, 0);
        var link_5 = this.add.image(0, 0, "link_5").setOrigin(0, 0);

        back_button.setInteractive();
        stage_1.setInteractive();
        stage_2.setInteractive();
        stage_3.setInteractive();
        stage_4.setInteractive();
        stage_5.setInteractive();
        stage_6.setInteractive();

        stage_1.setVisible(false);
        stage_2.setVisible(false);
        stage_3.setVisible(false);
        stage_4.setVisible(false);
        stage_5.setVisible(false);
        stage_6.setVisible(false);

        link_1.setVisible(false);
        link_2.setVisible(false);
        link_3.setVisible(false);
        link_4.setVisible(false);
        link_5.setVisible(false);

        if (stage >= 2) { stage_1.setVisible(true); }
        if (stage >= 4) { stage_2.setVisible(true); link_1.setVisible(true); }
        if (stage >= 6) { stage_3.setVisible(true); link_2.setVisible(true); }
        if (stage >= 8) { stage_4.setVisible(true); link_3.setVisible(true); }
        if (stage >= 10) { stage_5.setVisible(true); link_4.setVisible(true); }
        if (stage >= 13) { stage_6.setVisible(true); link_5.setVisible(true); }

        const hideAll = () => {
            background.setVisible(false);
            back_button.setVisible(false);
            [stage_1, stage_2, stage_3, stage_4, stage_5, stage_6].forEach(s => s.setVisible(false));
            [link_1, link_2, link_3, link_4, link_5].forEach(l => l.setVisible(false));
        };

        stage_1.once("pointerdown", function () { hideAll(); this.scene.stop('minimap'); this.scene.run('zero_stage'); }, this);
        stage_2.once("pointerdown", function () { hideAll(); this.scene.stop('minimap'); this.scene.run('second_stage'); }, this);
        stage_3.once("pointerdown", function () { hideAll(); this.scene.stop('minimap'); this.scene.run('third_stage_0'); }, this);
        stage_4.once("pointerdown", function () { hideAll(); this.scene.stop('minimap'); this.scene.run('fourth_stage'); }, this);
        stage_5.once("pointerdown", function () { hideAll(); this.scene.stop('minimap'); this.scene.run('fifth_stage'); }, this);
        stage_6.once("pointerdown", function () { hideAll(); this.scene.stop('minimap'); this.scene.run('sixth_stage'); }, this);

        back_button.on("pointerdown", function () {
            hideAll();
            const stagenum = gameState.stagenum;
            const destinations = {
                0: 'zero_stage', 1: 'first_stage', 2: 'second_stage',
                3: 'third_stage', 3.1: 'third_stage_0', 4: 'fourth_stage',
                5: 'fifth_stage', 6: 'sixth_stage',
            };
            const dest = destinations[stagenum] || 'zero_stage';
            this.scene.stop('minimap');
            this.scene.run(dest);
        }, this);
    }

    update() {}

    playerOnTile() {}
}
