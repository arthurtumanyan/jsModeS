"use strict"
const test = require("node:test");
const assert = require("node:assert/strict");
const bds20 = require("../decoder/bds/bds20");
const bds40 = require("../decoder/bds/bds40");

test("BDS 2,0 callsign", () => {
    assert.equal(bds20().cs20("A000083E202CC371C31DE0AA1CCF"), "KLM1017_");
    assert.equal(bds20().cs20("A0001993202422F2E37CE038738E"), "IBK2873_");
    assert.equal(bds20().is20("A000083E202CC371C31DE0AA1CCF"), true);
});

test("BDS 4,0 selected altitude and pressure", () => {
    assert.equal(bds40().select40mcp("A000029C85E42F313000007047D3"), 3008);
    assert.equal(bds40().select40fms("A000029C85E42F313000007047D3"), 3008);
    assert.equal(bds40().p40baro("A000029C85E42F313000007047D3"), 1020.0);
    assert.equal(bds40().is40("A000029C85E42F313000007047D3"), true);
});
