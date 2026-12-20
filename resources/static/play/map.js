// Wayfarer 2D client prototype: a walkable Cindergard region map.
// Reads state from /api/game and sends the same commands as the classic UI.
(async function(){
const W=900,H=680;
// ---------- Echoes: what you did shows up in the towns ----------
// Each entry: [flag test, who, line]. "+Name" entries add a new resident with that line.
const has=f=>(game.claimed||[]).includes(f),choiceIs=c=>has('story:verdict:'+c),cleared=a=>(game.cleared||[]).includes(a);
const ECHOES={
  capital:[
    [()=>choiceIs('reveal'),'Old Wick','The inquiry posts new names on the barracks door every morning. Half the old houses have locked their gates.'],
    [()=>choiceIs('protect'),'Old Wick','Sealed letters, late riders at the barracks. Something is being kept quiet. You would know, would you not?'],
    [()=>has('story:verdict:reveal')||has('story:verdict:protect'),'+Cedric Ashford',()=>has('rival:won:3')?'I have no house now, only the company. It is lighter than I expected.':choiceIs('reveal')?'My father\u2019s seal is in the inquiry\u2019s hands. I gave it to them myself.':'You kept the order sealed. I will not waste the time you bought me.'],
    [()=>cleared('WHISPERING_WOODS'),'Tilda','The grain wagons come through again. Bread is half the price it was in spring.'],
    [()=>cleared('DRAGONS_SPIRE'),'Mira','Dragonbane! The children made a paper dragon and made me lose to it, twice.'],
    [()=>cleared('DRAGONS_SPIRE'),'Sister Oona',()=>'The Lantern burns for the living now, not for the missing. Thank you, '+(game.player.name||'friend')+'.']],
  hearthglen:[
    [()=>has('route:clear:0'),'Farmer Brisk','The wagons came through! Odo has flour again, and so do I.'],
    [()=>choiceIs('reveal'),'Farmer Brisk','A crier read the Ashford seal aloud in the square. Folk here cheered louder than at harvest.'],
    [()=>choiceIs('protect'),'Farmer Brisk','Strange. Not one word about that noble seal you found. Quiet as a grave.'],
    [()=>has('side:done:lost_patrol'),'+Watchman Edda','Dunmore says you carried our badges home. Edda Vane, Cindergard Watch. I want my coat back from that scarecrow.'],
    [()=>cleared('WHISPERING_WOODS'),'+Returned watchman','The signal fires burn on the Hollow Reach again. I lit the first one myself.']],
  stonefang:[
    [()=>has('side:done:night_shift'),'+Young Ash Tolliver','Mum keeps wrapping me in that blanket. I am nineteen. Thank you for bringing our tags up.'],
    [()=>has('side:done:drums_deep'),'Miner Hale','The drums are quiet. First full night of sleep in a month.'],
    [()=>choiceIs('reveal'),'Miner Hale','We will testify, every one of us. Let them hear it in the open court.'],
    [()=>choiceIs('protect'),'Miner Hale','Rowan says to keep quiet about the order. I do not like secrets, but I trust you.'],
    [()=>cleared('STONEFANG_CAVES'),'Tuck the Runner','The whole mountain road is open. I run twice the messages for the same pay. Worth it.']],
  lanternfall:[
    [()=>has('side:done:lantern_names'),'+A lantern spirit','My name is written on my lamp now. I can rest when I choose.'],
    [()=>has('side:done:quiet_dead'),'Whispering Ned','The restless ones are quiet. They only wanted someone to listen, and you did.'],
    [()=>cleared('FORGOTTEN_RUINS'),'Whispering Ned','The bells agree now. All of them. Midnight is midnight again.']],
  ashwatch:[
    [()=>has('side:done:wishing_stones'),'+Refugee child','Tam found my stone! It had my name on it and everything.'],
    [()=>cleared('DRAGONS_SPIRE'),'Veteran Kol','Ashwing is gone and the stair is quiet. I might climb it again, just to look.'],
    [()=>cleared('DRAGONS_SPIRE'),'Refugee Tam','Some of us walk home tomorrow. Hearthglen first, if the road holds. It will.']]
};
const introKey=()=>'wf-intro-'+(game.player.name||'x');
const echoesFor=scope=>(ECHOES[scope]||[]).filter(e=>{try{return e[0]();}catch(x){return false;}}).map(e=>[e[1],typeof e[2]==='function'?e[2]():e[2]]);
const echoLines=(scope,name)=>echoesFor(scope).filter(e=>e[0]===name).map(e=>e[1]).reverse();
const echoFolk=scope=>{const m=new Map();echoesFor(scope).filter(e=>e[0].startsWith('+')).forEach(e=>{const n=e[0].slice(1);m.set(n,[...(m.get(n)||[]),e[1]]);});return [...m].map(([n,l])=>[n,l]);};

// The canvas matches the window shape: 900-wide designs are centred, side areas are filled with scenery.
const calcCW=()=>{const el=document.getElementById('game'),w=el?el.clientWidth:0,h=el?el.clientHeight:0,r=(w>300&&h>200)?w/h:innerWidth/Math.max(400,innerHeight-(document.fullscreenElement?0:60));return Math.max(W,Math.min(2200,Math.round(850*r/2)*2));};let CW=calcCW(),OFFX=(CW-W)/2;window.CW=CW;window.OFFX=OFFX; // same aspect as kingdom-map.svg so node percentages line up
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let csrf,game;
async function api(path,body){
  const headers={};if(body!==undefined){headers[csrf.headerName]=csrf.token;headers['Content-Type']='application/json';}
  let res;const send=()=>fetch(path,{method:body===undefined?'GET':'POST',headers,body:body===undefined?undefined:JSON.stringify(path==='/api/coop/move'?body:{...body,generation:game?.generation||0}),credentials:'same-origin',cache:'no-store'});
  try{res=await send();}catch(err){ // network blip or the free server waking up. Only reads are retried: a repeated POST could act twice.
    if(body!==undefined)throw new Error('Cannot reach the server right now (it may be waking up). Your last action may not have gone through; check and try again.');
    await new Promise(r=>setTimeout(r,1500));try{res=await send();}catch(err2){throw new Error('Cannot reach the server right now (it may be waking up). Wait a few seconds and try again.');}}
  const text=res.status===204?'':await res.text();let data=null;try{data=JSON.parse(text);}catch{}
  if(res.status===403&&body!==undefined&&!api.retry&&path!=='/api/csrf'){api.retry=true;try{csrf=await api('/api/csrf');return await api(path,body);}finally{api.retry=false;}}
  if(!res.ok){const e=new Error(data?.error||(res.status===401?'You were signed out. Reload the page to sign in again.':res.status===403?'The session expired. Try that again.':res.status===429?'Too many requests. Wait a moment.':'The server hit a problem ('+res.status+'). Try again in a moment.'));e.status=res.status;throw e;}
  return data;
}
function flash(t){const m=$('msg');m.textContent=t;m.style.display='block';clearTimeout(flash.t);flash.t=setTimeout(()=>m.style.display='none',4000);}
csrf=await api('/api/csrf');
const me=await api('/api/me');
let bootScene=null;
if(!me.signedIn)bootScene='title';
else{$('who').textContent=me.username;try{game=await api('/api/game');}catch(e){game=null;}if(!game||!game.player)bootScene='create';}
if(bootScene)game={player:{name:'',type:'WARRIOR',level:1,health:1,maxHealth:1,resource:0,maxResource:0,coins:0,potions:0},regions:[],routes:[],gathering:[],mode:'TOWN',generation:game?.generation??0};

const timberline = () => game.routes?.find(route => route.index === 0);
const timberlineRestored = () => !!timberline()?.complete;

function nextQuest(){
  const story=game.story;
  if(game.storyDecision?.available)
    return {label:'Decide Cedric’s sealed order',town:'capital',place:'barracks',node:'CAPITAL',detail:game.storyDecision.title};
  if(story && (['brief','accept'].includes(story.action)||String(story.action).startsWith('report')))
    return {label:String(story.action).startsWith('report')?'Report to Captain Elin':'Speak to Captain Elin',town:'capital',place:'barracks',node:'CAPITAL',detail:story.text};
  const ready=(game.sideStories||[]).find(q=>q.accepted&&!q.complete&&q.progress>=q.amount);
  if(ready){const vid=Object.keys(VILLAGES).find(k=>VILLAGES[k].name===ready.village)||'hearthglen';return {label:'Return to '+ready.giver+' in '+ready.village,town:vid,place:'velder',node:'V_'+vid,detail:ready.title};}
  if(game.gearAdvice&&(game.player?.level||1)>=3)return {label:/Equip it/.test(game.gearAdvice)?'Equip your new gear':'Upgrade your gear',town:'capital',place:'forge',node:'CAPITAL',detail:game.gearAdvice};
  const route=game.routes?.find(r=>r.unlocked&&!r.complete);
  if(!route){const pg=game.postGame;if(pg?.unlocked&&pg.left>0&&[...(pg.bounties||[]),...(pg.rematches||[])].some(b=>!b.done))return {label:'Take a bounty at the Noticeboard',town:'capital',place:'board',node:'CAPITAL',detail:'Bounties and boss rematches for the Dragonbane.'};return null;}
  if(route.index===0)return {label:'Find Elder Marl in Hearthglen',town:'hearthglen',place:'velder',node:'V_hearthglen',detail:route.mission};
  return {label:route.name,node:route.area,detail:route.mission};
}

// Node layout matches the classic atlas percentages.
const regionPos=[[14.4,28],[47.8,19],[81,28],[90,56]];
const gatherPos=[[14.4,86.8],[50,88],[85.5,86.8]],gatherNames=['Foraging woods','Mining grounds','Fishing island'];
const WORLD_SCALE=19,WORLD_COLS=360,WORLD_ROWS=285;
const WORLD_TILE_PIXELS=8, FOG_SCALE=8, FOG_RADIUS=56;
let questsVisible=true;
try{questsVisible=localStorage.getItem('wf-quest-tracker')!=='off';}catch(e){}

// Survey sites are fixed landmarks, with paths from the nearest kingdom road.
const SURVEY_SITES=[
  ['northwatch',.34,.13,'Northwatch Signal Tower','watch','Three braziers once passed warnings from Stonefang to the capital. The middle brazier still holds fresh pine pitch.'],
  ['limekilns',.71,.15,'Whitechalk Limekilns','kiln','The masons fed limestone into these kilns to make mortar for Cindergard. A tally scratched into the wall counts forty cartloads.'],
  ['widow-wood',.12,.40,'Woodcutters’ Winter Camp','camp','The cutters stacked wood here before the first frost. Their shelter faces away from the wind, toward Hearthglen.'],
  ['royal-orchard',.37,.47,'Crown Orchard','orchard','Old grafting tags mark the pear trees. The finest fruit went to the palace and the windfalls went into cider at Hearthglen.'],
  ['reed-station',.64,.57,'South Road Courier Station','camp','Couriers changed horses here before riding east. A worn peg still holds the board for messages that could wait until morning.'],
  ['silt-chapel',.24,.75,'Chapel of the High Water','shrine','The chapel steps stand above the spring floods. Reed cutters still leave a lamp here to guide boats home at dusk.'],
  ['fallen-aqueduct',.46,.73,'Broken Aqueduct','ruin','Water once ran from the foothills to the royal gardens. The broken arches now shelter swallows and shepherds.'],
  ['eel-weir',.72,.83,'Eel Weir','weir','The willow traps funnel eels into baskets. The catch helped feed the capital through the last winter siege.'],
  ['ember-yard',.93,.73,'Emberbreak Watch Yard','watch','Ashwatch keeps a second watch here when the wind comes from the Spire. The braziers stand in stone trays so a stray ember cannot reach the grass.']
];

const px=([x,y])=>({x:x/100*W,y:y/100*H});
const regionArt={WHISPERING_WOODS:'woods',STONEFANG_CAVES:'caves',FORGOTTEN_RUINS:'ruin',DRAGONS_SPIRE:'spire'},gatherArt=['grove','mine','island'];
const nodes=[{id:'CAPITAL',kind:'capital',art:'capital',label:'Cindergard',...px([50,50]),open:true}];
game.regions.forEach((r,i)=>nodes.push({id:r.id,kind:'region',art:regionArt[r.id]||'woods',label:r.name,region:r,...px(regionPos[i]),open:r.unlocked}));
const VILLAGE_NODES=[];Object.entries({hearthglen:1,stonefang:1,lanternfall:1,ashwatch:1,saltreach:1}).forEach(()=>{});
(()=>{const VV=['hearthglen','stonefang','lanternfall','ashwatch','saltreach'],POS={hearthglen:[24,46],stonefang:[62,12],lanternfall:[68,38],ashwatch:[84,72],saltreach:[34,74]},NM={hearthglen:'Hearthglen',stonefang:'Stonefang Camp',lanternfall:'Lanternfall',ashwatch:'Ashwatch',saltreach:'Saltreach'},RG={hearthglen:'WHISPERING_WOODS',stonefang:'STONEFANG_CAVES',lanternfall:'FORGOTTEN_RUINS',ashwatch:'DRAGONS_SPIRE',saltreach:'STONEFANG_CAVES'};
  VV.forEach(id=>{const r=game.regions.find(x=>x.id===RG[id]);const n={id:'V_'+id,vid:id,kind:'village',art:'village',label:NM[id],...px(POS[id]),open:id==='hearthglen'||!!(r&&r.unlocked)};nodes.push(n);VILLAGE_NODES.push(n);});})();
(game.gathering||[]).forEach((g,i)=>nodes.push({id:g.id,kind:'gather',art:gatherArt[i],label:gatherNames[i],g,...px(gatherPos[i]),open:g.open}));


// ---------- Pixel art (Kenney Tiny Town + Tiny Dungeon, CC0) ----------
const hashStr=s=>[...String(s)].reduce((a,c)=>a+c.charCodeAt(0),0);
const HERO_FRAME={WARRIOR:96,MAGE:84,CLERIC:99,ROGUE:111};
const FOLK_FRAMES=[85,88,98,100,86,87];
// Dock text must be glanceable: first sentence only, capped. The full story stays in the Journal's story archive.
function shortLine(s,max=95){s=String(s||'').trim();const m=s.match(/^.*?[.!?](\s|$)/);let o=m?m[0].trim():s;if(o.length>max)o=o.slice(0,max-1).replace(/\s+\S*$/,'')+'…';return o;}
// One-time tips teach the game as you meet each idea, then never appear again.
function tipOnce(scene,id,text,pos){
  const key='wf-tip-'+(game.player.name||'x')+'-'+id;try{if(localStorage.getItem(key))return;}catch(e){}
  if(scene.tipBusy){scene.time.delayedCall(2500,()=>{if(scene.sys&&scene.sys.isActive())tipOnce(scene,id,text,pos);});return;}
  try{localStorage.setItem(key,'1');}catch(e){}scene.tipBusy=true;
  const x=pos?pos.x:W/2,y=pos?pos.y:120,wrap=Math.min(520,text.length*9);
  const tx=scene.add.text(x,y,text,{fontFamily:UFONT,fontSize:'16px',color:'#ffe9b0',align:'center',wordWrap:{width:wrap}}).setOrigin(.5).setDepth(951),
    box=scene.add.rectangle(x,y,tx.width+32,tx.height+22,0x1f1826,.94).setStrokeStyle(2,0xe8c060).setDepth(950);
  if(pos&&pos.fixed){box.setScrollFactor(0);tx.setScrollFactor(0);}
  box.setAlpha(0);tx.setAlpha(0);
  scene.tweens.add({targets:[box,tx],alpha:1,duration:300});
  scene.time.delayedCall(7000,()=>scene.tweens.add({targets:[box,tx],alpha:0,duration:600,onComplete:()=>{box.destroy();tx.destroy();scene.tipBusy=false;}}));
}
// Creature journal: remembers every enemy you have met, what it is weak to, and how many you have beaten.
const BEAST_ALL=['Rat','Goblin','Wild Boar','Bandit Scout','Forest Wolf','Alpha Wolf','Cave Spider','Skeleton','Bandit','Orc Grunt','Cave Troll','Orc Chieftain','Skeleton Knight','Wraith','Stone Golem','Dark Cultist','Gargoyle','Lich Acolyte','Wyvern','Frost Elemental','Shadow Knight','Storm Harpy','Ancient Guardian','Ashwing, the Red Wyrm'];
const beastKey=()=>'wf-bestiary-'+(game.player.name||'x');
const beastLoad=()=>{try{return JSON.parse(localStorage.getItem(beastKey()))||{};}catch(e){return {};}};
function beastNote(e,kill){try{const b=beastLoad(),o=b[e.name]||{seen:0,kills:0};if(kill)o.kills++;else{o.seen++;o.level=e.level;o.boss=!!e.boss;o.weak=e.weak||[];o.resists=e.resists||[];}b[e.name]=o;localStorage.setItem(beastKey(),JSON.stringify(b));}catch(err){}}
const ROAD_EVENTS=[
  {id:'merchant',npc:85,title:'A stranded merchant',text:'His cart wheel is cracked and the road is empty. "Please, friend. A hand, or at least a fair price?"',choices:[['help','Help fix the cart'],['haggle','Haggle for his goods'],['ignore','Walk on']]},
  {id:'knight',npc:97,title:'A wounded knight',text:'A knight of the old Watch leans against a tree, her armour dented. "Not dead yet. Spare a drink, or take what you will."',choices:[['aid','Tend her wounds'],['loot','Take her purse'],['leave','Leave her be']]},
  {id:'pup',npc:100,title:'A lost pup',text:'A hunting pup circles your boots and whines, then trots a few steps away and looks back at you.',choices:[['follow','Follow the pup'],['ignore','Ignore it']]},
  {id:'shrine',npc:98,title:'A roadside shrine',text:'A small hearth-shrine, its candle still burning. Someone has been here recently.',choices:[['pray','Say a prayer'],['offer','Leave 10 coins'],['leave','Walk on']]},
  {id:'fork',npc:88,title:'A fork in the path',text:'A scout waves you down. "The safe path is long. The ridge is fast, but the ground there is poor."',choices:[['safe','Take the safe path'],['risky','Take the ridge']]},
  {id:'trap',npc:86,title:'A hunter\'s trap',text:'Half-hidden in the leaves, a snare trap with a broken trigger. You could disarm it, or just spring it.',choices:[['disarm','Disarm it'],['spring','Spring it'],['leave','Step around it']]}
];
const ENEMY_FRAME={rat:120,wolf:123,boar:124,spider:122,orc:112,knight:97,skeleton:121,caster:84,golem:109,elemental:108,winged:120,bandit:110};
function kload(scene){
  if(!scene.textures.exists('kt'))scene.load.spritesheet('kt','/play/art/kenney/town.png',{frameWidth:16,frameHeight:16});
  if(!scene.textures.exists('kd'))scene.load.spritesheet('kd','/play/art/kenney/dungeon.png',{frameWidth:16,frameHeight:16});
}
function kfix(scene){for(const k of ['kt','kd'])if(scene.textures.exists(k))scene.textures.get(k).setFilter(Phaser.Textures.FilterMode.NEAREST);}
const _enter=FX.enter;FX.enter=(s,k,a)=>{kfix(s);return _enter(s,k,a);};
const heroFrame=type=>HERO_FRAME[type]||96;
function heroImg(scene,x,y,size,type){return scene.add.image(x,y,'kd',heroFrame(type||game.player.type)).setDisplaySize(size,size);}
function enemyImg(scene,x,y,kind,size){
  if(kind==='warden')return scene.add.image(x,y,wardenArt(scene)).setDisplaySize(size,size);
  if(kind==='cultist')return scene.add.image(x,y,cultistArt(scene)).setDisplaySize(size,size);
  if(kind==='dragon')return scene.add.image(x,y,'enemy-dragon').setDisplaySize(size*1.5,size*.85);
  return scene.add.image(x,y,'kd',ENEMY_FRAME[kind]??110).setDisplaySize(size,size);
}


// ---------- In-canvas dialogue box + menu (Pokemon style). Mirrors the hidden #panel DOM. ----------
const DOCK=170,UFONT="'Palatino Linotype','Book Antiqua',Palatino,Georgia,serif";
class UIScene extends Phaser.Scene{
  constructor(){super('ui');}
  create(){
    worldIcons(this);
    this.entries=[];this.cursor=0;this.sig='';this.typing=false;this.body='';this.hint='';
    this.layer=this.add.container(OFFX,0).setDepth(1000);
    this.mo=new MutationObserver(()=>{clearTimeout(this.q);this.q=setTimeout(()=>this.rebuild(),0);});
    this.mo.observe($('panel'),{childList:true,subtree:true,attributes:true,attributeFilter:['disabled'],characterData:true});
    this.registry.events.on('changedata',(p,k)=>{if(k==='menuOK')this.mb.setVisible(!!this.registry.get('menuOK'));if(k==='hint'||k==='closable'||k==='noNav'){this.sig='';this.rebuild();}});
    const mb=this.add.container(OFFX+W-98,H-42).setDepth(1001),mg=this.add.graphics();mg.fillStyle(0x3b2a1e,1).fillRoundedRect(0,0,88,34,8).fillStyle(0xf6efdc,1).fillRoundedRect(3,3,82,28,6);
    mb.add([mg,this.add.text(44,17,'☰ Menu',{fontFamily:UFONT,fontSize:'16px',fontStyle:'bold',color:'#3b2a1e'}).setOrigin(.5)]);
    mb.setSize(88,34).setInteractive(new Phaser.Geom.Rectangle(0,0,88,34),Phaser.Geom.Rectangle.Contains).on('pointerdown',()=>{FX.sfx('click');this.game.events.emit('uiMenu');}).on('pointerover',()=>mb.setScale(1.05)).on('pointerout',()=>mb.setScale(1));
    mb.setVisible(false);this.mb=mb;
    const small=(x,label,fn)=>{const c=this.add.container(x,H-42).setDepth(1001),g=this.add.graphics();g.fillStyle(0x3b2a1e,1).fillRoundedRect(0,0,38,34,8).fillStyle(0xf6efdc,1).fillRoundedRect(3,3,32,28,6);
      c.add([g,this.add.text(19,17,label,{fontFamily:UFONT,fontSize:'18px',fontStyle:'bold',color:'#3b2a1e'}).setOrigin(.5)]);
      c.setSize(38,34).setInteractive(new Phaser.Geom.Rectangle(0,0,38,34),Phaser.Geom.Rectangle.Contains).on('pointerdown',()=>{FX.sfx('click');fn();}).on('pointerover',()=>c.setScale(1.08)).on('pointerout',()=>c.setScale(1));return c;};
    small(OFFX+W-142,'⛶',()=>this.toggleFull());small(OFFX+W-186,'?',()=>this.showHelp());
    if(window.__wfKeyH)window.removeEventListener('keydown',window.__wfKeyH);
    window.__wfKeyH=e=>{if(e.target&&/^(INPUT|TEXTAREA)$/.test(e.target.tagName))return;this.onKey(e);};window.addEventListener('keydown',window.__wfKeyH);
    this._paste=e=>{const f=this.entries[this.cursor];if(!f||f.type!=='field')return;const s=((e.clipboardData&&e.clipboardData.getData('text'))||'').replace(/[^\x20-\x7e]/g,'').slice(0,+f.el.maxLength>0?+f.el.maxLength:40);if(s){f.el.value=(f.el.value+s).slice(0,+f.el.maxLength>0?+f.el.maxLength:40);this.draw();}e.preventDefault();};
    window.addEventListener('paste',this._paste);this.events.once('shutdown',()=>window.removeEventListener('paste',this._paste));
    this.time.addEvent({delay:500,loop:true,callback:()=>{const f=this.entries[this.cursor];if(f&&f.type==='field')this.draw();}});
    this.input.keyboard.addCapture('SPACE,UP,DOWN,LEFT,RIGHT');
    this.time.addEvent({delay:1000,loop:true,callback:()=>{if(!this.entries.length&&!this.body)this.rebuild(true);}});
    this.rebuild();
  }
  read(){
    const p=$('panel'),clone=p.cloneNode(true),entries=[];
    p.querySelectorAll('button,input').forEach(el=>{
      if(el.tagName==='BUTTON')entries.push({type:'btn',el,label:el.textContent.replace(/\s+/g,' ').trim(),disabled:el.disabled,desc:el.getAttribute('data-desc')||''});
      else entries.push({type:'field',el,label:el.getAttribute('data-label')||'Code'});});
    clone.querySelectorAll('button,input').forEach(e=>e.remove());
    const h=clone.querySelector('h2,h3');let title='';if(h){title=h.textContent.replace(/\s+/g,' ').trim();h.remove();}
    clone.querySelectorAll('br,p,div,li').forEach(e=>e.insertAdjacentText('beforebegin','\n'));
    const body=clone.textContent.split('\n').map(s=>s.replace(/\s+/g,' ').trim()).filter(Boolean).join('\n');
    const nm=game&&game.player?game.player.name:'you';
    return {title,body:(!title&&!body&&entries.length)?'What will '+nm+' do?':body,entries};
  }
  async quickPotion(){
    if(this.drinking)return;this.drinking=true;
    try{if(!game.player.potions){flash('No potions. Nell sells them in town.');return;}if(game.player.health>=game.player.maxHealth){flash('You are already at full health.');return;}
      game=await api('/api/command',{version:game.version,action:'drink',value:''});FX.sfx('heal');flash('You drink a potion. HP '+game.player.health+'/'+game.player.maxHealth);}
    catch(e){flash(e.message);}finally{this.drinking=false;}
  }
  rebuild(force){
    const m=this.read();
    if(this.registry.get('closable')&&(m.entries.length||m.title||m.body))m.entries.push({type:'close',label:'Close',disabled:false});
    const sig=m.title+'|'+m.body+'|'+m.entries.map(e=>e.label+e.disabled).join(',')+'|'+(this.registry.get('hint')||'')+'|'+(this.typing?'T':'');
    if(!force&&sig===this.sig)return;this.sig=sig;
    const sameMenu=m.title===this.title && m.entries[0]?.el?.id===this.entries[0]?.el?.id;
    if(!sameMenu)this.cursor=0;
    this.entries=m.entries;this.title=m.title;
    this.body=m.body;
    this.cursor=Math.min(this.cursor,Math.max(0,this.entries.length-1));
    this.draw();
  }
  draw(){
    this.layer.removeAll(true);
    const y0=H+6,h=DOCK-12,L=this.layer,add=o=>{L.add(o);return o;};
    const GOLD=0xd9a441,GOLDS='#ffd98a',CREAM='#f3e6d3',MUTED='#a89a86';
    const g=add(this.add.graphics());
    const text=(x,y,s,size,color,bold,o={})=>add(this.add.text(x,y,s,{fontFamily:UFONT,fontSize:size+'px',fontStyle:bold?'bold':'normal',color,...o}));
    g.fillGradientStyle(0x0d0910,0x0d0910,0x1a1320,0x1a1320,1).fillRect(-OFFX,H,CW,DOCK);
    const panel=(x,y,w,hh)=>{
      g.fillStyle(0x000000,.35).fillRoundedRect(x+2,y+4,w,hh,14);
      g.fillStyle(0x1f1826,.98).fillRoundedRect(x,y,w,hh,14);
      g.lineStyle(3,GOLD,1).strokeRoundedRect(x,y,w,hh,14);
      g.lineStyle(1,0x6b4f3a,1).strokeRoundedRect(x+5,y+5,w-10,hh-10,10);
      [[x+10,y+10],[x+w-10,y+10],[x+10,y+hh-10],[x+w-10,y+hh-10]].forEach(([a,b])=>g.fillStyle(GOLD,1).fillCircle(a,b,2.5));
    };
    const chip=(x,y,s,label)=>{const w=s.length*8+16;g.fillStyle(0x3a2e44,1).fillRoundedRect(x,y,w,20,5);g.lineStyle(1,0x8a7a5a,1).strokeRoundedRect(x,y,w,20,5);
      text(x+w/2,y+10,s,12,CREAM,true).setOrigin(.5);const t=text(x+w+5,y+3,label,12,MUTED,false);return x+w+t.width+18;};
    const hint=this.registry.get('hint')||'';
    if(!this.entries.length&&!this.body){
      const pl=game&&game.player;
      panel(10,y0,W-20,h);
      if(pl){
        text(34,y0+16,pl.name+'  ·  '+String(pl.type||'').toLowerCase()+'  ·  Lv '+pl.level,20,GOLDS,true);
        add(this.add.image(W-262,y0+28,'atlas-coin').setScale(2.3));
        text(W-248,y0+17,pl.coins+' coins',17,CREAM,false);
        add(this.add.image(W-138,y0+28,'atlas-potion').setScale(2.3));
        text(W-124,y0+17,pl.potions+' potions',17,CREAM,false);
        const bar=(x,yy,w,v,mx,c1,c2,lab)=>{g.fillStyle(0x0d0a10,1).fillRoundedRect(x,yy,w,20,6);
          const fw=Math.max(0,(w-4)*Math.min(1,v/Math.max(1,mx)));if(fw>0)g.fillGradientStyle(c1,c1,c2,c2,1).fillRect(x+2,yy+2,fw,16);
          g.lineStyle(2,0x6b4f3a,1).strokeRoundedRect(x,yy,w,20,6);text(x+w/2,yy+10,lab,12,'#ffffff',true,{stroke:'#000',strokeThickness:3}).setOrigin(.5);};
        bar(34,y0+52,300,pl.health,pl.maxHealth,0x6fd06a,0x2f8a3a,'HP '+pl.health+' / '+pl.maxHealth);
        bar(350,y0+52,230,pl.resource,pl.maxResource,0x6aa6ff,0x2f55b0,'Resource '+pl.resource+' / '+pl.maxResource);
      }
      if(hint){
        g.fillStyle(0x6b3f22,1).fillRoundedRect(30,y0+84,W-60,28,8);g.lineStyle(2,GOLD,1).strokeRoundedRect(30,y0+84,W-60,28,8);
        text(44,y0+88,'▶  Enter  ·  '+hint,16,GOLDS,true);
      }else text(34,y0+88,'Nothing nearby. Walk up to a building, a person or a ✦ glint.',15,MUTED,false);
      let kx=34;[['WASD','move'],['Enter','use'],['M','map'],['J','quests'],['Esc','menu'],['H','help']].forEach(([k,l])=>{kx=chip(kx,y0+122,k,l);});
      if(hint){const z=add(this.add.zone(0,H,W,DOCK).setOrigin(0).setInteractive({useHandCursor:true}));z.on('pointerdown',()=>this.game.events.emit('uiInteract'));}
      return;
    }
    const hasMenu=this.entries.length>0;
    const compact=this.scene.isActive('combat')||this.registry.get('noNav');
    const menuY=H-(compact?43:103),menuH=H+DOCK-menuY-8;
    const layout=this.layout(),{cols,x0,paged,rows,pageSize}=layout;
    const page=Math.floor(this.cursor/pageSize),pages=Math.ceil(this.entries.length/pageSize);
    const tw=hasMenu?x0-66:W-88;
    panel(10,menuY,W-20,menuH);
    const title=this.title?text(37,menuY+20,this.title,25,GOLDS,true,{wordWrap:{width:tw}}):null;
    const bodyY=menuY+(title?title.height+32:26);
    const selected=this.entries[this.cursor];
    const hintText=selected?.desc||(selected?.type==='field'?'Type or paste here. Press Tab to move on.':'');
    const body=text(37,bodyY,this.body,17,CREAM,false,{
      wordWrap:{width:tw},lineSpacing:4,maxLines:hintText?(compact?2:4):compact?5:8
    });
    if(hintText)text(37,bodyY+body.height+12,hintText,15,'#e8b880',false,{
      wordWrap:{width:tw},maxLines:compact?3:4,lineSpacing:3
    });
    if(!hasMenu)return;

    const cw=Math.floor((W-x0-28)/cols),ch=Math.floor((menuH-32)/4);
    const panelX=x0-10;
    g.fillStyle(0x130e19,1).fillRoundedRect(panelX,menuY+13,W-panelX-19,menuH-26,11);
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
      const idx=page*pageSize+r*cols+c,e=this.entries[idx];
      if(!e)continue;
      const x=x0+c*cw,yy=menuY+17+r*ch,sel=idx===this.cursor,bw=cw-8,bh=ch-7;
      g.fillStyle(e.disabled?0x201a25:sel?0x68432d:0x35293e,1).fillRoundedRect(x,yy,bw,bh,9);
      g.lineStyle(sel?2:1,sel?GOLD:0x5a4762,1).strokeRoundedRect(x,yy,bw,bh,9);
      const keyed=this.registry.get('coHotbar');
      const visibleIndex=idx-page*pageSize+1;
      const shortcut=keyed?e.el?.dataset.coKey:visibleIndex<=9?String(visibleIndex):null;
      if(shortcut){
        g.fillStyle(sel?GOLD:0x594461,1).fillCircle(x+18,yy+bh/2,10);
        text(x+18,yy+bh/2,shortcut,13,sel?'#2a1608':'#ead9c5',true).setOrigin(.5);
      }
      let label=e.label;
      if(e.type==='field'){
        const value=e.el.type==='password'?'•'.repeat(e.el.value.length):e.el.value;
        label=e.label+(value?' · '+value:'')+(sel&&Math.floor(Date.now()/500)%2===0?' |':'');
      }
      const padding=shortcut?35:13;
      text(x+padding,yy+bh/2,label,cols===3?16:17,e.disabled?'#9b899e':sel?GOLDS:CREAM,sel,
        {wordWrap:{width:bw-padding-10, useAdvanced:true},maxLines:2,lineSpacing:2}).setOrigin(0,.5);
      const z=add(this.add.zone(x,yy,bw,bh).setOrigin(0).setInteractive({useHandCursor:true}));
      z.on('pointerover',()=>{if(this.cursor!==idx){this.cursor=idx;this.draw();}});
      z.on('pointerdown',()=>this.choose(idx));
    }
    if(paged){
      const yy=menuY+17+3*ch;
      const nav=(x,label,delta)=>{
        const enabled=page+delta>=0&&page+delta<pages;
        g.fillStyle(enabled?0x45344d:0x251e2e,1).fillRoundedRect(x,yy,116,ch-7,8);
        text(x+58,yy+(ch-7)/2,label,16,enabled?GOLDS:MUTED,true).setOrigin(.5);
        if(enabled){
          const button=add(this.add.zone(x,yy,116,ch-7).setOrigin(0).setInteractive({useHandCursor:true}));
          button.on('pointerdown',()=>this.turnPage(delta));
        }
      };
      nav(x0,'‹ Previous',-1);
      nav(W-146,'Next ›',1);
      text((x0+W-30)/2,yy+(ch-7)/2,'Page '+(page+1)+' / '+pages,15,CREAM,false).setOrigin(.5);
    }
  }
  turnPage(delta){
    const {paged,pageSize}=this.layout();
    if(!paged)return;
    const page=Math.floor(this.cursor/pageSize)+delta;
    if(page<0||page*pageSize>=this.entries.length)return;
    this.cursor=page*pageSize;
    this.draw();
  }
  layout(){
    const short=this.entries.every(entry=>entry.type!=='field'&&entry.label.length<=24);
    const cols=short&&this.entries.length>8?3:2;
    const paged=this.entries.length>cols*4,rows=paged?3:4;
    return {cols,x0:312,paged,rows,pageSize:cols*rows};
  }
  choose(i){
    const e=this.entries[i];if(!e)return;
    if(e.disabled){FX.sfx('deny');return;}
    if(e.type==='close'){FX.sfx('click');this.game.events.emit('uiClose');return;}
    if(e.type==='field'){this.cursor=i;this.draw();return;}
    FX.sfx('click');e.el.click();
  }
  toggleFull(){try{const d=document,el=d.documentElement,on=d.fullscreenElement||d.webkitFullscreenElement;
    // whole page goes fullscreen (works in Safari too); the header hides and the game refits to the real area
    if(on)(d.exitFullscreen||d.webkitExitFullscreen).call(d);else(el.requestFullscreen||el.webkitRequestFullscreen).call(el);}catch(e){flash('Full screen is not available in this browser.');}}
  showHelp(){
    if(this.help){this.help.destroy();this.help=null;return;}
    const c=this.help=this.add.container(OFFX,0).setDepth(2000),g=this.add.graphics();
    g.fillStyle(0x000000,.72).fillRect(-OFFX,0,CW,H+DOCK).fillStyle(0x3b2a1e,1).fillRoundedRect(70,40,W-140,H+DOCK-80,14).fillStyle(0xf6efdc,1).fillRoundedRect(76,46,W-152,H+DOCK-92,11);
    const rows=[['HOW TO PLAY',''],['Move','Arrow keys or WASD, or click on the ground to walk there'],['World map','Press M or click the minimap. Set a waypoint and walk there, or fast travel to places you have already visited'],['Talk / use','Press Enter (or E) when the prompt at the bottom shows something nearby, or click the prompt'],['Menu','Esc or M, or click the ☰ Menu button. Pack, journal, build, forge, guild and more'],['Inside a menu','Arrows or WASD move the ▶ cursor. Enter or Z picks. Esc or X goes back. Number keys 1-9 pick quickly'],['Typing','On a text box press Enter, type, then Enter again'],['Fullscreen','F key, or the ⛶ button'],['This help','H key, or the ? button'],['In dungeons','Arrow keys walk and jump (Up). Number keys choose actions. Red ▼ shows who the boss targets'],['Goal','Explore the kingdom, glint spots (✦) hold secrets. Region monsters chase you. Gather, craft, clear regions, face Ashwing'],['','Press any key or click to close']];
    let y=72;rows.forEach(([a,b],i)=>{
      c.add(this.add.text(110,y,a,{fontFamily:UFONT,fontSize:i===0?'26px':'17px',fontStyle:'bold',color:i===0?'#a8421e':'#a8421e'}));
      if(b)c.add(this.add.text(290,y+1,b,{fontFamily:UFONT,fontSize:'15px',color:'#3b2a1e',wordWrap:{width:W-370},lineSpacing:3}));
      y+=i===0?52:(b.length>70?62:46);});
    c.add(g);g.setDepth(-1);c.sendToBack(g);
    const z=this.add.zone(-OFFX,0,CW,H+DOCK).setOrigin(0).setInteractive();z.on('pointerdown',()=>this.showHelp());c.add(z);
  }
  onKey(ev){
    const k=ev.key;
    if(this.help){this.showHelp();return;}
    const fe=this.entries[this.cursor];
    // a held key must not keep firing actions (it made fights auto-swing); only text fields and menu navigation may repeat
    if(ev.repeat&&!(fe&&fe.type==='field')&&!/^(Arrow|[wasdWASD]$)/.test(k))return;
    if(k==='PageUp'||k==='PageDown'){ev.preventDefault();this.turnPage(k==='PageUp'?-1:1);return;}
    if(fe&&fe.type==='field'){
      const n=this.entries.length;
      if(k==='Enter'){const nx=this.entries[this.cursor+1];this.cursor=Math.min(n-1,this.cursor+1);this.draw();if(nx&&nx.type!=='field')this.choose(this.cursor);return;}
      if(k==='Tab'){ev.preventDefault&&ev.preventDefault();this.cursor=ev.shiftKey?Math.max(0,this.cursor-1):Math.min(n-1,this.cursor+1);this.draw();return;}
      if(k==='ArrowDown'){this.cursor=Math.min(n-1,this.cursor+1);this.draw();return;}
      if(k==='ArrowUp'){this.cursor=Math.max(0,this.cursor-1);this.draw();return;}
      if(k==='Escape'){const ci=this.entries.findIndex(e=>e.type==='close');if(ci>=0)this.choose(ci);return;}
      if(k==='Backspace'){fe.el.value=fe.el.value.slice(0,-1);FX.sfx('click');this.draw();return;}
      if(k.length===1&&!ev.ctrlKey&&!ev.metaKey&&/^[\x20-\x7e]$/.test(k)&&fe.el.value.length<(+fe.el.maxLength>0?+fe.el.maxLength:40)){fe.el.value+=(fe.el.id==='t-code'?k.toLowerCase():k);this.draw();}
      return;
    }
    if((k==='j'||k==='J')&&!ev.ctrlKey&&!ev.metaKey){
      questsVisible=!questsVisible;
      try{localStorage.setItem('wf-quest-tracker',questsVisible?'on':'off');}catch(e){}
      this.game.events.emit('questTracker',questsVisible);
      return;
    }
    if(k==='f'||k==='F'){this.toggleFull();return;}
    if(k==='h'||k==='H'||k==='?'){this.showHelp();return;}
    if(/^[1-9]$/.test(k) && this.registry.get('coHotbar')){
      const button=$('panel').querySelector('[data-co-key="'+k+'"]');
      if(button && !button.disabled){FX.sfx('click');button.click();}
      return;
    }
    const noNav=this.registry.get('noNav'),has=this.entries.length>0;
    if(has){
      const cols=this.layout().cols,n=this.entries.length;
      if(!noNav){
        if(k==='ArrowDown'||k==='s'||k==='S'){this.cursor=Math.min(n-1,this.cursor+cols);this.draw();return;}
        if(k==='ArrowUp'||k==='w'||k==='W'){this.cursor=Math.max(0,this.cursor-cols);this.draw();return;}
        if(k==='ArrowRight'||k==='d'||k==='D'){this.cursor=Math.min(n-1,this.cursor+1);this.draw();return;}
        if(k==='ArrowLeft'||k==='a'||k==='A'){this.cursor=Math.max(0,this.cursor-1);this.draw();return;}
      }
      if(k==='Enter'||(k===' '&&!noNav)||k==='z'||k==='Z'){this.choose(this.cursor);return;}
      if(/^[1-9]$/.test(k)){
        const size=this.layout().pageSize,offset=+k-1;
        const i=Math.floor(this.cursor/size)*size+offset;
        if(offset<size&&i<n){this.cursor=i;this.choose(i);}
        return;
      }
      if(k==='Escape'||k==='x'||k==='X'){const ci=this.entries.findIndex(e=>e.type==='close');if(ci>=0)this.choose(ci);return;}
    }else{
      if(k==='Enter'||k==='z'||k==='Z'||k==='e'||k==='E')this.game.events.emit('uiInteract');
      if(k==='Escape')this.game.events.emit('uiMenu');
      else if(k==='m'||k==='M')this.game.events.emit('uiMap');
      else if(k==='q'||k==='Q')this.quickPotion();
    }
  }
}

// Shared by the walkable scenes: a panel opens only when the player presses Enter near something, and freezes walking.
function setupInteract(scene,onOpen,onMenu){
  $('panel').innerHTML='';scene.open=false;scene.registry.set('menuOK',true);scene.registry.set('noNav',false);scene.registry.set('closable',false);scene.registry.set('hint','');
  const ev=scene.game.events;
  const interact=()=>{if(scene.open||!scene.scene.isActive())return;onOpen();};
  const menu=()=>{if(scene.open||!scene.scene.isActive())return;scene.open=true;scene.registry.set('closable',true);onMenu();};
  const close=()=>{if(!scene.scene.isActive())return;scene.open=false;scene.registry.set('closable',false);$('panel').innerHTML='';scene.refreshHint&&scene.refreshHint();};
  ev.on('uiInteract',interact);ev.on('uiMenu',menu);ev.on('uiClose',close);
  const journal=()=>{if(scene.scene.isActive()&&!scene.open){scene.openNow();showScreen(scene,'journal');}};
  ev.on('uiJournal',journal);
  scene.events.once('shutdown',()=>ev.off('uiJournal',journal));
  scene.events.once('shutdown',()=>{ev.off('uiInteract',interact);ev.off('uiMenu',menu);ev.off('uiClose',close);scene.registry.set('hint','');scene.registry.set('closable',false);scene.registry.set('noNav',false);scene.registry.set('menuOK',false);$('panel').innerHTML='';});
  scene.openNow=()=>{scene.open=true;scene.registry.set('closable',true);};
}


async function rawPost(path,obj,form){
  const c=await (await fetch('/api/csrf',{credentials:'same-origin'})).json();
  const res=await fetch(path,{method:'POST',credentials:'same-origin',headers:{[c.headerName]:c.token,'Content-Type':form?'application/x-www-form-urlencoded':'application/json'},body:form?new URLSearchParams(obj):JSON.stringify(obj)});
  const text=await res.text();let data=null;try{data=JSON.parse(text);}catch{}
  if(!res.ok)throw new Error((data&&data.error)||'That did not work. Check your name and password.');
  return data;
}
// Title screen: sign in or create an account, right inside the game.
class TitleScene extends Phaser.Scene{
  constructor(){super('title');}
  preload(){kload(this);this.load.svg('cloud','/play/art/cloud.svg',{width:320,height:120});}
  create(){
    FX.enter(this,'map','fireflies');
    worldIcons(this);
    const S=48,tile=(x,y,f,d=1)=>this.add.image(x*S,y*S,'kt',f).setOrigin(0).setScale(3).setDepth(d);
    this.add.rectangle(W/2,H/2,CW,H,0x1b2a45);this.add.rectangle(W/2,H*.55,CW,H*.5,0x2a3c5e,.8);
    for(let i=0;i<40;i++)this.add.circle(Phaser.Math.Between(-OFFX,W+OFFX),Phaser.Math.Between(0,300),Phaser.Math.Between(1,2),0xffffff,Phaser.Math.FloatBetween(.3,.9));
    const moon=this.add.circle(740,110,46,0xfff2c0,.95);this.tweens.add({targets:moon,scale:{from:1,to:1.05},yoyo:true,repeat:-1,duration:2500});
    const ex=Math.ceil(OFFX/S);for(let x=-ex;x<19+ex;x++){tile(x,10,0,0);tile(x,11,0,0);tile(x,12,0,0);tile(x,13,0,0);tile(x,14,0,0);}
    [[1,6,'red'],[6,7,'grey'],[11,6,'red'],[15,7,'grey']].forEach(([x,y,c])=>{const roof=c==='red'?[[52,53,54,55],[64,65,66,67]]:[[48,49,50,51],[60,61,62,63]],wall=c==='red'?[[72,73,73,75],[84,85,84,86]]:[[76,77,77,79],[88,89,88,91]];
      [...roof,...wall].forEach((row,ry)=>row.forEach((f,rx)=>tile(x+rx,y+ry,f,2).setTint(0x8f9cc8)));});
    [[0,9],[5,9],[10,9],[14,9],[18,9]].forEach(([x,y],i)=>{tile(x,y,i%2?3:4,3).setTint(0x7a88b4);tile(x,y+1,i%2?15:16,3).setTint(0x7a88b4);});
    this.add.rectangle(W/2,H*.62,W,170,0x0a1020,.0);
    this.add.text(W/2+3,133,'WAYFARER',{fontFamily:UFONT,fontSize:'84px',fontStyle:'bold',color:'#2a1408'}).setOrigin(.5);
    const ti=this.add.text(W/2,130,'WAYFARER',{fontFamily:UFONT,fontSize:'84px',fontStyle:'bold',color:'#ffd98a',stroke:'#7a3a12',strokeThickness:8}).setOrigin(.5);
    this.tweens.add({targets:ti,y:136,yoyo:true,repeat:-1,duration:1800,ease:'Sine.easeInOut'});
    this.add.text(W/2,200,'Chronicles of Cindergard',{fontFamily:UFONT,fontSize:'26px',color:'#f3e6d3',stroke:'#000',strokeThickness:5}).setOrigin(.5);
    this.add.text(W/2,236,'By oath. By steel. Together.',{fontFamily:UFONT,fontSize:'16px',color:'#c9b99a',stroke:'#000',strokeThickness:4}).setOrigin(.5);
    this.hero=heroImg(this,W/2,H-170,96,'WARRIOR').setDepth(10);this.tweens.add({targets:this.hero,y:this.hero.y-8,yoyo:true,repeat:-1,duration:600});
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
class CreateScene extends Phaser.Scene{
  constructor(){super('create');}
  preload(){kload(this);}
  create(){
    FX.enter(this,'town','leaves');
    this.add.rectangle(W/2,H/2,CW,H,0x2a2030);
    for(let x=-Math.ceil(OFFX/48)*48;x<W+OFFX;x+=48)for(let y=0;y<H;y+=48)this.add.image(x,y,'kt',0).setOrigin(0).setScale(3).setTint(0x6a5a7a);
    this.add.rectangle(W/2,H/2,CW,H,0x120a1a,.45);
    this.add.text(W/2,70,'Who will you become?',{fontFamily:UFONT,fontSize:'40px',fontStyle:'bold',color:'#ffd98a',stroke:'#3a1a08',strokeThickness:7}).setOrigin(.5);
    this.classes=[['WARRIOR','Warrior','Sturdy armour. Powerful strikes.'],['MAGE','Mage','Fire, frost, and arcane power.'],['CLERIC','Cleric','Healing light. Holy judgement.'],['ROGUE','Rogue','Swift blades. Poison and escape.']];
    this.cls='WARRIOR';this.nameVal='';this.sprites=[];this.plates=[];
    this.classes.forEach(([k,n],i)=>{
      const x=150+i*200,y=420;this.add.ellipse(x,y+50,130,34,0x000000,.45);
      const plate=this.add.rectangle(x,y+60,150,16,0x6b4f3a).setStrokeStyle(3,0x2a1a10);this.plates.push(plate);
      const s=heroImg(this,x,y,110,k).setDepth(5).setInteractive({useHandCursor:true});s.on('pointerdown',()=>{this.pick(k);});this.sprites.push(s);
      this.add.text(x,y+86,n,{fontFamily:UFONT,fontSize:'20px',fontStyle:'bold',color:'#fff',stroke:'#000',strokeThickness:5}).setOrigin(.5);
    });
    this.glow=this.add.text(W/2,200,'',{fontFamily:UFONT,fontSize:'20px',color:'#f3e6d3',stroke:'#000',strokeThickness:5,align:'center'}).setOrigin(.5);
    this.pick('WARRIOR');
  }
  pick(k){
    const ne=$('c-name');if(ne)this.nameVal=ne.value;
    this.cls=k;this.sprites.forEach((s,i)=>{const on=this.classes[i][0]===k;this.tweens.killTweensOf(s);s.y=420;s.setScale(on?(110/16)*1.2:110/16).setAlpha(on?1:.55);
      this.plates[i].setFillStyle(on?0xe8a35a:0x6b4f3a);if(on)this.tweens.add({targets:s,y:410,yoyo:true,repeat:-1,duration:500});});
    this.glow.setText(this.classes.find(c=>c[0]===k)[2]);this.panelFor();FX.sfx('click');
  }
  panelFor(){
    $('panel').innerHTML=`<h2>Create your hero</h2><p>Type a name, choose a class (Warrior, Mage, Cleric or Rogue), then begin. Kingdom promotions follow story victories.</p>`+
      `<input id="c-name" data-label="Hero name" maxlength="40" value="${esc(this.nameVal)}">`+
      this.classes.map(([k,n,d])=>`<button id="c-${k}">${k===this.cls?'● ':'○ '}${n}</button>`).join('')+
      `<button id="c-go">Enter crown service →</button>`;
    $('c-name').oninput=e=>this.nameVal=e.target.value;
    this.classes.forEach(([k])=>$('c-'+k).onclick=()=>{this.nameVal=$('c-name').value;this.pick(k);});
    $('c-go').onclick=async()=>{
      const name=$('c-name').value.trim();if(!name){flash('Give your hero a name.');FX.sfx('deny');return;}
      $('c-go').disabled=true;
      try{await rawPost('/api/character',{name,playerClass:this.cls,generation:game.generation});FX.sfx('level');location.reload();}
      catch(e){flash(e.message);FX.sfx('deny');this.panelFor();}};
  }
}


// ---------- Menu hub and extra screens (journal, build, forge, gathering, rivals, adventurers) ----------
const BTN=(id,label,o={})=>`<button id="${id}" ${o.dis?'disabled':''} data-desc="${esc(o.desc||'')}">${esc(label)}</button>`;
async function sact(scene,action,value,msg){
  try{game=await api('/api/command',{version:game.version,action,value:value??''});if(msg)flash(typeof msg==='function'?msg():msg);FX.sfx(/craft|upgrade|claim|gather|survey/.test(action)?'level':'coin');}
  catch(e){flash(e.message);FX.sfx('deny');if(e.status===409)game=await api('/api/game');}
  if(game.mode!=='TOWN'){scene.open=false;go(scene);return;}
  if(scene.refreshHud)scene.refreshHud();
  scene.screenRefresh&&scene.screenRefresh();
}
function showScreen(scene,name,arg){
  scene.screenRefresh=()=>showScreen(scene,name,arg);
  const R=SCREENS[name](scene,arg);$('panel').innerHTML=R.html;
  (R.binds||[]).forEach(([id,fn])=>{const el=$(id);if(el)el.onclick=fn;});
  const back=$('s-back');if(back&&!back.onclick)back.onclick=()=>{scene.screenRefresh=null;hub(scene);};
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

function hub(scene,section='main'){
  scene.openNow&&scene.openNow();scene.screenRefresh=null;
  const pl=game.player,town=game.mode==='TOWN';
  const heading=section==='main'?'Menu':section==='adventure'?'Adventure tools':'Hero & settings';
  const options={
    main:()=> (town?BTN('h-coop','Play together'):'')+
      BTN('h-journal','Quests')+BTN('h-pack','Equipment')+BTN('h-guild','Guild')+
      (scene.sys.settings.key==='route'?BTN('h-town','Return to town'):'')+
      BTN('h-adventure','Adventure tools')+BTN('h-settings','Hero & settings'),
    adventure:()=> (scene.openWorldMap?BTN('h-map','Kingdom map'):'')+
      (scene.city?BTN('h-directions','Town directions'):'')+
      BTN('h-beast','Creature journal')+BTN('h-forge','Crafting',{dis:!town})+
      BTN('h-rival','Practice fights')+BTN('h-board','Adventurers')+BTN('h-back','‹ Main menu'),
    settings:()=> BTN('h-chars','Switch hero',{dis:!town})+
      BTN('h-build','Build & skills')+
      BTN('h-diff','Difficulty · '+({story:'Story',standard:'Standard',heroic:'Heroic'}[game.difficulty||'standard']),{dis:!town})+
      BTN('h-snd',FX.muted?'Sound: off':'Sound: on')+BTN('h-back','‹ Main menu')
  };
  $('panel').innerHTML='<h2>'+heading+'</h2><p>'+esc(pl.name)+' · Lv '+pl.level+
    (section==='main'?'\nPlay together, follow a quest, or visit your guild.':'')+'</p>'+options[section]();
  const on=(id,fn)=>{const e=$(id);if(e)e.onclick=fn;};
  on('h-coop',()=>openCoopMenu(scene));
  on('h-adventure',()=>hub(scene,'adventure'));
  on('h-settings',()=>hub(scene,'settings'));
  on('h-directions',()=>scene.directory());
  on('h-back',()=>hub(scene));
  on('h-chars',async()=>{
    try{const v=await api('/api/characters');const p=$('panel');
      p.innerHTML='<h2>Your heroes</h2><p>Four slots, each with its own story. Pick one to play, or an empty slot to start a new hero.</p>'+v.slots.map(s=>`<button id="ch${s.slot}" ${s.active?'disabled':''}>${s.empty?'New hero · slot '+(s.slot+1):esc(s.name)+' · '+esc(String(s.type).toLowerCase())+' Lv '+s.level+(s.active?' (playing)':'')}</button> `).join('')+'<button id="ch-x" style="background:#4a3320">Back</button>';
      v.slots.forEach(s=>{const el=$('ch'+s.slot);if(el&&!s.active)el.onclick=async()=>{p.querySelectorAll('button').forEach(b=>b.disabled=true);try{await rawPost('/api/characters/select',{slot:s.slot,generation:v.generation});location.reload();}catch(e){flash(e.message);hub(scene);}};});
      $('ch-x').onclick=()=>hub(scene);
    }catch(e){flash(e.message);}
  });
  on('h-diff',async()=>{const o=['story','standard','heroic'],cur=game.difficulty||'standard',n=o[(o.indexOf(cur)+1)%3];try{game=await api('/api/command',{version:game.version,action:'difficulty',value:n});flash('Difficulty: '+n);}catch(e){flash(e.message);}hub(scene,'settings');});on('h-beast',()=>showScreen(scene,'bestiary'));on('h-town',()=>{scene.open=false;run(scene,'town');});on('h-map',()=>{$('panel').innerHTML='';scene.openWorldMap();});on('h-pack',()=>{scene.open=false;if(scene.city)scene.openPack();else{scene.registry.set('packFrom',scene.sys.settings.key);scene.scene.start('pack');}});on('h-journal',()=>showScreen(scene,'journal'));on('h-build',()=>showScreen(scene,'build'));
  on('h-forge',()=>showScreen(scene,'forge'));on('h-rival',()=>showScreen(scene,'rival'));on('h-board',()=>showScreen(scene,'board'));
  on('h-guild',()=>{scene._social=null;scene.guildTab='main';showScreen(scene,'guild');});on('h-snd',()=>{FX.toggleMute&&FX.toggleMute();hub(scene,'settings');});
}
function journalQuests(){
  return [{id:'first_steps',name:'Your first steps',desc:'Defeat three enemies.',complete:game.kills>=3,progress:Math.min(3,game.kills)+' / 3',reward:'20 XP + 20 coins'},
    ...game.regions.filter(r=>r.unlocked).map((r,i)=>({id:r.id,name:r.quest,desc:'Defeat '+r.boss+' in '+r.name+'.',complete:game.cleared.includes(r.id),progress:game.cleared.includes(r.id)?'Complete':'In progress',reward:(50+20*(r.minLevel-1)+Math.floor((r.minLevel-1)**2/2))+' XP + '+(40+i*40)+' coins'}))];
}
const SCREENS={
  journal(scene){
    const qs=journalQuests(),binds=[];let h='<h2>Journal</h2><p>Your objectives and the requests of Cindergard\'s people.</p>';
    const quest=nextQuest();
    if(quest && (scene.city||scene.wn)){
      h='<h2>Journal · Next quest</h2><p>'+esc(quest.label)+(quest.detail?'\n'+esc(quest.detail):'')+'</p>'+BTN('j-track','Guide me',{desc:quest.label});
      binds.push(['j-track',()=>{
        scene.game.events.emit('uiClose');
        if(scene.city)scene.guideQuest(quest);
        else{
          const node=scene.wn.find(n=>n.id===quest.node);
          if(node){
            scene.waypoint={x:node.x,y:node.y+45,label:node.label};
            scene.target={x:node.x,y:node.kind==='capital'?scene.capitalGate.y-24:node.y+45};
          }
        }
      }]);
    }
    qs.forEach((q,i)=>{const done=game.claimed.includes(q.id),can=q.complete&&!done&&game.mode!=='COMBAT';
      h+=BTN('j'+i,(done?'✓ ':q.complete?'★ ':'')+q.name+' · '+(done?'claimed':q.progress),{dis:!can,desc:q.desc+' Reward: '+q.reward+'.'+(can?' Press Enter to claim.':'')});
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
  bestiary(scene){
    const b=beastLoad(),seen=BEAST_ALL.filter(n=>b[n]),extra=Object.keys(b).filter(n=>!BEAST_ALL.includes(n)&&b[n].seen);
    let h=`<h2>Creature journal</h2><p>Discovered ${seen.length+extra.length} of ${BEAST_ALL.length}. Highlight one to read what it fears.</p>`;
    [...seen,...extra].forEach((n,i)=>{const o=b[n];h+=BTN('b'+i,(o.boss?'☠ ':'')+n+(o.level?' · Lv '+o.level:''),{desc:(o.weak.length?'Weak to: '+o.weak.join(', ')+'. ':'No known weakness. ')+(o.resists.length?'Resists: '+o.resists.join(', ')+'. ':'')+'Met '+o.seen+'x, defeated '+(o.kills||0)+'x.'});});
    if(!seen.length&&!extra.length)h+='<p>You have not met any creatures yet.</p>';
    h+=BTN('s-back','‹ Back');return {html:h,binds:[]};
  },
  chapter(scene,num){
    const ch=(num&&(game.chapters||[]).find(c=>c.number===num))||game.chapter,binds=[['s-back',()=>showScreen(scene,'journal')]];
    if(!ch)return {html:BTN('s-back','‹ Back'),binds};
    let h='<h2>Chapter '+ch.number+' · '+esc(ch.title)+'</h2><p>'+esc(ch.complete?'Complete. Highlight the epilogue to read how '+ch.region+' remembers you.':ch.region+': '+ch.done+' of '+ch.total+' done. ◆ steps finish the chapter; ◇ stories change its ending. Reward: '+ch.reward+'.')+'</p>';
    if(ch.complete)(ch.epilogueParts||[{title:'Epilogue',text:ch.epilogue}]).forEach((e,i)=>{h+=BTN('ch-epi'+i,'Epilogue · '+e.title,{desc:e.text});});
    ch.steps.forEach((st,i)=>{h+=BTN('ch'+i,(st.done?'✓ ':st.required?'◆ ':'◇ ')+st.label,{dis:true,desc:st.done?'Done.':st.required?'Required to finish the chapter.':'Optional story.'});});
    h+=BTN('s-back','‹ Back');return {html:h,binds};
  },
  story(scene){
    const arch=game.storyArchive||[];let h='<h2>Your story so far</h2><p>Highlight a chapter to read it.</p>';
    arch.forEach((s,i)=>{h+=BTN('st'+i,s.name,{desc:s.text});});
    h+=BTN('s-back','‹ Back');return {html:h,binds:[['s-back',()=>showScreen(scene,'journal')]]};
  },
  build(scene){
    const b=game.build,town=game.mode==='TOWN',binds=[];
    if(!b)return {html:'<h2>Build & skills</h2><p>No build yet.</p>'+BTN('s-back','‹ Back')};
    const fx={POWER:'+1 attack per point',VITALITY:'+4 maximum health per point',ARMOUR:'+1 armour per point',FOCUS:'+2 maximum resource per point'};
    let h=`<h2>Build · ${esc(b.specialisation)}</h2><p>${b.points} attribute points to spend.${town?'':' Finish your expedition first.'}</p>`;
    b.attributes.forEach((a,i)=>{h+=BTN('a'+i,a.id.charAt(0)+a.id.slice(1).toLowerCase()+' '+a.points+'  [+1]',{dis:!town||!b.points||a.points>=60,desc:(fx[a.id]||'')+'. Up to 60 points.'});binds.push(['a'+i,()=>sact(scene,'attribute',a.id,'Point added.')]);});
    (b.specialisations||[]).forEach((sp,i)=>{h+=BTN('p'+i,(b.specialisation===sp.name?'● ':'○ ')+sp.name,{dis:!town||!b.canSpecialise||b.specialisation===sp.name,desc:sp.description+(b.canSpecialise?'':' Clear the Woods to unlock specialisations.')});binds.push(['p'+i,()=>sact(scene,'specialise',sp.id,'Path chosen.')]);});
    h+=BTN('s-reset','Reset build (free)',{dis:!town,desc:'Take back every attribute point and respec.'});binds.push(['s-reset',()=>sact(scene,'reset_build','','Build reset.')]);
    h+=BTN('s-back','‹ Back');return {html:h,binds};
  },
  forge(scene){
    const binds=[],rs=(game.recipes||[]).filter(r=>r.unlocked||r.ready).sort((a,b)=>Number(b.ready)-Number(a.ready)||a.level-b.level);
    let h='<h2>The Forge · Iven</h2><p>Craft gear and potions from the materials you gather.</p>';
    if(!rs.length)h+='<p>No recipes unlocked yet. Gather materials and clear regions to unlock more.</p>';
    rs.forEach((r,i)=>{const full=r.slot==='SUPPLIES'?game.player.potions>97:game.inventory.length>=30;
      const mats=r.ingredients.map(x=>(x.owned>=x.amount?'✓ ':'')+x.name+' '+x.owned+'/'+x.amount).join(', ');
      h+=BTN('r'+i,(r.ready&&!full?'★ ':'')+r.name+' · '+r.coins+'c',{dis:!r.ready||full||game.mode!=='TOWN',desc:r.result+' Needs: '+mats+'.'+(full?' (Bag full.)':'')+(r.ready?'':' Not ready yet.')});
      binds.push(['r'+i,()=>sact(scene,'craft',r.id,'Crafted '+r.name+'.')]);});
    h+=BTN('s-back','‹ Back');return {html:h,binds};
  },
  gather(scene,id){
    const g=(game.gathering||[]).find(x=>x.id===id),binds=[];
    if(!g)return {html:'<h2>Gathering</h2><p>Unknown site.</p>'+BTN('s-back','‹ Back')};
    const pr=g.progression,verb=g.id==='FISHING'?'Fish':g.id==='MINING'?'Mine':'Chop';
    let h=`<h2>${esc(g.name)}</h2><p>${esc(g.label)} · Profession level ${g.level}/10${g.mastered?' (mastered)':' · XP '+g.xp+'/100'}\nResource ${game.player.resource}/${game.player.maxResource}. A trip costs 8 resource and earns 25 profession XP.</p>`;
    if(!g.open)h+='<p>The road is not safe yet. Advance the story to open it.</p>';
    g.sites.forEach((s,i)=>{
      h+=BTN('g'+i,verb+': '+s.name+' ('+s.owned+')',{dis:!s.unlocked||!g.open||game.mode!=='TOWN',desc:s.unlocked?s.material+' · '+s.owned+' stored. Costs 8 resource.':'Requires profession level '+s.requiredLevel+'.'});
      binds.push(['g'+i,()=>sact(scene,'gather',g.id+':'+s.tier,()=>(game.log||[]).slice(-1)[0]||'You gather materials.')]);
      h+=BTN('x'+i,'Explore: '+s.name,{dis:!s.unlocked||!g.open||game.mode!=='TOWN',desc:'Look for discoveries. Costs 12 resource, earns 35 profession XP, fewer materials. Three trips guarantee a find.'});
      binds.push(['x'+i,()=>sact(scene,'survey',g.id+':'+s.tier,()=>(game.log||[]).slice(-1)[0]||'You explore.')]);});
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
    let h='<h2>The practice yard · Cedric</h2><p>Optional bouts. Health, resource and potions are restored after a win, loss or escape.</p>';
    if(!ds.length)h+='<p>Cedric will meet you here after Hollow Reach.</p>';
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
  const ghosts=new Map(),world=key==='map',
    note=scene.add.text(12,world?32:12,'',{fontFamily:'Georgia',fontSize:'15px',color:'#bfe9ff',stroke:'#000',strokeThickness:4}).setDepth(60);
  note.setScrollFactor(0).setDepth(960);
  scene.ghosts=ghosts;
  let busy=false,stopped=false;
  const tick=async()=>{
    if(busy||stopped||document.hidden||!scene.scene.isActive()||!scene.hero)return;busy=true;
    try{
      const r=await api('/api/presence',{scene:key,x:Math.round(scene.hero.x),y:Math.round(scene.hero.y),cls:String(game.player.type||'WARRIOR').toUpperCase(),flip:!!scene.hero.flipX,name:game.player.name});
      if(stopped||!scene.scene.isActive()){busy=false;return;}
      const now=new Set();
      r.others.filter(o=>o.scene===key).forEach(o=>{
        now.add(o.id);let g=ghosts.get(o.id);
        if(!g){
          const sp=heroImg(scene,o.x,o.y,world?52:54,o.cls).setDepth(world?32:11),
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

class MapScene extends Phaser.Scene{
  constructor(){super('map');}
  preload(){kload(this);this.load.svg('cloud','/play/art/cloud.svg',{width:320,height:120});}
  create(){
    FX.enter(this,'map','fireflies');
    const K=WORLD_SCALE,S=48,COLS=WORLD_COLS,ROWS=WORLD_ROWS,WW=COLS*S,WH=ROWS*S,wn=this.wn=nodes.map(n=>({...n,x:n.x*K,y:n.y*K}));
    this.walk = new WalkSpace(20, 40, WW-20, WH-20);
    this.nearGhost = null;
    const rnd=new Phaser.Math.RandomDataGenerator(['kingdom']);
    this.add.rectangle(WW/2,WH/2,WW,WH,0x6aa05a);
    const cap=wn[0],cx=Math.round(cap.x/S),cy=Math.round(cap.y/S);
    // Keep a clear royal avenue, with branches that turn toward their destinations.
    const road=new Set();
    const segment=([ax,ay],[bx,by])=>{
      const length=Math.max(1,Math.abs(bx-ax),Math.abs(by-ay));
      for(let i=0;i<=length;i++){
        const t=i/length;
        const bend=Math.min(7,length/8)*Math.sin(Math.PI*t)*Math.sin(ax+by);
        const x=Math.round(ax+(bx-ax)*t-(by-ay)/length*bend);
        const y=Math.round(ay+(by-ay)*t+(bx-ax)/length*bend);
        for(const dx of [0,1])for(const dy of [0,1])road.add((x+dx)+','+(y+dy));
      }
    };
    wn.slice(1).forEach(n=>{
      const nx=Math.round(n.x/S),ny=Math.round(n.y/S);
      const dx=nx-cx,dy=ny-cy;
      const junction=[cx+Math.round(dx*.47),cy+(dy<0?-1:3)];
      const bend=[cx+Math.round(dx*.82),cy+Math.round(dy*.55)];
      const route=[[cx,cy+2],junction,bend,[nx,ny+1]];
      for(let i=1;i<route.length;i++)segment(route[i-1],route[i]);
    });
    const mainRoadSet=new Set(road);
    const mainRoad=[...mainRoadSet];
    const roadTiles=mainRoad.map(cell=>cell.split(',').map(Number));
    const trailheads=[];
    const sites=SURVEY_SITES.map(([id,fx,fy,title,style,story])=>{
      const tx=Math.round(fx*COLS),ty=Math.round(fy*ROWS);
      let nearest=null,distance=Infinity;
      for(const pt of roadTiles){
        const d=(pt[0]-tx)**2+(pt[1]-ty-1)**2;
        if(d<distance){nearest=pt;distance=d;}
      }
      segment(nearest,[tx,ty+1]);
      trailheads.push(nearest);
      return {id:'survey-'+id,kind:'poi',x:(tx+.5)*S,y:ty*S,title,style,text:story,tx,ty};
    });
    const estates=wn.filter(n=>n.kind==='capital'||n.kind==='village');
    const inEstate=(x,y)=>estates.some(n=>{
      const width=n.kind==='capital'?680:367,depth=n.kind==='capital'?980:475;
      const base=Math.floor(n.y/S)*S;
      return Math.abs(n.x-x*S)<width&&y*S>base-depth&&y*S<base+75;
    });
    const inSite=(x,y)=>sites.some(site=>Math.abs(x-site.tx)<=3&&y>=site.ty-4&&y<=site.ty+2);
    const ground=this.textures.createCanvas('world-ground',COLS*WORLD_TILE_PIXELS,ROWS*WORLD_TILE_PIXELS);
    const ctx=ground.getContext(),sheet=this.textures.get('kt').getSourceImage();
    ctx.imageSmoothingEnabled=false;
    ctx.scale(WORLD_TILE_PIXELS/16,WORLD_TILE_PIXELS/16);
    const paint=(x,y,f)=>ctx.drawImage(sheet,f%12*16,Math.floor(f/12)*16,16,16,x*16,y*16,16,16);
    const pools=[[.12,.12,9,5],[.22,.30,13,7],[.30,.64,18,9],[.12,.82,21,9],
      [.57,.19,17,8],[.68,.35,11,7],[.80,.21,14,8],[.81,.68,20,9],
      [.55,.82,18,10],[.88,.87,15,8],[.16,.57,12,7],[.38,.26,15,9]]
      .map(([x,y,rx,ry])=>[Math.round(x*COLS),Math.round(y*ROWS),rx,ry]);
    const water=new Set();
    for(const [mx,my,rx,ry] of pools){
      for(let y=my-ry;y<=my+ry;y++)for(let x=mx-rx;x<=mx+rx;x++){
        const u=(x-mx)/rx,v=(y-my)/ry;
        const shoreline=1+.16*Math.sin(u*8+my)+.10*Math.cos(v*6+mx);
        if(u*u+v*v>shoreline||inSite(x,y)||inEstate(x,y))continue;
        if(wn.some(n=>Math.hypot(n.x-x*S,n.y-y*S)<180))continue;
        if([-1,0,1].some(d=>road.has((x+d)+','+y)||road.has(x+','+(y+d))))continue;
        water.add(x+','+y);
        this.walk.add(x*S,y*S,S,S);
      }
    }
    for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){const r=rnd.frac();
      if(Math.abs(cx-x)<=6 && y>=cy-2 && y<=cy+8){
        ctx.fillStyle='#78767c';ctx.fillRect(x*16,y*16,16,16);
        for(let row=0;row<4;row++){
          ctx.fillStyle=(x+y+row)%2?'#b4aa99':'#c9c0ad';
          ctx.fillRect(x*16,y*16+row*4,7,3);
          ctx.fillRect(x*16+8,y*16+row*4,7,3);
        }
      }else if(water.has(x+','+y)){
        const u=x*16,v=y*16;
        ctx.fillStyle='#306971';ctx.fillRect(u,v,16,16);
        ctx.fillStyle='#58a099';ctx.fillRect(u+2,v+4,8,1);ctx.fillRect(u+8,v+11,6,1);
        ctx.fillStyle='#97c3a9';
        if(!water.has(x+','+(y-1)))ctx.fillRect(u,v,16,2);
        if(!water.has(x+','+(y+1)))ctx.fillRect(u,v+14,16,2);
        if(!water.has((x-1)+','+y))ctx.fillRect(u,v,2,16);
        if(!water.has((x+1)+','+y))ctx.fillRect(u+14,v,2,16);
      }else if(road.has(x+','+y)){
        paint(x,y,rnd.frac()<.2?39+rnd.between(0,3):25);
        if(mainRoadSet.has(x+','+y)&&kingdomBiome(x,y,COLS,ROWS)===KINGDOM_BIOMES[2])
          paintCrownRoad(ctx,x,y);
      }else {
        const biome=kingdomBiome(x,y,COLS,ROWS);
        paintKingdomGround(ctx,x,y,r,biome);
        const roadside=[-1,1].some(d=>road.has((x+d)+','+y)||road.has(x+','+(y+d)));
        if(roadside && (x*11+y*7)%63===0 && !wn.some(n=>Math.hypot(n.x-x*S,n.y-y*S)<155)){
          roadFurniture(ctx,x,y,(x+y)%2?'marker':'sign');
        }
      }
    }
    for(const [x,y] of trailheads)roadFurniture(ctx,x,y,'sign');
    ground.refresh();
    ground.setFilter(Phaser.Textures.FilterMode.NEAREST);
    this.add.image(0,0,'world-ground').setOrigin(0).setScale(S/WORLD_TILE_PIXELS);
    this.events.once('shutdown',()=>this.textures.remove('world-ground'));
    // Cluster backdrops near wooded ridges and keep the royal roads open.
    for(let y=1;y<ROWS-1;y+=2)for(let x=1;x<COLS-1;x+=2){
      const col=x+rnd.between(0,1),row=y+rnd.between(0,1);
      const biome=kingdomBiome(col,row,COLS,ROWS);
      const grove=Math.sin(col/8+Math.sin(row/9))+Math.cos(row/7);
      if(rnd.frac()>biome.density*(grove>.4?2.7:.45))continue;
      const onRoad=[-1,0,1].some(d=>road.has((col+d)+','+row));
      if(onRoad||water.has(col+','+row)||inSite(col,row)||inEstate(col,row))continue;
      if(wn.some(n=>Math.hypot(n.x-(col+.5)*S,n.y-row*S)<180))continue;
      const px=(col+.5)*S,py=(row+.85)*S;
      const sprite=kingdomProp(this,biome,(col+row)%2);
      this.add.image(px,py,sprite).setOrigin(.5,1).setScale(2.4).setDepth(2);
      if(biome.prop!=='reed')this.walk.add(px-12,py-17,24,16);
    }
    // landmarks
    wn.forEach(n=>{
      const base=Math.floor(n.y/S)*S;
      drawKingdomEntrance(this,n,base);
      if(n.kind==='capital')this.capitalGate=royalGate(this,n.x,base);
      this.add.text(n.x,base+8,n.label+(n.open?'':' 🔒'),{
        fontFamily:'Georgia',fontSize:'15px',color:'#fff',stroke:'#000',strokeThickness:4
      }).setOrigin(.5,0).setDepth(6);
    });
    // drifting clouds
    for(let i=0;i<7;i++){const c=this.add.image(Phaser.Math.Between(0,WW),120+i*190,'cloud').setDisplaySize(170,64).setDepth(28).setAlpha(.5);
      this.tweens.add({targets:c,x:WW+140,duration:90000+i*12000,repeat:-1,onRepeat:()=>{c.x=-140;}});}
    // hero
    this.hshadow=this.add.ellipse(cap.x,cap.y+58,36,12,0x000000,.38).setDepth(9);this.hero=heroImg(this,cap.x,cap.y+34,52).setDepth(10);{const rs=this.game.registry.get('resume');if(rs&&rs.k==='map'){this.hero.setPosition(rs.x,rs.y);this.game.registry.remove('resume');}}this.at=null;this.near=undefined;this.target=null;
    this.walk.place(this.hero);
    this.horse=this.add.graphics().setDepth(9.5).setVisible(false);
    this.horse.fillStyle(0x302632).fillRect(-25,1,49,18).fillRect(12,-16,14,25);
    this.horse.fillStyle(0x99623c).fillRect(-22,2,42,14).fillRect(14,-12,12,21).fillRect(22,-9,12,10);
    this.horse.fillStyle(0x623e31).fillRect(-20,15,7,13).fillRect(12,15,7,13).fillRect(-30,6,9,8);
    this.horse.fillStyle(0xeac578).fillRect(19,-7,3,3);

    const destination=this.registry.get('roadDestination');
    this.registry.remove('roadDestination');
    this.waypoint=null;
    const stop=wn.find(node=>node.id===destination);
    if(stop){
      this.waypoint={x:stop.x,y:stop.y+50,label:stop.label};
    }

    this.tweens.add({targets:this.hero,scaleY:this.hero.scaleY*1.06,yoyo:true,repeat:-1,duration:450});
    this.keys=this.input.keyboard.addKeys({up:'UP',down:'DOWN',left:'LEFT',right:'RIGHT',w:'W',a:'A',s:'S',d:'D',ride:'SHIFT'});
    this.input.on('pointerdown',p=>{if(this.open||p.y>H||(p.x>CW-150&&p.y<110))return;
      if(questsVisible&&this.trackT?.getBounds().contains(p.x,p.y)){this.game.events.emit('uiJournal');return;}
      this.target={x:Phaser.Math.Clamp(p.worldX,20,WW-20),y:Phaser.Math.Clamp(p.worldY,40,WH-20)};this.waypoint=null;});
    this.cameras.main.setBackgroundColor('#14100e');this.cameras.main.setSize(CW,H);this.cameras.main.setBounds(0,0,WW,WH);this.cameras.main.startFollow(this.hero,true,.1,.1);this.cameras.main.setRoundPixels(true);
    this.explore(WW,WH,S,mainRoad,sites,inSite,inEstate);
    this.near=cap.id;
    setupInteract(this,()=>{if(!this.nearNode)return;this.openNow();this.showPanel(this.nearNode);},()=>hub(this));
    this.nearNode=cap;this.refreshHint=()=>this.registry.set('hint',this.nearNode?this.nearNode.label:'');this.refreshHint();installPresence(this,'map');this.firstRun();
  }
  explore(WW,WH,S,road,sites,inSite,inEstate){
    const key=n=>'wf-'+n+'-'+(game.player.name||'x'),ls=(k,d)=>{try{return JSON.parse(localStorage.getItem(key(k)))||d;}catch(e){return d;}};
    const rnd=new Phaser.Math.RandomDataGenerator(['wander']);
    this.WW=WW;this.WH=WH;
    // fog of war
    const brush='kingdom-fog-brush';
    if(!this.textures.exists(brush)){
      const canvas=this.textures.createCanvas(brush,FOG_RADIUS*2,FOG_RADIUS*2);
      const ctx=canvas.getContext();
      const fade=ctx.createRadialGradient(FOG_RADIUS,FOG_RADIUS,4,FOG_RADIUS,FOG_RADIUS,FOG_RADIUS);
      fade.addColorStop(0,'rgba(255,255,255,1)');
      fade.addColorStop(.35,'rgba(255,255,255,.95)');
      fade.addColorStop(.7,'rgba(255,255,255,.45)');
      fade.addColorStop(1,'rgba(255,255,255,0)');
      ctx.fillStyle=fade;
      ctx.fillRect(0,0,FOG_RADIUS*2,FOG_RADIUS*2);
      canvas.refresh();
    }
    this.fog=this.add.renderTexture(0,0,WW/FOG_SCALE,WH/FOG_SCALE)
      .setOrigin(0).setScale(FOG_SCALE).setDepth(30);
    this.fog.fill(0x0a0912,.54);
    this.seen=new Set(ls('fog-v3',[]));this.cell=null;
    this.eraseFog=(x,y)=>this.fog.erase(brush,x/FOG_SCALE-FOG_RADIUS,y/FOG_SCALE-FOG_RADIUS);
    const capital=this.wn[0];
    for(const [dx,dy] of [[0,0],[-125,15],[125,15],[0,125],[0,240]])this.eraseFog(capital.x+dx,capital.y+dy);
    this.seen.forEach(k=>{const [x,y]=k.split(',').map(Number);this.eraseFog(x*64+32,y*64+32);});
    // day and night
    this.dusk=this.add.rectangle(0,0,CW,H,0x14185a,.2).setOrigin(0).setScrollFactor(0).setDepth(35);
    // discoveries
    const LORE=[['A rusted guild banner','Half buried in the roots, a banner of the old Cindergard Watch. Someone sewed a name into the hem: Edda Vane, who never came home.'],['A sealed supply cache','Oilcloth, hard bread and a note: "Held the road as long as we could. Take what you need."'],['The traveller’s cairn','Every passing pilgrim adds a stone. You add one too, and the wind seems to approve.'],['A cracked ward-stone','Faint amber light still pulses inside. The ward guarded this road before Ashwing woke.'],['An abandoned campfire','Still warm. Whoever lit it left in a hurry, boots pressed deep into the mud.'],['Moonwell','Clear water that glows a little when you lean over it. The villagers say it remembers wishes.'],['A fallen knight’s helm','Dented, empty, and facing north. You leave it that way.'],['Wolf tracks, very large','Too big for any wolf of the Whispering Woods. Something older walks these paths.'],['A hidden shrine','A tiny stone altar, swept clean by someone who visits often. Fresh flowers lie before it.'],['The lookout stump','From here you can see the Spire. A smudge of red smoke curls above it.'],['A lost merchant’s crate','Cheese, mostly, and a ledger of debts owed to the crown. You leave the cheese.'],['Old battlefield markers','Rows of small iron flags, rusted red. The grass grows greener here than anywhere else.']];
    LORE.push(
      ['Royal milepost','The king’s road is measured from this stone. Someone has scratched the distance to Hearthglen into its base.'],
      ['Abandoned toll post','The tollkeeper’s log records three grain wagons leaving before dawn. The next page is blank.'],
      ['Roadside shelter','The roof holds against the rain. A dry bundle of kindling waits under the bench.'],
      ['Old watchtower','A lantern once warned Cindergard of trouble here. The door has swollen shut.'],
      ['Pilgrim’s rest','A row of cups sits beside the shrine. A little sign reads: water is free.'],
      ['Broken axle','Fresh wagon tracks veer into the ditch. Someone carried off the grain before the rain came.'],
      ['Northroad signal fire','A stack of dry pine waits under a canvas cover. Watchkeepers still use this hill.'],
      ['Flood marks','Every spring, the ford moves a little farther from the old road.'],
      ['The tin chapel bell','A ribbon tied to the clapper muffles it when the Ash winds blow.'],
      ['A wayfarer’s bench','Someone carved a map of the next two turns into the seat.'],
      ['Reed-cutter’s skiff','A bundle of reeds lies beneath the oars. The boat is tied to a half-drowned willow.'],
      ['A fallen boundary stone','The old border line wears a crown on one side and a miner’s hammer on the other.'],
      ['The orchard road','A few hardy apple trees stand where the royal road used to bend.'],
      ['Salt-road inn ruins','The chimney stands. So does the hook for the painted sign.'],
      ['Twin pines','Road wardens planted these to mark the safest night crossing.'],
      ['The mason’s cache','Filed stone blocks are still wrapped in oilcloth for the next bridge repair.'],
      ['A rain barrel','Someone left a cup on the lid beside a note asking travellers to cover it again.'],
      ['Ash-stained boot prints','The tracks leave the road and disappear into a patch of black grass.'],
      ['A fishing platform','A loose plank knocks against the posts whenever the wind picks up.'],
      ['Old pilgrim steps','Time has rounded every step except the last one.'],
      ['Surveyor’s stakes','Blue cloth marks the ground for a road that was never built.'],
      ['Shelter under the rock','The old fire ring is dry even after a storm.']
    );
    const found=new Set(ls('poi',[])),spots=[];let tries=0;
    const roads=[...road].filter(cell=>{const [x,y]=cell.split(',').map(Number);return x>3&&y>3&&x<WORLD_COLS-4&&y<WORLD_ROWS-4;});
    while(spots.length<LORE.length&&tries++<4000){
      const [rx,ry]=rnd.pick(roads).split(',').map(Number);
      const x=rx*S+rnd.between(-245,245),y=ry*S+rnd.between(-245,245);
      if(x<110||x>WW-110||y<110||y>WH-110)continue;
      if(inEstate(Math.floor(x/S),Math.floor(y/S))||inSite(Math.floor(x/S),Math.floor(y/S))||this.walk.blocked(x,y)||this.wn.some(n=>Math.hypot(n.x-x,n.y-y)<190)||spots.some(s=>Math.hypot(s.x-x,s.y-y)<260))continue;spots.push({x,y});}
    this.pois=spots.map((sp,i)=>{const o={id:'poi'+i,kind:'poi',x:sp.x,y:sp.y-30,title:LORE[i][0],text:LORE[i][1]};
      o.label=(found.has(o.id)?'Re-read: '+o.title:'Something glints…');
      const marker=this.add.graphics().setDepth(3);
      marker.fillStyle(0x2c2631,.3).fillEllipse(sp.x,sp.y+12,54,14);
      if([15,21,25,33].includes(i)){
        marker.fillStyle(0xb6a17b).fillRect(sp.x-38,sp.y-47,76,53);
        marker.fillStyle(0x65493b).fillTriangle(sp.x-49,sp.y-45,sp.x+49,sp.y-45,sp.x,sp.y-77);
        marker.fillStyle(0x453739).fillRect(sp.x-13,sp.y-27,26,34);
        this.walk.add(sp.x-38,sp.y-24,76,18);
      }else if(i===16||i===18){
        marker.fillStyle(0x9a948d).fillRect(sp.x-31,sp.y-78,62,75);
        marker.fillStyle(0x53526a).fillTriangle(sp.x-39,sp.y-74,sp.x+39,sp.y-74,sp.x,sp.y-119);
        marker.fillStyle(0x393342).fillRect(sp.x-7,sp.y-61,14,21);
        marker.fillStyle(0xefbb68).fillRect(sp.x-3,sp.y-57,6,11);
        this.walk.add(sp.x-31,sp.y-24,62,16);
      }else if(i%3===0)marker.fillStyle(0x8b8276).fillRoundedRect(sp.x-9,sp.y-31,18,42,4);
      else if(i%3===1)marker.fillStyle(0x87583b).fillRect(sp.x-19,sp.y-9,38,21);
      else marker.fillStyle(0x63565a).fillCircle(sp.x,sp.y+1,19).fillStyle(0xb36638).fillCircle(sp.x,sp.y-2,12);
      o.g=this.add.circle(sp.x,sp.y,18,0xffe08a,.35).setDepth(4);o.s=this.add.image(sp.x,sp.y,'atlas-secret').setScale(2).setDepth(5);
      o.tw=this.tweens.add({targets:[o.g,o.s],scale:{start:2,to:2.65},alpha:.6,yoyo:true,repeat:-1,duration:900+i*60});
      if(found.has(o.id))this.markFound(o);
      return o;});
    for(const site of sites){
      drawSurveySite(this,site);
      site.label=(found.has(site.id)?'Revisit: ':'Explore: ')+site.title;
      site.g=this.add.circle(site.x,site.y+4,17,0xffe08a,.32).setDepth(4);
      site.s=this.add.image(site.x,site.y+4,'atlas-secret').setScale(1.8).setDepth(5);
      if(found.has(site.id))this.markFound(site);
      this.pois.push(site);
    }
    this.found=found;this.poiKey=key('poi');this.fogKey=key('fog-v3');
    this.counter=this.add.text(12,10,'',{fontFamily:'Georgia',fontSize:'16px',color:'#ffe08a',stroke:'#000',strokeThickness:4}).setScrollFactor(0).setDepth(60);
    // roaming monsters
    const KIND={WHISPERING_WOODS:'wolf',STONEFANG_CAVES:'spider',FORGOTTEN_RUINS:'skeleton',DRAGONS_SPIRE:'winged'};
    this.mobs=[];this.wn.filter(n=>n.kind==='region'&&n.open).forEach(n=>{for(let i=0;i<2;i++){const hx=n.x+rnd.between(-170,170),hy=n.y+rnd.between(60,170);
      const sp=enemyImg(this,hx,hy,KIND[n.id]||'rat',54).setDepth(8);this.walk.place(sp);this.mobs.push({sp,n,hx:sp.x,hy:sp.y,tx:sp.x,ty:sp.y,next:0});}});
    this.lastEnc=0;this.puff=0;
    // minimap
    this.mm=this.add.graphics().setScrollFactor(0).setDepth(60);this.mmW=130;this.mmH=Math.round(130*WH/WW);
    this.visited=new Set(ls('visited',['CAPITAL']));this.visited.add('CAPITAL');this.visKey=key('visited');this.mapUI=null;
    this.mmZone=this.add.zone(CW-this.mmW-10,10,this.mmW,this.mmH).setOrigin(0).setScrollFactor(0).setDepth(61).setInteractive({useHandCursor:true});
    this.mmZone.on('pointerdown',()=>{FX.sfx('click');this.game.events.emit('uiMap');});
    this.add.text(CW-this.mmW-10,14+this.mmH,'Click or press M for the world map',{fontFamily:'Georgia',fontSize:'12px',color:'#f3e6d3',stroke:'#000',strokeThickness:3}).setScrollFactor(0).setDepth(60);
    this.evt=null;this.nextEvt=22000;this.tracker();
    this.wpG=this.add.graphics().setScrollFactor(0).setDepth(62);this.wpT=this.add.text(0,0,'',{fontFamily:'Georgia',fontSize:'14px',color:'#ffe08a',stroke:'#000',strokeThickness:4}).setScrollFactor(0).setDepth(62).setOrigin(.5);
    const evm=()=>{if(this.open||!this.scene.isActive())return;this.openWorldMap();},evc=()=>this.closeWorldMap();
    this.game.events.on('uiMap',evm);this.game.events.on('uiClose',evc);
    this.events.once('shutdown',()=>{this.saveExplore();this.game.events.off('uiMap',evm);this.game.events.off('uiClose',evc);});
    this.reveal(true);
  }
  tracker(){
    const quest=nextQuest();
    const txt=quest?.label||'The roads are open. Explore, hunt and uncover secrets.';
    const node=this.wn.find(n=>n.id===quest?.node);
    if(!window.wfRecap&&(game.player.level>1||game.kills>0)){window.wfRecap=true;setTimeout(()=>flash('Welcome back, '+game.player.name+' (Lv '+game.player.level+'). Next: '+txt),1800);}
    this.trackT=this.add.text(12,58,'◆ '+txt+'   ·   Click for Journal',{fontFamily:'Georgia',fontSize:'15px',color:'#ffd9a0',stroke:'#000',strokeThickness:4}).setScrollFactor(0).setDepth(60);
    this.trackT.setVisible(questsVisible);
    const toggle=visible=>this.trackT.setVisible(visible);
    this.game.events.on('questTracker',toggle);
    this.events.once('shutdown',()=>this.game.events.off('questTracker',toggle));
    if(node&&!this.waypoint&&Math.hypot(this.hero.x-node.x,this.hero.y-node.y)>260){
      this.waypoint={x:node.x,y:node.y+50,label:node.label,quest:true};
    }
  }
  firstRun(){
    const key='wf-start-guide-'+(game.player.name||'x');
    let seen=false;
    try{seen=!!localStorage.getItem(key);}catch(e){}
    if(seen||game.player.level>1||game.kills>0||game.story?.accepted){
      this.queueTips();
      return;
    }
    this.openNow();
    $('panel').innerHTML='<h2>Welcome to Cindergard</h2><p>Choose how you want to start. Click your quest tracker for the Journal. Press J to hide or show it.</p>'+
      BTN('start-story','Start the story',{desc:'Enter Cindergard and report to Captain Elin at the barracks for your first commission.'})+
      BTN('start-join','Join your partner',{desc:'Enter the six-character code from your partner’s lobby.'})+
      BTN('start-host','Host a co-op dungeon',{desc:'Open the contract list. The Rootbound Gate is open to new heroes.'});
    const begin=fn=>()=>{
      try{localStorage.setItem(key,'1');}catch(e){}
      fn();
    };
    $('start-join').onclick=begin(()=>openCoopMenu(this,true));
    $('start-host').onclick=begin(()=>openCoopMenu(this));
    $('start-story').onclick=begin(()=>{
      this.registry.set('guideToCaptain',true);
      this.enterCapital();
    });
  }
  queueTips(){
    this.time.delayedCall(1800,()=>tipOnce(this,'move','Walk with WASD or click the ground. Enter talks to people and opens places.',{x:CW/2,y:120,fixed:true}));
    this.time.delayedCall(50000,()=>tipOnce(this,'map','Press M for your world map, or Esc for the menu.',{x:CW/2,y:120,fixed:true}));
  }
  spawnEvent(time){
    const e=Phaser.Utils.Array.GetRandom(ROAD_EVENTS);
    for(let i=0;i<30;i++){
      const a=Math.random()*6.283,r=170+Math.random()*120,x=Phaser.Math.Clamp(this.hero.x+Math.cos(a)*r,100,this.WW-100),y=Phaser.Math.Clamp(this.hero.y+Math.sin(a)*r,100,this.WH-100);
      if(this.walk.blocked(x,y)||this.wn.some(n=>Math.hypot(n.x-x,n.y-y)<150))continue;
      const sp=this.add.image(x,y,'kd',e.npc).setDisplaySize(50,50).setDepth(9),glow=this.add.circle(x,y+12,34,0xffe08a,.28).setDepth(8),q=this.add.text(x,y-44,'?',{fontFamily:'Georgia',fontSize:'30px',fontStyle:'bold',color:'#ffe08a',stroke:'#000',strokeThickness:5}).setOrigin(.5).setDepth(9);
      this.tweens.add({targets:glow,scale:1.45,alpha:.08,yoyo:true,repeat:-1,duration:800});this.tweens.add({targets:q,y:q.y-8,yoyo:true,repeat:-1,duration:500});
      this.evt={id:'evt',kind:'event',x,y:y-30,def:e,label:'Talk: '+e.title,objs:[sp,glow,q]};
      if(!this.waypoint)this.waypoint={x,y:y+30,label:'Something on the road'};
      flash('Someone is on the road nearby…');FX.sfx('coin');return;
    }
    this.nextEvt=time+30000;
  }
  endEvent(){if(!this.evt)return;this.evt.objs.forEach(o=>o.destroy());this.evt=null;this.nextEvt=this.time.now+120000+Math.random()*120000;this.near=undefined;this.nearNode=null;this.refreshHint&&this.refreshHint();}
  openWorldMap(){
    if(this.mapUI)return;this.openNow();FX.sfx('click');
    const sc=Math.min((CW-80)/this.WW,(H-110)/this.WH),mw=this.WW*sc,mh=this.WH*sc,ox=(CW-mw)/2,oy=70;
    const c=this.mapUI=this.add.container(0,0).setScrollFactor(0).setDepth(950);
    const backdrop=this.add.graphics(),g=this.add.graphics();
    backdrop.fillStyle(0x12101b,.96).fillRect(0,0,CW,H);
    backdrop.fillStyle(0x362738).fillRect(ox-7,oy-7,mw+14,mh+14);
    c.add(backdrop);
    c.add(this.add.image(ox,oy,'world-ground').setOrigin(0).setScale(sc*48/WORLD_TILE_PIXELS).setAlpha(.76));
    c.add(g);
    g.lineStyle(2,0xe6ba72,.95).strokeRect(ox-4,oy-4,mw+8,mh+8);
    const T=(x,y,s,o={})=>{const tx=this.add.text(x,y,s,{fontFamily:'Georgia',fontSize:'15px',color:'#f3e6d3',stroke:'#000',strokeThickness:4,...o}).setOrigin(.5);c.add(tx);return tx;};
    T(CW/2,30,'World map of Cindergard',{fontSize:'26px',color:'#ffe08a',strokeThickness:6});
    T(CW/2,54,'Click a place to travel. Press Esc to close.',{fontSize:'14px',color:'#cdbfa3'});
    this.wn.forEach(n=>{
      const known=n.kind==='capital'||this.waypoint?.label===n.label||this.visited.has(n.id)||this.seen.has(Math.floor(n.x/64)+','+Math.floor(n.y/64));if(!known)return;
      const vis=this.visited.has(n.id),x=ox+n.x*sc,y=oy+n.y*sc;
      const icon=n.kind==='capital'?'castle':n.kind==='village'?'village':n.kind==='gather'?'gather':n.art==='caves'?'cave':n.art;
      g.fillStyle(0x2c2030,.94).fillCircle(x,y,14);
      g.lineStyle(1,vis?0xe9c477:0x807581,1).strokeCircle(x,y,14);
      c.add(this.add.image(x,y,'atlas-'+icon).setScale(2.35).setAlpha(vis?1:.72));
      T(x,y+22,n.label+(vis?'':' (not visited)'),{fontSize:'13px'});
      const z=this.add.circle(x,y,16,0xffffff,.001).setInteractive({useHandCursor:true});c.add(z);z.on('pointerdown',()=>this.mapPick(n));
    });
    this.pois.forEach(o=>{
      if(!this.found.has(o.id))return;
      const x=ox+o.x*sc,y=oy+(o.y+30)*sc;
      g.fillStyle(0xffe08a,1).fillCircle(x,y,o.style?6:3);
      if(!o.style)return;
      const pin=this.add.circle(x,y,9,0xffffff,.001).setInteractive({useHandCursor:true});
      c.add(pin);
      pin.on('pointerdown',()=>{
        $('panel').innerHTML=`<h2>${esc(o.title)}</h2><p>${esc(o.text)}</p><button id="survey-walk">Walk there</button>`;
        $('survey-walk').onclick=()=>{
          this.target={x:o.x,y:o.y+30};
          this.waypoint={...this.target,label:o.title};
          this.closeWorldMap(true);
        };
      });
    });
    if(this.ghosts)for(const gh of this.ghosts.values()){g.fillStyle(gh.friend?0xffe08a:0x7fd8ff,1).fillCircle(ox+gh.sp.x*sc,oy+gh.sp.y*sc,5);g.lineStyle(1,0x000000,1).strokeCircle(ox+gh.sp.x*sc,oy+gh.sp.y*sc,5);}
    if(this.waypoint){g.lineStyle(2,0xffe08a,.9).strokeCircle(ox+this.waypoint.x*sc,oy+this.waypoint.y*sc,8);}
    const hx=ox+this.hero.x*sc,hy=oy+this.hero.y*sc,ring=this.add.circle(hx,hy,7,0xffffff,0).setStrokeStyle(2,0xffffff);c.add(ring);this.tweens.add({targets:ring,scale:2.2,alpha:0,duration:1100,repeat:-1});
    g.fillStyle(0xffffff,1).fillCircle(hx,hy,5);g.lineStyle(2,0x000000,1).strokeCircle(hx,hy,5);T(hx,hy-16,'You',{fontSize:'13px',color:'#ffffff'});
    $('panel').innerHTML='<h2>World map</h2><p>Click a place on the map to walk or travel there.\n\nYou can fast travel only to places you have already walked to.</p>';
  }
  closeWorldMap(full){
    if(!this.mapUI)return;this.mapUI.destroy(true);this.mapUI=null;
    if(full){this.open=false;this.registry.set('closable',false);$('panel').innerHTML='';this.refreshHint&&this.refreshHint();}
  }
  mapPick(n){
    const vis=this.visited.has(n.id),d=Math.round(Math.hypot(this.hero.x-n.x,this.hero.y-n.y)/10);
    $('panel').innerHTML=`<h2>${esc(n.label)}</h2><p>${d} paces away. ${vis?'You have been here before.':'You have not been here yet. Walk there first to unlock fast travel.'}</p>`+
      '<button id="m-walk" data-desc="Marks it on your compass and walks you there. Press any move key to take over.">Walk there</button>'+
      `<button id="m-fast" ${vis?'':'disabled'} data-desc="${vis?'Instantly appear at this place.':'Locked until you have walked there once.'}">Fast travel${vis?'':' (locked)'}</button>`+
      '<button id="m-back">Back to map</button>';
    $('m-walk').onclick=()=>{this.waypoint={x:n.x,y:n.y+50,label:n.label};this.target={x:n.x,y:n.y+50};this.closeWorldMap(true);flash('Waypoint set: '+n.label+'. Move keys take over.');};
    $('m-fast').onclick=()=>{if(!vis)return;this.walk.place(this.hero,n.x,n.y+50);this.target=null;this.waypoint=null;this.closeWorldMap(true);this.cameras.main.flash(300,255,255,255);FX.sfx('level');this.reveal(true);flash('You arrive at '+n.label+'.');};
    $('m-back').onclick=()=>{this.closeWorldMap();this.openWorldMap();};
  }
  drawWaypoint(time){
    const g=this.wpG;g.clear();if(!this.waypoint||(this.waypoint.quest&&!questsVisible)){this.wpT.setText('');return;}
    const w=this.waypoint,cam=this.cameras.main,d=Math.hypot(this.hero.x-w.x,this.hero.y-w.y);
    if(d<70){this.waypoint=null;this.wpT.setText('');flash('You arrived at '+w.label+'.');FX.sfx('coin');return;}
    const sx=w.x-cam.scrollX,sy=w.y-cam.scrollY,inside=sx>30&&sx<CW-30&&sy>60&&sy<H-30,bob=Math.sin(time/220)*5;
    g.fillStyle(0xffe08a,1).lineStyle(2,0x000000,1);
    if(inside){g.fillTriangle(sx-10,sy-40+bob,sx+10,sy-40+bob,sx,sy-24+bob);this.wpT.setPosition(sx,sy-54+bob).setText(w.label+' · '+Math.round(d/10)+' paces');}
    else{const cx=CW/2,cy=H/2,a=Math.atan2(sy-cy,sx-cx),ex=Phaser.Math.Clamp(cx+Math.cos(a)*2000,50,CW-50),ey=Phaser.Math.Clamp(cy+Math.sin(a)*2000,80,H-60),ca=Math.cos(a),sa=Math.sin(a);
      g.fillTriangle(ex+ca*18,ey+sa*18,ex-ca*8-sa*11,ey-sa*8+ca*11,ex-ca*8+sa*11,ey-sa*8-ca*11);this.wpT.setPosition(ex-ca*10,ey-sa*10+(sa>0?-26:26)).setText(w.label+' · '+Math.round(d/10)+' paces');}
  }
  markFound(o){o.tw&&o.tw.stop();o.g.setVisible(false);o.s.setScale(1.3).setAlpha(.65).setTint(0xb0b5c6);}
  saveExplore(){try{localStorage.setItem(this.fogKey,JSON.stringify([...this.seen]));localStorage.setItem(this.poiKey,JSON.stringify([...this.found]));localStorage.setItem(this.visKey,JSON.stringify([...this.visited]));}catch(e){}}
  reveal(force){
    const cx=Math.floor(this.hero.x/64),cy=Math.floor(this.hero.y/64),k=cx+','+cy;
    if(!force&&k===this.cell)return;this.cell=k;
    if(!this.seen.has(k)){this.seen.add(k);if(this.seen.size%12===0)this.saveExplore();}
    this.eraseFog(cx*64+32,cy*64+32);
    const mw=this.mmW,sc=mw/this.WW,ox=CW-mw-10,g=this.mm;g.clear();g.fillStyle(0x000000,.65).fillRect(ox,10,mw,this.mmH);g.lineStyle(2,0xf3e6d3,.9).strokeRect(ox,10,mw,this.mmH);
    g.fillStyle(0x6aa05a,.85);this.seen.forEach(kk=>{const [a,b]=kk.split(',').map(Number);g.fillRect(ox+a*64*sc,10+b*64*sc,64*sc+1,64*sc+1);});
    this.wn.forEach(n=>{if(n.kind==='capital'||this.seen.has(Math.floor(n.x/64)+','+Math.floor(n.y/64))){g.fillStyle(n.kind==='capital'?0xffd24a:n.kind==='gather'?0x5ec27a:0xe0705a,1).fillCircle(ox+n.x*sc,10+n.y*sc,3.5);}});
    g.fillStyle(0xffffff,1).fillCircle(ox+this.hero.x*sc,10+this.hero.y*sc,3);
    const total=Math.ceil(this.WW/64)*Math.ceil(this.WH/64);
    const biome=kingdomBiome(this.hero.x/48,this.hero.y/48,WORLD_COLS,WORLD_ROWS);
    this.counter.setText(biome.name+'   ·   ✦ Discoveries '+this.found.size+'/'+this.pois.length+'   ·   Explored '+Math.min(100,Math.round(this.seen.size/total*100*1.8))+'%');
  }
  update(time,dt){
    if(this.dusk&&time>(this.duskT||0)){this.duskT=time+1500;const ph=((Date.now()/1000)%480)/480,s=Math.sin(ph*6.2832-1.2),k=Phaser.Math.Clamp((.45-s)/1.1,0,1),warm=Phaser.Math.Clamp(1-Math.abs(s-.1)*4,0,1);const c=Phaser.Display.Color.Interpolate.ColorWithColor(new Phaser.Display.Color(20,24,90),new Phaser.Display.Color(200,90,40),100,Math.round(warm*100));this.dusk.setFillStyle(Phaser.Display.Color.GetColor(c.r,c.g,c.b),Math.max(0,k*.28-.04+(warm*.06)));this.todName=k>.7?'Night':warm>.5?(s>0?'Evening':'Dawn'):'Day';}

    if(this.open)return;
    const k=this.keys,mounted=k.ride.isDown && game.claimed?.includes('mount:horse');
    const sp=(mounted?690:k.ride.isDown?410:275)*dt/1000;let dx=(k.right.isDown||k.d.isDown)-(k.left.isDown||k.a.isDown),dy=(k.down.isDown||k.s.isDown)-(k.up.isDown||k.w.isDown);
    if(dx || dy || this.target){
      this.walk.advance(this, dx, dy, sp);
      this.puff+=dt;if(this.puff>170){this.puff=0;const d=this.add.circle(this.hero.x,this.hero.y+22,4,0xd9c79a,.6).setDepth(9);this.tweens.add({targets:d,scale:2.6,alpha:0,duration:480,onComplete:()=>d.destroy()});}
      this.reveal();}
    const gate=this.capitalGate;
    if(game.mode==='TOWN' && Math.abs(this.hero.x-gate.x)<gate.halfWidth &&
        this.hero.y+24<=gate.y+6 && this.hero.y+24>=gate.y-48){
      this.enterCapital();
      return;
    }
    this.horse.setVisible(!!mounted).setPosition(this.hero.x,this.hero.y+12).setScale(this.hero.flipX?-1:1,1);
    this.hshadow.setPosition(this.hero.x,this.hero.y+24);
    let best=null,bd=80;for(const n of this.wn){const dist=Math.hypot(this.hero.x-n.x,this.hero.y-(n.y+30));if(dist<bd){bd=dist;best=n;}}
    for(const o of this.pois){const dist=Math.hypot(this.hero.x-o.x,this.hero.y-o.y-30);if(dist<70&&dist<bd){bd=dist;best=o;}}
    if(this.evt){const d=Math.hypot(this.hero.x-this.evt.x,this.hero.y-this.evt.y-30);if(d<85&&d<bd){bd=d;best=this.evt;}}
    if(this.nearGhost&&game.mode==='TOWN'&&this.nearGhost.d<bd){const g=this.nearGhost;bd=g.d;best={id:'pl'+g.id,kind:'player',x:g.x,y:g.y,gid:g.id,gname:g.name,label:'Invite '+g.name+' to a dungeon'};}
    if(!this.evt&&!this.open&&time>this.nextEvt)this.spawnEvent(time);
    if(best&&best.kind!=='poi'&&best.kind!=='event'&&best.kind!=='player'&&!this.visited.has(best.id)){this.visited.add(best.id);this.saveExplore();flash('Fast travel unlocked: '+best.label);FX.sfx('level');}
    this.drawWaypoint(time);
    // Sticky target: keep what the player is already looking at while it is still near (wider leave distance), so prompts never flicker or swap just before Enter.
    {const cur=this.nearNode;if(cur&&(!best||cur.id!==best.id)){
      let d=1e9,lim=100;
      if(cur.kind==='player'){const g=this.ghosts&&this.ghosts.get(cur.gid);if(g&&game.mode==='TOWN'){d=Math.hypot(this.hero.x-g.sp.x,this.hero.y-g.sp.y);lim=150;}}
      else if(cur.kind==='poi'||cur.kind==='event'){d=Math.hypot(this.hero.x-cur.x,this.hero.y-cur.y-30);lim=105;}
      else if(this.wn.includes(cur)){d=Math.hypot(this.hero.x-cur.x,this.hero.y-(cur.y+30));lim=112;}
      if(d<lim&&(cur.kind!=='player'||this.ghosts.get(cur.gid)))best=cur.kind==='player'?{...cur,x:this.ghosts.get(cur.gid).sp.x,y:this.ghosts.get(cur.gid).sp.y}:cur;}}
    const id=best?best.id:null;if(id!==this.near){this.near=id;this.nearNode=best;this.refreshHint();}
    for(const m of this.mobs){
      const dh=Math.hypot(this.hero.x-m.sp.x,this.hero.y-m.sp.y);
      if(dh<210&&time>this.lastEnc+9000){const scale=Math.min(1,70*dt/1000/Math.max(1,dh));this.walk.move(m.sp,(this.hero.x-m.sp.x)*scale,(this.hero.y-m.sp.y)*scale);m.sp.setFlipX(this.hero.x<m.sp.x);m.sp.setTint(0xffb0b0);}
      else{m.sp.clearTint();if(time>m.next){m.next=time+2500+Math.random()*2500;m.tx=m.hx+Phaser.Math.Between(-120,120);m.ty=m.hy+Phaser.Math.Between(-90,90);}
        const vx=m.tx-m.sp.x,vy=m.ty-m.sp.y,d=Math.hypot(vx,vy);if(d>3){const scale=Math.min(1,30*dt/1000/d);this.walk.move(m.sp,vx*scale,vy*scale);m.sp.setFlipX(vx<0);}}
      if(dh<50&&this.walk.clear(m.sp,this.hero)&&time>this.lastEnc+9000){this.lastEnc=time;this.cameras.main.shake(220,.008);FX.sfx('hurt');this.nearNode=m.n;this.openNow();flash('A creature blocks your path!');this.showPanel(m.n);return;}
    }
  }
  enterCapital(){
    this.registry.set('enterKingsGate',true);
    this.scene.start('town');
  }
  showPanel(n){
    const scene=this,p=$('panel');
    if(n.kind==='poi'){const first=!this.found.has(n.id);if(first){this.found.add(n.id);this.markFound(n);n.label='Re-read: '+n.title;FX.sfx('level');FX.burst(this,n.x,n.y+30,0xffe08a,26,240);this.reveal(true);this.saveExplore();}p.innerHTML=`<h2>${esc(n.title)}</h2><p>${esc(n.text)}${first?'\n\n✦ New discovery ('+this.found.size+'/'+this.pois.length+')':''}</p>`;this.registry.set('closable',true);return;}    if(n.kind==='player'){
      this.registry.set('closable',true);const cs=(game.dungeonContracts||[]);
      p.innerHTML=`<h2>Invite ${esc(n.gname)}</h2><p>Choose a two-player dungeon. They will get an invitation and join your party when they accept.</p>`+cs.map((c,i)=>`<button id="iv${i}" ${c.unlocked?'':'disabled'}>${esc(c.name)} (Lv ${c.minLevel}–${c.maxLevel})${c.unlocked?'':' · locked'}</button>`).join('');
      cs.forEach((c,i)=>{const el=$('iv'+i);if(el&&c.unlocked)el.onclick=async()=>{
        p.querySelectorAll('button').forEach(x=>x.disabled=true);
        try{party=await api('/api/coop/create',{dungeon:c.id});await api('/api/presence/invite',{to:n.gid,code:party.id,label:c.name});game=await api('/api/game');flash('Invitation sent to '+n.gname+'.');scene.scene.start('dungeon');}
        catch(e){flash(e.message);scene.game.events.emit('uiClose');}};});
      return;
    }
    if(n.kind==='event'){
      const e=n.def;this.registry.set('closable',true);
      p.innerHTML=`<h2>${esc(e.title)}</h2><p>${esc(e.text)}</p>`+e.choices.map(([c,l])=>`<button id="ev-${c}">${esc(l)}</button>`).join('');
      e.choices.forEach(([c])=>{$('ev-'+c).onclick=async()=>{
        p.querySelectorAll('button').forEach(x=>x.disabled=true);
        try{game=await api('/api/command',{version:game.version,action:'event',value:e.id+':'+c});const msg=game.log[game.log.length-1];scene.endEvent();FX.sfx('coin');
          p.innerHTML=`<h2>${esc(e.title)}</h2><p>${esc(msg)}</p><button id="ev-ok">Continue</button>`;$('ev-ok').onclick=()=>scene.game.events.emit('uiClose');}
        catch(err){flash(err.message);scene.endEvent();scene.game.events.emit('uiClose');}};});
      return;
    }
    const inTown=game.mode==='TOWN';
    if(n.kind==='capital'){
      const away=!inTown?`<p><strong>Expedition in progress${game.route?': '+esc(game.route.name):''}</strong>${game.mode==='COMBAT'?' · in combat':''}</p>`:'';
      p.innerHTML=`<h2>Cindergard</h2>${away}<p>The capital: inn, forge, market and guild.</p><button id="go-town">${inTown?'Enter the capital':'Resume expedition →'}</button>`;
      $('go-town').onclick=()=>{if(inTown)scene.enterCapital();else go(scene);};
    }else if(n.kind==='village'){
      if(!n.open){p.innerHTML=`<h2>${esc(n.label)}</h2><p>Reach this region first.</p>`;}
      else{p.innerHTML=`<h2>${esc(n.label)}</h2><p>${esc(VILLAGES[n.vid].sub)}</p><button id="go-vil" ${inTown?'':'disabled'}>Enter ${esc(n.label)}</button>${inTown?'':'<p><small>Finish your expedition first.</small></p>'}`;$('go-vil').onclick=()=>{scene.game.registry.set('village',n.vid);scene.scene.start('village');};}
    }else if(n.kind==='gather'){
      if(!n.open){p.innerHTML=`<h2>${esc(n.label)}</h2><p>Story locked.</p>`;}else showScreen(scene,'gather',n.g.id);
    }else{
      const r=n.region,routes=(game.routes||[]).filter(x=>x.area===r.id);
      if(this._bn!==n.id){this._bn=n.id;FX.banner(r.name,r.subtitle||'');}
      const cur=routes.find(x=>x.unlocked&&!x.complete)||routes.filter(x=>x.unlocked).at(-1);
      p.innerHTML=`<h2>${esc(r.name)}</h2><p>Recommended levels ${esc(r.minLevel)}–${esc(r.maxLevel)} · ${r.unlocked?'Route open':'Story locked'}</p>`+
        (cur?`<p><strong>${esc(cur.name)}</strong><br><small>${cur.complete?'Patrol route':esc(cur.mission)}</small></p><button id="setout" ${inTown?'':'disabled'}>${cur.complete?'Hunt':'Set out'} →</button>${inTown?'':'<p><small>Finish your current expedition first.</small></p>'}`:'<p>This passage is held by monsters.</p>');
      const b=$('setout');if(b)b.onclick=async()=>{b.disabled=true;
        try{game=await api('/api/command',{version:game.version,action:'adventure',value:cur.area+':'+cur.index});go(scene);}
        catch(e){flash(e.message);if(e.status===409)game=await api('/api/game');b.disabled=false;}};
    }
  }
}

// Pick the right 2D scene for the current game mode; combat and other screens stay in the classic UI for now.
const TRAIL_MODES=['TRAIL','SHRINE','COMPLETE','DEFEAT','OBJECTIVE'];
let lastLevel=game.player.level;
function go(scene){
  if(game.player.level>lastLevel){FX.sfx('level');FX.banner('LEVEL UP!','You reached level '+game.player.level);}
  lastLevel=game.player.level;
  if(game.mode==='TOWN')scene.scene.start('map');
  else if(game.mode==='COMBAT')scene.scene.start('combat');
  else if(TRAIL_MODES.includes(game.mode))scene.scene.start('route');
  else location.href='/?classic=1';
}
async function run(scene,action,value){
  const returningToHearthglen=action==='town' && game.mode==='COMPLETE' &&
    game.route?.name==='Old Timberline';

  const wasCombat=game.mode==='COMBAT'&&game.enemy;
  if(wasCombat)scene.registry.set('prevCombat',{name:game.enemy.name,eh:game.enemy.health,ph:game.player.health,pr:game.player.resource,act:String(value||'')});
  if(action==='combat'&&scene.heroSprite&&scene.enemySprite){
    const h=scene.heroSprite,e=scene.enemySprite,v=String(value||'');let wait=0;
    if(v==='DEFEND'){const r=scene.add.circle(h.x,h.y,64,0x66aaff,.25).setStrokeStyle(5,0x9ad0ff).setDepth(15);scene.tweens.add({targets:r,scale:1.6,alpha:0,duration:520});FX.sfx('click');wait=320;}
    else if(v==='POTION'){FX.burst(scene,h.x,h.y-20,0x7bff9a,26,200);wait=320;}
    else if(v!=='FLEE'){scene.tweens.add({targets:h,x:e.x-160,duration:150,yoyo:true,hold:70,ease:'Quad.easeOut'});if(v.startsWith('ability:'))FX.burst(scene,e.x,e.y,FX.spellColor?FX.spellColor(v):0xffd24a,24,300);wait=340;}
    if(wait)await new Promise(r=>setTimeout(r,wait));
  }
  try{
    game=await api('/api/command',{version:game.version,action,value:value??''});
    if(returningToHearthglen && game.mode==='TOWN'){
      scene.registry.set('village','hearthglen');
      scene.scene.start('village');
      return;
    }
    if(wasCombat&&game.mode!=='COMBAT'&&scene.enemySprite&&action==='combat'&&value!=='FLEE'){
      if(game.mode==='DEFEAT'){FX.sfx('defeat');scene.cameras.main.shake(400,.01);scene.tweens.add({targets:scene.heroSprite,angle:90,alpha:.3,y:scene.heroSprite.y+30,duration:700,onComplete:()=>go(scene)});return;}
      beastNote({name:scene.registry.get('prevCombat')?.name||''},true);FX.sfx('victory');FX.burst(scene,scene.enemySprite.x,scene.enemySprite.y,0xffd24a,40,380);
      scene.tweens.add({targets:scene.enemySprite,alpha:0,scale:scene.enemySprite.scale*.4,angle:25,duration:800,onComplete:()=>go(scene)});return;
    }
    go(scene);
  }
  catch(e){
    flash(e.message);
    // A lost response can mean the command already succeeded. Reconcile
    // with a read before restoring movement or unlocking combat controls.
    if (e.status === 409 || scene instanceof RouteScene || wasCombat) {
      try {
        game = await api('/api/game');
      } catch (refreshError) {
        flash(refreshError.message);
      }
      if (scene.scene.isActive()) go(scene);
    }
  }
}

// Expedition road: a walkable scrolling route. Encounters are visible on the road; walking into one starts the fight.
class RouteScene extends Phaser.Scene{
  constructor(){super('route');}
  preload(){kload(this);if(!this.textures.exists('cloud'))this.load.svg('cloud','/play/art/cloud.svg',{width:320,height:120});}
  create(){
    const route=game.route||{},room=Math.min(game.room||0,4),area=game.area||'WHISPERING_WOODS',shrine=['SHRINE','OBJECTIVE','COMPLETE','DEFEAT'].includes(game.mode),mo=game.missionObjective;
    const S=48,COLS=80,WW=COLS*S,WH=H,xs=[420,1180,1940,2700,3480],ROAD0=8,ROAD1=10;
    this.WW=WW;this.xs=xs;this.room=room;this.shrine=shrine;this.trig=false;this.puff=0;
    this.walk = new WalkSpace(60, ROAD0*S+30, xs[room]-70, (ROAD1+1)*S+50);
    this.foe = null;
    this.open = false;
    FX.enter(this,'route',null);
    const rnd=new Phaser.Math.RandomDataGenerator(['road'+(route.name||area)]);
    const BIOME={WHISPERING_WOODS:{tint:0xffffff,ov:0x0c1a0c,oa:.08,spark:0xcfe88a,kind:'wolf'},STONEFANG_CAVES:{tint:0x9a98b4,ov:0x120c1c,oa:.3,spark:0xffb870,kind:'spider'},FORGOTTEN_RUINS:{tint:0xb4b8a4,ov:0x0c1620,oa:.28,spark:0x9ad8ff,kind:'skeleton'},DRAGONS_SPIRE:{tint:0xc29a9a,ov:0x240c10,oa:.34,spark:0xff9a4a,kind:'winged'}}[area]||{tint:0xffffff,ov:0,oa:0,spark:0xffffff,kind:'wolf'};
    this.biome=BIOME;
    const tile = sceneryTiles(this, 0, BIOME.tint);
    const rows=Math.ceil(WH/S);
    for(let y=0;y<rows;y++)for(let x=0;x<COLS;x++){
      const road=y>=ROAD0&&y<=ROAD1,edge=road&&(y===ROAD0||y===ROAD1);
      if(road)tile(x,y,edge?(y===ROAD0?13:37):(rnd.frac()<.18?39+rnd.between(0,3):25),0);
      else{const r=rnd.frac();tile(x,y,r<.07?1:r<.12?2:0,0);}
    }
    for(let i=0;i<260;i++){
      const x=rnd.between(0,COLS-1),y=rnd.between(0,rows-2);
      if(y>=ROAD0-1&&y<=ROAD1)continue;
      if(xs.some(sx=>Math.abs(sx-x*S)<110&&y>=ROAD0-3&&y<=ROAD1+3))continue;
      const k=rnd.between(0,3);
      if(area==='WHISPERING_WOODS'){tile(x,y,k===0?3:k===1?4:k===2?27:28,2);if(k<2)tile(x,y+1,k===0?15:16,2);}
      else if(area==='STONEFANG_CAVES'){tile(x,y,43,2);if(k===0)tile(x+1,y,43,2);}
      else if(area==='FORGOTTEN_RUINS'){tile(x,y,k%2?64:65,2,'kd',0xb8c4b0);if(k===0)tile(x,y-1,64,2,'kd',0xb8c4b0);}
      else{tile(x,y,43,2);if(k<2)tile(x+1,y,k?27:28,2,'kt',0x9a6a6a);}
    }
    this.add.rectangle(WW/2,WH/2,WW,WH,BIOME.ov,BIOME.oa).setDepth(30);
    // start sign: walk here and press Enter to return to town
    this.signX=150;this.add.text(this.signX,ROAD0*S+10,'◀',{fontSize:'30px',color:'#ffe08a',stroke:'#000',strokeThickness:5}).setOrigin(.5).setDepth(5);
    this.add.text(this.signX,ROAD0*S-22,'Back to camp',{fontFamily:UFONT,fontSize:'15px',color:'#fff',stroke:'#000',strokeThickness:4}).setOrigin(.5).setDepth(5);
    // stops
    const names=['Departure','Front line','Waystation','Final approach','Guardian'];
    xs.forEach((sx,i)=>{
      const y=ROAD0*S+S*1.5;
      if(i<room||((game.mode==='OBJECTIVE'||game.mode==='COMPLETE')&&i===room)){this.add.text(sx,y+36,'✔',{fontSize:'26px',color:'#7bff9a',stroke:'#000',strokeThickness:5}).setOrigin(.5).setDepth(5);return;}
      if(i===2){ // waystation: campfire and spring
        this.add.rectangle(sx,y+12,70,18,0x3a2a1e).setDepth(4);
        const fire=this.add.text(sx,y-6,'🔥',{fontSize:'42px'}).setOrigin(.5).setDepth(6);this.tweens.add({targets:fire,scale:1.15,yoyo:true,repeat:-1,duration:420});
        this.add.text(sx-80,y+4,'⛺',{fontSize:'44px'}).setOrigin(.5).setDepth(5);this.add.text(sx+78,y+10,'💧',{fontSize:'34px'}).setOrigin(.5).setDepth(5);
        this.add.text(sx,y-52,i===room?'Waystation':'Waystation ahead',{fontFamily:UFONT,fontSize:'15px',color:'#ffe08a',stroke:'#000',strokeThickness:4}).setOrigin(.5).setDepth(6);
        if(i===room&&!shrine)this.stopObj=null;
        return;
      }
      const boss=i===4,kind=boss?enemyKind(route.guardian||''):BIOME.kind;
      if(boss){ // gate
        for (const x of [sx-130, sx+90]) this.walk.add(x, ROAD0*S+108, 40, 32);
        const g=this.add.graphics().setDepth(4);g.fillStyle(0x2a2230,1).fillRect(sx-130,ROAD0*S-90,40,230).fillRect(sx+90,ROAD0*S-90,40,230).fillRect(sx-130,ROAD0*S-120,260,36);g.lineStyle(3,0xffd24a,1).strokeRect(sx-130,ROAD0*S-120,260,36);
        this.add.text(sx,ROAD0*S-102,route.guardian?'☠ '+route.guardian:'☠ Guardian',{fontFamily:UFONT,fontSize:'17px',color:'#ffd24a',stroke:'#000',strokeThickness:4}).setOrigin(.5).setDepth(6);
      }
      if(i===room&&game.mode==='OBJECTIVE'){
        const esc2=mo&&mo.escort;const prop=this.add.text(sx,y,esc2?'🛒':'✦',{fontSize:esc2?'54px':'60px',color:'#9ad8ff',stroke:'#1a4a7a',strokeThickness:5}).setOrigin(.5).setDepth(8);
        this.tweens.add({targets:prop,scale:1.18,yoyo:true,repeat:-1,duration:700});this.add.text(sx,y-62,esc2?'Supply wagon':'Hostile ward',{fontFamily:UFONT,fontSize:'16px',color:'#bfe9ff',stroke:'#000',strokeThickness:4}).setOrigin(.5).setDepth(9);
      }else if(i===room&&(game.mode==='COMPLETE'||game.mode==='DEFEAT')){}
      else if(i===room){
        const sp=enemyImg(this,sx,y,kind,boss?150:92).setDepth(8);sp.setFlipX(true);this.foe=sp;
        this.add.ellipse(sx,y+40,boss?120:70,16,0x000000,.35).setDepth(7);
        this.tweens.add({targets:sp,y:sp.y-8,yoyo:true,repeat:-1,duration:900,ease:'Sine.easeInOut'});
        const ex=this.add.text(sx,y-(boss?110:70),'!',{fontFamily:'Georgia',fontSize:'34px',fontStyle:'bold',color:'#ff6b4a',stroke:'#000',strokeThickness:6}).setOrigin(.5).setDepth(9);this.tweens.add({targets:ex,y:ex.y-8,yoyo:true,repeat:-1,duration:420});
      }else this.add.text(sx,y,'?',{fontFamily:'Georgia',fontSize:'30px',color:'#cdbfa3',stroke:'#000',strokeThickness:5}).setOrigin(.5).setDepth(5).setAlpha(.7);
    });
    // clouds and ambience (screen space)
    const amb=this.add.particles(0,0,'spark',{x:{min:0,max:CW},y:{min:0,max:H},lifespan:5200,speed:{min:5,max:14},angle:{min:0,max:360},scale:{start:.35,end:0},alpha:{start:.8,end:0},tint:BIOME.spark,frequency:150,blendMode:'ADD'}).setDepth(800).setScrollFactor(0);
    // hero
    const sx0=room===0?220:xs[room-1]+110;
    const spawnY = ROAD0*S + (room === 4 ? 66 : 102);
    this.hshadow=this.add.ellipse(sx0,spawnY+26,40,12,0x000000,.4).setDepth(9);
    this.hero=heroImg(this,sx0,spawnY,54).setDepth(10);
    this.walk.place(this.hero);
    const prev=this.registry.get('prevRoom');this.registry.set('prevRoom',room);
    this.keys=this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT');
    const cam=this.cameras.main;cam.setBackgroundColor('#14100e');cam.setSize(CW,H);cam.setBounds(0,0,WW,WH);cam.startFollow(this.hero,true,.12,.12,-60,0);cam.setRoundPixels(true);
    this.target=null;
    this.input.on('pointerdown',p=>{if(this.open||this.shrine||this.trig||p.y>H)return;this.target={x:Phaser.Math.Clamp(p.worldX,60,this.walk.bounds.right),y:Phaser.Math.Clamp(p.worldY,ROAD0*S+30,(ROAD1+1)*S+50)};});
    // HUD
    const hud=this.add.text(14,10,(route.name||'Expedition')+'  ·  Stop '+(room+1)+' of 5: '+names[room],{fontFamily:UFONT,fontSize:'18px',color:'#ffe08a',stroke:'#000',strokeThickness:5}).setScrollFactor(0).setDepth(60);
    this.add.text(14,34,room===4?(route.guardianScene||'The guardian waits beyond the gate. Watch for heavy strikes.'):room===2?'Reach the waystation to rest and choose supplies.':'Walk east to meet what is ahead. Esc for the menu.',{fontFamily:UFONT,fontSize:'14px',color:'#f3e6d3',stroke:'#000',strokeThickness:4}).setScrollFactor(0).setDepth(60);
    if(game.routeHazard)this.add.text(14,58,'⚑ '+game.routeHazard.title+': '+game.routeHazard.rule,{fontFamily:UFONT,fontSize:'14px',color:'#ffd24a',stroke:'#000',strokeThickness:4,wordWrap:{width:Math.max(260,(CW-560)/2)}}).setScrollFactor(0).setDepth(60);
    if(prev!==room)FX.banner('Stop '+(room+1)+': '+names[room],room===0?(route.opening||'').slice(0,90):room===4?(route.guardian||''):(route.mission||''));
    if(shrine){
      this.events.once('shutdown',()=>{$('panel').innerHTML='';this.registry.set('closable',false);});
      const p=$('panel'),m=game.mode;
      p.innerHTML=m==='SHRINE'?'<h2>The waystation</h2><p>'+(route.waystation?esc(route.waystation)+'\n\n':'')+'A spring and a supply cache. Pick one.</p><button id="c-spring">Spring (+'+(area==='WHISPERING_WOODS'&&(game.claimed||[]).includes('side:done:lost_patrol')?60:45)+'% health)</button><button id="c-cache">Take supplies'+(area==='STONEFANG_CAVES'&&(game.claimed||[]).includes('side:done:night_shift')?' (+2 potions)':'')+'</button><button id="c-town">Return to camp</button>'
        :m==='OBJECTIVE'?`<h2>${esc(mo?.title||'The task')}</h2><p>${esc(mo?.help||'')}</p><p>The fight is won. Press the button below once to secure the site and the road opens.${mo?.escort?' (Supply integrity '+esc(mo.integrity)+'/100)':''}</p><button id="c-obj">${esc(mo?.action||'Finish the task')}</button><button id="c-town">Return to camp</button>`
        :m==='COMPLETE'?`<h2>${esc(route.name||'Expedition')} complete</h2><p>${esc(shortLine(route.ending||'A trail reclaimed.'))}${String(game.story?.action).startsWith('report')&&(game.routes||[]).some(r=>r.name===route.name&&r.index%3===2)?' Report to Captain Elin in Cindergard to finish the chapter.':''}</p><button id="c-town">${route.name==='Old Timberline'?'Return to Hearthglen':'Return to town'}</button>`
        :`<h2>${game.player.health>0?'The convoy is lost':'Defeated'}</h2><p>${game.player.health>0?'Raiders broke the wagons. Next time, Escort when integrity runs low.':'You fell. Tip: enemies wind up before big hits. Defend after a wind-up, and use abilities.'}</p><button id="c-recover">Recover in town</button>`;
      const on=(id,a,v='')=>{const el=$(id);if(el)el.onclick=()=>{p.querySelectorAll('button').forEach(x=>x.disabled=true);run(this,a,v);};};
      on('c-spring','spring');on('c-cache','cache');on('c-obj','objective');on('c-town','town');on('c-recover','recover');
      this.hero.setPosition(game.mode==='OBJECTIVE'?xs[room]+110:xs[room]-60,ROAD0*S+S*1.5+30);
      this.hshadow.setPosition(this.hero.x,this.hero.y+26);
      if(game.mode==='DEFEAT')this.hero.setAngle(90).setAlpha(.75);
      if(game.mode==='COMPLETE'){FX.sfx('victory');this.cameras.main.flash(500,255,230,160);FX.burst(this,this.hero.x,this.hero.y-20,0xffd24a,40,320);}
    }else{
      setupInteract(this,()=>{if(this.nearSign)this.returnPanel();},()=>hub(this));
      this.nearSign=false;this.refreshHint=()=>this.registry.set('hint',this.nearSign?'Return to town':'');this.refreshHint();
    }
  }
  returnPanel(){
    this.openNow();$('panel').innerHTML='<h2>Back to camp?</h2><p>You keep everything you have earned. The expedition ends here.</p><button id="r-yes">Return to town</button><button id="r-no">Keep walking</button>';
    $('r-yes').onclick=()=>run(this,'town');$('r-no').onclick=()=>{this.game.events.emit('uiClose');};
  }
  update(time,dt){
    if(this.shrine||this.open||this.trig)return;
    const k=this.keys,sp=275*dt/1000;let dx=(k.RIGHT.isDown||k.D.isDown)-(k.LEFT.isDown||k.A.isDown),dy=(k.DOWN.isDown||k.S.isDown)-(k.UP.isDown||k.W.isDown);
    const stopX=this.walk.bounds.right;
    if(dx || dy || this.target){
      this.walk.advance(this, dx, dy, sp);
      this.puff+=dt;if(this.puff>170){this.puff=0;const d=this.add.circle(this.hero.x,this.hero.y+22,4,0xd9c79a,.6).setDepth(9);this.tweens.add({targets:d,scale:2.6,alpha:0,duration:480,onComplete:()=>d.destroy()});}
    }
    this.hshadow.setPosition(this.hero.x,this.hero.y+26);
    const near=Math.abs(this.hero.x-this.signX)<90;if(near!==this.nearSign){this.nearSign=near;this.refreshHint&&this.refreshHint();}
    if(this.hero.x>=stopX-4&&game.mode==='TRAIL'){this.trig=true;this.engage();}
  }
  engage(){
    const room=this.room;this.target=null;
    if(room===2){ // waystation: no fight, just arrive
      FX.sfx('level');this.cameras.main.flash(250,255,230,160);this.time.delayedCall(350,()=>run(this,'continue'));return;
    }
    FX.sfx('hurt');this.cameras.main.shake(260,.01);
    if(this.foe){this.tweens.add({targets:this.foe,x:this.hero.x+70,duration:260,ease:'Quad.easeIn'});this.foe.setTint(0xffb0b0);}
    this.tweens.add({targets:this.hero,x:this.hero.x-14,duration:120,yoyo:true});
    this.time.delayedCall(520,()=>{this.cameras.main.flash(220,255,255,255);this.time.delayedCall(220,()=>run(this,'continue'));});
  }
}

class TrailScene extends Phaser.Scene{
  constructor(){super('trail');}
  preload(){if(!this.textures.exists('land'))this.load.svg('land','/landscape.svg',{width:1200,height:640});kload(this);}
  create(){
    const route=game.route,room=game.room||0,prev=this.registry.get('prevRoom');
    FX.enter(this,'trail',game.area==='DRAGONS_SPIRE'?'embers':'fireflies');
    this.add.image(W/2,H/2,'land').setDisplaySize(CW,H);
    this.add.rectangle(W/2,H/2,CW,H,0x000000,.25);
    this.add.text(W/2,40,route?route.name:'On the road',{fontFamily:'Georgia',fontSize:'34px',color:'#fff',stroke:'#000',strokeThickness:6}).setOrigin(.5);
    const names=['Departure','Front line','Waystation','Final approach','Guardian'],xs=[110,300,450,600,790],y=470;
    const g=this.add.graphics();g.lineStyle(8,0xddbf8b,.9);g.beginPath();g.moveTo(xs[0],y);xs.slice(1).forEach(x=>g.lineTo(x,y));g.strokePath();
    xs.forEach((x,i)=>{
      const done=i<room,here=i===room,boss=i===4;
      this.add.circle(x,y,boss?20:14,done?0x4f8f4a:here?0xe8a35a:0x555555).setStrokeStyle(3,0xf3e6d3);
      this.add.text(x,y+30,(i+1)+' · '+names[i],{fontFamily:'Georgia',fontSize:'14px',color:'#fff',stroke:'#000',strokeThickness:4}).setOrigin(.5,0);
      if(boss)this.add.text(x,y-8,'☠',{fontSize:'22px',color:'#fff'}).setOrigin(.5);
    });
    const hero=heroImg(this,xs[Math.min(prev??room,4)],y-34,56).setDepth(5);
    if(prev!==undefined&&prev!==room)this.tweens.add({targets:hero,x:xs[Math.min(room,4)],duration:1200,ease:'Sine.easeInOut'});
    this.tweens.add({targets:hero,y:y-40,yoyo:true,repeat:-1,duration:500});
    this.registry.set('prevRoom',room);
    // Story text for this stop
    const mo=game.missionObjective;
    const text=game.mode==='OBJECTIVE'&&mo?mo.title+': '+mo.help+'  (Work '+mo.progress+'/2'+(mo.escort?', supply integrity '+mo.integrity+'/100':'')+')'
      :game.mode==='SHRINE'?'A mossy spring and an abandoned supply cache. Choose one.'
      :game.mode==='COMPLETE'?(route?.ending||'A trail reclaimed.')
      :game.mode==='DEFEAT'?'You fell. Tip: enemies wind up before big hits. Defend after a wind-up, and use abilities.'
      :room===4?(route?.guardian||'Your quarry awaits.')+' Watch for heavy attacks.'
      :room===2?'A sheltered waystation. Running water, and a chance to catch your breath.'
      :room===0?(route?.opening||'The road begins.')
      :(route?.mission||'Press forward, or withdraw with your supplies.');
    const box=this.add.rectangle(W/2,200,760,160,0x14100e,.82).setStrokeStyle(2,0x6b4f3a);
    this.add.text(W/2,200,text,{fontFamily:'Georgia',fontSize:'20px',color:'#f3e6d3',wordWrap:{width:720},align:'center'}).setOrigin(.5);
    const p=$('panel'),m=game.mode;
    const b=(id,label,primary)=>`<button id="${id}" ${primary?'':'style="background:#4a3a2e"'}>${label}</button> `;
    p.innerHTML=`<h2>${esc(route?.name||'Expedition')}</h2><p>${m==='TRAIL'||m==='OBJECTIVE'?'Stop '+(room+1)+' of 5.':m==='COMPLETE'?'Expedition complete.':''} HP ${esc(game.player.health)}/${esc(game.player.maxHealth)}</p>`+
      (m==='TRAIL'?b('c-go',room===4?'Face the boss →':'Continue →',true)+b('c-town','Return to town')
      :m==='SHRINE'?b('c-spring','Drink · +45% health',true)+b('c-cache','Take supplies')
      :m==='OBJECTIVE'?b('c-obj',esc(mo?.action||'Finish the task'),true)
      :m==='COMPLETE'?b('c-town','Return to town →',true)
      :b('c-recover','Recover in town →',true));
    const on=(id,a,v)=>{const el=$(id);if(el)el.onclick=()=>{p.querySelectorAll('button').forEach(x=>x.disabled=true);run(this,a,v);};};
    on('c-go','continue');on('c-town','town');on('c-spring','spring');on('c-cache','cache');on('c-recover','recover');on('c-obj','objective');
  }
}

const enemyKind=n=>/Rootbound Warden/i.test(n)?'warden':/Ashwing|Victoria|Wyvern/i.test(n)?'dragon':/Rat/i.test(n)?'rat':/Boar/i.test(n)?'boar':/Spider/i.test(n)?'spider':/Wolf/i.test(n)?'wolf':/Skeleton/i.test(n)?'skeleton':/Knight|Cedric Ashford/i.test(n)?'knight':/Cultist/i.test(n)?'cultist':/Lich|Wraith/i.test(n)?'caster':/Golem|Guardian|Warden/i.test(n)?'golem':/Elemental/i.test(n)?'elemental':/Harpy|Gargoyle/i.test(n)?'winged':/Goblin|Orc|Troll/i.test(n)?'orc':'bandit';
// Layered fight backdrop: sky, distant silhouettes, mid-ground scenery, a tiled floor and a little light so the arena is a place, not a flat colour.
function fightBackdrop(sc,arena){
  const HZ=352,S=48,X0=-Math.ceil(OFFX/S)*S-S,X1=W+Math.ceil(OFFX/S)*S+S,rnd=new Phaser.Math.RandomDataGenerator(['arena'+arena]);
  const T={woodland:{sky:[0x6fa8d8,0xcfe6c4],far:0x2f5a3a,floor:0xffffff,fl:[0,1,2],shade:0x000000},cavern:{sky:[0x1f1a30,0x4a3e62],far:0x2c2540,floor:0xb4a8c8,fl:[25],shade:0x0a0612},
    ruins:{sky:[0x1b2a3c,0x56607a],far:0x252c3c,floor:0x9aa09a,fl:[25],shade:0x0a0e18},spire:{sky:[0x3a0f14,0xc2562a],far:0x2a0c10,floor:0x8a5a52,fl:[25],shade:0x200608}}[arena];
  const hex=(c,a)=>'rgba('+(c>>16&255)+','+(c>>8&255)+','+(c&255)+','+a+')';
  // gradients are painted once into canvas textures (Graphics gradients are re-drawn every frame and lag in Safari)
  const vgrad=(name,y,h,c0,a0,c1,a1,depth)=>{const key='fb-'+name+'-'+(X1-X0)+'-'+h;if(!sc.textures.exists(key)){const c=sc.textures.createCanvas(key,X1-X0,h),x=c.getContext(),g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,hex(c0,a0));g.addColorStop(1,hex(c1,a1));x.fillStyle=g;x.fillRect(0,0,X1-X0,h);c.refresh();}return sc.add.image(X0,y,key).setOrigin(0).setDepth(depth);};
  const g=sc.add.graphics().setDepth(-5);
  vgrad('sky'+arena,0,HZ+10,T.sky[0],1,T.sky[1],1,-5);
  // sun, moon or ember glow
  if(arena==='woodland'){sc.add.circle(150,100,50,0xfff6c8,.9).setDepth(-4);sc.add.circle(150,100,90,0xfff6c8,.18).setDepth(-4);}
  else if(arena==='ruins'){sc.add.circle(740,90,40,0xe8eefc,.85).setDepth(-4);sc.add.circle(740,90,80,0xcfe0ff,.15).setDepth(-4);}
  else if(arena==='spire'){const eg=sc.add.circle(450,HZ+30,260,0xff6a2a,.22).setDepth(-4);sc.tweens.add({targets:eg,alpha:.4,yoyo:true,repeat:-1,duration:1800});}
  // clouds / smoke drifting
  if(arena!=='cavern')for(let i=0;i<5;i++){const c=sc.add.ellipse(rnd.between(X0,X1),rnd.between(40,200),rnd.between(140,260),rnd.between(26,44),arena==='spire'?0x4a1a18:0xffffff,arena==='woodland'?.5:.12).setDepth(-3);sc.tweens.add({targets:c,x:c.x+rnd.between(60,140),yoyo:true,repeat:-1,duration:rnd.between(9000,16000),ease:'Sine.easeInOut'});}
  // far silhouettes along the horizon
  const far=(x,f,sheet,sc2,dy)=>sc.add.image(x,HZ+dy,sheet,f).setOrigin(.5,1).setScale(sc2).setTint(T.far).setAlpha(.9).setDepth(-2);
  for(let x=X0;x<X1;x+=rnd.between(46,90)){
    if(arena==='woodland'){far(x,rnd.between(3,4),'kt',4,6);far(x,15,'kt',4,52);}
    else if(arena==='cavern'){far(x,43,'kt',rnd.between(3,5),20);if(rnd.frac()<.5)far(x+10,43,'kt',rnd.between(5,7),24);}
    else if(arena==='ruins'){far(x,rnd.frac()<.5?64:65,'kd',rnd.between(4,6),20);}
    else{far(x,43,'kt',rnd.between(5,8),24);}
  }
  g.fillStyle(T.far,1).fillRect(X0,HZ+14,X1-X0,18);
  // floor: tiles with a darker, hazy far edge that fades toward the viewer
  for(let y=HZ+14,r=0;y<H;y+=S,r++)for(let x=X0;x<X1;x+=S){
    const f=T.fl[rnd.between(0,T.fl.length-1)],im=sc.add.image(x,y,arena==='ruins'||arena==='spire'?'kd':'kt',arena==='ruins'||arena==='spire'?49:f).setOrigin(0).setScale(3).setDepth(-1);
    im.setTint(T.floor);if(r===0)im.setAlpha(.9);}
  vgrad('haze'+arena,HZ+14,120,T.shade,.55,T.shade,0,0);
  // mid-ground scenery (in front of the horizon, behind the fighters)
  for(let i=0;i<9;i++){const x=rnd.between(X0+20,X1-20);if(x>130&&x<760&&Math.abs(x-450)<330&&rnd.frac()<.6)continue;
    const y=HZ+rnd.between(60,120);
    if(arena==='woodland'){sc.add.image(x,y-48,'kt',rnd.frac()<.5?3:4).setScale(3).setDepth(0).setAlpha(.95);sc.add.image(x,y,'kt',rnd.frac()<.5?15:16).setScale(3).setDepth(0).setAlpha(.95);}
    else if(arena==='ruins')sc.add.image(x,y,'kd',rnd.frac()<.5?64:65).setScale(3).setTint(0xb0b8b0).setDepth(0);
    else sc.add.image(x,y,'kt',43).setScale(3).setTint(arena==='spire'?0xa86a5a:0x8a8098).setDepth(0);}
  // grass tufts and mushrooms in the foreground
  if(arena==='woodland')for(let i=0;i<10;i++)sc.add.image(rnd.between(X0,X1),rnd.between(HZ+130,H-20),'kt',[27,28,29][rnd.between(0,2)]).setScale(3).setDepth(1).setAlpha(.9);
  // light: warm shafts in the woods, torches in caves, drifting embers handled by FX.enter ambience
  if(arena==='woodland')for(let i=0;i<4;i++){const s=sc.add.rectangle(120+i*210,160,46,520,0xfff2b0,.09).setAngle(18).setDepth(2);sc.tweens.add({targets:s,alpha:.03,yoyo:true,repeat:-1,duration:2600+i*500});}
  if(arena==='cavern'||arena==='ruins')[110,450,790].forEach((x,i)=>{const gl=sc.add.circle(x,HZ-70,46,arena==='cavern'?0xff9a3c:0x7ab8ff,.12).setDepth(1),fl=sc.add.circle(x,HZ-70,8,arena==='cavern'?0xffd24a:0xbfe0ff).setDepth(2);sc.add.rectangle(x,HZ-48,6,34,0x5a3b22).setDepth(1);sc.tweens.add({targets:[gl,fl],alpha:{from:.5,to:1},scale:{from:.9,to:1.15},yoyo:true,repeat:-1,duration:300+i*80});});
  // dark edges keep focus on the fight
  vgrad('edge',H-90,90,0x000000,0,0x000000,.5,3);
}
const arenaOf=k=>['rat','wolf','boar','bandit'].includes(k)?'woodland':['orc','spider','skeleton'].includes(k)?'cavern':['dragon','elemental','winged'].includes(k)?'spire':'ruins';

class CombatScene extends Phaser.Scene{
  constructor(){super('combat');}
  preload(){
    this.kind=enemyKind(game.enemy.name);
    if(this.kind==='dragon'&&!this.textures.exists('enemy-dragon'))this.load.svg('enemy-dragon','/play/art/enemy-dragon.svg',{width:600,height:340});
    if(!this.textures.exists('land'))this.load.svg('land','/landscape.svg',{width:1200,height:640});
    kload(this);
  }
  float(x,y,text,color){
    const t=this.add.text(x,y,text,{fontFamily:'Georgia',fontSize:'34px',fontStyle:'bold',color,stroke:'#000',strokeThickness:6}).setOrigin(.5).setDepth(20);
    this.tweens.add({targets:t,y:y-70,alpha:0,duration:1100,onComplete:()=>t.destroy()});
  }
  bar(x,y,w,label,val,max,color,prevVal){
    this.add.text(x,y-31,label,{fontFamily:'Georgia',fontSize:'16px',color:'#fff',stroke:'#000',strokeThickness:4});
    this.add.rectangle(x,y,w,16,0x000000,.7).setOrigin(0,.5).setStrokeStyle(2,0xf3e6d3);
    const fill=this.add.rectangle(x+1,y,0,12,color).setOrigin(0,.5);
    const pct=v=>Math.max(0,Math.min(1,v/Math.max(1,max)))*(w-2);
    fill.width=pct(prevVal??val);
    if(prevVal!==undefined&&prevVal!==val)this.tweens.add({targets:fill,width:pct(val),duration:700,delay:250});
    this.add.text(x+w,y-31,Math.max(0,val)+' / '+max,{fontFamily:'Georgia',fontSize:'15px',color:'#fff',stroke:'#000',strokeThickness:4}).setOrigin(1,0);
  }
  create(){
    const e=game.enemy,p=game.player,kind=this.kind,arena=arenaOf(kind);
    FX.enter(this,'combat',{woodland:'leaves',cavern:'dust',spire:'embers',ruins:'dust'}[arena]);
    let prev=this.registry.get('prevCombat');this.registry.remove('prevCombat');if(prev&&prev.name!==e.name)prev=null;
    if(!prev)beastNote(e,false);
    fightBackdrop(this,arena);
    this.add.ellipse(660,440,260,40,0x000000,.35);this.add.ellipse(220,520,170,30,0x000000,.35);
    // enemy
    const big=kind==='dragon';
    const enemy=this.enemySprite=enemyImg(this,660,big?330:300,kind,big?270:230);
    this.tweens.add({targets:enemy,y:enemy.y-8,yoyo:true,repeat:-1,duration:1400,ease:'Sine.easeInOut'});
    // hero
    const hero=this.heroSprite=heroImg(this,220,420,150);
    this.tweens.add({targets:hero,y:hero.y-6,yoyo:true,repeat:-1,duration:600,ease:'Sine.easeInOut'});
    // HUD
    this.add.text(W-30,22,(e.boss?'☠ ':e.elite?'★ Elite ':'')+e.name+(e.level?' · Lv '+e.level:''),{fontFamily:'Georgia',fontSize:'26px',color:e.elite?'#ffd24a':'#fff',stroke:'#000',strokeThickness:6}).setOrigin(1,0);
    this.bar(W-330,88,300,'ENEMY',e.health,e.maxHealth,0xc0392b,prev?.eh);
    {const wk=(e.weak||[]).length?'Weak: '+e.weak.join(', '):'',rs=(e.resists||[]).length?'Resists: '+e.resists.join(', '):'';
     if(wk)this.add.text(W-30,108,wk,{fontFamily:UFONT,fontSize:'15px',fontStyle:'bold',color:'#ffd24a',stroke:'#000',strokeThickness:4}).setOrigin(1,0);
     if(rs)this.add.text(W-30,wk?128:108,rs,{fontFamily:UFONT,fontSize:'14px',color:'#9ab6d6',stroke:'#000',strokeThickness:4}).setOrigin(1,0);}
    {const chips=[e.airborne?'In the air':'',e.pack?'Pack: '+e.pack:'',e.boneShield?'Bone shield: '+e.boneShield:''].filter(Boolean).join('  ·  ');
     if(chips)this.add.text(W-30,150,chips,{fontFamily:UFONT,fontSize:'16px',fontStyle:'bold',color:'#ffb070',stroke:'#000',strokeThickness:4}).setOrigin(1,0);}
    if(e.airborne)this.tweens.add({targets:enemy,y:enemy.y-60,duration:500,ease:'Sine.easeOut'});
    this.bar(30,H-70,300,(p.type||'HERO')+' · Lv '+p.level,p.health,p.maxHealth,0x4f8f4a,prev?.ph);
    this.bar(30,H-26,300,'RESOURCE',p.resource,p.maxResource,0x3b82f6,prev?.pr);
    // route hazard: the place itself, not an enemy warning
    if(game.hazard&&game.hazard.active){const hz=game.hazard,bx=this.add.rectangle(30,22,330,58,0x14100e,.8).setOrigin(0).setStrokeStyle(2,0x8a6a3a);
      this.add.text(42,28,'⚑ '+hz.title,{fontFamily:UFONT,fontSize:'17px',fontStyle:'bold',color:'#ffd24a'});
      this.add.text(42,52,hz.status||'',{fontFamily:UFONT,fontSize:'15px',color:'#f3e6d3',wordWrap:{width:306}});
      bx.setInteractive({useHandCursor:true}).on('pointerdown',()=>flash(hz.rule));
      tipOnce(this,'hazard-'+hz.title,hz.title+': '+hz.rule,{x:W/2,y:250,fixed:false});}
    // no enemy telegraph: you read the fight from its pattern and the combat log, not from a warning bar
    // animate what just happened
    if(prev){
      const dmg=prev.eh-e.health,hurt=prev.ph-p.health,isSpell=prev.act.startsWith('ability:');
      if(isSpell){const col=FX.spellColor(prev.act);FX.sfx('spell');FX.burst(this,enemy.x,enemy.y,col,36,340);if(/heal|prayer|light|renew|holy/i.test(prev.act))FX.burst(this,hero.x,hero.y-20,col,28,220);}
      if(dmg>0){FX.sfx(dmg>=Math.max(15,e.maxHealth*.25)?'crit':'hit');FX.burst(this,enemy.x,enemy.y,0xffe08a,14,240);}
      if(hurt>0){FX.sfx('hurt');this.cameras.main.shake(180,hurt>=p.maxHealth*.2?.014:.006);}
      else if(hurt<0)FX.sfx('heal');
      if(dmg>0){this.tweens.add({targets:enemy,x:enemy.x+14,yoyo:true,duration:90,repeat:2});enemy.setTint(0xff9999);this.time.delayedCall(350,()=>enemy.clearTint());this.float(enemy.x,enemy.y-110,'-'+dmg,'#ffd24a');}
      if(hurt>0){this.tweens.add({targets:hero,x:hero.x-14,yoyo:true,duration:90,repeat:2});hero.setTint(0xff6666);this.time.delayedCall(350,()=>hero.clearTint());this.float(hero.x,hero.y-100,'-'+hurt,'#ff6b6b');}
      else if(hurt<0)this.float(hero.x,hero.y-100,'+'+(-hurt),'#7bff9a');
      if(dmg<=0&&hurt<=0&&prev.pr===p.resource)this.float(W/2,260,'Turn resolved','#fff');
    }
    // one-time teaching tips
    {const pos={x:W/2,y:250,fixed:false},p0=p;
     if(game.tutorial){const log=(game.log||[]).slice(-4),at=re=>log.map(x=>re.test(x)).lastIndexOf(true),gi=at(/gathers strength/),bi=at(/brace/),tip=gi>bi?'The wolf is gathering strength. Its next bite is heavy: press 2 to Defend.':bi>=0?'Defend halved the blow. Now try an ability (5 and up): it costs resource but hits harder.':p0.health<p0.maxHealth*.5&&p0.potions>0?'You are hurt. Press 3 to drink a potion.':'Press 1 to Attack the wolf. Watch the log for its wind-up.';
       const tb=this.add.rectangle(W/2,236,720,52,0x14100e,.9).setStrokeStyle(2,0xffd24a).setDepth(30),tt=this.add.text(W/2,236,'Elin: '+tip,{fontFamily:UFONT,fontSize:'18px',color:'#ffe08a',wordWrap:{width:690},align:'center'}).setOrigin(.5).setDepth(31);
       this.tweens.add({targets:tb,alpha:.75,yoyo:true,repeat:-1,duration:800});}
     else tipOnce(this,'fight1','Press 1 to Attack, 2 to Defend. Learn how each enemy fights: big hits follow a wind-up turn.',pos);
     if(e.lesson)tipOnce(this,'boss-'+e.name,e.lesson,pos);
     if((e.weak||[]).length)tipOnce(this,'weak','Gold Weak shows what hurts it most. Use matching abilities for big damage.',pos);
     if(p0.health<p0.maxHealth*.4&&p0.potions>0)tipOnce(this,'lowhp','Low health. Use a Potion (press 3) before it is too late.',pos);}
    // buttons
    const pan=$('panel'),ab=(game.abilities||[]).filter(a=>a.unlockLevel<=p.level);
    const mo=game.missionObjective;
    const btn=(id,label,dis,prim,desc)=>`<button id="${id}" ${dis?'disabled':''} ${prim?'':'style="background:#4a3a2e"'} ${desc?'data-desc="'+esc(desc)+'"':''}>${label}</button> `;
    pan.innerHTML=`<div style="display:flex;flex-wrap:wrap;gap:4px;align-items:center">`+
      btn('a-atk','⚔ Attack',false,true,'A plain strike. Cheap, but abilities hit harder.')+btn('a-def','◇ Defend',false,false,'Halves the next hit and restores some resource. Good right after an enemy gathers its strength.')+btn('a-pot','♜ Potion ('+p.potions+')',p.potions===0||p.health===p.maxHealth)+btn('a-run','↗ Run',false,false,'Escape this fight and go back to town. You keep what you have, but the expedition ends.')+(mo&&mo.action?btn('a-obj','⚑ '+esc(mo.action),false,false,mo.help):'')+
      ``+`</div><div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px">`+
      ab.map(a=>`<button data-ab="${esc(a.id)}" ${a.cooldown>0||a.cost>p.resource?'disabled':''} style="background:#2f4a6b" title="${a.cost} resource · ${a.baseCooldown} turn cooldown">${esc(a.name)} <small>${a.cooldown?a.cooldown+'t':a.cost+'r'}</small></button>`).join('')+`</div>`;
    const lock=()=>pan.querySelectorAll('button').forEach(x=>x.disabled=true);
    const on=(id,a,v)=>{const el=$(id);if(el)el.onclick=()=>{lock();run(this,a,v);};};
    on('a-atk','combat','ATTACK');on('a-def','combat','DEFEND');on('a-obj','combat','OBJECTIVE');on('a-pot','combat','POTION');on('a-run','combat','FLEE');
    pan.querySelectorAll('[data-ab]').forEach(b=>b.onclick=()=>{lock();run(this,'combat','ability:'+b.dataset.ab);});
    this.input.keyboard.on('keydown-A',()=>{if(!$('a-atk').disabled){lock();run(this,'combat','ATTACK');}});
  }
}

class TownScene extends Phaser.Scene{
  constructor(key){super(key||'town');}
  preload(){
    kload(this);
  }
  create(){
    const id = this.vid || 'capital';
    worldIcons(this);
    this.city = buildTown(this, id, this.V, timberlineRestored());
    const {plan, homes, spawn} = this.city;
    const [cols,rows] = plan.size;
    const [cx,cy] = plan.square;
    FX.enter(this,this.vid?'village':'town',id==='ashwatch'?'embers':'leaves');
    this.dusk=this.add.rectangle(0,0,CW,H,0x14185a,.2).setOrigin(0).setScrollFactor(0).setDepth(35);
    this.folk=[];
    const residents=[...(this.V?.folk || ['Old Wick','Tilda','Brannoch','Mira','Pell','Sister Oona'].map(name=>[name])),...echoFolk(this.vid||'capital')];
    const positions=[[-5,0],[5,1],[-2,4],[7,2],[-7,3],[-3,1],[3,-2],[-8,1],[6,4],[1,3]];
    const count=this.vid ? Math.min(38,homes.length+residents.length) : 120;
    for(let i=0;i<count;i++){
      const named=i<residents.length;
      const home=i-residents.length;
      const [x,y]=named ? [cx+positions[i][0],cy+positions[i][1]] :
        home<homes.length ? homes[home] : [plan.streets[home%plan.streets.length],plan.lanes[home%plan.lanes.length]];
      const s=this.add.image(x*48,y*48,'kd',FOLK_FRAMES[i%FOLK_FRAMES.length]).setDisplaySize(44,44).setDepth(9);
      this.walk.place(s);
      s.home={x:s.x,y:s.y};
      s.sh=this.add.ellipse(s.x,s.y+20,30,10,0x000000,.25).setDepth(8);
      if(named){
        s.id='folk'+i;
        [s.nm,s.lines]=residents[i];
        s.talk=0;
        s.tag=this.add.text(s.x,s.y-28,s.nm,{fontFamily:'Georgia',fontSize:'14px',color:'#ffe4a0',stroke:'#30232e',strokeThickness:4}).setOrigin(.5,1).setDepth(11);
      }
      this.folk.push(s);
      this.wander(s);
    }
    this.townExtras();
    this.hero=heroImg(this,...spawn,54).setDepth(10);
    if(this.registry.get('waystoneArrival')===id){
      this.registry.remove('waystoneArrival');
      const stone=this.places.find(place=>place.id==='waystone');
      this.hero.setPosition(stone.x,stone.y+70);
    }
    if(id==='capital' && this.registry.get('enterKingsGate')){
      this.registry.remove('enterKingsGate');
      const gate=this.places.find(place=>place.id==='gate');
      this.hero.setPosition(gate.x,gate.y-105);
    }
    const resume=this.registry.get('resume');
    if(resume?.k===this.sys.settings.key){
      this.hero.setPosition(resume.x,resume.y);
      this.registry.remove('resume');
    }
    this.walk.place(this.hero);
    this.hshadow=this.add.ellipse(this.hero.x,this.hero.y+24,38,12,0x000000,.38).setDepth(9);
    this.tweens.add({targets:this.hero,scaleY:this.hero.scaleY*1.06,yoyo:true,repeat:-1,duration:450});
    const camera=this.cameras.main;
    camera.setSize(CW,H).setBounds(0,0,cols*48,rows*48).centerOn(this.hero.x,this.hero.y);
    camera.startFollow(this.hero,true,.15,.15,0,70);
    this.target=null;
    this.near=undefined;
    this.act2=new Set();
    this.candOrder=[];
    this.keys=this.input.keyboard.addKeys({up:'UP',down:'DOWN',left:'LEFT',right:'RIGHT',w:'W',a:'A',s:'S',d:'D',sprint:'SHIFT'});
    this.input.on('pointerdown',p=>{
      if(this.open || p.y>H)return;
      if(questsVisible && this.questHud?.getBounds().contains(p.x,p.y)){
        this.game.events.emit('uiJournal');
        return;
      }
      if(p.x>CW-192 && p.y<151){this.directory();return;}
      const point=camera.getWorldPoint(p.x,p.y);
      const b=this.walk.bounds;
      this.target={x:Phaser.Math.Clamp(point.x,b.left,b.right),y:Phaser.Math.Clamp(point.y,b.top,b.bottom)};
    });
    const style={fontFamily:'Georgia',fontSize:'17px',color:'#fff',stroke:'#171221',strokeThickness:4};

    this.wardText=this.add.text(CW/2,12,'',{...style,fontSize:'20px',color:'#ffe4a1',backgroundColor:'#231e2adb',padding:{x:12,y:5}}).setOrigin(.5,0).setScrollFactor(0).setDepth(960);
    this.questHud=this.add.text(14,46,'',{...style,fontSize:'15px',color:'#ffe0a0',
      backgroundColor:'#251e2ce8',padding:{x:8,y:5},align:'left'}).setScrollFactor(0).setDepth(967);
    this.questMarker=this.add.image(0,0,'atlas-secret').setScale(2.5).setDepth(46).setVisible(false);
    const mapX=CW-100, mapY=71;
    this.add.rectangle(mapX,mapY,178,126,0x1d1a24,.93).setStrokeStyle(2,0xe0be76).setScrollFactor(0).setDepth(960);
    this.mapScale=Math.min(170/cols,118/rows);
    this.add.image(mapX,mapY,'streets-'+id).setScale(this.mapScale/16).setScrollFactor(0).setDepth(961);
    for(const d of this.places){
      const x=mapX+(d.x/48-cols/2)*this.mapScale,y=mapY+((d.y+70)/48-rows/2)*this.mapScale;
      const icon={waystone:'waystone',stable:'horse',forge:'sword',market:'potion',vshop:'coin',barracks:'shield',keep:'castle'}[d.id];
      if(icon)this.add.image(x,y,'atlas-'+icon).setScale(.9).setScrollFactor(0).setDepth(962);
      else this.add.circle(x,y,2.5,0xffdc78).setScrollFactor(0).setDepth(962);
    }
    this.pin=this.add.circle(0,0,4,0xffffff).setStrokeStyle(2,0x12313f).setScrollFactor(0).setDepth(963);
    this.add.text(mapX,136,'M  Directions    Shift  Run',{...style,fontSize:'14px'}).setOrigin(.5,0).setScrollFactor(0).setDepth(964);
    const directions=()=>{if(!this.open)this.directory();};
    this.game.events.on('uiMap',directions);
    this.events.once('shutdown',()=>this.game.events.off('uiMap',directions));
    setupInteract(this,()=>{if(this.near==null)return;this.openNow();this.showPanel(this.near);},()=>hub(this));
    const labelOf=id=>{
      if(!id)return '';
      const d=this.places.find(d=>d.id===id) || this.tpois.find(o=>o.id===id);
      const f=this.folk.find(f=>f.id===id);
      return d?.label || (f?'Talk to '+f.nm:'');
    };
    this.pick=0;this.cands=[];
    this.refreshHint=()=>{
      let h=labelOf(this.near);
      if(h&&this.cands.length>1)h+='   ·   Tab: '+labelOf(this.cands[(this.pick+1)%this.cands.length].id);
      this.registry.set('hint',h);
    };
    this.refreshHint();
    installPresence(this,this.vid||'town');
    this.input.keyboard.addCapture('TAB');
    this.input.keyboard.on('keydown-TAB',()=>{
      if(this.open||this.cands.length<2)return;
      this.pick=(this.pick+1)%this.cands.length;
      this.near=this.cands[this.pick].id;
      FX.sfx('click');
      this.hintDirty=true;
    });
    if(!this.vid&&this.registry.get('guideToCaptain')){
      this.registry.remove('guideToCaptain');
      this.guideQuest({town:'capital',place:'barracks'});
    }
    if(this.vid)this.markVisited();
  }
  leaveCapital(){
    const capital=nodes.find(node=>node.kind==='capital');
    const x=capital.x*WORLD_SCALE;
    const y=Math.floor(capital.y*WORLD_SCALE/48)*48;
    this.registry.set('resume',{k:'map',x,y:y+94});
    this.scene.start('map');
  }
  openPack(){
    this.registry.set('resume',{k:this.sys.settings.key,x:this.hero.x,y:this.hero.y});
    this.registry.set('packFrom',this.sys.settings.key);
    this.scene.start('pack');
  }
  waystone(){
    const id=this.vid||'capital';
    const key='wf-waystones-'+game.player.name;
    let unlocked=new Set();
    try{unlocked=new Set(JSON.parse(localStorage.getItem(key)||'[]'));}catch(e){}
    const linked=unlocked.has(id);
    const panel=$('panel');
    const destinations=nodes.filter(node=>node.open && (node.kind==='capital'||node.kind==='village'))
      .map(node=>[node.vid||'capital',node.label]).filter(([target])=>target!==id&&unlocked.has(target));
    panel.innerHTML='<h2>Waystone</h2><p>'+(
      linked?(destinations.length?'Choose a town. Travel is free.':'Visit another town and attune its waystone to travel there.'):
      'Attune here to unlock free travel between linked towns.')+'</p>'+
      (linked?destinations.map(([,label],i)=>BTN('stone-'+i,label)).join(''):BTN('stone-link','Attune waystone'));
    if(!linked)$('stone-link').onclick=()=>{
      unlocked.add(id);
      try{localStorage.setItem(key,JSON.stringify([...unlocked]));}
      catch(e){flash('Could not save the waystone on this browser.');return;}
      this.waystone();
    };
    if(!linked)return;
    destinations.forEach(([target],i)=>{
      $('stone-'+i).onclick=()=>{
        this.registry.set('waystoneArrival',target);
        if(target!=='capital')this.registry.set('village',target);
        this.scene.start(target==='capital'?'town':'village');
      };
    });
  }
  questStop(quest){
    if(!quest)return null;
    const local=(this.vid||'capital')===quest.town;
    return this.places.find(place=>place.id===(local?quest.place:this.vid?'vgate':'gate'));
  }
  guideQuest(quest){
    const stop=this.questStop(quest);
    if(!stop)return;
    if((this.vid||'capital')!==quest.town)this.registry.set('roadDestination',quest.node);
    this.target={x:stop.x,y:stop.y+(stop.id==='gate'?84:70)};
  }
  directory(districts=false,coach=false){
    this.openNow();
    this.target=null;
    const plan=this.city.plan;
    const stops=plan.wards.map(([label,x,y])=>({label,x:(x+2.5)*48,y:(y+2)*48}));
    const doors=this.places.filter(d=>!d.id.startsWith('coach')).map(d=>({...d,y:d.y+70}));
    const order=['inn','market','forge','board','barracks','lodge','guild-estate','stable','waystone','gate','keep','vinn','vshop','velder','vgate'];
    const priority=d=>order.includes(d.id)?order.indexOf(d.id):order.length;
    const goals=districts?stops:doors.sort((a,b)=>priority(a)-priority(b));
    const panel=$('panel');
    panel.innerHTML='<h2>'+esc(plan.name)+(coach?' · Coach stops':' · Walk to')+'</h2>'+
      goals.map((d,i)=>'<button id="walk-'+i+'">'+esc(d.label)+'</button>').join('')+
      (coach?'':'<button id="change-list">'+(districts?'Shops and gates':'Districts')+'</button>');
    if(!coach)$('change-list').onclick=()=>this.directory(!districts);
    goals.forEach((d,i)=>{
      $('walk-'+i).onclick=()=>{
        this.game.events.emit('uiClose');
        if(coach){
          this.walk.place(this.hero,d.x,d.y);
          this.cameras.main.centerOn(this.hero.x,this.hero.y);
          this.cameras.main.flash(230,255,239,194);
        }else this.target={x:d.x,y:d.y};
      };
    });
  }
  townExtras(){
    const key=n=>'wf-'+n+'-'+(game.player.name||'x');

    const LORE=[['A loose cobblestone','Under it, a child’s tin soldier and a note: "Property of Pell. Keep out." You put it back.'],['The wishing well’s rim','Coins from a hundred travellers glint below. One is stamped with a dragon you do not recognise.'],['Scratched into the wall','"Ashwing was here first." Below it, in another hand: "No. We were."'],['A barrel behind the inn','Full of apples. A cat watches you, deeply unimpressed.'],['The old gatepost','Notches mark the height of every hero who left for the Spire. Very few notches have a second mark beside them.']];
    const POS=this.city.plan.secrets.map(([x,y])=>[x*48,y*48]);
    this.tkey=key(this.vid?'vpoi-'+this.vid:'townpoi');
    const found=new Set((()=>{try{return JSON.parse(localStorage.getItem(this.tkey))||[];}catch(e){return [];}})());
    this.tfound=found;
    this.tpois=(this.V?.secrets||LORE).map((l,i)=>{const o={id:'tp'+i,x:POS[i][0],y:POS[i][1],title:l[0],text:l[1]};o.label=found.has(o.id)?'Re-read: '+l[0]:'Something glints…';
      o.g=this.add.circle(o.x,o.y,16,0xffe08a,.35).setDepth(4);o.s=this.add.text(o.x,o.y,'✦',{fontSize:'24px',color:'#ffe08a',stroke:'#7a4a00',strokeThickness:3}).setOrigin(.5).setDepth(5);
      o.tw=this.tweens.add({targets:[o.g,o.s],scale:1.3,alpha:.6,yoyo:true,repeat:-1,duration:900+i*70});
      if(found.has(o.id)){o.tw.stop();o.g.setVisible(false);o.s.setText('◇').setScale(1).setAlpha(.8).setColor('#9a8f7c');}
      return o;});
  }
  talk(f){
    const pl=game.player,cleared=(game.cleared||[]).length;
    const L={
      folk0:['Seventy winters I have watched this gate, and I have buried more heroes than I can name. Do me a kindness and be the exception.','Mara\u2019s soup beats guard rations by a mile. I would know, I have eaten both for sixty years.',cleared?'You cleared a region? Hm. Maybe you are the one who finally proves me wrong.':'Not past the Whispering Woods yet? Everyone starts there. Few finish.'],
      folk1:['I sell nothing, but I hear everything, and what I hear from the Hollow Reach is silence. That worries me more than howling.','Have you spotted the glints? Little lights in town and out on the road. Travellers leave pieces of themselves behind.','Level '+pl.level+'? Well. Captain Elin will find a use for you, and she is not easy to impress.'],
      folk2:['Wolves are bolder every week. Whatever drives them, it is not hunger. They look afraid.','The forge keeps me in barrels and Iven in coin. Honest work, honest sweat, and I do not ask where the iron comes from.','Walk the roads at dusk and you will see the lanterns wake up. Pretty. Right up until the howling starts.'],
      folk3:['I swear the well is whispering. No, do not look! It stops when you look. It is shy, like my husband.','Someone carved a message on the east wall. I dare you to read it without getting a chill.'],
      folk4:['Shh! I am hiding from Mira, she is IT. I buried my tin soldier under a stone, west side. Do not tell.','You are a real hero? Do you have a sword? Can I touch it? Just the handle. Pleeease.'],
      folk5:['May the Lantern keep you, '+pl.name+'. The light is a promise that someone is waiting for you to come back. I wait for many.','Rest at the inn before the Spire. Even heroes need sleep, and it is far harder to win when your eyes are closing.']
    }[f.id]||f.lines||['Good day.'];
    const all=[...echoLines('capital',f.nm),...L],line=all[f.talk++%all.length];FX.sfx('coin');
    $('panel').innerHTML='<h2>'+esc(f.nm)+'</h2><p>“'+esc(line)+'”</p>';this.registry.set('closable',true);
  }
  findSecret(o){
    const first=!this.tfound.has(o.id);
    if(first){this.tfound.add(o.id);o.tw.stop();o.g.setVisible(false);o.s.setText('◇').setScale(1).setAlpha(.8).setColor('#9a8f7c');o.label='Re-read: '+o.title;FX.sfx('level');FX.burst(this,o.x,o.y,0xffe08a,26,240);try{localStorage.setItem(this.tkey,JSON.stringify([...this.tfound]));}catch(e){}}
    $('panel').innerHTML='<h2>'+esc(o.title)+'</h2><p>'+esc(o.text)+(first?'\n\n✦ Town secret '+this.tfound.size+'/'+this.tpois.length:'')+'</p>';this.registry.set('closable',true);
  }
  wander(s){
    this.time.delayedCall(Phaser.Math.Between(800,3500),()=>{
      if(!s.scene)return;
      if(!s.id && !this.cameras.main.worldView.contains(s.x,s.y)){
        this.wander(s);
        return;
      }
      let tx=s.x,ty=s.y;
      for(let i=0;i<8;i++){
        const ax=s.home.x+Phaser.Math.Between(-90,90);
        const ay=s.home.y+Phaser.Math.Between(-50,50);
        // villagers never stand in a doorway or on the gate
        if(!this.places.some(d=>Math.hypot(ax-d.x,ay-(d.y+70))<110)&&this.walk.clear(s,{x:ax,y:ay})){tx=ax;ty=ay;break;}}
      s.setFlipX(tx<s.x);this.tweens.add({targets:s,x:tx,y:ty,duration:Phaser.Math.Between(1500,3000),ease:'Sine.easeInOut',onComplete:()=>this.wander(s)});});
  }
  update(time,dt){
    const k=this.keys,sp=(k.sprint.isDown?465:275)*dt/1000;let dx=(k.right.isDown||k.d.isDown)-(k.left.isDown||k.a.isDown),dy=(k.down.isDown||k.s.isDown)-(k.up.isDown||k.w.isDown);
    if(!this.open && (dx || dy || this.target)){
      this.walk.advance(this, dx, dy, sp);
      this.puff=(this.puff||0)+dt;if(this.puff>170){this.puff=0;const d=this.add.circle(this.hero.x,this.hero.y+22,4,0xd9c79a,.6).setDepth(9);this.tweens.add({targets:d,scale:2.6,alpha:0,duration:480,onComplete:()=>d.destroy()});}}
    if(!this.open && !this.vid){
      const gate=this.places.find(place=>place.id==='gate');
      if(Math.abs(this.hero.x-gate.x)<42 && this.hero.y>=gate.y+82){
        this.leaveCapital();
        return;
      }
    }
    this.folk.forEach(f=>{
      f.sh.setPosition(f.x,f.y+20);
      f.tag?.setPosition(f.x,f.y-28);
      f.mark?.setPosition(f.x,f.y-50);
    });
    this.hshadow.setPosition(this.hero.x,this.hero.y+24);
    const {plan}=this.city;
    const x=this.hero.x/48,y=this.hero.y/48;
    this.pin.setPosition(CW-100+(x-plan.size[0]/2)*this.mapScale,71+(y-plan.size[1]/2)*this.mapScale);
    const distance=ward=>Math.hypot(ward[1]-x,ward[2]-y);
    const ward=plan.wards.reduce((a,b)=>distance(a)<distance(b)?a:b);
    const caption=plan.name+'  ·  '+ward[0];
    if(this.wardText.text!==caption)this.wardText.setText(caption);
    const quest=nextQuest(),stop=this.questStop(quest);
    this.questHud.setVisible(questsVisible);
    this.questMarker.setVisible(questsVisible&&!!stop);
    let captionQuest='Journal · J to hide tracker';
    if(stop){
      const distance=Math.hypot(this.hero.x-stop.x,this.hero.y-stop.y-70);
      captionQuest+='   ◆ '+quest.label+'\n'+stop.label+' · '+(distance<95?'nearby':Math.round(distance/10)+' paces');
      this.questMarker.setPosition(stop.x,stop.y-14+4*Math.sin(time/220));
    }
    if(captionQuest!==this.questHud.text)this.questHud.setText(captionQuest);
    const night=.17+.17*Math.sin(time/19000);this.dusk.setAlpha(night);this.lamps.forEach(l=>{l.setAlpha(Math.max(0,(night-.18)*3.2)*(.8+.2*Math.sin(time/230+l.x)));});
    if(this.open)return;
    // Everything in reach. Doors come first (the usual goal), then people, then secrets; Tab switches.
    // The choice is sticky: ranges use a wider "leave" distance than "enter" distance, the shown target never changes by itself while it is still in reach,
    // and any other change waits a moment, so wandering villagers cannot make the prompt flicker or change just as you press Enter.
    const act=this.act2||(this.act2=new Set()),enter={p:95,f:55,o:60},leave={p:125,f:90,o:90},cands=[],rank={p:0,f:1,o:2};
    const consider=(o,kind,dx,dy)=>{const dist=Math.hypot(this.hero.x-dx,this.hero.y-dy),lim=(act.has(o.id)?leave:enter)[kind];if(dist<lim)cands.push({o,kind,dist});};
    this.places.forEach(d=>consider(d,'p',d.x,d.y+70));this.folk.forEach(f=>{if(f.id)consider(f,'f',f.x,f.y);});this.tpois.forEach(o=>consider(o,'o',o.x,o.y));
    const prev=this.candOrder||[];
    cands.sort((a,b)=>rank[a.kind]-rank[b.kind]||((prev.indexOf(a.o.id)<0?999:prev.indexOf(a.o.id))-(prev.indexOf(b.o.id)<0?999:prev.indexOf(b.o.id)))||a.dist-b.dist);
    const was=new Set(act);act.clear();cands.forEach(c=>act.add(c.o.id));this.candOrder=cands.map(c=>c.o.id);
    const list=cands.map(c=>c.o);this.cands=list;
    let id=this.near;
    if(!list.some(o=>o.id===id)){id=list.length?list[0].id:null;this.pick=0;} // current target left reach: take the first one
    else{const first=list[0];if(first&&this.places.includes(first)&&!this.places.some(d=>d.id===id)&&!was.has(first.id))id=first.id; // a door that has just come into reach beats a person
      this.pick=Math.max(0,list.findIndex(o=>o.id===id));}
    const now=this.time.now,changed=id!==this.near,countChanged=list.length!==this.hintCount;
    if(changed||(countChanged&&now-(this.hintAt||0)>450)||this.hintDirty){this.near=id;this.hintCount=list.length;this.hintAt=now;this.hintDirty=false;this.refreshHint();}
  }
  async act(action,value,msg){
    const chaptersBefore=(game.chapters||[]).filter(c=>c.complete).length;
    const pan=$('panel');pan.querySelectorAll('button').forEach(b=>b.disabled=true);
    try{game=await api('/api/command',{version:game.version,action,value:value??''});flash(msg);FX.sfx(/buy/.test(action)?'coin':action==='rest'?'heal':'level');if(action==='rest')FX.burst(this,this.hero.x,this.hero.y-20,0xfff0a0,22,200);}
    catch(e){flash(e.message);FX.sfx('deny');if(e.status===409)game=await api('/api/game');}
    if(game.mode!=='TOWN'){go(this);return;}
    // resting or a one-shot lesson ends the visit: close the panel and show the result instead of leaving a lone Close button
    if(['rest','train'].includes(action)){this.game.events.emit('uiClose');return;}
    if(action==='story'&&String(value).startsWith('report')&&(game.chapters||[]).filter(c=>c.complete).length>chaptersBefore){const done=(game.chapters||[]).filter(c=>c.complete).pop();if(done){FX.sfx('victory');if(done.number===4){this.scene.start('ending');return;}FX.banner&&FX.banner('Chapter '+done.number+' complete',done.title);showScreen(this,'chapter',done.number);return;}}
    this.showPanel(this.near);
  }
  showPanel(id){
    if(id==='waystone'){this.waystone();return;}
    if(id?.startsWith('coach')){this.directory(true,true);return;}
    if(id?.startsWith('exit-'))id='gate';
    if(id==='keep'){
      $('panel').innerHTML='<h2>The Ember Keep</h2><p>“The Crown keeps the names of every Wayfarer who returns. Bring your reports to Captain Elin in the Guild Quarter.”</p><button id="orders">Walk to Captain Elin</button>';
      $('orders').onclick=()=>{
        this.game.events.emit('uiClose');
        const captain=this.places.find(d=>d.id==='barracks');
        this.target={x:captain.x,y:captain.y+70};
      };
      return;
    }
    if(typeof id==='string'&&id.startsWith('folk')){this.talk(this.folk.find(f=>f.id===id));return;}
    if(typeof id==='string'&&id.startsWith('tp')){this.findSecret(this.tpois.find(o=>o.id===id));return;}
    const p=$('panel'),pl=game.player,town=game.mode==='TOWN';
    const b=(bid,label,dis,prim=true)=>`<button id="${bid}" ${dis?'disabled':''} ${prim?'':'style="background:#4a3320"'}>${label}</button> `;
    const head=(t,who,line)=>`<h2>${t} <small style="font-weight:normal;opacity:.7">· ${who}</small></h2><p>${line}</p>`;
    let html='',binds=[];
    if(!id){
      hub(this);return;
    }else if(id==='inn'){
      const full=pl.health===pl.maxHealth&&pl.resource===pl.maxResource;
      html=head('The Lantern Inn','Mara, innkeeper','A warm meal, a clean bed, and a place to plan your next adventure.')+b('t-rest','Rest · Free',full||!town);
      binds=[['t-rest',()=>this.act('rest','','You sleep soundly and wake fully rested. Health and resource restored.')]];
    }else if(id==='forge'){
      const price=game.shopPrice,full=game.inventory.length>=30,poor=pl.coins<price;
      html=head('The Hearthforge','Iven, blacksmith','Our stock follows the routes you have opened.')+
        b('t-w','Buy weapon · '+price+' coins',poor||full||!town)+b('t-a','Buy armour · '+price+' coins',poor||full||!town,false)+b('t-pk','Equipment &amp; pack',false,false)+b('t-c','Craft at the forge',false,false)+(full?'<p>Backpack full.</p>':'');
      binds=[['t-w',()=>this.act('buy_gear','WEAPON','Weapon bought. Equip it in the pack.')],['t-a',()=>this.act('buy_gear','ARMOUR','Armour bought. Equip it in the pack.')],['t-pk',()=>this.openPack()],['t-c',()=>showScreen(this,'forge')]];
    }else if(id==='market'){
      html=head('Nell’s Apothecary','Nell, herbalist','A health potion restores 40% of your maximum health during a fight.')+b('t-p','Buy potion · 8 coins',pl.coins<8||pl.potions>=99||!town);
      binds=[['t-p',()=>this.act('buy_potion','','Potion bought.')]];
    }else if(id==='board'){
      const lesson=!(game.claimed||[]).includes('training');
      const pg=game.postGame||{};
      html=head('The Noticeboard','news from the road',pg.unlocked?'Bounties for the Dragonbane, and old foes who would like a second chance.':'Small local tasks and introductory training. Bounties are posted here once Ashwing falls.')+(lesson?b('t-t','Take the introductory lesson',!town):'')+(pg.unlocked?b('t-b','Bounties &amp; rematches · '+pg.left+' left today',!town):'')+b('t-j','Journal &amp; requests',false,false);
      binds=[['t-t',()=>this.act('train','','Lesson complete.')],['t-b',()=>showScreen(this,'bounties')],['t-j',()=>showScreen(this,'journal')]];
    }else if(id==='barracks'){
      const st=game.story,conv=st&&(['brief','accept'].includes(st.action)||String(st.action).startsWith('report')),dec=game.storyDecision;
      if(dec?.available){
        html=head('Captain Elin Ward','frontier company',esc(dec.text))+b('t-reveal','Reveal the order',!town)+b('t-protect','Keep it sealed',!town,false);
        binds=[['t-reveal',()=>this.act('story_choice','reveal','The order goes before a public inquiry.')],['t-protect',()=>this.act('story_choice','protect','The inquiry stays sealed while Cedric finds the witness.')]];
        if(conv){html+=b('t-s',esc(st.button||'Speak'),!town,false);binds.push(['t-s',()=>this.act('story',st.action,'You speak with the Captain.')]);}
      }else{
      html=head('Captain Elin Ward','frontier company',conv?esc(st.text):'Your orders are on the kingdom map. Go to the gate when you are ready.')+(conv?b('t-s',esc(st.button||'Speak'),!town):'');
      binds=[['t-s',()=>this.act('story',st.action,'You speak with the Captain.')]];
      if(town && timberline() && !timberlineRestored()){
        html+='<p>Hearthglen is waiting on its grain wagons. Find Elder Marl at the village green.</p>'+b('t-hearthglen','Mark Hearthglen on the map',false,false);
        binds.push(['t-hearthglen',()=>{
          this.registry.set('roadDestination','V_hearthglen');
          const gate=this.places.find(place=>place.id==='gate');
          this.game.events.emit('uiClose');
          this.target={x:gate.x,y:gate.y+70};
          flash('Follow the avenue to King’s Gate.');
        }]);
      }
      }
    }else if(id==='guild-estate'){
      this._social=null;
      this.guildTab='buildings';
      showScreen(this,'guild');
      return;
    }else if(id==='lodge'){
      openCoopMenu(this);
      return;
    }else if(id==='stable'){
      const owns=game.claimed?.includes('mount:horse');
      html=head('Royal Stable','stablemaster','Hold Shift on the kingdom roads to travel faster. A riding horse lets you gallop.');
      if(owns)html+='<p>Your riding horse is ready whenever you leave the city.</p>';
      else {
        const price=game.ridingHorsePrice;
        html+=b('t-horse','Buy a riding horse · '+price+' coins',!town||!price||pl.coins<price);
        binds=[['t-horse',()=>this.act('buy_mount','horse','You bought a riding horse. Hold Shift on the kingdom roads.')]];
      }
    }else if(id==='gate'){
      html=head('The city gate','road to the kingdom','Out the gate: Whispering Woods, Stonefang Caves and beyond.')+b('t-g','Leave for the kingdom map →',false);
      binds=[['t-g',()=>this.leaveCapital()]];
    }
    p.innerHTML=html;binds.forEach(([bid,fn])=>{const el=$(bid);if(el)el.onclick=fn;});
  }
}

const RARITY_COL={COMMON:'#d0a97b',RARE:'#80c6dc',EPIC:'#d4a5ed',LEGENDARY:'#dcaa40'};
function gearShape(item){
  const slot=item.slot||'WEAPON',name=item.name||'';
  if(slot==='ARMOUR')return ['EPIC','LEGENDARY'].includes(item.rarity)?'plate':/mail|plate/i.test(name)?'mail':'coat';
  return /dagger|whisperfang/i.test(name)?'daggers':/staff/i.test(name)?'staff':/mace|sceptre/i.test(name)?'mace':/sword|edge|dawnbringer/i.test(name)?'sword':({MAGE:'staff',CLERIC:'mace',ROGUE:'daggers',WARRIOR:'sword'}[game.player.type]||'sword');
}
const GEAR_FRAME={sword:104,daggers:103,staff:130,mace:117,coat:101,mail:102,plate:102};
function gearImg(scene,x,y,size,item){return scene.add.image(x,y,'kd',GEAR_FRAME[gearShape(item)]||104).setDisplaySize(size,size);}
const rarityNum=r=>Phaser.Display.Color.HexStringToColor(RARITY_COL[r]||RARITY_COL.COMMON).color;
const prettyName=v=>String(v||'').toLowerCase().replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase());

class GuildRoomScene extends Phaser.Scene{
  constructor(){super('guild-room');}
  preload(){kload(this);}
  create(){
    const {guild,from}=this.registry.get('guildRoom');
    const leave=()=>this.scene.start(from);
    const decor=guild.placed||{};
    FX.enter(this,'pack',null);
    this.add.rectangle(W/2,H/2,CW,H,0x181421);
    const g=this.add.graphics();
    const box=(x,y,w,h,color)=>g.fillStyle(color,1).fillRect(x,y,w,h);
    box(106,74,688,500,0x2d2030);
    box(118,85,664,115,0x82706e);
    for(let y=87;y<192;y+=18){
      for(let x=122+(y%36===15?24:0);x<778;x+=48){
        box(x,y,Math.min(45,780-x),15,0xada092);
        box(x,y,Math.min(45,780-x),2,0xc8b6a2);
      }
    }
    box(118,198,664,369,0x49313a);
    for(let y=202;y<562;y+=18){
      for(let x=122+(y%36===4?25:0);x<778;x+=50){
        box(x,y,Math.min(47,780-x),15,0x86604a);
        box(x,y,Math.min(47,780-x),2,0xa88057);
      }
    }
    box(118,192,664,9,0x4f353e);
    box(413,549,74,18,0x2e202d);
    box(417,552,66,13,0xa17b53);
    this.walk=new WalkSpace(145,205,755,550);
    if(decor.floor){
      const blue=decor.floor==='blue_rug';
      box(307,283,286,169,0x3b2839);
      box(312,288,276,159,blue?0x386b82:0x85394a);
      g.lineStyle(3,0xe8b975).strokeRect(319,295,262,145);
      for(const x of [345,450,555]){
        g.fillStyle(blue?0x85c0b7:0xd17a65).fillPoints([
          {x,y:344},{x:x+24,y:367},{x,y:390},{x:x-24,y:367}
        ],true);
      }
    }
    if(decor.wall==='warden_trophy'){
      box(407,103,86,63,0x533847);
      box(412,108,76,53,0x9e6848);
      box(440,131,20,19,0xe1c89e);
      box(446,146,8,8,0xbb9e80);
      for(const side of [-1,1]){
        g.lineStyle(5,0xe3c994).beginPath();
        g.moveTo(450+side*8,137);g.lineTo(450+side*25,128);g.lineTo(450+side*31,112);
        g.moveTo(450+side*22,130);g.lineTo(450+side*19,115);g.strokePath();
        box(450+side*5-2,138,4,4,0x4d3542);
      }
    }else if(decor.wall==='bridgewatch_banner'){
      box(415,100,70,65,0x316171);
      box(412,98,76,5,0xf1be6b);
      box(428,128,44,5,0xefe0af);
      for(const x of [431,446,461])box(x,118,7,24,0xefe0af);
      box(428,142,44,3,0x68bcb8);
    }else if(decor.wall){
      box(418,100,64,62,0x882f4a);
      box(416,100,68,4,0xf1be6b);
      box(448,115,4,22,0xf1be6b);
      box(440,123,20,4,0xf1be6b);
    }
    if(decor.hearth==='fireplace'){
      box(181,152,116,61,0xb5a294);
      box(176,148,126,10,0xd2bda2);
      box(199,173,80,41,0x382631);
      box(218,195,42,14,0xc6533b);
      box(226,185,22,20,0xf5ab59);
      this.walk.add(181,193,116,23);
    }else if(decor.hearth){
      box(201,181,62,25,0x694631);
      for(const x of decor.hearth==='bond_lantern'?[216,248]:[232]){
        box(x-9,164,18,25,0x4d3341);
        box(x-5,168,10,16,0xffc679);
        this.add.circle(x,175,28,0xffbb56,.15);
      }
      this.walk.add(201,187,62,19);
    }
    if(decor.shelf){
      box(608,138,99,78,0x593c3b);
      for(let y=143;y<=189;y+=23){
        for(let x=614;x<702;x+=9)box(x,y,6,17,[0xaa554b,0x618278,0xcb9b58][(x+y)%3]);
        box(608,y+17,99,4,0x987050);
      }
      this.walk.add(608,196,99,20);
    }
    const garden=guild.garden||{flowers:'marigolds',wateredToday:false,lastWateredBy:''};
    box(686,337,64,34,0x704a42);
    box(683,337,70,8,0xbc8057);
    box(689,340,58,12,garden.wateredToday?0x412c32:0x634134);
    const petals={marigolds:0xf3b34b,bluebells:0x9bbbf0,roses:0xe48b9c};
    for(let x=695;x<=741;x+=9){
      const y=x%2?320:326;
      box(x,y,3,343-y,0x668750);
      box(x+1,334,6,3,0x8ca865);
      box(x-3,y,9,5,petals[garden.flowers]||petals.marigolds);
      box(x,y-2,3,3,0xffdf92);
    }
    if(decor.garden){
      box(660,161,78,35,0x68554b);
      box(666,165,66,24,0xa5c9ae);
      box(696,165,5,24,0x695257);
      box(664,190,72,5,0xd4b097);
      for(const x of [675,692,716]){
        box(x,186,3,7,0x648450);box(x-3,184,9,4,0xf6a9a0);
      }
    }
    this.add.text(717,301,'Window garden',{fontFamily:UFONT,fontSize:'15px',color:'#f7dfad',
      stroke:'#382737',strokeThickness:3}).setOrigin(.5);
    this.walk.add(683,344,70,27);
    const roomPosition=this.registry.get('guildRoomPosition');
    this.registry.remove('guildRoomPosition');
    this.hero=heroImg(this,roomPosition?.x??450,roomPosition?.y??508,54);
    this.walk.place(this.hero);
    this.keys=this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT');
    this.input.on('pointerdown',pointer=>{
      if(!this.open && pointer.y<H){
        const point=this.cameras.main.getWorldPoint(pointer.x,pointer.y);
        this.target={x:point.x,y:point.y};
      }
    });
    const title=this.add.text(W/2,39,guild.name,{fontFamily:UFONT,fontSize:'24px',color:'#ffdd9a'}).setOrigin(.5);
    this.add.text(W/2,589,'Exit',{fontFamily:UFONT,fontSize:'15px',color:'#ffdd9a'}).setOrigin(.5);
    setupInteract(this,()=>{
      if(this.atDoor)leave();
      else if(this.atGarden)this.openGarden();
    },()=>{
      $('panel').innerHTML='<h2>'+esc(title.text)+'</h2>'+BTN('leave-room','Return outside');
      $('leave-room').onclick=leave;
    });
    this.atDoor=false;
    this.atGarden=false;
  }
  async openGarden(){
    const panel=$('panel');
    this.openNow();
    panel.innerHTML='<h2>Window garden</h2><p>Checking the guild’s flowers…</p>';
    try{
      const guild=await api('/api/social');
      if(!this.scene.isActive()||!this.open)return;
      const garden=guild.garden;
      if(!garden || !guild.joined){panel.innerHTML='<h2>Window garden</h2><p>Join a guild to tend its flowers.</p>';return;}
      const notice=garden.wateredToday?'Watered today by '+garden.lastWateredBy+'.':
        'The soil is dry. Water it for one shared guild supply.';
      panel.innerHTML='<h2>Window garden</h2><p>Growing '+esc(garden.flowers)+'. '+esc(notice)+'</p>'+
        BTN('garden-water','Water flowers',{dis:garden.wateredToday})+
        ['marigolds','bluebells','roses'].map(f=>BTN('plant-'+f,'Plant '+f,{dis:f===garden.flowers})).join('');
      const tend=async(action,value)=>{
        panel.querySelectorAll('button').forEach(button=>button.disabled=true);
        try{
          const updated=await api('/api/social',{version:guild.version,action,value});
          const {from}=this.registry.get('guildRoom');
          this.registry.set('guildRoom',{guild:updated,from});
          this.registry.set('guildRoomPosition',{x:this.hero.x,y:this.hero.y});
          FX.sfx('heal');
          flash(action==='garden_water'?'Garden watered · 1 guild supply':'You planted '+value+'.');
          this.scene.restart();
        }catch(e){flash(e.message);if(this.open)this.openGarden();}
      };
      $('garden-water').onclick=()=>tend('garden_water','');
      for(const f of ['marigolds','bluebells','roses'])$('plant-'+f).onclick=()=>tend('garden_plant',f);
    }catch(e){if(this.open)panel.innerHTML='<h2>Window garden</h2><p>'+esc(e.message)+'</p>';}
  }
  update(_,dt){
    if(this.open)return;
    const k=this.keys;
    this.walk.advance(this,(k.D.isDown||k.RIGHT.isDown)-(k.A.isDown||k.LEFT.isDown),
      (k.S.isDown||k.DOWN.isDown)-(k.W.isDown||k.UP.isDown),235*dt/1000);
    this.atDoor=Math.abs(this.hero.x-450)<55&&this.hero.y>493;
    this.atGarden=Math.hypot(this.hero.x-717,this.hero.y-369)<72;
    const hint=this.atDoor?'Return outside':this.atGarden?'Tend the window garden':'';
    if(this.registry.get('hint')!==hint)this.registry.set('hint',hint);
  }
}


class PackScene extends Phaser.Scene{
  constructor(){super('pack');}
  preload(){
    kload(this);
  }
  create(){
    FX.enter(this,'pack');
    this.add.rectangle(W/2,H/2,CW,H,0x1d1714);
    this.add.text(24,16,'Equipment',{fontFamily:'Georgia',fontSize:'30px',color:'#f3e6d3'});
    const p=game.player;
    this.add.text(W-24,22,`${p.coins} coins · ${game.inventory.length}/30 items`,{fontFamily:'Georgia',fontSize:'18px',color:'#e8a35a'}).setOrigin(1,0);
    const inv=[...game.inventory].sort((a,b)=>['LEGENDARY','EPIC','RARE','COMMON'].indexOf(a.item.rarity)-['LEGENDARY','EPIC','RARE','COMMON'].indexOf(b.item.rarity)||b.item.power-a.item.power);
    let sel=inv.find(r=>r.item.id===this.registry.get('packSel'))||inv.find(r=>r.equipped)||inv[0];
    this.sel=sel;
    // equipped slots
    ['WEAPON','ARMOUR'].forEach((slot,i)=>{
      const row=game.inventory.find(r=>r.equipped&&r.item.slot===slot),x=24+i*292,y=62;
      this.add.rectangle(x,y,280,92,0x2a211c).setOrigin(0).setStrokeStyle(2,0x6b4f3a);
      this.add.text(x+100,y+10,prettyName(slot),{fontFamily:'Georgia',fontSize:'13px',color:'#a99a85'});
      if(row){this.add.rectangle(x+48,y+46,70,70,0x14100e).setStrokeStyle(3,rarityNum(row.item.rarity));gearImg(this,x+48,y+46,60,row.item);
        this.add.text(x+96,y+30,row.item.name,{fontFamily:'Georgia',fontSize:'17px',color:RARITY_COL[row.item.rarity]||'#fff',wordWrap:{width:176}});
        this.add.text(x+96,y+66,'+'+row.item.power+' '+(slot==='WEAPON'?'attack':'armour'),{fontFamily:'Georgia',fontSize:'14px',color:'#f3e6d3'});}
      else this.add.text(x+96,y+40,'Nothing equipped',{fontFamily:'Georgia',fontSize:'16px',color:'#776a5a'});
    });
    // grid
    const cols=6,step=92,gx=24,gy=176;this.tiles=[];
    inv.forEach((r,i)=>{
      const x=gx+(i%cols)*step,y=gy+Math.floor(i/cols)*step,isSel=sel&&r.item.id===sel.item.id;
      const box=this.add.rectangle(x,y,84,84,isSel?0x4a3320:0x2a211c).setOrigin(0).setStrokeStyle(isSel?4:3,isSel?0xffffff:rarityNum(r.item.rarity)).setInteractive({useHandCursor:true});
      gearImg(this,x+42,y+40,60,r.item);
      this.add.text(x+4,y+68,'+'+r.item.power,{fontFamily:'Georgia',fontSize:'12px',color:'#fff',stroke:'#000',strokeThickness:3});
      if(r.equipped)this.add.text(x+80,y+4,'E',{fontFamily:'Georgia',fontSize:'13px',color:'#7bff9a',stroke:'#000',strokeThickness:3}).setOrigin(1,0);
      if(r.protected)this.add.text(x+80,y+68,'★',{fontSize:'13px',color:'#ffd24a'}).setOrigin(1,0);
      box.on('pointerdown',()=>{this.registry.set('packSel',r.item.id);this.sellConfirm=null;this.scene.restart();});
    });
    if(!inv.length)this.add.text(24,190,'Your pack is empty. Find gear on expeditions, buy at the forge, or open a milestone chest.',{fontFamily:'Georgia',fontSize:'18px',color:'#a99a85',wordWrap:{width:560}});
    // detail column
    const dx=610;this.add.rectangle(dx,62,266,H-86,0x2a211c).setOrigin(0).setStrokeStyle(2,0x6b4f3a);
    if(sel){
      const i=sel.item,cur=game.inventory.find(r=>r.equipped&&r.item.slot===i.slot),stat=i.slot==='WEAPON'?'attack':'armour',delta=i.power-(cur?.item.power||0);
      this.add.rectangle(dx+133,130,120,120,0x14100e).setStrokeStyle(4,rarityNum(i.rarity));gearImg(this,dx+133,130,100,i);
      this.add.text(dx+133,200,prettyName(i.rarity)+' · '+prettyName(i.slot),{fontFamily:'Georgia',fontSize:'13px',color:'#a99a85'}).setOrigin(.5,0);
      this.add.text(dx+133,222,i.name,{fontFamily:'Georgia',fontSize:'21px',color:RARITY_COL[i.rarity]||'#fff',align:'center',wordWrap:{width:240}}).setOrigin(.5,0);
      this.add.text(dx+16,290,`+${i.power} ${stat}\nFound at level ${i.level} · Upgrade ${i.upgrades}/5`,{fontFamily:'Georgia',fontSize:'16px',color:'#f3e6d3'});
      this.add.text(dx+16,340,sel.equipped?'Currently equipped':(delta>0?'+':'')+delta+' '+stat+(cur?' vs '+cur.item.name:' if equipped'),{fontFamily:'Georgia',fontSize:'15px',color:sel.equipped?'#a99a85':delta>0?'#7bff9a':delta<0?'#ff8a7a':'#f3e6d3',wordWrap:{width:236}});
      this.add.text(dx+16,392,(i.attribute&&i.attribute!=='NONE'?prettyName(i.attribute)+': ':'')+(sel.attributeDescription||'No special attribute.'),{fontFamily:'Georgia',fontSize:'14px',color:'#d9c9b0',wordWrap:{width:236}});
    }
    // buttons
    const pan=$('panel'),town=game.mode==='TOWN';
    const b=(id,label,dis,prim=false)=>`<button id="${id}" ${dis?'disabled':''} ${prim?'':'style="background:#4a3320"'}>${label}</button> `;
    let html='';
    if(sel){
      const i=sel.item,stat=i.slot==='WEAPON'?'attack':'armour',confirm=this.sellConfirm===i.id;
      html+=b('p-eq',sel.equipped?'Equipped':'Equip',sel.equipped||!town,true)+
        b('p-up',i.upgrades===5?'Fully upgraded':`Improve +2 ${stat} · ${sel.upgradeCost} coins`,!town||i.upgrades===5||p.coins<sel.upgradeCost)+
        b('p-pr',sel.protected?'★ Protected':'☆ Protect',!town)+
        b('p-sell',confirm?`Confirm sell · ${sel.value} coins`:`Sell · ${sel.value} coins`,!town||sel.equipped||sel.protected,confirm);
    }
    if(game.chests)html+=b('p-chest',`Open chest (${game.chests})`,!town||game.inventory.length>=30,true);
    html+=b('p-back','← Back');
    pan.innerHTML=`<div style="display:flex;flex-wrap:wrap;gap:4px">${html}</div>`;
    const act=async(action,value,msg)=>{pan.querySelectorAll('button').forEach(x=>x.disabled=true);
      try{game=await api('/api/command',{version:game.version,action,value:value??''});flash(msg);FX.sfx(action==='sell'?'coin':action==='open_chest'?'level':'equip');}
      catch(e){flash(e.message);FX.sfx('deny');if(e.status===409)game=await api('/api/game');}
      this.sellConfirm=null;this.scene.restart();};
    const on=(id,fn)=>{const el=$(id);if(el)el.onclick=fn;};
    if(sel){const i=sel.item;
      on('p-eq',()=>act('equip',i.id,'Equipped '+i.name+'.'));
      on('p-up',()=>act('upgrade',i.id,'Improved '+i.name+'.'));
      on('p-pr',()=>act('protect_item',i.id,sel.protected?'No longer protected.':'Protected from selling.'));
      on('p-sell',()=>{if(this.sellConfirm===i.id)act('sell',i.id,'Sold '+i.name+'.');else{this.sellConfirm=i.id;this.scene.restart();}});}
    on('p-chest',()=>act('open_chest','','Chest opened.'));
    on('p-back',()=>{const f=this.registry.get('packFrom');this.registry.remove('packFrom');this.scene.start(['map','town','route','village'].includes(f)?f:'town');});
  }
}

// ---------- Two-player dungeons ----------
let party={joined:false};
async function loadParty(){party=await api('/api/coop');return party;}
const classTint={WARRIOR:0xe0a060,MAGE:0x9ab8ff,CLERIC:0xfff0a0,ROGUE:0xb0e0a0};

class DungeonScene extends Phaser.Scene{
  constructor(){super('dungeon');}
  preload(){
    kload(this);
    this.dk=party.enemy?enemyKind(party.enemy.name):'golem';
    if(this.dk==='dragon'&&!this.textures.exists('enemy-dragon'))this.load.svg('enemy-dragon','/play/art/enemy-dragon.svg',{width:600,height:340});
  }
  mv(action,value){
    if(this.sending)return;
    this.sending=true;
    const pan=$('panel');pan.querySelectorAll('button').forEach(b=>b.disabled=true);
    const up=action==='choose'&&this.sv&&this.sv.y<this.GY-20&&this.sv.vy===0,orig=value;
    const aims=action==='choose'&&(value==='ATTACK'||value.startsWith('ability:'));
    const atSupport=aims&&party.supportEnemy?.health>0&&(this.targetSlot==='support'||party.enemy.health===0);
    const foe=atSupport?this.supportFoe:this.foe;
    if(atSupport)value+='@support';
    if(up)value=(value||'')+'@high';
    const dd=party.dungeon,intent=(party.enemy&&party.enemy.intent)||'';
    if(action==='choose'&&party.state==='BATTLE'&&dd&&dd.room===4&&this.sv&&this.foe&&/Heavy|sweep/i.test(intent)&&!this.wave){
      this.dodgeGame(ok=>this.send(action,value+(ok?'@dodge':'')));return;}
    if(action==='choose'&&this.meSprite&&foe&&!up&&/ATTACK|ability|OBJECTIVE/.test(orig||'')){
      const s=this.meSprite,x0=s.x;FX.sfx('hit');
      this.tweens.add({targets:s,x:Math.min(foe.x-90,x0+420),duration:170,yoyo:true,hold:60,onYoyo:()=>{this.cameras.main.shake(90,.004);foe.setTint(0xff8a8a);this.time.delayedCall(120,()=>{if(foe.scene)foe.clearTint();});},onComplete:()=>this.send(action,value)});
    }else this.send(action,value);}
  async send(action,value){
    try{party=await api('/api/coop/move',{id:party.id,round:party.round,action,value:value??''});FX.sfx(action==='choose'?'hit':'click');}
    catch(e){flash(e.message);FX.sfx('deny');try{await loadParty();}catch(_){}}
    this.sending=false;
    if(this.scene.isActive())this.refresh();
  }
  refresh(){
    if(!party.joined){this.scene.start('town');return;}
    this.registry.set('dsig','');this.scene.restart();
  }
  create(){
    this.sending=false;
    this.registry.set('coHotbar',false);
    this.events.once('shutdown',()=>this.registry.set('coHotbar',false));
    this.followers=[];this.wave=null;this.sv=null;this.meSprite=null;this.foe=null;this.supportFoe=null;
    const st=party.state,d=party.dungeon,me=(party.members||[]).find(m=>m.you);
    FX.enter(this,st==='BATTLE'?'combat':'pack',st==='HAZARD'?'embers':'dust');
    this.add.rectangle(W/2,H/2,CW,H,{HAZARD:0x2c1a14,CHOICE:0x1e2a2a,BATTLE:0x2a2630}[st]||0x1d1714);
    const sideOn=['BATTLE','HAZARD','CHOICE','RESCUE'].includes(st);this.registry.set('noNav',sideOn);if(sideOn)this.sideWorld(st);
    // room track
    if(d){['Guard','Crossroads','Hazard','Boss'].forEach((n,i)=>{const x=170+i*190,cur=i+1===d.room,done=i+1<d.room;
      this.add.circle(x,38,cur?17:13,done?0x4f8f4a:cur?0xe8a35a:0x555555).setStrokeStyle(3,0xf3e6d3);
      this.add.text(x,62,n,{fontFamily:'Georgia',fontSize:'14px',color:'#fff',stroke:'#000',strokeThickness:4}).setOrigin(.5,0);
      if(i<3)this.add.rectangle(x+95,38,110,4,done?0x4f8f4a:0x555555);});}
    if(st==='LOBBY')return this.lobby();
    if(st==='BATTLE'||st==='HAZARD'){
      const partner=party.members.find(member=>!member.you);
      const actionNames={RALLY:'Rally',ATTACK:'Attack',DEFEND:'Defend',PROTECT:'Protect',MEND:'Mend',POTION:'Potion',OBJECTIVE:st==='HAZARD'?'Disarm':'Objective'};
      const move=actionNames[partner?.action]||partner?.abilities.find(a=>'ability:'+a.id===partner.action)?.name;
      const targetName=move&&party.supportEnemy&&(partner.action==='ATTACK'||partner.action.startsWith('ability:'))?
        ' → '+(partner.supportTarget?party.supportEnemy.name:party.enemy.name):'';
      const cue=me.ready?'Move locked · waiting for partner':partner?.ready?
        partner.name+' locked '+(move||'a move')+targetName:'Choose your move';
      this.add.text(W/2,94,'Round '+party.round+' · '+cue,{
        fontFamily:UFONT,fontSize:'17px',color:partner?.ready?'#b8e1a2':'#f9d39a',
        backgroundColor:'#281e2be6',padding:{x:12,y:5}
      }).setOrigin(.5).setDepth(45);
    }
    if(['VICTORY','DEFEAT','ABANDONED'].includes(st))return this.finish();
    // party members stand on the ground (you can walk and jump with the arrow keys / WASD / space)
    const GY=this.GY,sv=this.registry.get('side')||{x:150,y:GY,vy:0};
    const px=Math.abs(sv.x-280)<80?100:280;
    (party.members||[]).forEach((m,i)=>{
      const x=m.you?sv.x:px,h=this.add.image(x,m.you?sv.y:GY,'kd',heroFrame(m.type)).setOrigin(.5,1).setDisplaySize(96,96).setDepth(10);
      if(m.you){this.meSprite=h;this.sv=sv;}else this.tweens.add({targets:h,scaleY:h.scaleY*1.04,yoyo:true,repeat:-1,duration:600+i*150});
      const tag=this.add.text(0,0,m.name+(m.you?' ★':'')+'  '+m.health+'/'+m.maxHealth+(m.ready?' ✓':''),{fontFamily:'Georgia',fontSize:'13px',color:'#fff',stroke:'#000',strokeThickness:4}).setOrigin(.5,1).setDepth(11);
      const bar=this.add.rectangle(0,0,74,7,0x000000,.7).setStrokeStyle(1,0xf3e6d3).setDepth(11),fill=this.add.rectangle(0,0,72,5,m.health<m.maxHealth*.3?0xc0392b:0x4f8f4a).setOrigin(0,.5).setDepth(12);
      fill.scaleX=Math.max(0,m.health/m.maxHealth);
      const follow=()=>{tag.setPosition(h.x,h.y-104);bar.setPosition(h.x,h.y-96);fill.setPosition(h.x-36,h.y-96);};follow();this.followers.push(follow);
      if(m.health===0)h.setAlpha(.35).setAngle(80);
    });
    // telegraph: who is the enemy about to hit?
    {const it=(party.enemy&&party.enemy.intent)||'',names=(party.members||[]).map(m=>m.name);
      const sweep=/sweep|both of you|both players/i.test(it)&&!/against|Target:/.test(it)||(st==='HAZARD');
      const tgt=(party.members||[]).findIndex(m=>it.includes('against '+m.name)||it.includes('Target: '+m.name));
      if(st==='BATTLE'||st==='HAZARD'){
        if(sweep||/sweep|shockwave/i.test(it)){const bar=this.add.rectangle(W/2,GY+4,W,14,0xff3b2f,.35).setDepth(5);this.tweens.add({targets:bar,alpha:{from:.1,to:.55},yoyo:true,repeat:-1,duration:420});}
        if(tgt>=0&&st==='BATTLE'){const m=party.members[tgt],arrow=this.add.text(0,0,'▼',{fontFamily:'Georgia',fontSize:'26px',color:'#ff4a3d',stroke:'#000',strokeThickness:4}).setOrigin(.5,1).setDepth(30);
          const mk=()=>{const sp=m.you?this.meSprite:null;arrow.setPosition(m.you&&sp?sp.x:px,(m.you&&sp?sp.y:GY)-124);};mk();this.followers.push(mk);this.tweens.add({targets:arrow,scale:{from:.9,to:1.3},yoyo:true,repeat:-1,duration:380});}
      }}
    const e=party.enemy;
    if(st==='BATTLE'&&party.supportEnemy)this.drawEnemyPair(e,party.supportEnemy);
    else if(st==='BATTLE'){
      const big=this.dk==='dragon';const sp=enemyImg(this,700,this.GY-(big?120:105),this.dk,big?270:210).setDepth(9);this.foe=sp;
      this.tweens.add({targets:sp,scaleY:sp.scaleY*1.04,yoyo:true,repeat:-1,duration:1100});
      this.add.text(W-30,76,(d&&d.room===4?'☠ ':'')+e.name,{fontFamily:'Georgia',fontSize:'24px',color:'#fff',stroke:'#000',strokeThickness:6}).setOrigin(1,0);
      this.add.rectangle(W-330,120,300,14,0x000000,.7).setOrigin(0,.5).setStrokeStyle(2,0xf3e6d3);
      this.add.rectangle(W-329,120,Math.max(0,298*e.health/Math.max(1,e.maxHealth)),10,0xc0392b).setOrigin(0,.5);
      if(d?.room===4 && e.name==='Rootbound Warden'){
        this.add.text(W-30,212,'Protect + Sever roots = 2 cuts',{
          fontFamily:UFONT,fontSize:'15px',color:'#f4cd86',stroke:'#231a2b',strokeThickness:3
        }).setOrigin(1,0).setDepth(30);
      }
      if(d?.room===4){
        this.add.text(W-30,140,d.task+' · '+d.progress+'/3',{
          fontFamily:UFONT,fontSize:'17px',color:'#ffe08d',stroke:'#231a2b',strokeThickness:4
        }).setOrigin(1,0).setDepth(30);
        for(let i=0;i<3;i++){
          this.add.rectangle(W-29-(2-i)*34,178,29,9,i<d.progress?0xe6ad58:0x4e3b4b)
            .setOrigin(1,.5).setStrokeStyle(1,0xcdab82).setDepth(30);
        }
        if(d.taskCycles>0)this.add.text(W-30,188,'Completed '+d.taskCycles+'×',{
          fontFamily:UFONT,fontSize:'13px',color:'#f2cc97'
        }).setOrigin(1,0).setDepth(30);
      }
    }
    if(st==='HAZARD'){
      for(let i=0;i<6;i++){const bx=420+i*70;const hc=/vent|molten/i.test(d.hazard)?[0xe8742a,0x7a2a10]:/ward|whisper/i.test(d.hazard)?[0xa78bfa,0x3a2a6a]:[0x5fae4f,0x214a1c];const blade=this.add.rectangle(bx,this.GY,14,150,hc[0]).setOrigin(.5,1).setStrokeStyle(2,hc[1]).setDepth(8);blade.scaleY=.2;this.tweens.add({targets:blade,scaleY:1,yoyo:true,repeat:-1,duration:700+i*110,ease:'Sine.easeInOut'});}
      this.add.text(W/2+60,170,d.hazard,{fontFamily:'Georgia',fontSize:'28px',color:'#ffd9a0',stroke:'#000',strokeThickness:6}).setOrigin(.5);
      this.add.rectangle(W/2+60,215,300,16,0x000000,.7).setStrokeStyle(2,0xf3e6d3);this.add.rectangle(W/2+60-148,215,296*d.progress/3,12,0x4f8f4a).setOrigin(0,.5);
      this.add.text(W/2+60,238,'Disarmed '+d.progress+'/3 · hits both for '+d.hazardDamage+' each turn',{fontFamily:'Georgia',fontSize:'15px',color:'#fff',stroke:'#000',strokeThickness:4}).setOrigin(.5);
    }
    if(st==='CHOICE'){
      [['vault',560,'Vault','+50% coins, +25% XP\nTrap: -12% health each',0xe8c24a],['shrine',760,'Shrine','Heal 35% health\n+15 resource',0x7fd6ff]].forEach(([k,x,n,txt,col])=>{
        const door=this.add.rectangle(x,this.GY,150,200,0x14100e).setOrigin(.5,1).setDepth(8).setStrokeStyle(4,col).setInteractive({useHandCursor:party.host});
        this.add.circle(x,this.GY-120,28,col,.8).setDepth(9);this.add.text(x,this.GY-60,n,{fontFamily:'Georgia',fontSize:'26px',color:'#fff',stroke:'#000',strokeThickness:5}).setOrigin(.5).setDepth(12);
        this.add.text(x,this.GY-250,txt,{fontFamily:'Georgia',fontSize:'15px',color:'#f3e6d3',align:'center',stroke:'#000',strokeThickness:3}).setOrigin(.5,0).setDepth(12);
        if(party.host)door.on('pointerdown',()=>this.mv('path',k));});
    }
    // intent / narration
    const events=party.lastRoundEvents||[];
    const lines=events.slice(-4);
    const teamwork=events.find(line=>/^(Covered cut:|Combo strike|Oathkeepers:|Dawnfire:|Hidden Mercy:|Shielded Inferno:|Flanking Guard:|Smoke and Cinders:)/.test(line));
    if(teamwork && !lines.includes(teamwork)){
      lines.unshift(teamwork);
      if(lines.length>4)lines.pop();
    }
    if(st==='BATTLE' && party.members[0]?.type!==party.members[1]?.type){
      const remaining=party.comboCooldown||0;
      this.add.text(W/2,119,remaining?'Class combo ready in '+remaining+' '+(remaining===1?'round':'rounds'):
        'Class combo ready · Pair a damaging ability with Protect or another ability',{
        fontFamily:UFONT,fontSize:'15px',color:remaining?'#cebba5':'#aee2a2',
        stroke:'#231a2b',strokeThickness:4
      }).setOrigin(.5).setDepth(45);
    }
    this.add.rectangle(W/2,H-96,W-40,82,0x14100e,.85).setStrokeStyle(2,0x6b4f3a).setDepth(20);
    this.add.text(W/2,H-96,(e&&e.intent&&st!=='CHOICE'?'▶ '+e.intent+'\n':'')+lines.join('\n'),{fontFamily:'Georgia',fontSize:'13px',color:'#f3e6d3',wordWrap:{width:W-70},align:'center'}).setOrigin(.5).setDepth(21);
    // panel
    const pan=$('panel'),waiting=me&&me.ready,B=(id,label,dis,prim)=>`<button id="${id}" ${dis?'disabled':''} ${prim?'':'style="background:#4a3320"'}>${label}</button> `;
    let html='';
    if(st==='BATTLE'||st==='HAZARD'){
      const hz=st==='HAZARD';
      const task=hz?'Disarm':d?.room===4?d.task:
        party.objective&&(party.objective.escort||party.objective.progress<party.objective.target)?party.objective.action:null;
      const actionButton=(id,label,key,disabled,desc)=>'<button id="'+id+'"'+
        (key?' data-co-key="'+key+'"':'')+(waiting||disabled?' disabled':'')+
        ' data-desc="'+esc(desc)+'">'+esc(label)+'</button>';
      this.registry.set('coHotbar',true);
      if(!hz && party.supportEnemy && e.health>0 && party.supportEnemy.health>0){
        html+=actionButton('d-target','Switch target',null,false,'Switch between the fighter and the Mistbinder. Tab also switches targets.');
      }
      html+=actionButton('d-atk','Attack',1,hz,'Strike the enemy. Attack is unavailable in a trap room.');
      html+=actionButton('d-def','Defend',2,false,'Guard yourself and recover resource.');
      html+=actionButton('d-pro','Protect',3,false,'Shield your partner from incoming damage.');
      html+=actionButton('d-mend','Mend · 12 resource',4,me.resource<12,'Spend 12 resource to heal your partner.');
      html+=actionButton('d-pot','Potion ('+me.potions+')',5,!me.potions||me.health===me.maxHealth,'Drink a potion to heal yourself.');
      if(task)html+=actionButton('d-obj',task,6,false,party.objective?.help||d?.taskHelp||'Work together to disarm the trap.');
      if(!hz && party.duoUnlocked)html+=actionButton('d-rally','Rally',null,party.duoUsed,'Heal both partners and restore resource. Once per run.');
      if(!hz)for(const [i,a] of (me.abilities||[]).entries()){
        html+=actionButton('d-ability-'+i,a.name+(a.cooldown?' · '+a.cooldown+' turns':a.cost?' · '+a.cost+'r':''),
          i<3?7+i:null,a.cooldown>0||me.resource<a.cost,a.cooldown?'Available in '+a.cooldown+' turns.':'Costs '+a.cost+' resource.');
      }
      if(waiting){
        html+='<p>Move locked. If your partner disconnects, you can finish the round after the timer.</p>'+
          '<button id="d-cover" disabled>Finish round</button>';
      }else if(!hz && d?.room===4 && e.name==='Rootbound Warden'){
        const partner=party.members.find(member=>!member.you);
        if(partner?.action==='PROTECT')html+='<p>Your partner is covering you. Press 6 to cut a second root.</p>';
        if(partner?.action==='OBJECTIVE')html+='<p>Your partner is cutting roots. Press 3 to cover them.</p>';
      }
    }else if(st==='CHOICE')html=party.host?'<p>Choose a door: Vault (bonus, trap) or Shrine (heal).</p>'+B('d-vault','Open the vault',false,true)+B('d-shrine','Rest at the shrine',false):'<p>Waiting for the host to choose.</p>';
    else if(st==='RESCUE'){html=me.health>0?'<p>Your partner is down! Rescue them within the minute.</p>'+B('d-rescue','Rescue partner',false,true):'<p>You are down. Waiting for your partner to rescue you…</p>';
    if(st==='RESCUE')html+='<button id="d-expire" disabled>Finish rescue window</button>';}
    html+=B('d-leave','Leave party',false);
    pan.innerHTML='<div>'+html+'</div>';
    const on=(id,fn)=>{const el=$(id);if(el)el.onclick=fn;};
    on('d-obj',()=>this.mv('choose','OBJECTIVE'));on('d-atk',()=>this.mv('choose','ATTACK'));on('d-def',()=>this.mv('choose','DEFEND'));on('d-pro',()=>this.mv('choose','PROTECT'));on('d-mend',()=>this.mv('choose','MEND'));on('d-pot',()=>this.mv('choose','POTION'));
    on('d-vault',()=>this.mv('path','vault'));on('d-shrine',()=>this.mv('path','shrine'));on('d-rescue',()=>this.mv('rescue'));on('d-leave',()=>this.leave());
    on('d-rally',()=>this.mv('choose','RALLY'));
    on('d-target',()=>this.swapEnemyTarget());
    const timedAction=$('d-cover')||$('d-expire');
    if(timedAction){
      const cover=timedAction.id==='d-cover';
      const deadline=this.time.now+Math.max(0,party.deadline-party.serverTime);
      const update=()=>{
        const seconds=Math.max(0,Math.ceil((deadline-this.time.now)/1000));
        if(timedAction.disabled!==(this.sending||seconds>0))timedAction.disabled=this.sending||seconds>0;
        const label=cover?'Finish round':'Finish rescue window';
        const text=seconds?label+' · '+seconds+'s':label;
        if(timedAction.textContent!==text)timedAction.textContent=text;
      };
      update();
      this.time.addEvent({delay:250,loop:true,callback:update});
      timedAction.onclick=()=>this.mv(cover?'cover':'end_rescue','');
    }
    (me?.abilities||[]).forEach((ability,i)=>on('d-ability-'+i,()=>this.mv('choose','ability:'+ability.id)));
    this.poll();
  }
  drawEnemyPair(primary,support){
    const roundKey=party.id+':'+party.dungeon.room;
    if(this.targetRoom!==roundKey){
      this.targetRoom=roundKey;
      this.targetSlot='primary';
    }
    if(primary.health===0)this.targetSlot='support';
    if(support.health===0)this.targetSlot='primary';
    this.enemyLabels={};
    for(const [slot,enemy,x,kind,size] of [
      ['primary',primary,578,enemyKind(primary.name),155],['support',support,758,'cultist',125]
    ]){
      const name=this.add.text(x,194,enemy.name,{fontFamily:UFONT,fontSize:'17px',color:'#f4d9b5',
        stroke:'#231a2b',strokeThickness:3}).setOrigin(.5).setDepth(30);
      const frame=this.add.rectangle(x,223,152,15,0x35272c).setStrokeStyle(2,0x8a6a53).setDepth(26);
      this.add.rectangle(x-74,223,148*enemy.health/enemy.maxHealth,10,0xb74651).setOrigin(0,.5).setDepth(27);
      this.add.text(x,223,enemy.health>0?enemy.health+' / '+enemy.maxHealth:'Defeated',{
        fontFamily:UFONT,fontSize:'12px',color:'#fff1ce',stroke:'#201923',strokeThickness:3
      }).setOrigin(.5).setDepth(28);
      this.enemyLabels[slot]={name,frame,enemy};
      if(enemy.health<=0)continue;
      const foe=enemyImg(this,x,this.GY-size*.52,kind,size).setDepth(9);
      if(slot==='primary')this.foe=foe;else this.supportFoe=foe;
      foe.setInteractive({useHandCursor:true}).on('pointerdown',()=>this.selectEnemyTarget(slot));
      if(slot==='support')this.add.text(x,253,support.intent,{fontFamily:UFONT,fontSize:'13px',color:'#edcf9e'}).setOrigin(.5).setDepth(30);
    }
    this.targetCaption=this.add.text(668,166,'',{fontFamily:UFONT,fontSize:'15px',color:'#ffd87c',
      stroke:'#231a2b',strokeThickness:3}).setOrigin(.5).setDepth(30);
    if(party.dungeon.room===4)this.add.text(578,250,party.dungeon.task+' · '+party.dungeon.progress+'/3',{
      fontFamily:UFONT,fontSize:'13px',color:'#ffe08d',stroke:'#231a2b',strokeThickness:3
    }).setOrigin(.5).setDepth(30);
    const toggle=event=>{event.preventDefault();this.swapEnemyTarget();};
    this.input.keyboard.on('keydown-TAB',toggle);
    this.events.once('shutdown',()=>this.input.keyboard.off('keydown-TAB',toggle));
    this.paintEnemyTarget();
  }
  swapEnemyTarget(){
    this.selectEnemyTarget(this.targetSlot==='support'?'primary':'support');
  }
  selectEnemyTarget(slot){
    if(this.sending || party.members.find(member=>member.you)?.ready || !this.enemyLabels?.[slot]?.enemy.health)return;
    this.targetSlot=slot;
    this.paintEnemyTarget();
  }
  paintEnemyTarget(){
    const selection=this.enemyLabels[this.targetSlot];
    this.targetCaption.setText('Target · '+selection.enemy.name);
    for(const [slot,label] of Object.entries(this.enemyLabels)){
      label.frame.setStrokeStyle(2,slot===this.targetSlot?0xffd778:0x8a6a53);
      label.name.setColor(slot===this.targetSlot?'#ffd778':'#f4d9b5');
    }
  }
  dodgeGame(done){
    const GY=this.GY,x0=this.foe.x-90,w=this.add.rectangle(x0,GY,46,260,0xff3b2f,.75).setOrigin(.5,1).setDepth(15).setStrokeStyle(3,0xffd0c0);
    const msg=this.add.text(W/2,200,'JUMP!',{fontFamily:'Georgia',fontSize:'54px',color:'#ffdd55',stroke:'#000',strokeThickness:8}).setOrigin(.5).setDepth(40);
    this.tweens.add({targets:msg,scale:{from:.8,to:1.25},yoyo:true,repeat:-1,duration:220});
    FX.sfx('deny');this.wave={w,ok:false,seen:false,done,msg};
  }
  tickWave(){
    const v=this.wave,s=this.sv,GY=this.GY,prev=v.w.x,now=performance.now(),h=Math.min(.25,(now-(v.last||now))/1000);v.last=now;v.w.x-=400*h;
    if(s.x>v.w.x-42&&s.x<prev+42){v.seen=true;if(s.y<GY-32)v.ok=true;}
    if(v.w.x<s.x-60||v.w.x<10){
      this.wave=null;v.w.destroy();v.msg.destroy();
      const r=this.add.text(s.x,s.y-130,v.ok?'DODGED!':'HIT!',{fontFamily:'Georgia',fontSize:'34px',color:v.ok?'#7dff9a':'#ff6a5a',stroke:'#000',strokeThickness:6}).setOrigin(.5).setDepth(40);
      this.tweens.add({targets:r,y:r.y-40,alpha:0,duration:900,onComplete:()=>r.destroy()});FX.sfx(v.ok?'click':'deny');
      this.time.delayedCall(260,()=>v.done(v.ok));
    }
  }
  sideWorld(st){
    const S=48,GY=this.GY=480,tile=(x,y,f,d=1)=>this.add.image(x,y,'kt',f).setOrigin(0).setScale(3).setDepth(d);
    // cave back wall with a faint brick pattern, deeper shade lower down
    const X0=-Math.ceil(OFFX/S)*S;
    for(let y=0;y<GY;y+=S)for(let x=X0;x<W-X0;x+=S){this.add.image(x,y,'kd',49).setOrigin(0).setScale(3).setTint(0x2a2a3a).setDepth(0);}
    this.add.rectangle(W/2,GY/2,CW,GY,0x07050a,.45).setDepth(0);
    // wall torches that flicker
    [150,450,750].forEach((x,i)=>{const y=170;this.add.rectangle(x,y+12,6,22,0x5a3b22).setDepth(1);
      const glow=this.add.circle(x,y-6,70,0xff9a3c,.13).setDepth(1),fl=this.add.circle(x,y-6,9,0xffd24a).setDepth(2);
      this.tweens.add({targets:[glow,fl],alpha:{from:.5,to:1},scale:{from:.9,to:1.15},yoyo:true,repeat:-1,duration:260+i*70});});
    // ground: grass edge on top, dirt below
    for(let x=X0;x<W-X0;x+=S){[tile(x,GY,13,3),tile(x,GY+S,25,3),tile(x,GY+2*S,25,3)].forEach((o,j)=>o.setTint(j?0x9a7a66:0xd0c8b8));}
    // floating platforms (jump up!)
    this.plats=[{x:290,y:392,w:3},{x:470,y:308,w:3}];
    this.plats.forEach(p=>{this.add.text(p.x+p.w*24,p.y-18,'LEDGE',{fontFamily:'Georgia',fontSize:'12px',color:'#ffe9a8',stroke:'#000',strokeThickness:3}).setOrigin(.5).setDepth(6);for(let i=0;i<p.w;i++){tile(p.x+i*S,p.y,i===0?12:i===p.w-1?14:13,3).setTint(0xd0c8b8);tile(p.x+i*S,p.y+S,i===0?36:i===p.w-1?38:37,3).setTint(0x9a7a66);}});
    // a few mushrooms and bushes on the ground for life
    [[60,29],[400,5],[860,29]].forEach(([x,f])=>this.add.image(x,GY-24,'kt',f).setScale(3).setDepth(4));
    this.keys=this.input.keyboard.addKeys({left:'LEFT',right:'RIGHT',up:'UP',a:'A',d:'D',w:'W',space:'SPACE'});
    this.hint=this.add.text(W/2,150,'',{fontFamily:'Georgia',fontSize:'14px',color:'#ffe9a8',stroke:'#000',strokeThickness:4,align:'center'}).setOrigin(.5).setDepth(22);
  }
  update(_,dt){
    if(this.followers)this.followers.forEach(f=>f());
    if(!this.sv||!this.meSprite||!this.keys)return;
    const s=this.sv,k=this.keys,h=Math.min(dt,40)/1000,GY=this.GY;
    const dx=(k.right.isDown||k.d.isDown)-(k.left.isDown||k.a.isDown);
    s.x=Phaser.Math.Clamp(s.x+dx*260*h,40,W-40);if(dx)this.meSprite.setFlipX(dx<0);
    const ground=this.plats.find(p=>s.x>p.x-10&&s.x<p.x+p.w*48+10&&s.y<=p.y+2&&s.y+s.vy*h+0>=p.y-1&&s.vy>=0);
    const floor=ground?ground.y:GY,onFloor=s.y>=floor-1&&s.vy>=0;
    if(onFloor&&(k.up.isDown||k.w.isDown||k.space.isDown)){s.vy=-640;FX.sfx('click');}
    s.vy+=1900*h;s.y+=s.vy*h;
    const fl=this.plats.find(p=>s.x>p.x-10&&s.x<p.x+p.w*48+10&&s.vy>=0&&s.y>=p.y&&s.y-s.vy*h<=p.y+4);
    const top=fl?fl.y:GY;if(s.y>=top){s.y=top;s.vy=0;}
    this.meSprite.setPosition(s.x,s.y);this.registry.set('side',s);if(this.wave)this.tickWave();
    const up=s.y<GY-20&&s.vy===0,txt=up?'On the ledge: you dodge single hits (if your partner stays down),\nbut hit weaker and cannot disarm.':'Jump onto a ledge to dodge single hits — but your partner must stay on the ground.';
    if(this.hint&&this.hint.text!==txt)this.hint.setText(txt);
  }
  async leave(destination='town',rewardId){
    if(this.leaving)return;
    this.leaving=true;
    const buttons=[...$('panel').querySelectorAll('button:not(:disabled)')];
    buttons.forEach(button=>button.disabled=true);
    try{
      if(party.joined){
        try{
          party=await api('/api/coop/move',{id:party.id,round:party.round,action:'leave',value:''});
        }catch(e){
          // The server may have released the party even if the reply was lost.
          await loadParty();
          if(party.joined)throw e;
        }
      }
      game=await api('/api/game');
      if(rewardId){
        try{
          game=await api('/api/command',{version:game.version,action:'equip',value:rewardId});
          flash('Dungeon reward equipped.');
        }catch(e){
          flash(e.message+' Review the reward in your pack.');
          this.registry.set('packSel',rewardId);
          this.registry.set('packFrom','town');
          destination='pack';
        }
      }
      this.scene.start(destination);
      return true;
    }catch(e){
      flash(e.message);
      if(!party.joined || !['BATTLE','HAZARD','RESCUE','CHOICE'].includes(party.state)){
        buttons.forEach(button=>button.disabled=false);
      }else{
        this.refresh();
      }
      return false;
    }finally{
      this.leaving=false;
    }
  }
  async showRewardComparison(victory){
    try{
      const saved=await api('/api/game');
      if(!this.scene.isActive() || party!==victory || this.leaving)return;
      const lootIds=new Set(victory.rewards.filter(reward=>!reward.convertedCoins).map(reward=>reward.item?.id));
      const row=saved.inventory.find(entry=>lootIds.has(entry.item.id));
      if(!row)return;
      const item=row.item;
      const worn=saved.inventory.find(entry=>entry.equipped && entry.item.slot===item.slot)?.item;
      const stat=item.slot==='WEAPON'?'attack':'armour';
      const delta=item.power-(worn?.power||0);
      const comparison=row.equipped?'Already equipped':
        (delta>0?'+':'')+delta+' '+stat+' '+(worn?'vs '+worn.name:'if equipped');
      this.add.text(W/2,476,comparison+(row.attributeDescription?'\n'+row.attributeDescription:''),{
        fontFamily:UFONT,fontSize:'17px',color:delta>0?'#b5e69a':delta<0?'#ffa68b':'#f0dbb6',
        wordWrap:{width:W-90},align:'center'
      }).setOrigin(.5,0);
      if(row.equipped)return;
      $('panel').insertAdjacentHTML('afterbegin',BTN('d-equip','Equip reward & return',{desc:comparison}));
      $('d-equip').onclick=()=>this.leave('town',item.id);
    }catch(e){}
  }
  async offerGuildTrophy(id,label){
    const victory=party;
    try{
      let guild=await api('/api/social');
      if(!this.scene.isActive() || party!==victory || !$('d-leave') || !guild.owned?.includes(id))return;
      $('panel').insertAdjacentHTML('beforeend',BTN('d-trophy',guild.placed?.wall===id?
        'Visit your trophy':'Display '+label,{desc:'Hang '+label+' on the shared house wall and visit it.'}));
      $('d-trophy').onclick=async()=>{
        const button=$('d-trophy');
        const buttons=[...$('panel').querySelectorAll('button:not(:disabled)')];
        buttons.forEach(control=>control.disabled=true);
        try{
          if(guild.placed?.wall!==id){
            guild=await api('/api/social',{version:guild.version,action:'place',value:id});
          }
          this.registry.set('guildRoom',{guild,from:'town'});
          await this.leave('guild-room');
        }catch(e){
          flash(e.message);
          try{guild=await api('/api/social');}catch{}
        }finally{
          if(this.scene.isActive()&&button.isConnected){
            buttons.forEach(control=>control.disabled=false);
          }
        }
      };
    }catch(e){}
  }
  lobby(){
    this.add.text(W/2,150,'Dungeon party',{fontFamily:'Georgia',fontSize:'34px',color:'#fff',stroke:'#000',strokeThickness:6}).setOrigin(.5);
    this.add.text(W/2,210,'Party code',{fontFamily:'Georgia',fontSize:'18px',color:'#a99a85'}).setOrigin(.5);
    this.add.text(W/2,252,String(party.id).toUpperCase(),{fontFamily:'monospace',fontSize:'54px',color:'#ffd24a',stroke:'#000',strokeThickness:6}).setOrigin(.5);
    this.add.text(W/2,310,party.missionName||'',{fontFamily:'Georgia',fontSize:'22px',color:'#f3e6d3'}).setOrigin(.5);
    (party.members||[]).forEach((m,i)=>{heroImg(this,W/2-70+i*140,430,100,m.type);this.add.text(W/2-70+i*140,490,m.name+' · Lv '+m.level,{fontFamily:'Georgia',fontSize:'15px',color:'#fff',stroke:'#000',strokeThickness:4}).setOrigin(.5);});
    if((party.members||[]).length<2)this.add.text(W/2+70,430,'Waiting for\nyour partner…',{fontFamily:'Georgia',fontSize:'18px',color:'#a99a85',align:'center'}).setOrigin(.5);
    const pan=$('panel'),ready=(party.members||[]).length===2;
    pan.innerHTML='<div><p>One move each per round. Try having one of you attack while the other protects or heals.</p>'+(party.host?`<button id="d-start" ${ready?'':'disabled'}>Start the dungeon →</button> `:'<p>Waiting for the host to start.</p>')+'<button id="d-copy">Copy party code</button><button id="d-leave" style="background:#4a3320">Leave party</button></div>';
    $('d-copy').onclick=async()=>{
      const code=String(party.id).toUpperCase();
      try{await navigator.clipboard.writeText(code);flash('Party code copied.');}
      catch(e){flash('Party code: '+code);}
    };
    const s=$('d-start');if(s)s.onclick=()=>{s.disabled=true;this.send('start','');};
    $('d-leave').onclick=()=>this.leave();
    this.poll();
  }
  finish(){
    const win=party.state==='VICTORY';
    this.add.text(W/2,150,win?'Victory!':party.state==='ABANDONED'?'The party disbanded':'Defeated',{fontFamily:'Georgia',fontSize:'48px',color:win?'#ffd24a':'#ff8a7a',stroke:'#000',strokeThickness:8}).setOrigin(.5);
    if(win){FX.sfx('victory');FX.burst(this,W/2,170,0xffd24a,50,420);
      (party.rewards||[]).forEach((r,i)=>this.add.text(W/2,250+i*70,`${r.name}: +${r.xp} XP, +${r.coins} coins${r.convertedCoins?'\nBag full · sold loot for '+r.convertedCoins+' coins':r.item?'\nFound '+r.item.name:''}`,{fontFamily:'Georgia',fontSize:'20px',color:'#f3e6d3',align:'center',stroke:'#000',strokeThickness:4}).setOrigin(.5,0));
      if(party.dungeon&&party.dungeon.vault)this.add.text(W/2,420,'Vault bonus applied',{fontFamily:'Georgia',fontSize:'18px',color:'#e8c24a'}).setOrigin(.5);
    }else{FX.sfx('defeat');this.add.text(W/2,250,'No clear rewards. Rest and try again.',{fontFamily:'Georgia',fontSize:'20px',color:'#f3e6d3'}).setOrigin(.5);}
    $('panel').innerHTML='<div><button id="d-leave">Return to town →</button></div>';$('d-leave').onclick=()=>this.leave();
    if(win){
      this.showRewardComparison(party);
      if(party.enemy?.name==='Rootbound Warden')this.offerGuildTrophy('warden_trophy','Warden antlers');
      if(party.enemy?.name==='Bridgewatch Captain')this.offerGuildTrophy('bridgewatch_banner','Banner of Bridgewatch');
    }
  }
  poll(){
    // Refresh while waiting on the other player; restart the scene only when something changed.
    const sig=()=>[party.state,party.round,(party.members||[]).map(m=>m.ready+':'+m.health).join(','),(party.members||[]).length].join('|');
    const start=sig();
    this.pollTimer=this.time.addEvent({delay:2000,loop:true,callback:async()=>{
      if(this.sending||this.leaving)return;
      try{const p=await api('/api/coop');if(this.sending||this.leaving||!this.scene.isActive())return;if(!p.joined){party={joined:false};game=await api('/api/game');this.scene.start('town');return;}
        const before=start;party=p;if(sig()!==before){this.scene.restart();}}catch(e){}}});
  }
}

// Finished parties keep a membership until their rewards screen is dismissed.
if(!bootScene && (game.coopActive||game.mode==='TOWN')){
  try{await loadParty();}catch(e){}
}
const needsIntro=()=>{try{return game.mode==='TOWN'&&!(game.claimed||[]).includes('tutorial:done')&&!(game.kills>0)&&(game.player.level||1)===1&&!localStorage.getItem(introKey());}catch(e){return false;}};
const startScene=bootScene?bootScene:party.joined?'dungeon':game.mode==='TOWN'?(needsIntro()?'opening':'map'):game.mode==='COMBAT'?'combat':TRAIL_MODES.includes(game.mode)?'route':null;
if(!startScene){location.href='/?classic=1';return;}


// ---------- Opening: Captain Elin at the King's Gate, then a guided first fight ----------
class OpeningScene extends Phaser.Scene{
  constructor(){super('opening');}
  preload(){kload(this);}
  create(){
    FX.enter(this,'town',null);$('panel').innerHTML='';this.registry.set('closable',false);
    const g=this.add.graphics();g.fillGradientStyle(0x2a1a3a,0x2a1a3a,0xc2683a,0xc2683a,1);g.fillRect(-OFFX,0,W+2*OFFX,360);
    g.fillStyle(0x3d4a2e,1).fillRect(-OFFX,360,W+2*OFFX,H-360);g.fillStyle(0x8a7a62,1).fillRect(W/2-60,360,120,H-360);
    for(let i=0;i<18;i++){const x=-OFFX+i*((W+2*OFFX)/18);this.add.triangle(x,360,0,0,40,-90-((i*37)%50),80,0,0x1e2a1a).setOrigin(0,0);}
    this.walk={add(){}};try{royalGate(this,W/2,430);}catch(e){}
    const elin=this.add.image(W/2+70,470,'kd',85).setDisplaySize(52,52).setDepth(6);
    this.add.text(elin.x,elin.y-36,'Captain Elin',{fontFamily:UFONT,fontSize:'14px',color:'#ffe4a0',stroke:'#000',strokeThickness:4}).setOrigin(.5,1).setDepth(7);
    this.hero=heroImg(this,W/2-10,H+30,52).setDepth(6);
    this.tweens.add({targets:this.hero,y:480,duration:1800,ease:'Sine.easeOut'});
    this.box=this.add.rectangle(W/2,H-70,780,92,0x14100e,.92).setStrokeStyle(2,0x8a6a3a).setDepth(20);
    this.say=this.add.text(W/2,H-70,'',{fontFamily:UFONT,fontSize:'19px',color:'#f3e6d3',wordWrap:{width:740},align:'center'}).setOrigin(.5).setDepth(21);
    this.add.text(W/2,12,'Enter or click: continue   ·   Esc: skip',{fontFamily:UFONT,fontSize:'14px',color:'#e8d8bc',stroke:'#000',strokeThickness:4}).setOrigin(.5,0).setDepth(30);
    const n=game.player.name||'recruit';
    this.lines=['Cindergard. The boundary wards are failing, and the roads have gone quiet.',
      'Elin: ‘You are '+n+'? Captain Elin Ward, frontier company. Welcome to the King\u2019s Gate.’',
      'Elin: ‘Grain wagons are stranded on Old Timberline. A watch has gone silent. Someone took the ward-stones.’',
      'Elin: ‘I need people who come back. Before I hand you a commission, show me how you fight.’'];
    this.i=-1;const next=()=>this.next();
    this.input.on('pointerdown',next);this.input.keyboard.on('keydown-ENTER',next);this.input.keyboard.on('keydown-SPACE',next);
    this.input.keyboard.on('keydown-ESC',()=>this.finish(false));
    this.time.delayedCall(900,()=>{if(this.i<0)this.next();});
  }
  next(){if(this.leaving)return;this.i++;if(this.i<this.lines.length){this.say.setText(this.lines[this.i]);FX.sfx('click');return;}this.finish(true);}
  async finish(fight){
    if(this.leaving)return;this.leaving=true;try{localStorage.setItem(introKey(),'1');}catch(e){}
    if(fight){this.say.setText('A stray wolf slinks out of the trees by the gate…');await sact(this,'tutorial','');if(game.mode==='COMBAT')return;}
    this.scene.start('map');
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
    this.box=this.add.rectangle(W/2,H-40,760,64,0x14100e,.9).setStrokeStyle(2,0x8a6a3a).setDepth(20).setAlpha(0);
    this.say=this.add.text(W/2,H-40,'',{fontFamily:UFONT,fontSize:'18px',color:'#f3e6d3',wordWrap:{width:720},align:'center'}).setOrigin(.5).setDepth(21);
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
    const lines=['WAYFARER','Chronicles of Cindergard','',p.name+', '+(p.rank||'')+(p.title?' · '+p.title:''),'Level '+p.level+' '+String(p.type||'').toLowerCase(),
      helped+' side stories finished · '+(game.kills||0)+' foes defeated · '+(game.deaths||0)+' falls','','— The company —','Captain Elin Ward','Tessa Reed','Cedric Ashford','Keeper Rowan Flint','',
      '— Made with —','Java and Spring Boot','Phaser 3','Pixel art: Tiny Town and Tiny Dungeon by Kenney (CC0)','','Thank you for playing.','','The roads of Cindergard are open.','Past the sea, other kingdoms wait.'];
    const t=this.add.text(W/2,H+20,lines.join('\n'),{fontFamily:UFONT,fontSize:'22px',color:'#f3e6d3',align:'center',lineSpacing:10}).setOrigin(.5,0);
    this.tweens.add({targets:t,y:H/2-t.height/2,duration:lines.length*900,ease:'Sine.easeOut'});
    this.add.text(W/2,44,'Enter or click: return to Cindergard',{fontFamily:UFONT,fontSize:'15px',color:'#c8b89a',stroke:'#000',strokeThickness:4}).setOrigin(.5,1);
    this.creditsAt=this.time.now;
  }
}
// ---------- Villages: smaller walkable towns out on the roads ----------
const VILLAGES={
  hearthglen:{name:'Hearthglen',sub:'The farm village the road forgot',region:'WHISPERING_WOODS',pos:[30,40],tint:null,trees:.12,roof:'red',dusk:.2,
    inn:{label:'The Wheatsheaf',who:'Hana, innkeeper',line:'Plain beds, hot stew, and a door that locks. After the wagons stopped coming, we kept the lamp lit anyway.'},
    shop:{label:'Hearthglen Stores',who:'Odo, grocer',line:'Mostly turnips these days, but I keep a few potions under the counter for the brave.'},
    elder:{label:'Elder Marl',who:'Marl, village elder',line:'Our granaries are half empty and the wolves grow bold. Clear the Timberline road and Hearthglen will remember you.'},
    folk:[['Farmer Brisk',['Wheat does not grow itself and, lately, neither do wagons arrive.','Tessa Reed passes through now and then. She says the fires on the Hollow Reach went dark.']],['Little Pip',['I found a feather that glows! Do not tell the elder.','Are you a hero? Heroes should have bigger hats.']],['Wren the Shepherd',['My flock will not graze near the Blighted Grove. Sheep know.','Nights are loud now. Howling, then quiet. The quiet is worse.']],['Old Dunmore',['I was a Cindergard watchman once. The ward hummed like a kettle back then.','It hums lower now. Listen at the standing stone, if you dare.']]],
    secrets:[['The scarecrow','Its coat is a Cindergard Watch jacket. A name is stitched inside: Edda Vane.'],['The village well','A rope hangs down into the dark. Far below, something taps back.'],['A buried lunchbox','Inside: a medal, a ribbon, and a note reading "For the one who comes back."']]},
  stonefang:{name:'Stonefang Camp',sub:'Lamps at the mouth of the mountain',region:'STONEFANG_CAVES',pos:[58,30],tint:0xcdb596,trees:.03,roof:'grey',dusk:.3,
    inn:{label:'The Lantern Shift',who:'Bryn, camp cook',line:'Hot iron-pot stew for the shift. Sleep light; the mountain talks at night.'},
    shop:{label:'Quartermaster',who:'Dag, quartermaster',line:'Picks, rope and potions. We rationed everything after the tunnels were sealed.'},
    elder:{label:'Keeper Rowan',who:'Rowan Flint',line:'My people are still below. Bring them out and I will tell you who sealed the tunnels.'},
    folk:[['Miner Hale',['The drums below are not orcs at play. They are signals.','We never sealed the lower shafts. We were told to.']],['Tuck the Runner',['I carry messages between the lamps. Fast legs, slow pay.','The Deep Shaft lift is held by something big.']],['Mother Tolliver',['My boy went down with the night shift. Bring him a blanket if you see him.','You look like you could use soup. Everyone could.']],['Sapper Orla',['I count cracks in the ceiling for a living. Today: seventeen new.','Stay off the ladders at the Fracture.']]],
    secrets:[['A cracked lamp','Engraved: "Light the way down. Someone will want to climb back." Rowan keeps this one.'],['An ore cart','A child hid in here once during a collapse. The chalk marks of a counting game remain.'],['The tally wall','Names, hundreds, each with a scratch. Some scratches are fresh.']]},
  lanternfall:{name:'Lanternfall',sub:'Where the ghosts keep the lamps lit',region:'FORGOTTEN_RUINS',pos:[72,43],tint:0x93a3c9,trees:.05,roof:'grey',dusk:.45,
    inn:{label:'The Quiet Room',who:'Mistress Vael, caretaker',line:'Beds are made fresh each dusk. No one remembers making them. Sleep well.'},
    shop:{label:'The Ember Cart',who:'Corwin, peddler',line:'I sell to the living and, once, to a lantern that paid in old coin. Potions are fresh.'},
    elder:{label:'The Archivist',who:'Isolde, archivist',line:'The Archive holds the kingdom oaths. Read the pact, and the Order will not like what you learn.'},
    folk:[['Whispering Ned',['They do not mean harm. They only want someone to listen.','Count the bells at midnight. They never agree.']],['Lady Orsolya',['I was nobody important in life. In death I sort the lamp oil.','You walk like someone in a hurry. Do not.']],['Tamsin the Student',['I copy faded oaths into a notebook. The ink is wrong, always wrong.','The Sunken Hall hums if you press an ear to the floor.']],['Boy with a lantern',['Mine does not need oil. Do not ask why.','Follow the blue ones. Avoid the green.']]],
    secrets:[['A stopped clock','Its hands read the hour the ward first flickered. Someone wound it again anyway.'],['A lantern with no flame','Warm to the touch. A voice, very faint: "Thank you for staying."'],['The oath stone','"We swear to hold the boundary." Below, in newer cuts: "and to tell the truth."']]},
  ashwatch:{name:'Ashwatch',sub:'A camp at the foot of the Spire',region:'DRAGONS_SPIRE',pos:[79,63],tint:0xa89690,trees:.02,roof:'red',dusk:.4,
    inn:{label:'The Last Hearth',who:'Greta, camp mother',line:'Everyone here lost something. We share what is left, and the fire.'},
    shop:{label:'Salvage Stall',who:'Jory, salvager',line:'Scraps of the old world, a few potions, and a hat I will not sell.'},
    elder:{label:'Captain Elin',who:'Elin Ward',line:'We hold this camp because no one else will. When you climb, remember who is waiting below.'},
    folk:[['Refugee Tam',['We walked three days from Hearthglen. The road was cold, then ash.','The dragon does not hunt us. It watches. That is its own kind of fear.']],['Ash Nurse Dree',['I heal burns that do not burn. Ask no more.','Rest. The Spire will still be there.']],['Veteran Kol',['I climbed the stair once. It is broken above the second ledge.','Ashwing keeps a promise nobody else remembers.']],['Child with a drawing',['That is you! And that is a dragon. It is smiling.','I made it for luck.']]],
    secrets:[['A burned banner','The Cindergard sigil, half melted. Beneath it, an older mark: two hands clasped.'],['The wishing stones','Piled by those who left. Each has a name scratched on the underside.'],['A scorched ledger','Supply counts in two hands. The second hand adds: "We will not run out. We will not."']]},
  saltreach:{name:'Saltreach',sub:'A port at the edge of the known world',region:'STONEFANG_CAVES',pos:[62,70],tint:0xe2d4a4,trees:.04,roof:'redgrey',dusk:.15,
    inn:{label:'The Gull and Anchor',who:'Pike, landlord',line:'Salt on the sheets and a story in every cup. Beds are free for those with the Ward seal.'},
    shop:{label:'Harbour Chandlery',who:'Mags, chandler',line:'Rope, tar, tonics. Ships come in from beyond the mountains, though fewer each season.'},
    elder:{label:'Harbourmaster',who:'Harbourmaster Quill',line:'Beyond the sea there are other kingdoms. For now, the harbour waits for the Ash to settle.'},
    folk:[['Sailor Neve',['We sail when the ward flickers. The sea feels the pulse.','I have seen towers on the horizon. Not ours.']],['Net-mender Olo',['The catch is thin and strange: fish with ember eyes.','Do not drink from the east pier.']],['Gull Mother',['She is a gull, but she runs this harbour. Argue and see.','She stole my sandwich.']],['Ship boy Cam',['Someday I will sail past the edge of the map!','Captain says the edge is just fog. I say it is a door.']]],
    secrets:[['A message in a bottle','"Is anyone still there? We saw your lights go out." No signature.'],['An anchor with a name','Carved: "Wayfarer". The chain leads into deep water.'],['The tide chart','Marked in red: the day the sea stopped obeying the moon.']]}
};
class VillageScene extends TownScene{
  constructor(){super('village');}
  create(){
    const V=this.V=VILLAGES[this.game.registry.get('village')]||VILLAGES.hearthglen;this.vid=this.game.registry.get('village')||'hearthglen';
    super.create();this.refreshMarks();
  }
  sideFor(f){return (game.sideStories||[]).find(q=>q.giver===f?.nm&&q.village===this.V.name);}
  refreshMarks(){
    (this.folk||[]).forEach(f=>{const q=this.sideFor(f);f.mark?.destroy();f.mark=null;if(!q||q.complete)return;
      const ready=q.accepted&&q.progress>=q.amount;if(q.accepted&&!ready)return;
      f.mark=this.add.text(f.x,f.y-50,ready?'?':'!',{fontFamily:'Georgia',fontSize:'28px',fontStyle:'bold',color:ready?'#7bff9a':'#ffd24a',stroke:'#000',strokeThickness:6}).setOrigin(.5).setDepth(12);
      this.tweens.add({targets:f.mark,scale:1.15,yoyo:true,repeat:-1,duration:500});});
  }
  async act(action,value,msg){await super.act(action,value,msg);if(this.sys.isActive())this.refreshMarks();}
  markVisited(){try{const k='wf-villages-'+(game.player.name||'x'),s=new Set(JSON.parse(localStorage.getItem(k)||'[]'));if(!s.has(this.vid)){s.add(this.vid);localStorage.setItem(k,JSON.stringify([...s]));}}catch(e){}}
  talk(f){const q=this.sideFor(f);if(q&&!(q.complete&&echoLines(this.vid,f.nm).length&&f.talk%2)){if(q.complete)f.talk++;this.sideTalk(f,q);return;}const all=[...echoLines(this.vid,f.nm),...f.lines],line=all[f.talk++%all.length];FX.sfx('coin');$('panel').innerHTML='<h2>'+esc(f.nm)+'</h2><p>“'+esc(line)+'”</p>';this.registry.set('closable',true);}
  sideTalk(f,q){
    const town=game.mode==='TOWN',ready=q.accepted&&!q.complete&&q.progress>=q.amount,p=$('panel');
    let html='<h2>'+esc(f.nm)+' <small style="font-weight:normal;opacity:.7">· '+esc(q.title)+'</small></h2><p>'+esc(q.complete?q.text:q.accepted&&!ready?q.text+'\n\nProgress: '+q.progress+'/'+q.amount+' · '+q.where+'.':q.text)+'</p>';
    if(!q.complete){
      if(!q.accepted)html+='<p><small>Reward: '+esc(q.reward)+'</small></p><button id="sq-ok" '+(town?'':'disabled')+'>I will help</button> ';
      else if(ready)html+='<button id="sq-ok" '+(town?'':'disabled')+'>Hand over</button> ';
    }
    p.innerHTML=html;this.registry.set('closable',true);
    const ok=$('sq-ok');if(ok)ok.onclick=()=>this.act(q.accepted?'side_turnin':'side_accept',q.id,q.accepted?q.title+' complete!':'Request accepted: '+q.title);
  }
  showPanel(id){
    if(typeof id!=='string'||!['vinn','vshop','velder','vgate'].includes(id))return super.showPanel(id);
    const p=$('panel'),pl=game.player,town=game.mode==='TOWN',V=this.V;
    const b=(bid,label,dis,prim=true)=>`<button id="${bid}" ${dis?'disabled':''} ${prim?'':'style="background:#4a3320"'}>${label}</button> `;
    const head=(t,who,line)=>`<h2>${esc(t)} <small style="font-weight:normal;opacity:.7">· ${esc(who)}</small></h2><p>${esc(line)}</p>`;
    let html='',binds=[];
    if(id==='vinn'){const full=pl.health===pl.maxHealth&&pl.resource===pl.maxResource;html=head(V.inn.label,V.inn.who,V.inn.line)+b('t-rest','Rest · Free',full||!town);binds=[['t-rest',()=>this.act('rest','','You sleep soundly and wake fully rested. Health and resource restored.')]];}
    else if(id==='vshop'){const price=game.shopPrice,full=game.inventory.length>=30,poor=pl.coins<price;html=head(V.shop.label,V.shop.who,V.shop.line)+b('t-p','Buy potion · 8 coins',pl.coins<8||pl.potions>=99||!town)+b('t-w','Weapon · '+price,poor||full||!town,false)+b('t-a','Armour · '+price,poor||full||!town,false)+b('t-pk','Equipment',false,false);
      binds=[['t-p',()=>this.act('buy_potion','','Potion bought.')],['t-w',()=>this.act('buy_gear','WEAPON','Weapon bought. Equip it in the pack.')],['t-a',()=>this.act('buy_gear','ARMOUR','Armour bought. Equip it in the pack.')],['t-pk',()=>this.openPack()]];}
    else if(id==='velder' && this.vid==='hearthglen' && timberline() && !timberlineRestored()){
      const route=timberline();
      html=head('Elder Marl','village green','The grain wagons are stranded on Old Timberline. Clear the road and bring them home.');
      if(route.unlocked){
        html+=b('t-timberline','Set out for Old Timberline',!town);
        binds.push(['t-timberline',()=>{
          $('t-timberline').disabled=true;
          run(this,'adventure',route.area+':'+route.index).finally(()=>{
            const button=$('t-timberline');
            if(button)button.disabled=false;
          });
        }]);
      }
    }
    else if(id==='velder'){const r=(game.routes||[]).find(x=>x.area===V.region&&x.unlocked&&!x.complete);const next=r?'Next here: '+r.name+'. '+shortLine(r.mission):'You have walked every road here. Hunt or explore.';html=head(V.elder.label,V.elder.who,this.vid==='hearthglen'&&timberlineRestored()?'The wagons made it. Odo has fresh flour, and the ovens have been going all morning.':V.elder.line)+'<p><small>'+esc(next)+'</small></p>';}
    else if(id==='vgate'){html=head('The road','back to the kingdom map','The wild lies beyond the last lamp.')+b('t-g','Leave for the map →',false);binds=[['t-g',()=>{const n=VILLAGE_NODES.find(x=>x.vid===this.vid);if(n)this.game.registry.set('resume',{k:'map',x:n.x*WORLD_SCALE,y:n.y*WORLD_SCALE+70});this.scene.start('map');}]];}
    p.innerHTML=html;this.registry.set('closable',true);binds.forEach(([bid,fn])=>{const el=$(bid);if(el)el.onclick=fn;});
  }
}

window.__wf=new Phaser.Game({type:Phaser.AUTO,parent:'game',render:{powerPreference:'high-performance',antialias:true},width:CW,height:H+DOCK,callbacks:{postBoot:g=>{g.scene.start('ui');
      const refit=()=>setTimeout(()=>{const n=calcCW();if(Math.abs(n-CW)<40)return;
        const s=g.scene.getScenes(true).find(s=>s.hero&&['map','town','village'].includes(s.sys.settings.key));if(s)g.registry.set('resume',{k:s.sys.settings.key,x:s.hero.x,y:s.hero.y});
        CW=n;OFFX=(CW-W)/2;window.CW=CW;window.OFFX=OFFX;g.scale.resize(CW,H+DOCK);try{g.scale.refresh();}catch(e){}g.scene.getScenes(true).forEach(x=>x.scene.restart());},350);
      document.addEventListener('fullscreenchange',refit);document.addEventListener('webkitfullscreenchange',refit);window.addEventListener('resize',refit);try{new ResizeObserver(()=>{clearTimeout(window.__rf);window.__rf=setTimeout(refit,200);}).observe(document.getElementById('game'));}catch(e){}g.scene.scenes.forEach(s=>{const k=s.sys.settings.key;if(!['map','route','town','village','ui'].includes(k))s.events.on('create',()=>s.cameras.main.setScroll(-OFFX,0));});}},scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:(()=>{const all={title:TitleScene,create:CreateScene,map:MapScene,trail:TrailScene,route:RouteScene,combat:CombatScene,town:TownScene,village:VillageScene,pack:PackScene,dungeon:DungeonScene,'guild-room':GuildRoomScene,ending:EndingScene,opening:OpeningScene};return [all[startScene],...Object.values(all).filter(c=>c!==all[startScene]),UIScene];})(),backgroundColor:'#14100e'});
})();
