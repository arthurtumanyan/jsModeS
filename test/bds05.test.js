"use strict"
const test = require("node:test");
const assert = require("node:assert/strict");
const bds05 = require("../decoder/bds/bds05");

function near(actual, expected, tol = 1e-3) {
    assert.ok(Math.abs(actual - expected) < tol, `${actual} is not within ${tol} of ${expected}`);
}

test("airborne position from an even and odd pair", () => {
    const [lat, lon] = bds05().airborne_position(
        "8D40058B58C901375147EFD09357", "8D40058B58C904A87F402D3B8C59", 1446332400, 1446332405);
    near(lat, 49.81755);
    near(lon, 6.08442);
});

test("airborne position with the frames swapped", () => {
    const [lat, lon] = bds05().airborne_position(
        "8D40058B58C904A87F402D3B8C59", "8D40058B58C901375147EFD09357", 1446332405, 1446332400);
    near(lat, 49.81755);
    near(lon, 6.08442);
});

test("airborne position in the southern hemisphere", () => {
    let [lat, lon] = bds05().airborne_position(
        "8D4840D658C381CF8024484B8ED1", "8D4840D658C385E9E9B2DAA92149", 0, 1);
    near(lat, -9.28418);
    near(lon, 79.75441);
    [lat, lon] = bds05().airborne_position(
        "8D4840D658C381427C831FDEEDC3", "8D4840D658C385C5A79F256C181E", 0, 1);
    near(lat, -46.11042);
    near(lon, 160.29745);
});

test("airborne position with a reference", () => {
    let [lat, lon] = bds05().airborne_position_with_ref("8D40058B58C901375147EFD09357", 49.0, 6.0);
    near(lat, 49.82410);
    near(lon, 6.06785);
    [lat, lon] = bds05().airborne_position_with_ref("8D40058B58C904A87F402D3B8C59", 49.0, 6.0);
    near(lat, 49.81755);
    near(lon, 6.08442);
});

test("airborne position with a reference in the southern hemisphere", () => {
    const [lat, lon] = bds05().airborne_position_with_ref("8D4840D658C381666728F60B0AD3", -33.0, 151.0);
    near(lat, -33.9);
    near(lon, 151.2);
});

test("airborne position with a reference on a zone boundary", () => {
    const [lat, lon] = bds05().airborne_position_with_ref(
        "8D06A15358BF17FF7D4A84B47B95", 30.508474576271183, 7.2 * 5.0 + 3e-15);
    near(lat, 30.50540);
    near(lon, 33.44787);
});

test("altitude rejects a message that is not an airborne position", () => {
    assert.throws(() => bds05().altitude("8D406B902015A678D4D220AA4BDA"),
        /8D406B902015A678D4D220AA4BDA: Not a airborn position message/);
});

test("GNSS height in whole feet", () => {
    // 8D40058B58C901375147EFD09357 with typecode 20 and a height of 1000 m, parity not updated
    assert.equal(bds05().altitude("8D40058BA03E81375147EFD09357"), 3280);
});

test("barometric altitude below sea level and small values", () => {
    for (let [msg, alt] of [
        ["8d484fde5803b647ecec4fcdd74f", -325],
        ["8d4401e458058645a8ea90496290", 0],
        ["8d346355580596459cea86756acc", 25],
        ["8d343386581f06318ad4fecab734", 5000],
    ]) {
        assert.equal(bds05().altitude(msg), alt);
    }
});
