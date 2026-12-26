// Gear art helpers, guild rooms and the backpack scene.
// Part of the 2D client: plain scripts loaded in order by index.html, sharing globals. boot.js starts the game.
const RARITY_COL={COMMON:'#d0a97b',RARE:'#80c6dc',EPIC:'#d4a5ed',LEGENDARY:'#dcaa40'};
function gearShape(item){
  const slot=item.slot||'WEAPON',name=item.name||'';
  if(slot==='CHARM')return 'charm';
  if(slot==='ARMOUR')return ['EPIC','LEGENDARY'].includes(item.rarity)?'plate':/mail|plate/i.test(name)?'mail':'coat';
  return /dagger|whisperfang/i.test(name)?'daggers':/staff/i.test(name)?'staff':/mace|sceptre/i.test(name)?'mace':/sword|edge|dawnbringer/i.test(name)?'sword':({MAGE:'staff',CLERIC:'mace',ROGUE:'daggers',WARRIOR:'sword'}[game.player.type]||'sword');
}
const GEAR_FRAME={sword:104,daggers:103,staff:130,mace:117,coat:101,mail:102,plate:102,charm:131};
const CHARM_ICON={'Jade talisman':'icon-items-gem','Cloudglass bead':'icon-items-gem','Sword-spirit pendant':'icon-items-amulet','Holy symbol':'icon-items-amulet','Prayer beads':'icon-items-ring',"Saint's relic":'icon-items-ring'};
function gearImg(scene,x,y,size,item){
  const ic=item.slot==='CHARM'&&CHARM_ICON[item.name];
  if(ic&&artReady(scene,ic))return artFit(scene.add.image(x,y,artKey(ic)),ic,size,size);
  return scene.add.image(x,y,'kd',GEAR_FRAME[gearShape(item)]||104).setDisplaySize(size,size);}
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
    kload(this);artNeed(this,[...new Set(Object.values(CHARM_ICON))]);
  }
  create(){
    FX.enter(this,'pack');
    this.add.rectangle(W/2,H/2,CW,H,0x1d1714);
    this.add.text(24,16,'Equipment',{fontFamily:'Georgia',fontSize:'30px',color:'#eef2ea'});
    const p=game.player;
    this.add.text(W-24,22,`${p.coins} coins · ${game.inventory.length}/${bagRoom()} items`,{fontFamily:'Georgia',fontSize:'18px',color:'#8fbf9f'}).setOrigin(1,0);
    const inv=[...game.inventory].sort((a,b)=>['LEGENDARY','EPIC','RARE','COMMON'].indexOf(a.item.rarity)-['LEGENDARY','EPIC','RARE','COMMON'].indexOf(b.item.rarity)||b.item.power-a.item.power);
    let sel=inv.find(r=>r.item.id===this.registry.get('packSel'))||inv.find(r=>r.equipped)||inv[0];
    this.sel=sel;
    // equipped slots
    ['WEAPON','ARMOUR','CHARM'].forEach((slot,i)=>{
      const row=game.inventory.find(r=>r.equipped&&r.item.slot===slot),x=12+i*146,y=62;
      this.add.rectangle(x,y,138,92,0x2a211c).setOrigin(0).setStrokeStyle(2,0x4a6b57);
      this.add.text(x+8,y+4,prettyName(slot),{fontFamily:'Georgia',fontSize:'13px',color:'#a99a85'});
      if(row){this.add.rectangle(x+36,y+46,56,56,0x0d110f).setStrokeStyle(3,rarityNum(row.item.rarity));gearImg(this,x+36,y+46,48,row.item);
        this.add.text(x+68,y+22,row.item.name,{fontFamily:'Georgia',fontSize:'13px',color:RARITY_COL[row.item.rarity]||'#fff',wordWrap:{width:68}});
        this.add.text(x+68,y+70,'+'+row.item.power+' '+(slot==='WEAPON'?'atk':slot==='CHARM'?'atk/def':'def'),{fontFamily:'Georgia',fontSize:'12px',color:'#eef2ea'});}
      else this.add.text(x+12,y+44,'Nothing',{fontFamily:'Georgia',fontSize:'14px',color:'#776a5a'});
    });
    // grid
    const cols=6,step=92,gx=24,gy=176;this.tiles=[];
    inv.forEach((r,i)=>{
      const x=gx+(i%cols)*step,y=gy+Math.floor(i/cols)*step,isSel=sel&&r.item.id===sel.item.id;
      const box=this.add.rectangle(x,y,84,84,isSel?0x2c3d31:0x2a211c).setOrigin(0).setStrokeStyle(isSel?4:3,isSel?0xffffff:rarityNum(r.item.rarity)).setInteractive({useHandCursor:true});
      gearImg(this,x+42,y+40,60,r.item);
      this.add.text(x+4,y+68,'+'+r.item.power,{fontFamily:'Georgia',fontSize:'12px',color:'#fff',stroke:'#000',strokeThickness:3});
      if(r.equipped)this.add.text(x+80,y+4,'E',{fontFamily:'Georgia',fontSize:'13px',color:'#7bff9a',stroke:'#000',strokeThickness:3}).setOrigin(1,0);
      if(r.protected)this.add.text(x+80,y+68,'★',{fontSize:'13px',color:'#ffd24a'}).setOrigin(1,0);
      box.on('pointerdown',()=>{this.registry.set('packSel',r.item.id);this.sellConfirm=null;this.scene.restart();});
    });
    if(!inv.length)this.add.text(24,190,'Your pack is empty. Find gear on expeditions, buy at the forge, or open a milestone chest.',{fontFamily:'Georgia',fontSize:'18px',color:'#a99a85',wordWrap:{width:560}});
    // detail column
    const dx=610;this.add.rectangle(dx,62,266,H-86,0x2a211c).setOrigin(0).setStrokeStyle(2,0x4a6b57);
    if(sel){
      const i=sel.item,cur=game.inventory.find(r=>r.equipped&&r.item.slot===i.slot),stat=i.slot==='WEAPON'?'attack':i.slot==='CHARM'?'power':'armour',delta=i.power-(cur?.item.power||0);
      this.add.rectangle(dx+133,130,120,120,0x0d110f).setStrokeStyle(4,rarityNum(i.rarity));gearImg(this,dx+133,130,100,i);
      this.add.text(dx+133,200,prettyName(i.rarity)+' · '+prettyName(i.slot),{fontFamily:'Georgia',fontSize:'13px',color:'#a99a85'}).setOrigin(.5,0);
      this.add.text(dx+133,222,i.name,{fontFamily:'Georgia',fontSize:'21px',color:RARITY_COL[i.rarity]||'#fff',align:'center',wordWrap:{width:240}}).setOrigin(.5,0);
      this.add.text(dx+16,290,`+${i.power} ${stat}\nFound at level ${i.level} · Upgrade ${i.upgrades}/5`,{fontFamily:'Georgia',fontSize:'16px',color:'#eef2ea'});
      this.add.text(dx+16,340,sel.equipped?'Currently equipped':(delta>0?'+':'')+delta+' '+stat+(cur?' vs '+cur.item.name:' if equipped'),{fontFamily:'Georgia',fontSize:'15px',color:sel.equipped?'#a99a85':delta>0?'#7bff9a':delta<0?'#ff8a7a':'#eef2ea',wordWrap:{width:236}});
      this.add.text(dx+16,392,(i.attribute&&i.attribute!=='NONE'?prettyName(i.attribute)+': ':'')+(sel.attributeDescription||'No special attribute.'),{fontFamily:'Georgia',fontSize:'14px',color:'#d9c9b0',wordWrap:{width:236}});
    }
    // buttons
    const pan=$('panel'),town=game.mode==='TOWN';
    const b=(id,label,dis,prim=false)=>`<button id="${id}" ${dis?'disabled':''} ${prim?'':'style="background:#2c3d31"'}>${label}</button> `;
    let html='';
    if(sel){
      const i=sel.item,stat=i.slot==='WEAPON'?'attack':i.slot==='CHARM'?'power':'armour',confirm=this.sellConfirm===i.id;
      html+=b('p-eq',sel.equipped?'Equipped':'Equip',sel.equipped||!town,true)+
        b('p-up',i.upgrades===5?'Fully upgraded':`Improve +2 ${stat} · ${sel.upgradeCost} coins`,!town||i.upgrades===5||p.coins<sel.upgradeCost)+
        b('p-pr',sel.protected?'★ Protected':'☆ Protect',!town)+
        b('p-sell',confirm?`Confirm sell · ${sel.value} coins`:`Sell · ${sel.value} coins`,!town||sel.equipped||sel.protected,confirm);
    }
    if(game.chests)html+=b('p-chest',`Open chest (${game.chests})`,!town||game.inventory.length>=bagRoom(),true);
    const plain=inv.filter(r=>r.item.rarity==='COMMON'&&!r.equipped&&!r.protected).slice(0,50),bag=game.bag||{};
    if(plain.length>1){const coins=plain.reduce((n,r)=>n+r.value,0);html+=b('p-plain',this.sellPlain?`Confirm: sell ${plain.length} plain pieces · ${coins} coins`:`Sell plain gear (${plain.length})`,!town,!!this.sellPlain);}
    if(bag.next)html+=b('p-bag',`Bigger bag (${bag.next}) · ${bag.price} coins`,!town||p.coins<bag.price);
    html+=b('p-back','← Back');
    // on a phone the painted tiles and details are a few pixels tall: each piece is a real button, and the chosen one is spelled out
    let head='';
    if(onPhone()){
      const list=inv.map(r=>b('p-i-'+r.item.id,`${sel&&r.item.id===sel.item.id?'● ':''}${esc(r.item.name)} +${r.item.power}${r.equipped?' (on)':''}${r.protected?' ★':''}`)).join('');
      const cur=sel&&game.inventory.find(r=>r.equipped&&r.item.slot===sel.item.slot),d=sel?sel.item.power-(cur?.item.power||0):0;
      head=`<h2>Equipment</h2><p>${p.coins} coins · ${game.inventory.length}/${bagRoom()} items</p>`+
        (sel?`<p>${esc(sel.item.name)} · ${prettyName(sel.item.rarity)} ${prettyName(sel.item.slot).toLowerCase()} +${sel.item.power}</p><p>${sel.equipped?'You are using it.':(d>0?'+':'')+d+(cur?' compared with '+esc(cur.item.name):' if you put it on')}</p>`:'<p>Your pack is empty. Find gear on expeditions or buy at the forge.</p>');
      html+=list;
    }
    pan.innerHTML=`${head}<div style="display:flex;flex-wrap:wrap;gap:4px">${html}</div>`;
    if(onPhone())for(const r of inv){const el=$('p-i-'+r.item.id);if(el)el.onclick=()=>{this.registry.set('packSel',r.item.id);this.sellConfirm=null;this.scene.restart();};}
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
    on('p-bag',()=>act('bag_upgrade','','Your bag holds more now.'));
    on('p-plain',()=>{if(this.sellPlain){this.sellPlain=false;act('sell_many',plain.map(r=>r.item.id).join(','),'Plain gear sold.');}else{this.sellPlain=true;this.scene.restart();}});
    on('p-back',()=>{const f=this.registry.get('packFrom');this.registry.remove('packFrom');this.scene.start(['map','town','route','village'].includes(f)?f:'map');});
  }
}

// ---------- Two-player dungeons ----------
