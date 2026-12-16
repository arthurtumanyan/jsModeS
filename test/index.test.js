"use strict"
const test = require("node:test");
const assert = require("node:assert/strict");
const jsmodes = require("..");

test("package entry point exposes the decoders", () => {
    assert.equal(jsmodes.common().icao("8D406B902015A678D4D220AA4BDA"), "406B90");
    assert.equal(jsmodes.adsb().callsign("8D406B902015A678D4D220AA4BDA"), "EZY85MH_");
    assert.equal(jsmodes.commb().cs20("A000083E202CC371C31DE0AA1CCF"), "KLM1017_");
    assert.equal(jsmodes.bds().infer("A00004128F39F91A7E27C46ADC21"), "BDS60");
    assert.equal(jsmodes.allcall().icao("5D484FDEA248F5"), "484FDE");
    assert.equal(jsmodes.surv().identity("2A00516D492B80"), "0356");
    assert.equal(jsmodes.uplink().uplink_icao("20A73040A351B1"), "4840D6");
    assert.equal(jsmodes.uncertainty.NUCp[9].HPL, 7.5);
    assert.ok(Math.abs(jsmodes.aero.mach2cas(0.3, 0) / jsmodes.aero.kts - 198.44) < 0.01);
});
