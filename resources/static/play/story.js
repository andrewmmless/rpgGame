// Opening at the King's Gate and the ending at court.
// Part of the 2D client: plain scripts loaded in order by index.html, sharing globals. boot.js starts the game.


// ---------- Opening: Captain Elin at the King's Gate, then a guided first fight ----------
class OpeningScene extends Phaser.Scene{
  constructor(){super('opening');}
  /** Misty peaks at dawn and a red sect gate for Nine Peaks disciples. */
  peaksBackdrop(g){
    g.fillGradientStyle(0x1d2b3a,0x1d2b3a,0xd9a88a,0xd9a88a,1);g.fillRect(-OFFX,0,W+2*OFFX,380);
    const peak=(x,h,w,c)=>this.add.triangle(x,380,0,0,w/2,-h,w,0,c).setOrigin(0,0);
    for(let i=0;i<9;i++)peak(-OFFX+i*((W+2*OFFX)/8)-60,170+((i*53)%120),260,0x4a5a6a);
    for(let i=0;i<7;i++)peak(-OFFX+i*((W+2*OFFX)/6)-40,90+((i*41)%70),220,0x2f3d48);
    g.fillStyle(0xffffff,.18).fillRect(-OFFX,300,W+2*OFFX,40);g.fillStyle(0xffffff,.12).fillRect(-OFFX,340,W+2*OFFX,30);
    g.fillStyle(0x4f6a4a,1).fillRect(-OFFX,380,W+2*OFFX,H-380);g.fillStyle(0xa8a08c,1).fillRect(W/2-55,380,110,H-380);
    for(let y=392;y<H;y+=22)g.fillStyle(0x8f8774,1).fillRect(W/2-55,y,110,3);
    // the sect gate: two red pillars and a curved tile roof
    g.fillStyle(0xb8392a,1).fillRect(W/2-120,300,18,110).fillRect(W/2+102,300,18,110);
    g.fillStyle(0x24463c,1).fillRect(W/2-150,288,300,16);g.fillTriangle(W/2-170,292,W/2-150,282,W/2-150,300);g.fillTriangle(W/2+170,292,W/2+150,282,W/2+150,300);
    g.fillStyle(0xb8392a,1).fillRect(W/2-110,318,220,10);g.fillStyle(0xe8d08a,1).fillRect(W/2-34,304,68,14);
  }
  preload(){kload(this);artNeed(this,[...(inPeaks()?['bg-cloud-gate','npc-elder-haneul','portrait-elder-haneul','portrait-elder-haneul-2']:['bg-crown-district','npc-captain-elin','portrait-captain-elin','portrait-captain-elin-2']),'ui-dialog-box']);}
  create(){
    FX.enter(this,'town',null);$('panel').innerHTML='';this.registry.set('closable',false);
    const peaks=inPeaks(),g=this.add.graphics(),painted=artCover(this,peaks?'bg-cloud-gate':'bg-crown-district',-OFFX,0,W+OFFX,H);
    if(painted)this.add.rectangle(W/2,H/2,W+2*OFFX,H,0x000000,.15);
    else if(peaks)this.peaksBackdrop(g);
    else{g.fillGradientStyle(0x2a1a3a,0x2a1a3a,0xc2683a,0xc2683a,1);g.fillRect(-OFFX,0,W+2*OFFX,360);
      g.fillStyle(0x3d4a2e,1).fillRect(-OFFX,360,W+2*OFFX,H-360);g.fillStyle(0x8a7a62,1).fillRect(W/2-60,360,120,H-360);
      for(let i=0;i<18;i++){const x=-OFFX+i*((W+2*OFFX)/18);this.add.triangle(x,360,0,0,40,-90-((i*37)%50),80,0,0x1e2a1a).setOrigin(0,0);}
      this.walk={add(){}};try{royalGate(this,W/2,430);}catch(e){}}
    const elinArt=painted&&artStand(this,W/2+95,540,peaks?'npc-elder-haneul':'npc-captain-elin',150),elin=elinArt?elinArt.setDepth(6):this.add.image(W/2+70,470,'kd',peaks?86:85).setDisplaySize(52,52).setDepth(6);
    this.add.text(elin.x,elinArt?elin.y-156:elin.y-36,peaks?'Elder Haneul':'Captain Elin',{fontFamily:UFONT,fontSize:'14px',color:'#ffe4a0',stroke:'#000',strokeThickness:4}).setOrigin(.5,1).setDepth(7);
    this.hero=heroImg(this,W/2-10,H+30,painted?94:52).setDepth(6);
    this.tweens.add({targets:this.hero,y:painted?465:480,duration:1800,ease:'Sine.easeOut'});
    if(artReady(this,'ui-dialog-box')){ // painted wooden dialogue frame, stretched by its edges; portrait on the left
      this.box=this.add.nineslice(W/2,H-78,artKey('ui-dialog-box'),undefined,820,140,60,60,62,40).setDepth(20);
      this.por=this.add.image(W/2-392,H-78,artKey(peaks?'portrait-elder-haneul':'portrait-captain-elin')).setDisplaySize(92,92).setOrigin(0,.5).setDepth(21).setVisible(false);
      this.who=this.add.text(W/2-372,H-146,'',{fontFamily:UFONT,fontSize:'15px',fontStyle:'bold',color:'#ffe08a',stroke:'#000',strokeThickness:3}).setOrigin(0,.5).setDepth(22);
    }else this.box=this.add.rectangle(W/2,H-70,780,92,0x0d110f,.92).setStrokeStyle(2,0x8a6a3a).setDepth(20);
    this.say=this.add.text(W/2+(this.por?50:0),H-70,'',{fontFamily:UFONT,fontSize:'19px',color:artReady(this,'ui-dialog-box')?'#2b1d10':'#eef2ea',wordWrap:{width:this.por?640:740},align:'center'}).setOrigin(.5).setDepth(21); // dark ink on the painted parchment
    const touch=TouchPad.supported();
    this.add.text(W/2,12,touch?'Tap: continue':'Enter or click: continue   ·   Esc: skip',{fontFamily:UFONT,fontSize:'14px',color:'#e8d8bc',stroke:'#000',strokeThickness:4}).setOrigin(.5,0).setDepth(30);
    if(touch)this.add.text(W-16,10,'Skip ›',{fontFamily:UFONT,fontSize:'18px',fontStyle:'bold',color:'#ffe08a',backgroundColor:'#2b211bcc',padding:{x:12,y:6}}).setOrigin(1,0).setDepth(31).setInteractive({useHandCursor:true}).on('pointerdown',(p,x,y,ev)=>{ev.stopPropagation();this.finish(false);});
    const n=game.player.name||'recruit';
    this.lines=peaks?['The Nine Peaks. Nine sects on nine mountains, and a valley of people who carry their rice.',
      'Haneul: ‘You are '+n+'? No talent, they told me. No family name, no manual, no master.’',
      'Haneul: ‘Good. Talent makes people lazy. Here you climb realm by realm, and every wall you break is your own.’',
      'Haneul: ‘Before I let you on the Misty Stair, show me how you fight.’']:['Cindergard. The boundary wards are failing, and the roads have gone quiet.',
      'Elin: ‘You are '+n+'? Captain Elin Ward, frontier company. Welcome to the King\u2019s Gate.’',
      'Elin: ‘Grain wagons are stranded on Old Timberline. A watch has gone silent. Someone took the ward-stones.’',
      'Elin: ‘I need people who come back. Before I hand you a commission, show me how you fight.’'];
    this.i=-1;const next=()=>this.next();
    this.input.on('pointerdown',next);this.input.keyboard.on('keydown-ENTER',next);this.input.keyboard.on('keydown-SPACE',next);
    this.input.keyboard.on('keydown-ESC',()=>this.finish(false));
    this.time.delayedCall(900,()=>{if(this.i<0)this.next();});
  }
  /** On an upright phone the lines and buttons sit under the picture, so the tiny canvas copy is hidden. */
  deckStory(){for(const o of this.children.list)if(o.depth>=20&&o.depth<40&&o.visible)o.setVisible(false);
    const line=this.lines[Math.max(0,this.i)]||'',m=/^(\w+): (.*)$/.exec(this.say.text===line||this.i<0?line:this.say.text);
    const who=m?(inPeaks()?'Elder Haneul':'Captain Elin'):(inPeaks()?'The Nine Peaks':'Cindergard');
    return {who,line:m?m[2]:this.say.text||line,buttons:[['Continue',()=>this.next()],['Skip',()=>this.finish(false)]]};}
  next(){if(this.leaving)return;this.i++;if(this.i<this.lines.length){const line=this.lines[this.i],m=/^(\w+): (.*)$/.exec(line);
      if(this.por){const p=inPeaks()?'portrait-elder-haneul':'portrait-captain-elin',loud=m&&/Good\.|!/.test(m[2]);this.por.setVisible(!!m);if(m)this.por.setTexture(artKey(loud&&artReady(this,p+'-2')?p+'-2':p)).setDisplaySize(92,92);
        this.who.setText(m?(inPeaks()?'Elder Haneul':'Captain Elin'):(inPeaks()?'The Nine Peaks':'Cindergard'));this.say.setText(m?m[2]:line).setX(W/2+(m?50:0));}
      else this.say.setText(line);FX.sfx('click');return;}this.finish(true);}
  async finish(fight){
    if(this.leaving)return;this.leaving=true;try{localStorage.setItem(introKey(),'1');}catch(e){}
    if(fight){this.say.setText(inPeaks()?'A stray mountain wolf slips out of the mist by the gate…':'A stray wolf slinks out of the trees by the gate…');await sact(this,'tutorial','');if(game.mode==='COMBAT')return;}
    homeScene(this);
  }
}

// ---------- Ending: the court scene and credits, after Chapter IV is reported ----------
class EndingScene extends Phaser.Scene{
  constructor(){super('ending');}
  preload(){kload(this);}
  create(){
    FX.enter(this,'town',null);this.registry.set('closable',false);
    $('panel').innerHTML='';
    this.hint=this.add.text(W/2,44,'Enter or click: continue   ·   Esc: skip to credits',{fontFamily:UFONT,fontSize:'14px',color:'#c8b89a',stroke:'#000',strokeThickness:4}).setOrigin(.5,0).setDepth(30);
    this.input.keyboard.on('keydown-ESC',()=>this.done?this.leave():this.credits());
    const ch=(game.chapters||[]).find(c=>c.number===4)||{},parts=ch.epilogueParts||[],choice=(game.storyDecision||{}).choice||'';
    const helped=(game.sideStories||[]).filter(q=>q.complete);
    // the hall
    const g=this.add.graphics();
    g.fillGradientStyle(0x1a1016,0x1a1016,0x2c1c18,0x2c1c18,1);g.fillRect(-OFFX,0,W+2*OFFX,H);
    for(let y=120;y<H;y+=48)for(let x=-OFFX-48;x<W+OFFX+48;x+=48)this.add.image(x,y,'kd',49).setOrigin(0).setScale(3).setTint(0x6a5a5a).setAlpha(.55);
    g.fillStyle(0x7a1a1a,1).fillRect(W/2-70,110,140,H-110);g.fillStyle(0xd9a441,1).fillRect(W/2-74,110,6,H-110).fillRect(W/2+68,110,6,H-110);
    for(const x of [W/2-330,W/2-200,W/2+200,W/2+330]){g.fillStyle(0x3a2e2c,1).fillRect(x-18,60,36,H-60);g.fillStyle(0x52423c,1).fillRect(x-18,60,8,H-60);
      g.fillStyle(0x8a1c22,1).fillRect(x-14,80,28,90);g.fillStyle(0xffd24a,1).fillTriangle(x-14,170,x+14,170,x,186);}
    g.fillStyle(0x4a3424,1).fillRect(W/2-60,40,120,80);g.fillStyle(0xd9a441,1).fillRect(W/2-52,48,104,10).fillRect(W/2-8,20,16,28);
    for(let i=0;i<6;i++){const c=this.add.circle(W/2-280+i*112,70,10,0xffc060,.55);this.tweens.add({targets:c,alpha:.25,yoyo:true,repeat:-1,duration:700+i*90});}
    this.add.text(W/2,12,'The Court of Cindergard',{fontFamily:UFONT,fontSize:'26px',color:'#ffe08a',stroke:'#000',strokeThickness:6}).setOrigin(.5,0);
    // people who came: the company first, then everyone you helped
    const allParts=(game.chapters||[]).flatMap(c=>c.epilogueParts||[]);
    const line=(t)=>{const p=parts.find(x=>x.title===t)||allParts.slice().reverse().find(x=>x.title===t);return p?p.text:'';};
    const company=[['Captain Elin',85,line('Captain Elin')||'The roads are open.'],['Tessa Reed',88,'Every survivor you carried down the Spire is here today. So am I.'],
      ['Cedric Ashford',98,line('Cedric')||'I came to stand where I should have stood from the start.'],['Keeper Rowan',100,'Stonefang sends its lamps and its thanks.']];
    const folk=helped.slice(0,8).map((q,i)=>[q.giver,FOLK_FRAMES[i%FOLK_FRAMES.length],line(q.giver)||('Thank you for '+q.title+'.')]);
    const people=[...company,...folk];
    this.people=people.map((pp,i)=>{const left=i%2===0,row=Math.floor(i/2),y=H-110-row*(people.length>8?52:64),x=W/2+(left?-130:130);
      const im=this.add.image(x,y,'kd',pp[1]).setDisplaySize(46,46).setFlipX(!left).setAlpha(0);
      const tag=this.add.text(x+(left?-30:30),y,pp[0],{fontFamily:UFONT,fontSize:'14px',color:'#ffe4a0',stroke:'#000',strokeThickness:4}).setOrigin(left?1:0,.5).setAlpha(0);
      this.tweens.add({targets:[im,tag],alpha:1,delay:300+i*120,duration:500});return {y,name:pp[0],text:pp[2]};});
    this.hero=heroImg(this,W/2,H+30,54);
    this.box=this.add.rectangle(W/2,H-40,760,64,0x0d110f,.9).setStrokeStyle(2,0x8a6a3a).setDepth(20).setAlpha(0);
    this.say=this.add.text(W/2,H-40,'',{fontFamily:UFONT,fontSize:'18px',color:'#eef2ea',wordWrap:{width:720},align:'center'}).setOrigin(.5).setDepth(21);
    // the walk: stop beside each pair of people, then at the throne
    const stops=[];for(let i=0;i<this.people.length;i++)stops.push({y:this.people[i].y,who:this.people[i]});
    const title=(game.player.title||'Dragonbane'),name=game.player.name||'Wayfarer';
    stops.push({y:150,who:{name:'The Queen of Cindergard',text:'For the roads you opened and the oath you kept, rise, '+name+' '+title+'.'}});
    if(choice)stops.push({y:150,who:{name:'The court',text:choice==='reveal'?'The tribunal reads the stolen requisitions aloud. The guilty houses lose their commands.':'The witness you protected names every house that sold the wards. The court listens.'}});
    stops.push({y:150,who:{name:'Captain Elin',text:'The roads are open. Past the sea, someone else\'s are not.'}});
    this.stops=stops;this.at=-1;this.busy=false;
    const next=()=>this.next();this.input.on('pointerdown',next);this.input.keyboard.on('keydown-ENTER',next);this.input.keyboard.on('keydown-SPACE',next);
    this.time.delayedCall(1200,()=>{if(this.at<0&&!this.done)this.next();});
  }
  deckStory(){
    if(this.done)return {who:'The end',line:game.player.name+', level '+game.player.level+'. Thank you for playing. The roads are open.',buttons:[['Return',()=>this.leave()]]};
    this.box.setVisible(false);this.say.setVisible(false);const m=/^(.*?): (.*)$/s.exec(this.say.text);
    return {who:m?m[1]:'The Court of Cindergard',line:m?m[2]:'…',buttons:[['Continue',()=>this.next()],['Skip',()=>this.credits()]]};}
  leave(){if(this.time.now-(this.creditsAt||0)>1500)this.scene.start('map');}
  next(){
    if(this.done){this.leave();return;}
    if(this.busy)return;this.at++;
    if(this.at>=this.stops.length){this.credits();return;}
    const st=this.stops[this.at];this.busy=true;this.box.setAlpha(0);this.say.setText('');
    this.tweens.add({targets:this.hero,y:st.y+4,duration:Math.max(300,Math.abs(this.hero.y-st.y)*5),ease:'Sine.easeInOut',onComplete:()=>{
      this.busy=false;this.box.setAlpha(1).setY(st.y>H/2?110:H-40);this.say.setY(this.box.y).setText(st.who.name+': '+st.who.text);
      if(st.y<=150){FX.sfx('level');FX.burst(this,this.hero.x,this.hero.y-10,0xffd24a,30,260);}}});
  }
  credits(){
    if(this.done)return;this.done=true;FX.sfx('victory');
    this.children.removeAll();const g=this.add.graphics();g.fillStyle(0x0d0a0c,1).fillRect(-OFFX,0,W+2*OFFX,H);
    const p=game.player,arch=(game.storyArchive||[]).length,helped=(game.sideStories||[]).filter(q=>q.complete).length;
    const lines=['WAYFARER','Chronicles of Cindergard','',p.name+', '+(p.rank||'')+(p.title?' · '+p.title:''),'Level '+p.level+' '+classLabel(p.type),
      helped+' side stories finished · '+(game.kills||0)+' foes defeated · '+(game.deaths||0)+' falls','','— The company —','Captain Elin Ward','Tessa Reed','Cedric Ashford','Keeper Rowan Flint','',
      '— Made with —','Java and Spring Boot','Phaser 3','Pixel art: Tiny Town and Tiny Dungeon by Kenney (CC0)','','Thank you for playing.','','The roads of Cindergard are open.','Past the sea, other kingdoms wait.'];
    const t=this.add.text(W/2,H+20,lines.join('\n'),{fontFamily:UFONT,fontSize:'22px',color:'#eef2ea',align:'center',lineSpacing:10}).setOrigin(.5,0);
    this.tweens.add({targets:t,y:H/2-t.height/2,duration:lines.length*900,ease:'Sine.easeOut'});
    this.add.text(W/2,44,'Enter or click: return to Cindergard',{fontFamily:UFONT,fontSize:'15px',color:'#c8b89a',stroke:'#000',strokeThickness:4}).setOrigin(.5,1);
    this.creditsAt=this.time.now;
  }
}
// ---------- Villages: smaller walkable towns out on the roads ----------
