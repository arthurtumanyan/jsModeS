"use strict"
const test = require("node:test");
const assert = require("node:assert/strict");
const aero = require("../extra/aero");

function near(actual, expected, tol) {
    assert.ok(Math.abs(actual - expected) <= tol, `${actual} is not within ${tol} of ${expected}`);
}

test("Mach to calibrated airspeed", () => {
    near(aero.mach2cas(0.3, 0) / aero.kts, 198.44, 0.01);
    near(aero.mach2cas(0.8, 35000 * aero.ft) / aero.kts, 271.89, 0.01);
});

test("Mach and calibrated airspeed to true airspeed", () => {
    near(aero.mach2tas(0.8, 35000 * aero.ft) / aero.kts, 461.14, 0.01);
    near(aero.cas2tas(250 * aero.kts, 10000 * aero.ft) / aero.kts, 288.71, 0.01);
});
