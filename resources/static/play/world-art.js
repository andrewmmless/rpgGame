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
