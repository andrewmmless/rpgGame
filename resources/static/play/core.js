// Wayfarer client core: constants, server API, shared helpers and pixel-art lookups.
// Part of the 2D client: plain scripts loaded in order by index.html, sharing globals. boot.js starts the game.
const W=900,H=680;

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

// Time played: while the tab is showing and someone has touched it lately, tell the server twice a minute.
let lastInput=Date.now();
for(const e of ['keydown','pointerdown','pointermove','touchstart','touchmove'])window.addEventListener(e,()=>{lastInput=Date.now();},{capture:true,passive:true});
async function beat(){
  if(!csrf||!game?.player?.name||document.visibilityState!=='visible'||Date.now()-lastInput>120000)return;
  try{const s=await api('/api/playtime',{});if(s&&s.millis!==undefined)game.stats=s;}catch(e){} // never worth interrupting play for
}
setInterval(beat,30000);setTimeout(beat,5000);
function flash(t){const m=$('msg');m.textContent=t;m.style.display='block';clearTimeout(flash.t);flash.t=setTimeout(()=>m.style.display='none',4000);}
let me=null,bootScene=null; // set by boot.js

const timberline = () => game.routes?.find(route => route.index === 0);
const timberlineRestored = () => !!timberline()?.complete;

// Homelands: Nine Peaks disciples live in Cloud Gate village instead of on the Cindergard map.
const inPeaks=()=>game.kingdom==='ninepeaks';
// What the screens need to know about each kingdom: each file in kingdoms/ adds its own entry, so a new kingdom is a new file.
const KINGDOM_UI={};
const kd=id=>KINGDOM_UI[id||game.kingdom]||KINGDOM_UI.cindergard;
/** The once-only origin gifts, in each homeland's words. */
const originNames=()=>({ninepeaks:{hardy:'Iron Body',keen:'Sword Heart',swift:'Wind Step'},wilds:{hardy:'Thick Hide',keen:'Hawk Eye',swift:'Deer Step'}})[game.origin]||{hardy:'Shield-born',keen:'Keen-eyed',swift:'Light-footed'};
/** Words for the hero's own power ladder (it stays with them when they travel). Cindergard has ranks instead. */
const ladderWords=()=>kd(game.origin).ladder||KINGDOM_UI.ninepeaks.ladder;
// Everyone goes home to the one continent map (Nine Peaks heroes appear at Cloud Gate).
function homeScene(scene){
  // sideways, some screens share the width with a sheet: give it back first, or the map is built twice
  const root=document.documentElement;
  if(root.classList.contains('deck-side')){root.classList.remove('deck-side','deck-sheet');const n=calcCW();if(Math.abs(n-CW)>=40){canvasWidth(scene.game,n);scene.scene.get('ui')?.scene.restart();}}
  scene.scene.start('map');
}
function canvasWidth(g,n){
  CW=n;OFFX=(CW-W)/2;window.CW=CW;window.OFFX=OFFX;
  try{g.scale.getParentBounds();g.scale.setGameSize(CW,H+DOCK);}catch(e){} // not resize(): that keeps the old proportions and stretches the picture
}
function peaksQuest(){
  const a=game.ascension,c=game.cultivation,at=(label,place,detail)=>({label,town:'cloudgate',place,node:'V_cloudgate',detail});
  if(a?.ready)return at('Face your '+a.trial+' at the Sect Hall','velder','You have '+a.insight+'/'+a.need+' Insight. No potions: dodge as the ring closes.');
  if(c?.canJoin)return at('Choose a sect at the Sect Hall','velder','The sects take disciples from stage '+c.sectLevel+'.');
  if(a?.atWall)return at('Gather Insight to break through','vinn',a.insight+'/'+a.need+' Insight. Win fights and meditate at the inn after each trip.');
  if(game.gearAdvice&&(game.player?.level||1)>=3)return at(/Equip it/.test(game.gearAdvice)?'Equip your new gear':'Upgrade your gear','vshop',game.gearAdvice);
  const route=(game.routes||[]).find(r=>r.kingdom==='ninepeaks'&&r.unlocked&&!r.complete);
  if(route)return at(route.name,'vgate',route.mission);
  return at('The road west is open','vgate','Cloudfoot is safe. Travel to Cindergard and the shared lands from the village gate.');
}

/** Horizons: a few things worth doing now, read from the hero. A direction, not a quest list: nothing is handed out, and
 *  pinning one only changes where "Guide me" and the tracker point. */
function horizons(){
  const out=[],peaks=inPeaks(),lv=game.player?.level||1,home=kd().village||'capital',node=home==='capital'?'CAPITAL':'V_'+home;
  const add=(id,kind,label,detail,place,town=home,at=node)=>out.push({id,kind,label,detail,place,town,node:at});
  const story=storyQuest();if(story)out.push({id:'story',kind:'Your story',...story});
  // grow stronger: the nearest thing the next levels bring
  const gate=peaks?'vgate':'barracks',next=(game.abilities||[]).filter(a=>a.unlockLevel>lv).sort((a,b)=>a.unlockLevel-b.unlockLevel)[0],r=game.ranks,as=game.ascension;
  if(peaks&&as?.atWall&&!as.ready)add('grow','Grow stronger','Break through: '+as.insight+'/'+as.need+' '+as.resource,as.gather,'vinn');
  else if(!peaks&&r?.next&&r.nextLevel>lv&&(!next||r.nextLevel<=next.unlockLevel))add('grow','Grow stronger','Level '+r.nextLevel+': become a '+r.next,'You are level '+lv+'. Fights, gathering and crafts all move you on.',gate);
  else if(next)add('grow','Grow stronger','Level '+next.unlockLevel+': learn '+next.name,'You are level '+lv+'.',gate);
  else if(peaks&&game.cultivation&&!game.cultivation.sect)add('grow','Grow stronger',lv<game.cultivation.sectLevel?'Level '+game.cultivation.sectLevel+': join a sect':'Choose your sect','Each sect teaches its own technique.','velder');
  else if(peaks&&as)add('grow','Grow stronger',as.title+': toward '+(as.next||'the peak'),as.gather,'vinn');
  // make or find something: a dish you can cook now, else the gathering trade you have done least
  const dish=(game.cooking?.recipes||[]).find(c=>c.have),spot=(game.gathering||[]).filter(g=>g.open).sort((a,b)=>a.level-b.level)[0];
  if(dish)add('make','Make something','Cook '+dish.name,dish.effect+' You have what it needs.',peaks?'vinn':'inn');
  else if(spot)add('make','Find something',spot.label+' · skill '+spot.level,'Materials for cooking and crafting.','gate',home,spot.id);
  else if(game.cooking)add('make','Make something','See what you can cook','A meal before the road helps in the next fight.',peaks?'vinn':'inn');
  // something close to finished
  const friend=(game.bonds||[]).filter(b=>b.hearts<5&&(game.cooking?.recipes||[]).some(c=>c.id===b.favourite&&c.dishes>0))[0];
  const cave=(game.caves||[]).find(c=>c.unlocked&&!c.complete&&c.level<=lv+2),side=(game.sideStories||[]).find(q=>!q.complete&&(q.accepted||q.level<=lv||!q.level));
  const vid=name=>Object.keys(VILLAGES).find(k=>VILLAGES[k].name===name);
  if(friend)add('finish','Someone to see','Bring '+friend.name+' their favourite',friend.name+' the '+friend.role+' · '+friend.hearts+' of 5 hearts.',peaks?'vinn':'inn');
  else if(cave)add('finish','A secret',cave.name+' · level '+cave.level,'A hidden cave off '+cave.route+'.',gate);
  else if(side&&vid(side.village))add('finish','A story nearby',side.title,side.giver+' in '+side.village+'.','velder',vid(side.village),'V_'+vid(side.village));
  else add('finish','Wander',peaks?'Look for what the valley hides':'Look for what the roads hide','Glints and landmarks off the paths hold finds and stories.','gate');
  // old ground with new reasons: a treasure nearly earned, else a cleared road not yet walked twice. These open their own screen.
  const near=(game.relics||[]).filter(x=>!x.owned&&x.have*2>=x.need).sort((a,b)=>b.have/b.need-a.have/a.need)[0];
  const again=(game.circuit||[]).filter(x=>!x.done&&(x.kingdom==='ninepeaks')===peaks).sort((a,b)=>b.index-a.index)[0];
  if(near)out.push({id:'relic',kind:'Nearly earned',label:near.name+' '+near.have+'/'+near.need,detail:near.source+'. '+near.effect,screen:'relics',town:home,place:'gate',node});
  else if(again)out.push({id:'circuit',kind:'Walk it again',label:again.name+' · Second Circuit',detail:again.twist+'. '+again.text+' +'+again.bonus+' coins.',screen:'circuit',town:home,place:'gate',node});
  if(game.treasureMap)out.push({id:'dig',kind:'Treasure map',label:'Something is buried',detail:(window.wfPlaces||{})[game.treasureMap]||'Open the world map and look about.',clue:true,town:home,place:'gate',node});
  return out;
}
const pinKey=()=>'wf-pin-'+(game.player?.name||'');
function pinned(){try{return localStorage.getItem(pinKey())||'';}catch(e){return '';}}
function pinHorizon(id){try{localStorage.setItem(pinKey(),id);}catch(e){}}

/** Where the tracker and "Guide me" point: the horizon you pinned, else your story. */
function nextQuest(){
  const pin=pinned();if(pin&&pin!=='story'){const h=horizons().find(x=>x.id===pin);if(h)return h;}
  return storyQuest();
}

function wildsQuest(){
  const a=game.ascension,at=(label,place,detail)=>({label,town:'elderlodge',place,node:'V_elderlodge',detail});
  if(a?.ready)return at('Face the '+a.trial+' from the Lodge House','velder','You have '+a.insight+'/'+a.need+' '+a.resource+'.');
  if(a?.atWall)return at('Gather '+a.resource+' to break through','vinn',a.insight+'/'+a.need+'. '+a.gather);
  const route=(game.routes||[]).find(r=>r.kingdom==='wilds'&&r.unlocked&&!r.complete);
  const camp=route&&WILD_CAMPS.find(c=>c.area===route.area);
  return camp?{...at(route.name,'vgate',route.mission),node:'V_'+camp.vid}:route?at(route.name,'vgate',route.mission):at('Mossfall Wood is quiet','vgate','Walk the roads again, or look around the wood.');
}
function storyQuest(){
  if(inPeaks())return peaksQuest();
  if(game.kingdom==='wilds')return wildsQuest();
  const story=game.story;
  if(game.storyDecision?.available)
    return {label:'Decide Cedric’s sealed order',town:'capital',place:'barracks',node:'CAPITAL',detail:game.storyDecision.title};
  if(story && (['brief','accept'].includes(story.action)||String(story.action).startsWith('report')))
    return {label:String(story.action).startsWith('report')?'Report to Captain Elin':'Speak to Captain Elin',town:'capital',place:'barracks',node:'CAPITAL',detail:story.text};
  const ready=(game.sideStories||[]).find(q=>q.accepted&&!q.complete&&q.progress>=q.amount);
  if(ready){const vid=Object.keys(VILLAGES).find(k=>VILLAGES[k].name===ready.village)||'hearthglen';return {label:'Return to '+ready.giver+' in '+ready.village,town:vid,place:'velder',node:'V_'+vid,detail:ready.title};}
  if(game.gearAdvice&&(game.player?.level||1)>=3)return {label:/Equip it/.test(game.gearAdvice)?'Equip your new gear':'Upgrade your gear',town:'capital',place:'forge',node:'CAPITAL',detail:game.gearAdvice};
  const route=game.routes?.find(r=>r.kingdom!=='ninepeaks'&&r.unlocked&&!r.complete);
  if(!route){const pg=game.postGame;if(pg?.unlocked&&pg.left>0&&[...(pg.bounties||[]),...(pg.rematches||[])].some(b=>!b.done))return {label:'Take a bounty at the Noticeboard',town:'capital',place:'board',node:'CAPITAL',detail:'Bounties and boss rematches for the Dragonbane.'};return null;}
  if(route.index===0)return {label:'Find Elder Marl in Emberwick',town:'hearthglen',place:'velder',node:'V_hearthglen',detail:route.mission};
  return {label:route.name,node:route.area,detail:route.mission};
}

// Node layout matches the classic atlas percentages.
const regionPos=[[14.4,28],[47.8,19],[81,28],[90,56]];
const gatherPos=[[14.4,86.8],[50,88],[85.5,86.8]],peakGather=[[528,182],[640,205],[532,246]] /* disciples' own grounds, in map columns and rows */,gatherNames=['Foraging woods','Mining grounds','Fishing island'];
// One continent: Cindergard fills the first 360 columns, then the neutral Wayfarers' March, then the Nine Peaks regions (valley, gorges, sect peaks, cloud ridge).
// The world is drawn on a 760 x 285 sketch and spread over a much bigger continent. Places are written in sketch
// columns and rows; towns keep their own size, so only the country between them grows. `north` is empty room to add
// above the sketch (the Wilds), in tiles.
const WORLD_SCALE=19,SPREAD={x:1.7,y:1.4,north:0};
const mapCol=c=>Math.round(c*SPREAD.x),mapRow=r=>Math.round(r*SPREAD.y)+SPREAD.north;
const mapX=px=>px*SPREAD.x,mapY=px=>px*SPREAD.y+SPREAD.north*48;
/** World-pixel position of a map node (its x and y are kept in sketch units). */
const nodeX=n=>mapX(n.x*WORLD_SCALE),nodeY=n=>mapY(n.y*WORLD_SCALE);
const WORLD_BASE_COLS=mapCol(360),WORLD_COLS=mapCol(760);let WORLD_ROWS=mapRow(285);
/** A Wilds hero's world has a northern band with their forest in it; everyone else's is unchanged. */
function openNorth(){SPREAD.north=124;WORLD_ROWS=mapRow(285);}
const WORLD_TILE_PIXELS=8, WORLD_OVERVIEW_PIXELS=1, FOG_SCALE=24, FOG_RADIUS=19; // fog is coarse so it still fits a phone on a bigger map
let questsVisible=true;
try{questsVisible=localStorage.getItem('wf-quest-tracker')!=='off';}catch(e){}

// Survey sites are fixed landmarks, with paths from the nearest kingdom road.

const px=([x,y])=>({x:x/100*W,y:y/100*H});
const regionArt={WHISPERING_WOODS:'woods',STONEFANG_CAVES:'caves',FORGOTTEN_RUINS:'ruin',DRAGONS_SPIRE:'spire'},gatherArt=['grove','mine','island'];
const nodes=[{id:'CAPITAL',kind:'capital',art:'capital',label:'Cindergard',...px([50,50]),open:true}];
const VILLAGE_NODES=[]; // filled by boot.js once the save is loaded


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
    box=scene.add.rectangle(x,y,tx.width+32,tx.height+22,0x151d19,.94).setStrokeStyle(2,0xe8c060).setDepth(950);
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
function kload(scene,noHero){
  if(!scene.textures.exists('kt'))scene.load.spritesheet('kt','/play/art/kenney/town.png',{frameWidth:16,frameHeight:16});
  if(!scene.textures.exists('kd'))scene.load.spritesheet('kd','/play/art/kenney/dungeon.png',{frameWidth:16,frameHeight:16});
  if(!noHero&&game.player&&game.player.type){artNeed(scene,heroArtCore(game.player.type));artLater(scene,heroArtAll(game.player.type));}
}
function kfix(scene){for(const k of ['kt','kd'])if(scene.textures.exists(k))scene.textures.get(k).setFilter(Phaser.Textures.FilterMode.NEAREST);}
const _enter=FX.enter;FX.enter=(s,k,a)=>{kfix(s);return _enter(s,k,a);};
const heroFrame=type=>HERO_FRAME[type]||96;
function heroImg(scene,x,y,size,type,home){const a=heroArt(scene,x,y,size,type,undefined,home);if(a)return a;if(type&&artOk(heroArtName(type,false,home)))artLoad(scene,heroArtAll(type,home));return scene.add.image(x,y,'kd',heroFrame(type||game.player.type)).setDisplaySize(size,size);}
function enemyImg(scene,x,y,kind,size,name){
  const an=kind==='warden'?null:enemyArtName(name,kind);
  if(an){const a=enemyArt(scene,x,y,an,size);if(a)return a;artLoad(scene,[an,an+'-anim4']);}
  if(kind==='mirror')return scene.add.image(x,y,'kd',heroFrame(game.player.type)).setDisplaySize(size,size).setTint(0xb03a5a).setFlipX(true); // the Heart Demon wears your face
  if(kind==='warden')return scene.add.image(x,y,wardenArt(scene)).setDisplaySize(size,size);
  if(kind==='cultist')return scene.add.image(x,y,cultistArt(scene)).setDisplaySize(size,size);
  if(kind==='dragon')return scene.add.image(x,y,'enemy-dragon').setDisplaySize(size*1.5,size*.85);
  return scene.add.image(x,y,'kd',ENEMY_FRAME[kind]??110).setDisplaySize(size,size);
}


// ---------- In-canvas dialogue box + menu (Pokemon style). Mirrors the hidden #panel DOM. ----------
const DOCK=170,UFONT="'Palatino Linotype','Book Antiqua',Palatino,Georgia,serif";
/* Each kingdom names the four classes its own way (docs/NEW_AREAS.md). */
/** One line for inn panels: the meal waiting for (or working on) this outing. */
function mealLine(){const K=game.cooking||{};return K.meal?'<p><small>Meal ready for your next outing: '+esc(K.meal)+'</small></p>':K.fed?'<p><small>Well fed: '+esc(K.fed)+'</small></p>':'';}
function classLabel(type,home){const t=String(type||'').toUpperCase();return KINGDOM_UI[home||(typeof game!=='undefined'&&game&&game.origin)]?.classes[t]||t.charAt(0)+t.slice(1).toLowerCase();}
/** How many pieces of gear the hero can carry (bigger bags are bought in town). */
function bagRoom(){return game.bag?.size||30;}
