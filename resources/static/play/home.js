// A home of your own: any empty house you can walk into is for sale. Inside your own you carry furniture about and set it down
// where you stand, keep gear in a chest and grow a small garden. Server rules: src/Homes.java.
// Part of the 2D client: plain scripts loaded in order by index.html, sharing globals.
// piece -> painted art and height on the floor (px)
const HOME_ART={flowerpots:['prop-flowerpots',62],barrel:['prop-barrel',76],crate:['prop-crate',68],sack:['prop-sack',54],
  'cind-bench':['prop-cind-bench',68],'cind-banner':['prop-cind-banner',162],knight:['prop-knight-statue',159],lamp:['prop-cind-lamppost',173],'cind-stall':['prop-cind-stall',157],
  'peaks-bench':['prop-peaks-bench',68],'peaks-lantern':['prop-peaks-lantern',113],'peaks-statue':['prop-peaks-statue',130],rack:['prop-peaks-weapon-rack',113],laundry:['prop-peaks-laundry',130],
  hay:['prop-hay-bale',65],trough:['prop-horse-trough',62],'old-bench':['prop-bench',62]};
const homeOwned=()=>!!(game.home&&game.home.size);
const homeIs=d=>homeOwned()&&game.home.door===d.id;
/** A plain house nobody works in. */
const homeForSale=d=>!!d.id&&!d.svc&&/^A (house|cottage|terrace house)$/i.test(d.name||'')&&!homeIs(d);
const homeArt=()=>['border-flowerbed-cind','border-garden-peaks','prop-crates',...new Set(((game.home||{}).catalog||[]).filter(c=>c.owned).map(c=>(HOME_ART[c.id]||[])[0]).filter(Boolean))];
/** What the map says at a house door: yours, or one you could buy. */
function homeDoorLabel(d){
  if(homeIs(d))return 'Go home';
  return homeForSale({...d,name:(d.name||'').replace(/^./,c=>c.toUpperCase())})?d.label+(homeOwned()?'':' (for sale)'):d.label;
}
/** Open your own front door from the menu, wherever you are in town. */
function goHome(scene){
  if(!homeOwned()){flash('You have no home yet. Look for an empty house in any town.');return;}
  if(game.mode!=='TOWN'||scene.sys.settings.key!=='map'){flash('Head home from the map, between trips.');return;}
  const h=game.home;scene.game.events.emit('uiClose');
  scene.registry.set('door',{id:h.door,int:h.int,name:'Your home',town:h.town,from:{k:'map',x:scene.hero.x,y:scene.hero.y}});
  scene.cameras.main.fadeOut(180,0,0,0);scene.time.delayedCall(190,()=>scene.scene.start('interior'));
}
/** Look in on a player you met on the map. */
async function visitHome(scene,gid,name){
  try{
    const v=await api('/api/visit/'+encodeURIComponent(gid));scene.game.events.emit('uiClose');
    scene.registry.set('door',{id:'visit',visit:v,int:v.int,name:(v.name||name)+'’s home',town:v.town,from:{k:'map',x:scene.hero.x,y:scene.hero.y}});
    scene.cameras.main.fadeOut(180,0,0,0);scene.time.delayedCall(190,()=>scene.scene.start('interior'));
  }catch(e){flash(e.message);FX.sfx('deny');}
}
/** Runs a room as your home, or offers an empty house for sale. */
class HomeRoom{
  constructor(s){
    this.s=s;this.mine=homeIs(s.d);this.props=[];this.carry=null;this.guest=s.d.visit||null;
    if(this.guest){this.draw();petFollower(s,s.hero,24);return;}
    if(!this.mine){s.counters.push({svc:'home-sale',x:W/2,y:s.floor.y0+16,who:homeOwned()?'Move in':'For sale',verb:'Look over the house'});return;}
    const y=s.floor.y0+10,sign=(x,svc,who,verb)=>s.counters.push({svc,x,y,who,verb});
    sign(W/2,'home-main','Your home','Furnish your home');sign(150,'home-chest','Chest','Open the chest');sign(W-150,'home-garden','Garden','Tend the garden');sign(W*.3,'home-stall','Stall','Mind the stall');
    const post=((game.home.letters||{}).waiting||[]).length;if(post)sign(W*.7,'home-post',post>1?post+' letters':'A letter','Read your letters');
    this.fixture('prop-crates',150,y+14,58);this.fixture((game.homeland||game.kingdom)==='ninepeaks'?'border-garden-peaks':'border-flowerbed-cind',W-150,y+16,44);
    this.draw();petFollower(s,s.hero,24);
  }
  fixture(art,x,y,h){artLoad(this.s,[art],()=>{artFit(this.s.add.image(x,y,artKey(art)).setOrigin(.5,1),art,h,150).setDepth(3);});}
  home(){return this.guest||game.home||{};}
  at(p){const f=this.s.floor;return {x:f.x0+(f.x1-f.x0)*p.x/100,y:f.y0+(f.y1-f.y0)*p.y/100+22};}
  sprite(id,x,y,turned){
    const s=this.s,c=s.add.container(x,y),a=HOME_ART[id],cat=(this.home().catalog||[]).find(q=>q.id===id)||{};
    c.add(s.add.ellipse(0,-2,a?a[1]*.8:46,12,0x000000,.3));
    if(a)artLoad(s,[a[0]],()=>{if(c.active)c.add(artFit(s.add.image(0,0,artKey(a[0])).setOrigin(.5,1).setFlipX(!!turned),a[0],a[1],230));});
    else{ // a trophy: the beaten guardian, small and in bronze, on a stand
      c.add(s.add.rectangle(0,0,50,16,0x5a4330).setOrigin(.5,1).setStrokeStyle(2,0x8a6a48));
      const t=enemyImg(s,0,-44,enemyKind(cat.boss||''),58,cat.boss||'').setTint(0xd9a45a);if(turned)t.setFlipX(!t.flipX);c.add(t);}
    c.setDepth(5+y/1000);return c;
  }
  draw(){for(const p of this.props)p.c.destroy();
    this.props=(this.home().placed||[]).map(p=>{const q=this.at(p);return {...p,px:q.x,py:q.y,c:this.sprite(p.id,q.x,q.y,p.turned)};});}
  name(id){return ((game.home.catalog||[]).find(c=>c.id===id)||{}).name||'it';}
  near(){if(!this.mine)return null;const h=this.s.hero;let best=null,bd=62;for(const p of this.props){const d=Math.hypot(h.x-p.px,(h.y+24-p.py)*1.4);if(d<bd){bd=d;best=p;}}return best;}
  hint(){if(this.carry)return 'Put down the '+this.name(this.carry.id).toLowerCase();const p=this.near();return p?'Pick up the '+this.name(p.id).toLowerCase():'';}
  /** The action button: put down what you carry, or pick up what you stand by. */
  use(){
    if(this.carry){this.drop();return true;}
    const p=this.near();if(!p)return false;
    this.take(p.id,p.n);p.c.destroy();this.props=this.props.filter(q=>q!==p);return true;
  }
  take(id,n){this.letGo();this.carry={id,n,c:this.sprite(id,0,0,false).setAlpha(.85)};FX.sfx('click');this.step();this.s.refreshHint();}
  letGo(){if(this.carry){this.carry.c.destroy();this.carry=null;}}
  step(){ // carried in front of you; it faces the way you face
    if(!this.carry)return;const h=this.s.hero,f=this.s.floor,dir=h.flipX?-1:1;
    this.carry.c.setPosition(Phaser.Math.Clamp(h.x+dir*46,f.x0,f.x1),h.y+26).setDepth(5+(h.y+27)/1000).setScale(dir,1);}
  async drop(){
    if(this.busy)return;const c=this.carry,f=this.s.floor,x=Math.round(100*(c.c.x-f.x0)/(f.x1-f.x0)),y=Math.round(100*Phaser.Math.Clamp((c.c.y-22-f.y0)/(f.y1-f.y0),0,1));
    const ok=await this.send('home_place',(c.n==null?c.id:c.n)+':'+x+':'+y+':'+(this.s.hero.flipX?1:0));
    if(ok)FX.sfx('step');this.letGo();this.draw();this.s.refreshHint();
  }
  async send(action,value){
    this.busy=true;
    try{game=await api('/api/command',{version:game.version,action,value:value??''});return true;}
    catch(e){flash(e.message);FX.sfx('deny');if(e.status===409)game=await api('/api/game');return false;}
    finally{this.busy=false;}
  }
  /** Furniture is solid, but you can always walk away from it. */
  blocked(x,y,ox,oy){return this.props.some(p=>{const d=(a,b)=>Math.hypot((a-p.px)/1.3,(b+24-p.py)*1.6);const now=d(x,y);return now<20&&now<d(ox,oy);});}
  panel(svc){
    const s=this.s,h=game.home||{},pl=game.player,town=game.mode==='TOWN',p=$('panel'),binds=[];let html='';
    const b=(label,dis,fn,desc)=>{const id='hm-'+binds.length;binds.push([id,fn]);html+=BTN(id,label,{dis:dis||!town,desc})+' ';};
    const again=(action,value,msg)=>async()=>{p.querySelectorAll('button').forEach(x=>x.disabled=true);if(await this.send(action,value)){flash(msg||(game.log||[]).slice(-1)[0]||'Done.');FX.sfx('coin');}if(s.sys.isActive()&&s.open)this.panel(svc);};
    const close=()=>s.game.events.emit('uiClose');
    if(svc==='home-sale'){
      const price=h.price||500,own=homeOwned();
      html='<h2>'+(own?'Move here?':'An empty house')+'</h2><p>'+(own?'Everything you own comes along. You leave '+esc(h.town)+' behind.':'A room to furnish as you like, a chest for spare gear and a small garden. Nothing here is needed for the road.')+'</p>';
      b((own?'Move in · ':'Buy · ')+price+' coins',pl.coins<price,async()=>{const d=s.d;if(await this.send('home_buy',d.id+'|'+(d.int||'')+'|'+(d.town||'Town'))){flash((game.log||[]).slice(-1)[0]);FX.sfx('level');close();s.scene.restart();}else this.panel(svc);});
    }else if(svc==='home-main'){
      const out=(h.placed||[]).length,mine=(h.catalog||[]).filter(c=>c.owned>c.out),shop=(h.catalog||[]).filter(c=>c.sold);
      html='<h2>Your home <small style="font-weight:normal;opacity:.7">· '+esc(h.town)+'</small></h2><p>'+out+' of '+h.pieces+' pieces standing · '+pl.coins+' coins\n'+(mine.length?'Choose a piece to carry, then put it down where you like.':'Walk up to a piece to pick it up and move it.')+'</p>';
      mine.forEach(c=>b('Place: '+c.name+(c.owned-c.out>1?' ('+(c.owned-c.out)+')':''),out>=h.pieces,()=>{close();this.take(c.id,null);}));
      if((h.placed||[]).length)b('Put everything away',false,async()=>{p.querySelectorAll('button').forEach(x=>x.disabled=true);for(const q of h.placed)if(!await this.send('home_away',q.n))break;this.draw();this.panel(svc);});
      html+='<p>The carpenter sells:</p>';shop.forEach(c=>b(c.name+' · '+c.price,pl.coins<c.price,again('home_furnish',c.id)));
      if(((h.letters||{}).kept||[]).length)b('Old letters',false,()=>{this.reading=null;s.near='home-post';this.panel('home-post');});
      b(h.open?'Close your door to visitors':'Open your door to visitors',false,again('home_door',''),'Players who meet you on the map may look in. They see the room, nothing else.');
      if(h.next)b('Build on · '+h.next+' coins',pl.coins<h.next,again('home_grow',''),'Room for more pieces, a bigger chest and another garden bed.');
    }else if(svc==='home-post'){
      const l=h.letters||{},one=this.reading||(l.waiting||[])[0];
      if(this.reading)html='<h2>'+esc(one.title)+'</h2><p>'+esc(one.text)+'\n\n— '+esc(one.from)+'</p>';
      else html='<h2>Letters</h2><p>'+((l.waiting||[]).length?'New post on the mat.':'Nothing new. The old ones are in the drawer.')+'</p>';
      if(this.reading)b('Back to the letters',false,()=>{this.reading=null;this.panel(svc);});
      else{(l.waiting||[]).forEach(q=>b('From '+q.from,false,async()=>{if(await this.send('letter',q.id)){this.reading=q;flash((game.log||[]).slice(-1)[0]);FX.sfx('level');}this.panel(svc);}));
        (l.kept||[]).forEach(q=>b(q.title,false,()=>{this.reading=q;this.panel(svc);}));}
    }else if(svc==='home-stall'){
      const on=h.stall||[],bag=game.inventory.filter(r=>!r.equipped&&!r.protected&&r.item.id!=='natal'),sold=on.filter(q=>!q.left);
      html='<h2>Stall</h2><p>Gear left here sells for half as much again as a shop pays, while you are out winning fights. You cannot take it back.\n'+on.length+' of '+h.stallSize+' places taken</p>';
      if(sold.length)b('Take '+sold.reduce((n,q)=>n+q.price,0)+' coins',false,again('home_takings',''));
      if(on.length)html+='<p>'+on.map(q=>esc(q.name)+' · '+q.price+' coins'+(q.left?', '+q.left+' more fight'+(q.left===1?'':'s')+' to win':', sold')).join('\n')+'</p>';
      if(on.length<h.stallSize)bag.forEach(r=>b(r.item.name+' +'+r.item.power+' · '+Math.floor(r.value*1.5),false,again('home_stall',r.item.id)));
      if(!on.length&&!bag.length)html+='<p>Nothing to sell yet.</p>';
    }else if(svc==='home-chest'){
      const chest=h.chest||[],bag=game.inventory.filter(r=>!r.equipped&&r.item.id!=='natal'),row=r=>r.item.name+' +'+r.item.power+' · '+prettyName(r.item.rarity);
      html='<h2>Chest</h2><p>'+chest.length+' of '+h.chestSize+' in the chest · '+game.inventory.length+' of '+bagRoom()+' in your bag</p>';
      if(chest.length)html+='<p>In the chest:</p>';chest.forEach(r=>b('Take '+row(r),game.inventory.length>=bagRoom(),again('home_fetch',r.item.id)));
      if(bag.length)html+='<p>In your bag:</p>';bag.forEach(r=>b('Store '+row(r),chest.length>=h.chestSize,again('home_store',r.item.id)));
      if(!chest.length&&!bag.length)html+='<p>Nothing to put away. Gear you find on the road can rest here.</p>';
    }else{
      html='<h2>Garden</h2><p>Beds grow while you are out winning fights, not while you wait.</p>';
      (h.beds||[]).forEach((q,i)=>{
        if(!q.crop){html+='<p>Bed '+(i+1)+': empty</p>';h.crops.forEach(c=>b('Plant '+c.name.toLowerCase()+' · '+c.price,pl.coins<c.price,again('home_plant',q.n+':'+c.id),'Gives '+c.gives+'.'));}
        else{html+='<p>Bed '+(i+1)+': '+esc(q.crop)+(q.left?', '+q.left+' more fight'+(q.left===1?'':'s')+' to win':', ripe')+'</p>';if(!q.left)b('Gather '+q.crop.toLowerCase(),false,again('home_harvest',q.n));}});
    }
    p.innerHTML=html;for(const [id,fn] of binds){const el=$(id);if(el)el.onclick=fn;}
  }
}
