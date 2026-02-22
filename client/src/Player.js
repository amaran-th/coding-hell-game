import { PLAYER_SPEED, JUMP_VELOCITY } from './constants.js';

export default class Player {
    constructor(scene, x, y) {
        if (!scene.anims.exists('playerWalk')) {
            scene.anims.create({
                key: "playerWalk",
                frames: scene.anims.generateFrameNumbers('player', { start: 0, end: 3 }),
                frameRate: 7,
                repeat: -1
            });
        }
        this.player = scene.physics.add.sprite(x, y, 'player', 0);

        this.cursorsKeys = scene.input.keyboard.addKeys({
            up: Phaser.Input.Keyboard.KeyCodes.W,
            down: Phaser.Input.Keyboard.KeyCodes.S,
            left: Phaser.Input.Keyboard.KeyCodes.A,
            right: Phaser.Input.Keyboard.KeyCodes.D,
        });
    }

    update() {
        if (!this.playerPaused) {
            if (this.cursorsKeys.left.isDown) {
                this.player.setVelocityX(-PLAYER_SPEED);
                this.player.play("playerWalk", true);
            } else if (this.cursorsKeys.right.isDown) {
                this.player.setVelocityX(PLAYER_SPEED);
                this.player.play("playerWalk", true);
            } else {
                this.player.setFrame(1);
                this.player.setVelocityX(0);
            }

            if (this.player.body.velocity.x > 0) {
                this.player.setFlipX(false);
            } else if (this.player.body.velocity.x < 0) {
                this.player.setFlipX(true);
            }

            if (this.cursorsKeys.up.isDown && this.player.body.onFloor()) {
                this.player.setVelocityY(JUMP_VELOCITY);
            }
        } else {
            this.player.setFrame(1);
            this.player.setVelocityX(0);
        }
    }
}
