"use strict"
const test = require("node:test");
const assert = require("node:assert/strict");
const surv = require("../decoder/surv");

test("flight status", () => {
    assert.deepEqual(surv().fs("2A00516D492B80"), {fs: 2, text: "alert, no SPI, aircraft is airborne"});
});

test("downlink request", () => {
    assert.deepEqual(surv().dr("2A00516D492B80"), {dr: 0, text: "no downlink request"});
});

test("utility message", () => {
    assert.deepEqual(surv().um("200CBE4ED80137"),
        {iis: 9, ids: 1, ids_text: "Comm-B interrogator identifier code"});
});

test("identity and altitude", () => {
    assert.equal(surv().identity("2A00516D492B80"), "0356");
    assert.equal(surv().altitude("20001718029FCD"), 36000);
});

test("rejects other downlink formats", () => {
    assert.throws(() => surv().fs("8D406B902015A678D4D220AA4BDA"), /expect 4 or 5, got 17/);
});
