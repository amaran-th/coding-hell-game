import { gameState, resetCodePieces } from './gameState.js';

export default class Start extends Phaser.Scene {
    constructor() {
        super("startGame");
        this.i = 0;
    }

    preload() {
        this.load.image("bubble", "./assets/images/bubble.png");
        this.load.image("bubble2", "./assets/images/bubble2.png");

        /*** 시작화면 image 로드 ***/
        this.load.image("title_menu", "./assets/images/menu/title_menu.png");
        this.load.spritesheet('logo', './assets/images/menu/logo.png', { frameWidth: 1100, frameHeight: 290 });
        this.load.spritesheet('start', './assets/images/menu/start.png', { frameWidth: 320, frameHeight: 267 });
        this.load.spritesheet('load', './assets/images/menu/load.png', { frameWidth: 306.6, frameHeight: 320 });

        /*** command 관련 image 로드 ***/
        this.load.image("entire_code_button", "./assets/images/command/entire_code_button.png");
        this.load.image("commandbox", "./assets/images/command/commandbox.png");
        this.load.image("compile_button", "./assets/images/command/execute_button.png");
        this.load.image("map_button", "./assets/images/command/map_button.png");
        this.load.image("tutorial", "./assets/images/tutorial.png");
        this.load.image("tutorial2", "./assets/images/tutorial2.png");

        this.load.image("tiles", "./assets/images/map.png");
        this.load.spritesheet('player', './assets/images/heroin.png', { frameWidth: 80, frameHeight: 140 });

        /** 텍스트 박스에 사용하는 플러그인 rexUI preload **/
        this.load.scenePlugin({
            key: 'rexuiplugin',
            url: 'https://raw.githubusercontent.com/rexrainbow/phaser3-rex-notes/master/dist/rexuiplugin.min.js',
            sceneKey: 'rexUI'
        });
        this.load.image('nextPage', 'https://raw.githubusercontent.com/rexrainbow/phaser3-rex-notes/master/assets/images/arrow-down-left.png');

        /** 순차진행에 필요한 플러그인 **/
        this.load.plugin('rexsequenceplugin', 'https://raw.githubusercontent.com/rexrainbow/phaser3-rex-notes/master/dist/rexsequenceplugin.min.js', true);

        /*** inventory 관련 image 로드 ***/
        this.load.image("inventory_button", "./assets/images/inventory_button.png");

        /*** textbox 이미지 로드***/
        this.load.image('textbox', "./assets/images/textbox.png");

        /** 플레이어 얼굴 이미지 로드 **/
        this.load.spritesheet('face', './assets/images/face.png', { frameWidth: 134, frameHeight: 130 });

        this.load.image('quest_box', "./assets/images/quest_box.png");
        this.load.image('help_icon', "./assets/images/help.png");
        this.load.image('help_box', "./assets/images/help_box.png");
        this.load.image('help_box2', "./assets/images/help_box2.png");

        /*** minibox 관련 image 로드 ***/
        this.load.image("minibox", "./assets/images/command/mini_commandbox.png");

        /** 아이템 이미지 로드 **/
        this.load.image("item", "./assets/images/item.png");
        this.load.image("itemGet", "./assets/images/itemget.png");

        /**휴대폰, npc 로드 */
        this.load.spritesheet("phone", "./assets/images/phone.png", { frameWidth: 100, frameHeight: 100 });
        this.load.image("table", "./assets/images/table.png");
        this.load.image("myphone", "./assets/images/myphone.png");
        this.load.image("npc3", "./assets/images/npc/npc3.png");

        /*** 휴대폰 앱 로드 ***/
        this.load.image("app_code", "./assets/images/app_code.png");
        this.load.image("app_map", "./assets/images/app_map.png");
        this.load.image("app_tutorial", "./assets/images/app_tutorial.png");
        this.load.image("app_control", "./assets/images/app_control.png");

        /*** 뒤로가기 버튼 로드 ***/
        this.load.image("back_button", "./assets/images/back_button.png");
        this.load.image("back_button_on", "./assets/images/back_button_on.png");

        this.load.image("reset_button", "./assets/images/reset_button.png");

        /** 미니맵 이미지 로드 **/
        this.load.image("map_background", "./assets/images/map/minimap.png");
        this.load.image("stage_1_button", "./assets/images/map/stage_1.png");
        this.load.image("stage_2_button", "./assets/images/map/stage_2.png");
        this.load.image("stage_3_button", "./assets/images/map/stage_3.png");
        this.load.image("stage_4_button", "./assets/images/map/stage_4.png");
        this.load.image("stage_5_button", "./assets/images/map/stage_5.png");
        this.load.image("stage_6_button", "./assets/images/map/stage_6.png");
        this.load.image("link_1", "./assets/images/map/link_1.png");
        this.load.image("link_2", "./assets/images/map/link_2.png");
        this.load.image("link_3", "./assets/images/map/link_3.png");
        this.load.image("link_4", "./assets/images/map/link_4.png");
        this.load.image("link_5", "./assets/images/map/link_5.png");
        this.load.image("back_map", "./assets/images/map/back_button.png");

        /** 불타는 배경 로드 **/
        this.load.spritesheet('fireBackground', './assets/images/fireBackground.png', { frameWidth: 1100, frameHeight: 552 });

        /** 도서관 불빛 로드 **/
        this.load.spritesheet('librarylight', './assets/images/stage5/librarylight.png', { frameWidth: 102, frameHeight: 100 });

        /** 느낌표 말풍선 로드 **/
        this.load.spritesheet('exp_exclam', './assets/images/exp_exclam.png', { frameWidth: 55, frameHeight: 50 });

        this.load.image("tutorial_text", "./assets/images/tutorial_text.png");
        this.load.image("stage1_text", "./assets/images/stage1_text.png");
        this.load.image("stage2_text", "./assets/images/stage2_text.png");
        this.load.image("stage3_text", "./assets/images/stage3_text.png");
        this.load.image("stage4_text", "./assets/images/stage4_text.png");
        this.load.image("stage5_text", "./assets/images/stage5_text.png");
        this.load.image("stage6_text", "./assets/images/stage6_text.png");

        this.load.image("house", "./assets/images/house.png");
        this.load.spritesheet('npc_devil', './assets/images/npc/npc3.png', { frameWidth: 79, frameHeight: 140 });
        this.load.image("locked", "./assets/images/commandbox_locked.png");
        this.load.image('unlocked', './assets/images/commandbox_unlocked.png');

        this.load.image("stage2_tiles", "./assets/images/stage2/map_stage2.png");
        this.load.image("npc7", "./assets/images/npc/npc7.png");
        this.load.image("npc6", "./assets/images/npc/npc6.png");
        this.load.spritesheet('npc_cold', './assets/images/stage2/npc_cold.png', { frameWidth: 65, frameHeight: 128 });
        this.load.image("cafe", "./assets/images/stage2/cafe.png");
        this.load.image('temperature2', './assets/images/stage2/temperature2.png');
        this.load.spritesheet("temperature", "./assets/images/stage2/temperature.png", { frameWidth: 214, frameHeight: 125 });
        this.load.spritesheet("waterWball", "./assets/images/stage2/waterWball.png", { frameWidth: 200, frameHeight: 200 });
        this.load.spritesheet("water", "./assets/images/stage2/water.png", { frameWidth: 200, frameHeight: 200 });
        this.load.spritesheet("cry", "./assets/images/stage2/cry.png", { frameWidth: 125, frameHeight: 75 });

        this.load.image("npc_chef", "./assets/images/npc/npc1.png");
        this.load.image("npc_chef2", "./assets/images/stage3/npc_0.png");
        this.load.image("stage3_tiles", "./assets/images/stage3/map_stage3.png");
        this.load.image("bread", "./assets/images/stage3/bread.png");
        this.load.image("full_bread", "./assets/images/stage3/full_bread.png");
        this.load.image("oven", "./assets/images/stage3/oven.png");
        this.load.image("oven_open", "./assets/images/stage3/oven_open.png");

        this.load.image('wall', './assets/images/stage4/wall.png');
        this.load.spritesheet('npc_devil2', './assets/images/npc/npc8.png', { frameWidth: 79, frameHeight: 140 });
        this.load.spritesheet('npc9', './assets/images/npc/npc9.png', { frameWidth: 81, frameHeight: 95 });
        this.load.spritesheet('door', './assets/images/stage4/door.png', { frameWidth: 400, frameHeight: 500 });

        this.load.image("library_desk", "./assets/images/stage5/desk.png");
        this.load.spritesheet('librarian1', './assets/images/stage5/librarian1.png', { frameWidth: 100, frameHeight: 120 });
        this.load.spritesheet('student', './assets/images/stage5/student.png', { frameWidth: 90, frameHeight: 140 });
        this.load.image("library_membership", "./assets/images/stage5/membership.png");
        this.load.image("tests_paper", "./assets/images/stage5/tests_paper.png");

        this.load.image("librarian2", "./assets/images/stage6/librarian2.png");
        this.load.image("OX_O", "./assets/images/stage6/OX_O.png");
        this.load.image("OX_X", "./assets/images/stage6/OX_X.png");
        this.load.image("page1", "./assets/images/stage6/bookPage1.png");
        this.load.image("page2", "./assets/images/stage6/bookPage2.png");
        this.load.image("page3", "./assets/images/stage6/bookPage3.png");
        this.load.image("books", "./assets/images/stage6/books.png");
        this.load.image("bookswhy", "./assets/images/stage6/bookswhy.png");
        this.load.image("sadari", "./assets/images/stage6/sadari.png");
        this.load.image("indexQuiz", "./assets/images/stage6/indexQuiz.png");
        this.load.image("quiz11", "./assets/images/stage6/quiz11.png");
        this.load.image("quiz12", "./assets/images/stage6/quiz12.png");
        this.load.image("quiz13", "./assets/images/stage6/quiz13.png");
        this.load.image("quiz14", "./assets/images/stage6/quiz14.png");
        this.load.image("quiz15", "./assets/images/stage6/quiz15.png");
        this.load.image("quiz21", "./assets/images/stage6/quiz21.png");
        this.load.image("quiz22", "./assets/images/stage6/quiz22.png");
        this.load.image("quiz23", "./assets/images/stage6/quiz23.png");
        this.load.image("quiz24", "./assets/images/stage6/quiz24.png");
        this.load.image("quiz25", "./assets/images/stage6/quiz25.png");

        this.load.image("standing_student", "./assets/images/npc/npc4_student.png");
        this.load.image("stage_clear", "./assets/images/stage_clear.png");

        this.load.spritesheet('dev', './assets/images/npc/dev.png', { frameWidth: 80, frameHeight: 135 });
        this.load.spritesheet('dev2', './assets/images/npc/dev2.png', { frameWidth: 100, frameHeight: 130 });
        this.load.spritesheet('dev3', './assets/images/npc/dev3.png', { frameWidth: 92, frameHeight: 127 });
    }

    create() {
        this.anims.create({ key: "logo", frames: this.anims.generateFrameNumbers('logo', { start: 0, end: 2 }), frameRate: 3, repeat: -1 });
        this.anims.create({ key: "start", frames: this.anims.generateFrameNumbers('start', { start: 0, end: 2 }), frameRate: 2, repeat: -1 });
        this.anims.create({ key: "load", frames: this.anims.generateFrameNumbers('load', { start: 0, end: 1 }), frameRate: 3, repeat: -1 });

        var title = this.add.sprite(0, 10, 'logo').setOrigin(0, 0);
        this.NEW_GAME_button = this.add.sprite(180, 600, 'start').setOrigin(0, 1).setInteractive();
        this.CONTINUE_button = this.add.sprite(550, 600, 'load').setOrigin(0, 1).setInteractive();

        title.play('logo');
        this.NEW_GAME_button.play('start');
        this.CONTINUE_button.play('load');

        this.NEW_GAME_button.on('pointerover', function () { this.anims.stop(); this.setFrame(3); });
        this.CONTINUE_button.on('pointerover', function () { this.anims.stop(); this.setFrame(2); });
        this.NEW_GAME_button.on('pointerout', function () { this.play('start'); });
        this.CONTINUE_button.on('pointerout', function () { this.play('load'); });

        // 튜토리얼 이미지는 create()에서 미리 만들어두고 숨겨둠
        this._tutorial = this.add.image(0, 0, "tutorial").setOrigin(0, 0).setVisible(false).setInteractive();
        this._tutorial2 = this.add.image(0, 0, "tutorial2").setOrigin(0, 0).setVisible(false).setInteractive();
        this.isnewgame = 0;

        this.NEW_GAME_button.once("pointerup", function () {
            // 새 게임: localStorage 스테이지 + 코드 조각 리셋
            gameState.stage = 0;
            localStorage.setItem('codingHell_stage', '0');
            resetCodePieces();
            this.isnewgame = 1;
            this._tutorial.setVisible(true);
        }, this);

        this.CONTINUE_button.once("pointerup", function () {
            this.scene.start("zero_stage");
        }, this);

        this._tutorial.once("pointerdown", function () {
            this.isnewgame = 2;
            this._tutorial.setVisible(false);
            this._tutorial2.setVisible(true);
        }, this);

        this._tutorial2.once("pointerdown", function () {
            this.scene.start("zero_stage");
        }, this);
    }

    update() {}
}
