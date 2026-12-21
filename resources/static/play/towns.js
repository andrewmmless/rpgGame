// Streets and landmarks use tile coordinates. The art is baked at native
// resolution (16 px per tile) and displayed at the same 3x scale as the hero.
const TOWNS = {
  capital: {
    name: 'Cindergard', size: [140,100], square: [70,51], streets: [19,43,70,97,119], lanes: [17,34,51,77,91],
    ground: '#74945d', road: '#c2bca9', roof: '#435477', wall: '#e0daca', trim: '#f1c769',
    river: [64,5], wards: [
      ['Market Square',70,51], ['Crown Hill',97,17], ['Cinder Row',43,17],
      ['Guild Quarter',19,51], ['Craft Row',119,51], ['Riverside',97,77], ['Lowtown',19,77]
    ],
    secrets: [[32,51],[76,53],[135,34],[63,42],[74,94]]
  },
  hearthglen: {
    name: 'Hearthglen', size: [96,72], square: [48,36], streets: [15,48,79], lanes: [15,36,57],
    ground: '#89ac53', road: '#d9b476', roof: '#ad4d32', wall: '#eac894', trim: '#f5ce64',
    wards: [['Village Green',48,36],['Mill Lane',15,15],['Applecross',79,15],['Harvest Fields',48,57]],
    secrets: [[19,57],[52,38],[78,15]]
  },
  stonefang: {
    name: 'Stonefang Camp', size: [88,66], square: [36,33], streets: [12,36,57,76], lanes: [14,33,51],
    ground: '#827965', road: '#b4a48e', roof: '#464653', wall: '#ac9881', trim: '#ffa74c',
    wards: [['Shift Bell',36,33],['Deep Shaft',57,14],['Smelters’ Row',76,33],['Bunkhouses',12,51]],
    secrets: [[56,14],[72,33],[12,52]]
  },
  lanternfall: {
    name: 'Lanternfall', size: [102,82], square: [51,43], streets: [17,33,51,69,85], lanes: [16,29,43,67],
    ground: '#536e6a', road: '#a19db1', roof: '#524573', wall: '#c3bfcc', trim: '#ffce76',
    river: [53,6], wards: [['Bell Court',51,43],['Oath Archive',51,16],['Cloister',17,29],['Lantern Gardens',69,67]],
    secrets: [[51,16],[18,29],[68,67]]
  },
  ashwatch: {
    name: 'Ashwatch', size: [84,62], square: [46,30], streets: [13,29,46,69], lanes: [13,30,46],
    ground: '#74685b', road: '#a9886c', roof: '#823c34', wall: '#997355', trim: '#ea8241',
    wards: [['Campfires',46,30],['Lookout',69,13],['Refuge',13,30],['Salvage Yard',29,46]],
    secrets: [[69,13],[13,30],[29,46]]
  },
  saltreach: {
    name: 'Saltreach', size: [112,78], square: [56,36], streets: [13,35,56,81,99], lanes: [18,36,52],
    ground: '#b9b477', road: '#dfc89a', roof: '#23697a', wall: '#f2e3bd', trim: '#ffb550',
    river: [57,21], wards: [['Fish Market',56,36],['Merchants’ Rise',81,18],['Shipyard',13,52],['East Quay',99,52]],
    secrets: [[13,61],[81,61],[99,52]]
  }
};

function buildTown(scene, id, village, timberlineRestored) {
  const plan = TOWNS[id], [width,height] = plan.size, [cx,cy] = plan.square;
  const royal = id === 'capital', port = id === 'saltreach';
  const random = new Phaser.Math.RandomDataGenerator(['town-' + id]);
  const pick = values => random.pick(values);
  const key = 'streets-' + id;
  const texture = scene.textures.createCanvas(key, width*16, height*16);
  const ctx = texture.getContext();
  ctx.imageSmoothingEnabled = false;
  const sheet = scene.textures.get('kt').getSourceImage();
  const walk = scene.walk = new WalkSpace(royal?106:82, royal?78:64, width*48-(royal?106:82), height*48-(royal?126:102));
  const places = scene.places = [], lamps = scene.lamps = [], painted = [];
  const groundTiles = TOWN_TILES[id], groundKey = groundTiles && tileTexture(scene, groundTiles[0], groundTiles[1], 4, 4, 96), paintedGround = !!groundKey;
  if (paintedGround) scene.add.tileSprite(0, 0, width*48, height*48, groundKey).setOrigin(0).setDepth(-1);
  const lots = [], homes = [], roads = new Set();
  const box = (x,y,w,h,color) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x),Math.round(y),w,h);
  };
  const tile = (x,y,n) => ctx.drawImage(sheet,n%12*16,Math.floor(n/12)*16,16,16,x*16,y*16,16,16);
  const solid = (x,y,w,h) => walk.add(x*3,y*3,w*3,h*3);
  const near = (values,p,r) => values.some(v=>Math.abs(v-p)<=r);
  const water = y => (port && y>=cy+6 && y<cy+10) || (plan.river && y>=plan.river[0] && y<plan.river[0]+plan.river[1]);
  const streetWidth = x => royal && x===cx ? 4 : 1;
  const plaza = (x,y) => Math.abs(x-cx)<=12 && Math.abs(y-cy)<=6;
  const occupied = (x,y,w,h) => lots.some(l=>x<l.x+l.w && x+w>l.x && y<l.y+l.h && y+h>l.y);
  const reserve = (x,y,w,h) => lots.push({x,y,w,h});
  const label = (x,y,text,color='#fff2ce') => scene.add.text(x,y,text,{
    fontFamily:'Georgia',fontSize:'17px',color,stroke:'#211d29',strokeThickness:5
  }).setOrigin(.5,1).setDepth(12);
  function place(code,name,x,y) {
    const d = {id:code,label:name,x:x*48,y:y*48-70};
    places.push(d);
    label(d.x,d.y+8,name);
    return d;
  }
  function lamp(x,y) {
    box(x-2,y-2,5,3,'#3e3843');
    box(x,y-13,2,13,'#42303a');
    box(x-2,y-18,6,6,'#493440');
    box(x-1,y-17,4,4,plan.trim);
    box(x,y-17,2,3,'#fff1ad');
    lamps.push(scene.add.circle(x*3,(y-15)*3,53,0xffb446,0).setDepth(36).setBlendMode('ADD'));
  }

  // A continuous paved network with bridges where roads cross water.
  for (let y=0;y<height;y++) {
    let bank = -1;
    for (let x=0;x<width;x++) {
      const u=x*16,v=y*16;
      const avenue = plan.streets.find(a=>Math.abs(a-x)<=streetWidth(a));
      const road = avenue!==undefined || near(plan.lanes,y,1) || plaza(x,y);
      if (water(y) && avenue===undefined) {
        if (bank<0) bank=x;
        box(u,v,16,16,pick(['#286682','#2c708a','#286d88']));
        box(u+random.between(0,8),v+random.between(1,14),7,1,'#5198aa');
        if (y===plan.river[0]) box(u,v,16,2,'#163e57');
        if (x===width-1) solid(bank*16,v,(width-bank)*16,16);
        continue;
      }
      if (bank>=0) {solid(bank*16,v,(x-bank)*16,16);bank=-1;}
      if (road) {
        roads.add(y*width+x);
        if (port && water(y)) {
          box(u,v,16,16,'#694737');
          for (let k=0;k<16;k+=4) box(u,v+k,16,3,pick(['#ac7850','#bf9060']));
        } else if (royal || id==='lanternfall' || port) {
          box(u,v,16,16,royal?'#99968e':'#827578');
          for (let k=0;k<16;k+=4) {
            const cut = k%8 ? 5 : 11;
            for (const [offset,w] of [[0,cut],[cut,16-cut]]) {
              box(u+offset,v+k,w-1,3,plan.road);
              box(u+offset,v+k,w-1,1,'#ffffff24');
              if (random.frac()<.3) box(u+offset,v+k,w-1,3,'#493e3f16');
            }
          }
          if (royal && Math.abs(x-cx)===3) {
            box(u+4,v,8,16,'#555a68');box(u+6,v,4,16,'#c19b56');
          }
        } else {
          box(u,v,16,16,plan.road);
          for(let j=0;j<5;j++) box(u+random.between(0,13),v+random.between(0,15),2,1,'#51332b29');
        }
      } else {
        if(!paintedGround){box(u,v,16,16,plan.ground);
        for (let j=0;j<7;j++) box(u+random.between(0,13),v+random.between(0,14),2,2,pick(['#081b3015','#fff1ad1c']));}
        else for (let j=0;j<7;j++){random.between(0,13);random.between(0,14);pick([0,1]);} // keep the layout's random sequence unchanged
        if (id==='hearthglen' && y>42 && x%24<15) {
          for(let k=0;k<16;k+=4) {
            box(u+k,v,3,16,'#956838');
            for(let i=0;i<16;i+=4) box(u+k,v+i,2,3,pick(['#f2bb43','#ffdf71']));
          }
        }
      }
    }
  }

  // Masonry, pitched roofs, lit windows and individual doors.
  function masonry(x,y,w,h,stone) {
    box(x,y,w,h,'#554f55');
    for(let j=0;j<h;j+=5) {
      for(let i=0;i<w;i+=10) {
        const offset = j%10 ? 4 : 0;
        const left = Math.max(0,i-offset);
        box(x+left,y+j,Math.min(w-left,i+10-offset-left)-1,Math.min(4,h-j),stone);
        if (offset && i+10>=w) box(x+w-4,y+j,3,4,stone);
      }
    }
  }
  function banner(x,y) {
    box(x-1,y-2,10,2,'#f2c872');
    box(x,y,8,17,'#932b42');box(x+1,y,6,18,'#bd3e47');
    box(x+3,y+3,2,9,'#ffe088');box(x+1,y+6,6,2,'#ffe088');
  }
  function roof(x,y,w,h,color) {
    for(let i=0;i<h;i++) {
      const inset=Math.floor((h-i)*.43);
      box(x+inset,y+i,w-inset*2,1,i%4===3?'#322d42':color);
      if(i%4!==3) {
        box(x+inset,y+i,2,1,'#ffffff47');
        for(let a=6+(i%8<4?3:0);a<w-inset*2;a+=7) box(x+inset+a,y+i,1,1,'#20182a42');
      }
    }
    box(x,y+h,w,2,'#312736');
    box(x+1,y+h+2,w-2,1,royal?plan.trim:'#734937');
  }
  function building(x,y,w,service,grand=false) {
    const u=x*16,v=y*16,span=w*16,mid=u+span/2;
    const stone=royal || id==='lanternfall' || id==='stonefang';
    const wall=royal && y>70 ? '#b7ac9e' : plan.wall;
    const tint=royal?pick(['#394a65','#495775','#526983','#414861']):plan.roof;
    reserve(x-1,y-5,w+2,7);
    solid(u+2,v-36,span-4,36);
    const art=buildingArtName(id,service,grand,w,x,y);
    if(!(art&&artReady(scene,art)))box(u+3,v-5,span+3,9,'#17162955');
    else{ // a painted building stands on the lot instead
      painted.push([art,(u+span/2)*3,(v+2)*3,w>=15?620:span*3*1.2]);
      if (service) place(service[0],service[1],x+w/2,y+1); else homes.push([x+w/2,y+1]);
      return;
    }
    if(id==='ashwatch' && !service) {
      for(let i=0;i<38;i++) {
        const half=Math.round((i+1)*span/76);
        box(mid-half,v-38+i,half*2,1,i%6===0?'#87493b':'#b77653');
      }
      box(mid-5,v-17,10,17,'#372630');box(mid-1,v-43,2,43,'#624136');
      homes.push([x+w/2,y+1]);
      return;
    }
    if(stone) masonry(u,v-33,span,33,wall);
    else {
      box(u,v-33,span,33,wall);
      for(let k=0;k<span;k+=12) box(u+k,v-33,2,33,'#674335');
    }
    box(u,v-3,span,3,'#62565a');
    box(mid-7,v-19,14,19,'#5a4c4d');box(mid-5,v-22,10,22,'#5a4c4d');
    box(mid-4,v-18,8,18,'#392835');box(mid-3,v-16,6,16,'#83503b');box(mid+1,v-8,2,2,plan.trim);
    for(let a=8;a<span-5;a+=14) {
      if(Math.abs(a-span/2)<12) continue;
      box(u+a-4,v-20,8,12,'#423746');box(u+a-3,v-19,6,9,'#ffcd75');
      box(u+a,v-19,1,10,'#604236');box(u+a-3,v-15,6,1,'#604236');
      box(u+a-5,v-8,10,2,'#fff1c5');
    }
    if(!royal) box(u+span-16,v-61,7,24,'#70534b');
    roof(u-3,v-57,span+6,26,tint);
    if(royal && (grand || service)) {
      banner(u+2,v-26);banner(u+span-10,v-26);
      if(royal) {
        for(const a of [u+12,u+span-15]) box(a,v-26,4,26,'#f7e8c9');
        box(mid-13,v,26,3,'#928477');box(mid-15,v+3,30,2,'#e1d4ba');
      }
    }
    if (service && !royal) {
      if (port || id==='hearthglen') {
        for(let j=0;j<10;j++)box(mid-20+j*4,v-26,4,7,j%2?'#fff0c3':tint);
        box(mid-20,v-20,40,2,'#58393266');
      } else if(id==='stonefang'){
        box(u+5,v-70,10,22,'#53474a');
        box(u+3,v-72,14,4,'#322a32');
        FX.smoke(scene,(u+10)*3,(v-72)*3);
      } else if(id==='lanternfall') {
        for (const dx of [-16,16]){
          box(mid+dx,v-32,1,9,'#443a59');
          box(mid+dx-3,v-26,7,9,'#df8b4c');
          box(mid+dx-2,v-25,5,7,'#ffe196');
        }
      } else {
        box(u+9,v-50,14,9,'#814d39');
        box(u+15,v-52,2,14,'#bb8551');
      }
    }
    if (service) place(service[0],service[1],x+w/2,y+1);
    else homes.push([x+w/2,y+1]);
  }

  function tower(x,y,h) {
    masonry(x-17,y-h,34,h,'#c5c1b8');
    box(x-19,y-h,38,4,'#e7dac0');
    roof(x-21,y-h-38,42,37,'#354563');
    box(x-1,y-h-52,2,18,'#473646');box(x+1,y-h-52,15,8,'#a32b3b');box(x+1,y-h-52,15,2,plan.trim);
    for(let k=16;k<h-6;k+=22) box(x-2,y-k,4,11,'#413c4b');
    banner(x-5,y-26);
  }
  function arch(x,y,main) {
    const u=x*16,v=y*16,gateArt=main&&(royal?'bldg-kings-gate':id==='cloudgate'?'bldg-gate':null);
    if(gateArt&&artReady(scene,gateArt)){
      for(const a of [-1,1])solid(u+a*45-17,v-26,34,28);
      painted.push([gateArt,u*3,(v+4)*3,royal?330:300]);
      return;
    }
    for(const a of [-1,1]) {
      const t=u+a*45;
      solid(t-17,v-26,34,28);
      if(royal) tower(t,v,48);
      else {box(t-7,v-35,14,35,'#543b32');box(t-5,v-34,8,32,'#a27553');banner(t-4,v-28);}
    }
    // Draw the arch stones around the opening so the street shows through.
    for(let i=0;i<13;i++){
      const a=Math.PI+i*Math.PI/13,b=Math.PI+(i+.89)*Math.PI/13;
      ctx.fillStyle=i===6?plan.trim:royal?(i%2?'#ded4bd':'#b9aea1'):(i%2?'#97694b':'#76513c');
      ctx.beginPath();
      for(const [angle,r] of [[a,46],[b,46],[b,33],[a,33]]){
        ctx.lineTo(u+Math.cos(angle)*r,v-13+Math.sin(angle)*r*.85);
      }
      ctx.closePath();
      ctx.fill();
    }
  }

  if(royal) {
    for(let i=0;i<width;i++) {
      if(Math.abs(i-cx)<4)continue;
      for(const row of [0,height-2]) {masonry(i*16,row*16,16,32,'#aaa8a1');box(i*16,row*16,9,6,'#dad6be');}
    }
    for(const x of [0,width-2]) for(let y=0;y<height;y++) {
      if(Math.abs(y-cy)>3)masonry(x*16,y*16,32,16,'#aaa8a1');
    }
    for(const x of [12,26,40,54,86,100,114,128]) {
      tower(x*16,(height-1)*16,44);
      solid(x*16-17,(height-1)*16-42,34,42);
    }
    const u=97*16,v=15*16;
    reserve(84,2,26,14);
    solid(u-170,v-98,340,98);
    building(87,15,20,null,true);
    homes.pop();
    for(const a of [-154,-103,103,154])tower(u+a,v,Math.abs(a)===103?103:80);
    tower(u,v-37,110);
    box(u-17,v-38,34,38,'#30263b');box(u-12,v-42,24,42,'#30263b');
    for (const side of [-1,1]) {
      for(const offset of [21,37,73,131]) {
        const x=u+side*offset;
        box(x-3,v-34,6,34,'#968c7c');box(x-2,v-34,4,34,'#f9ebcb');
        box(x-4,v-35,8,4,'#eac56e');box(x-4,v-5,8,5,'#bdb197');
      }
      box(u+side*9-7,v-31,14,31,'#584034');
      for(let i=0;i<5;i++)box(u+side*9-6,v-28+i*6,12,2,'#976837');
      box(u+side*6-1,v-17,3,4,plan.trim);
    }
    box(u-8,v-51,16,10,'#992d46');
    for (let i=-1;i<=1;i++)box(u+i*4-1,v-50,3,7,plan.trim);
    box(u-5,v-45,11,2,plan.trim);
    for(let i=0;i<5;i++)box(u-22-i*3,v+i*3,44+i*6,3,i%2?'#9a8f85':'#eadcc4');
    place('keep','The Ember Keep',97,17);
    for(const [name,x,y] of [['River Gate',70,6],['Lantern Gate',6,51],['Stone Gate',134,51]]) {
      arch(x,y);place('exit-'+x,name,x,y+1);reserve(x-4,y-6,8,8);
    }
  }
  const gateX=port?width-6:cx, gateRow=port?cy:height-4;
  arch(gateX,gateRow,true);
  place(royal?'gate':'vgate',royal?'King’s Gate':(plan.gateName||'Kingdom road'),gateX,gateRow+1);
  reserve(gateX-4,gateRow-6,8,8);

  // Essential stops are clustered around the same arrival square in every town.
  building(cx-9,cy-2,5,royal?['inn','The Lantern Inn']:['vinn',village.inn.label]);
  building(cx+4,cy-2,5,royal?['market','Apothecary']:['vshop',village.shop.label]);
  building(cx+11,cy-2,5,royal?['forge','Hearthforge']:['velder',village.elder.label]);
  if(royal) {
    building(33,49,6,['barracks','Captain Elin']); // beside the lodge, clear of the street at x=19
    building(25,49,6,['lodge','Dungeon Lodge']);
    building(8,49,6,['guild-estate','Guild Estate'],true);
    tile(cx-5,cy+1,83);
    solid((cx-5)*16,(cy+1)*16+8,16,8);
    place('board','Noticeboard',cx-4.5,cy+3);
    building(cx-9,cy+12,5,['stable','Royal Stable']);
  }

  // Cloud Gate: a grand Sect pavilion crowns the Sect Stair, with training posts in the yard.
  if(id==='cloudgate'){building(60,14,16,null,true);homes.pop();reserve(58,4,20,14);for(const [x,y] of [[112,46],[122,46],[112,56],[122,56]])building(x,y,4,x===112&&y===46?['vyard','Training Yard']:null);}
  // Service courtyards, coach squares and the river are kept clear of house lots.
  reserve(cx-13,cy-7,30,15);
  for(const [,x,y] of plan.wards) reserve(x-4,y-2,8,6);
  if(id==='hearthglen') for(const [x,y] of [[15,15],[79,15],[48,57]])reserve(x-9,y-8,9,9);
  if(id==='stonefang')reserve(48,5,19,9);
  if(id==='lanternfall')reserve(44,4,14,12);
  if(royal)reserve(87,17,20,6);
  for(const y of plan.lanes) {
    for(let x=4;x<width-7;x+=royal?6:random.between(6,9)) {
      const w=random.between(3,4);
      for (const base of [y-2,y+8]) {
        if(base>height-4 || water(base) || water(base-5) || occupied(x-1,base-5,w+2,7))continue;
        if(plan.streets.some(a=>a>=x-streetWidth(a)-1 && a<=x+w+streetWidth(a)))continue;
        if(!royal && random.frac()<.34)continue;
        building(x,base,w,null,royal && base<34);
      }
    }
  }
  function garden(x,y,length) {
    const u=x*16,v=y*16;
    solid(u,v,length,12);
    box(u,v,length,13,'#665b52');box(u+1,v,length-2,10,'#e1d4a9');
    box(u+2,v+1,length-4,7,'#305443');
    for(let i=3;i<length-3;i+=3){
      const top=v-random.between(0,4);
      box(u+i,top,3,8,pick(['#407440','#578543','#789c4d']));
      box(u+i,top+1,2,2,pick(['#f6bf58','#fd7566','#fff6ca','#f5a99c']));
    }
  }
  function stall(x,y,color) {
    const u=x*16,v=y*16;
    solid(u,v-12,48,15);
    box(u-2,v,54,4,'#221c2c60');
    box(u+2,v-25,44,25,'#513637');
    box(u+5,v-22,38,13,'#302630');
    box(u,v-7,48,7,'#965837');
    for(let i=0;i<48;i+=12) {
      box(u+i,v-9,11,8,'#cb8948');box(u+i+1,v-8,9,3,'#65392a');
      const fruit=pick(['#ef6742','#f5be44','#96bd56','#b594c9']);
      for(let j=0;j<3;j++)box(u+i+1+j*3,v-11+j%2,3,4,fruit);
    }
    for(let i=0;i<8;i++) {
      const left=u+i*6;
      box(left,v-32,6,16,i%2?'#f9e1a7':color);
      box(left,v-28,6,3,'#fff9c933');
      box(left,v-19,6,4,'#45223855');
      box(left+1,v-16,4,2,i%2?'#d9c38b':color);
    }
    box(u-1,v-34,50,2,'#543035');
  }
  function skiff(x,y) {
    const u=x*16,v=y*16;
    box(u-3,v+9,51,2,'#70b8c4');
    for(let k=0;k<9;k++)box(u+k,v+k,44-k*2,1,k%3?'#985737':'#532f31');
    box(u+21,v-39,2,40,'#513333');
    for(let k=0;k<30;k++)box(u+24,v-34+k,1+Math.floor(k*.61),1,k%9===8?'#dcc795':'#fff1c5');
    box(u+23,v-39,10,4,'#bc483c');
  }
  function fire(x,y) {
    const u=x*16,v=y*16;
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      box(u+Math.cos(a)*14-3,v+Math.sin(a)*7-2,6,5,'#51454b');
      box(u+Math.cos(a)*14-3,v+Math.sin(a)*7-2,5,3,'#aa9680');
    }
    solid(u-15,v-6,30,14);
    for(let k=-2;k<=2;k++){
      const h=random.between(9,21);
      box(u+k*4-2,v-h,5,h+3,'#d04c22');box(u+k*4-1,v-h+5,3,h-2,'#ffbb3b');
    }
    const glow=scene.add.circle(u*3,v*3,92,0xff9134,.14).setDepth(6).setBlendMode('ADD');
    scene.tweens.add({targets:glow,alpha:.27,duration:350,yoyo:true,repeat:-1});
    FX.smoke(scene,u*3,v*3-24);
  }
  function rock(x,y) {
    const u=x*16,v=y*16;
    box(u+1,v+8,14,7,'#423c42');box(u+3,v+4,11,9,'#726c72');
    box(u+5,v+2,7,4,'#b1a59a');box(u+3,v+6,4,5,'#8d8684');
    walk.tile(x*48,y*48,43);
  }
  if(royal) {
    for(const x of [6,31,86,109,124])skiff(x,67);
    for(const side of [-1,1]){
      const x=cx+(side<0?-11:9);
      stall(x,cy+3,side<0?'#b43948':'#2b7383');
      stall(x,cy+6,side<0?'#496093':'#b57932');
      garden(cx+(side<0?-8:5),cy+5,48);
      for(const y of [21,27,38,44,58,71,82,87]){
        garden(cx+(side<0?-4:3.25),y,16);
      }
      // Formal palace gardens and the processional carpet.
      for(const y of [19,21])garden(97+(side<0?-9:4),y,80);
    }
    for(let i=0;i<11;i++){
      const y=15*16+15+i*9;
      box(97*16-18,y,36,9,'#973345');box(97*16-16,y,32,9,'#d1ac5f');box(97*16-14,y,28,9,'#aa3543');
      box(97*16-2,y,4,4,'#efcf83');
    }
    for(const x of [19,43,70,97,119]){
      for(const sign of [-1,1]){
        const edge=(x+.5+sign*(streetWidth(x)+.45))*16;
        for(let y=64*16;y<69*16;y+=8)box(edge,y,4,7,'#e1dbbf');
      }
    }
  } else if(port) {
    for(const x of [5,23,42,62,73,91,104])skiff(x,random.between(61,72));
    stall(cx-9,cy+3,'#137b86');stall(cx+6,cy+3,'#b84d34');
    for(const x of [cx-11,cx-10,cx+10,cx+11]){
      tile(x,cy+2,106);
      solid(x*16,(cy+2)*16+6,16,8);
    }
    skiff(cx-6,cy+8);
  } else if(id==='hearthglen') {
    if(timberlineRestored){
      stall(cx-10,cy+4,'#648834');
      stall(cx+7,cy+4,'#d27930');
      stall(cx-10,cy+7,'#a55333');
    }
    for(const x of [cx-6,cx+3])garden(x,cy+4,48);
    for(const [x,y] of [[15,15],[79,15],[48,57]]){
      building(x-7,y-2,4,null);
      const u=(x-5)*16,v=(y-5)*16;
      for(let i=-25;i<=25;i++){
        box(u+i,v+i,5,3,'#f5e1b0');box(u-i,v+i,5,3,'#f5e1b0');
      }
      box(u-1,v-2,7,7,'#553028');
    }
  } else if(id==='stonefang') {
    for(let x=3;x<width-3;x++){
      const u=x*16,v=(cy+4)*16;
      box(u,v,4,15,'#594235');
      for(const j of [2,10]){box(u,v+j,16,3,'#4b4340');box(u,v+j,16,1,'#cbbeb0');}
    }
    for(const x of [cx-8,cx+7,54,66]){
      const u=x*16,v=(cy+4)*16;
      box(u,v-12,28,14,'#4b4545');box(u+2,v-9,24,10,'#796053');
      for(const j of [3,20])box(u+j,v,5,5,'#302635');
      for(let i=0;i<6;i++)box(u+3+i*4,v-random.between(13,18),4,5,'#ea9b43');
      solid(u,v-10,28,14);
    }
    for(let x=49;x<66;x++)for(let y=7;y<12;y++)rock(x,y);
    masonry(55*16,9*16,80,48,'#82766e');box(56*16,10*16,48,32,'#242131');
    lamp(56*16-4,12*16);lamp(59*16+4,12*16);
  } else if(id==='ashwatch') {
    fire(cx+.5,cy);fire(13,30);fire(29,46);
    for(const x of [cx-11,cx-6,cx+5,cx+10])building(x,cy+6,3,null);
  } else {
    for(const x of [cx-10,cx-7,cx+7,cx+10]){
      garden(x-1,cy+4,32);
      lamp(x*16,(cy+4)*16);
    }
    for(let x=37;x<67;x+=3)lamp(x*16,16*16);
    building(46,14,10,null,true);
    tower(51*16,14*16,79);
  }


  // Fountain, basin and golden spire in the centre of the royal avenue.
  const mx=cx*16+8,my=cy*16;
  if(royal || id==='lanternfall') {
    solid(mx-23,my-10,46,20);
    for (const [r,c] of [[27,'#585461'],[24,'#f6e6c4'],[20,'#3986a0'],[16,'#55b8cc']]) {
      ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(mx,my,r,r*.56,0,0,Math.PI*2);ctx.fill();
    }
    box(mx-5,my-25,10,28,'#d6c8a1');box(mx-11,my-29,22,5,'#fff0c7');
    box(mx-2,my-43,4,15,plan.trim);box(mx-4,my-39,8,6,'#ffdd7b');
    for(let i=-12;i<=12;i+=24)box(mx+i,my-25,2,21,'#b5f5ff');
  } else if(id!=='ashwatch'){
    tile(cx,cy-1,104);
    solid(mx-7,my-10,14,10);
  }
  for(const [name,x,y] of plan.wards) {
    const u=(x+2.5)*16,v=(y+1)*16;
    solid(u-10,v-8,20,10);
    box(u-10,v-10,20,9,'#863d2e');box(u-11,v-13,22,4,plan.trim);
    for(const a of [-7,7]){box(u+a-2,v-3,5,5,'#2d2430');box(u+a,v-1,1,1,'#ebcf8c');}
    place('coach-'+name,'Coach',x+2.5,y+2);
    for(const dx of [-3,3]) lamp((x+dx)*16,(y+1)*16);
  }
  const statueX=(cx-5.5)*16,statueY=(cy+3)*16;
  box(statueX-7,statueY-3,14,6,'#827789');
  box(statueX-4,statueY-21,8,20,'#515178');
  box(statueX-2,statueY-24,4,9,'#798dc1');
  box(statueX-2,statueY-16,4,6,'#99edfa');
  solid(statueX-6,statueY-4,12,7);
  place('waystone','Waystone',cx-5.5,cy+4);
  for(const x of [-10,10])lamp((cx+x)*16,cy*16);
  for(let y=10;y<height-7;y+=6) {
    if(water(y)||near(plan.lanes,y,2)) continue;
    for(const dx of [-1,1])lamp((cx+dx*(royal?4:2))*16,y*16);
  }

  for(let i=0;i<width*height*.14;i++) {
    const x=random.between(2,width-3),y=random.between(3,height-4);
    if(water(y)||water(y-1)||roads.has(y*width+x)||roads.has((y-1)*width+x)||occupied(x,y-1,1,2))continue;
    if(plan.secrets.some(([a,b])=>Math.abs(x-a)<2&&Math.abs(y-b)<2))continue;
    if(id==='stonefang' || id==='ashwatch') {
      rock(x,y);
    } else if(random.frac()<.56) {
      const n=pick([3,4]);tile(x,y-1,n);tile(x,y,n+12);walk.tile(x*48,y*48,n+12);
    } else tile(x,y,pick([5,29]));
    reserve(x,y-1,1,2);
  }
  texture.refresh();
  texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
  scene.add.image(0,0,key).setOrigin(0).setScale(3);
  for(const [n,x,y,wd] of painted){const f=ART_FILES[n];ySort(scene.add.image(x,y,artKey(n)).setOrigin(.5,1).setDisplaySize(wd,wd*f.h/f.w));}
  scene.events.once('shutdown',()=>scene.textures.remove(key));
  return {plan, homes, spawn: [(cx+.5)*48,(cy+2)*48]};
}
