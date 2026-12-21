// backend/tests/setup-env.js
//
// Jest setupFiles entry — runs ONCE before any test file is loaded.
//
// Several modules in this codebase validate their configuration at module
// load (middleware/auth.js — JWT_SECRET/REFRESH_SECRET; harjoot/config.js —
// HARJOOT_API_BASE_URL/HARJOOT_PARTNER_API_KEY). When jest does the initial
// `require` of those modules, missing env vars throw and the suite never
// starts. We seed harmless dummy values here.
//
// The `||=` operator only writes when the variable is unset, so a real
// environment (CI override, .env, a developer's terminal) always wins.

// Runs first: no test file may start while a database URL points off this machine.
require("./guardLocalDatabase").assertLocalDatabase();

process.env.JWT_SECRET              ||= "test_jwt_secret";
process.env.REFRESH_SECRET          ||= "test_refresh_secret";
process.env.HARJOOT_API_BASE_URL    ||= "https://test.harjoot.local";
process.env.HARJOOT_PARTNER_API_KEY ||= "test-partner-key";
process.env.TREASURY_ADDRESS        ||= "0x0000000000000000000000000000000000000bee";
process.env.HACK_TOKEN_ADDRESS      ||= "0x0000000000000000000000000000000000000ace";
// services/emailService.js builds `new Resend(key)` at load and throws without a key, so any
// suite that loads a router needs one even though no email is sent. CI has no .env.
process.env.RESEND_API_KEY          ||= "test-resend-key";
// Chain reads default to mock in test so anything that incidentally calls
// the polygonProvider factory gets an in-process stub instead of trying to
// hit a real RPC. Tests that exercise the real branch must opt in by
// resetting modules and unsetting this var explicitly.
process.env.CHAIN_USE_MOCK          ||= "true";
