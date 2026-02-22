import { compileCode } from './api.js';
import { DROP_ZONE_COUNT, PHONE_PANEL_OFFSET_X } from './constants.js';

var state = 0;
var code_text;
var tutorial_text;
var code_on = false;
var tutorial_on = false;
var app_on = false;
var control_on = 0;
var isclick = false;

export default class Command extends Phaser.GameObjects.Image {
    constructor(scene, map, name) {
        super(scene, map, name);

        scene.add.existing(this);

        /*** 카메라가 비추는 화면 변수 선언 ***/
        this.worldView = scene.cameras.main.worldView;

        /*** 명령창버튼 활성화 ***/
        this.entire_code_button = scene.add.image(20, 10, 'entire_code_button').setOrigin(0, 0);
        this.entire_code_button.setInteractive();

        /*** 명령창, 명령창 내용 미리 add해주기 ***/
        this.commandbox = scene.add.image(map.widthInPixels, 5, 'commandbox').setOrigin(0, 0);
        code_text = scene.add.text(map.widthInPixels, 75, scene.app_code_text, { font: "25px Arial", color: '#ffffff', wordWrap: { width: 340 } }).setOrigin(0, 0);

        /*** 컴파일버튼 활성화 ***/
        this.compile_button = scene.add.image(850, 425, 'compile_button').setOrigin(0, 0);
        var compile_button = this.compile_button;
        compile_button.setInteractive();
        compile_button.on('pointerover', function () {
            compile_button.setTint(0xc92b2b);
        });
        compile_button.on('pointerout', function () {
            compile_button.clearTint();
        });

        /*** 리셋버튼 활성화 ***/
        this.reset_button = scene.add.image(800, 450, 'reset_button');
        var reset_button = this.reset_button;
        reset_button.setInteractive();
        reset_button.on('pointerover', function () {
            reset_button.setTint(0x4A6BD6);
        });
        reset_button.on('pointerout', function () {
            reset_button.clearTint();
        });

        this.tutorial = scene.add.image(0, 0, "tutorial").setOrigin(0, 0);
        this.tutorial2 = scene.add.image(0, 0, "tutorial2").setOrigin(0, 0);
        this.tutorial.setVisible(false);
        this.tutorial2.setVisible(false);

        var content = [
            "비교 연산자",
            "==, >, <, >=, <=",
            "",
            "<<조건문의 종류>>",
            "if문, switch-case문",
            "",
            "if문 문법",
            "if( 조건식 ){",
            "   실행문;",
            "}",
            "",
            "<<반복문의 종류>>",
            "while문, for문",
            "",
            "while문 문법",
            "while( ①조건식 ){",
            "   ②실행문;",
            "}",
            "실행 순서",
            "①조건식을 평가합니다. 평가 결과가 true이면 ②실행문을 실행합니다.",
            "②실행문이 모두 실행되면 다시 ①조건식으로 되돌아가서 다시 검사합니다. ",
            "만약 ①조건식이 true라면 1,2번 순서를 다시 반복하고 아니면 while문을 종료합니다. ",
            "",
            "for문 문법",
            "for( ①초기화식; ②조건식; ④증감식){",
            "   ③실행문;",
            "}",
            "실행 순서",
            "①초기화식이 제일 먼저 실행됩니다. 그 뒤 ②조건식을 평가해서 true이면 ③실행문을 실행시키고 false이면 for문을 종료합니다. 만약 실행문이 실행되었다면 블록 내부의 ③실행문을 모두 실행시키고 ④증감식을 실행 시킨 뒤 다시 ②조건식을 평가하게 됩니다.",
            "",
            ""
        ];
        tutorial_text = scene.add.text(map.widthInPixels, 75, content, { font: "16px Arial", color: '#ffffff', wordWrap: { width: 340 } }).setOrigin(0, 0);

        /*** 폰 앱들 넣어주기 ***/
        var app_names = ['app_code', 'app_map', 'app_tutorial', 'app_control'];
        this.apps = [];
        for (var i = 0; i < app_names.length; i++) {
            const j = i;
            this.apps[j] = scene.add.image(map.widthInPixels, 80 + (parseInt(i / 2)) * 130, app_names[j]).setOrigin(0).setInteractive();
            this.apps[j].on('pointerup', function () {
                app_on = true;
                switch (j) {
                    case 0:
                        code_on = true;
                        scene.codeapp_onoff_state = 1;
                        break;
                    case 1:
                        app_on = false;
                        this.commandbox.setVisible(false);
                        for (var i = 0; i < this.apps.length; i++) {
                            this.apps[i].setVisible(false);
                        }
                        scene.codeapp_onoff_state = 0;
                        code_on = false;
                        tutorial_on = false;
                        code_text.setVisible(false);
                        this.compile_button.setVisible(false);
                        this.reset_button.setVisible(false);
                        tutorial_text.setVisible(false);
                        this.back_button.setVisible(false);
                        state = 0;

                        scene.scene.sleep(name);
                        scene.scene.run("minimap");
                        break;
                    case 2:
                        tutorial_on = true;
                        break;
                    case 3:
                        control_on = 1;
                        break;
                    default:
                        break;
                }
            }, this);
        }

        /*** 뒤로가기 버튼 ***/
        this.back_button = scene.add.image(map.widthInPixels, 538, 'back_button').setOrigin(0).setInteractive();
        this.back_button.on('pointerup', function () {
            scene.codeapp_onoff_state = 0;
            if (app_on == true) {
                app_on = false;
                code_on = false;
                tutorial_on = false;
                code_text.setVisible(false);
                this.compile_button.setVisible(false);
                this.reset_button.setVisible(false);
                tutorial_text.setVisible(false);
            }
        }, this);

        /*** 튜토리얼앱 드래그 할 수 있기위한 설정 ***/
        this.zone = scene.add.zone(map.widthInPixels, 75, 360, 450).setOrigin(0).setInteractive();
        this.graphics = scene.make.graphics();
        var mask = new Phaser.Display.Masks.GeometryMask(this, this.graphics);
        tutorial_text.setMask(mask);

        /*** 명령창 버튼: 열기/닫기 — constructor에서 1회만 등록 ***/
        this.entire_code_button.on('pointerdown', () => {
            if (state === 0) {
                this.commandbox.setVisible(true);
                state = 1;
            } else {
                this.commandbox.setVisible(false);
                for (var i = 0; i < this.apps.length; i++) {
                    this.apps[i].setVisible(false);
                }
                scene.codeapp_onoff_state = 0;
                code_on = false;
                tutorial_on = false;
                code_text.setVisible(false);
                this.compile_button.setVisible(false);
                this.reset_button.setVisible(false);
                tutorial_text.setVisible(false);
                this.back_button.setVisible(false);
                state = 0;
            }
        });

        /*** 컴파일 버튼 ***/
        this.compile_button.on('pointerdown', async () => {
            if (scene.contenttext !== '') {
                try {
                    const result = await compileCode(scene.contenttext);
                    if (result.result !== 'ok') {
                        scene.printerr(scene);
                    } else {
                        scene.out = result.output;
                        scene.complied(scene, scene.out);
                    }
                } catch (e) {
                    scene.printerr(scene);
                }
            } else {
                this.scene.tweens.add({
                    targets: code_text,
                    alpha: 0.2,
                    duration: 250,
                    ease: 'Power3',
                    yoyo: true
                });
            }
        });

        /*** 리셋버튼 ***/
        reset_button.on('pointerup', function () {
            var code_piece_reset_y = 130;
            for (var i = 0; i < scene.code_piece.codepiece_textObject_arr.length; i++) {
                scene.code_piece.codepiece_textObject_arr[i].x = scene.worldView.x + 15;
                scene.code_piece.codepiece_textObject_arr[i].y = code_piece_reset_y;
                code_piece_reset_y += 30;
            }

            if (scene.unique_code_piece != undefined) {
                this.reset_for_unique_codepiece(scene);
                if (scene.unique_code_piece.unique_code_piece_for_repetition_arr != undefined) this.reset_for_unique_codepiece_for_repetition(scene);
            }
            if (scene.code_piece != undefined) {
                if (scene.code_piece.code_piece_for_repetition_arr != undefined) this.reset_for_codepiece_for_repetition(scene);
            }

            // dropStates, codeZones 배열 리셋
            scene.dropStates = scene.dropStates || [];
            scene.codeZones = scene.codeZones || [];
            for (let i = 0; i < DROP_ZONE_COUNT; i++) {
                scene.dropStates[i] = 0;
                scene.codeZones[i] = undefined;
            }

            scene.reset_state = true;

            if (scene.concern_text != undefined) {
                scene.concern_text.setColor('#000000');
                scene.concern_text.setFontSize(14);
                scene.concern_text.x = scene.bubble.x + 20;
                scene.concern_text.y = scene.bubble.y - 87;
            }
        }, this);
    }

    update(scene) {
        code_text.setText(scene.app_code_text);

        /*** 화면 이동시 entire code button 따라가도록 설정 ***/
        this.entire_code_button.x = this.worldView.x + 5;

        /*** 버튼 클릭마다 명령창 띄웠다 없앴다 ***/
        for (var i = 0; i < this.apps.length; i++) {
            this.apps[i].visible = this.commandbox.visible;
        }
        this.back_button.visible = this.commandbox.visible;

        if (state == 0) {
            this.compile_button.setVisible(false);
            this.reset_button.setVisible(false);
        } else {
            this.commandbox.x = this.worldView.x + PHONE_PANEL_OFFSET_X;
            this.back_button.x = this.worldView.x + 980;
            this.compile_button.x = this.worldView.x + 850;
            this.reset_button.x = this.worldView.x + 800;

            for (var i = 0; i < this.apps.length; i++) {
                this.apps[i].x = this.worldView.x + 755 + (i % 2) * 170;
                this.apps[i].setVisible(true);
            }
            if (app_on === false) {
                for (var i = 0; i < this.apps.length; i++) {
                    this.apps[i].setVisible(true);
                }
                this.zone.x = this.worldView.x + 1000;
                tutorial_text.setVisible(false);
                code_text.setVisible(false);
                this.compile_button.setVisible(false);
                this.reset_button.setVisible(false);
            } else {
                if (code_on === true) {
                    for (var i = 0; i < this.apps.length; i++) {
                        this.apps[i].setVisible(false);
                    }
                    code_text.setVisible(true);
                    this.compile_button.setVisible(true);
                    this.reset_button.setVisible(true);
                    code_text.x = this.worldView.x + 750;
                } else if (tutorial_on === true) {
                    for (var i = 0; i < this.apps.length; i++) {
                        this.apps[i].setVisible(false);
                    }
                    tutorial_text.setVisible(true);
                    tutorial_text.x = this.worldView.x + 750;
                    this.graphics.fillRect(tutorial_text.x - 5, 75, 340, 430);
                    this.zone.x = tutorial_text.x - 5;
                    this.zone.on('pointermove', function (pointer) {
                        if (pointer.isDown) {
                            tutorial_text.y += (pointer.velocity.y / 2000);
                            tutorial_text.y = Phaser.Math.Clamp(tutorial_text.y, -400, 600);
                        }
                    });
                }
            }
        }

        if (control_on == 1 && isclick == false) {
            isclick = true;
            this.remove_phone(this);
            this.tutorial.setVisible(true);
            this.tutorial.setInteractive();
            this.tutorial.once("pointerdown", function () {
                control_on = 2;
                this.tutorial.setVisible(false);
                isclick = false;
            }, this);
        } else if (control_on == 2 && isclick == false) {
            isclick = true;
            this.tutorial2.setVisible(true);
            this.tutorial2.setInteractive();
            this.tutorial2.once("pointerdown", function () {
                this.tutorial2.setVisible(false);
                control_on = 0;
                isclick = false;
            }, this);
        }
    }

    remove_phone(scene) {
        this.commandbox.setVisible(false);
        for (var i = 0; i < this.apps.length; i++) {
            this.apps[i].setVisible(false);
        }
        scene.codeapp_onoff_state = 0;
        code_on = false;
        tutorial_on = false;
        code_text.setVisible(false);
        this.compile_button.setVisible(false);
        this.reset_button.setVisible(false);
        tutorial_text.setVisible(false);
        this.back_button.setVisible(false);
        state = 0;
    }

    reset_for_unique_codepiece(scene) {
        var unique_code_piece_reset_y = scene.unique_codepiece_y;
        for (var i = 0; i < scene.unique_code_piece.unique_codepiece_textObject_arr.length; i++) {
            scene.unique_code_piece.unique_codepiece_textObject_arr[i].x = scene.worldView.x + scene.unique_codepiece_x;
            scene.unique_code_piece.unique_codepiece_textObject_arr[i].y = unique_code_piece_reset_y;
            unique_code_piece_reset_y += 30;
        }
    }

    reset_for_unique_codepiece_for_repetition(scene) {
        for (var i = 0; i < scene.unique_code_piece.unique_code_piece_for_repetition_arr.length; i++) {
            scene.unique_code_piece.unique_code_piece_for_repetition_arr[i].x = scene.worldView.x + scene.unique_code_piece.repetition_code_piece_x;
            scene.unique_code_piece.unique_code_piece_for_repetition_arr[i].y = scene.unique_code_piece.repetition_code_piece_y;
        }
    }

    reset_for_codepiece_for_repetition(scene) {
        for (var i = 0; i < scene.code_piece.code_piece_for_repetition_arr.length; i++) {
            scene.code_piece.code_piece_for_repetition_arr[i].x = scene.worldView.x + scene.code_piece.repetition_code_piece_x;
            scene.code_piece.code_piece_for_repetition_arr[i].y = scene.code_piece.repetition_code_piece_y;
        }
    }
}

