// /sitemap.xml plus its child sitemaps.
//
// A sitemap index rather than one flat file, so the dynamic result and profile
// URLs can grow without ever bumping into the 50,000 URL / 50 MB per-file
// limit.
//
// Everything is cached in process for 6 hours.  Multi-container deploys just
// build once per container, which is fine at this scale.

var MAX_GAMES = 5000;
var MAX_PLAYERS = 5000;
var TTL = 6 * 60 * 60 * 1000;

var cache = {};


function isoDate(value) {
  try {
    var date = (value instanceof Date) ? value : new Date(value);
    if (isNaN(date.getTime())) return null;
    return date.toISOString().split('T')[0];
  } catch (err) {
    return null;
  }
}


function urlset(urls) {
  var body = urls.map(function(url) {
    return '  <url><loc>' + SEO.esc(SEO.ORIGIN + url.loc) + '</loc>' +
      (url.lastmod ? '<lastmod>' + url.lastmod + '</lastmod>' : '') +
      '<changefreq>' + (url.freq || 'weekly') + '</changefreq>' +
      '<priority>' + (url.pri || '0.5') + '</priority></url>';
  }).join('\n');

  return '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + body + '\n</urlset>\n';
}


var builders = {

  'sitemap-static.xml': function() {
    var urls = SEO.routes.filter(function(route) {
      return route.path && route.robots === 'index';
    }).map(function(route) {
      var pri = '0.6';
      if (route.path === '/') pri = '1.0';
      else if (route.path === '/guide') pri = '0.9';
      else if (route.path === '/games') pri = '0.8';
      else if (route.path === '/privacy' || route.path === '/terms') pri = '0.3';

      return {
        loc: route.path,
        freq: route.path === '/games' ? 'hourly' : 'weekly',
        pri: pri
      };
    });
    return urlset(urls);
  },

  'sitemap-games.xml': async function() {
    // sort by endDate desc so the cap drops the oldest, least valuable games
    var urls = await Games.find({ hasEnded: true }, {
      fields: { endDate: 1 },
      sort: { endDate: -1 },
      limit: MAX_GAMES
    }).mapAsync(function(game) {
      return {
        loc: '/result/' + game._id,
        lastmod: isoDate(game.endDate),
        freq: 'yearly',
        pri: '0.4'
      };
    });
    return urlset(urls);
  },

  'sitemap-players.xml': async function() {
    // Only players with at least one finished game - that is all /profile has
    // anything to render for.
    //
    // Group in Mongo rather than in JS: a player has one doc per game, so
    // streaming every one of them back just to throw away duplicates would
    // scale with games-times-players.
    //
    // Past the cap, keep the players with the most finished games: their
    // profiles have the most on them.  (The cap used to keep the first ids in
    // alphabetical order, an arbitrary 5,000 of 19,000.)
    var players = await Players.rawCollection().aggregate([
      { $match: { gameIsOver: true, userId: { $type: 'string' } } },
      { $group: { _id: '$userId', games: { $sum: 1 } } },
      { $sort: { games: -1, _id: 1 } },
      { $limit: MAX_PLAYERS }
    ], { allowDiskUse: true }).toArray();

    var urls = players.map(function(player) {
      return { loc: '/profile/' + player._id, freq: 'monthly', pri: '0.3' };
    });

    return urlset(urls);
  }
};


async function build(key) {
  var entry = cache[key];
  if (entry && (Date.now() - entry.at) < TTL) return entry.xml;

  var xml = await builders[key]();
  cache[key] = { xml: xml, at: Date.now() };
  return xml;
}


function serveXml(fn) {
  return async function(req, res) {
    if (SEO.IS_DEV) {
      res.writeHead(404);
      res.end();
      return;
    }
    try {
      var xml = await fn();
      res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=21600');
      res.end(xml);
    } catch (err) {
      console.error('[seo] sitemap failed', err);
      res.writeHead(500);
      res.end();
    }
  };
}


HttpRoutes.route('/sitemap.xml', serveXml(function() {
  var children = Object.keys(builders);
  return '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    children.map(function(key) {
      return '  <sitemap><loc>' + SEO.ORIGIN + '/' + key + '</loc></sitemap>';
    }).join('\n') +
    '\n</sitemapindex>\n';
}));


Object.keys(builders).forEach(function(key) {
  HttpRoutes.route('/' + key, serveXml(function() { return build(key); }));
});


// for server/httpRouteTests.js: the next request builds every child sitemap again
SEO.clearSitemapCache = function() {
  cache = {};
};
