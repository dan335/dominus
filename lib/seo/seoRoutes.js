// Route -> metadata table.  Shared by the server boilerplate hook (which uses it
// to build <head> and the crawlable body) and the client autorun (which uses it
// to keep the title and canonical correct across SPA navigation).
//
// Ordered array, first match wins.  Exact `path` matches are checked in the same
// pass as `re` regex matches, so keep specific entries above general ones.
//
// robots:
//   'index'          - index, follow
//   'noindex-follow' - crawl it, don't index it (thin or auth pages)
//   'noindex'        - noindex, nofollow (private / gated)
//
// dynamic:     key into SEO.dynamic (server only) that enriches the meta and
//              renders the route's data into the crawlable block
// waitForData: the client keeps the crawlable block until its subscriptions
//              are ready (client/seo/seoClient.js)

SEO.DEFAULT_DESC = 'Take castles, make their owners your vassals and climb the feudal tree until ' +
  'the whole game answers to you. Free, in your browser, a few minutes a day.';


SEO.routes = [

  // ---- public, indexable --------------------------------------------------

  { path: '/', name: 'landing', viewport: 'site', robots: 'index',
    jsonld: ['org', 'website', 'game', 'faq'], body: 'home',
    title: 'Dominus - Free Browser Strategy Game of Castles and Vassals',
    description: SEO.DEFAULT_DESC },

  { path: '/guide', name: 'guide', viewport: 'site', robots: 'index',
    jsonld: ['howto', 'crumb'], body: 'guide', image: SEO.OG_IMAGE_ALT,
    crumb: [['/', 'Dominus'], [null, 'How to Play']],
    title: 'How to Play Dominus: A Beginner’s Guide',
    description: 'Your first village, hiring and moving armies, how battles are decided, capitals, vassals and how to win. The numbers come straight from the game.' },

  { path: '/games', name: 'landingGames', viewport: 'site', robots: 'index',
    jsonld: ['crumb'], body: 'games', dynamic: 'games', waitForData: true,
    crumb: [['/', 'Dominus'], [null, 'Game List']],
    title: 'Open Games: Join a Game of Dominus',
    description: 'Games about to start and games already under way. Joining is free, and if your game hasn\'t started yet you\'ll get an email when it does.' },

  { path: '/results', name: 'landingResults', viewport: 'site', robots: 'index',
    jsonld: ['crumb'], body: 'results', dynamic: 'results', waitForData: true,
    crumb: [['/', 'Dominus'], [null, 'Results']],
    title: 'Game Results and Past Winners | Dominus',
    description: 'Every finished game of Dominus: who won, how many played, how long it lasted and where everyone finished.' },

  { path: '/oldresults', name: 'landingResultsOld', viewport: 'site', robots: 'index',
    jsonld: ['crumb'], body: 'results',
    crumb: [['/', 'Dominus'], ['/results', 'Results'], [null, 'Archived']],
    title: 'Archived Game Results | Dominus',
    description: 'Older games of Dominus that have been moved off the main results list.' },

  { path: '/rankings', name: 'landingRankings', viewport: 'site', robots: 'index',
    jsonld: ['crumb'], body: 'rankings', dynamic: 'rankings', waitForData: true,
    crumb: [['/', 'Dominus'], [null, 'Rankings']],
    title: 'Player Rankings | Dominus',
    description: 'The top Dominus players across every finished game, ranked on wins and on where they placed by vassals and income. Pro games are ranked separately.' },

  { path: '/presskit', name: 'presskit', viewport: 'site', robots: 'index',
    jsonld: ['crumb'], body: 'presskit',
    crumb: [['/', 'Dominus'], [null, 'Press Kit']],
    title: 'Dominus Press Kit: Facts, Logos and Screenshots',
    description: 'Facts, history, logos and screenshots for anyone writing about or making videos of Dominus, a free multiplayer browser strategy game.' },

  { path: '/privacy', name: 'privacy', viewport: 'site', robots: 'index', body: 'privacy',
    title: 'Privacy Policy | Dominus',
    description: 'What Dominus collects about you, and what it does with it.' },

  { path: '/terms', name: 'terms', viewport: 'site', robots: 'index', body: 'terms',
    title: 'Terms of Service | Dominus',
    description: 'The terms for playing Dominus, a free multiplayer browser strategy game.' },

  // ---- public but thin / auth: crawl, don't index -------------------------

  { path: '/signin', name: 'landingSignin', viewport: 'site', robots: 'noindex-follow', body: 'auth',
    title: 'Sign In | Dominus', description: 'Sign in to your Dominus account.' },

  { path: '/createaccount', name: 'landingCreateaccount', viewport: 'site', robots: 'noindex-follow', body: 'auth',
    title: 'Create a Free Account | Dominus',
    description: 'Make a free Dominus account and join a game.' },

  { path: '/forgotpassword', name: 'landingForgotPassword', viewport: 'site', robots: 'noindex-follow', body: 'auth',
    title: 'Reset Password | Dominus', description: 'Reset your Dominus account password.' },

  // ---- dynamic ------------------------------------------------------------

  { re: /^\/result\/([A-Za-z0-9]{6,32})$/, name: 'landingResults', viewport: 'site',
    robots: 'index', jsonld: ['crumb'], dynamic: 'result', body: 'results', waitForData: true,
    title: 'Game Results | Dominus',
    description: 'Final results and standings from a completed game of Dominus.' },

  { re: /^\/profile\/([A-Za-z0-9]{6,32})$/, name: 'landingProfile', viewport: 'site',
    robots: 'index', jsonld: ['crumb'], dynamic: 'profile', body: 'results', waitForData: true,
    title: 'Player Profile | Dominus',
    description: 'A Dominus player profile: games played, games won and final standings.' },

  { re: /^\/battle(\/|$)/, name: 'sharedBattle', viewport: 'game', robots: 'noindex-follow',
    title: 'Battle Report | Dominus',
    description: 'A shared battle report from a game of Dominus.' },

  { re: /^\/alert(\/|$)/, name: 'sharedGlobalAlert', viewport: 'game', robots: 'noindex-follow',
    title: 'Alert | Dominus', description: 'A shared alert from a game of Dominus.' },

  // ---- gated / private ----------------------------------------------------

  { re: /^\/game(\/|$)/, name: 'game', viewport: 'game', robots: 'noindex',
    title: 'Dominus', description: SEO.DEFAULT_DESC },

  { re: /^\/forum(\/|$)/, name: 'forum', viewport: 'game', robots: 'noindex',
    title: 'Forum | Dominus', description: 'The Dominus player forum.' },

  { re: /^\/admin(\/|$)/, name: 'admin', viewport: 'game', robots: 'noindex',
    title: 'Admin | Dominus', description: '' },

  { re: /^\/control(\/|$)/, name: 'control', viewport: 'game', robots: 'noindex',
    title: 'Control | Dominus', description: '' },

  { path: '/settings', name: 'landingSettings', viewport: 'site', robots: 'noindex',
    title: 'Settings | Dominus', description: '' },

  { path: '/store', name: 'landingStore', viewport: 'site', robots: 'noindex',
    title: 'Store | Dominus', description: '' },

  { path: '/mailinglist', name: 'mailinglist', viewport: 'site', robots: 'noindex',
    title: 'Mailing List | Dominus', description: '' },

  { path: '/deleteAccount', name: 'landingDeleteAccount', viewport: 'site', robots: 'noindex',
    title: 'Delete Account | Dominus', description: '' },

  { path: '/astroepatreon', name: 'astroepatreon', viewport: 'site', robots: 'noindex',
    title: 'Dominus', description: '' }
];


SEO.NOT_FOUND = {
  name: 'notFound',
  statusCode: 404,
  viewport: 'site',
  robots: 'noindex',
  body: 'notFound',
  title: 'Page Not Found | Dominus',
  description: 'There\'s nothing at this address. Try the game list, past results or the beginner\'s guide.'
};


// Normalize a request path: drop query and hash, drop trailing slash.
SEO.normalizePath = function(rawPath) {
  var path = String(rawPath || '/').split('?')[0].split('#')[0];
  if (path.charAt(0) !== '/') path = '/' + path;
  if (path.length > 1) path = path.replace(/\/+$/, '') || '/';
  return path;
};


// path -> metadata, from the route table.  On the server, SEO.resolveAsync
// (server/seo/seoDynamicMeta.js) adds what comes from the database.
//
// Must never throw: an exception inside the boilerplate callback makes webapp
// return HTTP 500 for every page on the site.
SEO.resolve = function(rawPath) {
  var path = SEO.normalizePath(rawPath);
  var base = { canonical: SEO.ORIGIN + (path === '/' ? '/' : path), image: SEO.OG_IMAGE, path: path };

  for (var i = 0; i < SEO.routes.length; i++) {
    var r = SEO.routes[i];
    var match = r.path ? (r.path === path ? [path] : null) : path.match(r.re);
    if (!match) continue;

    return _.extend({}, base, r, { params: match });
  }

  return _.extend({}, base, SEO.NOT_FOUND);
};
