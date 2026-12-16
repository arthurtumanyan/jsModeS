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

test("capability text", () => {
    // Synthetic replies, parity not set
    assert.equal(allcall().capability("5E484FDE000000").text,
        "level 2 transponder, ability to set CA to 7, either airborne or ground");
    assert.equal(allcall().capability("5F484FDE000000").text,
        "Downlink Request value is not 0, or the Flight Status is 2, 3, 4 or 5, and either airborne or on the ground");
});
