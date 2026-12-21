param([string]$Root = $PSScriptRoot)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies ([System.Drawing.Bitmap].Assembly.Location) -TypeDefinition @'
using System;
using System.Drawing;
using System.Drawing.Imaging;
public static class WayfarerArt {
 private static bool Key(Color p) { return p.R>190 && p.B>185 && p.G<80 && Math.Abs(p.R-p.B)<70; }
 public static void Crop(string source, string dest, int l, int t, int r, int b, bool chroma) {
  using(var src = new Bitmap(source)) using(var dst = new Bitmap(r-l,b-t,PixelFormat.Format32bppArgb)) {
   bool icons=source.EndsWith("D-icons.png",StringComparison.OrdinalIgnoreCase);
   bool[,] exterior=new bool[dst.Width,dst.Height];
   if(chroma && icons) {
    var queue=new System.Collections.Generic.Queue<Point>();
    for(int x=0;x<dst.Width;x++){queue.Enqueue(new Point(x,0));queue.Enqueue(new Point(x,dst.Height-1));}
    for(int y=0;y<dst.Height;y++){queue.Enqueue(new Point(0,y));queue.Enqueue(new Point(dst.Width-1,y));}
    while(queue.Count>0) {
     var q=queue.Dequeue(); int x=q.X,y=q.Y;
     if(x<0||y<0||x>=dst.Width||y>=dst.Height||exterior[x,y]||!Key(src.GetPixel(l+x,t+y))) continue;
     exterior[x,y]=true;
     queue.Enqueue(new Point(x-1,y));queue.Enqueue(new Point(x+1,y));queue.Enqueue(new Point(x,y-1));queue.Enqueue(new Point(x,y+1));
    }
   }
   for(int yy=0;yy<dst.Height;yy++) for(int xx=0;xx<dst.Width;xx++) {
    var p=src.GetPixel(l+xx,t+yy);
    if(chroma && (icons ? exterior[xx,yy] : Key(p))) p=Color.Transparent;
    dst.SetPixel(xx,yy,p);
   }
   dst.Save(dest,ImageFormat.Png);
  }
 }
 public static void Split(string source, string dest, int cols, int rows, string[] names, bool chroma, int inset) {
  using (var src = new Bitmap(source)) {
   for (int i=0; i<names.Length; i++) {
    if (String.IsNullOrWhiteSpace(names[i])) continue;
    int x=i%cols,y=i/cols;
    int l=x*src.Width/cols+inset,t=y*src.Height/rows+inset,r=(x+1)*src.Width/cols-inset,b=(y+1)*src.Height/rows-inset;
    using(var dst = new Bitmap(r-l,b-t,PixelFormat.Format32bppArgb)) {
     for(int yy=0;yy<dst.Height;yy++) for(int xx=0;xx<dst.Width;xx++) {
      var p=src.GetPixel(l+xx,t+yy);
      if(chroma && Key(p)) p=Color.Transparent;
      dst.SetPixel(xx,yy,p);
     }
     dst.Save(System.IO.Path.Combine(dest,names[i]+".png"),ImageFormat.Png);
    }
   }
  }
 }
}
'@
$base = Split-Path -Parent $Root
function Split-Atlas($name,$folder,$cols,$rows,$names,$chroma,$inset=0) {
 $src=Join-Path $Root "$name.png"
 if (!(Test-Path -LiteralPath $src)) { Write-Warning "Missing $name.png"; return }
 $dst=Join-Path $base $folder
 New-Item -Path $dst -ItemType Directory -Force | Out-Null
 [WayfarerArt]::Split($src,$dst,$cols,$rows,([string[]]$names),$chroma,$inset)
 Write-Host "Split $name into $folder"
}
Split-Atlas A-people ninepeaks 4 4 @('hero-saber','hero-saber-walk','hero-palm','hero-palm-walk','hero-monk','hero-monk-walk','hero-hidden','hero-hidden-walk','npc-elder-haneul','npc-senior-sister-yeon','npc-granny-sook','npc-merchant-dal','npc-porter-gu','npc-little-dok','npc-swordsman','') $true
Split-Atlas A-enemies ninepeaks 3 3 @('enemy-mountain-wolf','enemy-black-wind-bandit','enemy-rogue-disciple','enemy-bamboo-boar','enemy-cliff-spider','boss-mist-wolf','boss-bamboo-captain','boss-black-wind-king','boss-heart-demon') $true
Split-Atlas A-buildings ninepeaks 3 2 @('bldg-teahouse','bldg-herb-shop','bldg-sect-hall','bldg-gate','bldg-house','bldg-training-post') $true
Split-Atlas A-backdrops ninepeaks 2 3 @('bg-cloud-gate','bg-misty-stair','bg-bamboo-sea','bg-black-wind-pass','bg-sect-hall','bg-heart-demon') $false 2
Split-Atlas B-people cindergard 5 4 @('hero-holy-knight','hero-holy-knight-walk','hero-flamebinder','hero-flamebinder-walk','hero-priest','hero-priest-walk','hero-inquisitor','hero-inquisitor-walk','npc-captain-elin','npc-tessa-reed','npc-cedric-ashford','npc-rowan-flint','npc-monarch','villager-farmer','villager-baker','villager-blacksmith','villager-child','villager-old-woman','villager-guard','villager-priestess') $true
Split-Atlas B-enemies cindergard 5 6 @('enemy-rat','enemy-goblin','enemy-boar','enemy-bandit-scout','enemy-forest-wolf','enemy-cave-spider','enemy-skeleton','enemy-bandit','enemy-orc-grunt','enemy-cave-troll','enemy-skeleton-knight','enemy-wraith','enemy-stone-golem','enemy-dark-cultist','enemy-gargoyle','enemy-wyvern','enemy-frost-elemental','enemy-shadow-knight','enemy-storm-harpy','enemy-ancient-guardian','boss-alpha-wolf','boss-timberline-packleader','boss-tunnel-broodmother','boss-orc-chieftain','boss-drowned-castellan','boss-lich-acolyte','boss-ashwing','villager-merchant','','') $true
Split-Atlas B-backdrops cindergard 2 5 @('bg-whispering-woods','bg-blighted-grove','bg-stonefang-caves','bg-forgotten-ruins','bg-drowned-archive','bg-dragons-spire','bg-wyrms-hollow','bg-crown-district','bg-saltreach','bg-cathedral') $false 2
Split-Atlas E-buildings cindergard 4 3 @('bldg-inn','bldg-shop','bldg-smithy','bldg-chapel','bldg-cathedral','bldg-house-a','bldg-house-b','bldg-house-c','bldg-keep','bldg-kings-gate','bldg-harbour','') $true
Split-Atlas E-props cindergard 4 3 @('prop-barrel','prop-crate','prop-sack','prop-hay-bale','prop-cart','prop-well','prop-lamppost','prop-signpost','prop-bench','prop-market-stall','prop-fountain','prop-knight-statue') $true
Split-Atlas F-world world 2 3 @('title-key-art','loading-1','loading-2','map-cindergard','map-ninepeaks','bg-two-lands') $false 2

function Crop-Atlas($atlas,$folder,$name,$l,$t,$r,$b,$key=$true) {
 $target=Join-Path $base $folder
 New-Item -Path $target -ItemType Directory -Force | Out-Null
 [WayfarerArt]::Crop((Join-Path $Root "$atlas.png"),(Join-Path $target "$name.png"),$l,$t,$r,$b,$key)
}
# Last row of monster atlas has two unevenly sized sprites; keep the dragon whole.
Crop-Atlas B-enemies cindergard boss-lich-acolyte 0 1101 190 1374
Crop-Atlas B-enemies cindergard boss-ashwing 192 1104 516 1374
Crop-Atlas B-enemies cindergard villager-merchant 516 1101 690 1374
Crop-Atlas E-props cindergard props-town 0 0 1448 1086

# Icon atlas is visually regular but the generator varies the last few row heights.
$ys=@(0,149,296,441,585,724,861,994,1131,1330)
$xs=@(0,154,301,449,595,741,889,1036,1182)
$groups=@('warrior','mage','cleric','rogue','cultivation','items','items','status','rarity')
$iconRows=@(
 @('shield-bash','cleave','war-cry','execute','guard','charge','whirlwind','last-stand'),
 @('fireball','frostbolt','arcane-missile','meteor','mana-shield','blink','chain-lightning','focus'),
 @('prayer','smite','renew','judgement','sanctuary','holy-light','purify','focus'),
 @('backstab','poison-blade','smoke-bomb','evade','deathmark','twin-strike','shadow-step','focus'),
 @('drifting-cloud-steps','azure-wave-palm','iron-bell-body','crane-descends','meditation-lotus','heart-demon-mask','breakthrough-crack','sect-seal'),
 @('sword','axe','staff','daggers','mace','plate-armour','leather-coat','robe'),
 @('ring','amulet','red-potion','blue-potion','scroll','gem','ore','herb'),
 @('poison','burn','bleed','stun','guard','weaken','ward','closed-eye'),
 @('common','rare','epic','legendary','capital','village','harbour','cloudgate')
)
for($row=0;$row -lt 9;$row++){
 for($col=0;$col -lt 8;$col++){
  $folder='ui'
  $name="icon-$($groups[$row])-$($iconRows[$row][$col])"
  if($row -eq 8 -and $col -ge 4){$folder='world';$name="town-icon-$($iconRows[$row][$col])"}
  Crop-Atlas D-icons $folder $name $xs[$col] $ys[$row] $xs[$col+1] $ys[$row+1]
 }
 if($row -lt 5){Crop-Atlas D-icons ui "icons-$($groups[$row])" 0 $ys[$row] 1182 $ys[$row+1]}
}
Crop-Atlas D-icons ui icons-items 0 $ys[5] 1182 $ys[7]
Crop-Atlas D-icons combat status-icons 0 $ys[7] 1182 $ys[8]
Crop-Atlas D-icons ui icons-rarity 0 $ys[8] $xs[4] $ys[9]

# Compatibility strip for existing handoff filename. Individual villagers remain available.
$villagers=@('farmer','baker','blacksmith','child','old-woman','guard','priestess','merchant')
$folder=Join-Path $base 'cindergard'
$cell=300
$strip=New-Object System.Drawing.Bitmap ($cell*$villagers.Count),$cell
$g=[System.Drawing.Graphics]::FromImage($strip)
$g.Clear([System.Drawing.Color]::Transparent)
for($i=0;$i -lt $villagers.Count;$i++){
 $v=[System.Drawing.Bitmap]::new((Join-Path $folder "villager-$($villagers[$i]).png"))
 $scale=[Math]::Min($cell/$v.Width,$cell/$v.Height)
 $w=[int]($v.Width*$scale);$h=[int]($v.Height*$scale)
 $g.InterpolationMode=[System.Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
 $g.DrawImage($v,[int]($i*$cell+($cell-$w)/2),[int]($cell-$h),$w,$h)
 $v.Dispose()
}
$g.Dispose()
$strip.Save((Join-Path $folder 'npc-villagers.png'),[System.Drawing.Imaging.ImageFormat]::Png)
$strip.Dispose()

