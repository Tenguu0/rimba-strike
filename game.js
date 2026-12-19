// RIMBA STRIKE v2 — original run-and-gun. Phaser 3.90, generated sprite art, landscape.
let W=960,H=540,GROUND=478; const VERSION='v4';
function computeSize(){const vv=window.visualViewport;const aw=(vv?vv.width:innerWidth)||960,ah=(vv?vv.height:innerHeight)||540;const ar=aw/Math.max(1,ah);
 if(ar>=16/9){H=540;W=Math.min(1500,Math.max(960,Math.round(540*ar)));}else{W=960;H=Math.min(760,Math.max(540,Math.round(960/ar)));}
 GROUND=H-62; return{w:W,h:H};}
computeSize();
const LEVELS=[
 {name:'LEVEL 1 — RIMBA KAPUAS',bg:'bg-jungle',world:4600,ground:0x2d4a22,plat:0x3d5c2a,top:0x8bc34a,
  pits:[[1180,1340],[2280,2470],[3180,3340]],bridge:1,mover:2,
  plats:[[600,392,240],[880,318,200],[1500,397,260],[1980,320,210],[2620,392,250],[2920,318,200],[3520,397,250],[3840,332,200]],
  covers:[[820,'sandbag'],[1620,'crate'],[1850,'barrel'],[2720,'sandbag'],[3600,'crate']],
  spikes:[1720,2820],turrets:[[1500,352],[2920,273]],decor:[[360,'sign'],[1120,'sign'],[3120,'rock'],[4050,'rock']]},
 {name:'LEVEL 2 — PELABUHAN SENJA',bg:'bg-city',world:4600,ground:0x3a3f4a,plat:0x565d6b,top:0xffb74d,
  pits:[[1080,1240],[2050,2240],[3050,3220]],bridge:1,mover:2,
  plats:[[560,395,230],[820,320,200],[1420,392,260],[1780,318,210],[2400,395,250],[2750,320,200],[3420,392,260],[3820,332,200]],
  covers:[[760,'barrier'],[1520,'barrel'],[1880,'sandbag'],[2520,'barrier'],[3560,'crate']],
  spikes:[1640,2640],turrets:[[1420,347],[2750,275]],decor:[[360,'sign'],[1020,'sign'],[2980,'barrier'],[4050,'crate']]},
];
const isTouch=matchMedia('(pointer:coarse)').matches||'ontouchstart'in window;
function goLandscape(){
 try{const el=document.documentElement; if(el.requestFullscreen&&!document.fullscreenElement)el.requestFullscreen({navigationUI:'hide'}).catch(()=>{});}catch(e){}
 try{screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{});}catch(e){}
}

// Urutan wajib Zulfan 21:46: logo -> loading -> cutscene -> lobby -> gameplay
class Logo extends Phaser.Scene{
 constructor(){super('logo');}
 create(){
  this.cameras.main.setBackgroundColor('#071008');
  const g=this.add.graphics();
  g.fillStyle(0x1d3a1e,1);g.fillCircle(W/2,H/2-40,120);
  g.lineStyle(6,0xffd23e,1);g.strokeCircle(W/2,H/2-40,120);
  g.fillStyle(0x8bc34a,1);g.fillTriangle(W/2-70,H/2+30,W/2-20,H/2-110,W/2+10,H/2+30);
  g.fillStyle(0x2d4a22,1);g.fillTriangle(W/2-10,H/2+30,W/2+45,H/2-85,W/2+80,H/2+30);
  g.fillStyle(0xffd23e,1);g.fillCircle(W/2+52,H/2-92,20);
  const t=(y,txt,size,color)=>this.add.text(W/2,y,txt,{fontFamily:'Arial Black,Arial',fontSize:size+'px',color,stroke:'#000',strokeThickness:6,align:'center'}).setOrigin(.5);
  const name=t(H/2+118,'RIMBA STRIKE',52,'#ffd23e');
  const sub=t(H/2+162,'TENGUU_0  •  MUSE.AI',18,'#b7ffb0');
  [g,name,sub].forEach(o=>o.setAlpha(0));
  this.tweens.add({targets:[g,name,sub],alpha:1,duration:550,ease:'Sine.easeOut'});
  this.tweens.add({targets:name,scale:1.06,duration:700,yoyo:true,ease:'Sine.easeInOut'});
  window.RS={scene:this,state:()=>({screen:'logo',version:VERSION,viewW:W,viewH:H})};
  const next=()=>{if(!this.done){this.done=true;this.cameras.main.fadeOut(280,0,0,0);this.time.delayedCall(300,()=>this.scene.start('boot'));}};
  this.time.delayedCall(1700,next);
  this.input.once('pointerdown',next);
 }
}
class Cutscene extends Phaser.Scene{
 constructor(){super('cutscene');}
 create(){
  this.panels=[
   {bg:'bg-jungle',who:'RIMBA KAPUAS — DAWN',line:'The jungle radio went silent at sunrise.\nOne runner answered the call.',hero:true},
   {bg:'bg-jungle',who:'SOLDIERS OF THE PORT',line:'“Hold the river! The Guardian wakes\nwhen the bridge falls!”',boss:true},
   {bg:'bg-city',who:'PELABUHAN SENJA',line:'Beyond the trees, the port mech waits.\nRun. Jump. Strike.',hero:true,boss:true}];
  this.i=0;this.done=false;
  this.bgImg=this.add.image(W/2,H/2,'bg-jungle').setDisplaySize(W,H);
  this.add.rectangle(W/2,H/2,W,H,0x000000,.34);
  this.heroSpr=this.add.sprite(W*.22,H-150,'hero-idle').setScale(.95);
  this.bossSpr=this.add.sprite(W*.78,H-168,'boss').setScale(1.02);this.bossSpr.play('bossidle');
  this.add.rectangle(W/2,H-72,W,144,0x000000,.72);
  this.who=this.add.text(36,H-128,'',{fontFamily:'Arial Black,Arial',fontSize:'20px',color:'#ffd23e',stroke:'#000',strokeThickness:4});
  this.line=this.add.text(36,H-98,'',{fontFamily:'Arial',fontSize:'23px',color:'#fff',stroke:'#000',strokeThickness:3,lineSpacing:6});
  const skip=this.add.rectangle(W-196,44,128,44,0x000000,.55).setStrokeStyle(2,0xffd23e).setInteractive({useHandCursor:true});
  this.add.text(W-196,44,'SKIP ▶▶',{fontFamily:'Arial Black,Arial',fontSize:'18px',color:'#ffd23e'}).setOrigin(.5);
  skip.on('pointerdown',(p)=>{p.event&&p.event.stopPropagation&&p.event.stopPropagation();this.finish();});
  this.hint=this.add.text(W-36,H-30,'TAP ▶',{fontFamily:'Arial Black,Arial',fontSize:'16px',color:'#b7ffb0'}).setOrigin(1,.5);
  this.show(0);
  this.input.on('pointerdown',(p)=>{if(p.x>W-270&&p.y<80)return;this.next();});
  this.input.keyboard.on('keydown-SPACE',()=>this.next());
  this.input.keyboard.on('keydown-ENTER',()=>this.next());
  window.RS={scene:this,state:()=>({screen:'cutscene',panel:this.i,version:VERSION,viewW:W,viewH:H})};
 }
 show(i){
  const p=this.panels[i];this.i=i;
  this.bgImg.setTexture(p.bg).setDisplaySize(W,H);
  this.heroSpr.setVisible(!!p.hero);this.bossSpr.setVisible(!!p.boss);
  this.who.setText(p.who);this.line.setText(p.line);
  this.cameras.main.flash(180,0,0,0);
  clearTimeout(this._auto);this._auto=setTimeout(()=>this.next(),3400);
 }
 next(){if(this.done)return;if(this.i>=this.panels.length-1)this.finish();else this.show(this.i+1);}
 finish(){if(this.done)return;this.done=true;clearTimeout(this._auto);this.scene.start('title');}
}

class Boot extends Phaser.Scene{
 constructor(){super('boot');}
 preload(){
  const a='assets/';
  ['hero-run0','hero-run1','hero-run2','hero-run3','hero-idle','hero-shoot','hero-jump','hero-fall','hero-crouch','hero-diag','hero-up','hero-death',
   'soldier0','soldier1','soldier-kneel','soldier-death','drone','turret','boss','boss-fire','boss-stomp','boss-damaged',
   'crate','barrel','sandbag','spikes','bridge','rock','barrier','sign']
   .forEach(k=>this.load.image(k,a+k+'.png'));
  this.load.image('bg-jungle',a+'bg-jungle.jpg'); this.load.image('bg-city',a+'bg-city.jpg');
  ['music','shoot','boom','jump','hurt','power','voice-start','voice-boss','voice-clear','voice-win','voice-hurt','voice-power'].forEach(k=>this.load.audio(k,a+k+'.wav'));
  this.cameras.main.setBackgroundColor('#071008');
  this.add.text(W/2,H/2-96,'RIMBA STRIKE',{fontFamily:'Arial Black,Arial',fontSize:'40px',color:'#ffd23e',stroke:'#000',strokeThickness:6}).setOrigin(.5);
  this.add.text(W/2,H/2-52,'LOADING THE JUNGLE…',{fontFamily:'Arial Black,Arial',fontSize:'18px',color:'#b7ffb0'}).setOrigin(.5);
  const bar=this.add.rectangle(W/2,H/2,460,22,0x223322).setStrokeStyle(2,0xffd23e); const fill=this.add.rectangle(W/2-226,H/2,4,14,0xffd23e).setOrigin(0,.5);
  const pct=this.add.text(W/2,H/2+42,'0%',{fontFamily:'Arial Black,Arial',fontSize:'20px',color:'#fff'}).setOrigin(.5);
  const tips=['TIP: Aim up + fire for drones.','TIP: Barrels explode — use them.','TIP: Crouch under turret fire.','TIP: Bridges and movers cross the pits.'];
  this.add.text(W/2,H-64,tips[Math.floor(Math.random()*tips.length)],{fontFamily:'Arial',fontSize:'17px',color:'#ffe9a8'}).setOrigin(.5);
  this.load.on('progress',p=>{fill.width=452*p;pct.setText(Math.round(p*100)+'%');});
  window.RS={scene:this,state:()=>({screen:'loading',version:VERSION,viewW:W,viewH:H})};
 }
 create(){
  const g=this.make.graphics({x:0,y:0},false);
  g.fillStyle(0xffe27a,1);g.fillCircle(6,6,5);g.fillStyle(0xffffff,1);g.fillCircle(6,6,2);g.generateTexture('bullet',12,12);g.clear();
  g.fillStyle(0xff5a4e,1);g.fillCircle(7,7,6);g.fillStyle(0xffd23e,1);g.fillCircle(7,7,3);g.generateTexture('ebullet',14,14);g.clear();
  g.fillStyle(0xffffff,1);g.fillCircle(16,16,15);g.generateTexture('glow',32,32);g.clear();
  g.fillStyle(0xd8c9a3,1);g.fillRect(0,0,10,4);g.generateTexture('dust',10,4);g.clear();
  g.fillStyle(0xffb03a,1);g.fillRoundedRect(0,0,38,26,6);g.lineStyle(3,0x7a3c00,1);g.strokeRoundedRect(1,1,36,24,6);g.generateTexture('capsule',38,26);g.destroy();
  const A=this.anims;
  if(!A.exists('run'))A.create({key:'run',frames:[0,1,2,3].map(i=>({key:'hero-run'+i})),frameRate:14,repeat:-1});
  if(!A.exists('erun'))A.create({key:'erun',frames:[{key:'soldier0'},{key:'soldier1'}],frameRate:10,repeat:-1});
  if(!A.exists('bossidle'))A.create({key:'bossidle',frames:[{key:'boss'},{key:'boss-stomp'}],frameRate:2.2,repeat:-1});
  this.sound.mute=localStorage.getItem('rs-muted')==='1';
  this.scene.start('cutscene');
 }
}
class Title extends Phaser.Scene{
 constructor(){super('title');}
 create(){
  this.add.image(W/2,H/2,'bg-jungle').setDisplaySize(W,H);
  this.add.rectangle(W/2,H/2,W,H,0x000000,.42);
  const hero=this.add.sprite(W*.2,392,'hero-run0').setScale(.85); hero.play('run');
  const boss=this.add.sprite(W*.8,368,'boss').setScale(.97); boss.play('bossidle');
  this.tweens.add({targets:hero,y:386,duration:180,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});
  const t=(x,y,s,size,color='#fff')=>this.add.text(x,y,s,{fontFamily:'Arial Black,Arial',fontSize:size+'px',color,stroke:'#000',strokeThickness:6,align:'center'}).setOrigin(.5);
  t(W/2,92,'RIMBA STRIKE',66,'#ffd23e');
  t(W/2,142,'JUNGLE RUN-AND-GUN  •  '+VERSION,23,'#b7ffb0');
  t(W/2,198,'Run, jump and shoot in 8 directions.\nClear the jungle, storm the port, break the mech.',19);
  const btn=this.add.rectangle(W/2,292,300,60,0xc62828).setStrokeStyle(3,0xffd23e).setInteractive({useHandCursor:true});
  t(W/2,292,'▶  START MISSION',26);
  btn.on('pointerover',()=>btn.setFillStyle(0xe53935)); btn.on('pointerout',()=>btn.setFillStyle(0xc62828));
  btn.on('pointerdown',()=>this.start(0));
  this.input.keyboard.once('keydown-SPACE',()=>this.start(0));
  this.input.keyboard.once('keydown-ENTER',()=>this.start(0));
  t(W/2,348,'— LOBBY —',18,'#b7ffb0');
  const mkBtn=(x,y,w,label,fn)=>{const b=this.add.rectangle(x,y,w,46,0x274d27).setStrokeStyle(2,0xffd23e).setInteractive({useHandCursor:true});
   t(x,y,label,17);b.on('pointerover',()=>b.setFillStyle(0x356b35));b.on('pointerout',()=>b.setFillStyle(0x274d27));b.on('pointerdown',fn);return b;};
  mkBtn(W/2-170,398,300,'🌴 LEVEL 1 — RIMBA',()=>this.start(0));
  mkBtn(W/2+170,398,300,'⚓ LEVEL 2 — PORT',()=>this.start(1));
  mkBtn(W-196,44,128,'🎬 STORY',()=>this.scene.start('cutscene'));
  const muteBtn=mkBtn(92,44,128,this.sound.mute?'🔇 MUTED':'🔊 SOUND',()=>{this.sound.mute=!this.sound.mute;localStorage.setItem('rs-muted',this.sound.mute?'1':'0');this.scene.restart();});
  t(W/2,H-88,isTouch?'Landscape • Left: move/aim • Right: JUMP + FIRE':'Move: ←→/AD   Aim: ↑↓   Jump: SPACE/Z   Fire: X/J   Pause: P   Mute: M',17,'#ffe9a8');
  t(W/2,H-48,'by Zulfan Amin Taufiq (Tenguu_0) + muse.ai',14,'#cfd8dc');
  window.RS={scene:this,state:()=>({screen:'lobby',version:VERSION,viewW:W,viewH:H})};
 }
 start(level=0){ goLandscape(); this.scene.start('play',{level,score:0,lives:3,kills:0,shots:0,hits:0}); }
}
class Play extends Phaser.Scene{
 constructor(){super('play');}
 init(d){this.level=d.level||0;this.score=d.score||0;this.lives=d.lives??3;this.kills=d.kills||0;this.shots=d.shots||0;this.hits=d.hits||0;this.resume=d.resume||null;}
 create(){
  const L=LEVELS[this.level]; this.L=L;
  this.hp=this.resume?this.resume.hp:3;this.weapon=this.resume?this.resume.weapon:'rifle';this.facing=1;this.invulnUntil=0;this.lastShot=0;
  this.bossActive=false;this.bossDead=false;this.over=false;this.dying=false;this.pose='';
  this.coyoteUntil=0;this.jumpBufferUntil=0;this.wasGround=false;this.dropUntil=0;this.landAt=0;this.recoilUntil=0;
  this.physics.world.setBounds(0,0,L.world,H+240);
  this.cameras.main.setBounds(0,0,L.world,H);
  this.bgTile=this.add.tileSprite(W/2,H/2,W,H,L.bg).setScrollFactor(0).setDepth(-3);
  this.bgTile.tileScaleX=this.bgTile.tileScaleY=1.12;
  // terrain segments with pits (jurang), water below, cliff edges
  this.groundBodies=this.physics.add.staticGroup();
  const segs=[]; let segStart=0;
  L.pits.forEach(([a,b])=>{segs.push([segStart,a]);segStart=b;}); segs.push([segStart,L.world]);
  segs.forEach(([a,b])=>{
    const w=b-a; if(w<=0)return;
    this.add.rectangle(a+w/2,GROUND+31,w,62,L.ground).setDepth(-1);
    this.add.rectangle(a+w/2,GROUND+2,w,5,L.top).setDepth(-1);
    const gb=this.add.rectangle(a+w/2,GROUND+31,w,62,0,0);
    this.physics.add.existing(gb,true); this.groundBodies.add(gb);
  });
  L.pits.forEach(([a,b])=>{
    const water=this.add.rectangle((a+b)/2,H-14,b-a,30,this.level?0x1565c0:0x1b7a6e,.85).setDepth(-1);
    this.tweens.add({targets:water,alpha:.55,duration:700,yoyo:true,repeat:-1});
    this.add.rectangle(a+4,GROUND+28,8,56,0x4e342e).setDepth(-1);
    this.add.rectangle(b-4,GROUND+28,8,56,0x4e342e).setDepth(-1);
  });
  this.platforms=this.physics.add.staticGroup();
  L.plats.forEach(([x,y,w])=>{
    this.add.image(x,y+4,'bridge').setDisplaySize(w,34).setDepth(-1);
    this.add.rectangle(x,y-8,w,4,L.top).setDepth(-1);
    const p=this.add.rectangle(x,y,w,14,0,0); this.physics.add.existing(p,true); p.setData('oneway',true); this.platforms.add(p);
  });
  // obstacles: cover (destructible), spikes, bridge, moving platform, decor
  this.covers=this.physics.add.staticGroup();
  L.covers.forEach(([x,kind])=>{
    const c=this.covers.create(x,GROUND-38,kind).setScale(.57).setDepth(2);
    c.setData({kind,hp:kind==='barrel'?1:4}); c.refreshBody();
    c.body.setSize(125,108).setOffset(32,42);
  });
  this.spikeGroup=this.physics.add.staticGroup();
  L.spikes.forEach(x=>{
    const sp=this.spikeGroup.create(x,GROUND-26,'spikes').setScale(.5).setDepth(2);
    sp.refreshBody(); sp.body.setSize(120,62).setOffset(35,88);
  });
  const [ba,bb]=L.pits[L.bridge];
  for(let x=ba+42;x<bb;x+=84)this.add.image(x,GROUND-16,'bridge').setScale(.5).setDepth(1);
  const bridgeBody=this.add.rectangle((ba+bb)/2,GROUND+7,bb-ba,14,0,0);
  this.physics.add.existing(bridgeBody,true); this.groundBodies.add(bridgeBody);
  const [ma,mb]=L.pits[L.mover];
  this.mover=this.physics.add.image((ma+mb)/2,GROUND-58,'bridge').setScale(.57).setDepth(2);
  this.mover.body.setAllowGravity(false); this.mover.setImmovable(true);
  this.mover.body.setSize(this.mover.width*.8,26).setOffset(this.mover.width*.1,this.mover.height*.42);
  this.moverBaseX=(ma+mb)/2; this.moverPrevX=this.mover.x;
  L.decor.forEach(([x,kind])=>this.add.image(x,GROUND-42,kind).setScale(.6).setDepth(-1).setAlpha(.95));
  this.lastSafeX=120;
  // hero — normalized 360x320 frames, feet baseline aligned
  this.hero=this.physics.add.sprite(this.resume?this.resume.x:120,GROUND-80,'hero-idle').setScale(.75).setDepth(5);
  this.setHeroBody(false);
  this.hero.setCollideWorldBounds(true); this.hero.body.setMaxVelocity(320,900);
  this.physics.add.collider(this.hero,this.groundBodies);
  this.physics.add.collider(this.hero,this.covers);
  this.physics.add.collider(this.hero,this.mover);
  this.physics.add.collider(this.hero,this.platforms,null,(a,b)=>{
    const h=a===this.hero?a:b, p=a===this.hero?b:a; // group-vs-sprite order swap
    if(this.time.now<this.dropUntil)return false;
    return h.body.velocity.y>=-10 && (h.body.bottom-p.body.top)<28;
  });
  this.cameras.main.startFollow(this.hero,true,.14,.14); this.cameras.main.setDeadzone(200,110); this.cameras.main.setFollowOffset(-70,0);
  this.bullets=this.physics.add.group({maxSize:70});
  this.ebullets=this.physics.add.group({maxSize:70});
  this.enemies=this.physics.add.group();
  this.pickups=this.physics.add.group();
  this.physics.add.collider(this.enemies,this.groundBodies);
  this.physics.add.collider(this.pickups,this.groundBodies);
  this.physics.add.collider(this.pickups,this.platforms);
  // Phaser overlap: group-vs-sprite passes (sprite, member); group-vs-group passes (memberA, memberB) — QC-verified
  this.physics.add.overlap(this.bullets,this.enemies,(b,e)=>this.hitEnemy(b,e));
  this.physics.add.overlap(this.ebullets,this.hero,(hero,b)=>{b.destroy();this.hurtHero();});
  this.physics.add.overlap(this.enemies,this.hero,(hero,e)=>{
    if(e.getData('kind')!=='boss'&&!e.getData('dead'))this.killEnemy(e,false);
    this.hurtHero();
  });
  this.physics.add.overlap(this.pickups,this.hero,(hero,p)=>this.takePickup(p));
  this.physics.add.overlap(this.bullets,this.groundBodies,(b)=>b.destroy());
  this.physics.add.overlap(this.ebullets,this.groundBodies,(b)=>{this.spark(b.x,b.y,0xff7043,4);b.destroy();});
  this.physics.add.overlap(this.bullets,this.covers,(b,c)=>{b.destroy();this.hitCover(c);});
  this.physics.add.overlap(this.ebullets,this.covers,(b)=>{this.spark(b.x,b.y,0xffd23e,4);b.destroy();});
  this.physics.add.overlap(this.hero,this.spikeGroup,()=>{if(!this.dying){this.invulnUntil=Math.min(this.invulnUntil,this.time.now);this.hurtHero();this.hero.setVelocityY(-430);}});
  this.spawns=[]; const S=(x,kind,n=1)=>this.spawns.push({x,kind,n,done:false});
  for(let x=700;x<L.world-1000;x+=430){S(x,'runner',2);S(x+190,'drone',1);if(x>1300)S(x+310,'kneel',1);if(x>2200)S(x+95,'turret',1);}
  L.turrets.forEach(([x,y])=>this.spawns.push({x:x-40,kind:'turretHigh',n:1,done:false,ty:y}));
  S(L.world-780,'boss',1);
  this.keys=this.input.keyboard.addKeys('LEFT,RIGHT,UP,DOWN,A,D,W,S,SPACE,Z,X,J,P,M,ESC');
  this.input.addPointer(3);
  this.touch={left:false,right:false,up:false,down:false,fire:false};
  this.makeTouch();
  const pause=()=>{if(!this.over&&!this.dying){this.music.pause();this.scene.pause();this.scene.launch('pause');}};
  this.keys.P.on('down',pause); this.keys.ESC.on('down',pause);
  this.keys.M.on('down',()=>this.toggleMute());
  this.onVis=()=>{if(document.hidden)pause();};
  document.addEventListener('visibilitychange',this.onVis);
  this.events.once('shutdown',()=>document.removeEventListener('visibilitychange',this.onVis));
  // audio — backsound prominent, sfx below it (Zulfan 20:32)
  this.music=this.sound.add('music',{loop:true,volume:.82}); this.music.play();
  this.sfx={}; ['shoot','boom','jump','hurt','power'].forEach(k=>{
    const sv={shoot:.34,boom:.4,jump:.3,hurt:.34,power:.32}[k];this.sfx[k]=this.sound.add(k,{volume:sv});this.sfx[k].setVolume(sv);});
  this.voice={}; ['start','boss','clear','win','hurt','power'].forEach(k=>{this.voice[k]=this.sound.add('voice-'+k,{volume:.62});this.voice[k].setVolume(.62);});
  this.lastVoiceAt=0;
  if(!this.resume)this.time.delayedCall(350,()=>this.playVoice('start'));
  const hud=(x,y,s,size=20,color='#fff')=>this.add.text(x,y,s,{fontFamily:'Arial Black,Arial',fontSize:size+'px',color,stroke:'#000',strokeThickness:5}).setScrollFactor(0).setDepth(50);
  this.hudScore=hud(18,12,'SCORE 0'); this.hudHp=hud(18,42,'♥♥♥',22,'#ff8a80');
  this.hudWeapon=hud(18,74,'RIFLE',16,'#ffe9a8');
  this.hudLevel=hud(W-82,12,L.name,16,'#b7ffb0').setOrigin(1,0);
  this.bossBarBg=this.add.rectangle(W/2,32,420,18,0x000000,.65).setScrollFactor(0).setDepth(50).setVisible(false);
  this.bossBar=this.add.rectangle(W/2-206,32,412,12,0xe53935).setScrollFactor(0).setDepth(51).setOrigin(0,.5).setVisible(false);
  this.bossLabel=hud(W/2,50,'',15,'#ffb3ab').setOrigin(.5,0);
  const banner=hud(W/2,150,L.name,40,'#ffd23e').setOrigin(.5);
  this.tweens.add({targets:banner,alpha:0,delay:1500,duration:700,onComplete:()=>banner.destroy()});
  if(isTouch){
    this.pauseBtn=this.add.circle(W-42,124,24,0x000000,.4).setScrollFactor(0).setDepth(60).setInteractive();
    this.pauseTxt=this.add.text(W-42,124,'❚❚',{fontSize:'16px',color:'#fff'}).setOrigin(.5).setScrollFactor(0).setDepth(61);
    this.pauseBtn.on('pointerdown',pause);
  }
  this.updateHud();
  window.RS={scene:this,state:()=>({screen:'play',version:VERSION,level:this.level,
    x:Math.round(this.hero.x),y:Math.round(this.hero.y),pose:this.pose,texture:this.hero.texture.key,
    hp:this.hp,lives:this.lives,score:this.score,kills:this.kills,weapon:this.weapon,
    enemies:this.enemies.countActive(),bossActive:this.bossActive,
    bossHp:this.boss&&this.boss.active?this.boss.getData('hp'):null,bossDead:this.bossDead,over:this.over,
    musicVol:this.music.volume,voiceVol:this.voice?this.voice.start.volume:0,sfxVol:this.sfx?this.sfx.shoot.volume:0,viewW:W,viewH:H,muted:this.sound.mute,fps:Math.round(this.game.loop.actualFps)})};
 }
 playVoice(k){const v=this.voice&&this.voice[k];if(!v||this.sound.mute)return;
  if(this.time.now-this.lastVoiceAt<700&&k==='hurt')return; this.lastVoiceAt=this.time.now;
  Object.values(this.voice).forEach(o=>o.isPlaying&&o.stop());
  if(this.music)this.tweens.add({targets:this.music,volume:.42,duration:120});
  v.play();
  v.once('complete',()=>{if(this.music&&this.music.isPlaying)this.tweens.add({targets:this.music,volume:.82,duration:350});});
 }
 hitstop(ms){if(this._hitstop)return;this._hitstop=true;this.physics.world.timeScale=6;
  setTimeout(()=>{this.physics.world.timeScale=1;this._hitstop=false;},ms);}
 scorePop(x,y,txt){const t=this.add.text(x,y,txt,{fontFamily:'Arial Black',fontSize:'19px',color:'#ffe082',stroke:'#000',strokeThickness:4}).setOrigin(.5).setDepth(20);
  this.tweens.add({targets:t,y:y-46,alpha:0,duration:750,onComplete:()=>t.destroy()});}
 layout(){ if(this.bgTile){this.bgTile.setPosition(W/2,H/2);this.bgTile.setSize(W,H);}
  if(this.hudLevel)this.hudLevel.setPosition(W-82,12);
  if(this.bossBarBg)this.bossBarBg.setPosition(W/2,32);
  if(this.bossBar)this.bossBar.setPosition(W/2-206,32);
  if(this.bossLabel)this.bossLabel.setPosition(W/2,50);
  if(this.pauseBtn)this.pauseBtn.setPosition(W-42,124);
  if(this.pauseTxt)this.pauseTxt.setPosition(W-42,124);
  (this.touchBtns||[]).forEach(b=>{if(b.ax){b.c.setPosition(b.ax(),b.ay());b.t.setPosition(b.ax(),b.ay());}});
  if(this.cameras&&this.L)this.cameras.main.setBounds(this.bossActive?this.L.world-W:0,0,this.bossActive?W:this.L.world,H);
  if(this.physics&&this.L)this.physics.world.setBounds(0,0,this.L.world,H+240);
 }
 setHeroBody(crouch){
  if(this.crouchBody===crouch)return; this.crouchBody=crouch;
  if(crouch)this.hero.body.setSize(73,113).setOffset(73,80);
  else this.hero.body.setSize(59,166).setOffset(81,27);
 }
 toggleMute(){this.sound.mute=!this.sound.mute;localStorage.setItem('rs-muted',this.sound.mute?'1':'0');}
 makeTouch(){
  if(!isTouch)return;
  this.touchBtns=[];const btn=(x,y,label,key,r=36,ax=null,ay=null)=>{
    const c=this.add.circle(x,y,r,0x000000,.34).setStrokeStyle(2,0xffffff,.35).setScrollFactor(0).setDepth(60).setInteractive();
    const tx=this.add.text(x,y,label,{fontSize:label.length>2?'15px':'22px',color:'#fff',fontFamily:'Arial Black'}).setOrigin(.5).setScrollFactor(0).setDepth(61);
    const on=p=>{this.touch[key]=true;c.setFillStyle(0xffd23e,.45);if(key==='jump')this.jumpBufferUntil=this.time.now+140;};
    const off=()=>{this.touch[key]=false;c.setFillStyle(0x000000,.34);};
    c.on('pointerdown',on);c.on('pointerup',off);c.on('pointerout',off);c.on('pointerupoutside',off);this.touchBtns.push({c,t:tx,ax,ay,x,y});
  };
  btn(62,H-62,'◀','left',36,()=>62,()=>H-62);btn(158,H-62,'▶','right',36,()=>158,()=>H-62);btn(110,H-150,'▲','up',32,()=>110,()=>H-150);btn(110,H-222,'▼','down',32,()=>110,()=>H-222);
  btn(W-62,H-62,'FIRE','fire',42,()=>W-62,()=>H-62);btn(W-168,H-62,'JUMP','jump',42,()=>W-168,()=>H-62);
 }
 updateHud(){
  this.hudScore.setText('SCORE '+this.score+'   LIVES '+Math.max(0,this.lives));
  this.hudHp.setText('♥'.repeat(Math.max(0,this.hp))+'♡'.repeat(Math.max(0,3-this.hp)));
  this.hudWeapon.setText({rifle:'RIFLE',spread:'SPREAD GUN',rapid:'RAPID FIRE',laser:'LASER'}[this.weapon]);
 }
 inputState(){
  const k=this.keys,t=this.touch;
  return{left:k.LEFT.isDown||k.A.isDown||t.left,right:k.RIGHT.isDown||k.D.isDown||t.right,
   up:k.UP.isDown||k.W.isDown||t.up,down:k.DOWN.isDown||k.S.isDown||t.down,
   fire:k.X.isDown||k.J.isDown||t.fire,
   jumpHeld:k.SPACE.isDown||k.Z.isDown||t.jump};
 }
 aimDir(inp,onGround){
  let dx=inp.left?-1:inp.right?1:0, dy=inp.up?-1:inp.down?1:0;
  if(dx===0&&dy===0)dx=this.facing;
  if(dx===0&&dy===1&&onGround)dx=this.facing;      // crouch: diagonal down-forward
  if(dx===0&&dy===-1)dx=0;                          // straight up
  const len=Math.hypot(dx,dy)||1;
  return{dx:dx/len,dy:dy/len,rawX:dx,rawY:dy};
 }
 shoot(time,inp,onGround){
  const rate={rifle:165,spread:255,rapid:78,laser:125}[this.weapon];
  if(time-this.lastShot<rate)return; this.lastShot=time;
  const a=this.aimDir(inp,onGround), crouch=inp.down&&onGround&&!inp.left&&!inp.right;
  const mx=this.hero.x+a.dx*52, my=this.hero.y+(crouch?2:-26)+a.dy*44;
  const angles=this.weapon==='spread'?[-.27,-.135,0,.135,.27]:[0];
  const base=Math.atan2(a.dy,a.dx);
  angles.forEach(off=>{
    const b=this.bullets.create(mx,my,'bullet'); if(!b)return;
    b.setDepth(6);b.body.setAllowGravity(false);b.body.setSize(10,10);
    const sp=this.weapon==='laser'?1020:800;
    b.setVelocity(Math.cos(base+off)*sp,Math.sin(base+off)*sp);
    b.setRotation(base+off);
    if(this.weapon==='laser')b.setTint(0x7df9ff).setScale(2.1,1.1);
    this.time.delayedCall(850,()=>b.active&&b.destroy());
    this.shots++;
  });
  const flash=this.add.image(mx+a.dx*14,my+a.dy*14,'glow').setScale(.55).setTint(0xffd23e).setDepth(7);
  this.tweens.add({targets:flash,alpha:0,scale:.25,duration:65,onComplete:()=>flash.destroy()});
  const shell=this.add.image(this.hero.x,this.hero.y-30,'dust').setTint(0xffd23e).setDepth(7);
  this.tweens.add({targets:shell,x:shell.x-this.facing*26,y:shell.y+34,rotation:3,alpha:0,duration:380,onComplete:()=>shell.destroy()});
  this.recoilUntil=time+90;
  this.sfx.shoot.play({rate:.94+Math.random()*.12,volume:.34});
 }
 spawn(kind,x){
  let e; const lvl=this.level;
  if(kind==='runner'){e=this.enemies.create(x,GROUND-62,'soldier0').setScale(.71);e.setData({kind,hp:1,score:100});e.play('erun');}
  else if(kind==='kneel'){e=this.enemies.create(x,GROUND-62,'soldier-kneel').setScale(.71);e.setData({kind,hp:2,score:150,nextShot:this.time.now+900});}
  else if(kind==='drone'){e=this.enemies.create(x,185,'drone').setScale(.85);e.setData({kind,hp:2,score:200,nextShot:this.time.now+1100,baseY:185,seed:Math.random()*9});e.body.setAllowGravity(false);}
  else if(kind==='turret'||kind==='turretHigh'){e=this.enemies.create(x,kind==='turretHigh'?(this.spawnY||GROUND-120):GROUND-42,'turret').setScale(.6);e.setData({kind:'turret',hp:5,score:300,nextShot:this.time.now+1000});e.setImmovable(true);e.body.setAllowGravity(false);e.setPushable(false);}
  else if(kind==='boss'){
    e=this.enemies.create(this.L.world-320,GROUND-118,'boss').setScale(.94);
    const hp=48+lvl*36;
    e.setData({kind,hp,maxHp:hp,score:2000,nextShot:this.time.now+1300,summonAt:0});
    e.setImmovable(true);e.body.setAllowGravity(false);e.setPushable(false);
    e.play('bossidle'); this.boss=e; this.bossActive=true; this.playVoice('boss');
    this.bossBarBg.setVisible(true);this.bossBar.setVisible(true);
    this.bossLabel.setText(lvl===0?'⚠ RIMBA GUARDIAN ⚠':'⚠ PORT MECH — FINAL BOSS ⚠');
    this.cameras.main.shake(420,.006);
    // lock arena: camera stops scrolling, hero cannot retreat past left edge
    this.cameras.main.setBounds(this.L.world-W,0,W,H);
  }
  if(e){e.setDepth(4);const bw=kind==='boss'?.5:.42,bh=kind==='drone'?.7:.86;
    e.body.setSize(e.width*bw,e.height*bh).setOffset(e.width*(1-bw)/2,e.height*(1-bh)-4);}
  return e;
 }
 telegraph(e){
  const gl=this.add.image(e.x-34,e.y-14,'glow').setTint(0xff5252).setScale(.4).setDepth(7);
  this.tweens.add({targets:gl,scale:1.1,alpha:.15,duration:240,onComplete:()=>gl.destroy()});
 }
 enemyShoot(e,spread=0){
  if(!e.active||this.over||this.dying)return;
  const sx=e.x-(e.getData('kind')==='boss'?88:36), sy=e.y-(e.getData('kind')==='boss'?6:16);
  const dx=this.hero.x-sx, dy=(this.hero.y-18)-sy, len=Math.hypot(dx,dy)||1;
  const offs=spread?[-spread,0,spread]:[0];
  offs.forEach(off=>{
    const b=this.ebullets.create(sx,sy,'ebullet'); if(!b)return;
    b.setDepth(6);b.body.setAllowGravity(false);b.body.setSize(11,11);
    const c=Math.cos(off),s=Math.sin(off),sp=e.getData('kind')==='boss'?315:285;
    b.setVelocity(((dx/len)*c-(dy/len)*s)*sp,((dx/len)*s+(dy/len)*c)*sp);
    this.time.delayedCall(3400,()=>b.active&&b.destroy());
  });
  if(e.getData('kind')==='boss'){e.stop();e.setTexture('boss-fire');
    this.time.delayedCall(260,()=>{if(e.active&&!e.getData('dead'))e.play('bossidle');});}
 }
 hitEnemy(b,e){
  b.destroy(); if(!e.active||e.getData('dead'))return; this.hits++;
  const hp=e.getData('hp')-(this.weapon==='laser'?2:1); e.setData('hp',hp);
  e.setTintFill(0xffffff); this.time.delayedCall(55,()=>e.active&&e.clearTint());
  this.spark(b.x,b.y,0xffd23e,5);
  if(e.getData('kind')==='boss'){
    this.bossBar.width=412*Math.max(0,hp/e.getData('maxHp'));
    if(hp/e.getData('maxHp')<.4&&e.texture.key!=='boss-damaged'){e.stop();e.setTexture('boss-damaged');}
  }
  if(hp<=0)this.killEnemy(e,true);
 }
 killEnemy(e,byPlayer){
  if(!e.active||e.getData('dead'))return;
  const kind=e.getData('kind'); e.setData('dead',true);
  if(byPlayer){this.score+=e.getData('score')||100;this.kills++;this.hitstop(kind==='boss'?90:38);
    const pop=this.add.text(e.x,e.y-64,'+'+(e.getData('score')||100),{fontFamily:'Arial Black',fontSize:'17px',color:'#ffd23e',stroke:'#000',strokeThickness:4}).setOrigin(.5).setDepth(20);
    this.tweens.add({targets:pop,y:pop.y-42,alpha:0,duration:800,onComplete:()=>pop.destroy()});
  }
  this.sfx.boom.play();
  if(kind==='runner'||kind==='kneel'){
    e.stop();e.setTexture('soldier-death');e.body.enable=false;
    this.tweens.add({targets:e,y:e.y+16,alpha:0,duration:520,ease:'Quad.easeIn',onComplete:()=>e.destroy()});
    this.explosion(e.x,e.y,.55);
  }else{
    this.explosion(e.x,e.y,kind==='boss'?2.4:1);
    e.destroy();
  }
  if(byPlayer&&(kind==='drone'||kind==='turret'||Math.random()<.13)){
    const p=this.pickups.create(e.x,Math.min(e.y,GROUND-90),'capsule'); p.setDepth(6);
    const wpn=['spread','rapid','laser'][Math.floor(Math.random()*3)];
    p.setData('weapon',wpn);
    const label=this.add.text(p.x,p.y,wpn[0].toUpperCase(),{fontFamily:'Arial Black',fontSize:'17px',color:'#5d2c00'}).setOrigin(.5).setDepth(7);
    p.setData('label',label);
    p.setVelocity(Phaser.Math.Between(-35,35),-170);p.setBounce(.35);p.body.setSize(34,22);
    this.tweens.add({targets:[p,label],alpha:.2,duration:280,yoyo:true,repeat:-1,delay:6500});
    this.time.delayedCall(9000,()=>{if(p.active){label.destroy();p.destroy();}});
  }
  this.updateHud();
  if(kind==='boss'){this.bossDead=true;this.bossActive=false;this.levelClear();}
 }
 explosion(x,y,scale=1){
  for(let i=0;i<Math.round(15*scale);i++){
    const p=this.add.image(x,y,'glow').setTint([0xffd23e,0xff7043,0xe53935][i%3]).setScale(.45+Math.random()).setDepth(8);
    this.tweens.add({targets:p,x:x+Phaser.Math.Between(-95,95)*scale,y:y+Phaser.Math.Between(-95,55)*scale,
      alpha:0,scale:.08,duration:400+Math.random()*320,onComplete:()=>p.destroy()});
  }
  this.cameras.main.shake(110,.0035*scale);
 }
 spark(x,y,tint,n){
  for(let i=0;i<n;i++){const p=this.add.image(x,y,'glow').setTint(tint).setScale(.28).setDepth(8);
    this.tweens.add({targets:p,x:x+Phaser.Math.Between(-34,34),y:y+Phaser.Math.Between(-30,22),alpha:0,duration:230,onComplete:()=>p.destroy()});}
 }
 splash(x){for(let i=0;i<14;i++){const p=this.add.image(x,H-26,'glow').setTint(0x4fc3f7).setScale(.4).setDepth(8);
   this.tweens.add({targets:p,x:x+Phaser.Math.Between(-55,55),y:H-26-Phaser.Math.Between(25,80),alpha:0,duration:480,onComplete:()=>p.destroy()});}}
 dust(x,y,n=4){
  for(let i=0;i<n;i++){const p=this.add.image(x+Phaser.Math.Between(-14,14),y,'dust').setAlpha(.55).setDepth(3);
    this.tweens.add({targets:p,x:p.x+Phaser.Math.Between(-30,10),y:p.y-Phaser.Math.Between(4,18),alpha:0,scale:1.8,duration:420,onComplete:()=>p.destroy()});}
 }
 takePickup(p){
  if(!p.active)return;
  this.weapon=p.getData('weapon');
  const label=p.getData('label'); if(label)label.destroy();
  p.destroy(); this.sfx.power.play(); this.playVoice('power'); this.score+=250; this.updateHud();
  const t=this.add.text(this.hero.x,this.hero.y-112,this.weapon.toUpperCase()+'!',{fontFamily:'Arial Black',fontSize:'23px',color:'#ffd23e',stroke:'#000',strokeThickness:5}).setOrigin(.5).setDepth(20);
  this.tweens.add({targets:t,y:t.y-52,alpha:0,duration:1100,onComplete:()=>t.destroy()});
 }
 hitCover(c){
  if(!c.active)return;
  const hp=c.getData('hp')-1; c.setData('hp',hp);
  c.setTintFill(0xffffff); this.time.delayedCall(55,()=>c.active&&c.clearTint());
  if(hp>0)return;
  const kind=c.getData('kind');
  this.explosion(c.x,c.y,kind==='barrel'?1.7:.8); this.sfx.boom.play(); this.score+=kind==='barrel'?200:100;
  if(kind==='barrel'){
    this.enemies.getChildren().slice().forEach(e=>{if(e.active&&Math.abs(e.x-c.x)<190&&Math.abs(e.y-c.y)<150)this.killEnemy(e,true);});
    if(Math.abs(this.hero.x-c.x)<120)this.hurtHero();
  }
  c.destroy(); this.updateHud();
 }
 hurtHero(){
  const now=this.time.now;
  if(this.over||this.dying||now<this.invulnUntil)return;
  this.invulnUntil=now+1350; this.hp--; this.weapon='rifle'; this.sfx.hurt.play(); this.playVoice('hurt'); if(navigator.vibrate)navigator.vibrate(45); this.updateHud();
  this.hero.setTintFill(0xff5252); this.cameras.main.shake(170,.007);
  this.hero.setVelocity(-this.facing*150,-260);
  this.time.delayedCall(90,()=>this.hero.active&&this.hero.clearTint());
  this.tweens.add({targets:this.hero,alpha:.25,duration:105,yoyo:true,repeat:5,onComplete:()=>{this.hero.alpha=1;}});
  if(this.hp<=0)this.heroDeath();
 }
 heroDeath(){
  this.dying=true; this.lives--; this.explosion(this.hero.x,this.hero.y,1.3);
  this.hero.stop(); this.hero.setTexture('hero-death'); this.hero.setVelocity(-this.facing*90,-300);
  this.updateHud();
  this.time.delayedCall(1150,()=>{
    if(this.lives<0){this.gameOver(false);return;}
    this.hp=3;this.dying=false;this.weapon='rifle';
    const rx=this.bossActive?this.L.world-W+150:Math.max(120,this.cameras.main.scrollX+150);
    this.hero.setPosition(rx,GROUND-170);this.hero.setVelocity(0,0);this.hero.setTexture('hero-fall');this.hero.alpha=1;
    this.invulnUntil=this.time.now+2300;this.updateHud();
  });
 }
 levelClear(){
  if(this.over)return; this.over=true; this.playVoice(this.level===0?'clear':'win'); this.hitstop(90);
  const banner=this.add.text(W/2,190,this.level===0?'LEVEL CLEAR!':'FINAL BOSS DOWN!',{fontFamily:'Arial Black',fontSize:'46px',color:'#ffd23e',stroke:'#000',strokeThickness:7})
    .setOrigin(.5).setScrollFactor(0).setDepth(55);
  this.time.delayedCall(1500,()=>{
    this.music.stop();
    if(this.level===0)this.scene.start('play',{level:1,score:this.score,lives:this.lives,kills:this.kills,shots:this.shots,hits:this.hits});
    else this.gameOver(true);
  });
 }
 gameOver(won){
  this.over=true; this.music.stop();
  this.scene.start('end',{won,score:this.score,kills:this.kills,shots:this.shots,hits:this.hits});
 }
 setPose(pose,texture){
  if(this.pose===pose)return; this.pose=pose;
  if(pose==='run'){if(!this.hero.anims.isPlaying||this.hero.anims.currentAnim.key!=='run')this.hero.play('run');}
  else{this.hero.stop();this.hero.setTexture(texture);}
 }
 update(time,delta){
  if(this.over)return;
  const h=this.hero,inp=this.inputState();
  this.bgTile.tilePositionX=this.cameras.main.scrollX*.42;
  const camL=this.cameras.main.scrollX-140,camR=this.cameras.main.scrollX+W+180;
  this.bullets.getChildren().slice().forEach(b=>{if(b.x<camL||b.x>camR||b.y<-90||b.y>H+40)b.destroy();});
  this.ebullets.getChildren().slice().forEach(b=>{if(b.x<camL||b.x>camR||b.y<-90||b.y>H+40)b.destroy();});
  this.pickups.getChildren().forEach(p=>{const l=p.getData('label');if(l&&p.active)l.setPosition(p.x,p.y);});
  const onGround=h.body.blocked.down||h.body.touching.down;
  if(onGround){this.coyoteUntil=time+105;
    if(!this.wasGround&&!this.dying){this.landAt=time;this.dust(h.x,GROUND-4,5);
}
  }
  this.wasGround=onGround;
  if(Phaser.Input.Keyboard.JustDown(this.keys.SPACE)||Phaser.Input.Keyboard.JustDown(this.keys.Z))
    this.jumpBufferUntil=time+130;
  if(!this.dying){
    const crouch=inp.down&&onGround&&!inp.left&&!inp.right;
    this.setHeroBody(crouch);
    if(inp.left&&!crouch){h.setVelocityX(-272);this.facing=-1;}
    else if(inp.right&&!crouch){h.setVelocityX(272);this.facing=1;}
    else h.setVelocityX(Phaser.Math.Linear(h.body.velocity.x,0,onGround?.45:.12));
    if(time<this.jumpBufferUntil&&time<this.coyoteUntil){
      if(crouch){this.dropUntil=time+240;this.jumpBufferUntil=0;h.y+=8;}
      else{h.setVelocityY(-635);this.sfx.jump.play();this.jumpBufferUntil=0;this.coyoteUntil=0;this.dust(h.x,h.body.bottom,4);}
    }
    if(!inp.jumpHeld&&h.body.velocity.y<-400)h.setVelocityY(-400); // gentle variable jump
    h.body.setGravityY(h.body.velocity.y>60?620:0); // fall heavier than rise (game-feel ref)
    h.setFlipX(this.facing<0); this.cameras.main.followOffset.x=Phaser.Math.Linear(this.cameras.main.followOffset.x,-this.facing*70,.045);
    const moving=inp.left||inp.right;
    if(crouch)this.setPose('crouch','hero-crouch');
    else if(!onGround)this.setPose(h.body.velocity.y<40?'jump':'fall',h.body.velocity.y<40?'hero-jump':'hero-fall');
    else if(inp.up&&moving)this.setPose('diag','hero-diag');
    else if(inp.up)this.setPose('up','hero-up');
    else if(moving){this.setPose('run');
      if(time%170<delta)this.dust(h.x-this.facing*18,GROUND-3,2);}
    else this.setPose(inp.fire||time<this.recoilUntil?'shoot':'idle',inp.fire||time<this.recoilUntil?'hero-shoot':'hero-idle');
    // NOTE: no scale squash on hero — it mutates the arcade body and drops him through floors
    if(inp.fire)this.shoot(time,inp,onGround);
  }
  // Contra rule: cannot retreat past camera left edge
  const minX=this.cameras.main.scrollX+34;
  if(h.x<minX){h.x=minX;if(h.body.velocity.x<0)h.setVelocityX(0);}
  if(this.bossActive&&this.boss&&this.boss.active&&h.x>this.boss.x-265){h.x=this.boss.x-265;if(h.body.velocity.x>0)h.setVelocityX(0);}
  // moving platform over pit (carries hero)
  if(this.mover&&this.mover.active){
    const dx=this.mover.x-this.moverPrevX;
    const standing=Math.abs(h.body.bottom-this.mover.body.top)<18&&Math.abs(h.x-this.mover.x)<95&&onGround;
    if(standing)h.x+=dx;
    this.mover.setVelocityX(Math.cos(time/1150)*54);
    this.moverPrevX=this.mover.x;
  }
  const overPit=this.L.pits.some(([a,b])=>h.x>a+8&&h.x<b-8);
  if(onGround&&!overPit&&h.y>GROUND-140)this.lastSafeX=h.x;
  if(h.y>GROUND+46&&overPit&&!this.dying){
    this.splash(h.x); this.invulnUntil=0; this.hp=Math.min(this.hp,2); this.hurtHero();
    if(!this.dying)h.setPosition(Math.max(120,this.lastSafeX-30),GROUND-90);
    h.setVelocity(0,0);
  }
  if(h.y>H+70&&!this.dying){h.setPosition(Math.max(120,this.lastSafeX),GROUND-180);h.setVelocity(0,0);}
  // spawns (cap alive so waves stay fair + FPS stable)
  this.spawns.forEach(s=>{
    if(s.done||h.x<=s.x-830)return;
    if(s.kind==='boss'&&h.x<this.L.world-620)return; // arena lock only after last pit
    if(s.kind!=='boss'&&this.enemies.countActive()>=8)return; // retry next frames
    s.done=true;
    for(let i=0;i<s.n;i++){
      this.spawnY=s.ty;
      const sx=s.kind==='turretHigh'?s.x+40:(s.kind==='boss'?undefined:Math.min(this.L.world-140,Math.max(h.x+880,s.x+860)+i*135));
      this.spawn(s.kind,sx);
    }
  });
  this.enemies.getChildren().slice().forEach(e=>{
    if(!e.active||e.getData('dead'))return;
    const kind=e.getData('kind');
    if(e.x<this.cameras.main.scrollX-280&&kind!=='boss'){e.destroy();return;}
    if(kind==='runner'){
      const dir=e.x>h.x?-1:1;
      e.setVelocityX(dir*(108+this.level*24)); e.setFlipX(dir>0);
      e.y+=Math.sin(time/90+e.x/40)*.35;
    }else if(kind==='drone'){
      e.y=e.getData('baseY')+Math.sin(time/270+e.getData('seed'))*34;
      e.setVelocityX(e.x>h.x+270?-82:e.x<h.x-40?60:0);
      e.setRotation(Phaser.Math.Clamp(e.body.velocity.x/900,-.12,.12));
      if(time>e.getData('nextShot')&&Math.abs(e.x-h.x)<610&&!this.dying){
        e.setData('nextShot',time+1950);this.telegraph(e);
        this.time.delayedCall(240,()=>this.enemyShoot(e));
      }
    }else if(kind==='kneel'){
      e.setFlipX(e.x<h.x);
      if(time>e.getData('nextShot')&&Math.abs(e.x-h.x)<630&&!this.dying){
        e.setData('nextShot',time+1750);this.telegraph(e);
        this.time.delayedCall(240,()=>this.enemyShoot(e));
      }
    }else if(kind==='turret'){
      e.setRotation(Math.sin(time/700+e.x)*.05);
      if(time>e.getData('nextShot')&&Math.abs(e.x-h.x)<690&&!this.dying){
        e.setData('nextShot',time+1550);this.telegraph(e);
        this.time.delayedCall(240,()=>this.enemyShoot(e,.12));
      }
    }else if(kind==='boss'){
      const frac=e.getData('hp')/e.getData('maxHp');
      if(time>e.getData('nextShot')&&!this.dying){
        e.setData('nextShot',time+(frac<.4?900:1300));
        this.telegraph(e);
        this.time.delayedCall(240,()=>this.enemyShoot(e,frac<.4?.3:.18));
        if(time>e.getData('summonAt')&&this.enemies.countActive()<5){
          e.setData('summonAt',time+5200);
          if(frac<.65)this.spawn('drone',e.x-270);
          if(frac<.4)this.spawn('runner',e.x-310);
        }
      }
    }
  });
 }
}
class Pause extends Phaser.Scene{
 constructor(){super('pause');}
 create(){
  this.add.rectangle(W/2,H/2,W,H,0x000000,.62);
  const t=(y,s,size,color='#fff')=>this.add.text(W/2,y,s,{fontFamily:'Arial Black,Arial',fontSize:size+'px',color,stroke:'#000',strokeThickness:5}).setOrigin(.5);
  t(H/2-95,'PAUSED',46,'#ffd23e');
  const mk=(y,label,fn)=>{
    const b=this.add.rectangle(W/2,y,280,52,0x274d27).setStrokeStyle(2,0xffd23e).setInteractive({useHandCursor:true});
    t(y,label,22); b.on('pointerdown',fn);
  };
  const resume=()=>{const p=this.scene.get('play');this.scene.stop();this.scene.resume('play');if(p.music)p.music.resume();};
  mk(H/2-15,'▶ RESUME',resume);
  mk(H/2+55,'↻ RESTART LEVEL',()=>{this.scene.stop();this.scene.start('play',{level:this.scene.get('play').level,score:0,lives:3});});
  mk(H/2+125,'⌂ TITLE',()=>{this.scene.stop('play');this.scene.start('title');});
  this.input.keyboard.once('keydown-P',resume);
  this.input.keyboard.once('keydown-ESC',resume);
 }
}
class End extends Phaser.Scene{
 constructor(){super('end');}
 init(d){this.won=d.won;this.score=d.score;this.kills=d.kills;this.shots=d.shots||0;this.hits=d.hits||0;}
 create(){
  this.add.image(W/2,H/2,this.won?'bg-jungle':'bg-city').setDisplaySize(W,H);
  this.add.rectangle(W/2,H/2,W,H,0x000000,.55);
  const hero=this.add.sprite(W*.2,400,this.won?'hero-idle':'hero-death').setScale(.82);
  if(this.won)this.tweens.add({targets:hero,y:392,duration:500,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});
  const t=(y,s,size,color='#fff')=>this.add.text(W/2,y,s,{fontFamily:'Arial Black,Arial',fontSize:size+'px',color,stroke:'#000',strokeThickness:6,align:'center'}).setOrigin(.5);
  t(128,this.won?'MISSION COMPLETE!':'GAME OVER',54,this.won?'#ffd23e':'#ff8a80');
  t(196,this.won?'The port is free. Rimba Strike salutes you, hero.':'The jungle keeps its secrets… this time.',20);
  const acc=this.shots?Math.round(this.hits/this.shots*100):0;
  t(268,'SCORE '+this.score+'    KILLS '+this.kills+'    ACCURACY '+acc+'%',27,'#b7ffb0');
  const btn=this.add.rectangle(W/2,368,300,58,0xc62828).setStrokeStyle(3,0xffd23e).setInteractive({useHandCursor:true});
  t(368,'▶  PLAY AGAIN',26);
  const again=()=>{goLandscape();this.scene.start('play',{level:0,score:0,lives:3});};
  btn.on('pointerdown',again);
  this.input.keyboard.once('keydown-SPACE',again);
  this.input.keyboard.once('keydown-ENTER',again);
  t(H-62,'by Zulfan Amin Taufiq (Tenguu_0) + muse.ai',15,'#cfd8dc');
  window.RS={scene:this,state:()=>({screen:'end',won:this.won,score:this.score,kills:this.kills})};
 }
}
const game=new Phaser.Game({type:Phaser.CANVAS,parent:'wrap',width:W,height:H,backgroundColor:'#071008',
 scale:{mode:Phaser.Scale.EXPAND,autoCenter:Phaser.Scale.NO_CENTER,parent:'wrap',fullscreenTarget:'wrap'},
 fps:{target:60,forceSetTimeOut:false},
 physics:{default:'arcade',arcade:{gravity:{y:1280},debug:false}},
 scene:[Logo,Boot,Cutscene,Title,Play,Pause,End]});

// Full-screen responsive: EXPAND fills viewport (no black bars); layout on resize/orientation/fullscreen.
let resizeTimer=null,lastW=W,lastH=H;
function onResize(){
 const gs=game.scale.gameSize; const nw=Math.round(gs.width),nh=Math.round(gs.height);
 if(Math.abs(nw-lastW)<4&&Math.abs(nh-lastH)<4)return;
 const hChanged=Math.abs(nh-lastH)>=4; lastW=nw;lastH=nh; W=nw;H=nh;GROUND=H-62;
 clearTimeout(resizeTimer);
 resizeTimer=setTimeout(()=>{
  const play=game.scene.getScene('play');
  if(play&&play.scene.isActive()){
   if(hChanged&&play.hero&&!play.over){ // terrain anchored to GROUND: restart preserving progress
    play.scene.restart({level:play.level,score:play.score,lives:play.lives,kills:play.kills,shots:play.shots,hits:play.hits,
     resume:{x:Math.max(120,Math.min(play.hero.x,play.L.world-400)),hp:play.hp,weapon:play.weapon}});
   }else if(play.layout)play.layout();
  }
  ['logo','cutscene','title','end'].forEach(k=>{const sc=game.scene.getScene(k);if(sc&&sc.scene.isActive())sc.scene.restart(sc.won!==undefined?{won:sc.won,score:sc.score,kills:sc.kills,shots:sc.shots,hits:sc.hits}:undefined);});
 },180);
}
game.scale.on(Phaser.Scale.Events.RESIZE,onResize);
const refresh=()=>{try{game.scale.refresh();}catch(e){}};
addEventListener('resize',refresh); addEventListener('orientationchange',()=>setTimeout(refresh,120));
document.addEventListener('fullscreenchange',()=>setTimeout(refresh,80));
if(window.visualViewport)visualViewport.addEventListener('resize',refresh);
window.RS_GAME=game;
