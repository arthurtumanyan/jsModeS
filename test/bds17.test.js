"use strict"
const test = require("node:test");
const assert = require("node:assert/strict");
const bds17 = require("../decoder/bds/bds17");

test("common usage GICB capability report", () => {
    const msg = "A0000638FA81C10000000081A92F";
    assert.equal(bds17().is17(msg), true);
    assert.deepEqual(bds17().cap17(msg), [
        "BDS05", "BDS06", "BDS07", "BDS08", "BDS09", "BDS20",
        "BDS40", "BDS50", "BDS51", "BDS52", "BDS60",
    ]);
});

test("register check", () => {
    assert.equal(bds17().is17("A000083E202CC371C31DE0AA1CCF"), false);
    assert.equal(bds17().is17("A000000000000000000000000000"), false);
});
