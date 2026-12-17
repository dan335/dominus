// HTTP routes (Oct 2026): server/lib/httpRoutes.js and the routes on it
// (robots.txt, the sitemaps, llms.txt, /astroepatreon), which used
// meteorhacks:picker until upgrade PR 2. The matching tests pin down how
// Picker matched, so nothing that worked before stops working.
//
// They run as part of runAllTests (server/lib/testRunner.js), so the
// same rule applies: only against a local development database.

if (Meteor.isServer) {

  var http = Npm.require('http');

  Meteor.startup(function() {
    dTest.addSuite('HTTP routes (server/httpRouteTests.js)', async function(run, t) {
      var assert = t.assert;
      var equal = t.equal;


      // --- Helpers ---

      // a request to this server, straight to its port: {status, headers, body}
      async function request(method, path) {
        return await new Promise(function(resolve, reject) {
          var req = http.request({host: '127.0.0.1', port: process.env.PORT, method: method, path: path}, function(res) {
            var body = '';
            res.setEncoding('utf8');
            res.on('data', function(chunk) { body += chunk; });
            res.on('end', function() { resolve({status: res.statusCode, headers: res.headers, body: body}); });
          });
          req.on('error', reject);
          req.end();
        });
      }

      // a stand-in for Node's response, enough for the router
      function fakeResponse() {
        var res = {status: null, headersSent: false, ended: false};
        res.writeHead = function(status) { res.status = status; res.headersSent = true; };
        res.end = function() { res.ended = true; };
        return res;
      }

      // calls a route's middleware with a fake request; resolves when the route
      // has ended the response or passed it on
      async function dispatch(middleware, url) {
        var res = fakeResponse();
        var passed = false;
        middleware({url: url, method: 'GET'}, res, function() { passed = true; });
        for (var i = 0; i < 200 && !passed && !res.ended; i++) await dTest.sleep(5);
        return {passed: passed, res: res};
      }

      async function withSeo(isDev, fn) {
        var was = SEO.IS_DEV;
        SEO.IS_DEV = isDev;
        SEO.clearSitemapCache();
        try {
          return await fn();
        } finally {
          SEO.IS_DEV = was;
          SEO.clearSitemapCache();
        }
      }


      // --- Matching, the way Picker matched (path-to-regexp 1.0.1) ---

      await run('a route matches its path ignoring case, a query string and one trailing slash', async function() {
        var cases = {
          '/robots.txt': true, '/ROBOTS.TXT': true, '/Robots.Txt': true, '/robots.txt/': true,
          '/robots.txt?x=1': true, '/robots.txt/?x=1&y=2': true,
          '/robots.txt//': false, '//robots.txt': false, '/robots.txtx': false, '/robotsXtxt': false,
          '/robots.txt/x': false, '/x/robots.txt': false, '/robots': false, '/': false
        };
        var middleware = HttpRoutes.middleware('/robots.txt', function(req, res) { res.end(); });
        await dTest.eachAsync(cases, async function(matches, url) {
          equal((await dispatch(middleware, url)).passed, !matches, url + (matches ? ' is handled' : ' falls through'));
        });
      });

      await run('special characters in a route are matched literally', async function() {
        var middleware = HttpRoutes.middleware('/sitemap-static.xml', function(req, res) { res.end(); });
        equal((await dispatch(middleware, '/sitemap-static.xml')).passed, false, 'the route itself');
        equal((await dispatch(middleware, '/sitemap-staticXxml')).passed, true, 'a dot is not any character');
      });


      // --- Failures ---

      await run('a route that throws answers 500 and the server carries on', async function() {
        var middleware = HttpRoutes.middleware('/throws', function() { throw new Error('planted'); });
        var out = await dispatch(middleware, '/throws');
        equal(out.res.status, 500, 'status');
        assert(out.res.ended, 'the response is ended');
        equal((await dispatch(middleware, '/throws')).res.status, 500, 'and again');
      });

      await run('an async route that rejects answers 500, without an unhandled rejection', async function() {
        var middleware = HttpRoutes.middleware('/rejects', async function() {
          await Promise.resolve();
          throw new Error('planted');
        });
        var out = await dispatch(middleware, '/rejects');
        equal(out.res.status, 500, 'status');
        assert(out.res.ended, 'the response is ended');
      });

      await run('a route that fails after sending its headers just ends the response', async function() {
        var middleware = HttpRoutes.middleware('/half', function(req, res) {
          res.writeHead(200);
          throw new Error('planted');
        });
        var out = await dispatch(middleware, '/half');
        equal(out.res.status, 200, 'the status already sent stands');
        assert(out.res.ended, 'the response is ended');
      });

      await run('a route called outside the Meteor environment gets it, so the collection API works', async function() {
        var found;
        var middleware = HttpRoutes.middleware('/fiber', async function(req, res) {
          found = await Games.findOneAsync({}, {fields: {_id: 1}}) || null;
          res.end();
        });
        var res = fakeResponse();
        // Node's own timer, not Meteor's, so the call starts outside Meteor's environment
        setTimeout(function() { middleware({url: '/fiber', method: 'GET'}, res, function() {}); }, 0);
        for (var i = 0; i < 200 && !res.ended; i++) await dTest.sleep(5);
        assert(res.ended, 'the response is ended');
        equal(res.status, null, 'no error');
        assert(found !== undefined, 'findOneAsync ran');
      });


      // --- The routes themselves, over HTTP ---

      await run('robots.txt: plain text, a blanket Disallow on dev, the sitemap in production', async function() {
        await withSeo(true, async function() {
          var res = await request('GET', '/robots.txt');
          equal(res.status, 200, 'status on dev');
          equal(res.headers['content-type'], 'text/plain; charset=utf-8', 'content type');
          equal(res.body, 'User-agent: *\nDisallow: /\n', 'dev asks everyone to stay away');
        });
        await withSeo(false, async function() {
          var res = await request('GET', '/robots.txt');
          equal(res.headers['cache-control'], 'public, max-age=3600', 'cache control');
          equal(res.body, SEO.robotsTxt(), 'the production text');
          assert(res.body.indexOf('Sitemap: ' + SEO.ORIGIN + '/sitemap.xml') != -1, 'names the sitemap');
          equal((await request('POST', '/ROBOTS.TXT/?a=b')).body, res.body, 'any method, case, trailing slash and query string');
        });
      });

      await run('sitemaps: only in production; players with a finished game, once each, and finished games newest first', async function() {
        var stamp = Random.id(6);
        var g1 = 'rt_' + stamp + '_old', g2 = 'rt_' + stamp + '_new', g3 = 'rt_' + stamp + '_running';
        var u1 = 'rt_' + stamp + '_u1', u2 = 'rt_' + stamp + '_u2', u3 = 'rt_' + stamp + '_u3';
        try {
          await Games.insertAsync({_id: g1, name: 'RT old', hasEnded: true, endDate: new Date('2026-01-02T03:04:05Z')});
          await Games.insertAsync({_id: g2, name: 'RT new', hasEnded: true, endDate: new Date('2026-02-02T03:04:05Z')});
          await Games.insertAsync({_id: g3, name: 'RT running', hasEnded: false});
          await Players.insertAsync({gameId: g1, userId: u1, gameIsOver: true});
          await Players.insertAsync({gameId: g2, userId: u1, gameIsOver: true});
          await Players.insertAsync({gameId: g2, userId: u2, gameIsOver: true});
          await Players.insertAsync({gameId: g3, userId: u3, gameIsOver: false});

          await withSeo(true, async function() {
            equal((await request('GET', '/sitemap.xml')).status, 404, 'no sitemap on dev');
            equal((await request('GET', '/sitemap-players.xml')).status, 404, 'nor its children');
          });

          await withSeo(false, async function() {
            var index = await request('GET', '/sitemap.xml');
            equal(index.status, 200, 'the index');
            equal(index.headers['content-type'], 'application/xml; charset=utf-8', 'content type');
            equal(index.headers['cache-control'], 'public, max-age=21600', 'cache control');
            ['sitemap-static.xml', 'sitemap-games.xml', 'sitemap-players.xml'].forEach(function(key) {
              assert(index.body.indexOf('<loc>' + SEO.ORIGIN + '/' + key + '</loc>') != -1, 'the index lists ' + key);
            });

            var players = (await request('GET', '/sitemap-players.xml')).body;
            var count = function(s) { return players.split(s).length - 1; };
            equal(count('/profile/' + u1 + '<'), 1, 'a player with two finished games is listed once');
            equal(count('/profile/' + u2 + '<'), 1, 'a player with one finished game is listed');
            equal(count('/profile/' + u3 + '<'), 0, 'a player whose game is still running is not');

            var games = (await request('GET', '/sitemap-games.xml')).body;
            var at1 = games.indexOf('/result/' + g1 + '<'), at2 = games.indexOf('/result/' + g2 + '<');
            assert(at1 != -1 && at2 != -1, 'both finished games are listed');
            assert(at2 < at1, 'the newer one first');
            assert(games.indexOf('<lastmod>2026-02-02</lastmod>') != -1, 'with the day it ended');
            equal(games.indexOf('/result/' + g3 + '<'), -1, 'a running game is not listed');

            assert(await (await request('GET', '/sitemap-static.xml')).body.indexOf('<loc>' + SEO.ORIGIN + '/</loc>') != -1, 'the static pages include the home page');
          });
        } finally {
          await Players.removeAsync({userId: {$in: [u1, u2, u3]}});
          await Games.removeAsync({_id: {$in: [g1, g2, g3]}});
        }
      });

      await run('llms.txt and llms-full.txt: markdown', async function() {
        var index = await request('GET', '/llms.txt');
        equal(index.status, 200, 'llms.txt');
        equal(index.headers['content-type'], 'text/markdown; charset=utf-8', 'content type');
        equal(index.body, SEO.llmsIndex(), 'the index');
        equal((await request('GET', '/llms-full.txt')).body, SEO.llmsFull(), 'the full text');
      });

      await run('/astroepatreon tells astroe and dominus 2 about a Patreon update and answers at once', async function() {
        var urls = [];
        var logged = [];
        var realFetch = fetch;
        var log = console.log;
        var answer = function(status) {
          return Promise.resolve({status: status, arrayBuffer: function() { return Promise.resolve(new ArrayBuffer(0)); }});
        };
        try {
          console.log = function(value) { logged.push(value instanceof Error ? 'error: ' + value.message : String(value)); };

          fetch = function(url) { urls.push(url); return answer(200); };
          var res = await request('GET', '/astroepatreon');
          equal(res.status, 200, 'status');
          equal(res.body, '', 'no body');
          equal(urls.join(' '), 'http://astroe.io/patreonsync http://dominus2.io/patreonsync', 'both told');
          await dTest.sleep(50);
          assert(_.contains(logged, 'notifying astroe of patreon update'), 'astroe logged');
          assert(_.contains(logged, 'notifying dominus 2 of patreon update'), 'dominus 2 logged');

          // a 404 and a network error are logged, as HTTP.get's errors were, and the route still answers
          logged = [];
          fetch = function(url) { return /astroe/.test(url) ? answer(404) : Promise.reject(new Error('no route to host')); };
          equal((await request('GET', '/astroepatreon')).status, 200, 'status when both fail');
          await dTest.sleep(50);
          equal(JSON.stringify(logged.sort()), JSON.stringify(['error: failed [404] http://astroe.io/patreonsync', 'error: no route to host']), 'both failures logged');
        } finally {
          fetch = realFetch;
          console.log = log;
        }
      });

      await run('canonical host: http and www go to https://dominusgame.net, nothing else moves', async function() {
        var root = 'https://dominusgame.net';
        function req(fields) {
          return _.extend({method: 'GET', url: '/guide?x=1', headers: {host: 'dominusgame.net'}}, fields);
        }
        var cfHttp = {host: 'dominusgame.net', 'cf-visitor': '{"scheme":"http"}'};
        var cfHttps = {host: 'dominusgame.net', 'cf-visitor': '{"scheme":"https"}'};

        equal(CanonicalHost.redirectFor(req({headers: cfHttp}), root), 'https://dominusgame.net/guide?x=1', 'http through Cloudflare, path and query kept');
        equal(CanonicalHost.redirectFor(req({headers: cfHttps}), root), null, 'https through Cloudflare is served');
        equal(CanonicalHost.redirectFor(req({headers: {host: 'www.dominusgame.net', 'cf-visitor': '{"scheme":"https"}'}}), root), 'https://dominusgame.net/guide?x=1', 'www');
        equal(CanonicalHost.redirectFor(req({headers: {host: 'WWW.dominusgame.net:443'}}), root), 'https://dominusgame.net/guide?x=1', 'www, any case, with a port');
        equal(CanonicalHost.redirectFor(req({headers: {host: 'dominusgame.net', 'x-forwarded-proto': 'http'}}), root), null, 'X-Forwarded-Proto alone is not trusted');
        equal(CanonicalHost.redirectFor(req({headers: {host: '10.0.0.5'}}), root), null, 'no Cloudflare header: health checks, the soak, tests');
        equal(CanonicalHost.redirectFor(req({headers: {host: 'dominusgame.net', 'cf-visitor': 'not json'}}), root), null, 'a bad CF-Visitor is ignored');
        equal(CanonicalHost.redirectFor(req({method: 'POST', headers: cfHttp}), root), null, 'only GET and HEAD');
        equal(CanonicalHost.redirectFor(req({method: 'HEAD', headers: cfHttp}), root), 'https://dominusgame.net/guide?x=1', 'HEAD');
        equal(CanonicalHost.redirectFor(req({url: '//evil.example/x', headers: cfHttp}), root), 'https://dominusgame.net//evil.example/x', 'a path that looks like a host stays on this site');
        equal(CanonicalHost.redirectFor(req({headers: cfHttp}), 'http://localhost:3000'), null, 'off when ROOT_URL is not https');
        equal(CanonicalHost.redirectFor(req({headers: cfHttp}), undefined), null, 'off without ROOT_URL');

        // the middleware itself, with an https ROOT_URL
        var rootWas = process.env.ROOT_URL;
        process.env.ROOT_URL = root;
        try {
          var sent = fakeResponse();
          var headers = null;
          sent.writeHead = function(status, h) { sent.status = status; headers = h; };
          var passed = false;
          CanonicalHost.middleware(req({headers: cfHttp}), sent, function() { passed = true; });
          equal(sent.status, 301, 'the middleware redirects');
          equal(headers.Location, 'https://dominusgame.net/guide?x=1', 'to the canonical url');
          assert(sent.ended && !passed, 'and ends the response');

          passed = false;
          CanonicalHost.middleware(req({headers: cfHttps}), fakeResponse(), function() { passed = true; });
          assert(passed, 'https is passed on');
        } finally {
          process.env.ROOT_URL = rootWas;
        }
      });

      await run('anything else falls through to the app', async function() {
        await dTest.eachAsync(['/robots.txtx', '/sitemap-nothing.xml', '/llms.txt.bak', '/astroepatreon/x'], async function(path) {
          var res = await request('GET', path);
          assert(/^text\/html/.test(res.headers['content-type']), path + ' gets the app\'s page');
        });
      });
    });
  });
}
