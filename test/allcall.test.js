"use strict"
const test = require("node:test");
const assert = require("node:assert/strict");
const allcall = require("../decoder/allcall");

const MSG = "5D484FDEA248F5";

test("all-call reply", () => {
    assert.equal(allcall().icao(MSG), "484FDE");
    assert.equal(allcall().interrogator(MSG), "SI6");
    assert.equal(allcall().capability(MSG).ca, 5);
});

test("rejects other downlink formats", () => {
    const adsb = "8D406B902015A678D4D220AA4BDA";
    for (const f of ["icao", "interrogator", "capability"]) {
        assert.throws(() => allcall()[f](adsb), /expect 11, got 17/);
    }
});
