// Send visitors to the one canonical origin, https://dominusgame.net (Dec 2026).
//
// Cloudflare ends TLS and passes every request to Traefik over plain http, and
// "Always Use HTTPS" is off for this zone, so http://dominusgame.net/ was served
// as it is: two copies of every page for search engines, and logins over plain
// http. www.dominusgame.net goes the same way once Traefik routes it here.
//
// The visitor's scheme comes from Cloudflare's CF-Visitor header, not
// X-Forwarded-Proto: Traefik rewrites X-Forwarded-Proto to "http" for any
// Cloudflare address missing from its trustedips list, and trusting that would
// send https visitors round a redirect loop. A request without CF-Visitor (tests,
// the soak, local runs, Traefik's health check) is never redirected for its
// scheme.
//
// Only GET and HEAD are redirected; anything else falls through as before.

if (Meteor.isServer) {

  CanonicalHost = {};

  // the https origin to send visitors to, or null when ROOT_URL isn't https
  CanonicalHost.origin = function(rootUrl) {
    try {
      var url = new URL(rootUrl);
      return url.protocol === 'https:' ? url.origin : null;
    } catch (err) {
      return null;
    }
  };

  // the visitor's scheme as Cloudflare saw it, or null without Cloudflare
  CanonicalHost.visitorScheme = function(req) {
    var header = req.headers['cf-visitor'];
    if (!header) return null;
    try {
      var scheme = JSON.parse(header).scheme;
      return typeof scheme === 'string' ? scheme.toLowerCase() : null;
    } catch (err) {
      return null;
    }
  };

  // where to send this request, or null to serve it
  CanonicalHost.redirectFor = function(req, rootUrl) {
    var origin = CanonicalHost.origin(rootUrl);
    if (!origin) return null;
    if (req.method !== 'GET' && req.method !== 'HEAD') return null;

    var host = String(req.headers.host || '').toLowerCase().replace(/:\d+$/, '');
    var isWww = host === 'www.' + new URL(origin).hostname;
    var isHttp = CanonicalHost.visitorScheme(req) === 'http';
    if (!isWww && !isHttp) return null;

    var path = String(req.url || '/');
    if (path.charAt(0) !== '/') path = '/' + path;
    return origin + path;
  };

  CanonicalHost.middleware = function(req, res, next) {
    var location = CanonicalHost.redirectFor(req, process.env.ROOT_URL);
    if (!location) return next();
    // private: browsers keep a 301 anyway, Cloudflare's edge shouldn't
    res.writeHead(301, {Location: location, 'Cache-Control': 'private'});
    res.end();
  };

  // first, before the HTTP routes (server/lib/httpRoutes.js) and Meteor's own
  WebApp.rawConnectHandlers.use(CanonicalHost.middleware);
}
