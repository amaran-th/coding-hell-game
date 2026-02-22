import TestScene from "./TestScene.js";

import stage0Data from "./data/dialogues/stage0.json";
import stage1Data from "./data/dialogues/stage1.json";
import stage2Data from "./data/dialogues/stage2.json";
import stage3Data from "./data/dialogues/stage3.json";
import stage4Data from "./data/dialogues/stage4.json";
import stage5Data from "./data/dialogues/stage5.json";
import stage6Data from "./data/dialogues/stage6.json";
import finalData from "./data/dialogues/final.json";

const COLOR_PRIMARY = 0xffffff; //안쪽
const COLOR_LIGHT = 0xC3C3C3; //바깥 선

export default class Dialog extends Phaser.Events.EventEmitter {
  constructor(scene) {
      super();

      this.scene = scene;
      //this.myConsole = scene.add.text(100, 100, '');

      //this['loadTextbox'] = this.loadTextbox;
      this['place'] = this.place;
      this['placeAbovePlayer'] = this.placeAbovePlayer;
      this['wait-click'] = this.waitClick;
      this['wait-time'] = this.waitTime;
      this['console'] = this.consoleOut;
      this['visible'] = this.visible;
      this['bubbleVisible'] = this.bubbleVisible;
      this['setFace'] = this.setFace;
      this['setExtraFace'] = this.setFaceact;
      this.testScene = new TestScene();
      Object.assign(this, stage0Data, stage1Data, stage2Data, stage3Data, stage4Data, stage5Data, stage6Data, finalData);

      this.keyX = this.scene.input.keyboard.addKey('X');

      this.keyX.on('down', () => {
        this.complete();
     }); //x키 입력 가능하게 함!!
  
  }
  

loadTextbox(scene) { //현재 장면을 가져와야함
    this.scene = scene;

       
    this.textBox = scene.add.image(0,400,'textbox').setOrigin(0,0);
    this.script = scene.add.text(this.textBox.x + 200, this.textBox.y +50, '', {
        fontFamily: 'Arial', 
         fill: '#000000',
         fontSize: '30px', 
         wordWrap: { width: 450, useAdvancedWrap: true }
        }).setOrigin(0,0);

    this.playerFace = scene.add.sprite(this.script.x + 600 ,this.script.y+50, 'face', 0);

    }

loadbubblebox(scene) {
    //this.click = true;

      this.scene = scene; //이거 없으면 callback 함수들이 this.scene을 못읽음
      this.textBox = scene.add.image(0,0,'bubble').setOrigin(0,0);
      this.script = scene.add.text(this.textBox.x + 2.5, this.textBox.y +2.5, '', {
           fontFamily: 'Arial Black',
           fontSize: '15px',
           color: '#000000', //글자색 
           wordWrap: { width: 100, height:60, useAdvancedWrap: true },
           boundsAlignH: "center",
           boundsAlignV: "middle"
          }).setOrigin(0.5)
  }

bubbleVisible(visible){
  this.textBox.setVisible(visible);
  this.script.setVisible(visible);

}

visible(visible) {
    this.textBox.setVisible(visible);
    this.script.setVisible(visible);
    this.playerFace.setVisible(visible);
}
  
  consoleOut(msg) {
  }

  place(x,y) {
      var worldView = this.scene.cameras.main.worldView;
      this.textBox.x = worldView.x+x;
      this.textBox.y = worldView.y+y;
      this.script.x = worldView.x+x+200;
      this.script.y = worldView.y+y+50;
      this.playerFace.x = worldView.x+x+800;
      this.playerFace.y = worldView.y+y+100;

  }
  // callbacks
  print(msg) {
      //this.click = true; 
      //항상 웨잇클릭 뒤에 print를 사용한다고 가정
      //(제일 처음으로 쓰는 print는 loadbox 함수에서 this.click = true가 선언돼 있어서 상관x)
      this.script.setText(msg);
      // return undefined to run next command
  }

  waitClick() {
    
      //this.scene.input.once('pointerup', this.complete, this);
      return this;  // return eventEmitter to pause the sequence
  }

  waitTime(delay) {
      this.scene.time.delayedCall(delay * 1000, this.complete, [], this);
      return this;  // return eventEmitter to pause the sequence
  }

  complete() {
      this.emit('complete');  // resume sequence
  }

  setFace(i) {
    this.playerFace.setFrame(i);
  }

  placeAbovePlayer(y) {
    this.textBox.x = playerX-70;
    this.textBox.y = y;
    this.script.x = playerX-70 + 71.5;
    this.script.y = y + 33.5;
  }


}


/** 참고용으로 남겨둠, 사용안함**/
class Dialog2 extends Phaser.Scene {

  constructor() {
      super({
          key: 'squencial'
      })
  }

  preload() {
      this.load.image('nextPage', 'https://raw.githubusercontent.com/rexrainbow/phaser3-rex-notes/master/assets/images/arrow-down-left.png');
  }

  create() {
      
  }

  update() {}
}
