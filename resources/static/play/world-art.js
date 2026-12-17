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
