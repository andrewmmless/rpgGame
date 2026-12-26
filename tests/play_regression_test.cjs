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
