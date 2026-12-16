"use strict"
const test = require("node:test");
const assert = require("node:assert/strict");
const bds50 = require("../decoder/bds/bds50");

function near(actual, expected, tol) {
    assert.ok(Math.abs(actual - expected) <= tol, `${actual} is not within ${tol} of ${expected}`);
}

test("track and turn report", () => {
    const msg1 = "A000139381951536E024D4CCF6B5";
    const msg2 = "A0001691FFD263377FFCE02B2BF9";
    near(bds50().roll50(msg1), 2.1, 0.021);
    near(bds50().roll50(msg2), -0.35, 0.0035);
    near(bds50().trk50(msg1), 114.258, 0.1);
    assert.equal(bds50().gs50(msg1), 438);
    assert.equal(bds50().rtrk50(msg1), 0.125);
    assert.equal(bds50().tas50(msg1), 424);
    assert.equal(bds50().is50(msg1), true);
});

test("register check with zero ground speed", () => {
    // Synthetic reply, parity not set: ground speed 0 kt, true airspeed 500 kt
    assert.equal(bds50().is50("A0000000000001000004FA000000"), false);
});
