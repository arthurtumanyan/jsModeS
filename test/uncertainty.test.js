"use strict"
const test = require("node:test");
const assert = require("node:assert/strict");
const uncertainty = require("../decoder/uncertainty");

test("every table is exported", () => {
    assert.equal(uncertainty.NA, undefined);
    assert.equal(uncertainty.TC_NUCp_lookup[11], 7);
    assert.deepEqual(uncertainty.TC_NICv1_lookup[11], {1: 9, 0: 8});
    assert.deepEqual(uncertainty.TC_NICv2_lookup[7], {2: 9, 0: 8});
    assert.equal(uncertainty.NUCp[7].HPL, 185);
    assert.equal(uncertainty.NUCv[1].VVE, 15.2);
    assert.equal(uncertainty.NACp[9].EPU, 30);
    assert.equal(uncertainty.NACv[2].HFOMr, 3);
    assert.equal(uncertainty.SIL[3].PE_RCu, 1e-7);
    assert.equal(uncertainty.NICv1[9][1].VPL, 112);
    assert.equal(uncertainty.NICv2[6][1].Rc, 556);
});
