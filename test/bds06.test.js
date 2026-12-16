"use strict"
const test = require("node:test");
const assert = require("node:assert/strict");
const bds06 = require("../decoder/bds/bds06");
const adsb = require("../decoder/adsb");

function near(actual, expected, tol) {
    assert.ok(Math.abs(actual - expected) <= tol, `${actual} is not within ${tol} of ${expected}`);
}

const EVEN = "8CC8200A3AC8F009BCDEF2000000";
const ODD = "8FC8200A3AB8F5F893096B000000";

test("surface position with a reference", () => {
    let [lat, lon] = bds06().surface_position_with_ref(ODD, -43.5, 172.5);
    near(lat, -43.48564, 0.001);
    near(lon, 172.53942, 0.001);
});

test("surface position from an even and odd pair", () => {
    let [lat, lon] = bds06().surface_position(EVEN, ODD, 0, 2, -43.496, 172.558);
    near(lat, -43.48564, 0.001);
    near(lon, 172.53942, 0.001);
});

test("surface position in the western hemisphere", () => {
    let [, lon] = bds06().surface_position("8FE48C033A9FA184B934E744C6FD", "8FE48C033A9FA68F7C3D39B1C2F0",
        1565608663102, 1565608666214, -23.4265448, -46.4816258);
    near(lon, -46.4816258, 0.05);
});

test("surface velocity", () => {
    let v = bds06().surface_velocity(ODD);
    assert.equal(v.spd, 19);
    near(v.trk_or_hdg, 42.2, 0.1);
    assert.equal(v.vs, 0);
    assert.equal(v.spd_type, "GS");
});

test("surface movement bands", () => {
    for (let [msg, spd] of [
        ["8c3944f8400002acb23cda192b95", undefined],
        ["903a33ff40100858d34ff3cce976", 0.0],
        ["8c394c0f389b1667e947db7bb8bc", 1.0],
        ["8c3461cf398d60597b4ea434c4d7", 7.5],
        ["8c3461cf399d6059814ea81483a9", 8.0],
        ["8c3461cf3a7f3059c94e5bf4e169", 15.0],
        ["8c3950cf3dede47bac304d3b5122", 70.0],
        ["8c3933203edde47b9e2ffa5e77b8", 100.0],
        ["8d3933203fcde2a84e39e1c6c5bc", 175.0],
    ]) {
        assert.equal(bds06().surface_velocity(msg).spd, spd);
    }
});

test("ADS-B dispatches surface messages", () => {
    let [lat, lon] = adsb().position(EVEN, ODD, 0, 2, -43.496, 172.558);
    near(lat, -43.48564, 0.001);
    near(lon, 172.53942, 0.001);
    assert.equal(adsb().velocity(ODD).spd, 19);
    assert.throws(() => adsb().position(EVEN, ODD, 0, 2), /reference position/);
});
