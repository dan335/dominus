// /llms.txt and /llms-full.txt  (llmstxt.org)
//
// llms.txt is a curated markdown index: what this site is, and where the good
// content lives.  llms-full.txt is the whole thing inlined, generated from
// SEO.content so it can never drift from the pages themselves.


SEO.llmsIndex = function() {
  var o = SEO.ORIGIN;

  // The facts are what an assistant is most likely to quote, so each one has
  // to be checkable in the code or the settings.  The {{placeholders}} are
  // filled from the game's settings by SEO.interp().
  return SEO.interp([
    '# Dominus',
    '',
    '> Dominus is a free multiplayer strategy game that runs in a web browser. Players take each',
    '> other\'s castles to make vassals, and whoever ends up with everyone else beneath them in the',
    '> feudal tree wins. It is slow on purpose: an army can take hours to reach its target, so a few',
    '> minutes a day is enough to play.',
    '',
    '## Facts',
    '',
    '- Genre: multiplayer social strategy. Feudal conquest on a hex map, with a lot of diplomacy in chat.',
    '- Platform: any web browser, nothing to install. The map is laid out for desktop and laptop screens.',
    '- Price: free to play. An optional pro account removes ads, opens pro-only games and adds conveniences (more map markers, seeing when other players were last active). The store also sells cosmetic castle designs. Nothing for sale affects combat, income or army speed.',
    '- Time needed: a few minutes, a few times a day.',
    '- Game length: until someone wins. A regular game usually takes about a week and nearly all finish within two. Speed games take a few days; crazy fast games are usually over in a day.',
    '- Joining: you can join a running game until someone becomes the Dominus; then sign-ups close and the next game opens. The map grows as people join. Some games set a player limit.',
    '- How you win: become the Dominus, meaning every other player is your vassal or a vassal of one of your vassals, then hold it for {{dominusHours}} hours.',
    '- After a game: final standings are kept on the results page and player rankings update.',
    '- Made by: Daniel Phillips, with a few outside contributors. Started March 23, 2014; first public game June 7, 2014; still being updated.',
    '- Influences: Barren Realms Elite (a BBS door game) and Settlers of Catan. Similar in pace to Neptune\'s Pride.',
    '- Source code: public on GitHub.',
    '',
    '## Play',
    '',
    '- [Open games](' + o + '/games): Games about to start and games in progress. Free to join.',
    '- [How to play](' + o + '/guide): The full beginner\'s guide: villages, resources, the market, armies, battles, capitals, vassals and winning, with the current numbers.',
    '- [Create an account](' + o + '/createaccount): Free, no payment details needed.',
    '',
    '## Reference',
    '',
    '- [Game results](' + o + '/results): Every finished game, with the winner and final standings.',
    '- [Player rankings](' + o + '/rankings): Top players across all finished games, regular and pro ranked separately.',
    '- [Press kit](' + o + '/presskit): Facts, history, logos and screenshots.',
    '- [Full site content](' + o + '/llms-full.txt): Every public page, including the guide and common questions, as one markdown file.',
    '',
    '## Community',
    '',
    '- [Subreddit](https://www.reddit.com/r/dominusgame/): Discussion and a wiki.',
    '- [Discord](https://discord.gg/b59g5pE): Chat with other players.',
    '- [GitHub](https://github.com/dan335/dominus): The source code.',
    '',
    '## Optional',
    '',
    '- [Privacy policy](' + o + '/privacy)',
    '- [Terms of service](' + o + '/terms)',
    ''
  ].join('\n'));
};


SEO.llmsFull = function() {
  var out = [
    '# Dominus: Full Site Content',
    '',
    'Source: ' + SEO.ORIGIN,
    '',
    'The text of every public page on the Dominus site, in one file. Dominus is a free multiplayer',
    'strategy game that runs in a web browser. A shorter summary is at ' + SEO.ORIGIN + '/llms.txt.',
    ''
  ];

  ['home', 'guide', 'games', 'results', 'rankings', 'presskit'].forEach(function(key) {
    var content = SEO.content[key];
    if (!content) return;

    out.push('---', '');
    out.push('## ' + SEO.interp(content.h1), '');
    out.push('URL: ' + SEO.ORIGIN + SEO.pathForContent(key), '');
    if (content.lead) out.push(SEO.interp(content.lead), '');
    if (content.md) out.push(SEO.interp(content.md), '');

    (content.sections || []).forEach(function(section) {
      // the page's h4s sit under these h3s
      out.push('### ' + section.title, '');
      out.push(SEO.interp(section.md), '');
    });
  });

  return out.join('\n');
};


function serveMarkdown(fn) {
  return function(req, res) {
    try {
      res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.end(fn());
    } catch (err) {
      console.error('[seo] llms.txt failed', err);
      res.writeHead(500);
      res.end();
    }
  };
}


HttpRoutes.route('/llms.txt', serveMarkdown(function() { return SEO.llmsIndex(); }));
HttpRoutes.route('/llms-full.txt', serveMarkdown(function() { return SEO.llmsFull(); }));
