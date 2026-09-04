"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const { challengeS256, createPair } = require("../lib/pkce");
const Strategy = require("../lib/strategy");

test("default scopes are openid profile rsi.profile", () => {
  assert.deepEqual(Strategy.DEFAULT_SCOPE, ["openid", "profile", "rsi.profile"]);
});

test("production and sandbox issuers", () => {
  assert.equal(Strategy.PRODUCTION_ISSUER, "https://navcom.ai");
  assert.equal(Strategy.SANDBOX_ISSUER, "https://id-dev.navcom.ai");
});

test("PKCE S256 challenge is URL-safe SHA-256", () => {
  const verifier = "a".repeat(43);
  const challenge = challengeS256(verifier);
  assert.match(challenge, /^[A-Za-z0-9_-]+$/);
  assert.notEqual(challenge, verifier);
  const pair = createPair();
  assert.equal(pair.method, "S256");
  assert.equal(pair.challenge, challengeS256(pair.verifier));
});

test("strategy points at authorize, token, userinfo", () => {
  const s = new Strategy(
    {
      clientID: "navcom-demo",
      callbackURL: "http://localhost:3000/cb",
    },
    () => {}
  );
  assert.equal(s.name, "navcom");
  assert.equal(s._issuer, "https://navcom.ai");
  assert.match(s._oauth2._authorizeUrl, /\/oauth\/authorize$/);
  assert.match(s._oauth2._accessTokenUrl, /\/oauth\/token$/);
  assert.match(s._userinfoURL, /\/oauth\/userinfo$/);
  assert.match(s._meURL, /\/oauth\/v1\/me$/);
});

test("sandbox issuer when requested", () => {
  const s = new Strategy(
    { clientID: "navcom-demo", callbackURL: "http://localhost/cb", sandbox: true },
    () => {}
  );
  assert.equal(s._issuer, "https://id-dev.navcom.ai");
});

test("authorizationParams force S256", () => {
  const s = new Strategy(
    { clientID: "navcom-demo", callbackURL: "http://localhost/cb" },
    () => {}
  );
  const params = s.authorizationParams({});
  assert.equal(params.code_challenge_method, "S256");
});

test("strategy source has no client_credentials helper", () => {
  const fs = require("fs");
  const path = require("path");
  const src = fs.readFileSync(path.join(__dirname, "../lib/strategy.js"), "utf8");
  assert.equal(src.includes("client_credentials"), false);
  assert.equal(src.includes("client_credentials"), false);
});
