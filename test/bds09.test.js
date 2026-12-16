"use strict"
const test = require("node:test");
const assert = require("node:assert/strict");
const bds09 = require("../decoder/bds/bds09");

function near(actual, expected, tol) {
    assert.ok(Math.abs(actual - expected) <= tol, `${actual} is not within ${tol} of ${expected}`);
}

test("ground speed", () => {
    let v = bds09().airborne_velocity("8D485020994409940838175B284F");
    assert.equal(v.spd, 159);
    near(v.trk_or_hdg, 182.88, 0.1);
    assert.equal(v.vs, -832);
    assert.equal(v.spd_type, "GS");
});

test("airspeed and heading", () => {
    let v = bds09().airborne_velocity("8DA05F219B06B6AF189400CBC33F");
    assert.equal(v.spd, 375);
    near(v.trk_or_hdg, 243.98, 0.1);
    assert.equal(v.vs, -2304);
    assert.equal(v.spd_type, "TAS");
});

test("airspeed with heading due north", () => {
    let v = bds09().airborne_velocity("8D4841409B04000CA04400000000");
    assert.deepEqual(v, {spd: 100, trk_or_hdg: 0, vs: 1024, spd_type: "IAS"});
});

test("source fields", () => {
    let v = bds09().airborne_velocity("8DA05F219B06B6AF189400CBC33F", true);
    assert.equal(v.dir_type, "MAGNETIC_NORTH");
    assert.equal(v.vr_source, "BARO");
});

test("vertical rate sign", () => {
    for (let [msg, vs] of [
        ["8d3461cf9908388930080f948ea1", 64],
        ["8d3461cf9908558e100c1071eb67", 128],
        ["8d3461cf99085a8f10400f80e6ac", 960],
        ["8d394c0f990c4932780838866883", -64],
    ]) {
        assert.equal(bds09().airborne_velocity(msg).vs, vs);
    }
});

test("altitude difference", () => {
    assert.equal(bds09().altitude_diff("8D485020994409940838175B284F"), 550);
});
