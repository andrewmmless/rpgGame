// Native pixel drawings. Transparent cells use a dot and every other cell is
// one opaque pixel, so the same symbols stay sharp on the map and in the HUD.
const WAYFARER_ICONS = {
  castle: [
    '..d...d..', '.dgd.dgd.', '.dld.dld.', '.dldddld.', '.dllglld.',
    '.dlgdgld.', '.dllplld.', '.dllplld.', '.ddddddd.'
  ],
  village: [
    '....d....', '...ded...', '..deeed..', '.deeeeed.',
    'deeeeeeed', '.dllllld.', '.dlgpld..', '.dllpld..', '.dddddd..'
  ],
  woods: [
    '....d....', '...dmd...', '..dmgmd..', '...dmd...', '..dmgmd..',
    '.dmmgmmd.', '..ddddd..', '....bd...', '....dd...'
  ],
  cave: [
    '.........', '...ddd...', '..dllld..', '.dlslsld.', '.dlpppld.',
    'dlpppppld', 'dspppppsd', 'dsssssssd', '.ddddddd.'
  ],
  ruin: [
    '...ddd...', '..dlld...', '.dlllddd.', '.dldplld.', '.dl.pdld.',
    '.dl.ppld.', '.dll.lld.', '.dlslssd.', '.ddddddd.'
  ],
  spire: [
    '....e....', '...ded...', '..dedd...', '...psd...', '...ped...',
    '..dpssd..', '..dpssd..', '.dspsssd.', '.ddddddd.'
  ],
  gather: [
    '....dd...', '...dgld..', '..dgggd..', '.dgggd...', '.dmgd....',
    '..dbd....', '...dbd...', '....dbd..', '.....dd..'
  ],
  secret: [
    '....d....', '...dgd...', '...dld...', '.ddllldd.', 'dglllllgd',
    '.ddllldd.', '...dld...', '...dgd...', '....d....'
  ],
  waystone: [
    '....d....', '...dld...', '..dlcld..', '..dcccd..', '..dscsd..',
    '..dsssd..', '..dsssd..', '.dllllld.', '.ddddddd.'
  ],
  horse: [
    '...d.d...', '...dbd...', '..dbgbd..', '..dbbld..', '.dbbbdd..',
    'dbbbl.d..', 'dbbbd....', '.dbbbd...', '..dddd...'
  ],
  coin: [
    '...ddd...', '..dgegd..', '.dgglggd.', '.dglgged.', '.dglgged.',
    '.dglgged.', '.deggged.', '..deeed..', '...ddd...'
  ],
  potion: [
    '..ddddd..', '..dbbbd..', '...dld...', '..dllld..', '.dlclccd.',
    '.dlccccd.', '.dccccsd.', '..dsssd..', '...ddd...'
  ],
  sword: [
    '......dd.', '.....dld.', '....dld..', '...dld...', '..dld....',
    '.ddgdd...', '..dbd....', '.dbd.....', '.dd......'
  ],
  shield: [
    '..ddddd..', '.dgggggd.', '.dgsssgd.', '.dgslsgd.', '.dglllgd.',
    '.dgslsgd.', '..dsssd..', '...dgd...', '....d....'
  ]
};
const WORLD_PALETTE = {
  d:'#261e2c', p:'#36283f', b:'#9f6946', e:'#c7573b', g:'#e3ae57',
  l:'#f2dfb1', s:'#92889f', m:'#60834a', c:'#77d0cb'
};

function worldIcons(scene) {
  for (const [name, pixels] of Object.entries(WAYFARER_ICONS)) {
    const key='atlas-'+name;
    if(scene.textures.exists(key))continue;
    const texture=scene.textures.createCanvas(key,9,9),ctx=texture.getContext();
    pixels.forEach((row,y)=>Array.from(row).forEach((pixel,x)=>{
      if(pixel==='.')return;
      ctx.fillStyle=WORLD_PALETTE[pixel];
      ctx.fillRect(x,y,1,1);
    }));
    texture.refresh();
    texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
  }
}

// Regional centres follow the kingdom's settlements and its watershed.
const KINGDOM_BIOMES = [
  {name:'The King’s Forest', x:.14,y:.32, ground:['#405037','#4d5940','#596047'], ink:'#2e4535', light:'#818651', prop:'oak', density:.15},
  {name:'Stonefang Highlands', x:.48,y:.13, ground:['#78746e','#8b837a','#9e9585'], ink:'#5e5b59', light:'#c0b4a1', prop:'crag', density:.12},
  {name:'The Crown Estates', x:.46,y:.48, ground:['#829455','#8d9b5b','#9ba262'], ink:'#657640', light:'#bdac64', prop:'oak', density:.045},
  {name:'Lanternfall Heath', x:.73,y:.33, ground:['#6b6476','#797084','#87788a'], ink:'#544e61', light:'#b69aad', prop:'pine', density:.095},
  {name:'Ashwatch Barrens', x:.92,y:.58, ground:['#51464d','#615259','#745b5b'], ink:'#3b343b', light:'#b97a60', prop:'crag', density:.13},
  {name:'Saltreach Coast', x:.26,y:.88, ground:['#bba075','#c7ae83','#cfb98e'], ink:'#9e835e', light:'#e5d1a5', prop:'reed', density:.10},
  {name:'The Reedwater Fens', x:.73,y:.88, ground:['#5a6749','#677653','#78805b'], ink:'#3d5e52', light:'#a1a66b', prop:'reed', density:.15}
];

// East of Cindergard: the neutral March, then the four Nine Peaks regions. Region 2-4 are terrain only until their content is built.
const EAST_BIOMES=[
  {name:'Wayfarers’ March', ground:['#8a9a5c','#9aa467','#a8ad72'], ink:'#6a7a45', light:'#cfc58a', prop:'oak', density:.05},
  {name:'Cloudfoot Valley', ground:['#4f7d5e','#5b8a68','#6a9772'], ink:'#35604a', light:'#b9d3a8', prop:'pine', density:.12},
  {name:'Jade River Gorges', ground:['#5d6b73','#6d7c84','#7f8e93'], ink:'#43525b', light:'#b7c6c8', prop:'crag', density:.10},
  {name:'The Sect Peaks', ground:['#8b7f78','#9c9088','#ad9f95'], ink:'#6a5e58', light:'#d6c4b0', prop:'crag', density:.13},
  {name:'Heaven’s Ridge', ground:['#aab4bd','#bcc6ce','#cfd8de'], ink:'#7f8b95', light:'#f0f4f6', prop:'crag', density:.09}
];
// The Wilds, west to east: grass by the sea, the lodge's wood, white pines under snow, and the old forest the Rot has reached.
const WILD_BIOMES=[
  {name:'Windsea Plains', ground:['#8f9455','#9ea262','#b0b070'], ink:'#6f7440', light:'#d6d092', prop:'reed', density:.03},
  {name:'Mossfall Wood', ground:['#3c5438','#486040','#546c46'], ink:'#24402c', light:'#8a9a54', prop:'oak', density:.2},
  {name:'Whitepine Taiga', ground:['#aab4bd','#bcc6ce','#cfd8de'], ink:'#7f8b95', light:'#f0f4f6', prop:'pine', density:.17},
  {name:'The Heartwood', ground:['#4c5240','#575c47','#636650'], ink:'#33382e', light:'#8b7f58', prop:'oak', density:.24}
];
const WILD_EDGES=[112,250,440];
/** Where a road crosses into another part of the Wilds: a wandering line, never a straight one. */
function wildBiome(x,y){const xx=x+9*Math.sin(y/11)+4*Math.sin(y/4+x/9);let i=0;while(i<WILD_EDGES.length&&xx>=WILD_EDGES[i])i++;return WILD_BIOMES[i];}
const EAST_EDGES=[440,540,620,700];
function kingdomBiome(x,y){
  x/=SPREAD.x;y=(y-SPREAD.north)/SPREAD.y; // regions are drawn on the sketch
  if(SPREAD.north&&y<6*Math.sin(x/23)+3*Math.sin(x/7)-4)return wildBiome(x,y); // north of the old edge: the Wilds
  if(x>=360){
    const xx=x+Math.round(5*Math.sin(y/9)+3*Math.sin(y/4+x/13));
    let i=0;while(i<EAST_EDGES.length&&xx>=EAST_EDGES[i])i++;
    return EAST_BIOMES[i];
  }
  const u=x/360+.042*Math.sin(y/15)+.018*Math.sin((x+y)/7);
  const v=y/285+.038*Math.sin(x/19)+.016*Math.cos((x-y)/8);
  let best=KINGDOM_BIOMES[0],distance=Infinity;
  for(const biome of KINGDOM_BIOMES){
    const d=(u-biome.x)**2+(v-biome.y)**2;
    if(d<distance){best=biome;distance=d;}
  }
  return best;
}

// Paint contiguous contours, furrows and sediment directly into the ground canvas.
function paintKingdomGround(ctx,x,y,roll,biome){
  const u=x*16,v=y*16;
  const box=(dx,dy,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(u+dx,v+dy,w,h);};
  const contour=Math.sin(x/6+Math.cos(y/8)*2)+Math.sin(y/9)+roll*.45;
  const band=contour<-.45?0:contour>.7?2:1;
  box(0,0,16,16,biome.ground[band]);
  const estate=biome===KINGDOM_BIOMES[2];
  const fieldX=(x+3)%23,fieldY=(y+8)%20;
  const boundary=((fieldX-9)/8)**2+((fieldY-9)/6)**2;
  if(estate&&(Math.floor((x+3)/23)+Math.floor((y+8)/20)*2)%3!==1 &&
    boundary<1+.22*Math.sin(x*.7+y*.3)){
    box(0,0,16,16,boundary>.75?'#876248':'#a77c4d');
    for(let i=1;i<16;i+=4){
      box(i,0,2,16,'#785640');
      box(i+2,2+(y+i)%4,1,11,'#d3aa64');
    }
    return;
  }
  if(biome.prop==='crag'){
    for(let i=0;i<3;i++){
      const dx=(x*7+y*3+i*5)%12,dy=(x*3+y*7+i*4)%14;
      box(dx,dy,4,2,biome.ink);
      box(dx,dy-1,3,1,biome.light);
    }
  }else if(biome.prop==='reed'){
    const dx=(x*3+y*5)%10;
    box(dx,4,6,1,biome.ink);
    box(dx+2,11,4,1,biome.light);
    if(roll<.16){
      box(3,7,11,6,biome.ink);
      box(5,8,8,3,biome.light);
    }
  }else{
    for(const [dx,dy] of [[3,4],[8,10],[13,6]]){
      box(dx,dy,2,2,roll<.56?biome.ink:biome.light);
      box(dx+1,dy-1,1,2,biome.ink);
    }
  }
}

// Small original silhouettes share a cached pixel texture per region and variation.
// Painted scenery strips (Part 10 H): 6 cells of 64x72 per region. A prop picks one cell by its position; until a strip is loaded the code silhouette below is used.
const SCENERY={'Mossfall Wood':'scenery-kings-forest','Windsea Plains':'scenery-march','Whitepine Taiga':'scenery-heavens-ridge','The Heartwood':'scenery-lanternfall','The King’s Forest':'scenery-kings-forest','Stonefang Highlands':'scenery-stonefang','The Crown Estates':'scenery-crown-estates','Lanternfall Heath':'scenery-lanternfall','Ashwatch Barrens':'scenery-ashwatch','Saltreach Coast':'scenery-saltreach','The Reedwater Fens':'scenery-reedwater','Wayfarers’ March':'scenery-march','Cloudfoot Valley':'scenery-cloudfoot','Jade River Gorges':'scenery-jade-gorge','The Sect Peaks':'scenery-sect-peaks','Heaven’s Ridge':'scenery-heavens-ridge'};
/** [textureKey, frame] for a painted prop, or null while its strip is not loaded. */
function sceneryProp(scene,biome,col,row){
  const n=SCENERY[biome.name];if(!n||!artReady(scene,n))return null;
  const t=scene.textures.get(artKey(n));if(!t.has('p5'))for(let i=0;i<6;i++)t.add('p'+i,0,i*64,0,64,72);
  return [artKey(n),'p'+(((col*7+row*13)>>1)%6+6)%6];
}
function kingdomProp(scene,biome,variant){
  const key='kingdom-prop-'+biome.name+'-'+variant;
  if(scene.textures.exists(key))return key;
  const texture=scene.textures.createCanvas(key,32,36),ctx=texture.getContext();
  const rect=(color,x,y,w,h)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
  const shape=(color,points)=>{
    ctx.fillStyle=color;ctx.beginPath();
    points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.closePath();ctx.fill();
  };
  if(biome.prop==='oak'||biome.prop==='pine'){
    rect('#322c32',14,21,7,14);
    rect('#8a694a',16,19,3,14);
    if(biome.prop==='oak'){
      shape(biome.ink,[[2,23],[2,15],[7,11],[8,6],[16,3],[24,6],[29,13],[31,23],[25,29],[8,28]]);
      shape(variant?'#6e7844':'#536e43',[[4,19],[6,12],[12,11],[12,7],[20,6],[26,10],[27,19],[21,25],[9,24]]);
      rect(variant?'#a09b55':'#81955a',10,11,8,4);
      rect(biome.ink,18,19,6,4);
    }else{
      for(let i=0;i<3;i++){
        const h=i*6;
        shape('#413849',[[16,1+h],[6-i,h+17],[26+i,h+17]]);
        shape(variant?'#64617b':'#525e66',[[15,4+h],[9-i,h+15],[17,h+15]]);
      }
    }
  }else if(biome.prop==='crag'){
    const top=variant?12:19;
    shape(biome.ink,[[2,30],[7,top+5],[16,top],[25,top+3],[30,29],[23,35],[6,34]]);
    shape(biome.ground[2],[[6,29],[11,top+4],[17,top+1],[24,top+4],[25,27],[15,30]]);
    shape(biome.light,[[9,top+9],[13,top+3],[21,top+3],[17,top+8]]);
    rect(biome.ink,17,top+8,3,4);
  }else{
    for(let i=0;i<5;i++){
      const left=4+i*5,top=19+(i*7+variant*3)%10;
      rect(biome.ink,left,top,2,35-top);
      rect(biome.light,left-2,top,4,3);
    }
  }
  texture.refresh();
  texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
  return key;
}

function paintCrownRoad(ctx,x,y) {
  const u=x*16,v=y*16;
  ctx.fillStyle='#81756a';
  ctx.fillRect(u,v,16,16);
  for(let course=0;course<4;course++){
    const offset=(course%2)*4;
    ctx.fillStyle=(x+y+course)%3===0?'#b6a385':'#c1af94';
    ctx.fillRect(u,v+course*4,offset||7,3);
    ctx.fillRect(u+(offset||7)+1,v+course*4,offset?7:8,3);
    if(offset)ctx.fillRect(u+13,v+course*4,3,3);
  }
}

function roadFurniture(ctx,x,y,kind) {
  const u=x*16,v=y*16;
  const box=(dx,dy,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(u+dx,v+dy,w,h);};
  if(kind==='marker'){
    box(4,12,9,3,'#63534f');box(5,5,7,9,'#8a8078');
    box(6,3,5,10,'#b2aa9d');box(7,6,3,2,'#585264');
  } else {
    box(4,13,10,2,'#594654');box(7,5,3,9,'#694740');
    box(1,4,13,4,'#6b4031');box(2,3,10,4,'#c68e56');
    box(3,4,6,1,'#f3ba72');box(12,4,2,2,'#c68e56');
  }
}

// Dark Cultists carry a bone mask and a ritual lantern. Kept separate from
// the player sprites so a Mage and a cultist read clearly in the same fight.
function cultistArt(scene) {
  const key='enemy-cultist-pixel';
  if(scene.textures.exists(key))return key;
  const texture=scene.textures.createCanvas(key,40,40);
  const ctx=texture.getContext();
  function shape(points,color){
    ctx.fillStyle=color;
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for(const point of points.slice(1))ctx.lineTo(...point);
    ctx.closePath();
    ctx.fill();
  }
  function box(x,y,w,h,color){
    ctx.fillStyle=color;
    ctx.fillRect(x,y,w,h);
  }
  shape([[13,4],[17,1],[23,1],[29,6],[31,14],[29,20],[34,27],[36,37],[31,39],[8,39],[7,34],[10,24],[14,18],[11,13]],'#261e2c');
  shape([[17,3],[23,3],[28,8],[29,14],[27,19],[25,15],[25,8],[19,6],[14,12],[13,11]],'#745662');
  shape([[13,12],[18,7],[24,7],[27,13],[25,20],[16,20]],'#342936');
  shape([[16,11],[23,10],[25,14],[22,19],[18,19],[15,15]],'#d6ba92');
  shape([[19,11],[23,10],[25,14],[22,19],[20,18]],'#a58e80');
  box(16,13,3,2,'#382b3c');box(21,12,3,2,'#382b3c');box(19,16,2,1,'#523b45');
  shape([[14,19],[19,22],[25,20],[29,25],[33,36],[27,37],[21,35],[16,37],[10,37],[12,26]],'#5a3649');
  shape([[19,23],[22,23],[22,29],[27,37],[21,35],[17,37],[18,29]],'#982e4c');
  shape([[13,21],[17,22],[14,27],[9,28],[9,24]],'#877065');
  shape([[25,21],[30,23],[32,28],[27,27]],'#877065');
  box(16,27,11,2,'#302633');box(20,27,3,2,'#d4a26a');
  box(4,10,3,27,'#372837');box(5,10,1,26,'#916751');
  box(8,26,4,3,'#a58e80');box(6,26,3,2,'#d6ba92');
  box(3,10,6,2,'#b68c60');box(2,12,7,7,'#42313c');
  box(3,13,5,5,'#c7544e');box(4,14,3,3,'#ffc478');box(5,14,1,2,'#ffe09b');
  texture.refresh();
  texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
  return key;
}

// A broad, root-legged silhouette distinguishes the first duo boss from the
// regular stone guardians. Coordinates are authored on its own sprite canvas.
function wardenArt(scene) {
  const key='enemy-rootbound-warden';
  if(scene.textures.exists(key))return key;
  const texture=scene.textures.createCanvas(key,56,56);
  const ctx=texture.getContext();
  function shape(points,color){
    ctx.fillStyle=color;
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for(const point of points.slice(1))ctx.lineTo(...point);
    ctx.closePath();ctx.fill();
  }
  function box(x,y,w,h,color){
    ctx.fillStyle=color;
    ctx.fillRect(x,y,w,h);
  }
  shape([[6,11],[15,17],[15,6],[21,12],[26,9],[30,13],[34,6],[38,3],[37,17],[50,12],[47,23],[53,34],[49,43],[41,40],[41,46],[51,51],[51,54],[33,54],[27,48],[21,54],[4,54],[3,50],[13,45],[13,39],[5,42],[2,35],[6,25]],'#2e252e');
  shape([[11,21],[20,17],[25,19],[29,17],[39,19],[44,23],[42,30],[37,34],[39,48],[45,51],[34,51],[28,43],[20,51],[10,51],[17,46],[17,33],[12,29]],'#806047');
  shape([[7,23],[12,20],[16,25],[12,31],[9,39],[5,37],[7,31]],'#996d4d');
  shape([[39,22],[44,20],[49,28],[50,36],[46,40],[44,33],[39,29]],'#5d493d');
  shape([[13,20],[16,13],[23,15],[29,14],[36,11],[40,17],[45,19],[42,24],[37,24],[34,22],[27,24],[20,21],[14,24]],'#5d7949');
  shape([[15,16],[22,12],[26,15],[34,13],[36,9],[39,15],[35,18],[27,17],[20,19]],'#a5a161');
  shape([[19,23],[25,21],[33,22],[37,27],[34,34],[27,35],[20,32]],'#44343a');
  box(22,25,4,3,'#ffcc69');box(30,25,4,3,'#ff9956');box(24,25,2,1,'#ffe7a3');
  shape([[22,36],[26,34],[29,39],[29,45],[26,41],[23,43]],'#c68d50');
  box(24,37,3,3,'#f6af63');
  for(const [x,y] of [[8,31],[45,31],[14,45],[40,46],[18,27],[35,33]])box(x,y,2,6,'#aa8053');
  texture.refresh();texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
  return key;
}

/* Painted paving over a town's code-drawn floor: the floor graphics become the mask, so streets, squares and walls read as stone,
   not flat colour. One fill per kingdom style: royal plaza for the capital, cobbles for Cindergard villages, cloud-carved slabs for the Peaks. */
// Part 12 town ground: one seamless painting per homeland (the capital shares Cindergard's). The older tile sheets are the
// fallback. Getters, because this file loads before the art helpers.
const paveArt=(n,old)=>typeof artOk==='function'&&artOk('ground-v3-town-'+n)?'ground-v3-town-'+n:old;
const PAVE={get cap(){return paveArt('cind','tiles-plaza-cind');},get cind(){return paveArt('cind','tiles-road-cind-cobble');},get peaks(){return paveArt('peaks','tiles-plaza-peaks');}};
function paveTown(scene,n,base,g){
  const peaks=PEAKS_VIDS.includes(n.vid),src=n.kind==='capital'?PAVE.cap:peaks?PAVE.peaks:PAVE.cind;
  if(!g||!artReady(scene,src))return;
  const seamless=/^ground-v3-/.test(src),key=seamless?artKey(src):'pave-'+src;
  if(!seamless&&!scene.textures.exists(key)){ // the top row of each sheet is four seamless fill tiles
    const img=scene.textures.get(artKey(src)).getSourceImage(),c=scene.textures.createCanvas(key,512,128);
    // each tile has a dark outline painted round it, which drew a grid over every street: cut it off
    const x=c.getContext(),E=6;for(let i=0;i<4;i++)x.drawImage(img,i*128+E,E,128-2*E,128-2*E,i*128,0,128,128);c.refresh();}
  const K=VILLAGE_SCALE,plan=townPlan(n),hw=plan?plan.hw:390*K,depth=plan?plan.dep-plan.oy:500*K;
  const t=scene.add.tileSprite(n.x,base-depth,hw*2,depth+90*K,key).setOrigin(.5,0).setDepth(3.05).setTileScale(seamless?.5:.75);
  if(peaks&&!seamless)t.setTint(0xfff0d8); // the old carved stone reads cold and grey without it
  t.setMask(g.createGeometryMask());
}
/* Painted stand-ins for the survey sites (the code-drawn versions stay as the fallback while art loads). */
const SITE_ART={kiln:'bldg-cind-forge',weir:'dock-ferry',camp:'landmark-caravan-camp',ruin:'landmark-standing-stones',watch:'landmark-watchtower-ruin',shrine:'landmark-lone-shrine'};
function paintedSite(scene,site){
  const {x,y,style}=site;
  if(style==='orchard'){
    if(!artReady(scene,'scenery-crown-estates'))return false;
    const t=scene.textures.get(artKey('scenery-crown-estates'));if(!t.has('p5'))for(let i=0;i<6;i++)t.add('p'+i,0,i*64,0,64,72);
    // three rows of fruit trees with a hedge at each end, staggered so the rows read as planted, not stamped
    [[-112,-150],[-112,-80],[-112,-10]].forEach(([x0,dy],r)=>{for(let i=0;i<5;i++){
      const px=x+x0+i*56+(r%2)*22,py=y+dy,end=i===0&&r===2||i===4&&r===0;
      scene.add.image(px,py,artKey('scenery-crown-estates'),end?'p'+(4+r%2):'p'+((i+r)%4)).setOrigin(.5,1).setScale(1.55).setDepth(3+py/1e5);
      if(!end)scene.walk.add(px-8,py-14,16,12);}});
    return true;
  }
  const a=SITE_ART[style];if(!a||!artReady(scene,a))return false;
  const f=ART_FILES[a],w=style==='watch'?210:style==='shrine'?150:style==='kiln'||style==='weir'?230:200;
  scene.add.image(x,y+20,artKey(a)).setOrigin(.5,1).setScale(w/f.w).setDepth(3.1);
  scene.walk.add(x-w*.3,y-30,w*.6,34);
  return true;
}
function drawSurveySite(scene, site) {
  if(paintedSite(scene,site))return;
  const {x,y,style}=site;
  const g=scene.add.graphics({x,y}).setDepth(2.5);
  const rect=(color,left,top,w,h)=>g.fillStyle(color).fillRect(left,top,w,h);
  const oval=(color,px,py,w,h)=>g.fillStyle(color).fillEllipse(px,py,w,h);
  const stone=(left,top,w,h)=>{
    rect(0x48434a,left,top,w,h);
    for(let row=0;row<Math.floor(h/12);row++){
      for(let dx=2+(row%2)*6;dx<w-5;dx+=17)
        rect(row%2?0x8d8682:0xa39b8f,left+dx,top+row*12+2,Math.min(15,w-dx-2),9);
    }
  };
  oval(0x484334,0,12,218,62);
  oval(0x9a8763,0,6,208,57);
  if(style==='orchard'){
    for(const row of [-98,-46])for(const px of [-79,0,79]){
      oval(0x5b5940,px,row+15,62,27);
      rect(0x4f392e,px-4,row,8,24);
      oval(0x365139,px,row-6,52,40);
      oval(0x66864b,px-7,row-13,37,28);
      for(const dx of [-14,4,13])rect(0xe3a253,px+dx,row+dx%8-7,5,5);
      scene.walk.add(x+px-8,y+row+7,16,18);
    }
  }else if(style==='camp'){
    rect(0x95734c,-66,-71,132,66);
    g.fillStyle(0x47353b).fillTriangle(-84,-63,84,-63,0,-123);
    g.fillStyle(0x895746).fillTriangle(-78,-66,78,-66,-8,-113);
    rect(0x443838,-26,-46,52,42);
    for(const px of [-96,81])for(let row=0;row<3;row++){
      rect(0x61442e,px,-31+row*9,20,8);
      rect(0xb08a57,px+1,-30+row*9,6,6);
    }
  }else if(style==='weir'){
    oval(0x376b68,0,-45,205,94);
    oval(0x5c9990,-5,-47,177,72);
    for(let i=-4;i<=4;i++){
      rect(0x685344,i*19,-37+Math.abs(i)*5,7,22);
      rect(0xc29967,i*19,-39+Math.abs(i)*5,7,5);
    }
    for(let i=-3;i<=3;i++)rect(0xb28c60,i*17,0,15,16);
  }else if(style==='ruin'){
    for(const px of [-88,-24,40]){
      stone(px,-79,22,75);
      stone(px+20,-86,48,24);
    }
    stone(101,-52,13,47);
  }else{
    const width=style==='kiln'?138:96;
    const top=style==='watch'?-142:style==='shrine'?-97:-76;
    stone(-width/2,top,width,-top);
    if(style==='watch'){
      for(const px of [-54,-18,18])stone(px,top-14,24,26);
      rect(0x57414b,15,-127,25,42);
      rect(0xc78154,23,-120,8,16);
    }
    for(const px of style==='kiln'?[-34,34]:[0]){
      oval(0x3b3036,px,-38,37,37);
      rect(0x3b3036,px-18,-38,36,36);
      if(style==='shrine')rect(0xe8b368,px-5,-26,10,15);
    }
  }
  if(style!=='orchard'){
    if(style==='weir')scene.walk.add(x-86,y-73,172,66);
    else scene.walk.add(x-56,y-28,112,28);
  }
  for(const dx of [-67,67]){
    rect(0x53505a,dx-3,12,6,13);
    rect(0xe4b470,dx-5,7,10,8);
  }
}

/* Villages on the area map are drawn at this scale around their gate, so they read as real towns next to the hero. */
const VILLAGE_SCALE=2; /* matches the house size in the walk-in towns */
/* Run a drawing function, then scale everything it made around (ax,ay): pictures, the street graphics, walk blockers and doors. Text keeps its size. */
/* People keep their size, so villagers stay the hero's height while the town around them grows. */
const isPerson=o=>{const k=(o.texture&&o.texture.key)||'';return /villager|npc-|life-cind-children|life-peaks|sect-/.test(k);};
function scaledDraw(scene,ax,ay,K,fn){
  const n0=scene.children.list.length,d0=(scene.doors||[]).length,walk=scene.walk,add=walk.add;
  walk.add=function(x,y,w,h){return add.call(this,ax+(x-ax)*K,ay+(y-ay)*K,w*K,h*K);};
  try{fn();}finally{walk.add=add;}
  for(const o of scene.children.list.slice(n0)){o.x=ax+(o.x-ax)*K;o.y=ay+(o.y-ay)*K;if(o.type!=='Text'&&!isPerson(o))o.setScale(o.scaleX*K,o.scaleY*K);
    if((o.depth===3.2||o.depth===3.3)&&o.type!=='Text'){ySort(o);if(o.displayHeight>150)(scene.tallArt||(scene.tallArt=[])).push(o);}} // sorted by the feet, so the hero can walk behind a house
  for(const d of (scene.doors||[]).slice(d0)){const pd=Object.getOwnPropertyDescriptor(d,'x');if(pd&&!pd.get){d.x=ax+(d.x-ax)*K;d.y=ay+(d.y-ay)*K;}}
}
/** Outskirts around a town core: rows of homes at walk-in size, thinning with distance, with yards and carts between them.
    Skips roads, water, other towns and anything already standing. Images are culled with the map props. */
const OUTSKIRT_HOMES={cind:['bldg-house-a','bldg-house-b','bldg-house-c','bldg-cind-cottage-a','bldg-cind-cottage-b','bldg-cind-terrace-a','bldg-cind-terrace-b','bldg-cind-terrace-c','bldg-cind-bakery','bldg-cind-barn','bldg-cind-windmill','bldg-granary'],
  peaks:['bldg-house','bldg-house-2','bldg-house-3','bldg-peaks-cottage-a','bldg-peaks-cottage-b','bldg-peaks-terrace-a','bldg-peaks-terrace-b','bldg-peaks-noodle-shop','bldg-tea-garden','bldg-stilt-house','bldg-incense-shop']};
/* the capital's districts: shops, taverns, workshops and tall terraces along market streets */
const CAPITAL_DISTRICT=['bldg-cind-terrace-a','bldg-cind-terrace-b','bldg-cind-terrace-c','bldg-cind-tavern','bldg-cind-apothecary','bldg-cind-bakery','bldg-shop','bldg-cind-market-hall','bldg-cind-guildhall','bldg-cind-library','bldg-cind-forge','bldg-inn','bldg-house-a','bldg-house-b','bldg-cind-stable','bldg-chapel','bldg-cind-terrace-a','bldg-cind-terrace-b'];
const CAPITAL_STREET=['prop-cind-stall','prop-cind-stall','prop-cind-lamppost','prop-cind-cart','prop-cind-banner','prop-cind-fountain','prop-crates','prop-barrels','prop-cind-well','prop-cind-bench','prop-flowerpots'];
const OUTSKIRT_YARD={cind:['prop-cind-well','prop-cind-cart','prop-barrels','prop-crates','prop-flowerpots','prop-cind-bench'],peaks:['prop-peaks-well','prop-peaks-cart','prop-peaks-laundry','prop-flowerpots','prop-peaks-bench','prop-peaks-lantern']};
function townOutskirts(scene,n,base,{S,road,water,inEstate}){
  const peaks=PEAKS_VIDS.includes(n.vid),K=VILLAGE_SCALE,cap=n.kind==='capital';
  const homes=(cap?CAPITAL_DISTRICT:OUTSKIRT_HOMES[peaks?'peaks':'cind']).filter(a=>artReady(scene,a)),yard=(cap?CAPITAL_STREET:OUTSKIRT_YARD[peaks?'peaks':'cind']).filter(a=>artReady(scene,a));
  if(!homes.length)return;
  const plan=townPlan(n),hw=plan?plan.hw+60:610*K,depth=plan?plan.dep-plan.oy+60:750*K,band=cap?3400:900,stepX=cap?350:330,stepY=cap?450:300; // the capital sprawls: a city of districts, villages a ring of homes
  const rnd=new Phaser.Math.RandomDataGenerator(['outskirts',n.id]);
  const near=(x,y)=>{const c=Math.floor(x/S),r=Math.floor(y/S);for(let dy=-2;dy<=1;dy++)for(let dx=-3;dx<=3;dx++){const k=(c+dx)+','+(r+dy);if(road.has(k)||water.has(k))return true;}return false;};
  const add=im=>{ySort(im);if(im.displayHeight>150)(scene.tallArt||(scene.tallArt=[])).push(im);const k=Math.floor(im.x/PROP_CELL)+','+Math.floor(im.y/PROP_CELL);if(scene.propCells)(scene.propCells.get(k)||scene.propCells.set(k,[]).get(k)).push(im);return im;};
  for(let y=base-depth-band;y<=base+band*.75;y+=stepY)for(let x=n.x-hw-band;x<=n.x+hw+band;x+=stepX){
    const inner=Math.abs(x-n.x)<hw+120&&y>base-depth-120&&y<base+720; // nothing stands in the town or in front of its gate
    if(inner)continue;
    const dx=Math.max(0,Math.abs(x-n.x)-hw),dy=y<base-depth?base-depth-y:Math.max(0,y-base),d=Math.max(dx,dy)/band;
    if(d>1||rnd.frac()>(cap?.97-.45*d:.85-.6*d))continue; // dense by the core, thinning toward the fields
    const jit=cap?14:60,px=x+rnd.between(-jit,jit),py=y+rnd.between(-jit*.6,jit*.6); // city blocks stand in straight rows
    if(scene.wn.some(m=>m!==n&&m.kind==='village'&&Math.abs(px-m.x)<1400&&py>m.y-1750&&py<m.y+720))continue; // not over a neighbouring town or its entrance
    if(near(px,py)||inEstate(Math.floor(px/S),Math.floor(py/S))||scene.walk.blocked(px,py-20)||scene.walk.blocked(px-120,py-20)||scene.walk.blocked(px+120,py-20))continue;
    if(rnd.frac()<(cap?.18:.22)&&yard.length){const a=rnd.pick(yard),f=ART_FILES[a];add(scene.add.image(px,py,artKey(a)).setOrigin(.5,1).setScale(110/f.h*K/2*1.6));scene.walk.add(px-40,py-30,80,26);continue;}
    const a=rnd.pick(homes),f=ART_FILES[a],w=rnd.between(270,340);
    add(scene.add.image(px,py,artKey(a)).setOrigin(.5,1).setScale(w/f.w).setFlipX(rnd.frac()<.5));
    scene.walk.add(px-w*.4,py-60,w*.8,52);
  }
}
function drawKingdomEntrance(scene,node,base){
  const g=scene.add.graphics({x:node.x,y:base}).setDepth(3);scene._townG=g;
  const box=(color,x,y,w,h)=>g.fillStyle(color).fillRect(x,y,w,h);
  const poly=(color,points)=>g.fillStyle(color).fillPoints(points.map(([x,y])=>({x,y})),true);
  const outline=0x302737, shadow=0x514752, stone=0x918b91, light=0xb5a7a2, gold=0xf8bd66;
  const solid=(x,y,w,h)=>scene.walk.add(node.x+x,base+y,w,h);
  const arch=(x,y,w,h,color)=>{
    const left=x-w/2,right=x+w/2,top=y-h;
    poly(color,[[left,y],[left,top+12],[left+7,top+4],[x-7,top],[x+7,top],[right-7,top+4],[right,top+12],[right,y]]);
  };
  const masonry=(x,y,w,h,color=stone)=>{
    box(outline,x,y,w,h);
    for(let row=0;row<Math.ceil((h-3)/12);row++){
      for(let col=2;col<w-2;col+=18){
        const offset=row%2===0?0:7;
        const start=Math.max(2,col-offset);
        const width=Math.min(col+16-offset,w-2)-start;
        box(row%3===0?light:color,x+start,y+2+row*12,width,Math.min(10,h-row*12-3));
      }
    }
  };
  const lamp=(x,y)=>{
    box(outline,x-5,y-5,10,13);
    box(gold,x-3,y-3,6,8);
  };
  const pine=(x,y,h)=>{
    box(0x594338,x-5,y-h/2,10,h/2);
    for(let i=0;i<3;i++){
      const top=y-h+i*h/5,w=24+i*8;
      poly(0x2b4139,[[x,top],[x-w,top+h/2],[x+w,top+h/2]]);
      poly(0x526750,[[x-2,top+7],[x-w+9,top+h/2-4],[x-3,top+h/2-4]]);
    }
    solid(x-11,y-20,22,19);
  };
  // Painted buildings stand in place of the drawn manors when their art is loaded (the drawn ones are the fallback).
  const PAINT=['bldg-house-a','bldg-inn','bldg-house-b','bldg-shop','bldg-house-c','bldg-smithy','bldg-chapel','bldg-cind-cottage-a','bldg-cind-bakery','bldg-cind-terrace-a','bldg-cind-apothecary','bldg-cind-cottage-b','bldg-cind-library'];
  const PEAKS_PAINT=['bldg-house','bldg-teahouse','bldg-house-2','bldg-herb-shop','bldg-house-3','bldg-sect-hall','bldg-pilgrim-inn','bldg-peaks-noodle-shop','bldg-peaks-cottage-a','bldg-peaks-terrace-a','bldg-peaks-bathhouse','bldg-peaks-cottage-b','bldg-peaks-warehouse'];
  let manorN=0;const roofs=[]; // picture boxes of the buildings so far, so no bench or lantern is set down on a roof
  const onRoof=(x,y)=>roofs.some(([l,t,r,b])=>x>l&&x<r&&y>t&&y<b);
  const manor=(x,y,w,h,roof,wall)=>{
    const list=PEAKS_VIDS.includes(node.vid)?PEAKS_PAINT:PAINT,art=list[manorN++%list.length];
    if(artReady(scene,art)){
      const f=ART_FILES[art],dw=Math.min(Math.max(w*1.3,100),340);
      scene.add.image(node.x+x+w/2,base+y+6,artKey(art)).setOrigin(.5,1).setDepth(3.2).setScale(dw/f.w);
      roofs.push([x+w/2-dw/2,y+6-dw*f.h/f.w,x+w/2+dw/2,y+6]);
      solid(x,y-22,w,22);
      (scene.doors||(scene.doors=[])).push({id:'door:'+node.id+':'+manorN,kind:'door',x:node.x+x+w/2,y:base+y+10,art,int:INTERIOR_FOR[art]||null,name:doorLabel(art,false),town:node.label,vid:node.kind==='village'?node.vid:null,cap:false,svc:node.kind==='village'?VILLAGE_SERVICE[art]||null:null,label:'Go into '+doorLabel(art,false)});
      return;
    }
    masonry(x,y-h,w,h,wall);
    poly(outline,[[x-8,y-h+5],[x+w/2,y-h-48],[x+w+8,y-h+5]]);
    poly(roof,[[x,y-h],[x+w/2,y-h-39],[x+w,y-h]]);
    box(0x463443,x+w/2-9,y-24,18,24);
    lamp(x+w/2+19,y-28);
    solid(x,y-22,w,22);
  };
  g.fillStyle(outline,.28).fillEllipse(0,4,250,28);
  if(node.id==='DRAGONS_SPIRE'){
    // Receding basalt faces and a single visible entrance at the base.
    poly(outline,[[-118,0],[-93,-51],[-68,-68],[-58,-122],[-31,-155],[-25,-213],[-2,-253],[23,-221],[36,-151],[61,-163],[91,-77],[115,0]]);
    poly(0x66505a,[[-103,-3],[-80,-51],[-57,-62],[-46,-119],[-24,-153],[-17,-207],[-2,-239],[12,-212],[8,-151],[35,-85],[43,0]]);
    poly(0x453945,[[7,-201],[20,-210],[37,-143],[58,-151],[82,-75],[104,0],[36,0],[26,-80],[4,-137]]);
    poly(0xa8726e,[[-43,-110],[-24,-145],[-19,-117],[-35,-70],[-48,-49]]);
    poly(0xd18157,[[38,-141],[47,-110],[42,-96],[61,-55],[51,-54],[31,-95],[37,-114]]);
    arch(0,0,96,72,0x89646b);
    arch(0,0,72,58,0x251d2b);
    box(0x645055,-34,-5,68,6);
    lamp(-54,-26);lamp(54,-26);
    solid(-104,-42,68,42);solid(36,-42,68,42);
  }else if(node.id==='STONEFANG_CAVES'){
    poly(shadow,[[-119,0],[-115,-28],[-92,-49],[-82,-76],[-42,-108],[4,-121],[44,-102],[82,-81],[92,-50],[118,-25],[122,0]]);
    poly(stone,[[-109,0],[-91,-33],[-77,-64],[-40,-91],[3,-106],[41,-91],[68,-72],[76,-43],[104,0]]);
    poly(light,[[-75,-64],[-37,-91],[3,-106],[43,-86],[7,-84],[-28,-69]]);
    arch(0,0,109,81,shadow);arch(0,0,79,63,outline);
    lamp(-64,-23);lamp(64,-23);
    solid(-107,-46,66,46);solid(41,-46,66,46);
  }else if(node.id==='FORGOTTEN_RUINS'){
    masonry(-108,-57,55,57);masonry(56,-67,50,67);
    masonry(-53,-110,22,110);masonry(31,-101,25,101);
    poly(stone,[[-54,-104],[-26,-132],[-4,-139],[8,-124],[-17,-115],[-34,-90]]);
    poly(stone,[[18,-129],[48,-109],[55,-88],[34,-90],[21,-109]]);
    box(0x5b654f,-105,-9,24,8);box(0x727559,78,-8,25,8);
    solid(-108,-37,78,37);solid(31,-37,75,37);
  }else if(node.id==='WHISPERING_WOODS'){
    pine(-109,-21,87);pine(110,-18,99);pine(-70,0,111);pine(72,0,122);
    masonry(-33,-36,16,36);masonry(17,-36,16,36);
    lamp(-25,-40);lamp(25,-40);
    solid(-33,-20,16,20);solid(17,-20,16,20);
  }else if(node.kind==='village'){
    const colors={
      hearthglen:[0x8b5344,0xb29880],stonefang:[0x585a65,0x9c9190],
      lanternfall:[0x655977,0xa194a0],ashwatch:[0x7e4546,0xa48580],saltreach:[0x49676c,0xb3a18b],elderlodge:[0x5a4630,0xc2a67c],cloudgate:[0x2f5d50,0xeadfc4],reedwater:[0x35575f,0xe0d6bd],bellrest:[0x6a3b32,0xe6d9c0],skyrest:[0x4a5a6a,0xf0ede6],gullharbour:[0x3c5a74,0xe8dcc2]
    };
    const [roof,wall]=colors[node.vid];
    const terrain={hearthglen:0xa58051,stonefang:0x80776d,lanternfall:0x777184,ashwatch:0x75636a,saltreach:0xab9171,elderlodge:0x56704a,cloudgate:0x6f8a6a,reedwater:0x6b7d84,bellrest:0x8f8176,skyrest:0xb7c2ca,gullharbour:0x8e9a98};
    // The village is a big walled-in district: an inner square, an outer ring of side streets and a north avenue.
    poly(terrain[node.vid],[[-600,-55],[-590,-420],[-470,-660],[-250,-720],[260,-720],[470,-640],[600,-400],[590,-100],[470,-8],[-470,-8]]);
    poly(0xb59a7d,[[-37,0],[-38,-113],[-72,-237],[-58,-399],[35,-420],[12,-236],[38,-115],[39,0]]);
    box(0xb59a7d,-232,-259,471,41);
    // wider streets: a cross street, two side lanes and a north avenue (kerb lines on both edges)
    {const road=0xb59a7d,kerb=0x7d6a58;
      box(road,-470,-259,940,41);box(kerb,-470,-261,940,3);box(kerb,-470,-220,940,3);
      box(road,-390,-640,36,640);box(road,354,-640,36,640);
      box(kerb,-392,-640,3,640);box(kerb,-356,-640,3,640);box(kerb,352,-640,3,640);box(kerb,388,-640,3,640);
      box(road,-470,-560,940,38);box(kerb,-470,-562,940,3);box(kerb,-470,-524,940,3);
      box(road,-37,-640,74,90);}
    manor(-120,-12,88,62,roof,wall);
    manor(35,0,84,71,roof,wall);
    manor(-232,-140,111,69,roof,wall);
    manor(113,-135,111,76,roof,wall);
    manor(-224,-269,137,82,roof,wall);
    manor(96,-283,143,94,roof,wall);
    manor(-75,-358,150,85,roof,wall);
    // outer ring
    manor(-540,-50,104,62,roof,wall);manor(-540,-170,112,66,roof,wall);manor(-545,-310,116,70,roof,wall);manor(-520,-440,124,74,roof,wall);
    manor(430,-50,104,62,roof,wall);manor(425,-170,112,66,roof,wall);manor(420,-310,116,70,roof,wall);manor(410,-440,124,74,roof,wall);
    manor(-300,-445,128,76,roof,wall);manor(170,-445,128,76,roof,wall);manor(-300,-640,130,78,roof,wall);manor(170,-640,130,78,roof,wall);
    // the village wall across the north side with a gate, and low hedges along the outer lanes
    masonry(-600,-740,490,26);masonry(110,-740,490,26);box(0x302737,-110,-740,220,6);
    lamp(-100,-700);lamp(100,-700);solid(-600,-720,490,20);solid(110,-720,490,20);
    for(const x of [-470,-418,-366,368,420,472])for(let y=-30;y>-520;y-=70)box(0x4a6a3e,x-9,y-4,18,12);
    {// street furniture and life from Part 7, placed on the crossroads and verges
      const PK={'prop-cind-fountain':'prop-peaks-statue','prop-cind-lamppost':'prop-peaks-lantern','prop-cind-bench':'prop-peaks-bench','prop-cind-signpost':'prop-peaks-noticeboard','prop-cind-cart':'prop-peaks-cart','life-cind-children':'life-peaks-disciples','life-cind-sweeper':'life-peaks-tea','life-pigeons':'life-crane-bird'};
      const pk=PEAKS_VIDS.includes(node.vid),nm=n=>pk&&PK[n]||n;
      const prop=(n,x,y,h,sw)=>{n=nm(n);if(!artReady(scene,n)||onRoof(x,y))return;const im=artStand(scene,node.x+x,base+y,n,h);if(im)im.setDepth(3.3);if(sw)solid(x-sw/2,y-8,sw,8);};
      // animals and passers-by arrive just after the world does: nobody should wait at the loading screen for a cat
      const life=(n,x,y,h,flip)=>{n=nm(n);if(onRoof(x,y))return;artLoad(scene,n,()=>{const sp=lifeStrip(scene,node.x+x,base+y,n,h,260,flip);if(sp)sp.setDepth(3.3);});};
      prop('prop-cind-fountain',0,-228,96,50);
      prop('prop-cind-lamppost',-62,-70,84);prop('prop-cind-lamppost',62,-70,84);prop('prop-cind-lamppost',-62,-300,84);prop('prop-cind-lamppost',62,-300,84);
      prop('prop-cind-bench',-150,-226,46);prop('prop-cind-bench',150,-226,46,40);
      prop('prop-barrels',-175,-122,54,30);prop('prop-crates',190,-130,54,30);
      prop('prop-flowerpots',-98,-12,44);prop('prop-cind-signpost',96,-12,56);
      prop('prop-cind-cart',-300,-30,60,50);
      for(const [x,y] of [[-370,-80],[-370,-330],[372,-80],[372,-330],[-200,-480],[200,-480],[-200,-585],[200,-585]])prop('prop-cind-lamppost',x,y,78);
      prop('prop-barrels',-470,-100,54,30);prop('prop-crates',480,-110,54,30);prop('prop-cind-bench',-300,-535,46);prop('prop-cind-bench',300,-535,46);
      prop('prop-cind-cart',420,-60,60,50);prop('prop-flowerpots',-250,-520,44);prop('prop-flowerpots',250,-520,44);
      life('life-chickens',-480,-40,34);life('life-cat',-410,-300,28);life('life-dog',380,-200,34,true);life('life-pigeons',0,-540,24);
      life('life-chickens',-250,-60,34);life('life-cat',130,-100,28,true);life('life-dog',-30,-110,34);
      prop('prop-horse-trough',250,-62,34,50);life('life-horse-grazing',300,-48,56);
      life('life-cind-children',40,-190,46);life('life-cind-sweeper',-120,-175,64);life('life-pigeons',0,-195,24);
    }
    if(node.kind==='village'){
      const VF=(typeof VILLAGES!=='undefined'&&VILLAGES[node.vid])||{};
      const spots=[[-90,-70],[95,-85],[-170,-190],[185,-200],[10,-300],[-440,-250],[440,-250],[0,-500]];
      (VF.folk||[]).slice(0,spots.length).forEach(([nm,lines],i)=>{
        const s=folkImg(scene,node.x+spots[i][0],base+spots[i][1],i,nm);if(!s)return;s.setDepth(3.3);
        const tag=scene.add.text(s.x,s.y-76/VILLAGE_SCALE,nm,{fontFamily:'Georgia',fontSize:'12px',color:'#ffe4a0',stroke:'#30232e',strokeThickness:4}).setOrigin(.5,1).setDepth(13);
        const f={id:'vfolk:'+node.vid+':'+i,kind:'vfolk',nm,lines,talk:0,vid:node.vid,vname:VF.name,sp:s,tag,get x(){return s.x;},get y(){return s.y-30;},label:'Talk to '+nm};
        (scene.doors||(scene.doors=[])).push(f);(scene.vfolk||(scene.vfolk=[])).push(f);
        const sway=()=>{if(!s.scene)return;const tx=node.x+(spots[i][0]+Phaser.Math.Between(-40,40))*(node.kind==='village'?VILLAGE_SCALE:1);s.setFlipX(tx<s.x);
          scene.tweens.add({targets:[s],x:tx,duration:Phaser.Math.Between(1800,3200),ease:'Sine.easeInOut',onUpdate:()=>{tag.setX(s.x);if(f.mark)f.mark.setX(s.x);},onComplete:()=>scene.time.delayedCall(Phaser.Math.Between(900,3000),sway)});};
        scene.time.delayedCall(i*450,sway);});
      const sx=node.x+265,sy=base-60;
      scene.add.circle(sx,sy,26,0x9ad7ff,.25).setDepth(3.1);
      scene.add.text(sx,sy-6,'◈',{fontSize:'38px',color:'#bfe6ff',stroke:'#27507a',strokeThickness:5}).setOrigin(.5,1).setDepth(3.3);
      (scene.doors||(scene.doors=[])).push({id:'stone:'+node.vid,kind:'stone',x:sx,y:sy-30,sid:node.vid,label:'Touch the waystone'});
    }
    const GATE={elderlodge:['MOSSFALL_WOOD','Mossfall Wood','Ferns, old oaks and wire on every bend.'],cloudgate:['CLOUDFOOT_VALLEY','Cloudfoot Valley',''],reedwater:['JADE_RIVER_GORGES','Jade River Gorges','Rope bridges, poison mist and pirate water.'],bellrest:['SECT_PEAKS','The Sect Peaks','Sword formations, tolling bells and a blood rite.'],skyrest:['HEAVENS_RIDGE','Heaven\u2019s Ridge','Thin air, ruined palace wards and the Sovereign\u2019s summit.']}[node.vid];
    if(node.vid==='saltreach'||node.vid==='gullharbour'){
      const px=node.x-215,py=base+18,to=node.vid==='saltreach'?'gullharbour':'saltreach';
      if(artReady(scene,'bldg-ferry-pier')){const im=artStand(scene,px,py+10,'bldg-ferry-pier',104);if(im)im.setDepth(3.3);}
      scene.add.text(px,py-112,'Ferry',{fontFamily:'Georgia',fontSize:'12px',color:'#ffe4a0',stroke:'#30232e',strokeThickness:4}).setOrigin(.5,1).setDepth(13);
      (scene.doors||(scene.doors=[])).push({id:'ferry:'+node.vid,kind:'ferry',x:px,y:py-6,from:node.vid,to,label:'Board the ferry to '+(to==='gullharbour'?'Gull Harbour':'Saltreach')});
    }
    if(GATE){
      const gx=node.x+150,gy=base-18;
      if(artReady(scene,'bldg-gate')){const im=artStand(scene,gx,gy+8,'bldg-gate',96);if(im)im.setDepth(3.3);}
      (scene.doors||(scene.doors=[])).push({id:'road:'+node.vid,kind:'road',x:gx,y:gy-14,area:GATE[0],title:GATE[1],blurb:GATE[2],label:'Take the roads: '+GATE[1]});
    }
    if(node.vid==='hearthglen'){
      for(let row=0;row<6;row++){
        box(0x785738,-310,-211+row*9,63,5);
        box(0xe0b970,249,-211+row*9,63,4);
      }
    }else if(node.vid==='saltreach'){
      g.fillStyle(0x537c7e).fillEllipse(253,-47,157,79);
      for(let i=0;i<5;i++)box(0xa9815c,209+i*16,-66,14,35);
    }else{
      masonry(-322,-180,54,47,wall);masonry(268,-180,54,47,wall);
      lamp(-295,-169);lamp(295,-169);
      solid(-322,-146,54,13);solid(268,-146,54,13);
    }
    box(outline,-32,-42,6,39);box(outline,28,-42,6,39);
    box(shadow,-37,-45,76,11);
    lamp(-30,-18);lamp(30,-18);
    solid(-33,-20,7,20);solid(27,-20,7,20);
  }else if(node.art==='mine'){
    masonry(-98,-68,196,68,0x878381);
    arch(0,0,87,60,outline);
    box(0x7a563e,-51,-62,102,10);box(0x8e6249,-48,-55,9,55);box(0x8e6249,39,-55,9,55);
    lamp(-44,-37);lamp(44,-37);
    solid(-98,-32,59,32);solid(39,-32,59,32);
  }else if(node.art==='island'){
    g.fillStyle(0x456f72).fillEllipse(0,-31,219,70);
    g.fillStyle(0x699a91).fillEllipse(4,-32,179,47);
    for(let i=-3;i<=3;i++)box(0x9e775a,i*14,-13,12,20);
    box(outline,-42,-17,5,26);box(outline,42,-17,5,26);
    lamp(-40,-15);lamp(44,-15);
  }else{
    pine(-68,-4,88);pine(64,-5,84);
    for(const x of [-33,23]){
      box(0x694936,x,-15,12,15);
      box(0xc0786e,x-4,-19,20,7);
    }
  }
}

// [id, column, row, painted art, height, title, text]: the neutral March and the sights of each Nine Peaks region.
const EAST_LANDMARKS=[
  ['border-cind',372,138,'landmark-border-gate-cind',130,'Cindergard border gate','White stone, blue banners and a guard who waves travellers through. Past this arch the laws of Cindergard stop and the road belongs to nobody.'],
  ['crossroads',400,148,'landmark-crossroads-sign',84,'The March crossroads','Four arrow boards, all unlettered, all worn smooth. Traders say you learn the way by getting it wrong once.'],
  ['waystation',402,128,'landmark-waystation',120,'The March waystation','A long low inn kept by neither kingdom. A well in the yard, a lantern that never goes out, and a bench for anyone.'],
  ['caravan',420,160,'landmark-caravan-camp',110,'A merchants\' caravan camp','Covered wagons, a smouldering fire and goods under canvas. The camp moves on every few days, but never far from the road.'],
  ['hermit',388,178,'landmark-hermit-hut',100,'The hermit\'s hut by the stream','Herbs hang drying from the eaves. A kettle is still warm. Whoever lives here left only a stack of old books.'],
  ['cave',410,96,'bldg-cave-mouth',100,'A cave in the foothills','Cold air breathes out of the dark. Scratches on the stone suggest something large has been in and out.'],
  ['border-peaks',438,142,'landmark-border-gate-peaks',130,'Nine Peaks border gate','A red timber gate with jade tiles. Pilgrims touch the post for luck. The valley beyond is greener than the March.'],
  ['shrine',460,112,'landmark-lone-shrine',96,'A shared roadside shrine','A fox on one side and a saint on the other. Travellers from both kingdoms leave small things here and take none.'],
  ['pagoda-valley',505,120,'bldg-pagoda',130,'A valley pagoda','Thin and tall, its bells ring in a wind you cannot feel. Someone swept the steps this morning.'],
  ['ferry',560,148,'dock-ferry',104,'The Reedwater ferry','A flat boat on a rope across the gorge river. The ferryman will not take passengers until the far bank is surveyed.'],
  ['boathouse',600,150,'bldg-boathouse',100,'A gorge boathouse','Oars, nets and a patched hull. The river runs fast and green below the stilts.'],
  ['covered-bridge',585,160,'bldg-covered-bridge',100,'The covered bridge','A roofed timber bridge, rain-dark and smelling of cedar. Names are carved into every post.'],
  ['monastery',640,150,'bldg-monastery-gate',130,'Monastery gate','Heavy doors, closed. Through the crack you hear one slow drum and nothing else.'],
  ['stupa',668,128,'bldg-stupa',110,'A white stupa','Prayer ribbons knotted a thousand times. The wind has frayed the oldest ones to threads.'],
  ['bell-tower',690,170,'bldg-bell-tower',130,'The Sect Peaks bell tower','Its bell rings the sect hours. Climbers on the stair set their breathing to it.'],
  ['wind-shrine',722,130,'bldg-wind-bell-shrine',110,'Wind-bell shrine','Hundreds of tiny bells on thin cord. When the wind turns they all ring the same note.'],
  ['cloud-bridge',740,150,'bridge-rope-gorge',130,'The cloud bridge','A bridge strung between two peaks, half lost in cloud. The far end is not yet in sight.']
];
/** Every landmark this hero's world holds: the Wilds has its own only while its ground is open. */
const landmarks=()=>SPREAD.north?EAST_LANDMARKS.concat(WILD_LANDMARKS):EAST_LANDMARKS;
/** A lodge camp: a shelter, a fire, its keeper, the roads of its region and a waystone. */
function drawCamp(scene,c,late){
  const {x,y}=c,stand=(art,dx,dy,h,solid=true)=>{if(!artOk(art))return;late.push([art,()=>{const im=artStand(scene,x+dx,y+dy,art,h);if(im){im.setDepth(3.2);scene.add.ellipse(x+dx,y+dy-2,Math.min(150,im.displayWidth*.8),14,0x000000,.22).setDepth(3.1);}}]);
    if(solid){const w=h*ART_FILES[art].w/ART_FILES[art].h;scene.walk.add(x+dx-w*.36,y+dy-26,w*.72,24);}};
  stand(c.shelter,-20,-70,190);stand('landmark-caravan-camp',-210,20,110);stand('prop-hay-bale',-120,70,40);stand('prop-barrels',118,-62,46);
  stand('prop-cind-signpost',150,40,84);stand('prop-cind-waystone',230,-30,96);stand(c.look,-20,36,58,false);
  scene.add.text(x,y+66,c.label,{fontFamily:'Georgia',fontSize:'15px',color:'#fff',stroke:'#000',strokeThickness:4}).setOrigin(.5,0).setDepth(6);
  scene.doors.push({id:'road:'+c.vid,kind:'road',x:x+150,y:y+20,area:c.area,title:c.region,blurb:c.blurb,label:'Take the roads: '+c.region},
    {id:'stone:'+c.vid,kind:'stone',x:x+230,y:y-50,sid:c.vid,label:'Touch the waystone'},
    {id:'vfolk:'+c.vid+':0',kind:'vfolk',nm:c.keeper,lines:c.lines,talk:0,vid:c.vid,vname:c.label,x:x-20,y:y+16,label:'Talk to '+c.keeper});
}
const EAST_BIOME_NOTE={'Windsea Plains':'The Windsea Plains: grass to the sea, and herds that shake the ground.','Mossfall Wood':'Mossfall Wood: soft moss, old oaks, and the lodge fire never far.','Whitepine Taiga':'The Whitepine Taiga: white pines and quiet snow. Something heavy walks here.','The Heartwood':'The Heartwood: the oldest trees in the world, and the Rot among them.','Wayfarers’ March':'The Wayfarers’ March: neutral ground. No kingdom keeps the roads here.','Cloudfoot Valley':'Cloudfoot Valley: the first Nine Peaks region. Green, quiet, a good place to start.','Jade River Gorges':'The Jade River Gorges: steeper roads and stronger foes. (Region content is still being built.)','The Sect Peaks':'The Sect Peaks: sect land. Expect disciples who test strangers. (Region content is still being built.)','Heaven’s Ridge':'Heaven’s Ridge: the high ridge above the clouds. Only the strong come here. (Region content is still being built.)'};
