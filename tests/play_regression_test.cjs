// Run with node --test tests/play_regression_test.cjs
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const {EventEmitter}=require('node:events');
function client(files,bindings={}){
  const context=vm.createContext({performance,URLSearchParams,location:{search:''},Phaser:{Scene:class{}},...bindings});
  for(const file of files)vm.runInContext(fs.readFileSync(path.join(__dirname,'../resources/static/play',file+'.js'),'utf8'),context);
  return code=>vm.runInContext(code,context);
}
test('running pose follows the current frame even at subpixel speeds',()=>{
  class Image{
    constructor(){this.active=true;this.x=this.y=0;}
    setTexture(key,name){this.frame={name};}
    setScale(){} setOrigin(){} setAngle(){} once(){}
    setDisplaySize(w,h){this.displayHeight=h;}
  }
  const run=client(['art-manifest','art'],{game:{player:{type:'WARRIOR'}},inPeaks:()=>true,kd:()=>({heroes:{WARRIOR:'saber'}}),
    Phaser:{GameObjects:{Image},Math:{Clamp:(n,a,b)=>Math.max(a,Math.min(b,n))}}});
  const scene={events:new EventEmitter(),add:{image:()=>new Image()},textures:{exists:key=>!key.includes('dust')}};
  const h=run('heroArt')(scene,0,0,54);
  for(let i=0;i<25;i++){
    scene.events.emit('update',i,10);
    h.x+=.9;
    scene.events.emit('postupdate',i,10);
    assert.equal(h.artCur,'hero-saber-walk4');
  }
  scene.events.emit('postupdate',26,150);
  assert.equal(h.artCur,h.artIdle);
});
test('a fight shows a fitting few techniques and never hides what makes a hero theirs',()=>{
  const T=(id,role,unlockLevel,art)=>({id,role,unlockLevel,art}),own=[T('a','opener',1),T('b','recovery',3),T('c','finisher',5),T('d','defence',8),T('e','opener',12),T('f','finisher',20),T('u','ultimate',45),T('late','opener',60)];
  const show=(abilities,args='')=>[...client(['live'],{game:{abilities,player:{level:50}}})('fightTechniques('+args+').map(a=>a.id)')].join(' ');
  assert.equal(show(own),'c d e f u');
  assert.equal(show([own[0],own[1],own[6]]),'a b u','a saved loadout is left alone');
  const peaks=[T('ko','finisher',1,true),...own.slice(1),T('sect_x','defence',1),T('art_1','opener',1),T('art_2','opener',1)];
  assert.equal(show(peaks),'ko d e f sect_x art_2 u','the class art and the sect technique stay');
  assert.match(show(peaks.map(a=>a.id==='art_1'?{...a,front:true}:a)),/sect_x|art_1/);assert.ok(!show(peaks.map(a=>a.id==='art_1'?{...a,front:true}:a)).includes('art_2'),'the chosen manual art wins');
  assert.ok(show(peaks.map(a=>a.id==='art_1'?{...a,front:true}:a),'game.abilities,4').includes('art_1'),'in co-op too');
  assert.equal(show(peaks,'game.abilities,4').split(' ').length,5);assert.match(show(peaks,'game.abilities,4'),/ko .*sect_x u/);
});
test('dodge and held movement never write horizontal position together',()=>{
  const fight=client(['live'])('Object.create(LiveFight.prototype)');
  const keys=Object.fromEntries('RIGHT LEFT UP DOWN W A S D'.split(' ').map(k=>[k,{isDown:k==='D'}]));
  let advances=0;
  const stop=new Error('end movement phase');
  fight.hero={};fight.s={keys,walk:{advance(){advances++}},hshadow:{setPosition(){throw stop}}};
  fight.htw={};
  assert.throws(()=>fight.update(0,16),stop);
  assert.equal(advances,0);
  fight.htw=null;
  assert.throws(()=>fight.update(16,16),stop);
  assert.equal(advances,1);
});
test('a late dungeon poll cannot replace a newer party or restart its scene',async()=>{
  let resolve,calls=0,callback;
  const run=client(['dungeon'],{api:()=>{calls++;return new Promise(r=>resolve=r)}});
  const s=run("party={state:'LOBBY',round:1};new DungeonScene()");
  s.events=new EventEmitter();
  s.scene={isActive:()=>true,restart:()=>assert.fail('stale restart')};
  s.time={addEvent:opts=>{callback=opts.callback;return opts}};
  s.poll();
  const first=callback();
  await callback();
  assert.equal(calls,1);
  run("party={state:'BATTLE',round:2}");
  resolve({joined:true,state:'LOBBY',round:1});
  await first;
  assert.equal(run('party.round'),2);
});
test('coming back to the map never reuses pictures the last visit destroyed',()=>{
  const src=fs.readFileSync(path.join(__dirname,'../resources/static/play/world.js'),'utf8');
  const lazy=[...src.matchAll(/if\(!this\.(\w+)\)\{?this\.\1=this\.add/g)].map(m=>m[1]);
  assert.ok(lazy.includes('aura')&&lazy.includes('rideImg')&&lazy.includes('natalArt'));
  for(const name of lazy)assert.ok(src.includes('this.'+name+'=null'),name+' must be reset when the scene starts');
});
test('each camp in the Wilds serves one region, and the next hunt points to it',()=>{
  const run=client(['kingdoms/wilds'],{KINGDOM_UI:{},VILLAGES:{}}),camps=run('WILD_CAMPS');
  assert.deepEqual([...camps].map(c=>c.area),['WINDSEA_PLAINS','WHITEPINE_TAIGA','HEARTWOOD']);
  for(const c of camps){assert.ok(c.lines.length>=2&&c.keeper&&c.blurb);assert.ok(c.from==='elderlodge'||[...camps].some(o=>o.vid===c.from));}
  const ids=[...run('WILD_LANDMARKS')].map(l=>l[0]);assert.equal(new Set(ids).size,ids.length);
});
test('stepping out of marked ground counts from its edge, sideways or up and down',()=>{
  const l=client(['live'])('Object.create(LiveFight.prototype)');l.mark={x:300,y:226};
  const at=(x,y)=>{l.hero={x,y};return l.outOfMark();};
  assert.equal(at(300,200),false);assert.equal(at(380,200),false);assert.equal(at(400,200),true);assert.equal(at(300,250),true);
  l.mark=null;assert.equal(at(900,200),false,'nothing marked, nothing to leave');
});
test('only an empty house is for sale, and never the one you own',()=>{
  const run=(home,d)=>client(['home'],{game:{home}})('homeForSale('+JSON.stringify(d)+')');
  const house={id:'door:x:1',name:'A cottage',svc:null};
  assert.equal(run({size:0},house),true);assert.equal(run({size:0},{...house,svc:'vinn'}),false);assert.equal(run({size:0},{...house,name:'The bakery'}),false);
  assert.equal(run({size:1,door:'door:x:1'},house),false);assert.equal(run({size:1,door:'door:x:2'},house),true);
});
test('furniture blocks the way in but never traps the hero',()=>{
  const h=client(['home'])('Object.create(HomeRoom.prototype)');h.props=[{px:300,py:324}];
  assert.equal(h.blocked(300,300,340,300),true);assert.equal(h.blocked(310,300,305,300),false,'walking away is free');assert.equal(h.blocked(400,300,390,300),false);
});
test('a new hero starts in their own home town: Cloud Gate, Elderlodge, or the capital when none is named',()=>{
  const run=client(['kingdoms/cindergard','kingdoms/ninepeaks','kingdoms/wilds'],{KINGDOM_UI:{},VILLAGES:{},TOWNS:{}});
  assert.deepEqual(['cindergard','ninepeaks','wilds'].map(k=>run('KINGDOM_UI')[k].village),[undefined,'cloudgate','elderlodge']);
});
