# Sign in with NAVCOM — Passport

Let players sign into your site with the same NAVCOM account they use for Star Citizen identity. After they approve your app, you get a stable `sub` and (if they share it) their verified RSI handle.

This is a [Passport](https://www.passportjs.org/) strategy. It uses **Authorization Code + PKCE S256** only. There is no client-credentials helper.

## 5-minute path

1. Sign in at [navcom.ai/developers](https://navcom.ai/developers) and register an app. Add your callback URL (https, or `http://localhost` while you develop). Copy the `client_id`. Confidential apps also get a secret — copy it once.
2. Install this package (`npm install passport-navcom`) or clone [github.com/Wild-Knight-Squadron/passport-navcom](https://github.com/Wild-Knight-Squadron/passport-navcom).
3. Send the player to NAVCOM with PKCE S256. Default scopes: `openid profile rsi` (verified handle).
4. On the callback, exchange the code, then call userinfo (or `GET /oauth/v1/me`).
5. Print `sub` and `rsi_handle`.

```js
const passport = require("passport");
const NavcomStrategy = require("passport-navcom");

passport.use(
  new NavcomStrategy(
    {
      clientID: process.env.NAVCOM_CLIENT_ID,
      clientSecret: process.env.NAVCOM_CLIENT_SECRET, // omit for public + PKCE apps
      callbackURL: "http://localhost:3000/auth/navcom/callback",
      // issuer: "https://id-dev.navcom.ai", // when the sandbox exists
    },
    function (accessToken, refreshToken, profile, done) {
      console.log(profile.id, profile.rsi_handle);
      return done(null, profile);
    }
  )
);

app.get("/auth/navcom", passport.authenticate("navcom"));
app.get(
  "/auth/navcom/callback",
  passport.authenticate("navcom", { failureRedirect: "/" }),
  (req, res) => res.redirect("/")
);
```

Production issuer: `https://navcom.ai`  
Sandbox (when live): `https://id-dev.navcom.ai`  
Protocol guide: [navcom.ai/developers](https://navcom.ai/developers) and [navcom.ai/docs#navcom-id](https://navcom.ai/docs#navcom-id)

## For implementers

- Discovery: `GET {issuer}/.well-known/openid-configuration`
- `code_challenge_method` is **S256** only (`passport-oauth2` PKCE). Plain PKCE is rejected.
- Token: `POST {issuer}/oauth/token` (`authorization_code`, `refresh_token`). No `client_credentials`.
- Profile: `GET {issuer}/oauth/userinfo` or `GET {issuer}/oauth/v1/me` with `Authorization: Bearer …`
- Default scope list: `openid profile rsi`. The IdP scope for the verified handle is `rsi` (not a separate `rsi.profile` string).
- Do not log tokens or the client secret.

```js
const { createPair } = require("passport-navcom").pkce;
const { verifier, challenge } = createPair();
// challenge goes to /oauth/authorize; verifier is exchanged at /oauth/token
```
