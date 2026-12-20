// The custom events the page sends to the track dashboard (client/analytics.js).
// Other sites are cut off in these tests, so the real snippet never loads: a
// stub window.pa, put in before the page's own scripts, records each event.
const { test, expect, server, signIn, expectSignedInAs, PASSWORD } = require('../lib/fixtures');

test.beforeAll(() => { server('dTest.e2e.reset()'); });
test.afterAll(() => { server('dTest.e2e.reset()'); });

async function recordEvents(page) {
  await page.addInitScript(() => {
    window.__tracked = [];
    window.pa = {
      track: (name, props) => window.__tracked.push(props === undefined ? [name] : [name, props]),
    };
  });
}

const tracked = (page) => page.evaluate(() => window.__tracked);

test('a new account sends signup alone, a sign in sends login, a resumed session sends nothing', async ({ page }) => {
  await recordEvents(page);
  await page.goto('/createaccount');
  await page.fill('#ca-username', 'e2e_tracked');
  await page.fill('#ca-email', 'e2e_tracked@example.com');
  await page.fill('#ca-password', PASSWORD);
  await page.click('#ca-submitButton');
  await expectSignedInAs(page, 'e2e_tracked');
  await expect.poll(() => tracked(page)).toEqual([['signup']]);

  await page.click('#topNavSignoutButton');
  await expect.poll(() => page.evaluate(() => Meteor.userId())).toBe(null);
  expect(await tracked(page)).toEqual([['signup']]);

  // signIn loads /signin afresh, so the record starts again
  await signIn(page, 'e2e_tracked');
  await expectSignedInAs(page, 'e2e_tracked');
  await expect.poll(() => tracked(page)).toEqual([['login', { method: 'password' }]]);

  // a reload signs back in with the stored token: not a login
  await page.reload();
  await expectSignedInAs(page, 'e2e_tracked');
  await page.waitForTimeout(500);
  expect(await tracked(page)).toEqual([]);
});

test('a refused sign in or signup sends nothing', async ({ page }) => {
  server("dTest.e2e.user('taken_t')");
  await recordEvents(page);

  await page.goto('/signin');
  await page.fill('#s-username', 'e2e_taken_t');
  await page.fill('#s-password', 'not-the-password');
  await page.click('#s-submitButton');
  await expect(page.locator('#s-errorAlert')).toBeVisible();

  await page.goto('/createaccount');
  await page.fill('#ca-username', 'e2e_taken_t');
  await page.fill('#ca-email', 'someone_else_t@example.com');
  await page.fill('#ca-password', PASSWORD);
  await page.click('#ca-submitButton');
  await expect(page.locator('#ca-errorAlert')).toBeVisible();
  expect(await tracked(page)).toEqual([]);
});

test('signing up for a game that has not started sends game-signup', async ({ page }) => {
  const gameId = server("dTest.e2e.futureGame('tracked signups')");
  server("dTest.e2e.user('signer_t')");
  await signIn(page, 'e2e_signer_t');
  await recordEvents(page);
  await page.goto('/game/' + gameId + '/signup');
  await page.fill('#gameSignupUsernameInput', 'e2e_signer_t in game');
  await page.click('#gameSignUpButton');
  await expect(page.locator('#gameRemoveSignUpButton')).toBeVisible();
  // the button shows as soon as the signup arrives, a moment before the method's callback
  await expect.poll(() => tracked(page)).toEqual([['game-signup']]);
});

test('joining a running game sends game-joined', async ({ page }) => {
  const w = server("dTest.e2e.world(['host_t'])");
  server("dTest.e2e.user('joiner_t')");
  await signIn(page, 'e2e_joiner_t');
  await recordEvents(page);
  await page.goto('/game/' + w.gameId + '/join');
  await page.fill('#gameJoinUsernameInput', 'e2e_joiner_t');
  await page.click('.gameJoinButton');
  await expect(page).toHaveURL(new RegExp('/game/' + w.gameId + '$'));
  await expect.poll(() => tracked(page)).toEqual([['game-joined']]);
});
