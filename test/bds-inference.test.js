"use strict"
const test = require("node:test");
const assert = require("node:assert/strict");
const bds = require("../decoder/bds");

test("infer the register of extended squitters", () => {
    assert.equal(bds().infer("8D406B902015A678D4D220AA4BDA"), "BDS08");
    assert.equal(bds().infer("8FC8200A3AB8F5F893096B000000"), "BDS06");
    assert.equal(bds().infer("8D40058B58C901375147EFD09357"), "BDS05");
    assert.equal(bds().infer("8D485020994409940838175B284F"), "BDS09");
});

test("infer the register of Comm-B replies", () => {
    assert.equal(bds().infer("A800178D10010080F50000D5893C"), "BDS10");
    assert.equal(bds().infer("A0000638FA81C10000000081A92F"), "BDS17");
    assert.equal(bds().infer("A0001838201584F23468207CDFA5"), "BDS20");
    assert.equal(bds().infer("A0001839CA3800315800007448D9"), "BDS40");
    assert.equal(bds().infer("A000139381951536E024D4CCF6B5"), "BDS50");
    assert.equal(bds().infer("A00004128F39F91A7E27C46ADC21"), "BDS60");
    assert.equal(bds().infer("A0000000C001FCA3EA0C80000000", true), "BDS45");
    assert.equal(bds().infer("A000000000000000000000ABCDEF"), "EMPTY");
});

test("tell BDS 5,0 from BDS 6,0 with a reference state", () => {
    assert.equal(bds().is50or60("A0001838201584F23468207CDFA5", 0, 0, 0), undefined);
    assert.equal(bds().is50or60("A8001EBCFFFB23286004A73F6A5B", 320, 250, 14000), "BDS50");
    assert.equal(bds().is50or60("A8001EBCFE1B29287FDCA807BCFC", 320, 250, 14000), "BDS50");
});
