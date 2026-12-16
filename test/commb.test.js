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

test("Comm-B decoder exposes the register functions", () => {
    const commb = require("../decoder/commb")();
    const msg50 = "A000139381951536E024D4CCF6B5";
    const msg60 = "A00004128F39F91A7E27C46ADC21";

    assert.equal(commb.is10("A800178D10010080F50000D5893C"), true);
    assert.equal(commb.ovc10("A800178D10010080F50000D5893C"), 0);
    assert.equal(commb.is17("A0000638FA81C10000000081A92F"), true);
    assert.equal(commb.cs20("A000083E202CC371C31DE0AA1CCF"), "KLM1017_");
    assert.equal(commb.select40mcp("A000029C85E42F313000007047D3"), 3008);
    assert.equal(commb.p45("A0000000C001FCA3EA0C80000000"), 250);

    assert.ok(Math.abs(commb.roll50(msg50) - 2.1) < 0.021);
    assert.ok(Math.abs(commb.roll50("A0001691FFD263377FFCE02B2BF9") + 0.35) < 0.0035);
    assert.ok(Math.abs(commb.trk50(msg50) - 114.258) < 0.1);
    assert.equal(commb.gs50(msg50), 438);
    assert.equal(commb.rtrk50(msg50), 0.125);
    assert.equal(commb.tas50(msg50), 424);

    assert.ok(Math.abs(commb.hdg60(msg60) - 42.71484) < 1e-5);
    assert.equal(commb.ias60(msg60), 252);
    assert.equal(commb.mach60(msg60), 0.42);
    assert.equal(commb.vr60baro(msg60), -1920);
    assert.equal(commb.vr60ins(msg60), -1920);
});
