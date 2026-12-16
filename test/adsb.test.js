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

test("position from an even and odd pair", () => {
    const [lat, lon] = adsb().position(
        "8D40058B58C901375147EFD09357", "8D40058B58C904A87F402D3B8C59", 1446332400, 1446332405);
    assert.ok(Math.abs(lat - 49.81755) < 1e-3);
    assert.ok(Math.abs(lon - 6.08442) < 1e-3);
});

test("position with a reference of an airborne message", () => {
    const [lat, lon] = adsb().position_with_ref("8D40058B58C901375147EFD09357", 49.0, 6.0);
    assert.ok(Math.abs(lat - 49.82410) < 1e-3);
    assert.ok(Math.abs(lon - 6.06785) < 1e-3);
});

test("surface position needs both reference coordinates", () => {
    assert.throws(() => adsb().position(
        "8CC8200A3AC8F009BCDEF2000000", "8FC8200A3AB8F5F893096B000000", 0, 2, -43.496),
        /reference position/);
});
