const ctx = document.querySelector('canvas').getContext('2d');
const art = '../../../resources/static/play/art/ninepeaks/';
const paths = [art+'bg-bamboo-sea.webp', art+'bg-training-yard.webp',
    'hero-saber-walk4-test.png', 'hero-saber-attack4-test.png'];
// Source boundaries and belt anchors. The lunge moves forward from the rear foot.
const walk = [[0,485,270],[485,925,720],[925,1390,1170],[1390,1866,1590]];
const attack = [[0,350,175],[350,780,545],[780,1560,970],[1490,1869,1655]];
const timing = [120,120,120,120,70,70,110,90];
function render(images, index) {
    const striking = index >= 4;
    const [left,right,pivot] = (striking ? attack : walk)[index%4];
    const scale = striking ? 240/742 : 86.4/770;
    const x = (striking ? 340 : 450) - (pivot-left)*scale;
    const y = 495 - 800*scale;
    ctx.drawImage(images[+striking],0,0,900,680);
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(scale,scale);
    ctx.beginPath();
    // Split the blade from the next robe along the transparent gap.
    const start = index===7 ? 75 : 0;
    const end = index===6 ? 675 : right-left;
    ctx.moveTo(start,0);
    ctx.lineTo(right-left,0);
    ctx.lineTo(right-left,360);
    ctx.lineTo(end,390);
    ctx.lineTo(end,832);
    ctx.lineTo(0,832);
    ctx.lineTo(0,390);
    ctx.lineTo(start,360);
    ctx.clip();
    ctx.drawImage(images[striking?3:2],-left,0);
    ctx.restore();
    document.body.dataset.frame=index;
}
Promise.all(paths.map(async path=>{
    const img=new Image();
    img.src=path;
    await img.decode();
    return img;
})).then(images=>{
    const start=performance.now();
    function tick(now){
        let elapsed=(now-start)%820;
        let frame=0;
        while(frame<7 && elapsed>=timing[frame]) elapsed-=timing[frame++];
        render(images,frame);
        requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
});
