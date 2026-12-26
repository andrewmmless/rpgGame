// Real-time co-op fights in the dungeon scene. The server's clock runs the enemy; partners swing, dodge,
// guard and work between strikes. Part of the 2D client: plain scripts loaded in order by index.html.
const COOP_HS=64; // hero size on the dungeon floor
const COOP_TELL={ATTACK:'Strike',HEAVY:'HEAVY',SWEEP:'Sweep: both of you',HAZARD:'The trap fires at both of you',DOWN:'',STUNNED:'Stunned'};
class CoopLive{
  static sig(){return [party.state,party.dungeon?.room,party.enemy?.name,party.enemy?.maxHealth,party.supportEnemy?.maxHealth||0].join('|');}
  constructor(s){
    this.s=s;this.busy=false;this.queue=null;this.over=false;this.lastSend=0;this.sig=CoopLive.sig();this.lunged=0;
    this.hz=party.state==='HAZARD';this.target='primary';
    const GY=s.GY,sv=s.sv;
    const txt=(size,color)=>({fontFamily:UFONT,fontSize:size+'px',fontStyle:'bold',color,stroke:'#000',strokeThickness:5});
    // partners
    this.heroes=party.members.map((m,i)=>{
      const x=m.you?sv.x:(sv.x<240?300:130),img=heroImg(s,x,(m.you?sv.y:GY)-COOP_HS/2,COOP_HS,m.type,m.home).setDepth(10);
      img.stance='side';img.rest&&img.rest();img.noWalk=!m.you;
      const tag=s.add.text(0,0,'',txt(13,'#fff')).setOrigin(.5,1).setDepth(11),bg=s.add.rectangle(0,0,74,7,0x000000,.7).setStrokeStyle(1,0xf3e6d3).setDepth(11),
        bar=s.add.rectangle(0,0,72,5,0x4f8f4a).setOrigin(0,.5).setDepth(12),mark=s.add.text(0,0,'',txt(12,'#9ad8ff')).setOrigin(.5,1).setDepth(11);
      return {img,tag,bg,bar,mark,i,you:m.you};
    });
    this.me=this.heroes.find(h=>h.you);s.meSprite=this.me.img;s.meFoot=COOP_HS/2;
    // enemies
    const e=party.enemy;this.foes={};
    if(!this.hz&&e){
      const pair=!!party.supportEnemy,boss=party.dungeon?.room===4||/Warden|Lich|Chieftain|Captain/.test(e.name);
      const add=(slot,en,x,kind,size)=>{const f=enemyImg(s,x,GY-size*.5,kind,size,en.name).setDepth(9);if(f.artName)f.setFlipX(true);
        f.setInteractive({useHandCursor:true}).on('pointerdown',()=>{if(pair){this.target=slot;this.paintTarget();}});
        const name=s.add.text(x,GY-size-28,en.name,{fontFamily:UFONT,fontSize:'12px',color:'#efe6d8',stroke:'#1a1410',strokeThickness:3}).setOrigin(.5).setDepth(30),fb=s.add.rectangle(x,GY-size-16,96,6,0x1a1410,.6).setDepth(30),
          fill=s.add.rectangle(x-46,GY-size-16,92,3,0xc4675a).setOrigin(0,.5).setDepth(31); // the same quiet foe bar as solo fights
        const brk=slot==='primary'?s.add.rectangle(x-46,GY-size-11,0,3,0xffd24a).setOrigin(0,.5).setDepth(31):null; // the shared break bar, under the health bar as in solo fights
        this.foes[slot]={f,name,fb,fill,brk,x,size,home:x};if(f.artName&&artReady(s,'enemy-elite-glow')&&boss)eliteGlow(s,f);};
      if(pair){add('primary',e,600,enemyKind(e.name),boss?190:150);add('support',party.supportEnemy,790,'cultist',125);}
      else add('primary',e,720,s.dk,boss?(s.dk==='dragon'?250:s.dk==='warden'?185:230):180);
      this.paintTarget();
    }
    if(this.hz){const d=party.dungeon||{};
      const hc=/vent|molten/i.test(d.hazard)?[0xe8742a,0x7a2a10]:/ward|whisper/i.test(d.hazard)?[0xa78bfa,0x3a2a6a]:[0x5fae4f,0x214a1c];
      this.blades=[];for(let i=0;i<6;i++){const b=s.add.rectangle(420+i*70,GY,14,150,hc[0]).setOrigin(.5,1).setStrokeStyle(2,hc[1]).setDepth(8);this.blades.push(b);
        s.tweens.add({targets:b,scaleY:{from:.35,to:1},yoyo:true,repeat:-1,duration:500+i*90});}
      s.add.text(W/2+60,170,d.hazard||'Trap',txt(28,'#ffd9a0')).setOrigin(.5).setDepth(30);}
    // telegraph rings, centre caption, feed
    this.ringArt=artReady(s,'ui-telegraph-ring');this.rings=[0,1].map(()=>this.ringArt?s.add.image(0,0,artKey('ui-telegraph-ring'),0).setDepth(39).setBlendMode('ADD').setVisible(false):s.add.ellipse(0,0,120,40).setStrokeStyle(4,0xff5a3a).setDepth(39).setVisible(false));
    this.tell=s.add.text(W/2,108,'',txt(18,'#ffd0a0')).setOrigin(.5).setDepth(45);
    this.task=s.add.text(W/2,136,'',txt(15,'#ffe08d')).setOrigin(.5).setDepth(45);
    this.feed=s.add.text(14,H-150,'',{fontFamily:UFONT,fontSize:'14px',color:'#f3e6d3',stroke:'#000',strokeThickness:4,lineSpacing:2}).setDepth(60);
    this.lines=[];
    // input: Space or click to strike, Shift (or right click) to dodge, E for the task; W / Up jumps onto a ledge
    const kb=s.input.keyboard;s.noSpaceJump=true;
    kb.on('keydown-SPACE',()=>this.swing());kb.on('keydown-SHIFT',()=>this.dodge());kb.on('keydown-K',()=>this.dodge());kb.on('keydown-E',()=>this.stance('objective'));
    kb.on('keydown-TAB',ev=>{ev.preventDefault&&ev.preventDefault();if(party.supportEnemy){this.target=this.target==='primary'?'support':'primary';this.paintTarget();}});
    s.input.mouse&&s.input.mouse.disableContextMenu();
    const ts=()=>this.swing(),td=()=>this.dodge();s.game.events.on('touchStrike',ts);s.game.events.on('touchDodge',td);s.events.once('shutdown',()=>{s.game.events.off('touchStrike',ts);s.game.events.off('touchDodge',td);});
    s.input.on('pointerdown',(p,over)=>{if(p.y>H||over.length||(typeof TouchPad!=='undefined'&&TouchPad.on(p)))return;if(p.rightButtonDown())this.dodge();else this.swing();});
    s.registry.set('coHotbar',true);
    this.sync(performance.now());this.panel();this.draw();
    s.time.addEvent({delay:150,loop:true,callback:()=>this.refreshPanel()});
    s.events.on('update',this.tick,this);s.events.once('shutdown',()=>{this.over=true;s.events.off('update',this.tick,this);});
    if(party.dungeon?.room===4&&!this.hz)FX.banner(party.enemy.name,'Dodge as the ring closes. One of you works the task while the other covers.');
    this.send('tick');
  }
  you(){return party.members.find(m=>m.you)||{};}
  sync(t){const l=party.live||{};this.strikeAt=t+(l.strikeIn||0);this.swingAt=t+(l.swingIn||0);this.dodgeAt=t+(l.dodgeIn||0);this.potionAt=t+(l.potionIn||0);
    this.cd={};for(const [k,v] of Object.entries(l.cooldowns||{}))this.cd[k]=t+v;this.tickAt=this.strikeAt+300;}
  async send(v){
    if(this.over)return;
    if(this.busy){if(v==='dodge'||!this.queue||this.queue==='tick')this.queue=v;return;}
    this.busy=true;this.lastSend=performance.now();const t0=this.lastSend;
    const before={eh:party.enemy?.health,sh:party.supportEnemy?.health,hp:party.members.map(m=>m.health),log:(party.log||[]).slice()};
    const previous=party;
    let result;
    try{result=await api('/api/coop/move',{id:party.id,round:party.round,action:'act',value:v});}
    catch(e){
      if(this.over)return;
      if(!/Too fast|not ready|Still|recovering|already have|Nothing left|no fight right now|You are down/i.test(e.message))flash(e.message);
      try{result=await api('/api/coop');}catch(_){this.queue=null;return;}
    }
    finally{this.busy=false;}
    if(this.over||!this.s.scene.isActive()||party!==previous)return;
    party=result;
    if(!party.joined||CoopLive.sig()!==this.sig){this.over=true;this.s.refresh();return;}
    this.sync((t0+performance.now())/2);this.react(before,v);this.draw();
    const q=this.queue;this.queue=null;if(q)this.send(q);
  }
  react(b,v){
    const s=this.s,pf=this.foes.primary,sf=this.foes.support;
    const hit=(fo,d)=>{if(!fo||d<=0)return;if(!digitPop(s,fo.f.x,fo.f.y-fo.size*.4,d,0xffe08a))FX.burst(s,fo.f.x,fo.f.y,0xffe08a,10,120);fo.f.setTintFill&&fo.f.setTintFill(0xffffff);s.time.delayedCall(70,()=>fo.f.active&&fo.f.clearTint());fo.f.pose&&fo.f.pose(3);s.time.delayedCall(220,()=>fo.f.active&&fo.f.pose&&fo.f.pose(0));};
    const fresh=(party.log||[]).slice(b.log.length?(party.log||[]).lastIndexOf(b.log[b.log.length-1])+1:0),big=fresh.some(l=>/^(Finisher|Together)! .* lands/.test(l));
    if(pf&&fresh.some(l=>l.startsWith('Broken!'))){this.pop(pf.f.x,pf.f.y-pf.size*.6,'BROKEN','#ffd24a');FX.sfx('hit');s.cameras.main.shake(160,.007);pf.f.setAngle(8);}
    if(fresh.some(l=>l.startsWith('Parry!'))){this.pop(this.me.img.x,this.me.img.y-70,'PARRY','#9ad8ff');}
    if(pf&&big){this.pop(pf.f.x,pf.f.y-pf.size*.6,fresh.some(l=>l.startsWith('Together!'))?'TOGETHER!':'FINISHER!','#ffd24a');FX.burst(s,pf.f.x,pf.f.y,0xffd24a,30,320);s.cameras.main.shake(200,.01);}
    const de=(b.eh??0)-(party.enemy?.health??0),ds=(b.sh??0)-(party.supportEnemy?.health??0);hit(pf,de);hit(sf,ds);
    if((de>0||ds>0)&&!/^(swing|ability)/.test(v)){const p=this.heroes.find(h=>!h.you);p&&p.img.play&&p.img.play('attack');}
    party.members.forEach((m,i)=>{const h=this.heroes[i],d=b.hp[i]-m.health;if(!h)return;
      if(d>0){digitPop(s,h.img.x,h.img.y-50,d,0xff6b6b);h.img.setTint(0xff8080);s.time.delayedCall(160,()=>h.img.active&&h.img.clearTint());
        if(m.health>0&&h.img.play&&h.img.playing!=='attack')h.img.play('hurt');if(h.you){FX.sfx('hurt');s.cameras.main.shake(140,.006);}}
      else if(d<0)digitPop(s,h.img.x,h.img.y-50,-d,0x7bff9a);});
    // new log lines into the feed
    const log=party.log||[],last=b.log[b.log.length-1],k=last===undefined?-1:log.lastIndexOf(last);log.slice(k+1).slice(-4).forEach(l=>this.lines.push(l));
    this.lines=this.lines.slice(-5);this.feed.setText(this.lines.join('\n')).setY(H-96-this.feed.height); // above the technique bar
  }
  pop(x,y,t,color,size){LiveFight.prototype.pop.call({s:this.s},x,y,t,color,size);}
  paintTarget(){for(const [slot,fo] of Object.entries(this.foes))fo.name.setColor(slot===this.target&&this.foes.support?'#f0d9a8':'#efe6d8').setText((slot===this.target&&this.foes.support?'▶ ':'')+(slot==='primary'?party.enemy.name:party.supportEnemy?.name||''));}
  draw(){
    const e=party.enemy,se=party.supportEnemy;
    const bar=(fo,en)=>{if(!fo||!en)return;fo.fill.width=92*Math.max(0,en.health)/Math.max(1,en.maxHealth);if(en.health<=0&&fo.f.alpha>.2){fo.f.setAlpha(.15);fo.name.setAlpha(.4);if(this.target==='support'&&fo===this.foes.support){this.target='primary';this.paintTarget();}}};
    const lv=party.live||{},pb=this.foes.primary?.brk;if(pb)pb.width=lv.down?92:92*(lv.brk||0)/Math.max(1,lv.brkMax||1);
    bar(this.foes.primary,e);bar(this.foes.support,se);
    party.members.forEach((m,i)=>{const h=this.heroes[i];if(!h)return;h.tag.setText(m.name+(m.you?' ★':'')+'  '+m.health+'/'+m.maxHealth+(m.art?'  · '+m.art:''));h.bar.width=72*Math.max(0,m.health)/Math.max(1,m.maxHealth);
      h.bar.setFillStyle(m.health<m.maxHealth*.3?0xc0392b:0x4f8f4a);
      if(m.health<=0&&h.img.angle===0){h.img.setAlpha(.4).setAngle(80);}
      const st=(party.live?.stances||[])[i];h.mark.setText(st==='DEFEND'?'🛡 Guarding':st==='PROTECT'?'🛡 Covering partner':st==='OBJECTIVE'?'⚒ Working':'');
      if(!h.you){const up=(party.live?.high||[])[i],gy=this.s.GY-COOP_HS/2,ty=up?this.s.plats[0].y-COOP_HS/2:gy,tx=up?this.s.plats[0].x+72:h.img.x;if(Math.abs(h.img.y-ty)>2)this.s.tweens.add({targets:h.img,x:tx,y:ty,duration:260,ease:'Quad.easeOut'});}});
    const d=party.dungeon,o=party.objective;
    this.task.setVisible(!Handheld.covering());
    this.task.setText(this.hz?'Disarm '+(d?.progress||0)+'/3 · '+(TouchPad.supported()?'or guard: it hits you both':'E to work · it hits both of you each strike unless you guard'):
      d?.room===4?d.task+' '+d.progress+'/3'+(TouchPad.supported()?'':' · E to work, 3 to cover your partner'):o?o.action+' '+o.progress+'/3'+(o.escort?' · supplies '+o.integrity+'/100':'')+(TouchPad.supported()?'':' · E'):'');
  }
  /** What to do right now, for the phone's own text line. */
  deckLine(){return this.over?'':this.tell.text||this.task.text;}
  /** A press a little early is remembered and fires when ready, as in solo fights. */
  later(fn){const wait=this.swingAt-40-performance.now();if(wait>380||this.buffered)return;this.buffered=true;this.s.time.delayedCall(Math.max(0,wait)+5,()=>{this.buffered=false;if(!this.over)fn();});}
  swing(){
    if(this.over||this.hz)return;const now=performance.now(),me=this.you();if(me.health<=0)return;if(now<this.swingAt-40){this.later(()=>this.swing());return;}
    const fo=this.foes[this.target]||this.foes.primary;if(!fo)return;this.swingAt=now+500;
    const h=this.me.img;h.setFlipX(fo.f.x<h.x);if(h.play)h.play('attack');FX.sfx('hit');
    // the blow shows at once: a flash on the foe and an arc, the third in a chain bigger
    {const f=fo.f,s=this.s,dir=f.x>h.x?1:-1;this.combo=now-(this.lastSwing||0)<=1100?(this.combo||0)%3+1:1;this.lastSwing=now;const fin=this.combo===3;
      const g=s.add.graphics().setDepth(45);g.lineStyle(fin?8:5,fin?0xffd24a:0xffffff,.9);g.beginPath();g.arc(f.x-dir*10,f.y-6,fin?56:42,dir>0?-2.3:.8,dir>0?-.8:2.3);g.strokePath();s.tweens.add({targets:g,alpha:0,duration:180,onComplete:()=>g.destroy()});
      s.time.delayedCall(30,()=>{if(!f.active)return;f.setTintFill(0xffffff);s.time.delayedCall(60,()=>f.active&&f.clearTint());});if(fin)s.cameras.main.shake(90,.004);}
    this.send('swing'+(this.target==='support'?'@support':''));
  }
  dodge(){
    if(this.over)return;const now=performance.now();if(now<this.dodgeAt||this.you().health<=0)return;this.dodgeAt=now+650;
    const h=this.me.img,sv=this.s.sv,k=this.s.keys||{},held=k.right?((k.right.isDown||k.d?.isDown)-(k.left.isDown||k.a?.isDown)):0,dir=held||((this.foes.primary?.f.x??W)>h.x?-1:1);sv.x=Phaser.Math.Clamp(sv.x+dir*90,40,W-40); // hold a direction to dodge that way
    if(h.play&&artReady(this.s,'fx-dodge-trail')){h.play('dodge');artPuff(this.s,'fx-dodge-trail',h.x,h.y,h.displayHeight*.9,h.depth-.01,50,{flip:dir<0,tint:0x9ad8ff,alpha:.55});}
    FX.sfx('step');this.send('dodge');
  }
  stance(kind){
    const now=performance.now(),me=this.you();if(this.over||now<this.swingAt-40||me.health<=0)return;
    if(kind==='objective'&&!this.hz&&!(party.dungeon?.room===4||party.objective)){FX.sfx('deny');return;}
    this.swingAt=now+1000;FX.sfx('click');FX.burst(this.s,this.me.img.x,this.me.img.y-20,kind==='objective'?0x9ad8ff:0x66aaff,16,220);this.send(kind);
  }
  instant(v){const now=performance.now();if(this.over)return;if(now<this.swingAt-40){this.later(()=>this.instant(v));return;}this.swingAt=now+1000;FX.sfx(v.startsWith('ability:')?'spell':'click');
    if(v.startsWith('ability:')){const fo=this.foes[this.target]||this.foes.primary,a=this.abil.find(x=>'ability:'+x.id===v);
      const show=()=>{if(this.over||!fo||!fo.f.active)return;FX.burst(this.s,fo.f.x,fo.f.y,FX.spellColor?FX.spellColor(v):0xffd24a,22,280);this.me.img.play&&this.me.img.play('attack');};
      // an ultimate winds up first, with the same ring and marked ground as a solo fight; the command goes at once
      if(a&&a.role==='ultimate'&&fo){LiveFight.prototype.ultCharge.call({s:this.s,foe:fo.f,hero:this.me.img},a);this.s.time.delayedCall(320,show);}else show();}
    this.send(v+(v.startsWith('ability:')&&this.target==='support'?'@support':''));}
  panel(){
    const me=this.you(),hz=this.hz,d=party.dungeon,o=party.objective;
    const task=hz?'Disarm':d?.room===4?d.task:o?o.action:null;
    this.abil=hz?[]:fightTechniques(me.abilities,4);
    const b=(id,label,key,desc)=>`<button id="${id}"${key?' data-co-key="'+key+'"':''} data-desc="${esc(desc)}">${esc(label)}</button>`;
    let html='<p id="c-flow"></p><p>'+(TouchPad.supported()?(hz?'Defend or protect your partner as the trap fires, or tap Disarm.':'⚔ strike · DODGE as the ring closes · pad to move, up to jump'):hz?'Guard (2) or cover your partner (3) as the trap fires; press E to disarm.':'Space or click: strike · Shift: dodge as the ring closes · W: jump to a ledge · Tab: switch target')+'</p>';
    html+=b('c-def','Defend',2,'Guard yourself through the next strike.')+b('c-pro','Protect',3,'Take the next strike for your partner.')+
      b('c-mend','Mend · 12',4,'Spend 12 resource to heal your partner now.')+b('c-pot','Potion',5,'Drink a potion now.');
    if(task)html+=b('c-obj',task+' (E)',6,o?.help||d?.taskHelp||'Work on the task through the next strike.');
    if(!hz&&party.duoUnlocked)html+=b('c-rally','Rally',null,'Heal both partners and restore resource. Once per run.');
    this.abil.forEach((a,i)=>{html+=b('c-ab-'+i,a.name,7+i<=9?7+i:null,a.cost?'Costs '+a.cost+' resource.':'');});
    html+='<button id="c-leave" style="background:#2c3d31">Leave party</button>';
    $('panel').innerHTML='<div>'+html+'</div>';
    const on=(id,fn)=>{const el=$(id);if(el)el.onclick=fn;};
    on('c-def',()=>this.stance('defend'));on('c-pro',()=>this.stance('protect'));on('c-obj',()=>this.stance('objective'));
    on('c-mend',()=>this.instant('mend'));on('c-pot',()=>{if(performance.now()>=this.potionAt)this.instant('potion');});on('c-rally',()=>this.instant('rally'));
    this.abil.forEach((a,i)=>on('c-ab-'+i,()=>{if(performance.now()>=(this.cd[a.id]||0))this.instant('ability:'+a.id);}));
    on('c-leave',()=>{this.over=true;this.s.leave();});
    this.refreshPanel();
  }
  refreshPanel(){
    if(this.over)return;const now=performance.now(),me=this.you(),down=me.health<=0,locked=now<this.swingAt-40,held=!!(party.live?.stances||[])[party.live?.you];
    const set=(id,label,dis)=>{const el=$(id);if(!el)return;if(label&&el.textContent!==label)el.textContent=label;if(el.disabled!==dis)el.disabled=dis;};
    set('c-def',null,down||locked||held);set('c-pro',null,down||locked||held);set('c-obj',null,down||locked||held);
    set('c-mend',null,down||locked||me.resource<12);set('c-pot','Potion ('+me.potions+')',down||!me.potions||me.health>=me.maxHealth||now<this.potionAt);
    set('c-rally',null,down||!!party.duoUsed);
    const fl=party.live?.flow||0,fm=party.live?.flowMax||3,fe=$('c-flow');if(fe){const t='Flow '+'◆'.repeat(fl)+'◇'.repeat(fm-fl)+'  (strikes build it)';if(fe.textContent!==t)fe.textContent=t;}
    this.abil.forEach((a,i)=>{const left=Math.max(0,(this.cd[a.id]||0)-now);set('c-ab-'+i,a.name+(left>0?' · '+(left/1000).toFixed(1)+'s':a.cost?' · '+a.cost:'')+(a.flowCost?' ◆'.repeat(a.flowCost).replace(/ /g,''):''),down||left>0||me.resource<a.cost||locked||fl<(a.flowCost||0));});
  }
  tick(){
    if(this.over)return;const s=this.s,now=performance.now(),l=party.live||{},until=this.strikeAt-now;
    this.heroes.forEach(h=>{h.tag.setPosition(h.img.x,h.img.y-COOP_HS*.95);h.bg.setPosition(h.img.x,h.img.y-COOP_HS*.85);h.bar.setPosition(h.img.x-36,h.img.y-COOP_HS*.85);h.mark.setPosition(h.img.x,h.img.y-COOP_HS*1.25);});
    /* Flow as painted pips under your hero, as in solo fights (frame 1 lit, frame 0 empty) */
    if(this.me&&artReady(s,'ui-flow-pips')){const f=l.flow||0,mx=l.flowMax||3;
      if(!this.pips||this.pips.length!==mx){(this.pips||[]).forEach(p=>p.destroy());this.pips=[];for(let i=0;i<mx;i++)this.pips.push(s.add.image(0,0,artKey('ui-flow-pips'),0).setDisplaySize(17,19).setDepth(43));}
      this.pips.forEach((p,i)=>{const lit=i<f;if(p.frame.name!==(lit?1:0)){p.setFrame(lit?1:0).setDisplaySize(17,19);if(lit)s.tweens.add({targets:p,scale:{from:p.scale*1.6,to:p.scale},duration:160});}p.setPosition(this.me.img.x+(i-(mx-1)/2)*19,this.me.img.y+COOP_HS/2+14);});}
    const heavy=!!l.heavy,tellTime=l.tell||(heavy?900:650),on=!!l.dangerous&&until>0&&until<tellTime,targets=l.targets||[];
    this.rings.forEach((r,k)=>{const idx=targets[k],h=idx!=null&&this.heroes[idx];const vis=on&&!!h&&party.members[idx]?.health>0;r.setVisible(vis);if(!vis)return;
      const f=until/tellTime,rad=30+60*f,col=until<450?0xffe08a:0xff5a3a;r.setPosition(h.img.x,h.img.y+COOP_HS/2-4);
      if(this.ringArt)r.setFrame(heavy?1:0).setDisplaySize(rad*2.3,rad*1.15).setAlpha(.55+.45*(1-f)).setTint(col);
      else r.setSize(rad*2.2,rad*.8).setStrokeStyle(heavy?7:4,col,.5+.5*(1-f));});
    const mine=targets.includes(l.you),down=!!l.down&&until>0;
    if(this.foes.primary&&!down&&this.foes.primary.f.angle)this.foes.primary.f.setAngle(0);
    if(down)this.tell.setText(l.finished?'Your partner can finish it':TouchPad.supported()?'It is down! ⚔ to finish':'It is down! Strike to finish').setColor('#ffd24a');else this.tell.setText(on||until>0&&until<1400&&l.next&&!l.dangerous?(COOP_TELL[l.next]||l.next)+(on&&mine?l.quick?' · DODGE, or strike late to parry':' · DODGE!':''):'').setColor(heavy?'#ff6b4a':'#ffd0a0');
    // the enemy winds up, then lunges at its target as the blow lands
    const fo=this.foes.primary;
    if(fo&&fo.f.pose)fo.f.pose(on?1:0);
    if(fo&&until<=0&&this.lunged<this.strikeAt&&l.dangerous&&targets.length){this.lunged=this.strikeAt;const h=this.heroes[targets[0]];if(h){const x0=fo.home;fo.f.pose&&fo.f.pose(2);
      s.tweens.add({targets:fo.f,x:Phaser.Math.Linear(x0,h.img.x+80,.45),duration:110,yoyo:true,ease:'Quad.easeIn',onComplete:()=>{fo.f.x=x0;}});}
      if(this.hz)this.blades&&this.blades.forEach(b=>b.setFillStyle(0xffe08a));}
    else if(this.hz&&until>200)this.blades&&this.blades.forEach(b=>b.fillColor===0xffe08a&&b.setFillStyle(b.strokeColor===0x7a2a10?0xe8742a:b.strokeColor===0x3a2a6a?0xa78bfa:0x5fae4f));
    // tell the server when you stand on a ledge
    const up=s.sv&&s.sv.y<s.GY-20,high=!!(l.high||[])[l.you];if(up!==high&&!this.busy&&now-(this.highSent||0)>600){this.highSent=now;this.send('high:'+(up?1:0));}
    if(!this.busy&&(now>=this.tickAt||now-this.lastSend>900)){this.tickAt=now+700;this.send('tick');}
  }
}
