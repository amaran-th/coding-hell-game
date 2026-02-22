export default class DragAndDrop extends Phaser.GameObjects.Zone {
    constructor(scene, x, y, width, height) {
        super(scene, x, y, width, height);
        scene.add.existing(this);

        /*** 드래그앤드랍 ***/
        this.graphics = scene.add.graphics();
        var graphics = this.graphics;
        this.graphics.lineStyle(2, 0x7e80a7);
        this.graphics.strokeRect(x - width / 2, y - height / 2, width, height);

        // 드래그 하려고 선택한 거 맨 위로 올림
        scene.input.on('dragstart', function (pointer, gameObject) {
            scene.children.bringToTop(gameObject);
            gameObject.setTint(0xf9cb9c);
        }, scene);

        // 드래그해서 가는 동작
        scene.input.on('drag', function (pointer, gameObject, dragX, dragY) {
            gameObject.x = dragX;
            gameObject.y = dragY;
            gameObject.setTint(0xf9cb9c);
        });

        // 드랍 영역 안에 들어가면 영역 색 변환
        scene.input.on('dragenter', function (pointer, gameObject, dropZone) {
            graphics.clear();
            graphics.lineStyle(2, 0x00ffff);
            graphics.strokeRect(x - width / 2, y - height / 2, width, height);
        });

        // 영역 벗어났을 때 원래 색으로
        scene.input.on('dragleave', function (pointer, gameObject, dropZone) {
            graphics.clear();
            graphics.lineStyle(2, 0x7e80a7);
            graphics.strokeRect(x - width / 2, y - height / 2, width, height);
        });

        // 드랍: 14개 if-else → 배열 인덱스
        scene.input.on('drop', function (pointer, gameObject, dropZone) {
            gameObject.x = dropZone.x - dropZone.width / 2 + 5;
            gameObject.y = dropZone.y - dropZone.height / 2 - 3;

            const idx = parseInt(dropZone.name) - 1;
            if (!scene.codeZones) scene.codeZones = [];
            scene.codeZones[idx] = gameObject._text;
            this.dropzone = idx;
        });

        // 드랍 위치가 아니면 원래 자리로 + 색 조정
        scene.input.on('dragend', function (pointer, gameObject, dropped) {
            gameObject.clearTint();
            const idx = this.dropzone;
            if (idx !== undefined && idx >= 0) {
                if (!scene.dropStates) scene.dropStates = [];
                if (!dropped || scene.dropStates[idx]) {
                    gameObject.x = gameObject.input.dragStartX;
                    gameObject.y = gameObject.input.dragStartY;
                }
                scene.time.delayedCall(1000, () => {
                    if (!scene.dropStates) scene.dropStates = [];
                    scene.dropStates[idx] = 1;
                });
            } else {
                gameObject.x = gameObject.input.dragStartX;
                gameObject.y = gameObject.input.dragStartY;
            }

            graphics.clear();
            graphics.lineStyle(2, 0x7e80a7);
            graphics.strokeRect(x - width / 2, y - height / 2, width, height);
        });
    }

    update(scene) {
        // dragAndDropZones 배열로 일괄 위치 업데이트
        const zones = scene.dragAndDropZones;
        const offsets = scene.dropZoneOffsets;
        if (zones) {
            for (let i = 0; i < zones.length; i++) {
                if (zones[i] !== undefined && offsets) {
                    zones[i].x = scene.worldView.x + offsets[i];
                }
            }
        }
        this.graphics.x = scene.worldView.x;
    }

    onoffwithcommand(scene) {
        if (scene.codeapp_onoff_state) {
            this.graphics.setVisible(true);
        } else {
            this.graphics.setVisible(false);
        }
    }

    reset_before_mission(scene) {
        this.graphics.destroy();

        if (!scene.dropStates) scene.dropStates = [];
        if (!scene.codeZones) scene.codeZones = [];
        for (let i = 0; i < 14; i++) {
            scene.dropStates[i] = 0;
            scene.codeZones[i] = undefined;
        }
    }
}
