"use strict"
const test = require("node:test");
const assert = require("node:assert/strict");
const uplink = require("../decoder/uplink");

// Synthetic interrogations. The address/parity field is the parity of the
// data XOR the high-order 24 bits of A(x) * G(x), as in ICAO Annex 10 Vol IV.
const UF4_DI7 = "20A73040A351B1";               // 4840D6, RR 20, DI 7, II 3, RRS 0, lockout
const UF4_DI3 = "20AB3200BD3036";               // 3C4DD2, RR 21, DI 3, SI 12, RRS 0, lockout
const UF20 = "A0A72400000000000000006A06B4";    // ABCDEF, RR 20, DI 7, II 2, RRS 4
const UF11 = "59AA00006ED04E";                  // 406B90, PR 3, IC 5, CL 2
const UF4_DI0 = "20006000DE8D76";               // 123456, RR 0, DI 0, II 6

test("address from the address/parity field", () => {
    assert.equal(uplink().uplink_icao(UF4_DI7), "4840D6");
    assert.equal(uplink().uplink_icao(UF4_DI3), "3C4DD2");
    assert.equal(uplink().uplink_icao(UF20), "ABCDEF");
    assert.equal(uplink().uplink_icao(UF11), "406B90");
    assert.equal(uplink().uplink_icao(UF4_DI0), "123456");
});

test("uplink format", () => {
    assert.equal(uplink().uf(UF4_DI7), 4);
    assert.equal(uplink().uf(UF20), 20);
    assert.equal(uplink().uf(UF11), 11);
});

test("requested register", () => {
    assert.equal(uplink().bds(UF4_DI7), "40");
    assert.equal(uplink().bds(UF4_DI3), "50");
    assert.equal(uplink().bds(UF20), "44");
    assert.equal(uplink().bds(UF4_DI0), undefined);
    assert.equal(uplink().bds(UF11), undefined);
});

test("interrogator code, probability of reply and lockout", () => {
    assert.equal(uplink().ic(UF4_DI7), "II3");
    assert.equal(uplink().ic(UF4_DI3), "SI12");
    assert.equal(uplink().ic(UF11), "SI21");
    assert.equal(uplink().pr(UF11), 3);
    assert.equal(uplink().pr(UF4_DI7), undefined);
    assert.equal(uplink().lockout(UF4_DI7), true);
    assert.equal(uplink().lockout(UF4_DI3), true);
    assert.equal(uplink().lockout(UF4_DI0), false);
    assert.equal(uplink().lockout(UF11), undefined);
});

test("all fields", () => {
    assert.deepEqual(uplink().uplink_fields(UF20),
        {DI: 7, IC: "II2", LOS: false, PR: "", RR: 20, RRS: 4, BDS: "44"});
    assert.deepEqual(uplink().uplink_fields(UF11),
        {DI: "", IC: "SI21", LOS: false, PR: 3, RR: "", RRS: "", BDS: ""});
});
