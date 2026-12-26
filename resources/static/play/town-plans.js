// Street plans for the walk-in towns on the open map (the capital and Cloud Gate): walls and gates, rows of buildings
// that face a street, trade corners, people at work and people walking the streets.
// Other villages still use drawKingdomEntrance. To add one, write its plan here with the same fields.
// Part of the 2D client: plain scripts loaded in order by index.html, sharing globals.
//
// Units are world pixels from the town's south gate: x to the right, y up the screen as negative numbers.
//  oy       how far the south wall stands above the town's point on the map
//  hw, dep  half the width, and the depth, of the walled town
//  gates    openings: side N, W or E, and where along that wall
//  streets  [x, y, w, h] paved rectangles; yards: the same, in packed earth
//  rows     [y, x0, x1, [[art, height], ...]] buildings side by side with their doors on the street below
//  props    [art, x, y, height, solid width]; life: [strip, x, y, height, solid width, flip]
//  walks    street corners that townsfolk stroll between; beats: patrols [strip, height, x0, y0, x1, y1]
const TOWN_PLANS={
  capital:{
    oy:-190,hw:1330,dep:2340,style:'cind',folkCount:26,
    gates:[['N',-370],['W',-750],['E',-750]],
    streets:[[-95,-1800,190,1800],[-1300,-315,2600,115],[-1330,-805,2660,115],[-1300,-1295,2600,115],[-1300,-1805,2600,115],
      [-925,-1805,95,1605],[830,-1805,95,1605],[-420,-1295,840,605],[-415,-2340,90,540]],
    yards:[[950,-560,340,230],[950,-1590,340,280]],
    rows:[
      [-1815,-820,-430,[['bldg-cind-guild-estate',370]]],[-1815,-260,260,[['bldg-keep',500]]],[-1815,290,825,[['bldg-cind-library',300],['bldg-chapel',270]]],
      [-1815,-1285,-940,[['bldg-cathedral',330]]],[-1815,940,1290,[['bldg-cind-barracks',290]]],
      [-1305,-825,-105,[['bldg-cind-lodge',290],['bldg-cind-tavern',310]]],[-1305,105,825,[['bldg-inn',330],['bldg-cind-terrace-a',350]]],
      [-1305,-1285,-940,[['bldg-cind-guildhall',310]]],
      [-815,-825,-430,[['bldg-cind-market-hall',310]]],[-815,430,825,[['bldg-cind-forge',320]]],
      [-815,-1285,-940,[['bldg-cind-apothecary',300]]],[-815,940,1290,[['bldg-smithy',290]]],
      [-325,-825,-105,[['bldg-cind-bakery',290],['bldg-cind-terrace-b',340]]],[-325,105,825,[['bldg-cind-terrace-c',340],['bldg-cind-royal-stable',310]]],
      [-325,-1285,-940,[['bldg-cind-cottage-b',260]]]
    ],
    props:[
      // Crown Hill: iron railings and knights before the keep
      ['prop-knight-statue',-135,-1650,150,50],['prop-knight-statue',135,-1650,150,50],
      ['prop-cind-banner',-300,-1700,130,20],['prop-cind-banner',290,-1700,130,20],
      // Market Square
      ['prop-cind-fountain',0,-930,170,130],['prop-cind-stall',-330,-1090,140,110],['prop-market-stall',330,-1090,140,110],['prop-cind-stall',330,-890,140,110],
      ['prop-cind-noticeboard',-200,-1180,96,70],['prop-cind-bench',-150,-900,60,60],['prop-cind-bench',150,-900,60,60],['prop-flowerpots',-395,-960,70,40],['prop-crates',395,-990,70,40],
      // nooks and gardens in the gaps between houses
      ['nook-cind-garden',-1115,-420,210,150],['nook-cind-shrine',480,-1500,200,120],['wall-cind-low',620,-1410,100,150],
      // Craft Row: the smithy yard and the drill yard
      ['prop-hay-bale',990,-460,80,60],['prop-crates',1255,-440,80,60],['prop-barrels',1000,-360,80,60],
      ['prop-hay-bale',1240,-1480,80,60],['fence-cind-wood',1010,-1330,80,130],['fence-cind-wood',1230,-1330,80,130],
      // Lowtown and the gate ward
      ['prop-cind-coach',300,-225,120,150],['prop-cind-cart',-620,-215,84,80],['prop-cind-well',-1010,-225,110,60],['prop-hay-bale',700,-222,80,60],['prop-cind-signpost',150,-205,90,20],
      ...[-1650,-1420,-560,-420].flatMap(y=>[['prop-cind-lamppost',-110,y,126,16],['prop-cind-lamppost',110,y,126,16]]),
      ...[-1190,-700,-205].flatMap(y=>[['prop-cind-lamppost',-820,y,126,16],['prop-cind-lamppost',820,y,126,16]])
    ],
    life:[
      ['life-cind-merchant',-330,-890,150,110],['life-cind-smith',1120,-400,130,120],['life-horse-cind',560,-225,110,90],['life-cind-sweeper',215,-1330,88,0],
      ['life-cind-children',-210,-760,70,0],['life-pigeons',90,-840,40,0],['life-pigeons',-70,-1600,40,0],['life-chickens',-1190,-560,56,0],['life-cat',-470,-1200,40,0],['life-dog',470,-650,52,0,true],['life-ducks',1130,-1000,130,120]
    ],
    folk:[[-190,-330],[230,-700],[-600,-1200],[170,-1200],[250,-990],[600,-1700]],
    stone:[-240,-700],
    walks:{x:[-877,0,877],y:[-255,-745,-1235,-1745]},
    beats:[['life-cind-guard',86,-200,-1745,780,-1745],['life-cind-guard',86,-1240,-745,-480,-745],['life-cind-guard',86,-60,-290,-60,-680],['life-cind-guard',86,1010,-1420,1230,-1420]]
  },
  cloudgate:{
    oy:0,hw:1180,dep:1700,style:'peaks',folkCount:18,
    gates:[['W',-690],['E',-690]],
    streets:[[-80,-1240,160,1240],[-1150,-305,2300,110],[-1180,-745,2360,110],[-1150,-1225,2300,110],[-760,-1225,90,1030],[670,-1225,90,1030],[-340,-1225,680,590]],
    yards:[[780,-1090,350,320]],
    rows:[
      [-1235,-300,300,[['bldg-sect-hall',400]]],[-1235,-660,-310,[['bldg-peaks-guild',300]]],[-1235,310,660,[['bldg-peaks-alchemy',300]]],
      [-1235,-1150,-770,[['bldg-peaks-temple',330]]],[-1235,770,1150,[['bldg-peaks-barracks',300]]],
      [-755,-665,-350,[['bldg-pilgrim-inn',260]]],[-755,350,665,[['bldg-peaks-smithy',290]]],[-755,-1150,-770,[['bldg-peaks-cottage-a',270]]],
      [-315,-665,-90,[['bldg-teahouse',300],['bldg-peaks-noodle-shop',235]]],[-315,90,665,[['bldg-herb-shop',290],['bldg-peaks-terrace-a',300]]],
      [-315,-1150,-770,[['bldg-peaks-warehouse',290]]],[-315,770,1150,[['bldg-house',290]]]
    ],
    props:[
      ['prop-peaks-statue',0,-930,170,90],['prop-peaks-stall',-270,-1040,140,110],['prop-peaks-stall',270,-1040,140,110],
      ['nook-peaks-pond',-230,-790,190,150],['border-garden-peaks',235,-800,120,170],['prop-peaks-bench',235,-740,50,70],['prop-peaks-noticeboard',150,-205,92,60],
      // Training Yard
      ['bldg-training-post',850,-940,150,50],['bldg-training-post',960,-980,150,50],['bldg-training-post',1070,-940,150,50],['prop-peaks-weapon-rack',1050,-790,110,90],
      ['wall-peaks-bamboo',860,-1080,80,130],['wall-peaks-bamboo',1050,-1080,80,130],
      // gardens, washing lines and porters' goods between the houses
      ['nook-peaks-shrine',-1070,-1060,200,130],['prop-peaks-laundry',-830,-555,100,90],['prop-peaks-well',-1090,-560,110,60],['prop-peaks-cart',-960,-215,90,80],['prop-crates',-820,-205,74,50],
      ['prop-flowerpots',-90,-1170,66,30],['prop-flowerpots',90,-1170,66,30],['prop-peaks-coach',560,-210,110,120],['prop-peaks-laundry',1080,-560,100,90],
      ...[-1110,-560,-420].flatMap(y=>[['prop-peaks-lantern',-100,y,120,24],['prop-peaks-lantern',100,y,120,24]]),
      ...[-1100,-620,-205].flatMap(y=>[['prop-peaks-lantern',-650,y,120,24],['prop-peaks-lantern',650,y,120,24]])
    ],
    life:[
      ['life-peaks-disciples',960,-800,84,0],['life-peaks-cook',-430,-235,96,70],['life-peaks-monk',150,-1130,88,0],['life-peaks-tea',-500,-650,84,60],['life-peaks-fisher',-345,-760,80,0,true],
      ['life-crane-bird',-150,-770,60,0],['life-chickens',900,-215,56,0],['life-cat',-600,-1130,40,0],['life-dog',420,-650,52,0,true],['life-ox',-1010,-650,110,120]
    ],
    folk:[[800,-1100],[-960,-150],[-200,-650],[380,-690],[420,-235],[890,-760],[-150,-850],[-40,-1160],[-560,-215]],
    stone:[200,-640],road:[345,-212],
    walks:{x:[-715,0,715],y:[-250,-690,-1170]},
    beats:[['life-peaks-porter',84,-620,-690,-370,-690],['life-peaks-porter',84,-60,-300,-60,-600]]
  }
};
const townPlan=n=>TOWN_PLANS[n.kind==='capital'?'capital':n.vid]||null;
const PLAN_STYLE={
  cind:{wall:'wall-cind-straight',tower:'wall-cind-corner',gate:'wall-cind-gatehouse',main:'bldg-kings-gate',mainW:470,strip:.4,wallH:170,ground:0xb9ab92,kerb:0x6f6660,yard:0xb08a62},
  peaks:{wall:'wall-peaks-straight',tower:'wall-peaks-corner',gate:'wall-peaks-gatehouse',main:'wall-peaks-gatehouse',mainW:400,strip:.36,wallH:180,ground:0xa9a79c,kerb:0x5f665f,yard:0xb99e74}
};

/** Every building of a plan as {art,x,y,w,h}, spread evenly along its row. */
function planBuildings(plan){
  const out=[];
  for(const [y,x0,x1,list] of plan.rows){
    const sized=list.filter(([a])=>artOk(a)).map(([art,h])=>({art,h,y,w:h*ART_FILES[art].w/ART_FILES[art].h}));
    const gap=(x1-x0-sized.reduce((t,b)=>t+b.w,0))/(sized.length+1);let x=x0+gap;
    for(const b of sized){b.x=x+b.w/2;x+=b.w+gap;out.push(b);}
  }
  return out;
}
/** Is a world point inside the walls of a planned town (pad widens it)? */
function inTownPlan(n,base,x,y,pad=0){
  const p=townPlan(n);if(!p)return false;
  return Math.abs(x-n.x)<p.hw+pad&&y<base+p.oy+pad&&y>base+p.oy-p.dep-pad;
}
/** Road tiles for a ring outside the walls, so every road that meets the town leads round to a gate. */
function planRing(n,base,S,add){
  const p=townPlan(n),L=Math.floor((n.x-p.hw-130)/S),R=Math.floor((n.x+p.hw+80)/S),T=Math.floor((base+p.oy-p.dep-120)/S),B=Math.floor((base+Math.max(p.oy+90,60))/S);
  for(let x=L;x<=R+1;x++)for(const y of [T,T+1,B,B+1])add(x,y);
  for(let y=T;y<=B+1;y++)for(const x of [L,L+1,R,R+1])add(x,y);
  const mid=Math.floor(n.x/S),row=v=>Math.floor((base+p.oy+v)/S);
  for(let y=row(0);y<=B;y++)for(const d of [-1,0,1])add(mid+d,y);
  for(const [side,at] of p.gates){
    if(side==='N'){const c=Math.floor((n.x+at)/S);for(let y=T;y<row(-p.dep);y++)for(const d of [-1,0])add(c+d,y);}
    else for(let x=side==='W'?L:Math.floor((n.x+p.hw)/S);side==='W'?x<=Math.floor((n.x-p.hw)/S):x<=R;x++)for(const d of [-1,0])add(x,row(at)+d);
  }
}

function drawTownPlan(scene,node,base){
  const plan=townPlan(node),st=PLAN_STYLE[plan.style],X=node.x,Y=base+plan.oy,cap=node.kind==='capital',{hw,dep}=plan;
  const doors=scene.doors||(scene.doors=[]),wants=new Map(),tall=scene.tallArt||(scene.tallArt=[]);
  const solid=(x,y,w,h)=>scene.walk.add(X+x,Y+y,w,h);
  const cell=im=>{const k=Math.floor(im.x/PROP_CELL)+','+Math.floor(im.y/PROP_CELL);(scene.propCells.get(k)||scene.propCells.set(k,[]).get(k)).push(im);im.setVisible(scene.propShown.has(k));return im;};
  // pictures arrive after the first frame; walls, doors and collisions are there from the start
  const want=(art,fn)=>{if(!artOk(art))return;(wants.get(art)||wants.set(art,[]).get(art)).push(fn);};
  const stand=(art,x,y,h,flip)=>want(art,()=>{const im=cell(ySort(artStand(scene,X+x,Y+y,art,h).setFlipX(!!flip)));if(h>150)tall.push(im);});

  // streets with a kerb; paveTown lays the painted stone over whatever is drawn on _townG
  const under=scene.add.graphics({x:X,y:Y}).setDepth(2.9),g=scene.add.graphics({x:X,y:Y}).setDepth(3);scene._townG=g;
  // a soft verge, so paving fades into the grass instead of stopping at a ruled line
  for(const [out,a] of [[30,.12],[22,.18],[14,.28]]){under.fillStyle(st.kerb,a);for(const [x,y,w,h] of plan.streets)under.fillRoundedRect(x-out,y-out,w+out*2,h+out*2,out+8);}
  under.fillStyle(st.kerb);for(const [x,y,w,h] of plan.streets)under.fillRect(x-7,y-7,w+14,h+14);
  under.fillStyle(st.yard);for(const [x,y,w,h] of plan.yards)under.fillRoundedRect(x,y,w,h,40);
  g.fillStyle(st.ground);for(const r of plan.streets)g.fillRect(...r);
  // ragged edges: uneven stones reaching into the verge (seeded, so a town looks the same every visit)
  {const rag=new Phaser.Math.RandomDataGenerator(['kerb-'+node.id]);
    const stone=(x,y)=>g.fillEllipse(x+rag.between(-4,4),y+rag.between(-3,3),rag.between(22,36),rag.between(16,26),12);
    for(const [x,y,w,h] of plan.streets){for(let i=0;i<w;i+=rag.between(20,34)){stone(x+i,y);stone(x+i,y+h);}for(let i=0;i<h;i+=rag.between(20,34)){stone(x,y+i);stone(x+w,y+i);}}}

  // front walls are painted segments; side walls are the wall's top seen from above, broken up by towers
  const TH=300,TW=TH*ART_FILES[st.tower].w/ART_FILES[st.tower].h,wf=ART_FILES[st.wall];
  const front=(x0,x1,y)=>{
    const n=Math.max(1,Math.round((x1-x0)/(st.wallH*wf.w/wf.h))),w=(x1-x0)/n;
    for(let i=0;i<n;i++)want(st.wall,()=>{const im=cell(ySort(scene.add.image(X+x0+w*(i+.5),Y+y,artKey(st.wall)).setOrigin(.5,1).setDisplaySize(w+22,st.wallH)));tall.push(im);});
    solid(x0,y-44,x1-x0,40);
  };
  const side=(x,y0,y1)=>{
    const cut=Math.round(wf.h*st.strip),n=Math.max(1,Math.round((y1-y0)/280)),l=(y1-y0)/n;
    for(let i=0;i<n;i++)want(st.wall,()=>{
      const t=scene.textures.get(artKey(st.wall));if(!t.has('top'))t.add('top',0,Math.round(wf.w*.06),0,Math.round(wf.w*.88),cut);
      cell(scene.add.image(X+x,Y+y0+l*(i+.5),artKey(st.wall),'top').setDisplaySize(l+4,64).setAngle(x<0?-90:90).setDepth(3.4));});
    solid(x-26,y0,52,y1-y0);
  };
  const tower=(x,y)=>{stand(st.tower,x,y,TH);solid(x-TW*.4,y-70,TW*.8,66);};
  const gate=(x,y,main)=>{
    const art=main?st.main:st.gate,w=main?st.mainW:330,h=w*ART_FILES[art].h/ART_FILES[art].w,open=main?56:52;
    stand(art,x,y+4,h);solid(x-w*.47,y-60,w*.47-open,58);solid(x+open,y-60,w*.47-open,58);return w*.46;
  };
  const south=gate(0,0,true),north=plan.gates.filter(a=>a[0]==='N').map(a=>a[1]);
  front(-hw,-south,0);front(south,hw,0);
  {let x=-hw;for(const at of north){const half=gate(at,-dep);front(x,at-half,-dep);x=at+half;}front(x,hw,-dep);}
  for(const [s,x] of [['W',-hw],['E',hw]]){
    let y=-dep;
    for(const [,at] of plan.gates.filter(a=>a[0]===s)){side(x,y,at-75);tower(x,at-75);tower(x,at+205);y=at+75;}
    side(x,y,0);tower(x,-dep+10);tower(x,8);
  }

  // buildings: each one has a door on the street in front of it
  planBuildings(plan).forEach((b,i)=>{
    stand(b.art,b.x,b.y,b.h);solid(b.x-b.w*.43,b.y-b.h*.42,b.w*.86,b.h*.42-4);
    doors.push({id:'door:'+node.id+':'+(i+1),kind:'door',x:X+b.x,y:Y+b.y+4,art:b.art,int:INTERIOR_FOR[b.art]||null,name:doorLabel(b.art,cap),town:node.label,vid:cap?null:node.vid,cap,
      svc:(cap?CAPITAL_SERVICE:VILLAGE_SERVICE)[b.art]||null,label:'Go into '+doorLabel(b.art,cap)});
  });
  // a tree in most of the gaps between houses
  const leaves=new Phaser.Math.RandomDataGenerator(['trees-'+node.id]),grove=SCENERY[plan.style==='cind'?'The Crown Estates':'Cloudfoot Valley'];
  for(const [y,x0,x1] of plan.rows){
    const inRow=planBuildings({rows:plan.rows.filter(r=>r[0]===y&&r[1]===x0)});let left=x0;
    for(const b of [...inRow,{x:x1,w:0}]){
      const x=(left+b.x-b.w/2)/2,room=b.x-b.w/2-left,ty=y-leaves.between(60,150),f=leaves.between(0,5);left=b.x+b.w/2;
      if(room<34||leaves.frac()<.2)continue;
      want(grove,()=>{const t=scene.textures.get(artKey(grove));if(!t.has('p5'))for(let i=0;i<6;i++)t.add('p'+i,0,i*64,0,64,72);
        cell(ySort(scene.add.image(X+x,Y+ty,artKey(grove),'p'+f).setOrigin(.5,1).setScale(1.7)));});
      solid(x-12,ty-16,24,14);
    }
  }
  for(const [art,x,y,h,w,flip] of plan.props){stand(art,x,y,h,flip);if(w)solid(x-w/2,y-22,w,20);}
  for(const [art,x,y,h,w,flip] of plan.life){
    want(art,()=>cell(ySort(lifeStrip(scene,X+x,Y+y,art,h,260,flip))));if(w)solid(x-w/2,y-22,w,20);
  }

  // named townsfolk stand where they work; the lines are the same as before
  const people=cap?['Old Wick','Tilda','Brannoch','Mira','Pell','Sister Oona'].map(nm=>[nm,null]):(VILLAGES[node.vid].folk||[]);
  people.slice(0,plan.folk.length).forEach(([nm,lines],i)=>{
    const [fx,fy]=plan.folk[i],own='npc-'+nm.toLowerCase().replace(/ /g,'-'),art=artOk(own)?own:folkArtName(i,nm); // their own portrait, whichever kingdom the hero is from
    want(art,()=>{
      const s=artStand(scene,X+fx,Y+fy,art,art==='villager-child'||art==='npc-little-dok'?52:72);if(!s)return;ySort(s);
      const tag=scene.add.text(s.x,s.y-78,nm,{fontFamily:'Georgia',fontSize:'13px',color:'#ffe4a0',stroke:'#30232e',strokeThickness:4}).setOrigin(.5,1).setDepth(13);
      const f={id:cap?'folk'+i:'vfolk:'+node.vid+':'+i,kind:cap?'folk':'vfolk',nm,lines,talk:0,vid:cap?undefined:node.vid,vname:cap?undefined:VILLAGES[node.vid].name,sp:s,tag,get x(){return s.x;},get y(){return s.y-34;},label:'Talk to '+nm};
      doors.push(f);if(!cap){(scene.vfolk||(scene.vfolk=[])).push(f);if(scene.pois)scene.refreshVMarks();}
      const sway=()=>{if(!s.scene)return;const tx=X+fx+Phaser.Math.Between(-24,24);s.setFlipX(tx<s.x);
        scene.tweens.add({targets:s,x:tx,duration:Phaser.Math.Between(1800,3200),ease:'Sine.easeInOut',onUpdate:()=>{tag.setX(s.x);f.mark&&f.mark.setX(s.x);},onComplete:()=>scene.time.delayedCall(Phaser.Math.Between(900,3000),sway)});};
      scene.time.delayedCall(i*400,sway);
    });
  });

  const [sx,sy]=plan.stone,stone=cap?'prop-cind-waystone':'prop-peaks-waystone';
  scene.add.circle(X+sx,Y+sy-14,34,0x9ad7ff,.2).setDepth(3.1);stand(stone,sx,sy,110);solid(sx-26,sy-20,52,18);
  doors.push({id:'stone:'+(cap?'capital':node.vid),kind:'stone',x:X+sx,y:Y+sy,sid:cap?'capital':node.vid,label:'Touch the waystone'});
  if(plan.road){const [rx,ry]=plan.road;stand('bldg-gate',rx,ry,170);solid(rx-80,ry-20,40,18);solid(rx+40,ry-20,40,18);
    doors.push({id:'road:'+node.vid,kind:'road',x:X+rx,y:Y+ry-20,area:'CLOUDFOOT_VALLEY',title:'Cloudfoot Valley',blurb:'Mist on the stair, wind in the bamboo, drums in the pass.',label:'Take the roads: Cloudfoot Valley'});}

  // people walking the streets: they only move while the camera is near them
  const walkers=scene.walkers||(scene.walkers=[]),rnd=new Phaser.Math.RandomDataGenerator(['walkers-'+node.id]),{x:wx,y:wy}=plan.walks;
  for(let i=0;i<plan.folkCount;i++){
    const crowd=plan.style==='peaks'?PEAKS_CROWD[i%PEAKS_CROWD.length]:[CINDER_FOLK[i%CINDER_FOLK.length]],c=[rnd.between(0,wx.length-1),rnd.between(0,wy.length-1)];
    const off=[rnd.between(-34,34),rnd.between(-20,30)],start=rnd.between(-300,300);
    want(crowd[0],()=>{
      const im=scene.add.image(X,Y,artKey(crowd[0]),crowd[1]);if(ART_FILES[crowd[0]].frames)artPose(im,crowd[0],crowd[1]||0,70,0);else{artFit(im,crowd[0],crowd[0]==='villager-child'?52:72);im.setOrigin(.5,1);}
      walkers.push({im,x:X+Phaser.Math.Clamp(wx[c[0]]+start,wx[0],wx[wx.length-1])+off[0],y:Y+wy[c[1]]+off[1],speed:34+i%5*7,wait:0,i,
        next(){ // on to a neighbouring corner, along a street
          if(Math.random()<.5)c[0]=Phaser.Math.Clamp(c[0]+(Math.random()<.5?-1:1),0,wx.length-1);else c[1]=Phaser.Math.Clamp(c[1]+(Math.random()<.5?-1:1),0,wy.length-1);
          return [X+wx[c[0]]+off[0],Y+wy[c[1]]+off[1]];}});
      walkers[walkers.length-1].to=[X+wx[c[0]]+off[0],Y+wy[c[1]]+off[1]];
    });
  }
  for(const [art,h,x0,y0,x1,y1] of plan.beats)want(art,()=>{
    const im=lifeStrip(scene,X+x0,Y+y0,art,h,190);let there=false;
    walkers.push({im,x:X+x0,y:Y+y0,speed:46,wait:0,i:0,strip:true,to:[X+x1,Y+y1],next(){there=!there;return there?[X+x0,Y+y0]:[X+x1,Y+y1];}});
  });

  scene.events.once('create',()=>scene.time.delayedCall(30,()=>{for(const [art,fns] of wants)artLoad(scene,art,()=>fns.forEach(f=>f()));}));
  return {x:X,y:Y,halfWidth:56};
}

/** Each frame: move the walkers near the camera, and fade any tall building the hero is standing behind. */
function updateTownLife(scene,time,dt){
  const v=scene.cameras.main.worldView,h=scene.hero;
  for(const w of scene.walkers||[]){
    const near=w.x>v.x-300&&w.x<v.right+300&&w.y>v.y-300&&w.y<v.bottom+400;w.im.setVisible(near);if(!near)continue;
    if(w.wait>0){w.wait-=dt;continue;}
    const dx=w.to[0]-w.x,dy=w.to[1]-w.y,d=Math.hypot(dx,dy),step=w.speed*Math.min(dt,60)/1000;
    if(d<=step){[w.x,w.y]=w.to;w.wait=600+Math.random()*2600;w.to=w.next();}
    else{w.x+=dx/d*step;w.y+=dy/d*step;if(Math.abs(dx)>4)w.im.setFlipX(dx<0);}
    w.im.setPosition(w.x,w.y-(w.strip?0:Math.abs(Math.sin(time/130+w.i))*3));w.im.setDepth(10+w.y/10000);
  }
  if(!h)return;
  const feet=h.y+26;h.setDepth(10+feet/10000);
  if(scene.rideImg)scene.rideImg.setDepth(h.depth);if(scene.natalArt)scene.natalArt.setDepth(h.depth+.0001);
  for(const im of scene.tallArt||[]){
    if(!im.visible)continue;
    const behind=feet<im.y&&feet>im.y-im.displayHeight+20&&Math.abs(h.x-im.x)<im.displayWidth*.46;
    const a=behind?.4:1;if(im.alpha!==a)im.setAlpha(Math.abs(im.alpha-a)<.06?a:im.alpha+(a-im.alpha)*.2);
  }
}
