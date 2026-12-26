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
