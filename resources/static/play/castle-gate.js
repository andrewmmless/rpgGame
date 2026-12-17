// The gate is authored at native pixel scale. Coordinates are relative to
// the threshold, with the approach extending toward positive y.
function royalGate(scene, x, y) {
  const key='royal-gate';
  const texture=scene.textures.createCanvas(key,256,248);
  const ctx=texture.getContext();
  const random=new Phaser.Math.RandomDataGenerator(['kings-gate-masonry']);
  ctx.translate(128,111);
  function rect(x,y,w,h,color){
    ctx.fillStyle=color;ctx.fillRect(x,y,w,h);
  }
  function shape(points,color){
    ctx.beginPath();ctx.moveTo(...points[0]);
    for(const point of points.slice(1))ctx.lineTo(...point);
    ctx.closePath();ctx.fillStyle=color;ctx.fill();
  }
  function stone(x,y,w,h,shade=0){
    rect(x,y,w,h,'#514957');
    for(let row=0;row<h;row+=5){
      for(let col=row%10?-5:0;col<w;col+=10){
        const left=Math.max(0,col),right=Math.min(w,col+9);
        const colors=shade?['#8e8183','#9e8f88','#a79b91']:['#c5b8a1','#d9cbb0','#b7a994','#cbbca6'];
        rect(x+left,y+row,right-left,Math.min(4,h-row),random.pick(colors));
        if(right-left>3)rect(x+left+1,y+row,right-left-2,1,shade?'#afa093':'#eee0c1');
      }
    }
  }
  function parapet(x,y,w){
    rect(x,y+6,w,5,'#7e6e71');
    rect(x,y+6,w,2,'#e5d5b5');
    for(let col=0;col<w-3;col+=9){
      stone(x+col,y,6,7);
      rect(x+col-1,y,8,2,'#e9dbbd');
    }
  }
  function banner(x,y){
    rect(x-2,y-2,16,2,'#f4ca71');
    shape([[x,y],[x+12,y],[x+12,y+22],[x+6,y+27],[x,y+22]],'#722b43');
    shape([[x+1,y+1],[x+10,y+1],[x+10,y+21],[x+6,y+24],[x+1,y+21]],'#a4364c');
    rect(x+3,y+7,2,6,'#efbe62');rect(x+6,y+6,2,7,'#efbe62');rect(x+9,y+7,1,6,'#efbe62');
    rect(x+3,y+12,7,2,'#efbe62');
  }
  function slit(x,y){
    rect(x-3,y,6,13,'#726370');rect(x-2,y-1,4,12,'#382d40');
    rect(x,y+6,1,5,'#d09b58');rect(x-4,y+12,8,2,'#e5d3b1');
  }
  // Courtyard with a contrasting processional lane and planted side courts.
  shape([[-107,-5],[107,-5],[105,98],[82,120],[-82,120],[-105,98]],'#6f6363');
  for(let row=0;row<116;row+=4){
    const edge=row>98?105-(row-98):105;
    for(let col=-edge+(row%8?0:4);col<edge-3;col+=8){
      const ceremonial=Math.abs(col+4)<27;
      rect(col,row,7,3,random.pick(ceremonial?['#c0a98a','#d1b899','#baa083']:['#9f9291','#a89b98','#b7aaa0']));
      rect(col,row,7,1,ceremonial?'#e1c7a2':'#c6b9ab');
    }
  }
  for(const side of [-1,1]){
    for(const yy of [29,75]){
      const xx=side*60-12;
      rect(xx-2,yy+2,29,15,'#5d515b');
      rect(xx,yy,25,13,'#d8c8ab');
      rect(xx+2,yy+2,21,9,'#41604b');
      for(let i=0;i<12;i++){
        const a=xx+random.between(3,21),b=yy+random.between(3,9);
        rect(a,b,2,3,random.pick(['#789553','#5d8248','#dca364','#c16a6e']));
      }
      scene.walk.add(x+(xx-2)*3,y+(yy+2)*3,87,45);
    }
  }
  const crestY=58;
  shape([[0,crestY-13],[15,crestY],[0,crestY+13],[-15,crestY]],'#8e694e');
  shape([[0,crestY-10],[12,crestY],[0,crestY+10],[-12,crestY]],'#d6bc9c');
  rect(-5,crestY-3,10,5,'#9c584a');rect(-5,crestY-5,2,4,'#9c584a');
  rect(-1,crestY-6,2,5,'#9c584a');rect(3,crestY-5,2,4,'#9c584a');
  // Upper keep and curtain walls. The darker east faces give the towers depth.
  stone(-41,-85,82,46);parapet(-45,-92,90);
  for(const xx of [-30,-15,0,15,30])slit(xx,-75);
  stone(-111,-43,222,43);parapet(-113,-53,226);
  rect(-113,-4,226,5,'#938178');
  stone(-38,-59,76,60);parapet(-40,-70,80);
  banner(-6,-54);
  function tower(xx){
    stone(xx-19,-81,31,83);
    stone(xx+12,-79,10,81,1);
    rect(xx-21,-3,45,6,'#8a7672');rect(xx-20,-4,34,2,'#e9d7b9');
    parapet(xx-22,-91,46);
    rect(xx+14,-82,10,3,'#746674');
    slit(xx-4,-73);slit(xx-4,-55);
    banner(xx-10,-40);
    for(let z=-75;z<-8;z+=8)rect(xx-19,z,4,3,'#efdfbe');
  }
  tower(-51);tower(51);
  // Recessed portal, with radial stone voussoirs and a raised portcullis.
  const arch=(radius,top,color)=>{
    const points=[[-radius,1]];
    for(let i=0;i<=24;i++){
      const angle=Math.PI+i*Math.PI/24;
      points.push([Math.cos(angle)*radius,top+Math.sin(angle)*radius]);
    }
    points.push([radius,1]);
    shape(points,color);
  };
  arch(26,-20,'#72616a');
  arch(23,-20,'#efdfbc');
  arch(19,-20,'#352a3c');
  for(let i=0;i<11;i++){
    const a=Math.PI+i*Math.PI/11;
    ctx.strokeStyle='#8b756e';ctx.lineWidth=1;ctx.beginPath();
    ctx.moveTo(Math.cos(a)*19,-20+Math.sin(a)*19);
    ctx.lineTo(Math.cos(a)*24,-20+Math.sin(a)*24);
    ctx.stroke();
  }
  rect(-3,-44,6,6,'#f5deb4');
  shape([[-19,1],[-11,-15],[11,-15],[19,1]],'#807176');
  for(let row=0;row<4;row++)rect(-18+row*2,-row*4,36-row*4,1,'#ad998c');
  for(let col=-12;col<=12;col+=4){
    rect(col,-25,2,8,'#807087');
    rect(col+1,-25,1,7,'#aa99a1');
  }
  rect(-15,-24,30,2,'#a08a85');
  for(const side of [-1,1]){
    const xx=side*25;
    rect(xx-2,-12,4,9,'#55414a');
    rect(xx-2,-16,4,5,'#e98c48');rect(xx-1,-17,2,4,'#ffe192');
  }

  texture.refresh();
  texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
  scene.add.image(x-384,y-333,key).setOrigin(0).setScale(3).setDepth(4);
  scene.events.once('shutdown',()=>scene.textures.remove(key));
  // The two walls stop at the opening, preserving a straight path inside.
  scene.walk.add(x-333,y-39,276,45);
  scene.walk.add(x+57,y-39,276,45);
  return {x,y,halfWidth:42};
}
