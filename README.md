# passport-navcom

Passport strategy for **Sign in with NAVCOM**. PKCE S256 only. Default scopes: `openid profile rsi.profile`.

There is **no** `client_credentials` helper. This ticket does **not** npm-publish (no invented npm org). Clone the public repo:

```bash
git clone https://github.com/Wild-Knight-Squadron/passport-navcom.git
```

Install from GitHub when you want a package path:

```bash
npm install github:Wild-Knight-Squadron/passport-navcom
```

## 5-minute path (layman)

1. Read [navcom.ai/developers](https://navcom.ai/developers). No account required to read.
2. Log in only to mint a `client_id`. Add a callback URL (`https://…` or `http://localhost` while you develop).
3. Send the player to NAVCOM with PKCE S256.
4. On the callback, exchange the code, then call userinfo or `GET /oauth/v1/me`.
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
      sandbox: true, // https://id-dev.navcom.ai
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
Sandbox: `https://id-dev.navcom.ai` (TLS 526 is expected until the P4 origin cert)  
Protocol guide: [navcom.ai/developers](https://navcom.ai/developers)

## For implementers

- Discovery: `GET {issuer}/.well-known/openid-configuration`
- `code_challenge_method` is **S256** only. Plain PKCE is rejected.
- Token: `POST {issuer}/oauth/token` (`authorization_code`, `refresh_token`). No `client_credentials`.
- Profile: `GET {issuer}/oauth/userinfo` or `GET {issuer}/oauth/v1/me`
- Default scope list: `openid profile rsi.profile` (`rsi` remains an accepted alias)
- Do not log tokens or the client secret.
