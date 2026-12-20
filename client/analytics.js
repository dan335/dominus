// Custom events for the track dashboard (analytics.danp.us). The snippet in
// client/index.html defines window.pa; when it is missing (an ad blocker, the
// e2e runs, which cut off other sites) every call here does nothing.
//
// Events: signup (an account was created), login (a sign in by password,
// Google or Facebook; not a resumed session, and not the sign in that comes
// with a new account), game-signup and game-joined (sent from the landing
// package's game pages through dTrack).

dTrack = function (name, props) {
  try {
    if (window.pa && typeof window.pa.track === 'function') {
      window.pa.track(name, props);
    }
  } catch (e) {
    // analytics never breaks the game
  }
};

// The create account form (accounts-templates) calls Accounts.createUser when
// it submits, so wrapping it catches every signup made in the page.
var signingUp = false;
var createUser = Accounts.createUser;
Accounts.createUser = function (options, callback) {
  signingUp = true;
  return createUser.call(this, options, function (error) {
    signingUp = false;
    if (!error) dTrack('signup');
    if (callback) return callback.apply(this, arguments);
  });
};

// onLogin hooks run before the createUser callback, so signingUp is still set
// for the sign in that comes with a new account.
Accounts.onLogin(function (details) {
  if (signingUp) return;
  var type = details && details.type;
  if (type === 'resume') return;
  dTrack('login', type ? { method: type } : undefined);
});
