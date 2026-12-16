"use strict"
const test = require("node:test");
const assert = require("node:assert/strict");
const bds08 = require("../decoder/bds/bds08");

test("category", () => {
    assert.equal(bds08().category("8D406B902015A678D4D220AA4BDA"), 0);
});

test("callsign drops every invalid character", () => {
    assert.equal(bds08().callsign("8D4840D620042C40C808200396E3"), "AB12__");
});

test("callsign rejects a message that is not ADS-B", () => {
    assert.throws(() => bds08().callsign("A0001838201584F23468207CDFA5"),
        /A0001838201584F23468207CDFA5: Not an identification message/);
});
