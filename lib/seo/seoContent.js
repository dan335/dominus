// Prose for every crawlable page, in one place.
//
// This is the single source of truth.  The same strings are rendered three ways:
//
//   server -> Showdown -> HTML -> data.dynamicBody   (crawlers)
//   client -> Showdown -> HTML -> Blaze SafeString   (humans, / and /guide)
//   server -> raw markdown                           (/llms-full.txt)
//
// Because everyone gets the same bytes there is no cloaking, and there is no
// second copy to keep in sync.
//
// {{placeholders}} are filled from _s / _gs(null, ...) by SEO.interp() so the
// numbers can never drift from actual game settings.  Placeholder names are
// defined in SEO.vars() in seoRender.js.
//
// The guide prose is lifted from packages/dominus-help/client/help_*.html.
// Markdown tables are avoided: the bundled Showdown is v0 and has no table
// support.
//
// On the wording: write the way a person explains their own game to a friend.
// Short sentences, concrete numbers, no sales talk.  Every claim here gets
// repeated by search snippets and AI assistants as fact, so if it can't be
// checked in the code or the settings, leave it out.

SEO.content = {};


// Questions people actually ask about a game like this before trying it.
// Shown on the home page, marked up as a FAQPage (seoJsonLd.js) and included
// in /llms-full.txt.  Answers are markdown and may use {{placeholders}}.
SEO.content.faq = [
  {
    q: 'Is Dominus free?',
    a: 'Yes. Making an account and joining games costs nothing. There is an optional pro account ' +
      'that removes ads, lets you join pro-only games and adds some conveniences, like more map ' +
      'markers and seeing how long ago other players were active. The store also sells a few ' +
      'cosmetic castle designs.'
  },
  {
    q: 'Is it pay to win?',
    a: 'No. Nothing you can buy makes your soldiers stronger, your income bigger or your armies ' +
      'faster.'
  },
  {
    q: 'How much time does it take?',
    a: 'A few minutes, a few times a day. In a regular game an army can take hours to reach its ' +
      'target, and staying logged in won\'t make it get there sooner. You give your orders and come ' +
      'back later.'
  },
  {
    q: 'How long does a game last?',
    a: 'Until someone wins. A regular game usually takes about a week, and nearly all of them are ' +
      'over within two. Speed games take a few days, and crazy fast games are usually over in a day.'
  },
  {
    q: 'How many people play in a game?',
    a: 'The map grows as people join, so the map itself never runs out of room. Some games set a ' +
      'player limit, and the game list shows it.'
  },
  {
    q: 'Do I need to download anything?',
    a: 'No. Dominus runs in your web browser. The map is laid out for a desktop or laptop screen.'
  },
  {
    q: 'What is it like?',
    a: 'Dominus started from two old favorites: Barren Realms Elite, a BBS door game, and Settlers ' +
      'of Catan, which is where the hex map and the resources come from. If you have played ' +
      'Neptune\'s Pride, the pace will feel familiar. If you have played Diplomacy, so will the ' +
      'deal-making.'
  },
  {
    q: 'Who makes it?',
    a: 'Daniel Phillips. He started it in March 2014 and the first public game ran that June. It is ' +
      'still being worked on. The source code is [on GitHub](https://github.com/dan335/dominus), ' +
      'and a few other people have contributed to it over the years.'
  }
];


// The FAQ as markdown, one heading per question.
SEO.faqMarkdown = function(faq) {
  return (faq || []).map(function(item) {
    return '#### ' + item.q + '\n\n' + item.a;
  }).join('\n\n');
};


SEO.content.home = {
  h1: 'Dominus',
  lead: 'A free multiplayer strategy game, played a few minutes at a time.',
  md: [
    'Take another player\'s castle and they become your vassal, along with everyone who was already',
    'beneath them. Keep going until the whole game answers to you, and you are the Dominus.',
    '',
    'Nothing happens quickly. An army can take hours to reach its target and income comes in',
    'every {{castleIncomeMins}} minutes, so you log in, give your orders and get on with your day. A lot',
    'of the game happens in chat: who to back, who to warn, and when to turn on your own lord.'
  ].join('\n'),
  sections: [
    {
      id: 'how-a-game-goes',
      title: 'How a game goes',
      md: [
        'Every game starts on a new hex map. You get one castle, which can never be destroyed, and',
        'some resources to spend.',
        '',
        'Early on you build villages to raise your income and hire soldiers to guard them. There are',
        'footmen, archers, pikemen, cavalry and catapults, and most have a bonus against one or two of',
        'the others, so what you send matters as much as how many.',
        '',
        'Sooner or later you march on someone\'s castle. Win and they become your vassal. You get a',
        'share of their income and they keep all of theirs, so losing your castle isn\'t the end. A',
        'vassal keeps playing, and can attack their own lord\'s castle to take their place.',
        '',
        'The map is also split into countries, each with a capital. Whoever holds a capital gets',
        '{{capitalVillagePct}}% of the income of every village in that country.',
        '',
        'Once one player has everyone else beneath them, a {{dominusHours}}-hour countdown starts. If',
        'nobody takes it from them before it runs out, they win. The final standings go into the',
        'results, and by then the next game is already open.'
      ].join('\n')
    },
    {
      id: 'faq',
      title: 'Common questions',
      md: SEO.faqMarkdown(SEO.content.faq)
    }
  ],
  links: [
    ['/games', 'See open games'],
    ['/guide', 'How to play'],
    ['/results', 'Past game results'],
    ['/rankings', 'Player rankings'],
    ['/presskit', 'Press kit']
  ]
};


SEO.content.guide = {
  h1: 'How to Play Dominus',
  lead: 'Everything you need for your first game.',
  md: [
    'You start with one castle and a bit of land around it. This guide covers what to do first, how',
    'resources and armies work, how battles are decided, and how the feudal tree decides who wins.',
    'The numbers are read from the game\'s own settings, so they are always current.'
  ].join('\n'),
  sections: [
    {
      id: 'objective',
      title: 'Game Objective',
      md: [
        'Become the Dominus to win the game.',
        '',
        '> **Dominus** /doˈ-mi-nus/: Latin for emperor, master or owner.',
        '',
        'To become the Dominus, everyone else in the game must be your vassal.',
        '',
        '> **Vassal** /va\'-səl/: A person in the past who received protection and land from a lord',
        '> in return for loyalty and service.',
        '',
        'To gain a vassal, attack someone\'s castle. If you win, you become their lord and they',
        'become your vassal. Lords receive extra income for having vassals.'
      ].join('\n')
    },
    {
      id: 'start',
      title: 'How to Start Playing',
      md: [
        'Dominus is a slow strategy game that doesn\'t take a lot of time to play. Give your armies',
        'their orders, then come back in a few hours to check on them.',
        '',
        'A regular game usually lasts about a week. When someone wins, the game ends and everyone',
        'can start again in a new game.',
        '',
        '#### Build a village',
        '',
        'When you start playing, focus on building up your income. The best way to do that early on',
        'is to build villages. A village collects resources from the ring of hexes around it.',
        'Villages are built using armies.',
        '',
        '* Find a good hex for your village. You can only build villages on grain hexes, the light',
        '  green ones. Look for a grain hex near your castle that is surrounded by hexes other than',
        '  grain.',
        '* Click on your castle.',
        '* Click the "Create Army" button.',
        '* Move one or more sliders to the right and click "Create Army". Cavalry are best for this,',
        '  because they are the fastest.',
        '* Click "Move Army" and click on the hex where you want to build your village.',
        '',
        'When your army gets there it will have a "Build Village" button. Click it to build your',
        'village.',
        '',
        '#### Next steps',
        '',
        'Keep building villages to raise your income. You can have up to {{maxVillages}} villages',
        'at a time. Hire soldiers to protect your castle and villages. Once you have an army, try',
        'attacking a capital or someone\'s castle.'
      ].join('\n')
    },
    {
      id: 'resources',
      title: 'Resources and the Market',
      md: [
        'There are six resources: grain, lumber, ore, wool, clay and glass. You spend them on',
        'soldiers and villages. Each hex on the map produces one of them.',
        '',
        '#### Collecting resources',
        '',
        'Resources are collected at your castle and your villages.',
        '',
        'Your castle collects {{castleGold}} gold and {{castleGrain}} of each resource. Every castle',
        'collects the same amount. Villages collect from the 6 hexes around them. Resources are',
        'collected every {{castleIncomeMins}} minutes.',
        '',
        'Villages collect from the hexes around them even if another building is on the hex, so it is',
        'fine to build villages next to each other or next to a castle, capital or another village.',
        '',
        '#### Large resource hexes',
        '',
        'Some hexes produce {{largeResourceMultiplier}}x the resources of a normal hex. You can spot',
        'them by the small buildings on them.',
        '',
        '#### The market',
        '',
        'The market is where you trade resources for gold and back. Prices go up and down with demand:',
        'if lots of people buy grain, grain gets more expensive. Selling to the market is taxed, and',
        'so is sending gold to a vassal. The game spends the taxes buying resources on the market,',
        'which keeps prices from sliding.'
      ].join('\n')
    },
    {
      id: 'castles',
      title: 'Castles',
      md: [
        'Your castle is the center of your kingdom. Everyone has exactly one, and it can\'t be destroyed.',
        '',
        'Castles are hard to take. They have a {{castleDefBonus}}x defense bonus.',
        '',
        'If you attack someone\'s castle and win, you become their lord and they become your vassal.',
        '',
        'If one of your armies stops on the same hex as your castle, it joins your castle\'s garrison.',
        '',
        'Castles produce {{castleGold}} gold and {{castleGrain}} of each resource, and collect vassal',
        'income, every {{castleIncomeMins}} minutes.'
      ].join('\n')
    },
    {
      id: 'villages',
      title: 'Villages',
      md: [
        'Villages give you resources. They collect from the 6 hexes around them every',
        '{{villageIncomeMins}} minutes. You can have up to {{maxVillages}} villages at a time.',
        '',
        'Building a village costs {{villageCost1}} of each resource. Level 1 villages can only hire',
        'archers. Upgrade them to hire more kinds of soldier.',
        '',
        'Upgrading a village to level 2 costs {{villageCost2}} of each resource. Level 2 villages can',
        'hire footmen, archers and pikemen.',
        '',
        'Upgrading a village to level 3 costs {{villageCost3}} of each resource. Level 3 villages can',
        'hire any kind of soldier.',
        '',
        'While a village is being upgraded it doesn\'t collect resources and can\'t hire soldiers.',
        '',
        'Villages have a {{villageDefBonus}}x defense bonus. If one of your armies stops on the same',
        'hex as your village, it joins the village\'s garrison.'
      ].join('\n')
    },
    {
      id: 'armies',
      title: 'Armies and Soldiers',
      md: [
        'Armies protect your buildings and win you vassals. There are five kinds of soldier.',
        '',
        '* **Footmen**: offense {{footmenOff}}, defense {{footmenDef}}, speed {{footmenSpeed}} hexes/hour.',
        '  Good all-around soldiers. Bonus against pikemen.',
        '* **Archers**: offense {{archersOff}}, defense {{archersDef}}, speed {{archersSpeed}} hexes/hour.',
        '  Good at defense. Bonus against footmen.',
        '* **Pikemen**: offense {{pikemenOff}}, defense {{pikemenDef}}, speed {{pikemenSpeed}} hexes/hour.',
        '  Good at defense. Bonus against cavalry.',
        '* **Cavalry**: offense {{cavalryOff}}, defense {{cavalryDef}}, speed {{cavalrySpeed}} hexes/hour.',
        '  Good at offense. Bonus against archers and footmen.',
        '* **Catapults**: offense {{catapultsOff}}, defense {{catapultsDef}}, speed {{catapultsSpeed}} hexes/hour.',
        '  Offense goes up to {{catapultBonus}} when attacking a castle, capital or village.',
        '',
        'If your army moves onto a hex with an enemy army, village or castle on it, it attacks.',
        '',
        '#### Bonuses',
        '',
        'Footmen get a bonus against pikemen. Archers get a bonus against footmen. Pikemen get a bonus',
        'against cavalry. Cavalry get a bonus against archers and footmen. Catapults get a bonus',
        'against buildings.',
        '',
        'When an archer fights a footman, the archer\'s bonus makes it {{unitBonus}}x as strong. For a',
        'whole army, the base power is multiplied by {{unitBonus}}, scaled by how much of the other',
        'army is made of soldiers you have a bonus against. The in-game calculator does this math for',
        'you.',
        '',
        '#### Speed',
        '',
        'Army speed is measured in hexes per hour, and an army moves at the speed of its slowest',
        'soldier. An army of cavalry travels {{cavalrySpeed}} hexes per hour, but an army of cavalry',
        'and footmen travels {{footmenSpeed}}.',
        '',
        '#### Ally bonuses',
        '',
        'Armies on the same hex as a vassal\'s castle or village get a {{castleAllyBonus}}x location bonus.'
      ].join('\n')
    },
    {
      id: 'capitals',
      title: 'Capitals',
      md: [
        'Capitals are another source of income.',
        '',
        'The map is divided into countries, and each country has one capital. To take a country, send',
        'an army to its capital. If an army is already there, they fight. If you win, you rule that',
        'country.',
        '',
        'Capitals are the one place where armies fight even if they are allies: any army on a capital',
        'will battle any other army there.',
        '',
        'The ruler of a country gets {{capitalVillagePct}}% of the income of every village in it,',
        'plus resources every {{castleIncomeMins}} minutes.',
        '',
        'A capital gives its ruler\'s armies a {{capitalBonus}}x location bonus.'
      ].join('\n')
    },
    {
      id: 'battles',
      title: 'Battles',
      md: [
        'When a unit is on the same hex as an enemy, they fight. Every {{battleMins}} minutes everyone',
        'in the battle loses soldiers. Losers lose {{powerLost}} power worth of soldiers, and winners',
        'lose {{winnerLossPct}}% of what the losers lose. Bigger armies and more people in a battle',
        'mean bigger losses.',
        '',
        '#### Attackers and defenders',
        '',
        'In a battle every unit is either an attacker or a defender. Buildings are always defenders.',
        'An army on the same hex as its own castle or village, or an ally\'s, is a defender. Otherwise',
        'the defender is whichever army got to the hex first.',
        '',
        '#### Power',
        '',
        'Each round, if your power plus your allies\' power is greater than your enemies\' combined',
        'power, you win that round. Defenders fight with their defense; attackers fight with their',
        'offense.',
        '',
        'Armies inside a castle get a {{castleDefBonus}}x bonus. Armies inside a village get a',
        '{{villageDefBonus}}x bonus. Armies on a vassal\'s castle or village get a {{castleAllyBonus}}x',
        'bonus, and so do armies on the same hex as their own castle or village but outside it.',
        '',
        '#### Who gets the castle',
        '',
        'Several armies can attack a castle at once. If they win, the castle goes to whichever of them',
        'got there first and is still alive.'
      ].join('\n')
    },
    {
      id: 'tree',
      title: 'Vassals, Lords and Kings',
      md: [
        'If you attack someone\'s castle and win, you become their lord and they become your vassal.',
        '',
        'Lords receive {{percentToLords}}% of their vassals\' income. If a vassal has more than 5 people',
        'above them, each lord gets {{maxToLords}}% of the vassal\'s income divided by the number of',
        'lords that vassal has.',
        '',
        'Vassals don\'t lose what their lords receive. If someone takes your castle and becomes your',
        'lord, your income stays the same.',
        '',
        'You can send gold or soldiers to your vassals, but not to enemies or to anyone above you in',
        'the tree. Gold transfers and soldiers bought for vassals are public: everyone sees them in the',
        'global alerts panel.',
        '',
        'If you have no lord, you are a king. If you have a lord and you take their castle, their lord',
        'becomes your lord. If you take your king\'s castle, they become your vassal and you become the',
        'king.',
        '',
        'You can\'t attack anyone below you in the tree. You can attack the castles of people above',
        'you, but not their armies or villages.'
      ].join('\n')
    },
    {
      id: 'colors',
      title: 'Unit Colors',
      md: [
        'The color of a unit\'s flag or square shows how it relates to you.',
        '',
        '* **Green**: your own units.',
        '* **Red**: enemies. Solid red means a different king from yours. Red and light red means the',
        '  same king but a different branch of the tree. Take these players\' castles to gain vassals.',
        '* **Blue and purple**: people above you in the tree. Purple is your king. You can attack',
        '  their castles but not their armies or villages.',
        '* **Yellow and orange**: people below you in the tree. You can\'t attack them.'
      ].join('\n')
    },
    {
      id: 'winning',
      title: 'Winning the Game',
      md: [
        'When someone becomes the Dominus, a {{dominusHours}}-hour countdown starts. If nobody else',
        'becomes the Dominus before it ends, the last player to be the Dominus wins. If someone new',
        'becomes the Dominus, the countdown starts over. It is shown in a panel at the top right of the',
        'screen.',
        '',
        'While you are the Dominus your armies can attack anyone else\'s armies, but not their villages',
        'or castles.',
        '',
        'After someone wins, the game ends and is deleted a few days later. The results stay on the',
        'results page. You can join a new game from the game list.'
      ].join('\n')
    },
    {
      id: 'accounts',
      title: 'Accounts and Duplicate Accounts',
      md: [
        'Duplicate accounts are not allowed. If you want to start over with a new account, delete',
        'your current one first.',
        '',
        'To leave a single game, open the settings panel with the wrench on the left side of the',
        'screen and click "Delete Account". To delete your whole account, use the Settings link at',
        'the top right of the screen.',
        '',
        'If you sign up with a password you need to verify your email before joining a game. Google',
        'and Facebook logins don\'t need it.'
      ].join('\n')
    },
    {
      id: 'strategy',
      title: 'Strategy Tips',
      md: [
        '* When you gain a vassal, it is usually worth parking an army on their castle so an enemy',
        '  can\'t steal them.',
        '* Losing your castle isn\'t always bad. A lord gives you protection and an ally, and can send',
        '  you soldiers or gold.',
        '* Combine your armies when you fight. Every army in a battle takes losses, so two armies in',
        '  the same battle lose twice as many soldiers as one.'
      ].join('\n')
    }
  ],
  links: [
    ['/games', 'Join a game'],
    ['/results', 'Past game results'],
    ['/rankings', 'Player rankings'],
    ['/', 'Home']
  ]
};


SEO.content.games = {
  h1: 'Dominus Game List',
  lead: 'Games about to start, and games already under way.',
  md: [
    'Each game has its own map and its own players. You can join a game that is already running,',
    'right up until someone becomes the Dominus. Then sign-ups close and the next game opens.',
    '',
    'Regular games suit people who check in a few times a day and usually last about a week.',
    'Relaxed games move at half that speed. Speed and crazy fast games use the same rules but run',
    'many times faster: a crazy fast game is usually over in a day. Pro games are',
    'open only to players with a pro account. King of the hill games have a single country, so',
    'there is only one capital to fight over.',
    '',
    'Joining is free. Sign up for a game that hasn\'t started and you\'ll get an email when it does.'
  ].join('\n'),
  links: [
    ['/guide', 'How to play'],
    ['/results', 'Past game results'],
    ['/createaccount', 'Create a free account'],
    ['/', 'Home']
  ]
};


SEO.content.results = {
  h1: 'Dominus Game Results',
  lead: 'Who won, and where everyone else finished.',
  md: [
    'Every finished game of Dominus is kept here: who won, how many people played, how long it',
    'lasted, and the final standings by vassals and by income.',
    '',
    'A game is won by the player who gets everyone else beneath them in the feudal tree, as',
    'vassals or vassals of vassals, and stays there until the countdown runs out.'
  ].join('\n'),
  links: [
    ['/rankings', 'Player rankings'],
    ['/games', 'Join a game'],
    ['/guide', 'How to play'],
    ['/', 'Home']
  ]
};


SEO.content.rankings = {
  h1: 'Dominus Player Rankings',
  lead: 'The best players across every finished game.',
  md: [
    'Rankings add up points from every finished game a player has been in. A win is worth',
    '{{pointsForWinning}} points. Players also score for where they finished in the final standings',
    'by vassals and by income, with extra points for making the top ten, top five, top three, second',
    'and first. Steady finishes near the top add up, but no single placement is worth as much as a',
    'win.',
    '',
    'Pro games are ranked separately. Crazy fast games don\'t count toward either ranking.'
  ].join('\n'),
  links: [
    ['/results', 'Past game results'],
    ['/games', 'Join a game'],
    ['/guide', 'How to play'],
    ['/', 'Home']
  ]
};


SEO.content.presskit = {
  h1: 'Dominus Press Kit',
  lead: 'Facts, history, logos and screenshots.',
  md: [
    '* **Developer:** Daniel Phillips',
    '* **Platform:** Web browser',
    '* **Price:** Free. Optional pro account and cosmetic upgrades that don\'t affect gameplay.',
    '* **First public game:** June 7, 2014',
    '* **Contact:** dan@dominusgame.net',
    '',
    '#### About the game',
    '',
    'Dominus is a multiplayer strategy game that runs in a web browser. Players grow by taking each',
    'other\'s castles. Take someone\'s castle and they become your vassal and send you part of their',
    'income. A player with everyone in the game beneath them, as vassals or vassals of vassals, is',
    'the Dominus, and wins by holding that position until a countdown runs out.',
    '',
    'It is slow on purpose. Armies can take hours to get where they are going and resources come in',
    'over time, so a player can keep up by checking in a few times a day. There is no fixed number',
    'of players: the map grows as people join.',
    '',
    '#### History',
    '',
    'Development started on March 23, 2014. The goal was a multiplayer strategy game that didn\'t',
    'take up a lot of time. It drew on Barren Realms Elite, an old BBS door game, and on Settlers of',
    'Catan. The first public game started on June 7, 2014, and the game has been running and getting',
    'updates since. It is built with Meteor, and the source code is public on',
    '[GitHub](https://github.com/dan335/dominus).'
  ].join('\n'),
  links: [
    ['/', 'Home'],
    ['/guide', 'How to play'],
    ['/games', 'Join a game']
  ]
};


SEO.content.privacy = {
  h1: 'Privacy Policy',
  lead: 'What Dominus collects about you, and what it does with it.',
  md: 'The full privacy policy for Dominus is on this page.',
  links: [['/terms', 'Terms of Service'], ['/', 'Home']]
};


SEO.content.terms = {
  h1: 'Terms of Service',
  lead: 'The terms for playing Dominus.',
  md: 'The full terms of service for Dominus are on this page.',
  links: [['/privacy', 'Privacy Policy'], ['/', 'Home']]
};


SEO.content.auth = {
  h1: 'Dominus',
  lead: 'A free multiplayer strategy game, played a few minutes at a time.',
  md: [
    'Take castles, gain vassals and climb the feudal tree to become the Dominus. Accounts are free.'
  ].join('\n'),
  links: [
    ['/', 'Home'],
    ['/guide', 'How to play'],
    ['/games', 'See open games']
  ]
};


SEO.content.notFound = {
  h1: 'Page Not Found',
  lead: 'There\'s nothing at this address.',
  md: 'The link may be old, or the address may have a typo in it. These pages do exist:',
  links: [
    ['/', 'Home'],
    ['/games', 'Game list'],
    ['/guide', 'How to play'],
    ['/results', 'Past game results'],
    ['/rankings', 'Player rankings']
  ]
};


// content key -> canonical path, used by llms-full.txt
SEO.pathForContent = function(key) {
  var map = {
    home: '/',
    guide: '/guide',
    games: '/games',
    results: '/results',
    rankings: '/rankings',
    presskit: '/presskit',
    privacy: '/privacy',
    terms: '/terms'
  };
  return map[key] || '/';
};
