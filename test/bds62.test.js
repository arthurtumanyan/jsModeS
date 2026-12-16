"use strict"
const test = require("node:test");
const assert = require("node:assert/strict");
const bds62 = require("../decoder/bds/bds62");

function near(actual, expected, tol) {
    assert.ok(Math.abs(actual - expected) <= tol, `${actual} is not within ${tol} of ${expected}`);
}

const MSG = "8DA05629EA21485CBF3F8CADAEEB";
// Synthetic messages, parity not set
// version 1 (subtype 0) with TCAS RA active and emergency status 3
const V1 = "8D4840D6E800000000000B000000";
// version 2 (subtype 1) with no heading or pressure setting
const EMPTY = "8D4840D6EA000000000000000000";

test("target state and status", () => {
    assert.deepEqual(bds62().selected_altitude(MSG), {alt: 16992, alt_source: "MCP/FCU"});
    near(bds62().baro_pressure_setting(MSG), 1012.8, 1e-9);
    near(bds62().selected_heading(MSG), 66.8, 0.1);
    assert.equal(bds62().autopilot(MSG), true);
    assert.equal(bds62().vnav_mode(MSG), true);
    assert.equal(bds62().altitude_hold_mode(MSG), false);
    assert.equal(bds62().approach_mode(MSG), false);
    assert.equal(bds62().tcas_operational(MSG), true);
    assert.equal(bds62().lnav_mode(MSG), true);
});

test("selected heading with the sign bit set", () => {
    // MSG with bit 30 of the ME field set
    assert.equal(bds62().selected_heading("8DA05629EA21485EBF3F8CADAEEB"), 246.796875);
});

test("fields that are not available", () => {
    assert.equal(bds62().selected_heading(EMPTY), undefined);
    assert.equal(bds62().baro_pressure_setting(EMPTY), undefined);
});

test("version 1 TCAS RA and emergency status", () => {
    assert.equal(bds62().tcas_ra(V1), true);
    assert.equal(bds62().emergency_status(V1), 3);
});
