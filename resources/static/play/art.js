// Painted art registry. ART_FILES (art-manifest.js, made by scripts/optimize_art.py) lists every image by name.
// Images load lazily: a scene asks for what it shows, and anything missing falls back to the old tile art.
// Part of the 2D client: plain scripts loaded in order by index.html, sharing globals.

const artKey=n=>'art:'+n;
const artOk=n=>!!(typeof ART_FILES!=='undefined'&&ART_FILES[n]);
const artReady=(scene,n)=>artOk(n)&&scene.textures.exists(artKey(n));
// queue images in a scene's preload()
function artNeed(scene,names){for(const n of [].concat(names))if(n&&artOk(n)&&!scene.textures.exists(artKey(n)))scene.load.image(artKey(n),ART_FILES[n].src);}
// load images after create(); calls done() once they are all there
function artLoad(scene,names,done){
  const want=[].concat(names).filter(n=>n&&artOk(n));
  const left=()=>want.filter(n=>!scene.textures.exists(artKey(n)));
  if(!left().length){done&&done();return;}
  const check=()=>{if(!left().length){scene.load.off('filecomplete',check);done&&scene.sys&&scene.sys.isActive()&&done();}};
  scene.load.on('filecomplete',check);
  for(const n of left())scene.load.image(artKey(n),ART_FILES[n].src);
  scene.load.start();
}
// size an art image to a display height, keeping its shape
function artFit(img,n,h,maxW){const f=ART_FILES[n];let w=h*f.w/f.h;if(maxW&&w>maxW){h=h*maxW/w;w=maxW;}img.setDisplaySize(w,h);return img;}

// ----- scene backdrops -----
const ROUTE_BG={'The Misty Stair':'bg-misty-stair','The Bamboo Sea':'bg-bamboo-sea','Black Wind Pass':'bg-black-wind-pass','Blighted Grove':'bg-blighted-grove','The Drowned Archive':'bg-drowned-archive',"The Wyrm's Hollow":'bg-wyrms-hollow'};
const AREA_BG={WHISPERING_WOODS:'bg-whispering-woods',STONEFANG_CAVES:'bg-stonefang-caves',FORGOTTEN_RUINS:'bg-forgotten-ruins',DRAGONS_SPIRE:'bg-dragons-spire',CLOUDFOOT_VALLEY:'bg-cloud-gate'};
function backdropName(){
  const e=game.enemy||{},r=game.route||{};
  if(/Heart Demon/i.test(e.name||''))return 'bg-heart-demon';
  if(ROUTE_BG[r.name])return ROUTE_BG[r.name];
  if(/Ashwing|Wyrm/i.test(e.name||''))return 'bg-wyrms-hollow';
  if(inPeaks())return game.area==='CLOUDFOOT_VALLEY'&&r.name?'bg-misty-stair':'bg-cloud-gate';
  return AREA_BG[game.area]||'bg-whispering-woods';
}
// cover a box with a painting; x0..x1 by y0..y1. Returns the image or null.
function artCover(scene,n,x0,y0,x1,y1,opt={}){
  if(!artReady(scene,n))return null;
  const f=ART_FILES[n],bw=x1-x0,bh=y1-y0,s=Math.max(bw/f.w,bh/f.h);
  const im=scene.add.image((x0+x1)/2,opt.anchorBottom?y1:(y0+y1)/2,artKey(n)).setScale(s).setOrigin(.5,opt.anchorBottom?1:.5).setDepth(opt.depth??-6);
  return im;
}

// ----- heroes -----
const HERO_ART={peaks:{WARRIOR:'saber',MAGE:'palm',CLERIC:'monk',ROGUE:'hidden'},cinder:{WARRIOR:'holy-knight',MAGE:'flamebinder',CLERIC:'priest',ROGUE:'inquisitor'}};
function heroArtName(type,walk,home){
  const set=HERO_ART[(home?home==='ninepeaks':inPeaks())?'peaks':'cinder'],t=String(type||game.player?.type||'WARRIOR').toUpperCase(),b=set[t]||set.WARRIOR;
  return 'hero-'+b+(walk?'-walk':'');
}
const heroArtAll=type=>[heroArtName(type),heroArtName(type,true)];
// a painted hero: front pose standing, side pose with a step sway while it moves
function heroArt(scene,x,y,size,type){
  const idle=heroArtName(type),walk=heroArtName(type,true),h=size*1.6;
  if(!artReady(scene,idle))return null;
  const img=scene.add.image(x,y,artKey(idle)).setOrigin(.5,1-.5*size/h);artFit(img,idle,h); // feet where the old sprite's feet were
  img.artH=h;img.artIdle=idle;img.artWalk=artReady(scene,walk)?walk:null;
  let lx=x,ly=y,still=0,walking=false,t=0;
  const tick=(time,dt)=>{
    if(!img.active){scene.events.off('update',tick);return;}
    const moved=!img.noWalk&&Math.abs(img.x-lx)+Math.abs(img.y-ly)>1;lx=img.x;ly=img.y;
    if(moved){still=0;t+=dt;if(!walking&&img.artWalk){walking=true;img.setTexture(artKey(img.artWalk));artFit(img,img.artWalk,h);}img.setAngle(Math.sin(t/70)*3);}
    else if(walking&&(still+=dt)>140){walking=false;img.setTexture(artKey(img.artIdle));artFit(img,img.artIdle,h);img.setAngle(0);}
  };
  scene.events.on('update',tick);
  img.once('destroy',()=>scene.events.off('update',tick));
  return img;
}

// ----- enemies and bosses: by name first, then by kind -----
const ENEMY_ART=[
  [/Heart Demon/i,'boss-heart-demon'],[/Black Wind Bandit King/i,'boss-black-wind-king'],[/Bamboo Sea Bandit Captain/i,'boss-bamboo-captain'],[/Mist Wolf/i,'boss-mist-wolf'],
  [/Bamboo Boar/i,'enemy-bamboo-boar'],[/Black Wind Bandit/i,'enemy-black-wind-bandit'],[/Cliff Spider/i,'enemy-cliff-spider'],[/Mountain Wolf/i,'enemy-mountain-wolf'],[/Rogue Disciple/i,'enemy-rogue-disciple'],
  [/Alpha Wolf|Watchhound/i,'boss-alpha-wolf'],[/Ashwing|Victoria/i,'boss-ashwing'],[/Drowned Castellan/i,'boss-drowned-castellan'],[/Lich/i,'boss-lich-acolyte'],[/Orc Chieftain/i,'boss-orc-chieftain'],
  [/Timberline Packleader/i,'boss-timberline-packleader'],[/Broodmother|Grey Widow/i,'boss-tunnel-broodmother'],[/Cedric Ashford/i,'npc-cedric-ashford'],
  [/Wyvern/i,'enemy-wyvern'],[/Sentinel|Ancient Guardian|Stormbound/i,'enemy-ancient-guardian'],[/Overseer|Troll/i,'enemy-cave-troll'],[/Storm Crone|Harpy/i,'enemy-storm-harpy'],
  [/Pale Queen|Lantern Thief|Wraith/i,'enemy-wraith'],[/Tusk|Boar/i,'enemy-boar'],[/Rat/i,'enemy-rat'],[/Spider/i,'enemy-cave-spider'],[/Wolf/i,'enemy-forest-wolf'],
  [/Skeleton Knight/i,'enemy-skeleton-knight'],[/Skeleton/i,'enemy-skeleton'],[/Knight/i,'enemy-shadow-knight'],[/Cultist/i,'enemy-dark-cultist'],[/Golem/i,'enemy-stone-golem'],
  [/Elemental/i,'enemy-frost-elemental'],[/Gargoyle/i,'enemy-gargoyle'],[/Goblin/i,'enemy-goblin'],[/Orc/i,'enemy-orc-grunt'],[/Scout/i,'enemy-bandit-scout'],[/Bandit|Captain|Brigand/i,'enemy-bandit']
];
const KIND_ART={rat:'enemy-rat',wolf:'enemy-forest-wolf',boar:'enemy-boar',spider:'enemy-cave-spider',orc:'enemy-orc-grunt',knight:'enemy-shadow-knight',skeleton:'enemy-skeleton',caster:'enemy-wraith',golem:'enemy-stone-golem',elemental:'enemy-frost-elemental',winged:'enemy-storm-harpy',bandit:'enemy-bandit',dragon:'boss-ashwing',mirror:'boss-heart-demon'};
const PEAKS_KIND_ART={wolf:'enemy-mountain-wolf',boar:'enemy-bamboo-boar',spider:'enemy-cliff-spider',bandit:'enemy-black-wind-bandit'};
function enemyArtName(name,kind){
  for(const [re,n] of ENEMY_ART)if(name&&re.test(name))return n;
  return (inPeaks()&&PEAKS_KIND_ART[kind])||KIND_ART[kind]||null;
}
// painted enemies face left; keep the old meaning of setFlipX (true = facing left)
function enemyArt(scene,x,y,n,size){
  if(!artReady(scene,n))return null;
  const big=/^boss-|ancient-guardian|cave-troll|stone-golem/.test(n),img=scene.add.image(x,y,artKey(n));
  artFit(img,n,size*(big?1.35:1.15),size*(big?1.9:1.6));img.setOrigin(.5,1-.5*size/img.displayHeight);
  const flip=Phaser.GameObjects.Image.prototype.setFlipX;img.setFlipX=function(v){return flip.call(this,!v);};img.setFlipX(false);
  img.artName=n;
  return img;
}

// ----- people -----
// a painted person or prop standing on (x, y): bottom-centre anchor
function artStand(scene,x,y,n,h){if(!artReady(scene,n))return null;return artFit(scene.add.image(x,y,artKey(n)).setOrigin(.5,1),n,h);}

// ----- towns -----
const PEAKS_TOWN_ART=['bldg-gate','bldg-herb-shop','bldg-house','bldg-sect-hall','bldg-teahouse','bldg-training-post','npc-elder-haneul','npc-granny-sook','npc-little-dok','npc-merchant-dal','npc-porter-gu','npc-senior-sister-yeon','npc-swordsman'];
const CINDER_TOWN_ART=['bldg-cathedral','bldg-chapel','bldg-harbour','bldg-house-a','bldg-house-b','bldg-house-c','bldg-inn','bldg-keep','bldg-kings-gate','bldg-shop','bldg-smithy','villager-baker','villager-blacksmith','villager-child','villager-farmer','villager-guard','villager-merchant','villager-old-woman','villager-priestess','npc-captain-elin','npc-rowan-flint','npc-tessa-reed'];
const townArtNames=()=>inPeaks()?PEAKS_TOWN_ART:CINDER_TOWN_ART;
// which painting stands on a building lot (null keeps the drawn one)
function buildingArtName(town,service,grand,w,x,y){
  const sv=service&&service[0];
  if(town==='cloudgate')return {vinn:'bldg-teahouse',vshop:'bldg-herb-shop',velder:'bldg-sect-hall'}[sv]||((x*7+y*3)%5===0?'bldg-training-post':'bldg-house');
  if(town==='ashwatch'&&!service)return null; // tents
  return {inn:'bldg-inn',vinn:'bldg-inn',market:'bldg-shop',vshop:'bldg-shop',forge:'bldg-smithy',velder:'bldg-chapel',barracks:'bldg-keep',lodge:'bldg-house-c',stable:'bldg-house-b','guild-estate':'bldg-cathedral'}[sv]
    ||(grand&&w>=15?'bldg-cathedral':['bldg-house-a','bldg-house-b','bldg-house-c'][(x*7+y*3)%3]);
}
const PEAKS_FOLK=['npc-porter-gu','npc-swordsman','npc-little-dok','npc-granny-sook','npc-merchant-dal','npc-senior-sister-yeon'];
const CINDER_FOLK=['villager-farmer','villager-merchant','villager-old-woman','villager-guard','villager-baker','villager-child','villager-blacksmith','villager-priestess'];
const NAMED_FOLK=[[/Swordsman/,'npc-swordsman'],[/Sook/,'npc-granny-sook'],[/Dok/,'npc-little-dok'],[/Dal\b/,'npc-merchant-dal'],[/Gu\b/,'npc-porter-gu'],[/Yeon/,'npc-senior-sister-yeon'],[/Haneul/,'npc-elder-haneul'],[/Rowan/,'npc-rowan-flint'],[/Tessa/,'npc-tessa-reed'],[/Elin/,'npc-captain-elin'],[/Sister|Oona/,'villager-priestess'],[/Wick|Granny|Old /,'villager-old-woman'],[/Pell|Pip|Kid|boy|girl/i,'villager-child']];
function folkArtName(i,name){
  for(const [re,n] of NAMED_FOLK)if(name&&re.test(name)&&artOk(n))return n;
  const list=inPeaks()?PEAKS_FOLK:CINDER_FOLK;return list[i%list.length];
}
// a painted townsperson whose feet sit where the old 44 px sprite's feet were
function folkImg(scene,x,y,i,name){
  const n=folkArtName(i,name);if(!artReady(scene,n))return null;
  const h=n==='villager-child'?52:72,img=scene.add.image(x,y,artKey(n));artFit(img,n,h);img.setOrigin(.5,1-22/h);return img;
}
// depth by the feet, so people walk behind buildings and in front of them
const ySort=(img,feet)=>img.setDepth(10+(img.y+(feet||0))/10000);

// ----- icons for menu buttons: by the button's words -----
const ICON_ALIAS=[[/^attack\b|^strike\b/,'icon-items-sword'],[/^defend|^brace|^guard\b/,'icon-warrior-guard'],[/potion|drink/,'icon-items-red-potion'],[/^run\b|^flee/,'icon-rogue-evade'],
  [/death ?mark/,'icon-rogue-deathmark'],[/smoke/,'icon-rogue-smoke-bomb'],[/judg/,'icon-cleric-judgement'],[/arcane focus|^focus/,'icon-mage-focus'],[/meditat|breath/,'icon-cultivation-meditation-lotus'],
  [/breakthrough|break through/,'icon-cultivation-breakthrough-crack'],[/heart demon/,'icon-cultivation-heart-demon-mask'],[/sect\b|manual/,'icon-cultivation-sect-seal'],[/palm/,'icon-cultivation-azure-wave-palm'],
  [/iron bell|bulwark|barrier/,'icon-cultivation-iron-bell-body'],[/cloud step|steps/,'icon-cultivation-drifting-cloud-steps'],[/crane/,'icon-cultivation-crane-descends'],[/slash|saber/,'icon-warrior-cleave'],
  [/heal|light\b/,'icon-cleric-holy-light'],[/fire|flame|ember/,'icon-mage-fireball'],[/frost|ice/,'icon-mage-frostbolt'],[/poison|venom/,'icon-rogue-poison-blade'],[/shop|buy|sell|merchant/,'icon-items-gem'],
  [/gear|equip|armou?r/,'icon-items-plate-armour'],[/pack|inventory|bag/,'icon-items-scroll'],[/rest\b|inn\b|tea/,'icon-items-herb']];
const iconCache={};
function iconFor(label){
  if(typeof ART_FILES==='undefined')return null;
  const t=String(label||'').split('·')[0].replace(/\b\d+[a-z]*\b/gi,' ').replace(/[^a-z ]/gi,' ').trim().replace(/\s+/g,' ').toLowerCase();if(!t)return null;
  if(t in iconCache)return iconCache[t];
  const slug=t.replace(/\s+/g,'-');let n=Object.keys(ART_FILES).find(k=>/^icon-(warrior|mage|cleric|rogue|cultivation)-/.test(k)&&k.endsWith('-'+slug))||null;
  if(!n)for(const [re,k] of ICON_ALIAS)if(re.test(t)&&artOk(k)){n=k;break;}
  return iconCache[t]=n;
}
