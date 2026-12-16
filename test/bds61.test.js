"use strict"
const test = require("node:test");
const assert = require("node:assert/strict");
const bds61 = require("../decoder/bds/bds61");

test("aircraft status", () => {
    const msg = "8DA2C1B6E112B600000000760759";
    assert.equal(bds61().emergency_squawk(msg), "6513");
    assert.equal(bds61().is_emergency(msg), false);
    assert.equal(bds61().emergency_state(msg), 0);
});

test("rejects other messages", () => {
    assert.throws(() => bds61().emergency_squawk("8D406B902015A678D4D220AA4BDA"),
        /8D406B902015A678D4D220AA4BDA: Not an airborne status message/);
});
