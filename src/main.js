import Phaser from 'phaser';
import './style.css';

const W = 960, H = 540;
const saved = (key, fallback) => {
  try { return localStorage.getItem(key) || fallback; } catch { return fallback; }
};

class MenuScene extends Phaser.Scene {
  constructor() { super('Menu'); }
  create() {
    this.cameras.main.setBackgroundColor('#090817');
    this.add.rectangle(W/2, H/2, W, H, 0x090817);
    for (let i=0;i<65;i++) {
      const x=Phaser.Math.Between(0,W), y=Phaser.Math.Between(0,H);
      this.add.circle(x,y,Phaser.Math.Between(1,2),0xb8a7ff,Phaser.Math.FloatBetween(.25,.8));
    }
    this.add.circle(760,150,92,0x30235f,.55);
    this.add.circle(760,150,70,0x090817);
    this.add.circle(785,135,69,0x9b70ff,.18);
    this.add.text(W/2,105,'ECLIPSE',{fontFamily:'Georgia,serif',fontSize:'76px',color:'#f2eaff',fontStyle:'bold'}).setOrigin(.5);
    this.add.text(W/2,164,'O ÚLTIMO GUARDIÃO',{fontFamily:'Arial',fontSize:'22px',color:'#bda7ff',letterSpacing:7}).setOrigin(.5);
    this.add.text(W/2,230,'Quando a luz enfraquece, uma antiga força desperta.',{fontSize:'17px',color:'#c8c1dc'}).setOrigin(.5);
    this.makeButton(W/2,320,'INICIAR JORNADA',()=>this.scene.start('Game'));
    this.makeButton(W/2,390,'CONFIGURAÇÕES',()=>this.scene.start('Settings'));
    this.add.text(W/2,485,'PROTÓTIPO JOGÁVEL • DESENVOLVIMENTO EM ANDAMENTO',{fontSize:'12px',color:'#716b8b',letterSpacing:2}).setOrigin(.5);
  }
  makeButton(x,y,label,action) {
    const bg=this.add.rectangle(x,y,270,54,0x21183d).setStrokeStyle(2,0x9c79ef).setInteractive({useHandCursor:true});
    const t=this.add.text(x,y,label,{fontSize:'18px',fontStyle:'bold',color:'#f5efff'}).setOrigin(.5);
    bg.on('pointerover',()=>bg.setFillStyle(0x39265f));
    bg.on('pointerout',()=>bg.setFillStyle(0x21183d));
    bg.on('pointerdown',action); t.setInteractive().on('pointerdown',action);
  }
}

class SettingsScene extends Phaser.Scene {
  constructor(){ super('Settings'); }
  create(){
    this.cameras.main.setBackgroundColor('#090817');
    this.add.text(W/2,75,'CONFIGURAÇÕES',{fontSize:'38px',color:'#f1eaff',fontStyle:'bold'}).setOrigin(.5);
    this.add.text(W/2,145,'Controles do teclado',{fontSize:'22px',color:'#bda7ff'}).setOrigin(.5);
    const rows=[['Mover para esquerda','left'],['Mover para direita','right'],['Pular','jump'],['Atacar','attack'],['Defender','block'],['Poder Eclipse','eclipse']];
    const defaults={left:'A',right:'D',jump:'W',attack:'J',block:'K',eclipse:'L'};
    rows.forEach(([label,key],i)=>{
      const y=205+i*39;
      this.add.text(280,y,label,{fontSize:'17px',color:'#e8e1f5'}).setOrigin(0,.5);
      const val=saved('eclipse_'+key,defaults[key]);
      const b=this.add.text(665,y,val.toUpperCase()+'  ·  alterar',{fontSize:'16px',color:'#c8aaff',backgroundColor:'#21183d',padding:{x:12,y:6}}).setOrigin(.5).setInteractive();
      b.on('pointerdown',()=>{
        b.setText('PRESSIONE UMA TECLA');
        const handler=e=>{
          const v=e.key.toUpperCase();
          if(v.length===1 || ['ARROWLEFT','ARROWRIGHT','ARROWUP','SPACE'].includes(v)){
            localStorage.setItem('eclipse_'+key,v); b.setText(v+'  ·  alterar'); this.input.keyboard.off('keydown',handler);
          }
        };
        this.input.keyboard.on('keydown',handler);
      });
    });
    this.add.text(W/2,470,'No celular, use os botões exibidos durante a fase.',{fontSize:'15px',color:'#aaa1c5'}).setOrigin(.5);
    const back=this.add.text(W/2,510,'VOLTAR AO MENU',{fontSize:'17px',color:'#ffffff',backgroundColor:'#493078',padding:10}).setOrigin(.5).setInteractive();
    back.on('pointerdown',()=>this.scene.start('Menu'));
  }
}

class GameScene extends Phaser.Scene {
  constructor(){super('Game');}
  create(){
    this.physics.world.setBounds(0,0,2600,900);
    this.cameras.main.setBackgroundColor('#111027');
    this.add.rectangle(1300,270,2600,540,0x17152e);
    for(let i=0;i<100;i++){
      const x=Phaser.Math.Between(0,2500),y=Phaser.Math.Between(20,390);
      this.add.circle(x,y,Phaser.Math.Between(1,2),0xc4b5fd,.55);
    }
    this.add.circle(2050,130,105,0x9a70ff,.15);
    this.add.rectangle(1300,510,2600,60,0x28213d);
    this.platforms=this.physics.add.staticGroup();
    const ground=this.add.rectangle(1300,525,2600,40,0x51436b); this.physics.add.existing(ground,true); this.platforms.add(ground);
    [[370,420,220],[720,355,180],[1110,410,220],[1450,330,190],[1830,390,220],[2200,320,220]].forEach(([x,y,w])=>{
      const p=this.add.rectangle(x,y,w,18,0x75619a);this.physics.add.existing(p,true);this.platforms.add(p);
    });
    this.player=this.add.container(100,430);
    const body=this.add.rectangle(0,0,30,48,0xddd6f3).setStrokeStyle(2,0x9d7be8);
    const head=this.add.circle(0,-31,12,0xe9d8c4);
    const cape=this.add.triangle(-17,5,0,0,26,4,4,43,0x6846a1);
    const sword=this.add.rectangle(23,-7,34,5,0xd9e5ff).setAngle(-25);
    this.player.add([cape,body,head,sword]); this.player.sword=sword;
    this.physics.add.existing(this.player);
    this.player.body.setSize(28,55); this.player.body.setGravityY(950); this.player.body.setCollideWorldBounds(true);
    this.physics.add.collider(this.player,this.platforms);
    this.cursors=this.input.keyboard.createCursorKeys(); this.keys=this.input.keyboard.addKeys('A,D,W,J,K,L,SPACE');
    this.bindings={left:saved('eclipse_left','A'),right:saved('eclipse_right','D'),jump:saved('eclipse_jump','W'),attack:saved('eclipse_attack','J'),block:saved('eclipse_block','K'),eclipse:saved('eclipse_eclipse','L')};
    this.hp=5; this.coins=0; this.eclipseReady=true; this.attacking=false; this.blocking=false;
    this.enemies=this.physics.add.group();
    this.spawnEnemy(560,450);this.spawnEnemy(1030,450);this.spawnEnemy(1680,450);this.spawnEnemy(2260,450);
    this.physics.add.collider(this.enemies,this.platforms);
    this.physics.add.overlap(this.player,this.enemies,(p,e)=>this.hitPlayer(e),null,this);
    this.chest=this.add.rectangle(1350,475,34,28,0xd99a3e).setStrokeStyle(3,0xffd77a).setInteractive();
    this.physics.add.existing(this.chest,true);
    this.physics.add.overlap(this.player,this.chest,()=>this.openChest(),null,this);
    this.hud=this.add.text(18,16,'',{fontSize:'18px',color:'#fff',backgroundColor:'#100d25',padding:10}).setScrollFactor(0);
    this.story=this.add.text(480,70,'A floresta está em silêncio. Algo antigo observa você...',{fontSize:'16px',color:'#eee5ff',backgroundColor:'#21183d',padding:10,align:'center',wordWrap:{width:600}}).setOrigin(.5).setScrollFactor(0);
    this.cameras.main.startFollow(this.player,true,.08,.08); this.cameras.main.setBounds(0,0,2600,H);
    this.createTouchControls();
    this.add.text(480,515,'A/D mover  •  W/↑ pular  •  J atacar  •  K defender  •  L Eclipse',{fontSize:'12px',color:'#d4c8ed'}).setOrigin(.5).setScrollFactor(0);
    this.exit=this.add.rectangle(2520,450,35,130,0x9b69e8,.6);
    this.physics.add.existing(this.exit,true);
    this.physics.add.overlap(this.player,this.exit,()=>this.finishLevel(),null,this);
    this.updateHud();
  }
  spawnEnemy(x,y){
    const e=this.add.rectangle(x,y,32,42,0x9b405d).setStrokeStyle(2,0xff9bb8);
    this.physics.add.existing(e);e.body.setSize(32,42);e.body.setGravityY(950);e.body.setCollideWorldBounds(true);
    e.setData('hp',2);e.setData('dir',-1);this.enemies.add(e);
  }
  createTouchControls(){
    this.touch={left:false,right:false};
    const button=(x,y,label,down,up=()=>{})=>{
      const b=this.add.circle(x,y,29,0x4c3676,.8).setStrokeStyle(2,0xc4a7ff).setScrollFactor(0).setInteractive();
      const t=this.add.text(x,y,label,{fontSize:'17px',color:'#fff',fontStyle:'bold'}).setOrigin(.5).setScrollFactor(0);
      b.on('pointerdown',down);b.on('pointerup',up);b.on('pointerout',up);return [b,t];
    };
    button(58,438,'◀',()=>this.touch.left=true,()=>this.touch.left=false);
    button(130,438,'▶',()=>this.touch.right=true,()=>this.touch.right=false);
    button(790,438,'⚔',()=>this.attack());
    button(860,438,'⬆',()=>this.jump());
    button(790,365,'✦',()=>this.eclipse());
    button(860,365,'🛡',()=>this.touchBlocking=true,()=>this.touchBlocking=false);
  }
  pressed(name){
    const key=this.bindings[name];
    const code=key==='SPACE'?'SPACE':key==='ARROWLEFT'?'LEFT':key==='ARROWRIGHT'?'RIGHT':key;
    return !!this.input.keyboard.keys[code]?.isDown || !!this.input.keyboard.addKey(code).isDown;
  }
  jump(){if(this.player.body.blocked.down||this.player.body.touching.down)this.player.body.setVelocityY(-440);}
  attack(){
    if(this.attacking)return;this.attacking=true;this.player.sword.setAngle(-70);
    this.enemies.getChildren().forEach(e=>{
      if(e.active&&Phaser.Math.Distance.Between(this.player.x,this.player.y,e.x,e.y)<85){
        e.setData('hp',e.getData('hp')-1);e.setFillStyle(0xe8a4ff);
        if(e.getData('hp')<=0){e.destroy();this.coins+=5;this.updateHud();}
        else this.time.delayedCall(180,()=>{if(e.active)e.setFillStyle(0x9b405d);});
      }
    });
    this.time.delayedCall(220,()=>{this.attacking=false;this.player.sword.setAngle(-25);});
  }
  eclipse(){
    if(!this.eclipseReady)return;this.eclipseReady=false;
    const aura=this.add.circle(this.player.x,this.player.y,105,0x9e69ff,.38);
    this.physics.overlap(this.player,this.enemies,()=>{});
    this.enemies.getChildren().forEach(e=>{if(e.active&&Phaser.Math.Distance.Between(this.player.x,this.player.y,e.x,e.y)<150){e.destroy();this.coins+=5;}});
    this.coins+=2;this.updateHud();this.time.delayedCall(350,()=>aura.destroy());
    this.story.setText('O poder Eclipse desperta! A energia antiga responde ao seu chamado.');
    this.time.delayedCall(4000,()=>this.eclipseReady=true);
  }
  hitPlayer(enemy){
    if(this.blocking||this.player.getData('hurt')||!enemy.active)return;
    this.player.setData('hurt',true);this.hp=Math.max(0,this.hp-1);this.player.setAlpha(.45);this.updateHud();
    this.player.body.setVelocityX(this.player.x<enemy.x?-220:220);this.player.body.setVelocityY(-180);
    this.time.delayedCall(900,()=>{this.player.setData('hurt',false);this.player.setAlpha(1);});
    if(this.hp<=0){this.story.setText('Você caiu na floresta... Tente novamente.');this.time.delayedCall(1200,()=>this.scene.restart());}
  }
  openChest(){
    if(this.chest.getData('opened'))return;this.chest.setData('opened',true);this.chest.setFillStyle(0x6b5a3b);this.coins+=20;this.updateHud();
    this.story.setText('Baú encontrado! Você recebeu 20 moedas.');
  }
  updateHud(){this.hud.setText('❤ '+this.hp+'     ◈ '+this.coins+' moedas     ✦ Eclipse: '+(this.eclipseReady?'pronto':'recarregando'));}
  finishLevel(){
    this.physics.pause();
    this.add.rectangle(this.cameras.main.midPoint.x,this.cameras.main.midPoint.y,600,260,0x100d25,.96).setScrollFactor(0);
    this.add.text(480,195,'FIM DO PRIMEIRO TRECHO',{fontSize:'30px',color:'#f1eaff',fontStyle:'bold'}).setOrigin(.5).setScrollFactor(0);
    this.add.text(480,250,'Uma presença observa das sombras. Sua jornada está apenas começando.',{fontSize:'17px',color:'#d2c5ed',align:'center',wordWrap:{width:500}}).setOrigin(.5).setScrollFactor(0);
    const b=this.add.text(480,320,'VOLTAR AO MENU',{fontSize:'18px',color:'#fff',backgroundColor:'#573b83',padding:12}).setOrigin(.5).setScrollFactor(0).setInteractive();
    b.on('pointerdown',()=>this.scene.start('Menu'));
  }
  update(){
    if(!this.player?.body)return;
    const left=this.cursors.left.isDown||this.pressed('left')||this.touch.left;
    const right=this.cursors.right.isDown||this.pressed('right')||this.touch.right;
    if(left){this.player.body.setVelocityX(-230);this.player.setScale(-1,1);}
    else if(right){this.player.body.setVelocityX(230);this.player.setScale(1,1);}
    else this.player.body.setVelocityX(0);
    if((Phaser.Input.Keyboard.JustDown(this.cursors.up)||Phaser.Input.Keyboard.JustDown(this.cursors.space)||Phaser.Input.Keyboard.JustDown(this.input.keyboard.addKey(this.bindings.jump)))&&(this.player.body.blocked.down||this.player.body.touching.down))this.jump();
    if(Phaser.Input.Keyboard.JustDown(this.keys.J)||Phaser.Input.Keyboard.JustDown(this.input.keyboard.addKey(this.bindings.attack)))this.attack();
    this.blocking=this.touchBlocking||this.pressed('block');
    if(Phaser.Input.Keyboard.JustDown(this.input.keyboard.addKey(this.bindings.eclipse)))this.eclipse();
    this.enemies.getChildren().forEach(e=>{
      if(!e.active)return;
      if(Math.abs(e.x-this.player.x)<210){e.body.setVelocityX(e.x>this.player.x?-55:55);}
      else e.body.setVelocityX(0);
    });
  }
}

new Phaser.Game({
  type:Phaser.AUTO,
  parent:'game',
  width:W,height:H,
  backgroundColor:'#090817',
  physics:{default:'arcade',arcade:{debug:false}},
  scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},
  scene:[MenuScene,SettingsScene,GameScene]
});
