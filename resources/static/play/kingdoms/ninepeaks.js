// The Nine Peaks client content: Cloud Gate, the mountain town at the foot of the Nine Peaks (hub of the Cloudfoot Valley home region).
// Part of the 2D client: plain scripts loaded in order by index.html, sharing globals. boot.js starts the game.
TOWNS.cloudgate={
  name:'Cloud Gate', size:[136,96], square:[68,50], streets:[18,42,68,94,118], lanes:[16,34,50,70,86], crowd:96,
  ground:'#6f8a6a', road:'#bdb6a4', roof:'#2f5d50', wall:'#eadfc4', trim:'#c8452f',
  river:[34,3], gateName:'Mountain roads', wards:[['Gate Square',68,50],['Sect Stair',68,16],['Herb Terraces',18,50],['Training Yard',118,50],
    ['Teahouse Row',42,34],['Lotus Pond',94,70],['Porters’ Lane',18,86]],
  secrets:[[18,70],[118,16],[68,16],[94,86],[42,16]]
};
VILLAGES.cloudgate={name:'Cloud Gate',sub:'The town at the foot of the Nine Peaks',region:'CLOUDFOOT_VALLEY',pos:[50,50],tint:0xd8e4d0,trees:.06,roof:'teal',dusk:.1,
  inn:{label:'Plum Rain Teahouse',who:'Granny Sook, teahouse keeper',line:'Tea, rice and a quiet corner to sit with your breath. Disciples meditate upstairs; the floor is worn smooth.'},
  shop:{label:'Herb and Iron',who:'Merchant Dal',line:'Pills, bandages, a decent saber. Everything a disciple can afford, which is not much.'},
  elder:{label:'Sect Hall',who:'Elder Haneul',line:'Talent is a rumour. Breath, discipline and stubbornness are real. Show me which you have.'},
  folk:[['Senior Sister Yeon',['If you are going to get lost in the Bamboo Sea, at least do it quietly.','Elder Haneul shouts at disciples he likes. You will get used to it.']],
        ['Porter Gu',['Three hundred steps on the Misty Stair. I count them every morning. Some days there are more.','The Black Wind takes a sack of rice for every ten we carry.']],
        ['Little Dok',['When I grow up I am going to be Radiant! Maybe Ethereal!','Can you do the thing where you jump really high? Nobody here does the thing.']],
        ['Wandering Swordsman',['I walked here from the west. Holy knights, dragons, a queen. Here they just want to fight the mountain.','Every realm wall feels like the last one. None of them are.']],
        ['Herbalist Mae',['Cloud moss for breath, iron root for bone. Bring me either and I will owe you a pill.','The terraces were my mother\'s. The weeds are mine.']],
        ['Disciple Jun',['Three hundred punches before breakfast. The post has not noticed yet.','Senior Sister Yeon beat me with a broom. A broom! I am Foundation Establishment, layer four!']],
        ['Ferryman Bo',['The pond is shallow, but the carp are old. Older than the Sect Hall, the elders say.','People pay me to pole them twenty feet. It is the calm they pay for.']],
        ['Old Master Lim',['I was Peak once. Now I sweep the stair, and the stair is harder.','Breathe from the belly, child. The chest is for shouting.']],
        ['Rice Seller Ha',['The porters eat more than the disciples, and they complain less.','Black Wind bandits took two carts last moon. The sects say they are busy.']]],
  secrets:[['A cracked training post','Thousands of palm prints, one on top of another. The newest one is small, a child\'s.'],['The stair\'s three hundred and first step','A step that is not on any count. Someone has carved a crane into it.'],['An old master\'s tea bowl','Left on the Sect Stair with tea still in it. It is warm.'],['A carp with a scar','It surfaces when you lean over the pond, looks at you a long while, then sinks.'],['A name scratched into the gate','Under a hundred newer names: Haneul, aged nine. The letters are clumsy.']]};

// Villages of the Nine Peaks regions beyond Cloudfoot Valley. They stand on the continent map; their routes and enemies come with the region content.
const mkPeaksVillage=(name,sub,region,inn,shop,elder)=>({name,sub,region,pos:[50,50],tint:0xd8e4d0,trees:.06,roof:'teal',dusk:.1,inn,shop,elder,folk:[],secrets:[]});
VILLAGES.reedwater=mkPeaksVillage('Reedwater','A ferry town in the Jade River Gorges','JADE_RIVER_GORGES',
  {label:'Heron Tea Stall',who:'Auntie Wen, tea seller',line:'Hot tea, a mat by the water and no questions. The ferrymen sleep here between crossings.'},
  {label:'Ferry Goods',who:'Boatwright Lan',line:'Rope, lamp oil, bandages and a few blades. Whatever the river has not taken.'},
  {label:'Ferry Office',who:'Ferry Warden Shu',line:'The Red Eel have closed the river. Take the gate roads and open it.'});
VILLAGES.bellrest=mkPeaksVillage('Bellrest','A pilgrim town under the Sect Peaks','SECT_PEAKS',
  {label:'Pilgrim Rest',who:'Keeper Mo, innkeeper',line:'Beds for pilgrims, soup for everyone. The bell rings at dawn and nobody sleeps through it.'},
  {label:'Pilgrim Provisions',who:'Merchant Ri',line:'Pills, talismans and good boots for the stair.'},
  {label:'Bell Hall',who:'Warden Jae',line:'The conclave gathers and the Ashen Moon is already on the mountain. Take the gate roads.'});
VILLAGES.skyrest=mkPeaksVillage('Skyrest','A cloud-ridge hamlet above the mists','HEAVENS_RIDGE',
  {label:'Cloud Hostel',who:'Hostel-keeper Seo',line:'Thin air, thick blankets. Rest here before the ridge.'},
  {label:'Ridge Supplies',who:'Trader Ahn',line:'Rope, furs and what warmth a coin can buy.'},
  {label:'Wind Shrine',who:'Priestess Hwa',line:'The wind remembers every traveller. Say a word, then take the gate roads up.'});
VILLAGES.gullharbour=mkPeaksVillage('Gull Harbour','A port at the river mouth, where the ferry sails for Cindergard','CLOUDFOOT_VALLEY',
  {label:'Salt and Lamp Inn',who:'Innkeeper Dara',line:'Two kingdoms eat at my tables and neither tips. Beds are upstairs; the gulls are free.'},
  {label:'Harbour Chandlery',who:'Chandler Pike',line:'Rope, pitch, bandages and potions. Whatever a long crossing wants.'},
  {label:'Harbourmaster\u2019s Office',who:'Harbourmaster Oste',line:'The ferry sails for Saltreach in Cindergard whenever you have thirty coins. Walk down to the pier.'});
VILLAGES.gullharbour.folk=[['Deckhand Wim',['Cindergard on one side, the mountains on the other. I only ever see the middle.','Thirty coins buys a seat. Another ten buys a story about the crossing.']],
  ['Net-mender Kio',['Gulls steal more than the pirates do, and they do not apologise.','The Red Eel flag has not come this far south. Not yet.']]];
const PEAKS_VIDS=['cloudgate','reedwater','bellrest','skyrest','gullharbour'];

VILLAGES.reedwater.folk=[['Ferry Girl Suyin',['The ferry pole is heavier than it looks. So is a brother.','I count the knots on the bridge ropes every dawn.']],
  ['Healer Ban',['People spit when I walk by. I keep walking. There are sick people at the end of the street.','The marsh bloom is not poison, not really. It is only too much of a good thing.']],
  ['Merchant Edric',['Cindergard cloth, Nine Peaks tea. Somebody should sell both and be done with it.','The Red Eel took my river. I would like it back.']]];
VILLAGES.bellrest.folk=[['Pilgrim Dao',['A thousand climbs. Nine hundred and ninety-nine so far.','The stair does not get shorter. You get less in a hurry.']],
  ['Novice Mirae',['I left the temple in the night with one lotus petal and no plan.','The Thralls hum. I cannot stop hearing it.']],
  ['Bell-caster Oro',['I cannot hear the bell I made. I can feel it in my teeth.','Bell-metal remembers. Strike it twice and it tells you where it came from.']]];
VILLAGES.skyrest.folk=[['Hermit Chang',['Breathe slowly. The air is thin and the tea is thinner.','I have been Ethereal for two hundred years. It mostly means I am good at waiting.']],
  ['The Thunder Drum ghost',['The hawks peck at the drum. It is rude.','A good duel is a conversation with a sword.']],
  ['Ser Aldric',['I was told the Spire was a short ride east. It was not.','The tea is good. The mountain is wrong.']]];

// ---------- How the screens show this kingdom ----------
KINGDOM_UI.ninepeaks={
  name:'The Nine Peaks', arrive:'Cloud Gate', enter:'Climb to Cloud Gate →', village:'cloudgate',
  card:{tag:'Martial cultivation',desc:'Train through realms, break through walls, join a sect, master manuals.',colour:0x7fd6c4},
  classes:{WARRIOR:'Swordsman',MAGE:'Taoist',CLERIC:'Monk',ROGUE:'Assassin'},
  pathText:{WARRIOR:'Sword qi and flying swords.',MAGE:'Talismans, seals and thunder.',CLERIC:'Iron body, palm and breath.',ROGUE:'Shadow steps, needles and poison.'},
  heroes:{WARRIOR:'saber',MAGE:'palm',CLERIC:'monk',ROGUE:'hidden'},
  intro:{bg:'bg-cloud-gate',npc:'npc-elder-haneul',portrait:'portrait-elder-haneul',speaker:'Elder Haneul',loud:['portrait-elder-haneul-2'],
    lines:n=>['The Nine Peaks. Nine sects on nine mountains, and a valley of people who carry their rice.',
      'Haneul: ‘You are '+n+'? No talent, they told me. No family name, no manual, no master.’',
      'Haneul: ‘Good. Talent makes people lazy. Here you climb realm by realm, and every wall you break is your own.’',
      'Haneul: ‘Before I let you on the Misty Stair, show me how you fight.’'],
    wolf:'A stray mountain wolf slips out of the mist by the gate…'},
  // words for the screens of its power ladder
  ladder:{title:'Cultivation',hall:'Sect Hall',sit:'Meditate',sat:'You have meditated since your last trip.',msg:'You meditate.',ready:'Your qi is pressing on the wall. Sit. Face yourself.',next:'Next realm',peak:'At the Peak (layer 9)'},
  welcome:{label:'Start training',desc:'Elder Haneul waits at the Sect Hall. The mountain roads leave from the town gate; the Misty Stair is first.',
    go:'Walk to the Sect Hall in Cloud Gate to meet Elder Haneul, or take the mountain roads at the town gate.'}
};
