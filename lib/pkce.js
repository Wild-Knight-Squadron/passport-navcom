"use strict";

const crypto = require("crypto");

function randomVerifier(bytes = 32) {
  return crypto.randomBytes(bytes).toString("base64url");
}

function challengeS256(verifier) {
  return crypto.createHash("sha256").update(verifier).digest("base64url");
}

function createPair() {
  const verifier = randomVerifier();
  return { verifier, challenge: challengeS256(verifier), method: "S256" };
}

module.exports = { randomVerifier, challengeS256, createPair };
