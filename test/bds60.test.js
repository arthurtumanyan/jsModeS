"use strict"
const test = require("node:test");
const assert = require("node:assert/strict");
const bds60 = require("../decoder/bds/bds60");

function near(actual, expected, tol) {
    assert.ok(Math.abs(actual - expected) <= tol, `${actual} is not within ${tol} of ${expected}`);
}

const MSG = "A00004128F39F91A7E27C46ADC21";

test("heading and speed report", () => {
    near(bds60().hdg60(MSG), 42.71484, 1e-5);
    assert.equal(bds60().ias60(MSG), 252);
    assert.equal(bds60().mach60(MSG), 0.42);
    assert.equal(bds60().vr60baro(MSG), -1920);
    assert.equal(bds60().vr60ins(MSG), -1920);
    assert.equal(bds60().is60(MSG), true);
});

test("register check compares IAS with Mach at the reply altitude", () => {
    // MSG with the indicated airspeed changed to 300 kt, parity not updated
    assert.equal(bds60().is60("A00004128F3A591A7E27C46ADC21"), false);
});
