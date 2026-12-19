// RIMBA STRIKE — original run-and-gun. Phaser 3.90, generated sprite art.
const W=960,H=540,GROUND=478;
const LEVELS=[
 {name:'LEVEL 1 — RIMBA KAPUAS',bg:'bg-jungle',world:4600,ground:0x2d4a22,plat:0x3d5c2a},
 {name:'LEVEL 2 — PELABUHAN SENJA',bg:'bg-city',world:4600,ground:0x3a3f4a,plat:0x565d6b},
];
class Boot extends Phaser.Scene{
 constructor(){super('boot');}
 preload(){
  const a='assets/';
  ['hero-run0','hero-run1','hero-run2','hero-run3','hero-jump','hero-crouch','hero-diag','hero-up',
   'soldier0','soldier1','soldier-kneel','drone','turret','boss'].forEach(k=>this.load.image(k,a+k+'.png'));
  this.load.image('bg-jungle',a+'bg-jungle.jpg'); this.load.image('bg-city',a+'bg-city.jpg');
  ['music','shoot','boom','jump','hurt','power'].forEach(k=>this.load.audio(k,a+k+'.wav'));
 }
 create(){
  // generated FX textures (engine-generated, not sprite art)
  const g=this.make.graphics({x:0,y:0},false);
  g.fillStyle(0xffe27a,1);g.fillCircle(6,6,5);g.fillStyle(0xffffff,1);g.fillCircle(6,6,2);g.generateTexture('bullet',12,12);g.clear();
  g.fillStyle(0xff5a4e,1);g.fillCircle(7,7,6);g.fillStyle(0xffd23e,1);g.fillCircle(7,7,3);g.generateTexture('ebullet',14,14);g.clear();
  g.fillStyle(0xffffff,1);g.fillCircle(16,16,15);g.generateTexture('glow',32,32);g.clear();
  g.fillStyle(0xffb03a,1);g.fillRoundedRect(0,0,34,24,5);g.lineStyle(3,0x7a3c00,1);g.strokeRoundedRect(1,1,32,22,5);g.generateTexture('capsule',34,24);g.destroy();
  this.scene.start('title');
 }
}
class Title extends Phaser.Scene{
 constructor(){super('title');}
 create(){
  this.add.image(W/2,H/2,'bg-jungle').setDisplaySize(W,H);
  this.add.rectangle(W/2,H/2,W,H,0x000000,.45);
  this.add.image(250,360,'hero-run0').setScale(.95);
  this.add.image(760,330,'boss').setScale(.8).setFlipX(true);
  const t=(x,y,s,size,color='#fff')=>this.add.text(x,y,s,{fontFamily:'Arial Black,Arial',fontSize:size+'px',color,stroke:'#000',strokeThickness:6}).setOrigin(.5);
  t(W/2,110,'RIMBA STRIKE',64,'#ffd23e');
  t(W/2,160,'JUNGLE RUN-AND-GUN',24,'#b7ffb0');
  t(W/2,225,'Run, jump and shoot in 8 directions.\nClear the jungle, storm the port, break the mech.',19);
  const btn=this.add.rectangle(W/2,320,280,58,0xc62828).setInteractive({useHandCursor:true});
  t(W/2,320,'▶  START MISSION',26);
  btn.on('pointerdown',()=>this.start());
  this.input.keyboard.once('keydown-SPACE',()=>this.start());
  this.input.keyboard.once('keydown-ENTER',()=>this.start());
  t(W/2,470,'Move: ←→ / A D    Aim: ↑ ↓    Jump: SPACE / Z    Fire: X / J    Pause: P    Mute: M',16,'#ffe9a8');
  t(W/2,505,'Phone: on-screen buttons    •    by Zulfan Amin Taufiq (Tenguu_0) + muse.ai',14,'#cfd8dc');
  window.RS={scene:this,state:()=>({screen:'title'})};
 }
 start(){ this.scene.start('play',{level:0,score:0,lives:3}); }
}
class Play extends Phaser.Scene{
 constructor(){super('play');}
 init(d){ this.level=d.level||0; this.score=d.score||0; this.lives=d.lives??3; this.killsIn=d.kills||0; }
 create(){
  const L=LEVELS[this.level]; this.L=L;
  this.hp=3; this.weapon='rifle'; this.facing=1; this.invulnUntil=0; this.lastShot=0;
  this.bossActive=false; this.bossDead=false; this.over=false; this.kills=this.killsIn;
  this.physics.world.setBounds(0,0,L.world,H+200);
  this.cameras.main.setBounds(0,0,L.world,H);
  // parallax bg tiles
  this.bgTile=this.add.tileSprite(W/2,H/2,W,H,L.bg).setScrollFactor(0).setDepth(-3);
  this.add.rectangle(L.world/2,GROUND+31,L.world,62,L.ground).setDepth(-1);
  this.add.rectangle(L.world/2,GROUND+2,L.world,5,0x8bc34a).setDepth(-1);
  this.platforms=this.physics.add.staticGroup();
  const ground=this.add.rectangle(L.world/2,GROUND+31,L.world,62,0x000000,0);
  this.physics.add.existing(ground,true); this.platforms.add(ground);
  const plats=[[600,390,240],[1050,320,220],[1500,395,260],[2000,315,220],[2450,390,260],[2950,320,220],[3400,395,260],[3850,330,220]];
  plats.forEach(([x,y,w])=>{
    this.add.rectangle(x,y,w,16,L.plat).setDepth(-1);
    this.add.rectangle(x,y-8,w,4,0xaed581).setDepth(-1);
    const p=this.add.rectangle(x,y,w,16,0,0); this.physics.add.existing(p,true); this.platforms.add(p);
  });
  // hero
  this.hero=this.physics.add.sprite(120,GROUND-90,'hero-run0').setScale(.62).setDepth(5);
  this.hero.body.setSize(52,150); this.hero.body.setOffset(70,58);
  this.hero.setCollideWorldBounds(true);
  this.anims.create({key:'run',frames:[0,1,2,3].map(i=>({key:'hero-run'+i})),frameRate:11,repeat:-1});
  this.anims.create({key:'erun',frames:[{key:'soldier0'},{key:'soldier1'}],frameRate:8,repeat:-1});
  this.physics.add.collider(this.hero,this.platforms);
  this.cameras.main.startFollow(this.hero,true,.12,.12); this.cameras.main.setDeadzone(220,120);
  this.bullets=this.physics.add.group({maxSize:120});
  this.ebullets=this.physics.add.group({maxSize:120});
  this.enemies=this.physics.add.group();
  this.pickups=this.physics.add.group();
  this.physics.add.collider(this.enemies,this.platforms);
  this.physics.add.overlap(this.bullets,this.enemies,(b,e)=>this.hitEnemy(b,e));
  this.physics.add.overlap(this.ebullets,this.hero,(h,b)=>{b.destroy();this.hurtHero();});
  this.physics.add.overlap(this.enemies,this.hero,(h,e)=>{ if(e.getData('kind')!=='boss') this.killEnemy(e,false); this.hurtHero(); });
  this.physics.add.overlap(this.pickups,this.hero,(h,p)=>this.takePickup(p));
  // spawn schedule by x trigger
  this.spawns=[];
  const S=(x,kind,n=1)=>this.spawns.push({x,kind,n,done:false});
  for(let x=700;x<L.world-900;x+=420){ S(x,'runner',2); S(x+180,'drone',1); if(x>1300)S(x+300,'kneel',1); if(x>2200)S(x+90,'turret',1); }
  S(L.world-760,'boss',1);
  // input
  this.keys=this.input.keyboard.addKeys('LEFT,RIGHT,UP,DOWN,A,D,W,S,SPACE,Z,X,J,P,M');
  this.touch={left:false,right:false,up:false,down:false,fire:false,jump:false};
  this.makeTouch();
  this.keys.P.on('down',()=>{ if(!this.over){this.scene.pause();this.scene.launch('pause');} });
  this.keys.M.on('down',()=>{ this.sound.mute=!this.sound.mute; });
  // audio: music louder than sfx
  this.music=this.sound.add('music',{loop:true,volume:.5}); this.music.play();
  this.sfx={}; ['shoot','boom','jump','hurt','power'].forEach(k=>this.sfx[k]=this.sound.add(k,{volume:k==='boom'?.22:.16}));
  // HUD
  const hud=(x,y,s,size=20,color='#fff')=>this.add.text(x,y,s,{fontFamily:'Arial Black,Arial',fontSize:size+'px',color,stroke:'#000',strokeThickness:5}).setScrollFactor(0).setDepth(50);
  this.hudScore=hud(18,12,'SCORE 0'); this.hudHp=hud(18,42,'♥♥♥',22,'#ff8a80');
  this.hudWeapon=hud(18,72,'RIFLE',16,'#ffe9a8');
  hud(W-18,12,L.name,16,'#b7ffb0').setOrigin(1,0);
  this.bossBarBg=this.add.rectangle(W/2,30,420,18,0x000000,.65).setScrollFactor(0).setDepth(50).setVisible(false);
  this.bossBar=this.add.rectangle(W/2-206,30,412,12,0xe53935).setScrollFactor(0).setDepth(51).setOrigin(0,.5).setVisible(false);
  this.bossLabel=hud(W/2,46,'',15,'#ffb3ab').setOrigin(.5,0);
  const banner=hud(W/2,150,L.name,40,'#ffd23e').setOrigin(.5);
  this.tweens.add({targets:banner,alpha:0,delay:1600,duration:700,onComplete:()=>banner.destroy()});
  this.updateHud();
  window.RS={scene:this,state:()=>({screen:'play',level:this.level,x:Math.round(this.hero.x),y:Math.round(this.hero.y),
    hp:this.hp,lives:this.lives,score:this.score,kills:this.kills,weapon:this.weapon,
    enemies:this.enemies.countActive(),bossActive:this.bossActive,bossHp:this.boss?this.boss.getData('hp'):null,
    bossDead:this.bossDead,over:this.over})};
 }
 makeTouch(){
  const btn=(x,y,label,key)=>{
    const c=this.add.circle(x,y,34,0x000000,.35).setScrollFactor(0).setDepth(60).setInteractive();
    this.add.text(x,y,label,{fontSize:'15px',color:'#fff',fontFamily:'Arial Black'}).setOrigin(.5).setScrollFactor(0).setDepth(61);
    c.on('pointerdown',()=>this.touch[key]=true); c.on('pointerup',()=>this.touch[key]=false); c.on('pointerout',()=>this.touch[key]=false);
  };
  btn(60,H-60,'◀','left'); btn(150,H-60,'▶','right'); btn(105,H-140,'▲','up'); btn(105,H-205,'▼','down');
  btn(W-60,H-60,'FIRE','fire'); btn(W-155,H-60,'JUMP','jump');
 }
 updateHud(){
  this.hudScore.setText('SCORE '+this.score+'   LIVES '+this.lives);
  this.hudHp.setText('♥'.repeat(Math.max(0,this.hp))+'♡'.repeat(Math.max(0,3-this.hp)));
  this.hudWeapon.setText({rifle:'RIFLE',spread:'SPREAD GUN',rapid:'RAPID FIRE',laser:'LASER'}[this.weapon]);
 }
 aimDir(){
  const k=this.keys,t=this.touch;
  const up=k.UP.isDown||k.W.isDown||t.up, down=k.DOWN.isDown||k.S.isDown||t.down;
  const left=k.LEFT.isDown||k.A.isDown||t.left, right=k.RIGHT.isDown||k.D.isDown||t.right;
  let dx=left?-1:right?1:0, dy=up?-1:down?1:0;
  if(dx===0&&dy===0) dx=this.facing;
  if(dx===0&&dy===1) dx=this.facing; // crouch-fire forward-down handled by dy
  const len=Math.hypot(dx,dy)||1; return {dx:dx/len,dy:dy/len,rawX:dx,rawY:dy,left,right,up,down};
 }
 shoot(time){
  const rate={rifle:170,spread:260,rapid:80,laser:130}[this.weapon];
  if(time-this.lastShot<rate) return; this.lastShot=time;
  const a=this.aimDir();
  const angles=this.weapon==='spread'?[-.28,-.14,0,.14,.28]:[0];
  const base=Math.atan2(a.dy,a.dx);
  angles.forEach(off=>{
    const b=this.bullets.create(this.hero.x+a.dx*46,this.hero.y-18+a.dy*40,'bullet');
    if(!b)return; b.setDepth(6); b.body.setAllowGravity(false);
    const sp=this.weapon==='laser'?980:760;
    b.setVelocity(Math.cos(base+off)*sp,Math.sin(base+off)*sp);
    if(this.weapon==='laser')b.setTint(0x7df9ff).setScale(1.8);
    this.time.delayedCall(1100,()=>b.active&&b.destroy());
  });
  const flash=this.add.image(this.hero.x+a.dx*58,this.hero.y-18+a.dy*46,'glow').setScale(.9).setTint(0xffd23e).setDepth(7);
  this.tweens.add({targets:flash,alpha:0,scale:.2,duration:70,onComplete:()=>flash.destroy()});
  this.sfx.shoot.play();
 }
 spawn(kind,x){
  let e;
  if(kind==='runner'){ e=this.enemies.create(x,GROUND-80,'soldier0').setScale(.5); e.setData({kind,hp:1,score:100}); e.play('erun'); e.setVelocityX(-95-this.level*25); }
  else if(kind==='kneel'){ e=this.enemies.create(x,GROUND-70,'soldier-kneel').setScale(.5); e.setData({kind,hp:2,score:150,nextShot:0}); }
  else if(kind==='drone'){ e=this.enemies.create(x,190,'drone').setScale(.85); e.setData({kind,hp:2,score:200,nextShot:0,baseY:190}); e.body.setAllowGravity(false); e.setVelocityX(-70); }
  else if(kind==='turret'){ e=this.enemies.create(x,GROUND-60,'turret').setScale(.62); e.setData({kind,hp:5,score:300,nextShot:0}); e.setImmovable(true); e.body.setAllowGravity(false); e.setPushable(false); }
  else if(kind==='boss'){
    e=this.enemies.create(this.L.world-330,GROUND-175,'boss').setScale(.92);
    e.setData({kind,hp:45+this.level*35,maxHp:45+this.level*35,score:2000,nextShot:0,phase:0});
    e.setImmovable(true); e.body.setAllowGravity(false); e.setPushable(false); this.boss=e; this.bossActive=true;
    this.bossBarBg.setVisible(true); this.bossBar.setVisible(true);
    this.bossLabel.setText(this.level===0?'⚠ RIMBA GUARDIAN ⚠':'⚠ PORT MECH — FINAL BOSS ⚠');
    this.cameras.main.shake(400,.006);
  }
  if(e){ e.setDepth(4); e.body.setSize(e.width*.55,e.height*.85); }
  return e;
 }
 enemyShoot(e,time,spread=0){
  const dx=this.hero.x-e.x, dy=(this.hero.y-20)-e.y, len=Math.hypot(dx,dy)||1;
  [-spread,0,spread].forEach(off=>{
    if(off&&spread===0)return;
    const b=this.ebullets.create(e.x-40,e.y-10,'ebullet'); if(!b)return;
    b.setDepth(6); b.body.setAllowGravity(false);
    const c=Math.cos(off),s=Math.sin(off);
    b.setVelocity(((dx/len)*c-(dy/len)*s)*300,((dx/len)*s+(dy/len)*c)*300);
    this.time.delayedCall(3200,()=>b.active&&b.destroy());
  });
 }
 hitEnemy(b,e){
  b.destroy(); if(!e.active)return;
  const hp=e.getData('hp')-(this.weapon==='laser'?2:1); e.setData('hp',hp);
  e.setTintFill(0xffffff); this.time.delayedCall(60,()=>e.active&&e.clearTint());
  if(e.getData('kind')==='boss') this.bossBar.width=412*Math.max(0,hp/e.getData('maxHp'));
  if(hp<=0) this.killEnemy(e,true);
 }
 killEnemy(e,byPlayer){
  if(!e.active)return;
  const kind=e.getData('kind');
  this.explosion(e.x,e.y,kind==='boss'?2.2:1);
  this.sfx.boom.play();
  if(byPlayer){ this.score+=e.getData('score')||100; this.kills++; }
  // weapon capsule drops
  if(byPlayer&&(kind==='drone'||Math.random()<.14)){
    const p=this.pickups.create(e.x,e.y,'capsule'); p.setDepth(6);
    p.setData('weapon',['spread','rapid','laser'][Math.floor(Math.random()*3)]);
    p.setVelocity(Phaser.Math.Between(-40,40),-160); p.setBounce(.4);
    this.physics.add.collider(p,this.platforms);
    this.tweens.add({targets:p,alpha:.25,duration:300,yoyo:true,repeat:8,onComplete:()=>p.active&&p.destroy()});
  }
  e.destroy(); this.updateHud();
  if(kind==='boss'){ this.bossDead=true; this.bossActive=false; this.levelClear(); }
 }
 explosion(x,y,scale=1){
  for(let i=0;i<16*scale;i++){
    const p=this.add.image(x,y,'glow').setTint([0xffd23e,0xff7043,0xe53935][i%3]).setScale(.5+Math.random()).setDepth(8);
    this.tweens.add({targets:p,x:x+Phaser.Math.Between(-90,90)*scale,y:y+Phaser.Math.Between(-90,60)*scale,
      alpha:0,scale:.1,duration:420+Math.random()*300,onComplete:()=>p.destroy()});
  }
  this.cameras.main.shake(120,.004*scale);
 }
 takePickup(p){
  this.weapon=p.getData('weapon'); p.destroy(); this.sfx.power.play(); this.score+=250; this.updateHud();
  const t=this.add.text(this.hero.x,this.hero.y-110,this.weapon.toUpperCase()+'!',{fontFamily:'Arial Black',fontSize:'22px',color:'#ffd23e',stroke:'#000',strokeThickness:5}).setOrigin(.5).setDepth(20);
  this.tweens.add({targets:t,y:t.y-50,alpha:0,duration:1100,onComplete:()=>t.destroy()});
 }
 hurtHero(){
  const now=this.time.now; if(this.over||now<this.invulnUntil)return;
  this.invulnUntil=now+1300; this.hp--; this.weapon='rifle'; this.sfx.hurt.play(); this.updateHud();
  this.hero.setTintFill(0xff5252); this.cameras.main.shake(160,.007);
  this.tweens.add({targets:this.hero,alpha:.25,duration:110,yoyo:true,repeat:5,onComplete:()=>{this.hero.alpha=1;this.hero.clearTint();}});
  if(this.hp<=0){
    this.lives--; this.explosion(this.hero.x,this.hero.y,1.4);
    if(this.lives<0){ this.gameOver(false); return; }
    this.hp=3; this.hero.setPosition(Math.max(120,this.cameras.main.scrollX+140),GROUND-160); this.hero.setVelocity(0,0);
    this.invulnUntil=now+2200; this.updateHud();
  }
 }
 levelClear(){
  if(this.over)return; this.over=true; this.music.stop();
  this.time.delayedCall(900,()=>{
    if(this.level===0) this.scene.start('play',{level:1,score:this.score,lives:this.lives,kills:this.kills});
    else this.gameOver(true);
  });
 }
 gameOver(won){
  this.over=true; this.music.stop();
  this.scene.start('end',{won,score:this.score,kills:this.kills});
 }
 update(time,delta){
  if(this.over)return;
  this.bgTile.tilePositionX=this.cameras.main.scrollX*.45;
  const camL=this.cameras.main.scrollX-120,camR=this.cameras.main.scrollX+W+160;
  this.bullets.getChildren().slice().forEach(b=>{if(b.x<camL||b.x>camR||b.y<-80||b.y>H+80)b.destroy();});
  this.ebullets.getChildren().slice().forEach(b=>{if(b.x<camL||b.x>camR||b.y<-80||b.y>H+80)b.destroy();});
  const k=this.keys,t=this.touch,h=this.hero;
  const left=k.LEFT.isDown||k.A.isDown||t.left, right=k.RIGHT.isDown||k.D.isDown||t.right;
  const up=k.UP.isDown||k.W.isDown||t.up, down=k.DOWN.isDown||k.S.isDown||t.down;
  const onGround=h.body.blocked.down||h.body.touching.down;
  const crouch=down&&onGround&&!left&&!right;
  if(left&&!crouch){h.setVelocityX(-265);this.facing=-1;}
  else if(right&&!crouch){h.setVelocityX(265);this.facing=1;}
  else h.setVelocityX(0);
  if((Phaser.Input.Keyboard.JustDown(k.SPACE)||Phaser.Input.Keyboard.JustDown(k.Z)||t.jump)&&onGround&&!crouch){
    h.setVelocityY(-620); this.sfx.jump.play(); t.jump=false;
  }
  if(!onGround&&h.body.velocity.y>-200&&(k.SPACE.isDown||k.Z.isDown)) h.body.gravity.y=-500; else h.body.gravity.y=0;
  h.setFlipX(this.facing<0);
  if(crouch) h.setTexture('hero-crouch');
  else if(!onGround) h.setTexture('hero-jump');
  else if(up&&(left||right)) h.setTexture('hero-diag');
  else if(up) h.setTexture('hero-up');
  else if(left||right){ if(h.anims.currentAnim?.key!=='run'||!h.anims.isPlaying)h.play('run'); }
  else { h.stop(); h.setTexture('hero-run1'); }
  if(k.X.isDown||k.J.isDown||t.fire) this.shoot(time);
  if(this.bossActive&&this.boss&&this.boss.active&&h.x>this.boss.x-300){h.x=this.boss.x-300;if(h.body.velocity.x>0)h.setVelocityX(0);}
  if(h.y>H+80){ this.hp=1; this.hurtHero(); }
  // spawns
  this.spawns.forEach(s=>{
    if(!s.done&&h.x>s.x-820){ s.done=true;
      for(let i=0;i<s.n;i++) this.spawn(s.kind,Math.min(this.L.world-120,h.x+860+i*130));
    }
  });
  // enemies AI
  this.enemies.getChildren().slice().forEach(e=>{
    if(!e.active)return; const kind=e.getData('kind');
    if(e.x<this.cameras.main.scrollX-260&&kind!=='boss'){e.destroy();return;}
    if(kind==='runner'){ e.setVelocityX(e.x>h.x?-105-this.level*25:105); e.setFlipX(e.x<h.x); }
    if(kind==='drone'){ e.y=e.getData('baseY')+Math.sin(time/280+e.x/90)*36; e.setVelocityX(e.x>h.x+260?-80:0);
      if(time>e.getData('nextShot')&&Math.abs(e.x-h.x)<620){e.setData('nextShot',time+1900);this.enemyShoot(e,time);} }
    if(kind==='kneel'&&time>e.getData('nextShot')&&Math.abs(e.x-h.x)<640){e.setData('nextShot',time+1700);this.enemyShoot(e,time);}
    if(kind==='turret'&&time>e.getData('nextShot')&&Math.abs(e.x-h.x)<700){e.setData('nextShot',time+1500);this.enemyShoot(e,time,.12);}
    if(kind==='boss'){
      const hpFrac=e.getData('hp')/e.getData('maxHp');
      if(time>e.getData('nextShot')){
        e.setData('nextShot',time+(hpFrac<.4?850:1250));
        this.enemyShoot(e,time,hpFrac<.4?.3:.18);
        if(hpFrac<.65&&Math.random()<.6) this.spawn('drone',e.x-260);
        if(hpFrac<.4&&Math.random()<.5) this.spawn('runner',e.x-300);
      }
    }
  });
 }
}
class Pause extends Phaser.Scene{
 constructor(){super('pause');}
 create(){
  this.add.rectangle(W/2,H/2,W,H,0x000000,.6);
  this.add.text(W/2,H/2-40,'PAUSED',{fontFamily:'Arial Black',fontSize:'44px',color:'#ffd23e'}).setOrigin(.5);
  this.add.text(W/2,H/2+30,'Press P or tap to resume',{fontSize:'20px',color:'#fff'}).setOrigin(.5);
  const resume=()=>{this.scene.stop();this.scene.resume('play');};
  this.input.keyboard.once('keydown-P',resume); this.input.once('pointerdown',resume);
 }
}
class End extends Phaser.Scene{
 constructor(){super('end');}
 init(d){this.won=d.won;this.score=d.score;this.kills=d.kills;}
 create(){
  this.add.image(W/2,H/2,this.won?'bg-jungle':'bg-city').setDisplaySize(W,H);
  this.add.rectangle(W/2,H/2,W,H,0x000000,.55);
  const t=(y,s,size,color='#fff')=>this.add.text(W/2,y,s,{fontFamily:'Arial Black,Arial',fontSize:size+'px',color,stroke:'#000',strokeThickness:6}).setOrigin(.5);
  t(150,this.won?'MISSION COMPLETE!':'GAME OVER',54,this.won?'#ffd23e':'#ff8a80');
  t(230,this.won?'The port is free. Rimba Strike salutes you, hero.':'The jungle keeps its secrets… this time.',20);
  t(300,'SCORE '+this.score+'    KILLS '+this.kills,28,'#b7ffb0');
  const btn=this.add.rectangle(W/2,400,300,58,0xc62828).setInteractive({useHandCursor:true});
  t(400,'▶  PLAY AGAIN',26);
  const again=()=>this.scene.start('play',{level:0,score:0,lives:3});
  btn.on('pointerdown',again);
  this.input.keyboard.once('keydown-SPACE',again);
  t(490,'by Zulfan Amin Taufiq (Tenguu_0) + muse.ai',15,'#cfd8dc');
  window.RS={scene:this,state:()=>({screen:'end',won:this.won,score:this.score,kills:this.kills})};
 }
}
new Phaser.Game({type:Phaser.CANVAS,parent:'wrap',width:W,height:H,backgroundColor:'#0a120c',
 scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},
 physics:{default:'arcade',arcade:{gravity:{y:1250},debug:false}},
 scene:[Boot,Title,Play,Pause,End]});
