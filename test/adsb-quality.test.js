"use strict"
const test = require("node:test");
const assert = require("node:assert/strict");
const adsb = require("../decoder/adsb");

// Synthetic messages, parity not set:
// operational status (TC 31): version 2, NIC supplement 1, NACp 9, SIL 3, SIL supplement 1, NIC C 1
const TC31 = "8D4840D6F8001000005932000000";
// target state and status (TC 29): NACp 10, SIL 2, SIL supplement 0
const TC29 = "8D4840D6E8000000014800000000";
// airborne velocity (TC 19) with NUCv/NACv 7, which the tables do not define
const TC19 = "8D4840D699380000000000000000";

test("odd/even flag is a number", () => {
    assert.equal(adsb().oe_flag("8D40621D58C382D690C8AC2863A7"), 0);
    assert.equal(adsb().oe_flag("8D40621D58C386435CC412692AD6"), 1);
});

test("version", () => {
    assert.equal(adsb().version(TC31), 2);
});

test("NUCp of a barometric position has no vertical radius", () => {
    assert.deepEqual(adsb().nuc_p("8D40058B58C901375147EFD09357"),
        {NUCp: 7, HPL: 185, RCu: 93, RCv: undefined});
});

test("NUCp of a GNSS height position", () => {
    // 8D40058B58C901375147EFD09357 with the typecode changed to 20
    assert.deepEqual(adsb().nuc_p("8D40058BA0C901375147EFD09357"),
        {NUCp: 9, HPL: 7.5, RCu: 3, RCv: 4});
});

test("NUCp rejects other messages", () => {
    assert.throws(() => adsb().nuc_p("8D406B902015A678D4D220AA4BDA"));
    assert.throws(() => adsb().nuc_p("8D485020994409940838175B284F"));
});

test("NUCv and NACv", () => {
    assert.deepEqual(adsb().nuc_v("8D485020994409940838175B284F"),
        {NUCv: 0, HVE: undefined, VVE: undefined});
    assert.deepEqual(adsb().nuc_v(TC19), {NUCv: 7, HVE: undefined, VVE: undefined});
    assert.deepEqual(adsb().nac_v(TC19), {NACv: 7, HFOMr: undefined, VFOMr: undefined});
});

test("NIC version 1", () => {
    assert.deepEqual(adsb().nic_v1("8D40058B58C901375147EFD09357", 1), {NIC: 9, Rc: 75, VPL: 112});
    assert.deepEqual(adsb().nic_v1("8D40058B58C901375147EFD09357", 0), {NIC: 8, Rc: 185, VPL: undefined});
});

test("NIC version 2", () => {
    assert.deepEqual(adsb().nic_v2("8D40058B58C901375147EFD09357", 1, 1), {NIC: 9, Rc: 75});
    assert.deepEqual(adsb().nic_v2("8D40058B58C901375147EFD09357", 1, 0), {NIC: undefined, Rc: undefined});
    assert.throws(() => adsb().nic_v2("8D406B902015A678D4D220AA4BDA", 0, 0));
});

test("NIC supplements", () => {
    assert.equal(adsb().nic_s(TC31), 1);
    assert.deepEqual(adsb().nic_a_c(TC31), {nic_a: 1, nic_c: 1});
    assert.equal(adsb().nic_b("8D40058B58C901375147EFD09357"), 0);
    // the same message with the NIC B bit set
    assert.equal(adsb().nic_b("8D40058B59C901375147EFD09357"), 1);
});

test("NACp", () => {
    assert.deepEqual(adsb().nac_p(TC31), {NACp: 9, EPU: 30, VEPU: 45});
    assert.deepEqual(adsb().nac_p(TC29), {NACp: 10, EPU: 10, VEPU: 15});
});

test("SIL", () => {
    assert.deepEqual(adsb().sil(TC31, 2), {PE_RCu: 1e-7, PE_VPL: 2e-7, base: "sample"});
    assert.deepEqual(adsb().sil(TC29, 2), {PE_RCu: 1e-5, PE_VPL: 1e-5, base: "hour"});
    assert.deepEqual(adsb().sil(TC31, 1), {PE_RCu: 1e-7, PE_VPL: 2e-7, base: "unknown"});
});
