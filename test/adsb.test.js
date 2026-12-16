"use strict"
const test = require("node:test");
const assert = require("node:assert/strict");
const adsb = require("../decoder/adsb");
const bds08 = require("../decoder/bds/bds08");

test("icao", () => {
    assert.equal(adsb().icao("8D406B902015A678D4D220AA4BDA"), "406B90");
});

test("callsign", () => {
    assert.equal(bds08().callsign("8D406B902015A678D4D220AA4BDA"), "EZY85MH_");
});

test("altitude", () => {
    assert.equal(adsb().altitude("8D40058B58C901375147EFD09357"), 39000);
});
