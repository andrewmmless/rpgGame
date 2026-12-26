// Title and character creation, menu screens (journal, shops, bounties) and co-op presence.
// Part of the 2D client: plain scripts loaded in order by index.html, sharing globals. boot.js starts the game.
class TitleScene extends Phaser.Scene{
  constructor(){super('title');}
  preload(){kload(this,true);/* the title shows no hero: draw it first, fetch the hero strips after */artNeed(this,'bg-two-lands');this.load.svg('cloud','/play/art/cloud.svg',{width:320,height:120});}
  create(){
    FX.enter(this,'map','fireflies');
    if(game.player&&game.player.type)this.time.delayedCall(300,()=>artLoad(this,heroArtAll(game.player.type)));
    worldIcons(this);
    const S=48,tile=(x,y,f,d=1)=>this.add.image(x*S,y*S,'kt',f).setOrigin(0).setScale(3).setDepth(d);
    const key=artCover(this,'bg-two-lands',-OFFX,0,W+OFFX,H);
    if(key){key.setDepth(0);this.add.rectangle(W/2,130,CW,260,0x0a0610,.35).setDepth(0);for(let i=0;i<12;i++)this.add.rectangle(W/2,265+i*10,CW,10,0x0a0610,.35*(1-(i+1)/13)).setDepth(0);}
    else{
    this.add.rectangle(W/2,H/2,CW,H,0x1b2a45);this.add.rectangle(W/2,H*.55,CW,H*.5,0x2a3c5e,.8);
    for(let i=0;i<40;i++)this.add.circle(Phaser.Math.Between(-OFFX,W+OFFX),Phaser.Math.Between(0,300),Phaser.Math.Between(1,2),0xffffff,Phaser.Math.FloatBetween(.3,.9));
    const moon=this.add.circle(740,110,46,0xfff2c0,.95);this.tweens.add({targets:moon,scale:{from:1,to:1.05},yoyo:true,repeat:-1,duration:2500});
    const ex=Math.ceil(OFFX/S);for(let x=-ex;x<19+ex;x++){tile(x,10,0,0);tile(x,11,0,0);tile(x,12,0,0);tile(x,13,0,0);tile(x,14,0,0);}
    [[1,6,'red'],[6,7,'grey'],[11,6,'red'],[15,7,'grey']].forEach(([x,y,c])=>{const roof=c==='red'?[[52,53,54,55],[64,65,66,67]]:[[48,49,50,51],[60,61,62,63]],wall=c==='red'?[[72,73,73,75],[84,85,84,86]]:[[76,77,77,79],[88,89,88,91]];
      [...roof,...wall].forEach((row,ry)=>row.forEach((f,rx)=>tile(x+rx,y+ry,f,2).setTint(0x8f9cc8)));});
    [[0,9],[5,9],[10,9],[14,9],[18,9]].forEach(([x,y],i)=>{tile(x,y,i%2?3:4,3).setTint(0x7a88b4);tile(x,y+1,i%2?15:16,3).setTint(0x7a88b4);});
    this.add.rectangle(W/2,H*.62,W,170,0x0a1020,.0);}
    this.add.text(W/2+3,133,'WAYFARER',{fontFamily:UFONT,fontSize:'84px',fontStyle:'bold',color:'#0c2015'}).setOrigin(.5);
    const ti=this.add.text(W/2,130,'WAYFARER',{fontFamily:UFONT,fontSize:'84px',fontStyle:'bold',color:'#d9e8cf',stroke:'#1f4a32',strokeThickness:8}).setOrigin(.5);
    this.tweens.add({targets:ti,y:136,yoyo:true,repeat:-1,duration:1800,ease:'Sine.easeInOut'});
    this.add.text(W/2,200,'One world. Many kingdoms.',{fontFamily:UFONT,fontSize:'26px',color:'#eef2ea',stroke:'#000',strokeThickness:5}).setOrigin(.5);
    this.add.text(W/2,236,'Choose a homeland. Walk any road. Fight together.',{fontFamily:UFONT,fontSize:'16px',color:'#b4c4b8',stroke:'#000',strokeThickness:4}).setOrigin(.5);
    // The lands you can call home, side by side: no single kingdom owns the title.
    [['Cindergard','The Holy Kingdom','#8fbf9f'],['The Nine Peaks','Martial cultivation','#7fd6c4']].forEach(([n,d,c],i)=>{const x=W/2+(i?150:-150);
      this.add.text(x,282,n,{fontFamily:UFONT,fontSize:'20px',fontStyle:'bold',color:c,stroke:'#000',strokeThickness:5}).setOrigin(.5);
      this.add.text(x,306,d,{fontFamily:UFONT,fontSize:'13px',color:'#e6dccb',stroke:'#000',strokeThickness:4}).setOrigin(.5);});
    this.hero=heroImg(this,W/2,H-170,96,'WARRIOR').setDepth(10).setVisible(!key);this.tweens.add({targets:this.hero,y:this.hero.y-8,yoyo:true,repeat:-1,duration:600});
    this.mode='login';this.panelFor();
  }
  panelFor(err){
    const reg=this.mode==='register';
    $('panel').innerHTML=`<h2>${reg?'Create your account':'Welcome, traveller'}</h2><p>${err?esc(err):reg?'Pick an account name and a password (10+ characters). You will make your hero next.':'Sign in to continue your adventure.'}</p>`+
      `<input id="a-user" data-label="Account name" maxlength="40" value="${esc(this.u||'')}"><input id="a-pass" type="password" data-label="Password" maxlength="100" value="">`+
      `<button id="a-go">${reg?'Create account':'Sign in'}</button><button id="a-rem" data-desc="Keep you signed in on this device for 30 days, even after closing the tab. Do not use on shared computers.">Stay signed in: ${this.remember?'yes':'no'}</button><button id="a-switch">${reg?'I already have an account':'New here? Create an account'}</button>`;
    $('a-user').oninput=e=>this.u=e.target.value;
    if(this.remember===undefined)this.remember=localStorage.getItem('wf-remember')!=='0';
    $('a-rem').textContent='Stay signed in: '+(this.remember?'yes':'no');
    $('a-rem').onclick=()=>{this.remember=!this.remember;try{localStorage.setItem('wf-remember',this.remember?'1':'0');}catch(e){}$('a-rem').textContent='Stay signed in: '+(this.remember?'yes':'no');FX.sfx('click');};
    $('a-switch').onclick=()=>{this.u=$('a-user').value;this.mode=reg?'login':'register';this.panelFor();};
    $('a-go').onclick=async()=>{
      const u=$('a-user').value.trim(),pw=$('a-pass').value;if(!u||!pw){flash('Enter an account name and a password.');FX.sfx('deny');return;}
      $('a-go').disabled=true;
      try{if(reg)await rawPost('/api/register',{username:u,password:pw});await rawPost('/api/login',this.remember?{username:u,password:pw,remember:'on'}:{username:u,password:pw},true);FX.sfx('level');location.reload();}
      catch(e){let m=e.message||'That did not work.';if(reg&&/already taken/i.test(m))m='That account name already has an account. Choose "I already have an account" below and sign in.';else if(!reg&&/incorrect/i.test(m))m='Account name or password is incorrect. Passwords are case-sensitive. No account yet? Choose "New here?" below.';flash(m);FX.sfx('deny');this.u=u;this.panelFor(m);}};
  }
}
// Character creation: pick a name and a class with the four heroes on stage.
const offeredHomes=()=>Object.entries(KINGDOM_UI).filter(([,u])=>!u.hidden||new URLSearchParams(location.search).has('wilds'));
class CreateScene extends Phaser.Scene{
  constructor(){super('create');}
  preload(){kload(this);artNeed(this,['bg-two-lands',...['WARRIOR','MAGE','CLERIC','ROGUE'].flatMap(k=>offeredHomes().map(([h])=>heroArtName(k,false,h)))]);}
  create(){
    FX.enter(this,'town','leaves');
    this.add.rectangle(W/2,H/2,CW,H,0x2a2030);
    if(!artCover(this,'bg-two-lands',-OFFX,0,W+OFFX,H,{depth:0}))for(let x=-Math.ceil(OFFX/48)*48;x<W+OFFX;x+=48)for(let y=0;y<H;y+=48)this.add.image(x,y,'kt',0).setOrigin(0).setScale(3).setTint(0x6a5a7a);
    this.add.rectangle(W/2,H/2,CW,H,0x120a1a,.45);
    this.add.text(W/2,70,'Who will you become?',{fontFamily:UFONT,fontSize:'40px',fontStyle:'bold',color:'#d9e8cf',stroke:'#12301f',strokeThickness:7}).setOrigin(.5);
    this.classes=[['WARRIOR','Warrior','Sturdy armour. Powerful strikes.'],['MAGE','Mage','Fire, frost, and arcane power.'],['CLERIC','Cleric','Healing light. Holy judgement.'],['ROGUE','Rogue','Swift blades. Poison and escape.']];
    this.cls='WARRIOR';this.nameVal='';this.sprites=[];this.plates=[];this.home='cindergard';
    // Homelands: where you start and which power system grows with you.
    this.homes=offeredHomes().map(([id,u])=>[id,u.name,u.card.tag,u.card.desc,u.card.colour]);
    this.paths=Object.fromEntries(Object.entries(KINGDOM_UI).map(([id,u])=>[id,u.classes]));
    this.pathText=Object.fromEntries(Object.entries(KINGDOM_UI).map(([id,u])=>[id,u.pathText]));
    this.homeCards=this.homes.map(([id,name,tag,desc,col],i)=>{const n=this.homes.length,cw=n>2?276:350,x=W/2+(i-(n-1)/2)*(cw+(n>2?14:30)),y=148;
      const card=this.add.rectangle(x,y,cw,74,0x1a1020,.88).setStrokeStyle(3,col).setInteractive({useHandCursor:true});card.on('pointerdown',()=>this.pickHome(id));
      const t=this.add.text(x,y-14,name,{fontFamily:UFONT,fontSize:'22px',fontStyle:'bold',color:'#fff',stroke:'#000',strokeThickness:4}).setOrigin(.5);
      const sub=this.add.text(x,y+14,tag,{fontFamily:UFONT,fontSize:'15px',color:'#'+col.toString(16),stroke:'#000',strokeThickness:3}).setOrigin(.5);
      return {id,card,t,sub,col};});
    this.classes.forEach(([k,n],i)=>{
      const x=150+i*200,y=420;this.add.ellipse(x,y+50,130,34,0x000000,.45);
      const plate=this.add.rectangle(x,y+60,150,16,0x4a6b57).setStrokeStyle(3,0x2a1a10);this.plates.push(plate);
      const s=heroImg(this,x,y,110,k).setDepth(5).setInteractive({useHandCursor:true});s.noWalk=true;/* the bob is not walking: keep the chosen homeland picture */s.on('pointerdown',()=>{this.pick(k);});this.sprites.push(s);
      this.classNames=this.classNames||[];this.classNames[i]=this.add.text(x,y+86,n,{fontFamily:UFONT,fontSize:'20px',fontStyle:'bold',color:'#fff',stroke:'#000',strokeThickness:5}).setOrigin(.5);
    });
    this.glow=this.add.text(W/2,250,'',{fontFamily:UFONT,fontSize:'20px',color:'#eef2ea',stroke:'#000',strokeThickness:5,align:'center'}).setOrigin(.5);
    this.pick('WARRIOR');this.pickHome('cindergard');
  }
  pick(k){
    const ne=$('c-name');if(ne)this.nameVal=ne.value;
    this.cls=k;this.sprites.forEach((s,i)=>{const on=this.classes[i][0]===k;this.tweens.killTweensOf(s);s.y=420;if(s.artIdle&&ART_FILES[s.artIdle])artFit(s,s.artIdle,s.artH*(on?1.2:1));else s.setScale(on?(110/16)*1.2:110/16);s.setAlpha(on?1:.55);
      this.plates[i].setFillStyle(on?0x8fbf9f:0x4a6b57);if(on)this.tweens.add({targets:s,y:410,yoyo:true,repeat:-1,duration:500});});
    this.describe();this.panelFor();FX.sfx('click');
  }
  pickHome(h){const ne=$('c-name');if(ne)this.nameVal=ne.value;this.home=h;
    this.sprites.forEach((s,i)=>{const n=heroArtName(this.classes[i][0],false,h);if(s.artIdle&&artReady(this,n)){s.artIdle=n;s.setTexture(artKey(n));artFit(s,n,s.artH);}});
    this.classNames.forEach((t,i)=>t.setText(this.paths[h][this.classes[i][0]]));
    this.homeCards.forEach(c=>{const on=c.id===h;c.card.setFillStyle(on?0x3a2440:0x1a1020,.9).setStrokeStyle(on?4:2,c.col,on?1:.45);c.t.setAlpha(on?1:.6);c.sub.setAlpha(on?1:.6);});
    this.describe();this.panelFor();FX.sfx('click');}
  describe(){const h=this.homes.find(x=>x[0]===this.home)||this.homes[0],c=this.classes.find(x=>x[0]===this.cls);
    this.glow.setText(this.paths[this.home][this.cls]+' · '+((this.pathText[this.home]||{})[this.cls]||c[2])+'\n'+h[3]);}
  panelFor(){
    const home=this.home||'cindergard',st=this.step||1,hn=(this.homes.find(x=>x[0]===home)||[])[1],cn=this.paths[home][this.cls];
    const nav=(back,next,nl)=>`<div class="row">${back?`<button id="c-back">← Back</button>`:''}<button id="c-next">${nl}</button></div>`;
    let h;
    if(st===1)h=`<h2>1 of 3 · Choose a homeland</h2><p>Where you start, and how you grow strong.</p>`+this.homes.map(([id,n])=>`<button id="h-${id}">${id===home?'● ':'○ '}${n}</button>`).join('')+nav(false,true,'Next: class →');
    else if(st===2)h=`<h2>2 of 3 · Choose a class</h2><p>How you fight.</p>`+this.classes.map(([k])=>`<button id="c-${k}">${k===this.cls?'● ':'○ '}${this.paths[home][k]}</button>`).join('')+nav(true,true,'Next: name →');
    else h=`<h2>3 of 3 · Name your hero</h2><p>${esc(hn||'')} · ${esc(cn||'')}</p><input id="c-name" data-label="Hero name" maxlength="40" value="${esc(this.nameVal)}">`+`<div class="row"><button id="c-back">← Back</button><button id="c-go">${kd(home).enter}</button></div>`;
    $('panel').innerHTML=h;
    if(st===1)this.homes.forEach(([id])=>$('h-'+id).onclick=()=>this.pickHome(id));
    if(st===2)this.classes.forEach(([k])=>$('c-'+k).onclick=()=>this.pick(k));
    const bk=$('c-back'),nx=$('c-next');
    if(bk)bk.onclick=()=>{this.step=st-1;this.panelFor();FX.sfx('click');};
    if(nx)nx.onclick=()=>{this.step=st+1;this.panelFor();FX.sfx('click');};
    if(st===3){const ne=$('c-name');ne.oninput=e=>this.nameVal=e.target.value;ne.focus();
      $('c-go').onclick=async()=>{
        const name=ne.value.trim();if(!name){flash('Give your hero a name.');FX.sfx('deny');return;}
        $('c-go').disabled=true;
        try{await rawPost('/api/character',{name,playerClass:this.cls,homeland:this.home||'cindergard',generation:game.generation});FX.sfx('level');location.reload();}
        catch(e){flash(e.message);FX.sfx('deny');this.panelFor();}};}
  }
}


// ---------- Menu hub and extra screens (journal, build, forge, gathering, rivals, adventurers) ----------
/** Watchfires, the town's board game. It sits over the game in its own layer so the board keeps its shape on a phone. */
function openWatchfires(){
  let box=document.getElementById('watchfires');
  if(!box){box=document.createElement('div');box.id='watchfires';box.setAttribute('role','dialog');box.setAttribute('aria-label','Watchfires');document.body.appendChild(box);}
  let busy=false,said='',wrong='';
  const send=async value=>{if(busy)return;busy=true;
    try{game=await api('/api/command',{version:game.version,action:'watchfire',value});said=(game.log||[]).slice(-1)[0]||'';wrong='';FX.sfx('step');draw();}catch(e){wrong=e.message;draw();}busy=false;};
  const draw=()=>{const w=game.watchfires||{},b=w.board;
    let h='<div class="card"><h2>Watchfires</h2>'+(wrong?'<p class="err" role="alert">'+esc(wrong)+'</p>':'');
    if(!b||w.over){h+=(b?'<p><strong>'+esc(said||('Fires: you '+w.mine+', them '+w.theirs+'.'))+'</strong></p>':'')+'<p>Light fires in turn. A new fire takes a rival one beside it that now has two or more of yours next to it, and more than of its own. Most fires wins.</p>'+
      (w.opponents||[]).map((o,i)=>'<button data-start="'+i+'">'+(o.beaten?'✓ ':'')+esc(o.name)+(o.beaten?'':' · '+o.prize+' coins')+'</button>').join('');}
    else h+='<p>'+esc(w.foe)+' · you <b class="mine">'+w.mine+'</b> · them <b class="theirs">'+w.theirs+'</b></p>';
    if(b)h+='<div class="grid">'+[...b].map((c,i)=>'<button class="'+(c==='m'?'mine':c==='t'?'theirs':c==='#'?'well':'')+'" data-at="'+i+'"'+(c!=='.'||w.over?' disabled':'')+' aria-label="square '+(i+1)+(c==='m'?', yours':c==='t'?', theirs':c==='#'?', the well':', free')+'"></button>').join('')+'</div>';
    box.innerHTML=h+'<button data-close>Close</button></div>';
    box.querySelectorAll('[data-start]').forEach(e=>e.onclick=()=>send('start:'+e.dataset.start));
    box.querySelectorAll('[data-at]').forEach(e=>e.onclick=()=>send('place:'+e.dataset.at));
    box.querySelector('[data-close]').onclick=()=>box.remove();
  };
  draw();
}
/** Where each hidden place lies: a column of the hint list and a spot on the map (world.js snaps it to open ground). */
const HIDDEN_SPOTS={chapel:[3300,4300,'east of the Whispering Woods'],watchtower:[12200,2400,'north-east of Stonefang village'],ford:[7200,8900,'east of Saltreach'],
  shrine:[24400,5800,'east of Cloud Gate'],lanterns:[29600,4700,'east of Reedwater'],lotus:[30600,9800,'south-west of Bellrest']};
/** A hidden place's puzzle, in the same layer as the board game. The moves are made here; the server checks them. */
function openPlace(id){
  let box=document.getElementById('hidden');
  if(!box){box=document.createElement('div');box.id='hidden';box.setAttribute('role','dialog');document.body.appendChild(box);}
  let moves=[],said='',wrong='',busy=false;
  const find=()=>(game.places||[]).find(x=>x.id===id);
  const send=async()=>{if(busy)return;busy=true;
    try{game=await api('/api/command',{version:game.version,action:'place',value:id+':'+moves.join(',')});said=(game.log||[]).slice(-1)[0]||'';wrong='';FX.sfx('level');}
    catch(e){wrong=e.message;moves=[];FX.sfx('deny');if(e.status===409)game=await api('/api/game');}busy=false;draw();};
  const draw=()=>{const p=find();if(!p){box.remove();return;}
    box.setAttribute('aria-label',p.name);
    let h='<div class="card"><h2>'+esc(p.name)+'</h2>'+(wrong?'<p class="err" role="alert">'+esc(wrong)+'</p>':'');
    if(p.solved)h+='<p>'+esc(said||'It is quiet now. You have had what it kept.')+'</p>';
    else{h+='<p>'+esc(p.intro)+'</p>';
      if(p.kind==='bells')h+='<p>'+p.clues.map(esc).join('<br>')+'</p><p><small>Ring all five in order.</small></p><div class="grid bells">'+p.bells.map((n,i)=>'<button data-bell="'+i+'"'+(moves.includes(i)?' disabled':'')+'>'+(moves.includes(i)?(moves.indexOf(i)+1)+'. ':'')+esc(n)+'</button>').join('')+'</div>';
      else if(p.kind==='lamps'){const lit=[...p.board].map(c=>c==='x');
        for(const t of moves)for(const [dr,dc] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const r=Math.floor(t/3)+dr,c=t%3+dc;if(r>=0&&r<3&&c>=0&&c<3)lit[r*3+c]=!lit[r*3+c];}
        h+='<p><small>Light all nine.</small></p><div class="grid three">'+lit.map((on,i)=>'<button data-lamp="'+i+'" class="'+(on?'mine':'')+'" aria-label="lamp '+(i+1)+(on?', lit':', dark')+'"></button>').join('')+'</div>';}
      else{const rows=p.board.split('|'),w=rows[0].length,flat=rows.join(''),at=moves[moves.length-1];
        const next=i=>Math.abs(Math.floor(i/w)-Math.floor(at/w))+Math.abs(i%w-at%w)===1&&!moves.includes(i)&&flat[i]!=='#';
        h+='<p><small>Start on the marked stone. Step on every stone once.</small></p><div class="grid">'+[...flat].map((c,i)=>c==='#'?'<span></span>':
          '<button data-stone="'+i+'" class="'+(i===at?'mine':moves.includes(i)?'well':'theirs')+'"'+(next(i)?'':' disabled')+' aria-label="stone '+(i+1)+(i===at?', you are here':'')+'">'+(c==='S'&&!moves.length?'★':'')+'</button>').join('')+'</div>';}
      h+='<button data-reset>Start again</button>';}
    box.innerHTML=h+'<button data-close>Close</button></div>';
    box.querySelectorAll('[data-bell]').forEach(e=>e.onclick=()=>{moves.push(+e.dataset.bell);FX.sfx('coin');wrong='';draw();if(moves.length===p.bells.length)send();});
    box.querySelectorAll('[data-lamp]').forEach(e=>e.onclick=()=>{moves.push(+e.dataset.lamp);if(moves.length>40)moves=[];FX.sfx('step');wrong='';draw();
      if(box.querySelectorAll('[data-lamp].mine').length===9)send();});
    box.querySelectorAll('[data-stone]').forEach(e=>e.onclick=()=>{moves.push(+e.dataset.stone);FX.sfx('step');wrong='';draw();
      if(moves.length===p.board.replace(/[|#]/g,'').length)send();});
    const r=box.querySelector('[data-reset]');if(r)r.onclick=()=>{moves=[];wrong='';start();draw();};
    box.querySelector('[data-close]').onclick=()=>box.remove();
  };
  const start=()=>{const p=find();if(p&&p.kind==='stones')moves=[p.board.replace(/\|/g,'').indexOf('S')];};
  start();draw();
}
const BTN=(id,label,o={})=>`<button id="${id}" ${o.dis?'disabled':''} data-desc="${esc(o.desc||'')}">${esc(label)}</button>`;
/** Hands-on gathering: cast (or wind up), wait for the cue, then press (Space, Enter, click or tap). The server times it:
    acting on the cue earns one extra material; a miss, or no press at all, still gathers normally. */
function gatherPlay(scene,id,tier){
  const fish=id==='FISHING',mine=id==='MINING';
  return workPlay(scene,{start:'cast',done:'reel',value:id+':'+tier,say:'You gather materials.',
    cue:fish?'A bite! Reel in!':mine?'The seam glints. Strike!':'The grain splits. Cut!',
    wait:fish?'The line drifts…':mine?'You study the rock…':'You line up the swing…'});
}
/** At the anvil: the same timing as gathering. A strike on the cue makes a finer piece; a miss still makes the piece. */
function temperPlay(scene,id){return workPlay(scene,{start:'temper',done:'craft',value:id,say:'The piece is finished.',cue:'The metal glows. Strike!',wait:'You work the heat…'});}
/** Resolves true once the work is done, false when it could not start. */
async function workPlay(scene,{start,done:finishAction,value,say,cue,wait}){
  if(scene._gp)return false;
  try{game=await api('/api/command',{version:game.version,action:start,value});}catch(e){flash(e.message);FX.sfx('deny');if(e.status===409)game=await api('/api/game');return false;}
  let ended;const over=new Promise(f=>{ended=f;});
  const bite=game.castBite||1200,cam=scene.cameras.main,cx=cam.width/2,cy=cam.height*.42,D=900;
  const box=scene.add.rectangle(cx,cy,340,118,0x1a1410,.86).setStrokeStyle(2,0xd9b46a,.9).setScrollFactor(0).setDepth(D);
  const t=scene.add.text(cx,cy-30,wait,{fontFamily:'Georgia,serif',fontSize:'20px',color:'#f3e6c8'}).setOrigin(.5).setScrollFactor(0).setDepth(D+1);
  const hint=scene.add.text(cx,cy+34,TouchPad.supported()?'Tap when the cue shows':'Space · Enter · click when the cue shows',{fontFamily:'Georgia,serif',fontSize:'13px',color:'#bda77e'}).setOrigin(.5).setScrollFactor(0).setDepth(D+1);
  const bob=scene.add.circle(cx,cy+6,9,0xe8d7a8).setStrokeStyle(2,0x7a5a30).setScrollFactor(0).setDepth(D+1);
  const sway=scene.tweens.add({targets:bob,y:cy+11,duration:520,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});
  FX.sfx('step');const t0=performance.now();let done=false,cued=false;
  const cueT=setTimeout(()=>{if(done||!t.active)return;cued=true;t.setText(cue).setColor('#ffd24a');bob.setFillStyle(0xffd24a);sway.stop();
    scene.tweens.add({targets:bob,scale:1.5,duration:90,yoyo:true,repeat:2});cam.shake(90,.003);FX.sfx('hit');},bite); // wall clock, like the server: Phaser timers stretch when frames drop
  const finish=async()=>{if(done)return;done=true;
    if(!t.active){cleanup();try{game=await api('/api/command',{version:game.version,action:finishAction,value});flash((game.log||[]).slice(-1)[0]||say);}catch(e){}ended(true);return;} // left the place meanwhile: the work still counts
    cleanup();if(!cued){t.setText('');}
    await sact(scene,finishAction,value,()=>(game.log||[]).slice(-1)[0]||say);ended(true);};
  const late=setTimeout(finish,bite+1400);
  const key=e=>{if(e.code==='Space'||e.code==='Enter'){e.preventDefault();e.stopImmediatePropagation();finish();}};
  const tap=()=>{if(performance.now()-t0>150)finish();};
  window.addEventListener('keydown',key,true);scene.input.on('pointerdown',tap);
  function cleanup(){window.removeEventListener('keydown',key,true);scene.input.off('pointerdown',tap);clearTimeout(cueT);clearTimeout(late);scene._gp=null;if(!t.active)return;sway.stop();scene.time.delayedCall(250,()=>[box,t,hint,bob].forEach(o=>o.destroy()));}
  scene._gp=true;return over;
}
async function sact(scene,action,value,msg){
  try{game=await api('/api/command',{version:game.version,action,value:value??''});if(msg)flash(typeof msg==='function'?msg():msg);FX.sfx(/craft|upgrade|claim|gather|survey/.test(action)?'level':'coin');}
  catch(e){flash(e.message);FX.sfx('deny');if(e.status===409)game=await api('/api/game');}
  if(game.mode!=='TOWN'){scene.open=false;go(scene);return;}
  if(scene.refreshHud)scene.refreshHud();
  scene.screenRefresh&&scene.screenRefresh();
}
function showScreen(scene,name,arg){
  scene.screenRefresh=()=>showScreen(scene,name,arg);
  if(!$('panel').innerHTML)scene.hubSection='main'; // opened from the world, not from a menu list
  const R=SCREENS[name](scene,arg);$('panel').innerHTML=R.html;
  (R.binds||[]).forEach(([id,fn])=>{const el=$(id);if(el)el.onclick=fn;});
  const back=$('s-back');if(back&&!back.onclick)back.onclick=()=>{scene.screenRefresh=null;hub(scene,scene.hubSection||'main');};
}
function openCoopMenu(scene,joinOnly=false){
  scene.openNow();
  const panel=$('panel'),contracts=game.dungeonContracts||[];
  if(game.coopActive){
    panel.innerHTML='<h2>Play together</h2>'+BTN('co-resume','Resume your party')+BTN('co-back','Back');
  }else{
    panel.innerHTML=(joinOnly
      ?'<h2>Join your partner</h2><p>Ask them for the six-character party code shown in their dungeon lobby.</p>'
      :'<h2>Play together</h2><p>Start with The Rootbound Gate. Share the party code with your partner, then start once both heroes are in the lobby.</p>'+
        contracts.map((c,i)=>BTN('co-host-'+i,c.name+' (Lv '+c.minLevel+'–'+c.maxLevel+')',{dis:!c.unlocked,desc:c.unlocked?c.description:c.requirement})).join(''))+
      '<input id="t-code" maxlength="16" data-label="Party code" placeholder="Party code">'+BTN('co-join','Join party')+BTN('co-back','Back');
  }
  const enter=async (path,body)=>{
    panel.querySelectorAll('button').forEach(button=>button.disabled=true);
    try{
      if(body)party=await api(path,body);
      else await loadParty();
      if(!party.joined)throw new Error('No active party.');
      game=await api('/api/game');
      scene.scene.start('dungeon');
    }catch(e){
      flash(e.message);
      try{game=await api('/api/game');}catch{}
      if(scene.scene.isActive()&&scene.open)openCoopMenu(scene,joinOnly);
    }
  };
  $('co-back').onclick=()=>hub(scene);
  if(game.coopActive)$('co-resume').onclick=()=>enter();
  else{
    $('co-join').onclick=()=>{
      const code=$('t-code').value.trim();
      if(!code){flash('Enter your partner’s party code.');return;}
      enter('/api/coop/join',{code});
    };
    if(!joinOnly)contracts.forEach((c,i)=>{$('co-host-'+i).onclick=()=>enter('/api/coop/create',{dungeon:c.id});});
  }
}

/** Wilds heroes choose which beast walks with them. */
const BEAST_TEXT={wolf:'Bites hardest.',hawk:'Builds Flow.',bear:'Heals you a little.'};
const BEAST_ORDER={attack:['Attack','It strikes as hard as it can.'],guard:['Guard me','It takes one blow for you, then rests for eight. Its own strikes are half as strong.'],fetch:['Fetch','It finds coins after each win. Its own strikes are half as strong.']};
function companionMenu(scene){
  const c=game.companion;
  $('panel').innerHTML='<h2>Your companion</h2><p>A '+c.age+' '+c.beast+'. It joins every third strike that lands, and grows with your Season.</p>'+
    Object.keys(BEAST_ORDER).map(o=>BTN('co-'+o,(o===c.order?'● ':'○ ')+BEAST_ORDER[o][0],{dis:game.mode==='COMBAT',desc:BEAST_ORDER[o][1]})).join('')+
    c.all.map(b=>BTN('cb-'+b,b[0].toUpperCase()+b.slice(1)+(b===c.beast?' · with you':''),{dis:b===c.beast||game.mode!=='TOWN',desc:BEAST_TEXT[b]})).join('')+BTN('cb-back','‹ Back');
  c.all.forEach(b=>{const el=$('cb-'+b);if(el)el.onclick=async()=>{
    try{game=await api('/api/command',{version:game.version,action:'beast',value:b});FX.sfx('coin');}catch(e){flash(e.message);if(e.status===409)game=await api('/api/game');}
    companionMenu(scene);};});
  Object.keys(BEAST_ORDER).forEach(o=>{$('co-'+o).onclick=async()=>{
    try{game=await api('/api/command',{version:game.version,action:'beast_order',value:o});FX.sfx('click');}catch(e){flash(e.message);if(e.status===409)game=await api('/api/game');}
    companionMenu(scene);};});
  $('cb-back').onclick=()=>hub(scene,'pastimes');
}

function hub(scene,section='main'){
  scene.openNow&&scene.openNow();scene.screenRefresh=null;scene.hubSection=section;
  const pl=game.player,town=game.mode==='TOWN';
  const heading={main:'Menu',adventure:'Adventure tools',pastimes:'Pastimes'}[section]||'Hero & settings';
  const options={
    main:()=> (town?BTN('h-coop','Play together'):'')+
      BTN('h-journal','Quests')+BTN('h-path',game.ascension?ladderWords().title:'Your path')+BTN('h-pack','Equipment')+BTN('h-guild','Guild')+BTN('h-stats','Stats')+
      (scene.sys.settings.key==='route'?BTN('h-town','Return to town'):'')+
      BTN('h-adventure','Adventure tools')+BTN('h-settings','Hero & settings'),
    adventure:()=> (scene.openWorldMap?BTN('h-map','Area map'):'')+BTN('h-wmap','World map')+
      (scene.city?BTN('h-directions','Town directions'):'')+
      (game.tracking?BTN('h-track','Tracking',{dis:!town}):'')+BTN('h-beast','Creature journal')+BTN('h-deeds','Deeds book')+BTN('h-works','Village works')+BTN('h-circuit','Second Circuit')+((game.tower||{}).open?BTN('h-tower','Endless Tower'):'')+BTN('h-relics','Named treasures')+BTN('h-forge','Crafting',{dis:!town})+
      BTN('h-rival','Training yard',{dis:!town})+
      BTN('h-pastimes','Pastimes')+BTN('h-board','Adventurers')+BTN('h-back','‹ Main menu'),
    pastimes:()=> BTN('h-fest',(game.festival?.on?'':'Next: ')+(game.festival?.name||'Festivals'),{desc:festivalLine()})+BTN('h-home',homeOwned()?'Go home · '+game.home.town:'A home of your own',{dis:!town,desc:homeOwned()?'':'Any empty house in a town is for sale. Walk in and have a look.'})+BTN('h-wf','Watchfires (board game)',{dis:!town})+(game.companion?BTN('h-companion','Companion · '+game.companion.beast,{dis:!town}):BTN('h-pet','Dog or cat',{dis:!town}))+BTN('h-places','Hidden places')+BTN('h-academy','The Academy')+BTN('h-crew','Your '+((game.crew||{}).word||'squire')+'s',{dis:!town})+BTN('h-adventure','‹ Back'),
    settings:()=> BTN('h-chars','Switch hero',{dis:!town})+
      BTN('h-build','Build & skills')+
      BTN('h-diff','Difficulty · '+({story:'Story',standard:'Standard',heroic:'Heroic'}[game.difficulty||'standard']),{dis:!town})+
      (game.player.type==='WARRIOR'&&(game.kingdom||'cindergard')==='cindergard'?BTN('h-oath','Oath · '+OATHS[oathNow()][0],{dis:!town,desc:OATHS[oathNow()][1]}):'')+
      BTN('h-fit','Weapon fit · '+(FITS[game.fit]||FITS.keen)[0],{dis:!town,desc:(FITS[game.fit]||FITS.keen)[1]})+
      BTN('h-fights','Fights · '+((game.claimed||[]).includes('fight:plain')?'plain':'parry & break'),{dis:!town})+
      BTN('h-snd',FX.muted?'Sound: off':'Sound: on')+BTN('h-back','‹ Main menu')
  };
  $('panel').innerHTML='<h2>'+heading+'</h2><p>'+esc(pl.name)+' · Lv '+pl.level+
    (section==='main'?'\nPlay together, follow a quest, or visit your guild.':'')+'</p>'+options[section]();
  const on=(id,fn)=>{const e=$(id);if(e)e.onclick=fn;};
  on('h-coop',()=>openCoopMenu(scene));
  on('h-works',()=>showScreen(scene,'works'));
  on('h-circuit',()=>showScreen(scene,'circuit'));
  on('h-wf',()=>openWatchfires());
  on('h-companion',()=>companionMenu(scene));on('h-track',()=>showScreen(scene,'tracking'));
  on('h-pet',()=>showScreen(scene,'pet'));on('h-academy',()=>enterAcademy(scene));
  on('h-places',()=>showScreen(scene,'places'));
  on('h-crew',()=>showScreen(scene,'crew'));on('h-home',()=>goHome(scene));on('h-fest',()=>showScreen(scene,'festival'));
  on('h-tower',()=>showScreen(scene,'tower'));
  on('h-relics',()=>showScreen(scene,'relics'));
  on('h-deeds',()=>showScreen(scene,'deeds'));
  on('h-stats',async()=>{await beat();showScreen(scene,'stats');});
  on('h-path',()=>{if(onPhone()){showScreen(scene,'path');return;}const ui=scene.scene.get('ui');scene.game.events.emit('uiClose');ui&&openPath(ui);});
  on('h-wmap',()=>{const ui=scene.scene.get('ui');scene.game.events.emit('uiClose');ui&&openAtlas(ui);});
  on('h-adventure',()=>hub(scene,'adventure'));
  on('h-pastimes',()=>hub(scene,'pastimes'));
  on('h-settings',()=>hub(scene,'settings'));
  on('h-directions',()=>scene.directory());
  on('h-back',()=>hub(scene));
  on('h-chars',async()=>{
    try{const v=await api('/api/characters');const p=$('panel');
      p.innerHTML='<h2>Your heroes</h2><p>Four slots, each with its own story. Pick one to play, or an empty slot to start a new hero.</p>'+v.slots.map(s=>`<button id="ch${s.slot}" ${s.active?'disabled':''}>${s.empty?'New hero · slot '+(s.slot+1):esc(s.name)+' · '+esc(String(s.type).toLowerCase())+' Lv '+s.level+(s.active?' (playing)':'')}</button> `).join('')+(v.slots.some(s=>!s.empty)?'<button id="ch-del" style="background:#6a2a22">Delete a hero…</button> ':'')+'<button id="ch-x" style="background:#2c3d31">Back</button>';
      if($('ch-del'))$('ch-del').onclick=()=>deleteHeroes(scene,v);
      v.slots.forEach(s=>{const el=$('ch'+s.slot);if(el&&!s.active)el.onclick=async()=>{p.querySelectorAll('button').forEach(b=>b.disabled=true);try{await rawPost('/api/characters/select',{slot:s.slot,generation:v.generation});location.reload();}catch(e){flash(e.message);hub(scene);}};});
      $('ch-x').onclick=()=>hub(scene,'settings');
    }catch(e){flash(e.message);}
  });
  on('h-diff',async()=>{const o=['story','standard','heroic'],cur=game.difficulty||'standard',n=o[(o.indexOf(cur)+1)%3];try{game=await api('/api/command',{version:game.version,action:'difficulty',value:n});flash('Difficulty: '+n);}catch(e){flash(e.message);}hub(scene,'settings');});on('h-beast',()=>showScreen(scene,'bestiary'));on('h-town',()=>{scene.open=false;run(scene,'town');});on('h-map',()=>{$('panel').innerHTML='';scene.openWorldMap();});on('h-pack',()=>{scene.open=false;if(scene.city)scene.openPack();else{scene.registry.set('packFrom',scene.sys.settings.key);scene.scene.start('pack');}});on('h-journal',()=>showScreen(scene,'journal'));on('h-build',()=>showScreen(scene,'build'));
  on('h-forge',()=>showScreen(scene,'forge'));on('h-rival',()=>showScreen(scene,'rival'));on('h-board',()=>showScreen(scene,'board'));
  on('h-oath',async()=>{const k=Object.keys(OATHS),n=k[(k.indexOf(oathNow())+1)%k.length];try{game=await api('/api/command',{version:game.version,action:'oath',value:n});flash(OATHS[n][1]);}catch(e){flash(e.message);}hub(scene,'settings');});
  on('h-fit',async()=>{const k=Object.keys(FITS),n=k[(k.indexOf(game.fit)+1)%k.length];try{game=await api('/api/command',{version:game.version,action:'fit',value:n});flash(FITS[n][1]);}catch(e){flash(e.message);}hub(scene,'settings');});
  on('h-fights',async()=>{const n=(game.claimed||[]).includes('fight:plain')?'full':'plain';try{game=await api('/api/command',{version:game.version,action:'fight_style',value:n});flash(n==='plain'?'Plain fights: just strike and dodge.':'Parry, break and finish.');}catch(e){flash(e.message);}hub(scene,'settings');});
  on('h-guild',()=>{scene._social=null;scene.guildTab='main';showScreen(scene,'guild');});on('h-snd',()=>{FX.toggleMute&&FX.toggleMute();hub(scene,'settings');});
}
/** Delete a hero: pick one, then confirm. The server also requires confirmed:true and no co-op party. */
function deleteHeroes(scene,v){
  const p=$('panel'),names=v.slots.filter(s=>!s.empty);
  p.innerHTML='<h2>Delete a hero</h2><p>Pick the hero to delete. You will be asked to confirm. Deleted heroes cannot be brought back.</p>'+
    names.map(s=>`<button id="dl${s.slot}">${esc(s.name)} · ${esc(String(s.type).toLowerCase())} Lv ${s.level}${s.active?' (playing)':''}</button> `).join('')+'<button id="dl-x" style="background:#2c3d31">Back</button>';
  $('dl-x').onclick=()=>hub(scene,'settings');
  names.forEach(s=>{$('dl'+s.slot).onclick=()=>{
    p.innerHTML='<h2>Delete '+esc(s.name)+'?</h2><p>'+esc(s.name)+' (level '+s.level+') and everything they carry will be gone for good. This cannot be undone.</p>'+
      '<button id="dl-yes" style="background:#6a2a22">Yes, delete '+esc(s.name)+' forever</button> <button id="dl-no" style="background:#2c3d31">Keep them</button>';
    $('dl-no').onclick=()=>deleteHeroes(scene,v);
    $('dl-yes').onclick=async()=>{p.querySelectorAll('button').forEach(b=>b.disabled=true);
      try{await rawPost('/api/characters/delete',{slot:s.slot,generation:v.generation,confirmed:true});flash(s.name+' was deleted.');
        if(s.active){location.reload();return;}
        const nv=await api('/api/characters');deleteHeroes(scene,nv);}catch(e){flash(e.message);hub(scene,'settings');}};};});
}
function journalQuests(){
  return [{id:'first_steps',name:'Your first steps',desc:'Defeat three enemies.',complete:game.kills>=3,progress:Math.min(3,game.kills)+' / 3',reward:'20 XP + 20 coins'},
    ...game.regions.filter(r=>r.unlocked).map((r,i)=>({id:r.id,name:r.quest,desc:'Defeat '+r.boss+' in '+r.name+'.',complete:game.cleared.includes(r.id),progress:game.cleared.includes(r.id)?'Complete':'In progress',reward:(50+20*(r.minLevel-1)+Math.floor((r.minLevel-1)**2/2))+' XP + '+(40+i*40)+' coins'}))];
}
const FITS={keen:['Keen','Bites swift foes harder. Others as usual.'],heavy:['Heavy','Bites armoured foes harder. Others as usual.'],needle:['Needle','Bites casters harder. Others as usual.']};
// A Holy Knight's oaths: name, and what keeps it.
const OATHS={first:['First Blow','Strike before you are struck. Your opening strike hits harder.'],stand:['Stand','Never fall below half health.'],sober:['Plain Road','Win without drinking a potion.']};
const oathNow=()=>((game.claimed||[]).find(f=>f.startsWith('oath:'))||'oath:first').slice(5);
/** Walk the hero toward a quest or horizon, in a town or on the world map. */
function guideTo(scene,quest){
  if(scene.city){scene.guideQuest(quest);return;}
  const node=scene.wn.concat(scene.camps||[]).find(n=>n.id===quest.node);if(!node)return;
  scene.waypoint={x:node.x,y:node.y+45,label:node.label};
  const door=(scene.doors||[]).find(d=>quest.place==='vgate'?d.id==='road:'+node.vid:d.kind==='door'&&d.town===node.label&&d.svc===quest.place); // go right to the person's door when the town has one
  scene.target=door?{x:door.x,y:door.y+30}:{x:node.x,y:node.y+45};if(door)scene.waypoint={x:door.x,y:door.y+30,label:node.label};
}
/** On a phone the drawn path and help screens shrink to a few pixels, so these plain versions are shown instead. */
function onPhone(){return typeof Handheld!=='undefined'&&(Handheld.portrait()||Handheld.sideways());}
/** "ends in 2 days" and the like, for the festival button. */
function festivalLine(){
  const f=game.festival;if(!f)return '';const n=f.hours>36?Math.round(f.hours/24)+' days':f.hours>1?f.hours+' hours':'an hour';
  return f.on?f.done?'You have done your part. Ends in '+n+'.':'On now, for '+n+' more.':'Begins in '+n+'.';
}
const SCREENS={
  festival(scene){
    const f=game.festival,town=game.mode==='TOWN',binds=[];let h='<h2>'+esc(f.name)+'</h2><p>'+esc(f.text)+'\n'+festivalLine()+'</p>';
    if(f.on&&!f.done){
      h+='<p>'+f.tasks.map(t=>(t.have>=t.need?'✓ ':'· ')+esc(t.text)+(f.joined?' ('+t.have+'/'+t.need+')':'')).join('\n')+'</p>';
      if(!f.joined){h+=BTN('fe-join','Join in',{desc:'Three small things, no hurry. A keepsake for your home at the end.'});binds.push(['fe-join',()=>sact(scene,'festival_join','',()=>(game.log||[]).slice(-1)[0])]);}
      else{h+=BTN('fe-claim','Hand in your list',{dis:!town||f.tasks.some(t=>t.have<t.need)});binds.push(['fe-claim',()=>sact(scene,'festival_claim','',()=>(game.log||[]).slice(-1)[0])]);}
    }
    return {html:h+BTN('s-back','‹ Back'),binds};
  },
  /** The Wilds: read three signs, find a rare beast. Once per trip. */
  tracking(scene){
    const t=game.tracking||{},town=game.mode==='TOWN',binds=[];let h='<h2>Tracking</h2>';
    if(t.clue){
      h+='<p>'+esc(t.at)+' · sign '+(t.read+1)+' of '+t.of+'\n'+esc(t.clue)+'</p>';
      t.choices.forEach((c,i)=>{h+=BTN('tk'+i,c,{dis:!town});binds.push(['tk'+i,()=>sact(scene,'sign',String(i),()=>(game.log||[]).slice(-1)[0]||'')]);});
    }else{
      h+='<p>'+(t.spent?'The tracks are cold. Walk a road, then look again.':'Read the signs and find a rare beast. Good reading finds it tired.')+'</p>';
      (t.regions||[]).filter(r=>r.open).forEach(r=>{h+=BTN('tr-'+r.id,r.name+(r.beast?' · ✓ '+r.beast:''),{dis:!town||t.spent});binds.push(['tr-'+r.id,()=>sact(scene,'track',r.id,'')]);});
    }
    return {html:h+BTN('s-back','‹ Back'),binds};
  },
  /** Named treasures: how far off each one is, and which you carry. */
  relics(scene){
    const binds=[],lines=[];let h='';
    (game.relics||[]).forEach(r=>{lines.push((r.worn?'★ ':'')+r.name+(r.owned?'':' '+r.have+'/'+r.need)+': '+r.short);
      if(r.owned){const id='rel-'+r.id;h+=BTN(id,(r.worn?'★ Carrying: ':'Carry: ')+r.name,{dis:r.worn,desc:r.effect});binds.push([id,()=>sact(scene,'wear',r.id,'You carry the '+r.name+'.')]);}});
    return {html:'<h2>Named treasures</h2><p>One at a time.\n'+esc(lines.join('\n'))+'</p>'+h+BTN('s-back','‹ Back'),binds};
  },
  /** Cleared roads again, each with its one twist. */
  circuit(scene){
    const binds=[],town=game.mode==='TOWN',list=(game.circuit||[]).filter(r=>r.kingdom===(game.kingdom||'cindergard'));
    let h='<h2>Second Circuit</h2><p>'+(list.length?'A road you have cleared, walked again with one twist. Tougher, and it pays better. A first finish adds coins.':'Clear a road once and it opens here.')+'</p>';
    list.forEach(r=>{const id='cir-'+r.index;h+=BTN(id,(r.done?'✓ ':'')+r.name+' · '+r.twist,{dis:!town,desc:r.text+(r.done?' Walked before.':' First finish: +'+r.bonus+' coins.')});
      binds.push([id,()=>sact(scene,'circuit',String(r.index),'You set out on the Second Circuit.')]);});
    return {html:h+BTN('s-back','‹ Back'),binds};
  },
  /** The Endless Tower: the next floor, and one choice to climb it with. */
  tower(scene){
    const t=game.tower||{},town=game.mode==='TOWN',binds=[];
    let h='<h2>Endless Tower</h2><p>Floor '+t.floor+(t.twist?' · '+esc(t.twist):'')+'. '+esc(t.text||'')+(town?' Pick what you climb with.':' Return to town to climb.')+'</p>';
    for(const [id,label,desc] of [['keen','Keen edge','Foes on this floor have less health.'],['stout','Stout heart','Foes on this floor hit softer.']]){
      h+=BTN('tw-'+id,'Climb · '+label,{dis:!town,desc});binds.push(['tw-'+id,()=>sact(scene,'tower',id,'You climb the tower.')]);}
    return {html:h+BTN('s-back','‹ Back'),binds};
  },
  help(){
    const rows=[['Move','Hold the arrows. Walk on and you break into a jog.'],['A','Talk, enter, dig or look closer when a name shows.'],
      ['Fights','⚔ strikes. Dodge as the ring closes. Hold back for the big red blow. Strike just before a quick one to parry.'],
      ['Your beat',({WARRIOR:'Every third strike in a row is a heavy one.',MAGE:'Every second strike in a row hits harder.',CLERIC:'Every third strike in a row hits harder.',ROGUE:'Five quick strikes in a row, and the fifth cuts deep.'})[game.player.type]],
      ['Menu','Journal shows what is worth doing. Map moves you about.']];
    return {html:'<h2>How to play</h2><p>'+rows.map(([a,b])=>a+': '+b).join('\n')+'</p>'+BTN('s-back','‹ Back'),binds:[]};
  },
  /** The Path screen as plain buttons: the same facts and the same choices as the drawn one. */
  path(scene){
    const pl=game.player,A=game.ascension,C=game.cultivation,R=game.ranks,town=game.mode==='TOWN',binds=[];
    const add=(id,label,desc,on,action,value,msg)=>{const key='pt-'+id;return BTN(key,label,{dis:!on,desc})+(binds.push([key,()=>sact(scene,action,value,msg)]),'');};
    const lines=[];let h='';
    if(A){
      lines.push(A.title+' · Level '+pl.level,(A.resource||'Insight')+' '+A.insight+' / '+A.need,'Combat power '+A.power,A.ready?'Face the '+A.trial+' at the '+ladderWords().hall+'.':A.atWall?A.wallText:(A.gather||''));
      if(C)lines.push(C.sect?'Sect: '+C.sect.name+' · '+C.sect.technique:C.canJoin?'Choose a sect at the Sect Hall.':'Sects take disciples from stage '+C.sectLevel+'.');
      const w=ladderWords(),res=A.resource||'Insight';
      h+=add('med',w.sit+' · +3 '+res,A.meditated?'Already done this trip.':'In a town or village.',town&&!A.meditated,'meditate','',w.msg+' +3 '+res+'.');
      h+=add('brk','Break through',A.ready?'Your '+A.trial+' rises to meet you.':w.peak+', with enough '+res+'.',town&&A.ready,'breakthrough','','Your '+A.trial+' rises.');
    }else{
      lines.push('Level '+pl.level+(pl.rank?' · '+pl.rank:''));
      if(R&&R.next)lines.push('Next rank: '+R.next+' at level '+R.nextLevel+'.');
      if(R&&R.faith!=null){lines.push('Faith '+R.faith+' / '+R.faithMax);
        h+=add('mend','Rite of Mending · '+R.riteCost+' Faith','Restores you.',town&&R.faith>=R.riteCost,'rite','','You are restored.');
        h+=add('bless','Blessing · '+R.blessCost+' Faith','Stronger for your next few wins.',town&&R.faith>=R.blessCost,'rite','blessing','Rite of Blessing.');
        if(R.vigil)h+=add('valour','Valour · '+R.valourCost+' Faith','A stronger blessing.',town&&R.faith>=R.valourCost,'rite','valour','Rite of Valour.');
        else if(pl.level>=40)h+=add('vigil','Begin the Vigil','No penalty for losing.',town,'vigil','','You kneel in the empty chapel.');
        if(!R.order&&pl.level>=10)for(const [o,n,t] of [['dawn','Dawn','+1 Faith per win'],['shield','Shield','rites cost 6'],['lance','Lance','heal 2% per win']])
          h+=add('ord-'+o,'Swear to the '+n+' (once)',t,town,'order',o,'You swear to the Order of the '+n+'.');}
    }
    const names=originNames(),gift={hardy:'+defence',keen:'+attack',swift:'wider dodge'};
    if(names[game.heroOrigin])lines.push('Origin: '+names[game.heroOrigin]+' ('+gift[game.heroOrigin]+')');
    else for(const o of Object.keys(names))h+=add('org-'+o,'Origin (once): '+names[o],gift[o],town,'origin',o,'Origin set: '+names[o]+'.');
    return {html:'<h2>'+(A?ladderWords().title:'Your path')+'</h2><p>'+esc(lines.filter(Boolean).join('\n'))+'</p>'+h+BTN('s-back','‹ Back'),binds};
  },
  stats(scene){
    const s=game.stats||{},n=v=>Number(v||0).toLocaleString('en-GB'),mins=Math.floor((s.millis||0)/60000);
    const time=mins<60?mins+' min':Math.floor(mins/60)+' h '+mins%60+' min';
    const since=s.since?new Date(s.since*86400000).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}):'today';
    const fav=s.favourite?((game.abilities||[]).find(a=>a.id===s.favourite)?.name||s.favourite.replace(/[_-]+/g,' ')):'none yet';
    const rows=[['Time played',time,'Counted while the game is on screen and you are playing.'],
      ['Foes defeated',n(game.kills),'All time.'],['Times fallen',n(game.deaths),'All time.'],
      ['Fights won',n(s.won),'Lost '+n(s.lost)+', fled '+n(s.fled)+'.'],['Win streak',n(s.streak),'Best: '+n(s.beststreak)+'.'],
      ['Bosses beaten',n(s.bosses),'Elites beaten: '+n(s.elites)+'.'],
      ['Damage dealt',n(s.damage),'By your strikes and techniques.'],['Biggest hit',n(s.biggest),'One blow.'],['Damage taken',n(s.taken),'From enemy blows.'],
      ['Dodges',n(s.dodges),'Perfect: '+n(s.perfect)+'.'],['Counters',n(s.counters),'Strikes after a perfect dodge.'],['Staggers',n(s.staggers),'Foes sent reeling.'],
      ['Charged strikes',n(s.charged),'Each spends 1 Flow.'],['Techniques used',n(s.techniques),'Favourite: '+fav+(s.favouriteUses?' ('+n(s.favouriteUses)+')':'')+'.'],
      ['Potions drunk',n(s.potions),'Bottoms up.'],
      ['Coins earned',n(s.earned),'Spent: '+n(s.spent)+'.'],['Loot found',n(s.loot),'Legendary: '+n(s.legendary)+'.'],
      ['Expeditions',n(s.expeditions),'Times you set out.'],['Co-op clears',n(s.coop),'Dungeons finished together.'],
      ...(s.heaven?[['Heaven\'s Ladder','rank '+n(s.heaven),'Your best climb.']]:[]),
      ['Gathering trips',n(s.gathered),'Meals cooked: '+n(s.cooked)+'. Items crafted: '+n(s.crafted)+'.']];
    let h='<h2>Stats</h2><p>Everything but foes and falls is counted from '+since+'.</p>';
    rows.forEach((r,i)=>{h+=BTN('sr'+i,r[0]+': '+r[1],{desc:r[2]});});
    h+=BTN('s-back','‹ Back');return {html:h,binds:[['s-back',()=>hub(scene)]]};
  },
  journal(scene){
    const qs=journalQuests(),binds=[];let h='<h2>Journal</h2><p>Your objectives and the requests of '+(inPeaks()?'the valley':kd().name)+'\'s people.</p>';
    const extra=()=>{if(!(game.storyCatchupXp>0))return '';binds.push(['j-catch',()=>sact(scene,'story_catchup','','Training caught up.')]);
      return BTN('j-catch','Claim +'+game.storyCatchupXp+' XP · campaign training',{dis:game.mode!=='TOWN',desc:'Catches your level up with the story you have finished. Claim it in town.'});};
    if(scene.city||scene.wn){
      const list=horizons(),pin=pinned()||'story';
      if(list.length)h='<h2>Journal · What’s worth doing</h2><p>Pick one to be guided there, or ignore them and wander.</p>';
      list.forEach((quest,i)=>{h+=BTN('j-h'+i,(quest.id===pin?'◆ ':'')+quest.kind+': '+quest.label,{desc:shortLine(quest.detail||quest.label,140)});
        binds.push(['j-h'+i,()=>{if(quest.screen){showScreen(scene,quest.screen);return;}if(quest.clue){flash(quest.detail);return;}pinHorizon(quest.id);scene.game.events.emit('uiClose');guideTo(scene,quest);}]);});
    }
    h+=extra();
    qs.forEach((q,i)=>{const done=game.claimed.includes(q.id),can=q.complete&&!done&&game.mode!=='COMBAT';
      h+=BTN('j'+i,(done?'✓ ':q.complete?'★ ':'')+q.name+' · '+(done?'claimed':q.progress),{dis:!can,desc:q.desc+' Reward: '+q.reward+'.'+(can&&!TouchPad.supported()?' Press Enter to claim.':'')});
      binds.push(['j'+i,()=>sact(scene,'claim',q.id,'Reward claimed.')]);});
    (game.npcQuests||[]).filter(q=>!q.complete).forEach((q,i)=>{
      const can=q.accepted?q.owned>=q.amount:true;
      h+=BTN('n'+i,(q.accepted?'Deliver: ':'Help: ')+q.title,{dis:!can,desc:q.speaker+': '+(q.text||'')+(q.accepted?' Materials '+q.owned+'/'+q.amount+'. Reward '+q.coins+' coins.':'')});
      binds.push(['n'+i,()=>sact(scene,q.accepted?'npc_deliver':'npc_accept',q.id,q.accepted?'Delivered.':'You offer to help.')]);});
    const ch=game.chapter;
    [...(game.chapters||(ch?[ch]:[]))].reverse().forEach(c=>{h+=BTN('j-chapter'+c.number,'Chapter '+c.number+' · '+c.title+' · '+(c.complete?'✓ complete':c.done+'/'+c.total),{desc:c.complete?'Read the epilogue for '+c.region+'.':'Your progress through '+c.region+'. Reward for finishing: '+c.reward+'.'});binds.push(['j-chapter'+c.number,()=>showScreen(scene,'chapter',c.number)]);});
    (game.sideStories||[]).filter(q=>!q.complete).forEach((q,i)=>{
      const ready=q.accepted&&q.progress>=q.amount;
      h+=BTN('sq'+i,(ready?'★ ':q.accepted?'':'New: ')+q.title+' · '+(q.accepted?q.progress+'/'+q.amount:q.giver),{dis:true,desc:q.giver+' ('+q.village+'): '+q.text+(q.accepted?' Find them on '+q.where+'.':' Talk to '+q.giver+' in '+q.village+' to accept.')+' Reward: '+q.reward+'.'});});
    h+=BTN('j-promo','Promotions · '+(game.promotions||[]).filter(r=>r.earned).length+'/4',{desc:'Your rank and the powers it grants.'});binds.push(['j-promo',()=>showScreen(scene,'promotions')]);
    if((game.chapters||[]).some(c=>c.number===4&&c.complete)){h+=BTN('j-ending','Watch the ending again',{desc:'Walk into the court of Cindergard once more, then roll the credits.'});binds.push(['j-ending',()=>{scene.game.events.emit('uiClose');scene.scene.start('ending');}]);}
    const arch=game.storyArchive||[];
    if(arch.length){h+=BTN('j-story','Your story so far ('+arch.length+')',{desc:'Read the chapters you have lived through.'});binds.push(['j-story',()=>showScreen(scene,'story')]);}
    h+=BTN('s-back','‹ Back');return {html:h,binds};
  },
  promotions(scene){
    let h='<h2>Promotions</h2><p>Each region you free earns a promotion and a lasting power.</p>';
    (game.promotions||[]).forEach((r,i)=>{h+=BTN('pm'+i,(r.earned?'✓ ':'🔒 ')+r.rank,{dis:!r.earned,desc:r.power+(r.earned?'':' Earned by freeing '+r.region+'.')});});
    h+=BTN('s-back','‹ Back');return {html:h,binds:[]};
  },
  bounties(scene){
    const pg=game.postGame||{},binds=[];
    let h='<h2>Bounties &amp; rematches</h2><p>Single hard fights at level '+esc(pg.level)+'. First wins pay in full with rare or better gear. '+esc(pg.left)+' of 5 hunts left today.</p>';
    (pg.bounties||[]).forEach((b,i)=>{h+=BTN('pb'+i,(b.done?'✓ ':'')+b.name+' · '+b.region,{dis:!pg.left,desc:b.text+(b.done?' Repeat for 80 coins.':' First win: 300 coins and gear.')});binds.push(['pb'+i,()=>sact(scene,'bounty',b.id,'The hunt begins.')]);});
    (pg.rematches||[]).forEach((b,i)=>{h+=BTN('pr'+i,(b.done?'✓ ':'')+'Rematch: '+b.name,{dis:!pg.left,desc:b.text+(b.done?' Repeat for 150 coins, gear and a trophy.':' First win: 600 coins, gear and a trophy.')});binds.push(['pr'+i,()=>sact(scene,'rematch',b.id,'An old foe returns.')]);});
    h+=BTN('s-back','‹ Back');return {html:h,binds};
  },
  deeds(){
    const list=game.deeds||[],MARK=['·','Bronze','Silver','Gold'],done=list.reduce((n,d)=>n+d.mark,0);
    let h='<h2>Deeds book</h2><p>'+done+' of '+list.length*3+' marks. A record of what you have done: nothing here needs doing.</p>';
    list.forEach((d,i)=>{h+=BTN('dd'+i,(d.mark?MARK[d.mark]+' · ':'')+d.name,{desc:d.group+': '+d.have+(d.next?' of '+d.next:'')+' '+d.unit+'.'});});
    h+=BTN('s-back','‹ Back');return {html:h,binds:[]};
  },
  works(scene){
    const list=game.works||[],town=game.mode==='TOWN',binds=[];
    let h='<h2>Village works</h2><p>Rebuild the villages with what you gather. Each village made whole adds one material to every gathering trip, up to two.</p>';
    list.forEach((v,i)=>{h+=BTN('vw'+i,(v.next?(v.ready?'★ ':'')+v.name+' · '+v.next:'✓ '+v.name+' stands whole'),{dis:!v.next||!v.ready||!town,desc:v.next?v.stage+' of 3 done. Needs: '+v.need+'.':'Rebuilt.'});
      if(v.next)binds.push(['vw'+i,()=>sact(scene,'works',v.id,()=>(game.log||[]).slice(-2)[0]||'Done.')]);});
    h+=BTN('s-back','‹ Back');return {html:h,binds};
  },
  bestiary(scene){
    const b=beastLoad(),seen=BEAST_ALL.filter(n=>b[n]),extra=Object.keys(b).filter(n=>!BEAST_ALL.includes(n)&&b[n].seen);
    let h=`<h2>Creature journal</h2><p>Discovered ${seen.length+extra.length} of ${BEAST_ALL.length}. ${onPhone()?'Tap Details':'Highlight one'} to read what each fears.</p>`;
    [...seen,...extra].forEach((n,i)=>{const o=b[n];h+=BTN('b'+i,(o.boss?'☠ ':'')+n+(o.level?' · Lv '+o.level:''),{desc:(o.weak.length?'Weak to: '+o.weak.join(', ')+'. ':'No known weakness. ')+(o.resists.length?'Resists: '+o.resists.join(', ')+'. ':'')+'Met '+o.seen+'x, defeated '+(o.kills||0)+'x.'});});
    if(!seen.length&&!extra.length)h+='<p>You have not met any creatures yet.</p>';
    h+=BTN('s-back','‹ Back');return {html:h,binds:[]};
  },
  chapter(scene,num){
    const ch=(num&&(game.chapters||[]).find(c=>c.number===num))||game.chapter,binds=[['s-back',()=>showScreen(scene,'journal')]];
    if(!ch)return {html:BTN('s-back','‹ Back'),binds};
    let h='<h2>Chapter '+ch.number+' · '+esc(ch.title)+'</h2><p>'+esc(ch.complete?'Complete. '+(onPhone()?'Tap Details':'Highlight the epilogue')+' to read how '+ch.region+' remembers you.':ch.region+': '+ch.done+' of '+ch.total+' done. ◆ steps finish the chapter; ◇ stories change its ending. Reward: '+ch.reward+'.')+'</p>';
    if(ch.complete)(ch.epilogueParts||[{title:'Epilogue',text:ch.epilogue}]).forEach((e,i)=>{h+=BTN('ch-epi'+i,'Epilogue · '+e.title,{desc:e.text});});
    ch.steps.forEach((st,i)=>{h+=BTN('ch'+i,(st.done?'✓ ':st.required?'◆ ':'◇ ')+st.label,{dis:true,desc:st.done?'Done.':st.required?'Required to finish the chapter.':'Optional story.'});});
    h+=BTN('s-back','‹ Back');return {html:h,binds};
  },
  story(scene){
    const arch=game.storyArchive||[];let h='<h2>Your story so far</h2><p>'+(onPhone()?'Tap Details to read each chapter.':'Highlight a chapter to read it.')+'</p>';
    arch.forEach((s,i)=>{h+=BTN('st'+i,s.name,{desc:s.text});});
    h+=BTN('s-back','‹ Back');return {html:h,binds:[['s-back',()=>showScreen(scene,'journal')]]};
  },
  build(scene){
    const b=game.build,town=game.mode==='TOWN',binds=[];
    if(!b)return {html:'<h2>Build & skills</h2><p>No build yet.</p>'+BTN('s-back','‹ Back')};
    const fx={POWER:'+1 attack per point',VITALITY:'+4 maximum health per point',ARMOUR:'+1 armour per point',FOCUS:'+2 maximum resource per point'};
    let h=`<h2>Build${b.specialisation&&b.specialisation!=='None'?' · '+esc(b.specialisation):''}</h2><p>${b.points} attribute points to spend.${town?'':' Finish your expedition first.'}</p>`;
    b.attributes.forEach((a,i)=>{h+=BTN('a'+i,a.id.charAt(0)+a.id.slice(1).toLowerCase()+' '+a.points+'  [+1]',{dis:!town||!b.points||a.points>=60,desc:(fx[a.id]||'')+'. Up to 60 points.'});binds.push(['a'+i,()=>sact(scene,'attribute',a.id,'Point added.')]);});
    (b.specialisations||[]).forEach((sp,i)=>{h+=BTN('p'+i,(b.specialisation===sp.name?'● ':'○ ')+sp.name,{dis:!town||!b.canSpecialise||b.specialisation===sp.name,desc:sp.description+(b.canSpecialise?'':' Clear the Woods to unlock specialisations.')});binds.push(['p'+i,()=>sact(scene,'specialise',sp.id,'Path chosen.')]);});
    // Techniques: teacher, loadout (all optional; the default set is already complete)
    const tl=game.teachings||[];
    if(tl.length&&game.player.level>=(game.teachLevel||12)){h+='<p>Teacher: extra techniques. A new boss may leave a free page.</p>';
      tl.forEach((t,i)=>{h+=BTN('t'+i,(t.known?'✓ ':'')+t.name+(t.known?'':' · '+t.price+' coins'),{dis:!town||t.known||game.player.coins<t.price,desc:t.role+' · '+t.cost+' resource. '+(t.known?'Known. Add it in the loadout below.':'Learn it from your teacher, or find it as a page after a boss.')});binds.push(['t'+i,()=>sact(scene,'learn',t.id,'Technique learned.')]);});}
    const ab=(b.abilities||[]).filter(a=>a.unlocked);
    if(ab.length>4){scene._lo=scene._lo||new Set((b.loadout||[]).length>4?[]:b.loadout||[]); // the default set can hold more than four: start empty then, or saving would be refused
      h+='<p>Loadout: pick up to 4 techniques, or keep the default (a fitting set of what you know). Sect and manual arts come on top. Evolved techniques replace their parent automatically.</p>';
      ab.forEach((a,i)=>{const on=scene._lo.has(a.id);h+=BTN('l'+i,(on?'● ':'○ ')+a.name,{dis:!town,desc:on?'In your loadout.':'Click to add.'});binds.push(['l'+i,()=>{if(on)scene._lo.delete(a.id);else if(scene._lo.size>=4){flash('Four at most. Take one out first.');FX.sfx('deny');return;}else if(scene._lo.size<4)scene._lo.add(a.id);else flash('Four techniques at most.');scene.screenRefresh&&scene.screenRefresh();}]);});
      h+=BTN('l-save','Save loadout',{dis:!town||!scene._lo.size,desc:'Use only the selected techniques.'});binds.push(['l-save',()=>sact(scene,'loadout',[...scene._lo].join(','),'Loadout saved.')]);
      h+=BTN('l-def','Use the default loadout',{dis:!town,desc:'The newest of each kind you know, evolved forms included.'});binds.push(['l-def',()=>{scene._lo=null;sact(scene,'default_loadout','','Default loadout.');}]);}
    const arts=(game.abilities||[]).filter(a=>/^art_/.test(a.id)); // a fight has room for the sect technique and one or two of these
    if(arts.length>1){const now=arts.find(a=>a.front)||arts[arts.length-1];h+='<p>Manual art you always have ready in a fight:</p>';
      arts.forEach((a,i)=>{h+=BTN('ma'+i,(a===now?'● ':'○ ')+a.name,{dis:!town||a===now&&a.front});binds.push(['ma'+i,()=>sact(scene,'manual_art',a.id,a.name+' is ready in every fight.')]);});}
    const up=(b.abilities||[]).filter(a=>a.unlocked&&a.rank<3);
    if(up.length&&(b.skillPoints>0||(b.abilities||[]).some(a=>a.rank>0))){h+='<p>Training: '+b.skillPoints+' skill point'+(b.skillPoints===1?'':'s')+'. Each rank makes a technique cheaper and stronger.</p>';
      up.forEach((a,i)=>{h+=BTN('u'+i,'Train '+a.name+' · rank '+a.rank+'/3',{dis:!town||!b.skillPoints,desc:'Costs a skill point. Lower resource cost and 8% more direct damage or healing per rank.'});binds.push(['u'+i,()=>sact(scene,'upgrade_ability',a.id,a.name+' trained.')]);});}
    h+=BTN('s-reset','Reset build (free)',{dis:!town,desc:'Take back every attribute point and respec.'});binds.push(['s-reset',()=>sact(scene,'reset_build','','Build reset.')]);
    h+=BTN('s-back','‹ Back');return {html:h,binds};
  },
  forge(scene){
    const binds=[],rs=(game.recipes||[]).filter(r=>r.unlocked||r.ready).sort((a,b)=>Number(b.ready)-Number(a.ready)||a.level-b.level);
    const mk=game.maker;let h='<h2>'+(inPeaks()?'The Sect Forge':'The Forge · Iven')+'</h2><p>Craft gear and potions from the materials you gather. Strike on the glow for a finer piece.</p>';
    if(mk)h+='<p>'+esc(mk.rank)+' · '+mk.made+' made'+(mk.next?' · '+esc(mk.next)+' at '+mk.nextAt:'')+'</p>';
    if(!rs.length)h+='<p>No recipes unlocked yet. Gather materials and clear regions to unlock more.</p>';
    rs.forEach((r,i)=>{const full=r.slot==='SUPPLIES'?game.player.potions>97:game.inventory.length>=bagRoom();
      const mats=r.ingredients.map(x=>(x.owned>=x.amount?'✓ ':'')+x.name+' '+x.owned+'/'+x.amount).join(', ');
      h+=BTN('r'+i,(r.ready&&!full?'★ ':'')+r.name+' · '+r.coins+'c',{dis:!r.ready||full||game.mode!=='TOWN',desc:r.result+' Needs: '+mats+'.'+(full?' (Bag full.)':'')+(r.ready?'':' Not ready yet.')});
      binds.push(['r'+i,()=>r.slot==='SUPPLIES'?sact(scene,'craft',r.id,'Crafted '+r.name+'.'):temperPlay(scene,r.id)]);});
    h+=BTN('s-back','‹ Back');return {html:h,binds};
  },
  /** The inn kitchen: cook a dish (your own catch and forage, or a few coins at the market), eat one for the next outing. */
  kitchen(scene){
    const K=game.cooking||{recipes:[]},town=game.mode==='TOWN',binds=[];
    let h='<h2>The kitchen</h2><p>Cook a dish, then eat one before you set out. A meal lasts your next outing. Your own ingredients are free; otherwise the cook buys them for you.</p>';
    if(K.fed)h+='<p><strong>Eaten for this outing:</strong> '+esc(K.fed)+' · '+esc(K.fedEffect)+'</p>';
    if(K.meal)h+='<p><strong>Ready for your next outing:</strong> '+esc(K.meal)+'</p>';
    K.recipes.forEach((r,i)=>{
      const mats=r.ingredients.map(x=>(x.owned>=x.amount?'✓ ':'')+x.name+' '+x.owned+'/'+x.amount).join(', ');
      h+=BTN('k'+i,'Cook '+r.name+(r.have?' · own ingredients':r.free?' · on the house':' · '+r.coins+'c'),{dis:!town||r.dishes>=9||(!r.have&&game.player.coins<r.coins),desc:r.effect+' Needs: '+mats+'. In your pack: '+r.dishes+'.'});
      binds.push(['k'+i,()=>sact(scene,'cook',r.id,()=>(game.log||[]).slice(-1)[0]||'You cook.')]);
      if(r.dishes>0){h+=BTN('e'+i,'Eat '+r.name+' ('+r.dishes+')',{dis:!town,desc:r.effect+' Replaces a meal you have not started yet.'});
        binds.push(['e'+i,()=>sact(scene,'eat',r.id,()=>(game.log||[]).slice(-1)[0]||'You eat.')]);}
    });
    // share a dish: townsfolk bonds (any dish one point, their favourite two; three hearts a kindness, five a keepsake). One button each: it gives their favourite if you have it, otherwise any dish.
    const have=K.recipes.filter(r=>r.dishes>0);
    (game.bonds||[]).forEach((bd,j)=>{const hearts='♥'.repeat(bd.hearts)+'♡'.repeat(5-bd.hearts),dish=have.find(r=>r.id===bd.favourite)||have[0];
      h+=BTN('b'+j,'Share with '+bd.name+' '+hearts,{dis:!town||bd.hearts>=5||!dish,desc:bd.name+', '+bd.role+'. Loves '+bd.favouriteName+' (two points; any dish is one). '+(bd.kind?'Kindness: '+bd.perk:'At three hearts: '+bd.perk)+(dish?' Gives: '+dish.name+'.':' Cook a dish to share.')});
      if(dish)binds.push(['b'+j,()=>sact(scene,'gift',bd.id+':'+dish.id,()=>(game.log||[]).slice(-1)[0]||'Given.')]);
      if((bd.told||[]).length){h+=BTN('t'+j,'What '+bd.name+' has told you · '+bd.told.length+'/5',{desc:'Read it again.'});binds.push(['t'+j,()=>showScreen(scene,'tales',bd.id)]);}});
    h+=BTN('s-back','‹ Back');return {html:h,binds};
  },
  /** A townsperson's words so far: more come as you grow close. */
  tales(scene,id){
    const bd=(game.bonds||[]).find(x=>x.id===id)||{told:[]};
    const h='<h2>'+esc(bd.name||'')+'</h2>'+bd.told.map(l=>'<p>'+esc(l)+'</p>').join('')+(bd.told.length<5?'<p><small>There is more, when you know each other better.</small></p>':'');
    return {html:h+BTN('t-back','‹ Back'),binds:[['t-back',()=>showScreen(scene,'kitchen')]]};
  },
  /** A companion for the road. Company only. */
  pet(scene){
    const p=game.pet||{owned:[],active:'',price:150},binds=[];
    let h='<h2>A companion</h2><p>Company on the road. They never affect a fight.</p>';
    for(const k of ['dog','cat']){const mine=p.owned.includes(k),on=p.active===k;
      h+=BTN('p-'+k,on?'Your '+k+' is with you':mine?'Call your '+k:'Take in a '+k+' · '+p.price+' coins',{dis:on||(!mine&&game.player.coins<p.price),desc:k==='dog'?'Bounds along at your heel.':'Follows you, in its own time.'});
      binds.push(['p-'+k,()=>sact(scene,'pet',k,()=>(game.log||[]).slice(-1)[0]||'Done.')]);}
    if(p.active){h+=BTN('p-none','Leave them at home');binds.push(['p-none',()=>sact(scene,'pet','none',()=>(game.log||[]).slice(-1)[0]||'Done.')]);}
    return {html:h+BTN('s-back','‹ Back'),binds};
  },
  /** Which hidden places you have solved, and roughly where the rest are. */
  places(){
    const list=game.places||[];
    const h='<h2>Hidden places</h2><p>Six spots off the roads, each with a puzzle and 80 coins. Look for the glint.\n\n'+
      esc(list.map(x=>x.solved?'✓ '+x.name:'· Somewhere '+(HIDDEN_SPOTS[x.id]||[0,0,'off the roads'])[2]).join('\n'))+'</p>';
    return {html:h+BTN('s-back','‹ Back'),binds:[]};
  },
  /** Your own squires or disciples: each tends one craft and brings materials back as you fight. */
  crew(scene){
    const c=game.crew||{all:[],word:'squire'},binds=[];
    let h='<h2>Your '+c.word+'s</h2><p>One for each craft. Every third fight you win, each brings back one material, finer as they learn.'+(game.player.level<c.minLevel?' Anyone will follow you from level '+c.minLevel+'.':'')+'</p>';
    c.all.forEach((m,i)=>{h+=BTN('r'+i,m.joined?m.name+' · '+m.craft:'Take on '+m.name+' · '+c.price+' coins',
        {dis:m.joined||game.player.level<c.minLevel||game.player.coins<c.price,desc:m.joined?'Brings '+m.brings+'. '+(m.trips<30?m.trips+' trips so far.':'A veteran.'):
          game.player.level<c.minLevel?'Reach level '+c.minLevel+' first.':'Looks after '+m.craft.toLowerCase()+'.'});
      binds.push(['r'+i,()=>sact(scene,'recruit',m.id,()=>(game.log||[]).slice(-1)[0]||'Joined.')]);});
    return {html:h+BTN('s-back','‹ Back'),binds};
  },
  gather(scene,id){
    const g=(game.gathering||[]).find(x=>x.id===id),binds=[];
    if(!g)return {html:'<h2>Gathering</h2><p>Unknown site.</p>'+BTN('s-back','‹ Back')};
    const pr=g.progression,verb=g.id==='FISHING'?'Fish':g.id==='MINING'?'Mine':'Chop';
    let h=`<h2>${esc(g.name)}</h2><p>${esc(g.label)} · Profession level ${g.level}/10${g.mastered?' (mastered)':' · XP '+g.xp+'/100'}\nResource ${game.player.resource}/${game.player.maxResource}. A trip costs 8 resource and earns 25 profession XP.</p>`;
    if(!g.open)h+='<p>The road is not safe yet. Advance the story to open it.</p>';
    g.sites.forEach((s,i)=>{
      h+=BTN('g'+i,verb+': '+s.name+' ('+s.owned+')',{dis:!s.unlocked||!g.open||game.mode!=='TOWN',desc:s.unlocked?s.material+' · '+s.owned+' stored. Costs 8 resource.':'Requires profession level '+s.requiredLevel+'.'});
      binds.push(['g'+i,()=>gatherPlay(scene,g.id,s.tier)]);
      h+=BTN('x'+i,'Explore: '+s.name,{dis:!s.unlocked||!g.open||game.mode!=='TOWN',desc:'Look for discoveries. Costs 12 resource, earns 35 profession XP, fewer materials. Three trips guarantee a find.'});
      binds.push(['x'+i,()=>sact(scene,'survey',g.id+':'+s.tier,()=>(game.log||[]).slice(-1)[0]||'You explore.')]);
      if(s.owned>=5){h+=BTN('v'+i,'Sell 5 '+s.material+' · '+(10+10*s.tier)+' coins',{dis:game.mode!=='TOWN'});binds.push(['v'+i,()=>sact(scene,'sell_material',g.id+':'+s.tier,'Sold five.')]);}});
    if(pr&&pr.toolRank<3){h+=BTN('s-tool','Improve '+pr.toolName,{dis:!g.open||g.level<pr.toolLevel||game.player.coins<pr.toolCoins||pr.basicOwned<pr.toolMaterials,desc:'Rank '+pr.toolRank+'/3. Next: level '+pr.toolLevel+', '+pr.toolCoins+' coins, '+pr.toolMaterials+' materials ('+pr.basicOwned+' owned). Each rank adds one material per trip.'});binds.push(['s-tool',()=>sact(scene,'upgrade_tool',g.id,'Tool improved.')]);}
    h+=BTN('s-back','‹ Back');return {html:h,binds:[...binds,['s-back',()=>{scene.screenRefresh=null;scene.open=false;$('panel').innerHTML='';scene.registry.set('closable',false);scene.refreshHint&&scene.refreshHint();}]]};
  },

  guild(scene){
    const back=BTN('s-back','‹ Back'),bk=[['s-back',()=>{scene.screenRefresh=null;hub(scene);}]];
    let S=scene._social;
    if(!S){api('/api/social').then(r=>{scene._social=r;if(scene.screenRefresh)showScreen(scene,'guild');}).catch(e=>flash(e.message));
      return {html:'<h2>The Guild Hall</h2><p>Opening the hall…</p>'+back,binds:bk};}
    const act=async(action,value,msg)=>{try{scene._social=await api('/api/social',{version:S.version||0,action,value:value??''});if(action==='join'||action==='create')scene.guildTab='main';game=await api('/api/game');if(msg)flash(msg);FX.sfx('coin');}catch(e){flash(e.message);FX.sfx('deny');try{scene._social=await api('/api/social');}catch(_){}}showScreen(scene,'guild');};
    if(!S.joined){
      if(scene.guildTab==='join'||scene.guildTab==='create'){
        const joining=scene.guildTab==='join';
        return {html:'<h2>'+(joining?'Join your friend':'Create a guild')+'</h2><p>'+
          (joining?'Ask your friend for their eight-character guild code.':'Create a shared home and invite your friend.')+'</p>'+
          (joining?'<input id="g-code" data-label="Guild code" maxlength="8">'+BTN('g-join','Join guild'):
            '<input id="g-name" data-label="Guild name" maxlength="28">'+BTN('g-create','Create guild · free'))+
          BTN('g-home','‹ Guild'),
          binds:[['g-home',()=>{scene.guildTab='main';showScreen(scene,'guild');}],
            [joining?'g-join':'g-create',()=>{
              const value=$(joining?'g-code':'g-name').value.trim();
              if(!value){flash(joining?'Enter your friend’s guild code.':'Give your guild a name.');return;}
              act(joining?'join':'create',value,joining?'You joined the guild.':'Guild founded.');
            }]]};
      }
      return {html:'<h2>Guild</h2><p>Make a home together, or join the one your friend made.</p>'+
        BTN('g-open-join','Join your friend')+BTN('g-open-create','Create a guild')+back,
        binds:[...bk,['g-open-join',()=>{scene.guildTab='join';showScreen(scene,'guild');}],
          ['g-open-create',()=>{scene.guildTab='create';showScreen(scene,'guild');}]]};
    }
    const em={leaf:'❧',moon:'☾',sun:'☀',sword:'⚔'},town=game.mode==='TOWN',cap=S.capacity||8;
    let h=`<h2>${em[S.emblem]||''} ${esc(S.name)}</h2><p>${S.members.length}/${cap} members: ${esc(S.members.join(', '))}\n${S.coins} guild coins · ${S.materials} supplies · House stage ${S.upgrade}/3</p>`;
    const binds=[...bk];
    const tab=scene.guildTab||'main';
    if(tab==='buildings'||tab==='decor'||tab==='treasury'){
      const buildings=tab==='buildings';
      h+=BTN('g-home','‹ Guild overview');
      binds.push(['g-home',()=>{scene.guildTab='main';showScreen(scene,'guild');}]);
      if(tab==='treasury'){
        for(const n of [10,25,50]){
          h+=BTN('d'+n,'Contribute '+n+' coins',{dis:game.player.coins<n||!town});
          binds.push(['d'+n,()=>act('donate',String(n),'Contributed '+n+' coins.')]);
        }
      }else if(buildings){
        h+=BTN('g-treasury','Contribute coins');
        binds.push(['g-treasury',()=>{scene.guildTab='treasury';showScreen(scene,'guild');}]);
        if(S.upgrade<3){
          const c=[50,100,180][S.upgrade],m=[0,2,4][S.upgrade];
          h+=BTN('g-up','Improve house',{dis:S.coins<c||S.materials<m,desc:'Costs '+c+' guild coins and '+m+' supplies.'});
          binds.push(['g-up',()=>act('upgrade','','House improved.')]);
        }
        for(const [i,project] of (S.projects||[]).entries()){
          const owned=(S.owned||[]).includes('project:'+project.id);
          const label=owned?project.name+' · Built':project.name+' · '+project.coins+'c + '+project.supplies+' supplies';
          h+=BTN('project-'+i,label,{dis:owned||S.upgrade<1||S.coins<project.coins||S.materials<project.supplies,desc:project.benefit+' Requires house stage 1.'});
          binds.push(['project-'+i,()=>act('project',project.id,project.name+' built.')]);
        }
      }else{
        for(const [i,item] of (S.catalog||[]).entries()){
          const owned=(S.owned||[]).includes(item.id);
          const placed=S.placed?.[item.slot]===item.id;
          const label=placed?item.name+' · Placed':owned?'Place '+item.name:item.name+(item.requirement?' · Reward':' · '+item.price+'c');
          h+=BTN('decor-'+i,label,{dis:placed||(!owned&&(!!item.requirement||S.coins<item.price)),desc:'Slot: '+item.slot+'. '+(owned?'Place in the shared house.':item.requirement?'Earned through guild progress.':'Buy with guild coins.')});
          binds.push(['decor-'+i,()=>act(owned?'place':'buy',item.id,owned?'Decoration placed.':'Decoration bought.')]);
        }
      }
      return {html:h+back,binds};
    }
    if(S.owner){
      h+=BTN('g-invite-friend','Invite a friend');
      binds.push(['g-invite-friend',()=>showScreen(scene,'guildinvite')]);
    }
    if(town){
      h+=BTN('g-room','Visit shared house');
      binds.push(['g-room',()=>{
        const from=scene.sys.settings.key;
        if(scene.hero)scene.registry.set('resume',{k:from,x:scene.hero.x,y:scene.hero.y});
        scene.registry.set('guildRoom',{guild:S,from});
        scene.scene.start('guild-room');
      }]);
    }
    h+=BTN('g-buildings','Guild buildings')+BTN('g-decor','Decorate shared house');
    binds.push(['g-buildings',()=>{scene.guildTab='buildings';showScreen(scene,'guild');}]);
    binds.push(['g-decor',()=>{scene.guildTab='decor';showScreen(scene,'guild');}]);
    h+=BTN('g-goals','Guild goals')+BTN('g-book','Guestbook')+BTN('g-more','Guild settings');
    binds.push(['g-goals',()=>showScreen(scene,'guildgoals')],
      ['g-book',()=>showScreen(scene,'guildsay')],['g-more',()=>showScreen(scene,'guildmore')]);
    return {html:h+back,binds};
  },
  guildgoals(scene){
    const guild=scene._social;
    const done=guild.weeklyContracts||[],goal=guild.weeklyGoal||2;
    return {html:'<h2>Guild goals</h2><p>This week · '+Math.min(done.length,goal)+' / '+goal+
      ' different contracts cleared together. '+(done.length>=goal?'Reward delivered.':'Earn 3 shared supplies.')+
      (done.length?'\nCleared: '+esc(done.join(', ')):'')+'</p>'+
      BTN('goals-play','Play together',{dis:game.mode!=='TOWN'})+BTN('s-back','‹ Guild'),
      binds:[['goals-play',()=>openCoopMenu(scene)],['s-back',()=>showScreen(scene,'guild')]]};
  },
  guildinvite(scene){
    const code=scene._social?.invite;
    const back=['s-back',()=>showScreen(scene,'guild')];
    if(!code)return {html:'<h2>Invite a friend</h2><p>Ask the guild founder to share the guild code.</p>'+BTN('s-back','‹ Guild'),binds:[back]};
    return {html:'<h2>Guild code · '+esc(code)+'</h2><p>Send this code to your friend. They choose Esc › Guild › Join your friend and enter it there.</p>'+
      BTN('g-copy-code','Copy guild code')+BTN('s-back','‹ Guild'),
      binds:[back,['g-copy-code',async()=>{
        try{await navigator.clipboard.writeText(code);flash('Guild code copied.');}
        catch(e){flash('Guild code: '+code);}
      }]]};
  },
  guildsay(scene){
    const act=async(v)=>{try{scene._social=await api('/api/social',{version:(scene._social||{}).version||0,action:'react',value:v});flash('Posted.');}catch(e){flash(e.message);}showScreen(scene,'guild');};
    const opts=[['cheer','Cheers to our next adventure!'],['thanks','Thanks for having my back.'],['ready','Ready when you are!'],['close','That was far too close.']];
    return {html:'<h2>Guestbook</h2><p>'+esc((scene._social?.guestbook||[]).slice(-2).join('\n')||'Leave the first note.')+'</p>'+opts.map(([k,l])=>BTN('rx-'+k,l)).join('')+BTN('s-back','‹ Back'),binds:[['s-back',()=>showScreen(scene,'guild')],...opts.map(([k])=>['rx-'+k,()=>act(k)])]};
  },
  guildmore(scene){
    const S=scene._social||{},em={leaf:'❧ Leaf',moon:'☾ Moon',sun:'☀ Sun',sword:'⚔ Sword'};
    const act=async(a,v,m)=>{try{scene._social=await api('/api/social',{version:S.version||0,action:a,value:v??''});game=await api('/api/game');if(m)flash(m);}catch(e){flash(e.message);}showScreen(scene,a==='leave'?'guild':'guildmore');};
    let h='<h2>Guild settings</h2>'+(S.owner?`<p>Invite code: ${esc(S.invite||'')}\nShare it with up to ${(S.capacity||8)-S.members.length} more adventurers.</p>`+BTN('g-inv','Renew invite code',{desc:'Make a fresh code and retire the old one.'}):'<p>Only the founder sees the invite code.</p>');
    const b=[['s-back',()=>showScreen(scene,'guild')],['g-inv',()=>act('invite','','New invite code.')]];
    Object.entries(em).forEach(([k,l])=>{h+=BTN('e-'+k,'Emblem: '+l,{dis:S.emblem===k});b.push(['e-'+k,()=>act('emblem',k,'Emblem changed.')]);});
    h+=BTN('g-leave','Leave guild',{desc:'Your contributions stay in the house. Founders must transfer leadership before leaving.'});b.push(['g-leave',()=>{scene._confirmLeave=true;showScreen(scene,'guildleave');}]);
    return {html:h+BTN('s-back','‹ Back'),binds:b};
  },
  guildleave(scene){
    const S=scene._social||{};
    return {html:'<h2>Leave the guild?</h2><p>Contributions stay in its house. You can join another guild later.</p>'+BTN('g-yes','Yes, leave the guild')+BTN('g-no','Stay'),binds:[['g-no',()=>showScreen(scene,'guildmore')],['g-yes',async()=>{try{scene._social=await api('/api/social',{version:S.version||0,action:'leave',value:''});game=await api('/api/game');flash('You left the guild.');}catch(e){flash(e.message);}showScreen(scene,'guild');}]]};
  },
  rival(scene){
    const ds=(game.rivals||[]).filter(d=>d.unlocked||d.complete),binds=[];
    let h='<h2>Training yard</h2><p>Try your moves. Nothing is won or lost here: you leave as you came.</p>'+
      BTN('y-post','The wooden post',{dis:game.mode!=='TOWN',desc:'It turns and swings its arms, and never hurts you. Leave whenever you like.'})+BTN('y-spar','A sparring partner',{dis:game.mode!=='TOWN',desc:'Someone of your own level who hits back.'});
    const yard=who=>()=>{scene.registry.set('resume',scene.d?.from||{k:'map',x:scene.hero.x,y:scene.hero.y});sact(scene,'yard',who);}; // you come back to where you stood
    binds.push(['y-post',yard('post')],['y-spar',yard('spar')]);
    if(ds.length)h+='<p>Cedric’s duels, each with a prize the first time:</p>'; // he is a Cindergard man, met after Hollow Reach
    ds.forEach((d,i)=>{h+=BTN('d'+i,(d.complete?'✓ ':'')+d.title+' · Lv '+d.level,{dis:d.complete||game.mode!=='TOWN',desc:d.opening+(d.complete?' (Complete)':' Win for '+d.coins+' coins.')});binds.push(['d'+i,()=>sact(scene,'rival',d.id)]);});
    h+=BTN('s-back','‹ Back');return {html:h,binds};
  },
  board(scene){
    const L=scene._leaders;
    if(!L){api('/api/leaderboard').then(r=>{scene._leaders=r;if(scene.screenRefresh)showScreen(scene,'board');}).catch(()=>{});return {html:'<h2>The adventurers</h2><p>Reading the board…</p>'+BTN('s-back','‹ Back')};}
    let h='<h2>The adventurers</h2><p>Ranked by tower floor, bosses cleared, level, then wins.</p>';
    L.slice(0,12).forEach((p,i)=>{h+=BTN('l'+i,(i+1)+'. '+p.name+' · Lv '+p.level,{desc:String(p.type).toLowerCase()+' · '+p.kills+' wins · '+p.bosses+'/4 bosses'+(p.tower?' · tower '+p.tower:'')+(p.ranked?'':' · practice')});});
    h+=BTN('s-back','‹ Back');return {html:h};
  }
};

// ---------- Shared world: guild mates walk beside you in the overworld and the town ----------
function installPresence(scene,key){
  // heights are shared from the old northern edge: a Wilds hero's map has an extra band above it
  const ghosts=new Map(),world=key==='map',north=world?SPREAD.north*48:0,
    note=scene.add.text(12,world?32:12,'',{fontFamily:'Georgia',fontSize:'15px',color:'#bfe9ff',stroke:'#000',strokeThickness:4}).setDepth(60);
  note.setScrollFactor(0).setDepth(960);
  scene.ghosts=ghosts;
  let busy=false,stopped=false;
  const tick=async()=>{
    if(busy||stopped||document.hidden||!scene.scene.isActive()||!scene.hero)return;busy=true;
    try{
      const r=await api('/api/presence',{scene:key,x:Math.round(scene.hero.x),y:Math.round(scene.hero.y-north),cls:String(game.player.type||'WARRIOR').toUpperCase(),home:game.origin,flip:!!scene.hero.flipX,name:game.player.name});
      if(stopped||!scene.scene.isActive()){busy=false;return;}
      const now=new Set();
      r.others.filter(o=>o.scene===key).forEach(o=>{
        now.add(o.id);o.y+=north;let g=ghosts.get(o.id);if(world&&o.y<0)o.y=0;
        if(!g){
          const sp=heroImg(scene,o.x,o.y,world?52:54,o.cls,o.home).setDepth(world?32:11),
            lb=scene.add.text(o.x,o.y-42,o.name,{fontFamily:'Georgia',fontSize:'14px',color:o.friend?'#ffe08a':'#bfe9ff',stroke:'#000',strokeThickness:4}).setOrigin(.5).setDepth(world?33:12);
          g={sp,lb,tx:o.x,ty:o.y,name:o.name,friend:o.friend};ghosts.set(o.id,g);if(o.friend){flash(o.name+' joined you on the road.');FX.sfx('coin');}
        }
        g.tx=o.x;g.ty=o.y;g.sp.setFlipX(!!o.flip);
      });
      for(const [n,g] of ghosts)if(!now.has(n)){g.sp.destroy();g.lb.destroy();ghosts.delete(n);}
      const inv=(r.invites||[]).find(i=>!(scene.seenInv||(scene.seenInv=new Set())).has(i.code));
      if(inv&&world&&!scene.open&&game.mode==='TOWN'){scene.seenInv.add(inv.code);scene.openNow();FX.sfx('coin');
        $('panel').innerHTML=`<h2>${esc(inv.from)} invites you</h2><p>${esc(inv.from)} wants you for ${esc(inv.label)}, a two-player dungeon. Your party is formed the moment you accept.</p><button id="iv-yes">Accept</button><button id="iv-no">Decline</button>`;
        $('iv-yes').onclick=async()=>{try{party=await api('/api/coop/join',{code:inv.code});api('/api/presence/decline',{code:inv.code}).catch(()=>{});game=await api('/api/game');scene.scene.start('dungeon');}catch(e){scene.seenInv.delete(inv.code);flash(e.message);scene.game.events.emit('uiClose');}};
        $('iv-no').onclick=async()=>{try{await api('/api/presence/decline',{code:inv.code});}catch(e){}scene.game.events.emit('uiClose');};}
      const n=ghosts.size,online=r.online||1;
      note.setText(online<=1?'':online+' adventurers online'+(n?' · '+n+' nearby: '+[...ghosts.values()].slice(0,3).map(g=>g.name).join(', ')+(n>3?'…':''):''));
    }catch(e){}
    busy=false;
  };
  const ev=scene.time.addEvent({delay:1000,loop:true,callback:tick});tick();
  scene.events.on('update',(_,dt)=>{scene.nearGhost=null;let gd=110;for(const [gid,g] of ghosts){const d=scene.hero?Math.hypot(scene.hero.x-g.sp.x,scene.hero.y-g.sp.y):1e9;if(d<gd){gd=d;scene.nearGhost={id:gid,name:g.name,x:g.sp.x,y:g.sp.y,d};}}for(const g of ghosts.values()){const k=Math.min(1,dt/650);g.sp.x+=(g.tx-g.sp.x)*k;g.sp.y+=(g.ty-g.sp.y)*k;g.lb.setPosition(g.sp.x,g.sp.y-42);}});
  scene.events.once('shutdown',()=>{stopped=true;ev.remove();});
}

// Every walkable scene registers scenery at the same point it draws the tile.
// Ground frames are decorative, even when the same number is used for a prop.
function sceneryTiles(scene, defaultDepth = 1, tint = 0xffffff, tintBelow = Infinity) {
  return (tx, ty, frame, depth = defaultDepth, sheet = 'kt', color = tint) => {
    const x = tx * 48, y = ty * 48;
    if (depth > 0) scene.walk.tile(x, y, frame, sheet);
    const tile = scene.add.image(x, y, sheet, frame).setOrigin(0).setScale(3).setDepth(depth);
    if (color && color !== 0xffffff && depth < tintBelow) tile.setTint(color);
    return tile;
  };
}

