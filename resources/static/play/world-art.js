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

// Ground details are drawn into the same low-resolution terrain texture.
function paintWorldDetail(ctx, x, y, roll, biome, roadside) {
  const u=x*16,v=y*16;
  const box=(dx,dy,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(u+dx,v+dy,w,h);};
  if(roadside && roll<.12){
    const color=biome==='ash'?'#b9a7aa':biome==='wood'?'#edd1a4':'#efb960';
    for(const [dx,dy] of [[3,10],[6,6],[11,12]]){
      box(dx,dy,1,4,'#40583c');
      box(dx-1,dy,3,2,color);
      box(dx,dy-1,1,1,'#ffdf91');
    }
  } else if(biome==='moor' && roll<.24) {
    box(1,6,12,7,'#63725a');box(3,7,10,4,'#597e78');
    box(4,8,6,1,'#9db592');box(1,11,2,3,'#839850');
  } else if(biome==='ash' && roll<.25) {
    box(2,11,10,3,'#675461');box(4,9,7,4,'#99818c');
    box(6,8,4,2,'#c3a5a0');box(11,5,2,1,'#e4c0a2');
  } else if (roll<.42) {
    const color=biome==='wood'?'#4a673b':'#7e9552';
    for(const [dx,dy] of [[3,3],[11,6],[6,12],[14,14]]) {
      box(dx,dy,1,3,color);box(dx+1,dy+1,1,2,color);
    }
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

function drawSurveySite(scene, site) {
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
