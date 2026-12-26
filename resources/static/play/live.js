// Real-time fights on the route map (Nine Peaks prototype). The server owns the clock: the enemy strikes every
// beat, and swings, dodges and techniques are checked against server timers. This file only draws those timers.
// Part of the 2D client: plain scripts loaded in order by index.html, sharing globals. boot.js starts the game.
const RT_GRACE=250;
const MOVE_TELL={CHARGE:'Gathering strength…',GUARD:'Guarding',RECOVER:'Healing! Hit it with a technique',HOWL:'Calling the pack',TAKEOFF:'Taking flight'};

// Learned by doing: each prompt shows at the moment it matters until the move has worked LEARNED times, then never again.
/** "· armoured", with a star when your fitting suits it: the choice is taught on the foe itself. */
function familyTag(f){return f?' · '+f+({keen:'swift',heavy:'armoured',needle:'caster'}[game.fit]===f?' ✦':''):'';}
const LEARNED=3;
const learn={count(k){try{return +(JSON.parse(localStorage.getItem('wf-learn')||'{}')[k])||0;}catch(e){return 0;}},
  did(k){try{const o=JSON.parse(localStorage.getItem('wf-learn')||'{}');o[k]=(o[k]||0)+1;localStorage.setItem('wf-learn',JSON.stringify(o));}catch(e){}},
  knows(k){return this.count(k)>=LEARNED;}};
const FOE_BAR=92; // width of the slim health bar over the foe
const TECH_MELEE=/^(slash|bash|blades|stealth|poison)$/;
/** Blows in each class's chain (RealTime.rhythm on the server); the last is the big one. */
const CHAIN={WARRIOR:3,MAGE:2,CLERIC:3,ROGUE:5};
/** Half the width of marked ground, in pixels: about a third of a second's walk from the middle to the edge. */
const MARK_R=88;
/** What a fight shows: up to four of the class's own techniques (a saved loadout never holds more), then what a sect or a
 *  manual taught, then the ultimate. With more to choose from, the class art stays, then the newest of each kind goes first,
 *  so there is always something to open with, finish with and recover with. `room` is how many fit beside the ultimate. */
function fightTechniques(list=game.abilities,room=6){
  const all=(list||[]).filter(a=>!a.unlockLevel||a.unlockLevel<=game.player.level),ult=all.filter(a=>a.role==='ultimate').slice(-1),rest=all.filter(a=>a.role!=='ultimate');
  if(rest.length<=4)return rest.concat(ult);
  const learned=a=>/^(sect|art)_/.test(a.id),own=rest.filter(a=>!learned(a)),taught=rest.filter(learned);
  const newest=own.map((a,i)=>[a,i]).sort((x,y)=>(y[0].unlockLevel||0)-(x[0].unlockLevel||0)||y[1]-x[1]).map(x=>x[0]);
  const extra=new Set([...taught.filter(a=>a.front),...taught.filter(a=>/^sect_/.test(a.id)),...taught.filter(a=>!/^sect_/.test(a.id)&&!a.front).reverse()].slice(0,Math.max(room>4?0:1,room-Math.min(4,own.length))));
  const slots=Math.min(4,room-extra.size),keep=new Set(own.length<=slots?own:own.filter(a=>a.art).slice(-1));
  for(const roles of [['opener'],['finisher'],['recovery','defence']]){const a=newest.find(a=>roles.includes(a.role));if(a&&keep.size<slots&&![...keep].some(k=>roles.includes(k.role)))keep.add(a);}
  for(const a of newest)if(keep.size<slots)keep.add(a);
  return rest.filter(a=>keep.has(a)||extra.has(a)).concat(ult);
}
class LiveFight{
  constructor(s){
    this.s=s;this.hero=s.hero;this.foe=s.foe;this.busy=false;this.queue=null;this.over=false;this.lunged=0;this.lastSend=0;
    this.trial=!!game.ascension?.inTrial;
    beastNote(game.enemy,false);
    s.tweens.killTweensOf(this.foe);if(s.foeMark)s.foeMark.destroy();if(s.foeShadow)s.foeShadow.destroy();
    this.foe.clearTint();this.foeHurt=0;this.foeHit=0;
    this.glow=game.enemy.elite?eliteGlow(s,this.foe):null;
    this.hero.stance='side';this.hero.rest&&this.hero.rest();
    this.ringArt=artReady(s,'ui-telegraph-ring')?s.add.image(0,0,artKey('ui-telegraph-ring'),0).setDepth(39).setVisible(false).setBlendMode('ADD'):null;
    this.shadow=s.add.ellipse(this.foe.x,this.foe.y+40,Math.max(game.enemy.boss?110:64,this.foe.displayWidth*.6),14,0x000000,.35).setDepth(7);
    const txt=(size,color)=>({fontFamily:UFONT,fontSize:size+'px',fontStyle:'bold',color,stroke:'#000',strokeThickness:5});
    // a quiet name and a slim bar over the foe (house style: no gold text, no bright framed bar)
    this.name=s.add.text(0,0,game.enemy.name+familyTag(game.enemy.family),{fontFamily:UFONT,fontSize:(game.enemy.boss?14:12)+'px',color:game.enemy.boss?'#e9d3b0':'#efe6d8',stroke:'#1a1410',strokeThickness:3}).setOrigin(.5).setDepth(42).setAlpha(.92);
    this.barBg=s.add.rectangle(0,0,FOE_BAR+4,6,0x1a1410,.6).setDepth(41);
    this.bar=s.add.rectangle(0,0,FOE_BAR,3,0xc4675a).setOrigin(0,.5).setDepth(42);
    this.tell=s.add.text(0,0,'',txt(14,'#ffd0a0')).setOrigin(.5).setDepth(42);
    this.ring=s.add.circle(0,0,90).setStrokeStyle(4,0xff5a3a).setDepth(39).setVisible(false);
    this.heavy=s.add.text(0,0,'',txt(18,'#ff6b4a')).setOrigin(.5).setDepth(43);
    this.ready=s.add.text(0,0,'',txt(14,'#ffd24a')).setOrigin(.5).setDepth(43);
    this.sealG=s.add.graphics().setDepth(44);
    this.markG=s.add.graphics().setDepth(s.hshadow.depth); // marked ground lies under the fighters
    this.tellG=s.add.graphics().setDepth(40); // tell shapes (diamond, hexagon), so the answer reads without colour
    this.brkBg=s.add.rectangle(0,0,FOE_BAR+4,5,0x1a1410,.6).setDepth(41).setVisible(false);
    this.brkBar=s.add.rectangle(0,0,FOE_BAR,2,0xe8e2d0).setOrigin(0,.5).setDepth(42).setVisible(false);
    this.finTxt=s.add.text(0,0,'',txt(20,'#fff2a0')).setOrigin(.5).setDepth(44);
    this.teach=s.add.text(0,0,'',txt(17,'#ffffff')).setOrigin(.5).setDepth(45);
    this.flowTxt=s.add.text(0,0,'',txt(16,'#ffd24a')).setOrigin(.5).setDepth(43);
    this.shTxt=s.add.text(0,0,'',txt(13,'#9ad8ff')).setOrigin(.5).setDepth(43);
    this.feed=s.add.text(14,H-110,'',{fontFamily:UFONT,fontSize:'14px',color:'#f3e6d3',stroke:'#000',strokeThickness:4,lineSpacing:2}).setScrollFactor(0).setDepth(60);
    this.lines=[];
    this.foeKey=LiveFight.key();this.isRanged=this.ranged();
    this.hz=s.add.text(s.cameras.main.width-14,64,'',{align:'right',fontFamily:UFONT,fontSize:'14px',color:'#f3e6d3',backgroundColor:'#1a120cdd',padding:{x:10,y:6},stroke:'#000',strokeThickness:2,lineSpacing:3}).setOrigin(1,0).setScrollFactor(0).setDepth(60);
    const kb=s.input.keyboard;
    kb.on('keydown-SPACE',()=>this.strike());kb.on('keydown-C',()=>this.charge());kb.on('keydown-SHIFT',()=>this.dodge());kb.on('keydown-K',()=>this.dodge());kb.on('keydown-E',()=>this.work());
    const ts=()=>this.strike(),td=()=>this.dodge(),tc=()=>this.charge();s.game.events.on('touchStrike',ts);s.game.events.on('touchDodge',td);s.game.events.on('touchCharge',tc);s.events.once('shutdown',()=>{s.game.events.off('touchCharge',tc);s.game.events.off('touchStrike',ts);s.game.events.off('touchDodge',td);});
    s.input.mouse&&s.input.mouse.disableContextMenu();
    s.input.on('pointerdown',p=>{if(p.y>H||TouchPad.on(p))return;if(p.rightButtonDown())this.dodge();else this.strike();});
    s.registry.set('noNav',true);s.registry.set('coHotbar',true);s.registry.set('hint','');
    s.events.once('shutdown',()=>{this.over=true;s.registry.set('coHotbar',false);s.registry.set('noNav',false);});
    this.sync(performance.now());this.panel();this.drawBar();
    s.time.addEvent({delay:150,loop:true,callback:()=>this.refreshPanel()});
    if(game.enemy.boss)FX.banner(game.enemy.name,this.trial?'No potions. Dodge as the ring closes.':'Dodge as the ring closes. Strike in the openings.');
    this.send('tick');
  }
  /** Turn the server's "ms until ready" timers into local clock times. */
  sync(t){const a=game.action||{};this.strikeAt=t+(a.strikeIn||0);this.swingAt=t+(a.swingIn||0);this.dodgeAt=t+(a.dodgeIn||0);this.potionAt=t+(a.potionIn||0);
    this.cd={};for(const[k,v]of Object.entries(a.cooldowns||{}))this.cd[k]=t+v;this.next=a.next;this.danger=!!a.dangerous;this.counter=!!a.counter;this.tickAt=this.strikeAt+RT_GRACE+60;}
  async send(v){
    if(this.over)return;
    if(this.busy){if(v==='dodge'||v==='out'&&this.queue!=='dodge'||!this.queue||this.queue==='tick')this.queue=v;return;}
    this.busy=true;this.lastSend=performance.now();
    const before={eh:game.enemy?.health,ph:game.player.health,log:(game.log||[]).slice()};
    const t0=performance.now();
    const previous=game;
    let result;
    try{result=await api('/api/command',{version:game.version,action:'act',value:v});}
    catch(e){if(this.over)return;if(!/Too fast|not ready|Still|recovering|resource/i.test(e.message))flash(e.message);try{result=await api('/api/game');}catch(e2){this.queue=null;this.tickAt=performance.now()+1000;return;}}
    finally{this.busy=false;}
    if(this.over||previous!==game)return;
    game=result;
    if(game.kills>previous.kills)beastNote(previous.enemy,true);
    if(previous.yard&&game.mode==='TOWN'){this.over=true;const tally=(game.log||[]).slice(-1)[0];setTimeout(()=>flash(tally),1600);FX.sfx('step');go(this.s);return;} // the yard: no win, no loss, only the tally
    if(v==='flee'&&game.mode==='TOWN'&&game.kills===previous.kills){this.over=true;go(this.s);return;}
    this.sync((t0+performance.now())/2);
    this.react(before);
    if(game.mode!=='COMBAT'){this.end();return;}
    if(LiveFight.key()!==this.foeKey){this.over=true;this.s.scene.restart();return;} // a new foe stepped in (siege waves)
    const q=this.queue;this.queue=null;if(q)this.send(q);
  }
  react(b){
    const s=this.s,eh=game.enemy?.health??0,dealt=(b.eh??eh)-eh,taken=b.ph-game.player.health;
    if(dealt>0){this.num(this.foe.x,this.foe.y-50,dealt,0xffe08a,'#ffe08a');if(!(performance.now()-(this.struckAt||0)<400)){this.foe.setTintFill(0xffffff);s.time.delayedCall(70,()=>this.foe.active&&this.foe.clearTint());}this.foeHurt=performance.now()+220;}
    if(taken>0){this.num(this.hero.x,this.hero.y-40,taken,0xff6b6b,'#ff6b6b');FX.sfx('hurt');s.cameras.main.shake(140,.006);this.hero.setTint(0xff8080);s.time.delayedCall(160,()=>this.hero.active&&this.hero.clearTint());
      if(game.player.health>0&&this.hero.play&&this.hero.playing!=='attack')this.hero.play('hurt');
      if(!(this.htw&&this.htw.isPlaying())){const b=s.walk.bounds,away=this.hero.x<this.foe.x?-1:1;this.slide(Phaser.Math.Clamp(this.hero.x+away*(taken>game.player.maxHealth*.12?46:22),b.left,b.right),120,false);}} // knocked back, harder by a big blow
    else if(taken<0)this.pop(this.hero.x,this.hero.y-40,'+'+(-taken),'#7bff9a');
    // New log lines: the server keeps a rolling window, so match on the old tail.
    const old=b.log,log=game.log||[];let k=0;for(let n=Math.min(old.length,log.length);n>0;n--){if(old.slice(-n).join('\u0001')===log.slice(0,n).join('\u0001')){k=n;break;}}
    const fresh=log.slice(old.length?k:Math.max(0,log.length-2)).filter(l=>!/^Hit for \d+\.$/.test(l));
    for(const l of fresh){
      {const k=/^Parry!/.test(l)?'parry':/slip past|Perfect dodge/.test(l)?'dodge':/^Interrupted!/.test(l)?'interrupt':/^Finisher!/.test(l)?'finish':/^It hits empty ground/.test(l)?'mark':'';if(k)learn.did(k);}
      if(/Perfect dodge/.test(l)){{const ts=s.tweens.timeScale;s.tweens.timeScale=.35;setTimeout(()=>{if(s.sys&&s.tweens)s.tweens.timeScale=ts;},160);}this.pop(this.hero.x,this.hero.y-70,'PERFECT DODGE','#9ad8ff',22);FX.sfx('crit');artPuff(s,'fx-perfect-dodge',this.hero.x,this.hero.y,120,44,55,{add:true});}
      else if(/^Counter!/.test(l)){this.pop(this.foe.x,this.foe.y-90,'COUNTER!','#ffd24a',24);s.cameras.main.shake(120,.008);artPuff(s,'fx-counter',this.foe.x,this.foe.y-20,150,44,55,{add:true});artPuff(s,'fx-hit-crit',this.foe.x,this.foe.y-30,120,45,50,{add:true});}
      else if(/Spirit shield broken/.test(l)){artPuff(s,'fx-shield-break',this.foe.x,this.foe.y-30,170,46,60,{add:true});s.cameras.main.shake(180,.01);}
      else if(/^Sword Intent!/.test(l)){this.pop(this.foe.x,this.foe.y-90,'SWORD INTENT','#dff6ff',22);artPuff(s,'fx-move-slash',this.foe.x,this.foe.y-20,150,44,55,{add:true});}
      else if(/^From the shadows!/.test(l)){this.pop(this.foe.x,this.foe.y-90,'FROM THE SHADOWS','#c9a8ff',20);artPuff(s,'fx-hit-crit',this.foe.x,this.foe.y-30,120,45,50,{add:true});}
      else if(/^You vanish/.test(l)){this.pop(this.hero.x,this.hero.y-90,'VANISH','#c9a8ff',18);artPuff(s,'fx-move-stealth',this.hero.x,this.hero.y,120,44,55,{add:true});}
      else if(/^Iron Body/.test(l))this.pop(this.hero.x,this.hero.y-90,'IRON BODY +1','#ffd98a',16);
      else if(/first swing\. Another is coming/.test(l))this.pop(this.hero.x,this.hero.y-60,'dodged · again!','#ffd27a',17);
      else if(/A second swing follows/.test(l))this.pop(this.hero.x,this.hero.y-70,'dodge again!','#ffd27a',17);
      else if(/^Staggered!/.test(l)){this.pop(this.foe.x,this.foe.y-95,'STAGGER','#ffe08a',22);FX.sfx('crit');s.cameras.main.shake(110,.007);
        const f=this.foe;if(f&&f.active&&!s.tweens.isTweening(f))s.tweens.add({targets:f,angle:{from:f.flipX?-9:9,to:0},duration:420,ease:'Back.easeOut'});}
      else if(/^Parry!/.test(l))this.clash('PARRY','#fff2a0','parry',this.hero.x+(this.foe.x>this.hero.x?34:-34),this.hero.y-30);
      else if(/^Broken!/.test(l))this.clash('BROKEN','#e8e2d0','break',this.foe.x,this.foe.y-30);
      else if(/^Finisher!/.test(l))this.pop(this.foe.x,this.foe.y-100,'FINISHER','#ffd24a',30);
      else if(/^Interrupted!/.test(l))this.clash('INTERRUPTED','#9ad8ff','parry',this.foe.x,this.foe.y-50);
      else if(/^It hits empty ground/.test(l)){this.pop(this.foe.x,this.foe.y-95,'STUCK','#ffe08a',22);FX.sfx('break');s.cameras.main.shake(140,.009);artPuff(s,'fx-hit-sparks',this.foe.x,this.foe.y+20,130,45,50,{add:true});}
      else if(/slip past/.test(l))this.pop(this.hero.x,this.hero.y-60,'dodged','#cfe8ff',16);
      this.lines.push(l);}
    this.lines=this.lines.slice(-3);this.feed.setText(this.lines.map(x=>shortLine(x,90)).join('\n'));this.feed.setY(H-20-this.feed.height);
    this.drawBar();
  }
  /** A parry, break or interrupt: its own word, sound, spark, short freeze and shake. */
  clash(word,color,sound,x,y){
    const s=this.s;this.pop(x,y-50,word,color,24);FX.sfx(sound);s.cameras.main.shake(120,.008);this.freeze(70);
    artPuff(s,sound==='break'?'fx-shield-break':'fx-hit-sparks',x,y,sound==='break'?170:110,46,55,{add:true});
  }
  freeze(ms){const s=this.s,ts=this.ts??(this.ts=s.tweens.timeScale);s.tweens.timeScale=.1;setTimeout(()=>{if(s.sys&&s.tweens)s.tweens.timeScale=ts;},ms);}
  /** The finisher's blow, on screen as the strike is pressed: a wide class-coloured cut, a flash and a freeze. */
  finisher(dir){
    const s=this.s,x=this.foe.x,y=this.foe.y-20,col={WARRIOR:0xcfeaff,MAGE:0x9fd0ff,CLERIC:0xf0c464,ROGUE:0xc9a8ff}[game.player.type]||0xffffff;
    const g=s.add.graphics().setDepth(46);g.lineStyle(14,col,.9).lineBetween(x-dir*80,y+55,x+dir*80,y-55);g.lineStyle(5,0xffffff,1).lineBetween(x-dir*92,y+63,x+dir*92,y-63);
    s.tweens.add({targets:g,alpha:0,duration:320,delay:90,onComplete:()=>g.destroy()});
    FX.sfx('finish');s.cameras.main.shake(220,.014);s.cameras.main.flash(120,255,240,200);this.freeze(110);
    artPuff(s,'fx-hit-crit',x,y,190,47,55,{add:true});
  }
  num(x,y,n,tint,color){if(!digitPop(this.s,x,y,n,tint))this.pop(x,y,(color==='#ff6b6b'?'-':'')+n,color);}
  pop(x,y,t,color,size=26){const o=this.s.add.text(x,y,t,{fontFamily:'Georgia',fontSize:size+'px',fontStyle:'bold',color,stroke:'#000',strokeThickness:6}).setOrigin(.5).setDepth(70);
    this.s.tweens.add({targets:o,y:y-50,alpha:0,duration:900,ease:'Quad.easeOut',onComplete:()=>o.destroy()});}
  /** Casters, scouts and spirits fight from range: they keep their distance and fire a bolt that lands with the blow. */
  ranged(){const n=game.enemy?.name||'';return !game.enemy?.boss&&/scout|cultist|acolyte|elemental|harpy|archer|wraith|witch|sorcer|spirit|ghost|shade|adept|monk of|talisman/i.test(n);}
  gap(){return Math.max(game.enemy.boss?170:145,this.foe.displayWidth*.5+70);}
  near(){return Math.abs(this.hero.x-this.foe.x)<this.gap()+45&&Math.abs(this.hero.y-this.foe.y)<90;}
  /** Charged strike (C): a short gathering ring, then one heavy blow that costs a Flow pip. */
  charge(){
    if(this.over||this.charging||this.stepping)return;const now=performance.now();if(now<this.swingAt-40){this.buffer(()=>this.charge());return;}
    if((game.action?.flow||0)<1){FX.sfx('deny');flash('A charged strike needs 1 Flow.');return;}
    if(!this.near()){this.stepIn(()=>this.charge());return;}
    this.charging=true;this.swingAt=now+1400;
    const ring=this.s.add.circle(this.hero.x,this.hero.y-20,60,0xffd24a,0).setStrokeStyle(4,0xffd24a).setDepth(45);
    if(artReady(this.s,'fx-charge-ring')){ring.setStrokeStyle(0);artPuff(this.s,'fx-charge-ring',this.hero.x,this.hero.y-20,150,44,70,{add:true});}
    this.s.tweens.add({targets:ring,scale:.2,alpha:.9,duration:420,onComplete:()=>{ring.destroy();this.charging=false;if(this.over)return;
      moveFx(this.s,this.hero,this.foe,'slash','finisher','');FX.sfx('hit');if(game.action?.down){this.finisher(this.foe.x>this.hero.x?1:-1);game.action.down=false;}this.lastAct=this.swingAt=performance.now();this.swingAt+=900;this.send('charge');}});
  }
  outOfMark(){return !!this.mark&&((this.hero.x-this.mark.x)/MARK_R)**2+((this.hero.y+26-this.mark.y)/(MARK_R*.5))**2>1;}
  /** A press a little early is remembered and fires the moment the swing is ready, instead of being dropped. */
  buffer(fn){const wait=this.swingAt-40-performance.now();if(wait>380||this.buffered)return;this.buffered=true;this.s.time.delayedCall(Math.max(0,wait)+5,()=>{this.buffered=false;if(!this.over)fn();});}
  /** Out of reach but close: step in to the foe instead of refusing the strike. */
  stepIn(then){const dx=this.foe.x-this.hero.x,dy=this.foe.y-this.hero.y; // any distance: a strike always reaches the foe
    if(this.stepping)return false;this.stepping=true;const dir=dx>0?1:-1;
    if(this.htw){this.htw.stop();this.htw=null;}
    this.stepTw=this.s.tweens.add({targets:this.hero,x:this.foe.x-dir*(this.gap()+10),y:Math.abs(dy)<90?this.hero.y:this.foe.y-Math.sign(dy)*60,duration:Math.min(220,90+Math.abs(dx)*.25),ease:'Quad.easeOut',onComplete:()=>{this.stepping=false;this.stepTw=null;if(!this.over)then();}});return true;}
  strike(){
    if(this.over||this.stepping)return;const now=performance.now();if(now<this.swingAt-40){this.buffer(()=>this.strike());return;}
    if(!this.near()){this.stepIn(()=>this.strike());return;}
    const dir=this.foe.x>this.hero.x?1:-1;this.hero.setFlipX(dir<0);
    if(!(this.htw&&this.htw.isPlaying()))this.slide(this.hero.x+dir*22,70,true);this.hero.play&&this.hero.play('attack'); // no lunge mid-dodge
    const beat=CHAIN[game.player.type]||3;this.combo=now-(this.lastSwing||0)<=1100?(this.combo||0)%beat+1:1;this.lastSwing=now;const fin=this.combo===beat;
    const g=this.s.add.graphics().setDepth(45),up=this.combo%2===0;g.lineStyle(fin?8:5,this.counter||fin?0xffd24a:0xffffff,.9);g.beginPath();
    g.arc(this.foe.x-dir*10,this.foe.y-6,fin?60:46,up?(dir>0?.8:-2.3):(dir>0?-2.3:.8),up?(dir>0?2.3:-.8):(dir>0?-.8:2.3));g.strokePath();
    if(fin){this.s.cameras.main.shake(90,.004);}
    this.s.tweens.add({targets:g,alpha:0,duration:180,onComplete:()=>g.destroy()});
    if(game.action?.down){this.finisher(dir);game.action.down=false;}
    else if(game.action?.brkMax&&this.danger&&!game.action.heavy&&this.next!=='CHARGE'&&this.strikeAt-now<=450&&this.strikeAt-now>=0&&now-(this.lastAct||0)>=1200){FX.sfx('clink');artPuff(this.s,'fx-hit-sparks',this.hero.x+dir*30,this.hero.y-30,70,46,40,{add:true});}
    this.lastAct=now;FX.sfx('hit');this.swingAt=now+450;this.impact(dir,fin);this.send('swing');
  }
  /** The blow lands on screen at once (flash, a small knock, sparks); the server's reply brings the number. Waiting a round trip made hits feel late. */
  impact(dir,fin){
    const f=this.foe,s=this.s;if(!f||!f.active)return;this.struckAt=performance.now();
    s.time.delayedCall(30,()=>{if(!f.active)return;f.setTintFill(0xffffff);s.time.delayedCall(60,()=>f.active&&f.clearTint());this.foeHurt=performance.now()+200;
      if(!(performance.now()<(this.foeHit||0))&&!s.tweens.isTweening(f))s.tweens.add({targets:f,x:f.x+dir*(fin?20:8),duration:fin?80:50,yoyo:true,ease:'Quad.easeOut'});
      if(fin){const ts=s.tweens.timeScale;s.tweens.timeScale=.15;setTimeout(()=>{if(s.sys&&s.tweens)s.tweens.timeScale=ts;},55);} // a short hit-stop on the finisher // never while the foe lunges
      artPuff(s,'fx-hit-sparks',f.x-dir*14,f.y-24,f.displayHeight*.55,f.depth+.01,40,{add:true});});
  }
  /** Slide the hero along x. Only one slide runs at a time, so a lunge can never snap a dodge back (that looked like teleporting). */
  slide(x,ms,back){if(this.htw){this.htw.stop();this.htw=null;}this.htw=this.s.tweens.add({targets:this.hero,x,duration:ms,yoyo:back,ease:back?'Linear':'Quad.easeOut',onComplete:()=>{this.htw=null;}});}
  dodge(){
    if(this.over)return;const now=performance.now();if(now<this.dodgeAt)return;this.dodgeAt=now+650;
    if(this.stepTw){this.stepTw.stop();this.stepTw=null;this.stepping=false;} // a dodge cancels a dash-in
    const k=this.s.keys,held=(k.RIGHT.isDown||k.D.isDown)-(k.LEFT.isDown||k.A.isDown),away=this.foe.x>this.hero.x?-1:1;
    const dir=held||away,through=held&&held===-away&&Math.abs(this.foe.x-this.hero.x)<this.gap()+60,b=this.s.walk.bounds;
    const dist=through?Math.abs(this.foe.x-this.hero.x)+this.gap()*.8:110;
    this.slide(Phaser.Math.Clamp(this.hero.x+dir*dist,b.left,b.right),through?230:170,false);
    this.hero.setAlpha(.55);this.s.time.delayedCall(240,()=>this.hero.active&&this.hero.setAlpha(1)); // the brief moment you can't be touched
    if(this.hero.play&&artReady(this.s,'fx-dodge-trail')){this.hero.play('dodge');artPuff(this.s,'fx-dodge-trail',this.hero.x,this.hero.y,this.hero.displayHeight*.9,this.hero.depth-.01,50,{flip:dir<0,tint:0x9ad8ff,alpha:.55});}
    FX.sfx('step');this.send('dodge');
  }
  /** The route's task (escort the wagons, light a signal fire...): resolves at the next enemy strike. */
  work(){
    const mo=game.missionObjective;if(!mo||this.over)return;const now=performance.now();
    if(now<this.swingAt-40||game.action?.working){FX.sfx('deny');return;}
    this.swingAt=now+1000;FX.burst(this.s,this.hero.x,this.hero.y-20,0x9ad8ff,18,240);FX.sfx('click');this.send('objective');
  }
  tech(i){
    const a=this.abil[i];if(!a||this.over||this.stepping)return;const now=performance.now();
    const fl=game.action?.flow||0,need=a.flowCost||0;
    if(a.role==='ultimate'&&game.action?.ultUsed){FX.sfx('deny');flash(a.name+' can only be used once per fight.');return;}
    if(fl<need){FX.sfx('deny');flash('Build Flow with strikes first ('+need+' needed).');return;}
    if(game.player.resource<a.cost){FX.sfx('deny');flash('Not enough energy for '+a.name+' ('+a.cost+' needed).');return;}
    // pressed a little early (still swinging, or the cooldown almost done): remember it and fire the moment it is ready
    const ready=Math.max(this.swingAt-40,this.cd[a.id]||0);
    if(now<ready){if(ready-now<=380&&!this.buffered){this.buffered=true;this.s.time.delayedCall(ready-now+5,()=>{this.buffered=false;if(!this.over)this.tech(i);});}else FX.sfx('deny');return;}
    // close-range techniques step in first, like a strike
    if(TECH_MELEE.test(a.kind||'')&&!this.near()){this.stepIn(()=>this.tech(i));return;}
    const show=()=>{moveFx(this.s,this.hero,this.foe,a.kind,a.role,a.name);FX.sfx('spell');this.artFx(a);};
    // an ultimate gathers over a marked patch of ground first; the blow itself is sent at once, so nothing is slower
    if(a.role==='ultimate'){this.ultCharge(a);this.s.time.delayedCall(320,()=>{if(this.foe&&this.foe.scene)show();});}else show();
    if(/River Cut$/.test(a.name))for(const ms of [130,260])this.s.time.delayedCall(ms,()=>{if(!this.over)moveFx(this.s,this.hero,this.foe,'slash','opener','');});
    this.lastAct=now;this.swingAt=now+700;this.send('ability:'+a.id);
  }
  ultCharge(a){
    const col=MOVE_COL[a.kind]||0xffd24a,s=this.s,add=Phaser.BlendModes.ADD;
    const zone=s.add.ellipse(this.foe.x,this.foe.y+46,200,56,col,.2).setStrokeStyle(3,col,.9).setDepth(4).setScale(.4);
    s.tweens.add({targets:zone,scale:1,duration:300,ease:'Sine.easeOut'});s.tweens.add({targets:zone,alpha:0,delay:520,duration:220,onComplete:()=>zone.destroy()});
    const ring=s.add.circle(this.hero.x,this.hero.y,90).setStrokeStyle(4,col,.9).setDepth(46).setBlendMode(add);
    s.tweens.add({targets:ring,scale:.15,alpha:.2,duration:300,ease:'Sine.easeIn',onComplete:()=>ring.destroy()});
    FX.sfx('spell');
  }
  // Class arts from Adept up: crossing arcs, a shockwave ring, chained lightning or a puff of smoke and needles.
  artFx(a){
    const tier=game.artTier||0,art={ko_slash:'sword',evo_rending:'sword',smite:'palm',evo_lance:'palm',fireball:'thunder',evo_cinderstorm:'thunder',backstab:'shadow',evo_fangs:'shadow'}[a.id];
    if(tier<1||!art)return;
    const g=this.s.add.graphics().setDepth(46),x=this.foe.x,y=this.foe.y-20,side=this.hero.x<x?1:-1;
    if(art==='sword'){g.lineStyle(5,0xbfe3ff,.95).lineBetween(x-34,y+26,x+34,y-26).lineBetween(x-34,y-26,x+34,y+26);
      if(tier>=2)g.lineStyle(3,0xffffff,.9).lineBetween(this.hero.x,y,x+side*170,y);}
    else if(art==='palm'){g.lineStyle(5,0xf0c464,.95).strokeCircle(x,y,30);if(tier>=2)g.lineStyle(3,0xffe9b0,.85).strokeEllipse(this.hero.x,this.hero.y+14,170,56);}
    else if(art==='thunder'){const bolt=bx=>{g.lineStyle(4,0x9fd0ff,1).strokePoints([{x:bx,y:y-110},{x:bx-12,y:y-60},{x:bx+10,y:y-50},{x:bx-4,y:y+10}]);};bolt(x);if(tier>=5){bolt(x-44);bolt(x+44);}
      if(tier>=2)g.lineStyle(3,0xf4e3a1,.9).strokeEllipse(x,this.foe.y+24,130,40);}
    else{g.fillStyle(0x6b6f7a,.55).fillCircle(x-16,y+6,22).fillCircle(x+14,y-4,26).fillCircle(x+2,y+20,18);
      if(tier>=2)for(let i=-2;i<=2;i++)g.lineStyle(2,0xa8e6a0,1).lineBetween(this.hero.x+side*20,y,x,y+i*16);}
    g.setAlpha(0);this.s.tweens.add({targets:g,alpha:1,duration:90,delay:140,yoyo:true,hold:120,onComplete:()=>g.destroy()});
  }
  // One spirit blade, pointing along angle (0 is straight up).
  blade(g,x,y,angle){
    const c=Math.cos(angle),n=Math.sin(angle),p=(dx,dy)=>({x:x+dx*c-dy*n,y:y+dx*n+dy*c});
    g.fillStyle(0xcfeaff,.95).fillPoints([p(0,-22),p(5,-12),p(4,9),p(-4,9),p(-5,-12)],true).fillStyle(0x3f6f9f,1).fillPoints([p(-9,9),p(9,9),p(9,12),p(-9,12)],true).fillPoints([p(-2,12),p(2,12),p(2,20),p(-2,20)],true);
  }
  panel(){
    this.abil=fightTechniques();
    const p=$('panel');
    p.innerHTML='<h2>'+esc(game.enemy.name)+'</h2><p>'+(TouchPad.supported()?'⚔ strike · CHARGE charged strike · DODGE as the ring closes · tap a technique below':'Space strike · C charged strike · Shift dodge as the ring closes (red diamond: heavy, dodge it; strike just before a quick blow to parry)'+(this.abil.length?' · '+(this.abil.length>1?'1–'+this.abil.length:'1')+' technique'+(this.abil.length>1?'s':''):''))+'</p>'+
      (game.missionObjective?`<button id="lf-o" title="${esc(game.missionObjective.help||'')}">${esc(game.missionObjective.action)} (E)</button>`:'')+
      this.abil.map((a,i)=>`<button data-co-key="${i+1}" id="lf-${i}">${esc(a.name)}</button>`).join('')+
      (this.trial?'':`<button data-co-key="${this.abil.length+1}" id="lf-p">Potion</button>`)+'<button id="lf-f">Flee</button>'+(game.action?.beast?'<button id="lf-k" title="A worn-down beast can be calmed: stop striking and let two blows miss." disabled>Calm</button>':'');
    this.abil.forEach((a,i)=>{$('lf-'+i).onclick=()=>this.tech(i);});
    const pb=$('lf-p');if(pb)pb.onclick=()=>{if(performance.now()>=this.potionAt)this.send('potion');};
    $('lf-f').onclick=()=>this.send('flee');const ob=$('lf-o');if(ob)ob.onclick=()=>this.work();
    const kb=$('lf-k');if(kb)kb.onclick=()=>{FX.sfx('click');this.send('calm');};
    this.refreshPanel();
  }
  refreshPanel(){
    if(this.over)return;const now=performance.now();
    this.abil.forEach((a,i)=>{const el=$('lf-'+i);if(!el)return;const left=Math.max(0,(this.cd[a.id]||0)-now);
      const fl=game.action?.flow||0,pips='◆'.repeat(a.flowCost||0),label=a.name+(left>0?' · '+(left/1000).toFixed(1)+'s':' · '+a.cost+' '+pips);if(el.textContent!==label)el.textContent=label;
      const dis=left>0||game.player.resource<a.cost||fl<(a.flowCost||0)||(a.role==='ultimate'&&!!game.action?.ultUsed);if(el.disabled!==dis)el.disabled=dis;});
    const hz=game.hazard,t=hz&&hz.active&&hz.status?(game.routeHazard?.title||hz.title)+'\n'+hz.status+(game.missionObjective?'\nE: '+game.missionObjective.action+(game.action?.working?' (working…)':''):''):'';const rl=game.action?.rule;const t2=game.action?.calming?'Calming it: do not strike. Let its blows miss.':t||(rl?rl:'');if(this.hz.text!==t2)this.hz.setText(t2).setVisible(!!t2);
    const kb=$('lf-k');if(kb){const dis=!game.action?.canCalm;if(kb.disabled!==dis)kb.disabled=dis;}
    const ob=$('lf-o');if(ob){const dis=!!game.action?.working||now<this.swingAt-40;if(ob.disabled!==dis)ob.disabled=dis;}
    const pb=$('lf-p');if(pb){const label='Potion ('+game.player.potions+')';if(pb.textContent!==label)pb.textContent=label;const dis=!game.player.potions||game.player.health>=game.player.maxHealth;if(pb.disabled!==dis)pb.disabled=dis;}
  }
  drawBar(){const e=game.enemy;if(!e)return;this.bar.width=FOE_BAR*Math.max(0,e.health)/Math.max(1,e.maxHealth);}
  update(time,dt){
    if(this.over)return;
    const s=this.s,k=s.keys,now=performance.now();
    const dx=(k.RIGHT.isDown||k.D.isDown)-(k.LEFT.isDown||k.A.isDown),dy=(k.DOWN.isDown||k.S.isDown)-(k.UP.isDown||k.W.isDown);
    // A lunge or dodge owns x until it finishes. Vertical steering stays available.
    if((dx&&!this.htw)||dy)s.walk.advance(s,this.htw?0:dx,dy,260*dt/1000);
    s.hshadow.setPosition(this.hero.x,this.hero.y+26);
    // Taoist: waiting talismans hang above the foe, paper slips with a red mark.
    {const n=game.action?.seals||0,g=this.sealG.clear(),top=this.foe.y-this.foe.displayHeight*.55-30;
      for(let i=0;i<n;i++){const x=this.foe.x+(i-(n-1)/2)*20,y=top+Math.sin(now/220+i*2)*3;
        g.fillStyle(0xf4e3a1,1).fillRect(x-7,y-13,14,26).lineStyle(2,0x6b4a1c,1).strokeRect(x-7,y-13,14,26).fillStyle(0xc0392b,1).fillRect(x-2,y-8,4,16).fillRect(x-5,y-2,10,3);}}
    // Cindergard: embers on a kindled foe, marks of the pyre over it, the Priest's light beside them.
    {const a=game.action||{},g=this.sealG,top=this.foe.y-this.foe.displayHeight*.55-26,n=a.embers||0,m=a.marks||0,l=a.light||0;
      for(let i=0;i<n;i++){const x=this.foe.x+(i-(n-1)/2)*18,y=top+Math.sin(now/160+i*2)*3;g.fillStyle(0xff7a2a,.95).fillCircle(x,y,6).fillStyle(0xffe08a,1).fillCircle(x,y-1,3);}
      for(let i=0;i<m;i++){const x=this.foe.x+(i-(m-1)/2)*11;g.lineStyle(3,0xc9a8ff,1).lineBetween(x-3,top+6,x+3,top-8);}
      for(let i=0;i<l;i++){g.fillStyle(0xfff2c0,.35).fillCircle(this.hero.x-24+i*48,this.hero.y-44,l>=2?12:8).fillStyle(0xffffff,.95).fillCircle(this.hero.x-24+i*48,this.hero.y-44,4);}}
    // Class-art helpers: the Monk's bell or the Swordsman's ring around the hero; a floating sword at their shoulder,
    // or the Taoist's array of talismans under the foe.
    {const n=game.action?.blades||0,c=game.player?.type,g=this.sealG;
      if(c==='CLERIC'||c==='MAGE'){const col=c==='MAGE'?0x9fd0ff:0xf0c464;if(n)g.lineStyle(4,col,.9).strokeEllipse(this.hero.x,this.hero.y-18,84+Math.sin(now/200)*4,108).fillStyle(col,.14).fillEllipse(this.hero.x,this.hero.y-18,84,108);}
      else for(let i=0;i<n;i++){const t=now/600+i*Math.PI*2/n;this.blade(g,this.hero.x+Math.cos(t)*48,this.hero.y-24+Math.sin(t)*20,Math.cos(t)*.5);}
      const h=game.action?.sword||0;
      if(c==='MAGE')for(let i=0;i<h;i++){const t=now/900+i*Math.PI*2/5,x=this.foe.x+Math.cos(t)*70,y=this.foe.y+22+Math.sin(t)*20;g.fillStyle(0x9fd0ff,.9).fillCircle(x,y,6).lineStyle(1,0xffffff,.8).strokeCircle(x,y,9);}
      else if(h)this.blade(g,this.hero.x-(this.hero.x<this.foe.x?34:-34),this.hero.y-this.hero.displayHeight*.5+Math.sin(now/300)*5,this.hero.x<this.foe.x?.6:-.6);}
    const until=this.strikeAt-now,side=this.hero.x<this.foe.x?1:-1;
    // The enemy closes in between strikes and holds still while it winds up.
    if(!game.action?.down&&until>650&&now>this.lunged+500){const tx=this.hero.x+side*(this.isRanged?Math.max(this.gap(),330):this.gap()),ty=this.hero.y-4;
      this.foe.x+=Phaser.Math.Clamp(tx-this.foe.x,-1,1)*Math.min(Math.abs(tx-this.foe.x),95*dt/1000);
      this.foe.y+=Phaser.Math.Clamp(ty-this.foe.y,-1,1)*Math.min(Math.abs(ty-this.foe.y),70*dt/1000);}
    this.foe.setFlipX(side>0);
    if(until<=0&&this.lunged<this.strikeAt&&this.danger&&this.isRanged){this.lunged=this.strikeAt;this.foeHit=now+200;}
    if(until<=0&&this.lunged<this.strikeAt&&this.danger){this.lunged=this.strikeAt;this.foeHit=now+260;
      const fx=this.foe.x;s.tweens.add({targets:this.foe,x:this.hero.x+side*this.gap()*.5,duration:110,yoyo:true,ease:'Quad.easeIn',onComplete:()=>{const b=s.walk.bounds;this.foe.x=Phaser.Math.Clamp(fx+side*40,b.left+40,b.right-40);}});} // and a small hop back after the blow
    // Telegraph: a ring closes on the hero and reaches it as the blow lands.
    const tellTime=game.action?.tell||650,heavyHit=!!game.action?.heavy,tellOn=this.danger&&until>0&&until<tellTime&&!(game.action?.staggered&&until>tellTime-80);
    // Marked ground: the blow falls where the hero stood when it was called, so walking out of the ring is an answer too.
    const marked=tellOn&&!!game.action?.marked;
    if(marked&&this.markAt!==this.strikeAt&&!(this.mark&&Math.abs(this.markAt-this.strikeAt)<400)){this.mark={x:this.hero.x,y:this.hero.y+26};this.outSent=0;FX.sfx('spell');}
    if(marked)this.markAt=this.strikeAt;else if(!tellOn)this.mark=null;
    if(marked&&until<=130&&this.outOfMark()&&now-this.outSent>400){this.outSent=now;this.send('out');}
    this.ring.setVisible(tellOn&&!marked&&!this.ringArt);if(this.ringArt)this.ringArt.setVisible(tellOn&&!marked);
    if(this.foe.pose)this.foe.pose(now<this.foeHit?2:now<this.foeHurt?3:tellOn?1:0);
    if(tellOn&&this.isRanged&&this.boltAt!==this.strikeAt){this.boltAt=this.strikeAt; // the bolt leaves the foe and arrives as the blow lands
      const b=this.s.add.circle(this.foe.x,this.foe.y-this.foe.displayHeight*.35,heavyHit?11:8,heavyHit?0xff5a3a:0xffb04a,.95).setDepth(44).setStrokeStyle(3,0xfff0c0,.8);
      this.s.tweens.add({targets:b,x:()=>this.hero.x,y:()=>this.hero.y-24,duration:Math.max(120,until),ease:'Sine.easeIn',onComplete:()=>{artPuff(this.s,'fx-hit-sparks',b.x,b.y,50,45,40,{add:true});b.destroy();}});}
    if(tellOn&&this.windFx!==this.strikeAt){this.windFx=this.strikeAt;artPuff(this.s,'fx-enemy-windup',this.foe.x,this.foe.y-this.foe.displayHeight*.35,90,this.foe.depth+.01,tellTime/((ART_FILES['fx-enemy-windup']||{}).frames||4),{add:true});}
    if(tellOn&&this.ringArt){const f=until/tellTime,r=34+70*f;this.ringArt.setFrame(heavyHit?1:0).setPosition(this.hero.x,this.hero.y+20).setDisplaySize(r*2.3,r*1.15).setAlpha(.55+.45*(1-f)).setTint(until<RT_GRACE+200?0xffe08a:0xffffff);}
    if(tellOn){const f=until/tellTime;this.ring.setPosition(this.hero.x,this.hero.y).setRadius(34+70*f).setStrokeStyle(heavyHit?7:4,until<RT_GRACE+200?0xffe08a:heavyHit?0xff3a2a:0xffa040,.5+.5*(1-f)); // quick jabs orange, heavy blows red
      if(!this.foe.animated||heavyHit)this.foe.setTint(heavyHit?0xff8080:0xffc090);}
    else if(!game.action?.down&&(!this.foe.isTinted||this.foe.tintTopLeft!==0xffffff))this.foe.clearTint();
    this.heavy.setText(tellOn?(marked?'▼ MOVE ▼':heavyHit?'! HEAVY !':game.action?.twoHit?'!! TWO HITS':'!'):'').setColor(heavyHit?'#ff5a3a':'#ffb04a').setPosition(this.foe.x,this.foe.y-(game.enemy.boss?120:80));
    this.tell.setText(!this.danger&&until>0&&until<1400?(MOVE_TELL[this.next]||'')+(this.next==='CHARGE'&&game.action?.brkMax?' Interrupt it!':''):'').setPosition(this.foe.x,this.foe.y+56);
    this.ready.setText(this.counter?'COUNTER READY':'').setPosition(this.hero.x,this.hero.y-56);
    {const sh=game.action?.shield||0,sm=game.action?.shieldMax||0,t=sm&&sh>0?'◈ SPIRIT SHIELD '+Math.ceil(100*sh/sm)+'%':'';if(this.shTxt.text!==t)this.shTxt.setText(t);this.shTxt.setPosition(this.foe.x,this.foe.y-this.foe.displayHeight-20);}
    {const f=game.action?.flow||0,mx=game.action?.flowMax||3,t='◆'.repeat(f)+'◇'.repeat(mx-f);if(this.flowTxt.text!==t){this.flowTxt.setText(t);if(f>(this.lastFlow||0))this.s.tweens.add({targets:this.flowTxt,scale:{from:1.5,to:1},duration:160});this.lastFlow=f;}this.flowTxt.setPosition(this.hero.x,this.hero.y+44).setColor(f>=mx?'#fff2a0':'#ffd24a');}
      // painted Flow pips (Part 10) replace the text diamonds once the strip is loaded
      if(artReady(this.s,'ui-flow-pips')){const f=game.action?.flow||0,mx=game.action?.flowMax||3;this.flowTxt.setVisible(false);
        if(!this.pips||this.pips.length!==mx){(this.pips||[]).forEach(p=>p.destroy());this.pips=[];for(let i=0;i<mx;i++)this.pips.push(this.s.add.image(0,0,artKey('ui-flow-pips'),0).setDisplaySize(17,19).setDepth(43));}
        this.pips.forEach((p,i)=>{const on=i<f;if(p.frame.name!==(on?1:0)){p.setFrame(on?1:0).setDisplaySize(17,19);if(on)this.s.tweens.add({targets:p,scale:{from:p.scale*1.6,to:p.scale},duration:160});}p.setPosition(this.hero.x+(i-(mx-1)/2)*19,this.hero.y+44);});}
    const top=this.foe.y-(game.enemy.boss?100:62);
    this.name.setPosition(this.foe.x,top-12);this.barBg.setPosition(this.foe.x,top);this.bar.setPosition(this.foe.x-FOE_BAR/2,top);
    this.shadow.setPosition(this.foe.x,this.foe.y+40);
    {const bm=game.action?.brkMax||0,down=!!game.action?.down,b=bm?Math.min(1,(game.action?.brk||0)/bm):0;
      this.brkBg.setVisible(!!bm).setPosition(this.foe.x,top+7);this.brkBar.setVisible(!!bm&&b>0).setPosition(this.foe.x-FOE_BAR/2,top+7);this.brkBar.width=FOE_BAR*b;
      this.brkBar.setFillStyle(down?0xffd24a:0xe8e2d0);
      this.finTxt.setText(down?'▼ STRIKE ▼':'').setPosition(this.foe.x,top-34+Math.sin(now/110)*3);
      if(down!==!!this.wasDown){this.wasDown=down;this.foe.setAngle(down?(this.foe.flipX?-14:14):0);}
      if(down)this.foe.setTint(0x9fb0d0);}
    { // teach at the moment: what answers what the foe is doing right now
      const a=game.action||{},full=!!a.brkMax,touch=TouchPad.supported();
      let t='';
      if(a.down)t=learn.knows('finish')?'':'It is broken. Strike it!';
      else if(this.danger&&until>0&&until<(a.tell||650)){
        if(marked)t=learn.knows('mark')?'':'Get out of the marked ground!';
        else if(a.heavy||!full)t=learn.knows('dodge')?'':(touch?'Tap DODGE!':'Dodge: press Shift!');
        else if(until<550&&!learn.knows('parry'))t=touch?'Tap ⚔ now to parry!':'Press Space now to parry!';
      }else if(full&&this.next==='CHARGE'&&until>0&&until<1400&&!learn.knows('interrupt'))t=a.flow>0?(touch?'Hit it with CHARGE or a technique!':'Press C or a technique to stop it!'):'';
      if(this.teach.text!==t)this.teach.setText(t);this.teach.setPosition(this.hero.x,this.hero.y-86);}
    // shapes: a quick blow is the closing circle alone (strike or dodge), a heavy one adds a diamond (dodge), gathering power a blue hexagon (interrupt)
    {const mg=this.markG.clear(),g=this.tellG.clear(),reading=!!game.action?.brkMax&&!game.action?.down&&until>0;
      if(marked&&this.mark){const m=this.mark,f=1-until/tellTime,safe=this.outOfMark(),col=safe?0x8fe0a0:0xff4a2a; // fills from the middle; lands when full
        mg.fillStyle(col,.16).fillEllipse(m.x,m.y,MARK_R*2,MARK_R).fillStyle(col,.34).fillEllipse(m.x,m.y,MARK_R*2*f,MARK_R*f).lineStyle(5,col,.95).strokeEllipse(m.x,m.y,MARK_R*2,MARK_R);
        for(let i=0;i<8;i++){const t=i*Math.PI/4,c=Math.cos(t),q=Math.sin(t)*.5;mg.lineStyle(4,col,.95).lineBetween(m.x+c*MARK_R*.86,m.y+q*MARK_R*.86,m.x+c*MARK_R*1.12,m.y+q*MARK_R*1.12);}}
      else if(reading&&tellOn&&heavyHit){const r=38+70*until/tellTime;g.lineStyle(4,0xff3a2a,.9).strokePoints([{x:this.hero.x,y:this.hero.y-r},{x:this.hero.x+r,y:this.hero.y},{x:this.hero.x,y:this.hero.y+r},{x:this.hero.x-r,y:this.hero.y}],true,true);}
      else if(reading&&this.next==='CHARGE'&&until<1400){const r=Math.max(48,this.foe.displayHeight*.55)+Math.sin(now/90)*5,cy=this.foe.y-this.foe.displayHeight*.25,pts=[0,1,2,3,4,5].map(i=>({x:this.foe.x+Math.cos(i*Math.PI/3)*r,y:cy+Math.sin(i*Math.PI/3)*r}));
        g.fillStyle(0x4aa8ff,.16).fillPoints(pts,true).lineStyle(5,0x6fc0ff,.95).strokePoints(pts,true,true);}}
    // a boss turning desperate gets its own moment; low health tints the screen edge
    {const ph=game.enemy?.phase||'';if(this.phase!==undefined&&ph!==this.phase&&/Desperate/.test(ph)){FX.banner(game.enemy.name,'Desperate phase: it hits harder and faster. Watch the rings.');s.cameras.main.shake(260,.012);s.cameras.main.flash(260,255,90,60);}this.phase=ph;}
    {const low=game.player.health>0&&game.player.health<=game.player.maxHealth*.3;
      if(!this.vig){const c=s.cameras.main;const g=s.add.rectangle(c.width/2,c.height/2,c.width,c.height,0xb01810,1).setScrollFactor(0).setDepth(80);this.vig=g.setVisible(false);s.events.once('shutdown',()=>{this.vig=null;});}
      this.vig.setVisible(low&&!this.over);if(low)this.vig.setAlpha(.22+.12*Math.sin(now/220));}
    // Ask the server to resolve a strike just after it lands, and check in now and then.
    if(!this.busy&&(now>=this.tickAt||now-this.lastSend>1200)){this.tickAt=now+700;this.send('tick');}
  }
  static key(){const e=game.enemy||{};return e.name+'|'+e.maxHealth+'|'+(game.action?.wave||0);}
  end(){
    this.over=true;this.tellG.clear();this.markG.clear();this.brkBg.setVisible(false);this.brkBar.setVisible(false);this.finTxt.setText('');this.teach.setText('');this.foe.setAngle(0);this.vig&&this.vig.setVisible(false);this.sealG&&this.sealG.clear();(this.pips||[]).forEach(p=>p.setVisible(false));const s=this.s;this.hz.setVisible(false);this.ring.setVisible(false);this.ringArt&&this.ringArt.setVisible(false);this.foe.pose&&this.foe.pose(0);this.heavy.setText('');this.tell.setText('');this.ready.setText('');
    $('panel').innerHTML='';s.registry.set('coHotbar',false);
    if(game.mode==='DEFEAT'||game.player.health<=0&&game.mode!=='TOWN'){FX.sfx('defeat');if(this.hero.play&&artReady(s,heroAnim(game.player.type).hurt))this.hero.play('death');else s.tweens.add({targets:this.hero,angle:90,alpha:.4,duration:600});s.time.delayedCall(900,()=>go(s));return;}
    FX.sfx('victory');FX.burst(s,this.foe.x,this.foe.y,0xffd24a,40,380);this.foe.pose&&this.foe.pose(3);this.hero.stance='front';
    s.tweens.add({targets:[this.foe,this.name,this.bar,this.barBg,this.shadow],alpha:0,duration:700});
    s.time.delayedCall(900,()=>go(s));
  }
}
