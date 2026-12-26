// The Path screen: one picture of your power. Realm ladder, stage progress, Insight, sect and manual mastery.
// Reads game.ascension (realm kingdoms) and game.cultivation (Nine Peaks). Cindergard shows level and class rank.
// Part of the 2D client: plain scripts loaded in order by index.html, sharing globals.
/** 1.2K, 24.5K, 1.3M */
const abbr=n=>n>=1e9?(n/1e9).toFixed(1)+'B':n>=1e6?(n/1e6).toFixed(1)+'M':n>=1e3?(n/1e3).toFixed(1)+'K':String(n);
const PATH_COL={bg:0x130e19,gold:0xd9a441,cream:'#f3e6d3',mut:'#a89a86',jade:0x7fd6c4,red:0xe23a3a};
function openPath(ui){
  if(ui.pathLayer){closePath(ui);return;}
  const pl=game.player,A=game.ascension,C=game.cultivation,L=ui.pathLayer=ui.add.container(OFFX,0).setDepth(1500);
  const touch=typeof TouchPad!=='undefined'&&TouchPad.supported();
  const T=(x,y,s,sz,col,o={})=>{if(touch)sz=Math.max(sz,13);/* phones: no hint smaller than 13 px */const t=ui.add.text(x,y,s,{fontFamily:UFONT,fontSize:sz+'px',fontStyle:o.b===false?'normal':'bold',color:col,stroke:'#000',strokeThickness:o.st??2,wordWrap:o.w?{width:o.w}:undefined,align:o.al}).setOrigin(o.ox??0,o.oy??0);L.add(t);return t;};
  const G=ui.add.graphics();L.add(G);
  const veil=ui.add.rectangle(0,0,W,H+DOCK,0x000000,.72).setOrigin(0).setInteractive();L.addAt(veil,0);
  G.fillStyle(PATH_COL.bg,.98).fillRoundedRect(24,16,W-48,H+DOCK-32,14).lineStyle(2,PATH_COL.gold,1).strokeRoundedRect(24,16,W-48,H+DOCK-32,14);
  T(W/2,26,A?'The '+ladderWords().title+' Path':'The Order\'s Path',22,'#ffd98a',{ox:.5});
  T(W/2,54,pl.name+' · '+classLabel(pl.type)+(A?' · '+A.title:' · Level '+pl.level),14,PATH_COL.cream,{ox:.5,b:false});
  const bar=(x,y,w,h,r,c1,c2)=>{G.fillStyle(0x0b0710,1).fillRoundedRect(x,y,w,h,h/2).lineStyle(1,0x5a4630,1).strokeRoundedRect(x,y,w,h,h/2);
    const f=Math.max(0,Math.min(1,r));if(f>0.01){G.fillGradientStyle(c1,c1,c2,c2,1).fillRoundedRect(x+1,y+1,(w-2)*f,h-2,(h-2)/2);}};
  let y=88;
  if(A){
    // realm ladder: six gems joined by a line, current one lit
    const n=A.tiers.length,x0=90,x1=W-90,sp=(x1-x0)/(n-1);
    G.lineStyle(3,0x4a3a28,1).lineBetween(x0,y+22,x1,y+22);G.lineStyle(3,PATH_COL.gold,1).lineBetween(x0,y+22,x0+sp*A.tierIndex,y+22);
    A.tiers.forEach((t,i)=>{const x=x0+i*sp,done=i<A.tierIndex,cur=i===A.tierIndex;
      G.fillStyle(done?PATH_COL.gold:cur?PATH_COL.jade:0x2a2030,1).fillCircle(x,y+22,cur?15:11).lineStyle(2,cur?0xffffff:0x6a5638,1).strokeCircle(x,y+22,cur?15:11);
      T(x,y+22,done?'✓':String(i+1),12,done||cur?'#1a1018':PATH_COL.mut,{ox:.5,oy:.5,st:0});
      T(x,y+42,t.length>16?t.replace(' ','\n'):t,12,cur?'#ffe9b0':PATH_COL.mut,{ox:.5}).setAlign('center');});
    y+=76;
    // stage bar
    const lo=10*A.tierIndex,cap=A.levelCap;T(60,y,A.tier+' — Layer '+A.layer+(A.stage>=10?' · Peak':''),15,PATH_COL.cream);
    T(W-60,y,A.atWall?'Wall: level '+cap:(cap>=60?'Level '+pl.level:'Level '+pl.level+' / '+cap),14,A.atWall?'#ff9a7a':PATH_COL.mut,{ox:1});
    bar(60,y+22,W-120,16,Math.min(1,(pl.level-lo)/Math.max(1,cap-lo)),0x7fd6c4,0x2f8f7e);
    y+=48;
    if(!A.atWall){bar(60,y,W-120,10,pl.nextXp?pl.xp/pl.nextXp:0,0xe0b04a,0x9a6a1a);T(60,y+12,'Experience '+pl.xp+' / '+pl.nextXp,12,PATH_COL.mut,{b:false});y+=36;}
    // insight
    T(60,y,A.resource||'Insight',15,PATH_COL.cream);T(W-60,y,A.insight+' / '+A.need,14,A.ready?'#9fffd8':PATH_COL.mut,{ox:1});
    bar(60,y+22,W-120,16,A.insight/Math.max(1,A.need),0xb08cff,0x5a3fb0);y+=50;
    const msg=A.ready?'Your '+(A.resource||'Insight')+' is full. Face the '+A.trial+' at the '+ladderWords().hall+'.':A.atWall?A.wallText+'':(A.gather||'')+' The breakthrough waits '+ladderWords().peak.toLowerCase()+'.';
    T(60,y,msg,13,A.ready?'#9fffd8':PATH_COL.mut,{w:W-120,b:false});y+=44;
    T(60,y,'Combat Power: '+abbr(A.power),14,'#9fffd8');y+=26;
    T(60,y,'Realm bonus: +'+A.bonusPct+'% health and attack'+(A.next?'  ·  Next realm: '+A.next+' (+'+(A.bonusPct+A.bonusPerTier)+'%)':'  ·  Highest realm reached'),13,'#ffe9b0');y+=34;
  }else{
    const R=game.ranks;
    if(R){const n=R.names.length,x0=90,x1=W-90,sp=(x1-x0)/(n-1);
      G.lineStyle(3,0x4a3a28,1).lineBetween(x0,y+22,x1,y+22);G.lineStyle(3,PATH_COL.gold,1).lineBetween(x0,y+22,x0+sp*R.index,y+22);
      R.names.forEach((t,i)=>{const x=x0+i*sp,done=i<R.index,cur=i===R.index;
        G.fillStyle(done?PATH_COL.gold:cur?0xffd98a:0x2a2030,1).fillCircle(x,y+22,cur?15:11).lineStyle(2,cur?0xffffff:0x6a5638,1).strokeCircle(x,y+22,cur?15:11);
        T(x,y+22,done?'✓':String(i+1),12,done||cur?'#1a1018':PATH_COL.mut,{ox:.5,oy:.5,st:0});
        T(x,y+42,t,12,cur?'#ffe9b0':PATH_COL.mut,{ox:.5});T(x,y+58,'Lv '+R.at[i],10,PATH_COL.mut,{ox:.5,b:false,st:0});});
      y+=90;}
    T(60,y,'Level '+pl.level+(pl.nextXp?'  ·  '+pl.xp+' / '+pl.nextXp+' XP':''),16,PATH_COL.cream);
    bar(60,y+26,W-120,14,pl.nextXp?pl.xp/pl.nextXp:0,0xe0b04a,0x9a6a1a);y+=60;
    if(R&&R.faith!=null){T(60,y,'Faith '+R.faith+' / '+R.faithMax+'  ·  a rite costs '+R.riteCost,14,'#bfe6ff');bar(60,y+22,W-120,12,R.faith/R.faithMax,0x7fb8e8,0x2a5a8a);y+=48;}
    T(60,y,R&&R.next?'Next rank: '+R.next+' at level '+R.nextLevel+' (pays coins and potions)':'Highest rank reached',14,'#ffe9b0');y+=30;
    T(60,y,(pl.rank?'Title: '+pl.rank:'')+(pl.title?'  ·  '+pl.title:''),13,PATH_COL.mut,{b:false});y+=30;
    T(60,y,'No walls here: the order keeps you moving. Gear, the guild and your class carry your power.',13,PATH_COL.mut,{w:W-120,b:false});y+=40;
  }
  if(C){
    G.lineStyle(1,0x5a4630,1).lineBetween(50,y,W-50,y);y+=10;
    T(60,y,C.sect?'Sect: '+C.sect.name+'  ·  '+C.sect.technique:C.canJoin?'Choose a sect at the Sect Hall':'Sects take disciples from stage '+C.sectLevel,14,'#ffd98a');y+=30;
    const ms=C.manuals||[];if(!ms.length)T(60,y,'No manuals yet. Clear routes and hidden caves to find them.',13,PATH_COL.mut,{b:false});
    ms.slice(0,8).forEach((m,i)=>{const col=i%2,row=Math.floor(i/2),x=60+col*((W-120)/2),yy=y+row*34;
      T(x,yy,m.name,12,PATH_COL.cream,{w:(W-120)/2-110});
      for(let s=0;s<10;s++)G.fillStyle(s<m.stars?PATH_COL.gold:0x2a2030,1).fillRect(x+(W-120)/2-104+s*9,yy+3,7,12);
      T(x,yy+16,Cultivation_RANK(m.stars)+(m.stars>=10?' · perfected':' · next star in '+(Cultivation_USES-m.uses%Cultivation_USES)+' uses'),10,PATH_COL.mut,{b:false,st:0});});
  }
  const close=()=>closePath(ui);
  // actions: meditate and break through, enabled only when the server would allow them (in a town or village)
  if(A){
    const town=game.mode==='TOWN',world=()=>ui.scene.manager.getScenes(true).find(x=>x.sys.settings.key!=='ui'),by=H+DOCK-118;
    const btn=(cx,w,label,on,why,fn)=>{
      G.fillStyle(on?0x2f6f5a:0x2a2030,1).fillRoundedRect(cx-w/2,by,w,40,10).lineStyle(2,on?PATH_COL.gold:0x5a4630,1).strokeRoundedRect(cx-w/2,by,w,40,10);
      const t=T(cx,by+20,label,16,on?'#fff':PATH_COL.mut,{ox:.5,oy:.5});T(cx,by+46,on?'':why,11,'#ff9a7a',{ox:.5,b:false,st:0});
      if(on)t.setInteractive({useHandCursor:true}).on('pointerdown',fn);};
    const run=async(action,msg,reopen)=>{const sc=world();closePath(ui);if(sc)await sact(sc,action,'',msg);else{try{game=await api('/api/command',{version:game.version,action,value:''});flash(typeof msg==='function'?msg():msg);}catch(e){flash(e.message);}}if(reopen)openPath(ui);};
    btn(W/2-130,230,ladderWords().sit+' · +3 '+(A.resource||'Insight'),town&&!A.meditated,A.meditated?'Already meditated this trip':'Go to a town or village',()=>run('meditate',ladderWords().msg+' +3 '+(A.resource||'Insight')+'. Health and resource restored.',true));
    btn(W/2+130,230,'Break Through',town&&A.ready,!A.atWall?'Reach the Peak (Layer 9)':A.insight<A.need?'Need '+A.need+' '+(A.resource||'Insight'):'Go to a town or village',()=>run('breakthrough','Your '+A.trial+' rises to meet you.',false));
  }
  if(!A&&game.ranks&&game.ranks.faith!=null){// rites row: all optional sidegrades; Mending is the plain one
    const R=game.ranks,town=game.mode==='TOWN',by=H+DOCK-118,rites=[];
    rites.push({label:'Rite of Mending · '+R.riteCost,cost:R.riteCost,val:'',msg:'Rite of Mending. You are restored.',col:0x2f5a8a});
    rites.push({label:'Blessing · '+R.blessCost+(R.blessWins?'  ('+R.blessWins+' left)':''),cost:R.blessCost,val:'blessing',msg:'Rite of Blessing.',col:0x5a4a8a});
    if(R.vigil)rites.push({label:'Valour · '+R.valourCost,cost:R.valourCost,val:'valour',msg:'Rite of Valour.',col:0x8a5a2f});
    else if(game.player.level>=40)rites.push({label:'Begin the Vigil',cost:0,vigil:true,col:0x4a3a6a});
    const bw=200,gap=12,tot=rites.length*bw+(rites.length-1)*gap;
    rites.forEach((r,i)=>{const x=W/2-tot/2+i*(bw+gap),on=town&&R.faith>=r.cost,cx=x+bw/2;
      G.fillStyle(on?r.col:0x2a2030,1).fillRoundedRect(x,by,bw,40,10).lineStyle(2,on?PATH_COL.gold:0x5a4630,1).strokeRoundedRect(x,by,bw,40,10);
      const t=T(cx,by+20,r.label,r.vigil?15:14,on?'#fff':PATH_COL.mut,{ox:.5,oy:.5});T(cx,by+46,on?(r.vigil?'No penalty for losing':''):!town?'Go to a town or village':'Need '+r.cost+' Faith',11,'#ff9a7a',{ox:.5,b:false,st:0});
      if(on)t.setInteractive({useHandCursor:true}).on('pointerdown',async()=>{const sc=ui.scene.manager.getScenes(true).find(x=>x.sys.settings.key!=='ui');closePath(ui);if(!sc)return;
        if(r.vigil){await sact(sc,'vigil','','You kneel in the empty chapel.');return;}await sact(sc,'rite',r.val,r.msg);openPath(ui);});});
  }
  if(!A&&game.ranks&&game.ranks.faith!=null&&game.player.level>=10){// order: one oath at Knight rank
    const R=game.ranks,ON={dawn:'Dawn',shield:'Shield',lance:'Lance'},OT={dawn:'+1 Faith per win',shield:'rites cost 6',lance:'heal 2% per win'};
    if(R.order)T(W/2,H+DOCK-(game.heroOrigin||game.mode!=='TOWN'?196:218),'Order of the '+ON[R.order]+' ('+OT[R.order]+')',13,'#bfe6ff',{ox:.5});
    else if(game.mode==='TOWN'){T(W/2,H+DOCK-259,'Swear an oath (once)',13,'#bfe6ff',{ox:.5});
      ['dawn','shield','lance'].forEach((o,i)=>{const cx=W/2+(i-1)*150,t=T(cx,H+DOCK-220,ON[o]+'\n'+OT[o],13,'#fff',{ox:.5,oy:.5});
        G.lineStyle(2,0x7fb8e8,1).strokeRoundedRect(cx-68,H+DOCK-238,136,36,8);
        t.setInteractive({useHandCursor:true}).on('pointerdown',async()=>{const sc=ui.scene.manager.getScenes(true).find(x=>x.sys.settings.key!=='ui');closePath(ui);if(sc)await sact(sc,'order',o,'You swear to the Order of the '+ON[o]);openPath(ui);});});}
  }
  {// origin: one small permanent gift, chosen once
    const peaks=!!A,NAMES=originNames(),TXT={hardy:'+defence',keen:'+attack',swift:'wider dodge'};
    const og=NAMES[game.heroOrigin]?game.heroOrigin:null; // game.origin is the homeland
    if(og){T(W/2,H+DOCK-176,'Origin: '+NAMES[og]+' ('+TXT[og]+')',13,'#e8d6a8',{ox:.5});}
    else if(game.mode==='TOWN'){T(W/2,H+DOCK-199,'Choose your origin (once)',13,'#e8d6a8',{ox:.5});
      ['hardy','keen','swift'].forEach((o,i)=>{const cx=W/2+(i-1)*150,t=T(cx,H+DOCK-160,NAMES[o]+'\n'+TXT[o],13,'#fff',{ox:.5,oy:.5});
        G.lineStyle(2,PATH_COL.gold,1).strokeRoundedRect(cx-68,H+DOCK-178,136,36,8);
        t.setInteractive({useHandCursor:true}).on('pointerdown',async()=>{const sc=ui.scene.manager.getScenes(true).find(x=>x.sys.settings.key!=='ui');closePath(ui);if(sc)await sact(sc,'origin',o,'Origin set: '+NAMES[o]);openPath(ui);});});}
  }
  const bt=T(W/2,H+DOCK-40,'Close  (Esc)',16,'#ffd98a',{ox:.5,oy:.5});bt.setInteractive({useHandCursor:true}).on('pointerdown',close);veil.on('pointerdown',()=>{});
  ui._pathKey=e=>{if(e.key==='Escape'||e.key==='p'||e.key==='P')close();};window.addEventListener('keydown',ui._pathKey);
}
const Cultivation_USES=4;
/** Mastery rank from stars: Novice, Proficient, Expert, Master, Grandmaster, Transcendent. Divine is reserved for later. */
function Cultivation_RANK(st){return ['Novice','Novice','Proficient','Proficient','Expert','Expert','Master','Master','Grandmaster','Grandmaster','Transcendent'][Math.max(0,Math.min(10,st))];}
function closePath(ui){if(!ui.pathLayer)return;ui.pathLayer.destroy(true);ui.pathLayer=null;window.removeEventListener('keydown',ui._pathKey);}
