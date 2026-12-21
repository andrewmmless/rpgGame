// The Nine Peaks client content: the Cloud Gate village (hub of the Cloudfoot Valley home region).
// Part of the 2D client: plain scripts loaded in order by index.html, sharing globals. boot.js starts the game.
TOWNS.cloudgate={
  name:'Cloud Gate', size:[96,72], square:[48,38], streets:[15,48,79], lanes:[14,38,58],
  ground:'#6f8a6a', road:'#bdb6a4', roof:'#2f5d50', wall:'#eadfc4', trim:'#c8452f',
  river:[24,3], gateName:'Mountain roads', wards:[['Gate Square',48,38],['Sect Stair',48,14],['Herb Terraces',15,38],['Training Yard',79,38]],
  secrets:[[15,58],[79,14],[48,14]]
};
VILLAGES.cloudgate={name:'Cloud Gate',sub:'A village at the foot of the Nine Peaks',region:'CLOUDFOOT_VALLEY',pos:[50,50],tint:0xd8e4d0,trees:.06,roof:'teal',dusk:.1,
  inn:{label:'Plum Rain Teahouse',who:'Granny Sook, teahouse keeper',line:'Tea, rice and a quiet corner to sit with your breath. Disciples meditate upstairs; the floor is worn smooth.'},
  shop:{label:'Herb and Iron',who:'Merchant Dal',line:'Pills, bandages, a decent saber. Everything a disciple can afford, which is not much.'},
  elder:{label:'Sect Hall',who:'Elder Haneul',line:'Talent is a rumour. Breath, discipline and stubbornness are real. Show me which you have.'},
  folk:[['Senior Sister Yeon',['If you are going to get lost in the Bamboo Sea, at least do it quietly.','Elder Haneul shouts at disciples he likes. You will get used to it.']],
        ['Porter Gu',['Three hundred steps on the Misty Stair. I count them every morning. Some days there are more.','The Black Wind takes a sack of rice for every ten we carry.']],
        ['Little Dok',['When I grow up I am going to be First-rate! Maybe Peak!','Can you do the thing where you jump really high? Nobody here does the thing.']],
        ['Wandering Swordsman',['I walked here from the west. Holy knights, dragons, a queen. Here they just want to fight the mountain.','Every realm wall feels like the last one. None of them are.']]],
  secrets:[['A cracked training post','Thousands of palm prints, one on top of another. The newest one is small, a child\'s.'],['The stair\'s three hundred and first step','A step that is not on any count. Someone has carved a crane into it.'],['An old master\'s tea bowl','Left on the Sect Stair with tea still in it. It is warm.']]};
