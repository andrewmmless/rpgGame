const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../resources/static/play/art.js'),'utf8');
function ctx(search,peaks=true,loaded=true,type='WARRIOR'){
 const files={'hero-saber':{w:150,h:200},'hero-saber-walk':{w:150,h:200},'hero-saber-walk4':{frames:4,fw:204,fh:184,ch:172,cx:.5},'hero-saber-attack4':{frames:4,fw:204,fh:184,ch:172,cx:.5},'hero-holy-knight':{w:150,h:200},'hero-monk':{w:150,h:200}};
 class Image { constructor(x,y,key){this.x=x;this.y=y;this.textureKey=key;this.active=true;this.frame={name:0};} setTexture(key,f=0){this.textureKey=key;this.frame.name=f;return this;}setDisplaySize(w,h){this.displayWidth=w;this.displayHeight=h;return this;}setOrigin(x,y){this.originX=x;this.originY=y;return this;}setScale(s){this.scale=s;return this;}setAngle(a){this.angle=a;return this;}setFlipX(v){this.flipX=v;return this;}once(){return this;} }
 const scene={textures:{exists:k=>k==='art:hero-saber-official-reference'?loaded:!!files[k.slice(4)]},add:{image:(...args)=>new Image(...args)},events:{on(){},off(){}},time:{delayedCall(){}}};
 const c=vm.createContext({URLSearchParams,location:{search},ART_FILES:files,game:{player:{type}},inPeaks:()=>peaks,kd:h=>({heroes:(h?h==='ninepeaks':peaks)?{WARRIOR:'saber',MAGE:'palm',CLERIC:'monk',ROGUE:'hidden'}:{WARRIOR:'holy-knight',MAGE:'flamebinder',CLERIC:'priest',ROGUE:'inquisitor'}}),Phaser:{GameObjects:{Image}},scene});
 vm.runInContext(source,c);return {c,files,eval:s=>vm.runInContext(s,c)};
}
let x=ctx('');assert(!x.files['hero-saber-official-reference']);assert.equal(x.eval("heroArt(scene,0,0,54).artCur"),'hero-saber');
x=ctx('?hero-preview=saber');assert(x.eval("heroArtCore('WARRIOR').includes('hero-saber-official-reference')"));let img=x.eval("heroArt(scene,0,0,54)");assert.equal(img.artCur,'hero-saber-official-reference');assert(Math.abs(img.displayHeight-86.4)<0.01);img.stance='side';img.rest();assert.equal(img.artCur,'hero-saber-official-reference');img.play('attack');assert.equal(img.artCur,'hero-saber-attack4');
assert.equal(x.eval("heroArt(scene,0,0,54,'WARRIOR',undefined,'ninepeaks').artCur"),'hero-saber');
x=ctx('?hero-preview=saber',false);assert.equal(x.eval("heroArt(scene,0,0,54).artCur"),'hero-holy-knight');
x=ctx('?hero-preview=saber',true,false);assert.equal(x.eval("heroArt(scene,0,0,54).artCur"),'hero-saber');
x=ctx('?hero-preview=saber',true,true,'CLERIC');assert.equal(x.eval("heroArt(scene,0,0,54).artCur"),'hero-monk');
console.log('PASS: default; opt-in standing and side stance; real artPose height; existing attack; Cindergard and other class; peer isolation; missing reference fallback.');
