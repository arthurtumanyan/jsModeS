"use strict"
const test = require("node:test");
const assert = require("node:assert/strict");
const bds53 = require("../decoder/bds/bds53");

function near(actual, expected, tol) {
    assert.ok(Math.abs(actual - expected) <= tol, `${actual} is not within ${tol} of ${expected}`);
}

// Synthetic DF 20 replies, parity not set
// heading 45, IAS 250 kt, Mach 0.6, TAS 300.5 kt, vertical rate +1024 ft/min
const CLIMB = "A00000009009F525C96610000000";
// heading 315 (-45), vertical rate -1024 ft/min, other fields absent
const DESCENT = "A0000000F00000000003F0000000";

test("air-referenced state vector", () => {
    assert.equal(bds53().hdg53(CLIMB), 45);
    assert.equal(bds53().ias53(CLIMB), 250);
    near(bds53().mach53(CLIMB), 0.6, 1e-9);
    assert.equal(bds53().tas53(CLIMB), 300.5);
    assert.equal(bds53().vr53(CLIMB), 1024);
    assert.equal(bds53().is53(CLIMB), true);
});

test("negative heading and vertical rate", () => {
    assert.equal(bds53().hdg53(DESCENT), 315);
    assert.equal(bds53().vr53(DESCENT), -1024);
    assert.equal(bds53().ias53(DESCENT), undefined);
});

test("empty reply", () => {
    assert.equal(bds53().is53("A000000000000000000000000000"), false);
});
