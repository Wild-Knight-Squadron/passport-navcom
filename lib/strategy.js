"use strict";

const OAuth2Strategy = require("passport-oauth2");
const pkce = require("./pkce");

const PRODUCTION = "https://navcom.ai";
const SANDBOX = "https://id-dev.navcom.ai";
const DEFAULT_SCOPE = ["openid", "profile", "rsi.profile"];

function issuerBase(options) {
  if (options.issuer) return String(options.issuer).replace(/\/$/, "");
  if (options.sandbox) return SANDBOX;
  return PRODUCTION;
}

class Strategy extends OAuth2Strategy {
  constructor(options, verify) {
    const opts = options || {};
    const issuer = issuerBase(opts);
    const scope = opts.scope || DEFAULT_SCOPE;
    super(
      {
        authorizationURL: opts.authorizationURL || `${issuer}/oauth/authorize`,
        tokenURL: opts.tokenURL || `${issuer}/oauth/token`,
        clientID: opts.clientID,
        clientSecret: opts.clientSecret || "",
        callbackURL: opts.callbackURL,
        scope,
        state: opts.state !== false,
        pkce: true,
        customHeaders: opts.customHeaders,
        scopeSeparator: " ",
      },
      verify
    );
    this.name = "navcom";
    this._issuer = issuer;
    this._userinfoURL = opts.userinfoURL || `${issuer}/oauth/userinfo`;
    this._meURL = opts.meURL || `${issuer}/oauth/v1/me`;
    this._scope = scope;
  }

  authorizationParams(options) {
    const params = super.authorizationParams ? super.authorizationParams(options) : {};
    params.code_challenge_method = "S256";
    return params;
  }

  userProfile(accessToken, done) {
    this._oauth2.useAuthorizationHeaderforGET(true);
    const url = this._userinfoURL;
    this._oauth2.get(url, accessToken, (err, body) => {
      if (err) {
        return done(err);
      }
      let json;
      try {
        json = JSON.parse(body);
      } catch (parseErr) {
        return done(parseErr);
      }
      const profile = {
        provider: "navcom",
        id: json.sub,
        displayName: json.name || json.rsi_handle || null,
        rsi_handle: json.rsi_handle || null,
        rsi_verified: json.rsi_verified,
        _json: json,
      };
      return done(null, profile);
    });
  }
}

Strategy.PRODUCTION_ISSUER = PRODUCTION;
Strategy.SANDBOX_ISSUER = SANDBOX;
Strategy.DEFAULT_SCOPE = DEFAULT_SCOPE;
Strategy.pkce = pkce;

module.exports = Strategy;
