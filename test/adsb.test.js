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

test("register functions are available from the ADS-B decoder", () => {
    const decoder = adsb();
    assert.equal(decoder.callsign("8D406B902015A678D4D220AA4BDA"), "EZY85MH_");
    assert.equal(decoder.category("8D406B902015A678D4D220AA4BDA"), 0);
    assert.equal(decoder.altitude_diff("8D485020994409940838175B284F"), 550);
    assert.equal(decoder.emergency_squawk("8DA2C1B6E112B600000000760759"), "6513");
    assert.equal(decoder.selected_altitude("8DA05629EA21485CBF3F8CADAEEB").alt, 16992);
    assert.deepEqual(
        decoder.airborne_position("8D40621D58C382D690C8AC2863A7", "8D40621D58C386435CC412692AD6", 1, 0),
        [52.2572021484375, 3.91937255859375]);
    assert.deepEqual(decoder.surface_position_with_ref("8FC8200A3AB8F5F893096B000000", -43.5, 172.5),
        [-43.48564406572762, 172.53941672188895]);
    assert.equal(decoder.altitude("8D40058B58C901375147EFD09357"), 39000);
});
