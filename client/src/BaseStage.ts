import StageManager from './StageManager.js';
import Dialog from './Dialog.js';
import Player from './Player.js';
import Command from './Command.js';

/**
 * 모든 메인 스테이지(FirstStage~SixthStage)의 공통 기반 클래스.
 * 보일러플레이트(tilemap 생성, 카메라, 충돌, 공통 객체 초기화)를 추출.
 * Quiz, Quiz2, ZeroStage는 구조가 달라 제외.
 */
export default abstract class BaseStage extends Phaser.Scene {
    protected player!: Player;
    protected worldLayer!: Phaser.Tilemaps.TilemapLayer;
    protected worldView!: Phaser.Geom.Rectangle;
    protected keyX!: Phaser.Input.Keyboard.Key;
    protected isstage!: StageManager;
    protected dialog!: Dialog;
    protected command!: Command;

    /**
     * 타일맵 생성 및 레이어 반환.
     */
    protected setupTilemap(
        mapKey: string,
        tilesetName: string,
        tilesetKey: string,
        layerName: string
    ): Phaser.Tilemaps.Tilemap {
        const map = this.make.tilemap({ key: mapKey });
        const tileset = map.addTilesetImage(tilesetName, tilesetKey);
        this.worldLayer = map.createLayer(layerName, tileset, 0, 0) as Phaser.Tilemaps.TilemapLayer;
        return map;
    }

    /**
     * 카메라를 플레이어에 바인딩하고 데드존 설정.
     */
    protected setupCamera(map: Phaser.Tilemaps.Tilemap, deadzoneDivisor = 16): void {
        this.cameras.main.startFollow(this.player.player);
        this.cameras.main.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
        this.cameras.main.setDeadzone(map.widthInPixels / deadzoneDivisor, map.heightInPixels);
        this.worldView = this.cameras.main.worldView as unknown as Phaser.Geom.Rectangle;
    }

    /**
     * worldLayer과 플레이어의 충돌 설정.
     * extraColliders: 추가로 worldLayer과 충돌시킬 physics object 배열.
     */
    protected setupPhysics(extraColliders: Phaser.Physics.Arcade.Sprite[] = []): void {
        this.worldLayer.setCollisionByProperty({ collides: true });
        this.physics.add.collider(this.player.player, this.worldLayer);
        for (const obj of extraColliders) {
            this.physics.add.collider(obj, this.worldLayer);
        }
    }

    /**
     * 공통 게임 오브젝트 초기화 (StageManager, Dialog, 키 바인딩).
     */
    protected setupCommon(): void {
        this.isstage = new StageManager(this);
        this.dialog = new Dialog(this);
        this.keyX = this.input.keyboard!.addKey('X');
    }

    /**
     * Command(핸드폰) 초기화.
     */
    protected setupCommand(map: Phaser.Tilemaps.Tilemap, sceneName: string): void {
        this.codeapp_onoff_state = 0;
        this.command = new Command(this, map, sceneName);
    }

    // command/draganddrop이 scene 프로퍼티로 접근하므로 선언
    codeapp_onoff_state: number = 0;
    dragAndDropZones: any[] = [];
    dropZoneOffsets: number[] = [];
    dropStates: number[] = [];
    codeZones: (string | undefined)[] = [];
    app_code_text: string = '';
    contenttext: string = '';
    out: string = '';
}
