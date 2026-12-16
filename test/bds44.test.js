"use strict"
const test = require("node:test");
const assert = require("node:assert/strict");
const bds44 = require("../decoder/bds/bds44");

// Synthetic DF 20 replies, parity not set
// wind 30 kt from 90 degrees, -10.75 C, humidity 50 %
const MSG = "A0000000187901F5400060000000";
// the same wind with +150 C, or +75 C on the alternative scale, both out of range
const HOT = "A000000018790096000000000000";

test("wind, temperature and humidity", () => {
    assert.deepEqual(bds44().wind44(MSG), {speed: 30, direction: 90});
    assert.deepEqual(bds44().temp44(MSG), {temp: -10.75, temp_alternative: -5.375});
    assert.equal(bds44().hum44(MSG), 50);
    assert.equal(bds44().p44(MSG), undefined);
    assert.equal(bds44().turb44(MSG), undefined);
});

test("no wind", () => {
    assert.deepEqual(bds44().wind44("A000000010000000000000000000"),
        {speed: undefined, direction: undefined});
});

test("register check", () => {
    assert.equal(bds44().is44(MSG), true);
    assert.equal(bds44().is44(HOT), false);
});
