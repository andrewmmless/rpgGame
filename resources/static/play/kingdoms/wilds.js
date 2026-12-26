// The Wilds (third kingdom). Hidden from players while it is built: its homeland card shows only on /play/?wilds.
// Every picture here is a stand-in borrowed from the other kingdoms until the Wilds has its own art.
KINGDOM_UI.wilds={
  hidden:true, name:'The Wilds', arrive:'Elderlodge', enter:'Walk to Elderlodge →', village:'elderlodge',
  card:{tag:'Hunters and beasts',desc:'A companion at your side, great hunts, and a Rot in the old forest.',colour:0xb6c77a},
  classes:{WARRIOR:'Warden',MAGE:'Beastmaster',CLERIC:'Shaman',ROGUE:'Hunter'},
  pathText:{WARRIOR:'Staff, roots and thorns.',MAGE:'Fights as one with the beast.',CLERIC:'Spirits and storm.',ROGUE:'Bow, knife and weak spots.'},
  heroes:{WARRIOR:'holy-knight',MAGE:'flamebinder',CLERIC:'priest',ROGUE:'inquisitor'},
  intro:{bg:'bg-whispering-woods',npc:'villager-old-woman',portrait:'villager-old-woman',speaker:'Lodge Mother Wren',loud:[],
    lines:n=>['The Wilds. Lodges under old trees, and beasts that used to keep to themselves.',
      'Wren: ‘'+n+', is it? Sit a moment. The fire is for everyone.’',
      'Wren: ‘Something is wrong in the old forest. Beasts come to our doors with black on their mouths.’',
      'Wren: ‘Before you carry our stores through that, show me how you fight.’'],
    wolf:'A thin grey wolf steps out of the ferns, black sap on its muzzle…'},
  ladder:{title:'Seasons',hall:'Lodge House',sit:'Sit by the fire',sat:'You have sat by the fire since your last trip.',msg:'You sit by the fire.',ready:'The wood has gone quiet. The Pale Stag is waiting for you.',next:'Next Season',peak:'At the ninth Ring'},
  welcome:{label:'Start hunting',desc:'Lodge Mother Wren waits in the lodge house. The roads leave from the gate at Elderlodge.',
    go:'Speak to Lodge Mother Wren in Elderlodge, or take the roads at its gate.'}
};
VILLAGES.elderlodge={name:'Elderlodge',sub:'The long lodge under the old trees',region:'MOSSFALL_WOOD',pos:[50,50],tint:0xc4d8b4,trees:.14,roof:'red',dusk:.15,
  inn:{label:'The Fire Hall',who:'Hearthkeeper Maud',line:'Sit. The stew is hot and the fire has not gone out in forty winters.'},
  shop:{label:'Tannery and Stores',who:'Tanner Bro',line:'Hide, twine, a potion or two. Nothing here was snared.'},
  elder:{label:'Lodge House',who:'Lodge Mother Wren',line:'The wood feeds us and we keep it. This year it is asking for help.'},
  folk:[['Tracker Rook',['Wire on every bend. Somebody is selling our beasts over the border.','Walk soft. The ferns carry sound.']],
    ['Herbalist Fen',['I have dried every leaf I own. None of them answers the Rot yet.','Do not drink from a grey pool.']],
    ['Old Hunter Bram',['I hunted Mossback as a boy. He let me think I was hunting him.','Thank the beast. Even the small ones.']]],
  secrets:[['A carved post','Names of hunters, and beside each the name of the beast that walked with them.'],['A sealed honey jar','For a wounded traveller, says the lid. It has been refilled many times.'],['An old snare','Rusted shut, hung high on the wall where everyone must see it.']]};
// Camps and sights outside Elderlodge, in sketch columns and rows (negative rows are north of the old edge).
const WILD_CAMPS=[
  {vid:'longgrass',label:'Longgrass Camp',region:'Windsea Plains',area:'WINDSEA_PLAINS',at:[66,-46],from:'elderlodge',shelter:'landmark-waystation',look:'villager-farmer',keeper:'Herder Sill',
    blurb:'Tall grass, raider smoke and hooves in the distance.',lines:['When the grass lies flat, lie down with it. The herd is coming.','The raiders took nine wagons this spring. They have learned our bells.']},
  {vid:'snowline',label:'Snowline Camp',region:'Whitepine Taiga',area:'WHITEPINE_TAIGA',at:[338,-58],from:'elderlodge',shelter:'landmark-hermit-hut',look:'villager-old-woman',keeper:'Trapper Ysolde',
    blurb:'Deep snow and white pines. Keep moving or keep a fire.',lines:['I pulled up every trap I own. Nothing up here is healthy enough to eat.','The pale cat sees you first. Always. Be polite about it.']},
  {vid:'lastfire',label:'Last Fire',region:'The Heartwood',area:'HEARTWOOD',at:[520,-44],from:'snowline',shelter:'landmark-watchtower-ruin',look:'villager-guard',keeper:'Warden Hale',
    blurb:'No birds past this point. Burn what the Rot has touched.',lines:['We light it at dusk so the others know the line still holds.','The trees moved last night. Only a little. Toward us.']}];
const WILD_LANDMARKS=[
  ['w-stones',28,-66,'landmark-standing-stones',120,'The Tide Stones','Seven stones face the sea. Herders lay the first wool of the year here and never say for whom.'],
  ['w-wreck',92,-24,'landmark-caravan-camp',104,'A burned wagon ring','Raiders came at night. The wheels are ash, but someone has already planted barley inside the ring.'],
  ['w-cairn',40,-22,'landmark-lone-shrine',90,'The Mare\u2019s Cairn','A shrine to a horse who brought eleven children home through a storm. Fresh apples every week.'],
  ['w-hide',142,-70,'landmark-hermit-hut',96,'A hunter\u2019s hide','A shelf of carved animals, one for each that was spared. The shelf is nearly full.'],
  ['w-snare',214,-30,'landmark-bandit-camp',104,'The poachers\u2019 camp','Cages, wire and a ledger with a Cindergard merchant\u2019s mark. Every cage door has been broken from outside.'],
  ['w-antler',206,-74,'landmark-lone-shrine',90,'The Antler Shrine','Shed antlers, woven into an arch. Hunters pass under it before a great hunt and say nothing until they return.'],
  ['w-tower',292,-28,'landmark-watchtower-ruin',120,'The Snowline Tower','Built to watch for armies. For a hundred years it has only counted geese.'],
  ['w-den',388,-74,'bldg-cave-mouth',104,'An empty den','Warm not long ago. The claw marks lead out, away from the old forest, and do not come back.'],
  ['w-ring',402,-28,'landmark-standing-stones',116,'The Listening Ring','Stand in the middle and the wind stops. A shaman sat here a whole winter to hear one answer.'],
  ['w-camp',474,-74,'landmark-bandit-camp',104,'A camp of ash','Tents of the first wardens to meet the Rot. Their names are cut in the tree above, and someone keeps the cuts clean.'],
  ['w-pass',590,-62,'landmark-mountain-pass',130,'The Closed Pass','Fallen trees, laid too neatly to be a storm. The forest did not want this way used.'],
  ['w-root',632,-30,'landmark-lone-shrine',92,'The Root Shrine','One green shoot in a ring of black ones. The wardens take turns standing beside it.']];
