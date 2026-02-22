export default class inventory {
    create(scene) {
        /*** 카메라가 비추는 화면 변수 선언 ***/
        this.worldView = scene.cameras.main.worldView;

        /** 인벤창 만들기 **/
        this.inventory_button = scene.add.image(5, 560, 'inventory_button').setOrigin(0, 0);
        this.inventory_button.setInteractive();

        this.inventory = scene.add.graphics();
        this.inventory.lineStyle(3, 0xFFB569, 1);
        this.inventory.fillStyle(0xFCE5CD, 1);

        this.inventoryBody = this.inventory.fillRoundedRect(5, 0, 150, 440, 10).strokeRoundedRect(5, 0, 150, 440, 10);
        this.inventoryBody.y = 600;

        this.invenText = scene.add.text(10, 565, 'Inventory', {
            fontSize: '25px',
            fontFamily: ' Courier',
            color: '#FFB569'
        }).setOrigin(0, 0);

        // 인벤토리 버튼: create()에서 1회만 등록
        this.inventory_button.on('pointerdown', () => {
            scene.invenIn = !scene.invenIn;
            this.inventoryBody.y = scene.invenIn ? 120 : 600;

            if (!scene.invenIn && this.exclamationIsReal) {
                this.exclamation.destroy();
                this.exclamationIsReal = false;
            }
        });
    }

    update(scene) {
        this.inventory_button.x = this.worldView.x + 5;
        this.invenText.x = this.worldView.x + 10;
        this.inventoryBody.x = this.worldView.x;

        // dragAndDropZones 배열로 일괄 처리
        const zones = scene.dragAndDropZones;
        if (zones) {
            for (let i = 0; i < zones.length; i++) {
                if (zones[i] !== undefined) zones[i].onoffwithcommand(scene);
            }
        }
        if (scene.code_piece != undefined) scene.code_piece.onoffwithcommand(scene);
    }

    invenSave(scene, itemName) {
        if (!scene.invenIn) {
            this.exclamation = scene.add.text(this.worldView.x + 140, 540, '!', { font: "30px Arial Black", fill: "#ff0000" });
            this.exclamationIsReal = true;
        }
    }
}
