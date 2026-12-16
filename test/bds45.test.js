"use strict"
const test = require("node:test");
const assert = require("node:assert/strict");
const bds45 = require("../decoder/bds/bds45");

// Synthetic DF 20 reply, parity not set: turbulence 2, -3.5 C,
// static pressure 250 hPa, radio height 1600 ft, other hazards absent
const MSG = "A0000000C001FCA3EA0C80000000";

test("hazard report fields", () => {
    assert.equal(bds45().is45(MSG), true);
    assert.equal(bds45().turb45(MSG), 2);
    assert.equal(bds45().ws45(MSG), undefined);
    assert.equal(bds45().mb45(MSG), undefined);
    assert.equal(bds45().ic45(MSG), undefined);
    assert.equal(bds45().wv45(MSG), undefined);
    assert.equal(bds45().temp45(MSG), -3.5);
    assert.equal(bds45().p45(MSG), 250);
    assert.equal(bds45().rh45(MSG), 1600);
});

test("register check rejects a temperature out of range", () => {
    assert.equal(bds45().is45("A000000000016400000000000000"), false);
});
