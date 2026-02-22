export default class UniqueCodePiece extends Phaser.GameObjects.Text {
    constructor(scene, x, y) {
        super(scene, x, y);

        this.unique_codepiece_x = x;
        scene.add.existing(this);

        this.unique_codepiece_textObject_arr = [];
        this.unique_codepiece_textObject_y = y;
        this.unique_codepiece_reset_y = y;

        for (var i = 0; i < scene.unique_codepiece_string_arr.length; i++) {
            this.unique_codepiece_textObject_arr[i] = scene.add.text(
                this.unique_codepiece_x,
                this.unique_codepiece_textObject_y,
                scene.unique_codepiece_string_arr[i],
                { font: "25px Arial Black", fill: "#f9cb9c" }
            ).setInteractive();
            scene.input.setDraggable(this.unique_codepiece_textObject_arr[i]);
            this.unique_codepiece_textObject_y += 30;
        }
    }

    update(scene) {
        if (scene.worldView.x === this.preworldview_x) return;

        const zones = scene.dragAndDropZones || [];
        const offsets = scene.dropZoneOffsets || [];
        const codeZones = scene.codeZones || [];

        for (var i = 0; i < this.unique_codepiece_textObject_arr.length; i++) {
            const piece = this.unique_codepiece_textObject_arr[i];
            let moved = false;
            for (let j = 0; j < zones.length; j++) {
                if (!zones[j]) continue;
                const expectedX = zones[j].x - (zones[j].width / 2) + 5;
                if (codeZones[j] === piece._text && piece.x === expectedX) {
                    piece.x = scene.worldView.x + offsets[j] - (zones[j].width / 2) + 5;
                    moved = true;
                }
            }
            if (!moved && piece.x < scene.worldView.x + this.unique_codepiece_x + 150) {
                piece.x = scene.worldView.x + this.unique_codepiece_x;
            }
        }

        if (this.unique_code_piece_for_repetition_arr != undefined) {
            for (var i = 0; i < this.unique_code_piece_for_repetition_arr.length; i++) {
                const piece = this.unique_code_piece_for_repetition_arr[i];
                let moved = false;
                for (let j = 0; j < zones.length; j++) {
                    if (!zones[j]) continue;
                    const expectedX = zones[j].x - (zones[j].width / 2) + 5;
                    if (codeZones[j] === piece._text && piece.x === expectedX) {
                        piece.x = scene.worldView.x + offsets[j] - (zones[j].width / 2) + 5;
                        moved = true;
                    }
                }
                if (!moved && piece.x < scene.worldView.x + this.unique_codepiece_x + 150) {
                    piece.x = scene.worldView.x + this.repetition_code_piece_x;
                }
            }
        }

        this.preworldview_x = scene.worldView.x;
    }

    unique_code_piece_for_repetition(scene, repetition_code, x, y, num) {
        this.unique_code_piece_for_repetition_arr = [];
        this.repetition_code_piece_x = x;
        this.repetition_code_piece_y = y;
        for (var i = 0; i < num; i++) {
            this.unique_code_piece_for_repetition_arr[i] = scene.add.text(
                x, y, repetition_code,
                { font: "25px Arial Black", fill: "#f9cb9c" }
            ).setInteractive();
            scene.input.setDraggable(this.unique_code_piece_for_repetition_arr[i]);
        }
    }

    onoffwithcommand(scene, followthing) {
        const phoneX = scene.worldView.x + 715;
        if (scene.codeapp_onoff_state) {
            if (!followthing) {
                for (var i = 0; i < this.unique_codepiece_textObject_arr.length; i++) {
                    this.unique_codepiece_textObject_arr[i].setVisible(
                        this.unique_codepiece_textObject_arr[i].x > phoneX
                    );
                }
                if (this.unique_code_piece_for_repetition_arr != undefined) {
                    for (var i = 0; i < this.unique_code_piece_for_repetition_arr.length; i++) {
                        this.unique_code_piece_for_repetition_arr[i].setVisible(
                            this.unique_code_piece_for_repetition_arr[i].x > phoneX
                        );
                    }
                }
            } else {
                for (var i = 0; i < this.unique_codepiece_textObject_arr.length; i++) {
                    this.unique_codepiece_textObject_arr[i].setVisible(true);
                }
                if (this.unique_code_piece_for_repetition_arr != undefined) {
                    for (var i = 0; i < this.unique_code_piece_for_repetition_arr.length; i++) {
                        this.unique_code_piece_for_repetition_arr[i].setVisible(true);
                    }
                }
            }
        } else {
            if (!followthing) {
                for (var i = 0; i < this.unique_codepiece_textObject_arr.length; i++) {
                    this.unique_codepiece_textObject_arr[i].setVisible(false);
                }
                if (this.unique_code_piece_for_repetition_arr != undefined) {
                    for (var i = 0; i < this.unique_code_piece_for_repetition_arr.length; i++) {
                        this.unique_code_piece_for_repetition_arr[i].setVisible(false);
                    }
                }
            } else {
                for (var i = 0; i < this.unique_codepiece_textObject_arr.length; i++) {
                    this.unique_codepiece_textObject_arr[i].setVisible(
                        this.unique_codepiece_textObject_arr[i].x <= phoneX
                    );
                }
                if (this.unique_code_piece_for_repetition_arr != undefined) {
                    for (var i = 0; i < this.unique_code_piece_for_repetition_arr.length; i++) {
                        this.unique_code_piece_for_repetition_arr[i].setVisible(
                            this.unique_code_piece_for_repetition_arr[i].x <= phoneX
                        );
                    }
                }
            }
        }
    }

    reset_unique_codepiece_position(scene) {
        var y = this.unique_codepiece_reset_y;
        for (var i = 0; i < this.unique_codepiece_textObject_arr.length; i++) {
            this.unique_codepiece_textObject_arr[i].x = scene.worldView.x + this.unique_codepiece_x;
            this.unique_codepiece_textObject_arr[i].y = y;
            y += 30;
        }
        if (this.unique_code_piece_for_repetition_arr != undefined) {
            for (var i = 0; i < this.unique_code_piece_for_repetition_arr.length; i++) {
                this.unique_code_piece_for_repetition_arr[i].x = scene.worldView.x + this.repetition_code_piece_x;
                this.unique_code_piece_for_repetition_arr[i].y = this.repetition_code_piece_y;
            }
        }
    }

    delete_unique_codepiece() {
        for (var i = 0; i < this.unique_codepiece_textObject_arr.length; i++) {
            this.unique_codepiece_textObject_arr[i].destroy();
        }
        if (this.unique_code_piece_for_repetition_arr != undefined) {
            for (var i = 0; i < this.unique_code_piece_for_repetition_arr.length; i++) {
                this.unique_code_piece_for_repetition_arr[i].destroy();
            }
        }
    }
}
