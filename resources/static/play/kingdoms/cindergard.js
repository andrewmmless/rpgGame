// Cindergard client content: villager echoes, survey sites and villages. A new kingdom adds a file like this.
// Part of the 2D client: plain scripts loaded in order by index.html, sharing globals. boot.js starts the game.
// ---------- Echoes: what you did shows up in the towns ----------
// Each entry: [flag test, who, line]. "+Name" entries add a new resident with that line.
const has=f=>(game.claimed||[]).includes(f),choiceIs=c=>has('story:verdict:'+c),cleared=a=>(game.cleared||[]).includes(a);
const ECHOES={
  capital:[
    [()=>choiceIs('reveal'),'Old Wick','The inquiry posts new names on the barracks door every morning. Half the old houses have locked their gates.'],
    [()=>choiceIs('protect'),'Old Wick','Sealed letters, late riders at the barracks. Something is being kept quiet. You would know, would you not?'],
    [()=>has('story:verdict:reveal')||has('story:verdict:protect'),'+Cedric Ashford',()=>has('rival:won:3')?'I have no house now, only the company. It is lighter than I expected.':choiceIs('reveal')?'My father\u2019s seal is in the inquiry\u2019s hands. I gave it to them myself.':'You kept the order sealed. I will not waste the time you bought me.'],
    [()=>cleared('WHISPERING_WOODS'),'Tilda','The grain wagons come through again. Bread is half the price it was in spring.'],
    [()=>cleared('DRAGONS_SPIRE'),'Mira','Dragonbane! The children made a paper dragon and made me lose to it, twice.'],
    [()=>cleared('DRAGONS_SPIRE'),'Sister Oona',()=>'The Lantern burns for the living now, not for the missing. Thank you, '+(game.player.name||'friend')+'.']],
  hearthglen:[
    [()=>has('route:clear:0'),'Farmer Brisk','The wagons came through! Odo has flour again, and so do I.'],
    [()=>choiceIs('reveal'),'Farmer Brisk','A crier read the Ashford seal aloud in the square. Folk here cheered louder than at harvest.'],
    [()=>choiceIs('protect'),'Farmer Brisk','Strange. Not one word about that noble seal you found. Quiet as a grave.'],
    [()=>has('side:done:lost_patrol'),'+Watchman Edda','Dunmore says you carried our badges home. Edda Vane, Cindergard Watch. I want my coat back from that scarecrow.'],
    [()=>cleared('WHISPERING_WOODS'),'+Returned watchman','The signal fires burn on the Hollow Reach again. I lit the first one myself.']],
  stonefang:[
    [()=>has('side:done:night_shift'),'+Young Ash Tolliver','Mum keeps wrapping me in that blanket. I am nineteen. Thank you for bringing our tags up.'],
    [()=>has('side:done:drums_deep'),'Miner Hale','The drums are quiet. First full night of sleep in a month.'],
    [()=>choiceIs('reveal'),'Miner Hale','We will testify, every one of us. Let them hear it in the open court.'],
    [()=>choiceIs('protect'),'Miner Hale','Rowan says to keep quiet about the order. I do not like secrets, but I trust you.'],
    [()=>cleared('STONEFANG_CAVES'),'Tuck the Runner','The whole mountain road is open. I run twice the messages for the same pay. Worth it.']],
  lanternfall:[
    [()=>has('side:done:lantern_names'),'+A lantern spirit','My name is written on my lamp now. I can rest when I choose.'],
    [()=>has('side:done:quiet_dead'),'Whispering Ned','The restless ones are quiet. They only wanted someone to listen, and you did.'],
    [()=>cleared('FORGOTTEN_RUINS'),'Whispering Ned','The bells agree now. All of them. Midnight is midnight again.']],
  ashwatch:[
    [()=>has('side:done:wishing_stones'),'+Refugee child','Tam found my stone! It had my name on it and everything.'],
    [()=>cleared('DRAGONS_SPIRE'),'Veteran Kol','Ashwing is gone and the stair is quiet. I might climb it again, just to look.'],
    [()=>cleared('DRAGONS_SPIRE'),'Refugee Tam','Some of us walk home tomorrow. Emberwick first, if the road holds. It will.']]
};
const introKey=()=>'wf-intro-'+(game.player.name||'x');
const echoesFor=scope=>(ECHOES[scope]||[]).filter(e=>{try{return e[0]();}catch(x){return false;}}).map(e=>[e[1],typeof e[2]==='function'?e[2]():e[2]]);
const echoLines=(scope,name)=>echoesFor(scope).filter(e=>e[0]===name).map(e=>e[1]).reverse();
const echoFolk=scope=>{const m=new Map();echoesFor(scope).filter(e=>e[0].startsWith('+')).forEach(e=>{const n=e[0].slice(1);m.set(n,[...(m.get(n)||[]),e[1]]);});return [...m].map(([n,l])=>[n,l]);};

const SURVEY_SITES=[
  ['northwatch',.34,.13,'Northwatch Signal Tower','watch','Three braziers once passed warnings from Stonefang to the capital. The middle brazier still holds fresh pine pitch.'],
  ['limekilns',.71,.15,'Whitechalk Limekilns','kiln','The masons fed limestone into these kilns to make mortar for Cindergard. A tally scratched into the wall counts forty cartloads.'],
  ['widow-wood',.12,.40,'Woodcutters’ Winter Camp','camp','The cutters stacked wood here before the first frost. Their shelter faces away from the wind, toward Emberwick.'],
  ['royal-orchard',.37,.47,'Crown Orchard','orchard','Old grafting tags mark the pear trees. The finest fruit went to the palace and the windfalls went into cider at Emberwick.'],
  ['reed-station',.64,.57,'South Road Courier Station','camp','Couriers changed horses here before riding east. A worn peg still holds the board for messages that could wait until morning.'],
  ['silt-chapel',.24,.75,'Chapel of the High Water','shrine','The chapel steps stand above the spring floods. Reed cutters still leave a lamp here to guide boats home at dusk.'],
  ['fallen-aqueduct',.46,.73,'Broken Aqueduct','ruin','Water once ran from the foothills to the royal gardens. The broken arches now shelter swallows and shepherds.'],
  ['eel-weir',.72,.83,'Eel Weir','weir','The willow traps funnel eels into baskets. The catch helped feed the capital through the last winter siege.'],
  ['ember-yard',.93,.73,'Emberbreak Watch Yard','watch','Ashwatch keeps a second watch here when the wind comes from the Spire. The braziers stand in stone trays so a stray ember cannot reach the grass.']
];

const VILLAGES={
  hearthglen:{name:'Emberwick',sub:'The farm village the road forgot',region:'WHISPERING_WOODS',pos:[30,40],tint:null,trees:.12,roof:'red',dusk:.2,
    inn:{label:'The Wheatsheaf',who:'Hana, innkeeper',line:'Plain beds, hot stew, and a door that locks. After the wagons stopped coming, we kept the lamp lit anyway.'},
    shop:{label:'Emberwick Stores',who:'Odo, grocer',line:'Mostly turnips these days, but I keep a few potions under the counter for the brave.'},
    elder:{label:'Elder Marl',who:'Marl, village elder',line:'Our granaries are half empty and the wolves grow bold. Clear the Timberline road and Emberwick will remember you.'},
    folk:[['Farmer Brisk',['Wheat does not grow itself and, lately, neither do wagons arrive.','Tessa Reed passes through now and then. She says the fires on the Hollow Reach went dark.']],['Little Pip',['I found a feather that glows! Do not tell the elder.','Are you a hero? Heroes should have bigger hats.']],['Wren the Shepherd',['My flock will not graze near the Blighted Grove. Sheep know.','Nights are loud now. Howling, then quiet. The quiet is worse.']],['Old Dunmore',['I was a Cindergard watchman once. The ward hummed like a kettle back then.','It hums lower now. Listen at the standing stone, if you dare.']]],
    secrets:[['The scarecrow','Its coat is a Cindergard Watch jacket. A name is stitched inside: Edda Vane.'],['The village well','A rope hangs down into the dark. Far below, something taps back.'],['A buried lunchbox','Inside: a medal, a ribbon, and a note reading "For the one who comes back."']]},
  stonefang:{name:'Stonefang Camp',sub:'Lamps at the mouth of the mountain',region:'STONEFANG_CAVES',pos:[58,30],tint:0xcdb596,trees:.03,roof:'grey',dusk:.3,
    inn:{label:'The Lantern Shift',who:'Bryn, camp cook',line:'Hot iron-pot stew for the shift. Sleep light; the mountain talks at night.'},
    shop:{label:'Quartermaster',who:'Dag, quartermaster',line:'Picks, rope and potions. We rationed everything after the tunnels were sealed.'},
    elder:{label:'Keeper Rowan',who:'Rowan Flint',line:'My people are still below. Bring them out and I will tell you who sealed the tunnels.'},
    folk:[['Miner Hale',['The drums below are not orcs at play. They are signals.','We never sealed the lower shafts. We were told to.']],['Tuck the Runner',['I carry messages between the lamps. Fast legs, slow pay.','The Deep Shaft lift is held by something big.']],['Mother Tolliver',['My boy went down with the night shift. Bring him a blanket if you see him.','You look like you could use soup. Everyone could.']],['Sapper Orla',['I count cracks in the ceiling for a living. Today: seventeen new.','Stay off the ladders at the Fracture.']]],
    secrets:[['A cracked lamp','Engraved: "Light the way down. Someone will want to climb back." Rowan keeps this one.'],['An ore cart','A child hid in here once during a collapse. The chalk marks of a counting game remain.'],['The tally wall','Names, hundreds, each with a scratch. Some scratches are fresh.']]},
  lanternfall:{name:'Lanternfall',sub:'Where the ghosts keep the lamps lit',region:'FORGOTTEN_RUINS',pos:[72,43],tint:0x93a3c9,trees:.05,roof:'grey',dusk:.45,
    inn:{label:'The Quiet Room',who:'Mistress Vael, caretaker',line:'Beds are made fresh each dusk. No one remembers making them. Sleep well.'},
    shop:{label:'The Ember Cart',who:'Corwin, peddler',line:'I sell to the living and, once, to a lantern that paid in old coin. Potions are fresh.'},
    elder:{label:'The Archivist',who:'Isolde, archivist',line:'The Archive holds the kingdom oaths. Read the pact, and the Order will not like what you learn.'},
    folk:[['Whispering Ned',['They do not mean harm. They only want someone to listen.','Count the bells at midnight. They never agree.']],['Lady Orsolya',['I was nobody important in life. In death I sort the lamp oil.','You walk like someone in a hurry. Do not.']],['Tamsin the Student',['I copy faded oaths into a notebook. The ink is wrong, always wrong.','The Sunken Hall hums if you press an ear to the floor.']],['Boy with a lantern',['Mine does not need oil. Do not ask why.','Follow the blue ones. Avoid the green.']]],
    secrets:[['A stopped clock','Its hands read the hour the ward first flickered. Someone wound it again anyway.'],['A lantern with no flame','Warm to the touch. A voice, very faint: "Thank you for staying."'],['The oath stone','"We swear to hold the boundary." Below, in newer cuts: "and to tell the truth."']]},
  ashwatch:{name:'Ashwatch',sub:'A camp at the foot of the Spire',region:'DRAGONS_SPIRE',pos:[79,63],tint:0xa89690,trees:.02,roof:'red',dusk:.4,
    inn:{label:'The Last Hearth',who:'Greta, camp mother',line:'Everyone here lost something. We share what is left, and the fire.'},
    shop:{label:'Salvage Stall',who:'Jory, salvager',line:'Scraps of the old world, a few potions, and a hat I will not sell.'},
    elder:{label:'Captain Elin',who:'Elin Ward',line:'We hold this camp because no one else will. When you climb, remember who is waiting below.'},
    folk:[['Refugee Tam',['We walked three days from Emberwick. The road was cold, then ash.','The dragon does not hunt us. It watches. That is its own kind of fear.']],['Ash Nurse Dree',['I heal burns that do not burn. Ask no more.','Rest. The Spire will still be there.']],['Veteran Kol',['I climbed the stair once. It is broken above the second ledge.','Ashwing keeps a promise nobody else remembers.']],['Child with a drawing',['That is you! And that is a dragon. It is smiling.','I made it for luck.']]],
    secrets:[['A burned banner','The Cindergard sigil, half melted. Beneath it, an older mark: two hands clasped.'],['The wishing stones','Piled by those who left. Each has a name scratched on the underside.'],['A scorched ledger','Supply counts in two hands. The second hand adds: "We will not run out. We will not."']]},
  saltreach:{name:'Saltreach',sub:'A port at the edge of the known world',region:'STONEFANG_CAVES',pos:[62,70],tint:0xe2d4a4,trees:.04,roof:'redgrey',dusk:.15,
    inn:{label:'The Gull and Anchor',who:'Pike, landlord',line:'Salt on the sheets and a story in every cup. Beds are free for those with the Ward seal.'},
    shop:{label:'Harbour Chandlery',who:'Mags, chandler',line:'Rope, tar, tonics. Ships come in from beyond the mountains, though fewer each season.'},
    elder:{label:'Harbourmaster',who:'Harbourmaster Quill',line:'Beyond the sea there are other kingdoms. For now, the harbour waits for the Ash to settle.'},
    folk:[['Sailor Neve',['We sail when the ward flickers. The sea feels the pulse.','I have seen towers on the horizon. Not ours.']],['Net-mender Olo',['The catch is thin and strange: fish with ember eyes.','Do not drink from the east pier.']],['Gull Mother',['She is a gull, but she runs this harbour. Argue and see.','She stole my sandwich.']],['Ship boy Cam',['Someday I will sail past the edge of the map!','Captain says the edge is just fog. I say it is a door.']]],
    secrets:[['A message in a bottle','"Is anyone still there? We saw your lights go out." No signature.'],['An anchor with a name','Carved: "Wayfarer". The chain leads into deep water.'],['The tide chart','Marked in red: the day the sea stopped obeying the moon.']]}
};

// ---------- How the screens show this kingdom ----------
KINGDOM_UI.cindergard={
  name:'Cindergard', arrive:'Cindergard', enter:'Enter Cindergard →',
  card:{tag:'The Holy Kingdom',desc:'Knights, saints and a dragon. Story routes, bosses and gear.',colour:0x8fbf9f},
  classes:{WARRIOR:'Holy Knight',MAGE:'Flamebinder',CLERIC:'Priest',ROGUE:'Inquisitor'}, pathText:{},
  heroes:{WARRIOR:'holy-knight',MAGE:'flamebinder',CLERIC:'priest',ROGUE:'inquisitor'},
  intro:{bg:'bg-crown-district',npc:'npc-captain-elin',portrait:'portrait-captain-elin',speaker:'Captain Elin',loud:['portrait-captain-elin-2'],
    lines:n=>['Cindergard. The boundary wards are failing, and the roads have gone quiet.',
      'Elin: ‘You are '+n+'? Captain Elin Ward, frontier company. Welcome to the King\u2019s Gate.’',
      'Elin: ‘Grain wagons are stranded on Old Timberline. A watch has gone silent. Someone took the ward-stones.’',
      'Elin: ‘I need people who come back. Before I hand you a commission, show me how you fight.’'],
    wolf:'A stray wolf slinks out of the trees by the gate…'},
  welcome:{label:'Start the story',desc:'Enter Cindergard and report to Captain Elin at the barracks for your first commission.'}
};
