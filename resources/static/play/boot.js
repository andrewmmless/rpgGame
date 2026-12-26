// Startup: sign in, load the save, build the map nodes, pick the first scene and start Phaser.
// Part of the 2D client: plain scripts loaded in order by index.html, sharing globals. boot.js starts the game.
(async function(){
csrf=await api('/api/csrf');
me=await api('/api/me');
if(!me.signedIn)bootScene='title';
else{$('who').textContent=me.username;try{game=await api('/api/game');}catch(e){game=null;}if(!game||!game.player)bootScene='create';}
if(bootScene)game={player:{name:'',type:'WARRIOR',level:1,health:1,maxHealth:1,resource:0,maxResource:0,coins:0,potions:0},regions:[],routes:[],gathering:[],mode:'TOWN',generation:game?.generation??0};
lastLevel=game.player.level;
if(game.origin==='wilds'){openNorth();const n={id:'V_elderlodge',vid:'elderlodge',kind:'village',art:'village',label:'Elderlodge',x:170*48/WORLD_SCALE,y:-52*48/WORLD_SCALE,open:true};nodes.push(n);VILLAGE_NODES.push(n);}
game.regions.filter(r=>!r.kingdom||r.kingdom==='cindergard').forEach((r,i)=>nodes.push({id:r.id,kind:'region',art:regionArt[r.id]||'woods',label:r.name,region:r,...px(regionPos[i]),open:r.unlocked}));
(()=>{const VV=['hearthglen','stonefang','lanternfall','ashwatch','saltreach'],POS={hearthglen:[24,46],stonefang:[62,12],lanternfall:[68,38],ashwatch:[84,72],saltreach:[34,74]},NM={hearthglen:'Emberwick',stonefang:'Stonefang Camp',lanternfall:'Lanternfall',ashwatch:'Ashwatch',saltreach:'Saltreach'},RG={hearthglen:'WHISPERING_WOODS',stonefang:'STONEFANG_CAVES',lanternfall:'FORGOTTEN_RUINS',ashwatch:'DRAGONS_SPIRE',saltreach:'STONEFANG_CAVES'};
  VV.forEach(id=>{const r=game.regions.find(x=>x.id===RG[id]);const n={id:'V_'+id,vid:id,kind:'village',art:'village',label:NM[id],...px(POS[id]),open:id==='hearthglen'||!!(r&&r.unlocked)};nodes.push(n);VILLAGE_NODES.push(n);});})();
// Cloud Gate stands on the same continent, east across the neutral March (column ~490, same row band as the capital).
[['cloudgate','Cloud Gate',490,150],['reedwater','Reedwater',585,120],['bellrest','Bellrest',665,175],['skyrest','Skyrest',735,110],['gullharbour','Gull Harbour',505,228]].forEach(([vid,label,col,row])=>{const n={id:'V_'+vid,vid,kind:'village',art:'village',label,x:col*48/WORLD_SCALE,y:row*48/WORLD_SCALE,open:true};nodes.push(n);VILLAGE_NODES.push(n);});
(game.gathering||[]).forEach((g,i)=>nodes.push({id:g.id,kind:'gather',art:gatherArt[i],label:gatherNames[i],g,...(game.origin==='ninepeaks'?{x:peakGather[i][0]*48/WORLD_SCALE,y:peakGather[i][1]*48/WORLD_SCALE}:px(gatherPos[i])),open:g.open}));
if(!bootScene && (game.coopActive||game.mode==='TOWN')){
  try{await loadParty();}catch(e){}
}
const needsIntro=()=>{try{return game.mode==='TOWN'&&!(game.claimed||[]).includes('tutorial:done')&&!(game.kills>0)&&(game.player.level||1)===1&&!localStorage.getItem(introKey());}catch(e){return false;}};
const startScene=bootScene?bootScene:party.joined?'dungeon':game.mode==='TOWN'?(needsIntro()?'opening':'map'):game.mode==='COMBAT'?(game.action?'route':'combat'):TRAIL_MODES.includes(game.mode)?'route':null;
if(!startScene){location.href='/?classic=1';return;}
(function waitReady(){const b=document.getElementById('boot');if(!b)return;let n=0;(function f(){const g=window.__wf;const up=g&&g.scene&&g.scene.getScenes(true).some(x=>x.sys.settings.key!=='ui');if(up||++n>900){b.classList.add('done');setTimeout(()=>b.remove(),500);}else requestAnimationFrame(f);})();})();
// input.windowEvents off: with it on, Phaser also hears taps on the HTML buttons laid over the canvas and presses whatever is drawn under them
window.__wf=new Phaser.Game({type:Phaser.AUTO,parent:'game',render:{powerPreference:'high-performance',antialias:true},width:CW,height:H+DOCK,callbacks:{postBoot:g=>{g.scene.start('ui');
      const refit=()=>setTimeout(()=>{if(Handheld.typing())return; // the keyboard, not a new screen
        const n=calcCW();if(Math.abs(n-CW)<40)return;
        const s=g.scene.getScenes(true).find(s=>s.hero&&['map','town','village'].includes(s.sys.settings.key));if(s)g.registry.set('resume',{k:s.sys.settings.key,x:s.hero.x,y:s.hero.y});
        CW=n;OFFX=(CW-W)/2;window.CW=CW;window.OFFX=OFFX;try{g.scale.getParentBounds();g.scale.setGameSize(CW,H+DOCK);}catch(e){} // not resize(): that keeps the old proportions and stretches the picture
        g.scene.getScenes(true).forEach(x=>x.scene.restart());},350);
      document.addEventListener('fullscreenchange',refit);document.addEventListener('webkitfullscreenchange',refit);window.addEventListener('resize',refit);try{new ResizeObserver(()=>{clearTimeout(window.__rf);window.__rf=setTimeout(refit,200);}).observe(document.getElementById('game'));}catch(e){}g.scene.scenes.forEach(s=>{const k=s.sys.settings.key;if(!['map','route','town','village','ui'].includes(k))s.events.on('create',()=>s.cameras.main.setScroll(-OFFX,0));});}},input:{windowEvents:false},scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:(()=>{const all={title:TitleScene,create:CreateScene,map:MapScene,route:RouteScene,combat:CombatScene,town:TownScene,village:VillageScene,pack:PackScene,dungeon:DungeonScene,'guild-room':GuildRoomScene,ending:EndingScene,opening:OpeningScene,interior:InteriorScene};return [all[startScene],...Object.values(all).filter(c=>c!==all[startScene]),UIScene];})(),backgroundColor:'#0d110f'});
})();

