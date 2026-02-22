import { gameState } from './gameState.js';
import { CODE_PIECE_FONT, CODE_PIECE_COLOR, CODE_PIECE_Y_START, CODE_PIECE_Y_GAP } from './constants.js';

export default class CodePiece extends Phaser.GameObjects.Text {
    constructor(scene) {
        super(scene);
        scene.add.existing(this);

        this.codepiece_textObject_arr = [];
        this.codepiece_textObject_y = CODE_PIECE_Y_START;
        this.stored_codepiece_count = 0;

        const arr = gameState.codepieceStringArr;
        for (var i = 0; i < arr.length; i++) {
            this.codepiece_textObject_arr[i] = scene.add.text(15, this.codepiece_textObject_y, arr[i], { font: CODE_PIECE_FONT, fill: CODE_PIECE_COLOR }).setInteractive();
            scene.input.setDraggable(this.codepiece_textObject_arr[i]);
            this.codepiece_textObject_y += CODE_PIECE_Y_GAP;
            this.stored_codepiece_count = i;
        }
    }

    update(scene) {
        if (scene.worldView.x === this.preworldview_x) return;

        const zones = scene.dragAndDropZones || [];
        const offsets = scene.dropZoneOffsets || [];
        const codeZones = scene.codeZones || [];

        for (var i = 0; i < this.codepiece_textObject_arr.length; i++) {
            const piece = this.codepiece_textObject_arr[i];
            let moved = false;
            for (let z = 0; z < zones.length; z++) {
                if (!zones[z]) continue;
                const expectedX = zones[z].x - (zones[z].width / 2) + 5;
                if (codeZones[z] === piece._text && piece.x === expectedX) {
                    piece.x = scene.worldView.x + offsets[z] - (zones[z].width / 2) + 5;
                    moved = true;
                }
            }
            if (!moved && piece.x < scene.worldView.x + 160) {
                piece.x = scene.worldView.x + 15;
            }
        }

        if (this.code_piece_for_repetition_arr != undefined) {
            for (var i = 0; i < this.code_piece_for_repetition_arr.length; i++) {
                const piece = this.code_piece_for_repetition_arr[i];
                let moved = false;
                for (let z = 0; z < zones.length; z++) {
                    if (!zones[z]) continue;
                    const expectedX = zones[z].x - (zones[z].width / 2) + 5;
                    if (codeZones[z] === piece._text && piece.x === expectedX) {
                        piece.x = scene.worldView.x + offsets[z] - (zones[z].width / 2) + 5;
                        moved = true;
                    }
                }
                if (!moved && piece.x < scene.worldView.x + 160) {
                    piece.x = scene.worldView.x + 15;
                }
            }
        }

        this.preworldview_x = scene.worldView.x;
    }

    code_piece_for_repetition(scene, repetition_code, x, y, num) {
        this.code_piece_for_repetition_arr = [];
        this.repetition_code_piece_x = x;
        this.repetition_code_piece_y = y;
        for (var i = 0; i < num; i++) {
            this.code_piece_for_repetition_arr[i] = scene.add.text(x, y, repetition_code, { font: CODE_PIECE_FONT, fill: CODE_PIECE_COLOR }).setInteractive();
            scene.input.setDraggable(this.code_piece_for_repetition_arr[i]);
        }
    }

    onoffwithcommand(scene) {
        const phoneX = scene.worldView.x + 715;
        if (scene.codeapp_onoff_state) {
            if (!scene.invenIn) {
                for (var i = 0; i < this.codepiece_textObject_arr.length; i++) {
                    this.codepiece_textObject_arr[i].setVisible(this.codepiece_textObject_arr[i].x > phoneX);
                }
                if (this.code_piece_for_repetition_arr != undefined) {
                    for (var i = 0; i < this.code_piece_for_repetition_arr.length; i++) {
                        this.code_piece_for_repetition_arr[i].setVisible(this.code_piece_for_repetition_arr[i].x > phoneX);
                    }
                }
            } else {
                for (var i = 0; i < this.codepiece_textObject_arr.length; i++) {
                    this.codepiece_textObject_arr[i].setVisible(true);
                }
                if (this.code_piece_for_repetition_arr != undefined) {
                    for (var i = 0; i < this.code_piece_for_repetition_arr.length; i++) {
                        this.code_piece_for_repetition_arr[i].setVisible(true);
                    }
                }
            }
        } else {
            if (!scene.invenIn) {
                for (var i = 0; i < this.codepiece_textObject_arr.length; i++) {
                    this.codepiece_textObject_arr[i].setVisible(false);
                }
                if (this.code_piece_for_repetition_arr != undefined) {
                    for (var i = 0; i < this.code_piece_for_repetition_arr.length; i++) {
                        this.code_piece_for_repetition_arr[i].setVisible(false);
                    }
                }
            } else {
                for (var i = 0; i < this.codepiece_textObject_arr.length; i++) {
                    this.codepiece_textObject_arr[i].setVisible(this.codepiece_textObject_arr[i].x <= phoneX);
                }
                if (this.code_piece_for_repetition_arr != undefined) {
                    for (var i = 0; i < this.code_piece_for_repetition_arr.length; i++) {
                        this.code_piece_for_repetition_arr[i].setVisible(this.code_piece_for_repetition_arr[i].x <= phoneX);
                    }
                }
            }
        }
    }

    add_new_stage_codepiece(scene) {
        const arr = gameState.codepieceStringArr;
        var new_codepiece_start_count = this.stored_codepiece_count === 0 ? 0 : this.stored_codepiece_count + 1;
        for (var i = new_codepiece_start_count; i < arr.length; i++) {
            this.codepiece_textObject_arr[i] = scene.add.text(scene.worldView.x + 15, this.codepiece_textObject_y, arr[i], { font: CODE_PIECE_FONT, fill: CODE_PIECE_COLOR }).setInteractive();
            scene.input.setDraggable(this.codepiece_textObject_arr[i]);
            this.codepiece_textObject_y += CODE_PIECE_Y_GAP;
            this.stored_codepiece_count += 1;
        }
    }
}
