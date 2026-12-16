"use strict"
const test = require("node:test");
const assert = require("node:assert/strict");
const common = require("../common");

test("hex2bin", () => {
    assert.equal(common().hex2bin("6E"), "01101110");
});

test("crc decode", () => {
    assert.equal(common().crc("8D406B902015A678D4D220AA4BDA"), 0);
    assert.equal(common().crc("8d8960ed58bf053cf11bc5932b7d"), 0);
    assert.equal(common().crc("8d45cab390c39509496ca9a32912"), 0);
    assert.equal(common().crc("8d74802958c904e6ef4ba0184d5c"), 0);
    assert.equal(common().crc("8d4400cd9b0000b4f87000e71a10"), 0);
    assert.equal(common().crc("8d4065de58a1054a7ef0218e226a"), 0);

    assert.equal(common().crc("c80b2dca34aa21dd821a04cb64d4"), 10719924);
    assert.equal(common().crc("a800089d8094e33a6004e4b8a522"), 4805588);
    assert.equal(common().crc("a8000614a50b6d32bed000bbe0ed"), 5659991);
    assert.equal(common().crc("a0000410bc900010a40000f5f477"), 11727682);
    assert.equal(common().crc("8d4ca251204994b1c36e60a5343d"), 16);
    assert.equal(common().crc("b0001718c65632b0a82040715b65"), 353333);
});

test("crc encode", () => {
    assert.equal(common().crc("8D406B902015A678D4D220AA4BDA", true), 11160538);
});

test("df", () => {
    assert.equal(common().df("8D406B902015A678D4D220AA4BDA"), 17);
});

test("icao of DF17", () => {
    assert.equal(common().icao("8D406B902015A678D4D220AA4BDA"), "406B90");
});

test("altcode", () => {
    assert.equal(common().altcode("A02014B400000000000000F9D514"), 32300);
});

test("idcode", () => {
    assert.equal(common().idcode("A800292DFFBBA9383FFCEB903D01"), "1346");
});

test("gray2alt", () => {
    assert.equal(common().gray2alt("00000000010"), -1000);
    assert.equal(common().gray2alt("00000001010"), -500);
    assert.equal(common().gray2alt("00000011011"), -100);
    assert.equal(common().gray2alt("00000011010"), 0);
    assert.equal(common().gray2alt("00000011110"), 100);
    assert.equal(common().gray2alt("00000010011"), 600);
    assert.equal(common().gray2alt("00000110010"), 1000);
    assert.equal(common().gray2alt("00001001001"), 5800);
    assert.equal(common().gray2alt("00011100100"), 10300);
    assert.equal(common().gray2alt("01100011010"), 32000);
    assert.equal(common().gray2alt("01110000100"), 46300);
    assert.equal(common().gray2alt("01010101100"), 50200);
    assert.equal(common().gray2alt("11011110100"), 73200);
    assert.equal(common().gray2alt("10000000011"), 126600);
    assert.equal(common().gray2alt("10000000001"), 126700);
});

test("bin2int and hex2int return numbers", () => {
    assert.equal(common().bin2int("101"), 5);
    assert.equal(common().hex2int("1F"), 31);
});

test("typecode", () => {
    assert.equal(common().typecode("8D406B902015A678D4D220AA4BDA"), 4);
});

test("icao from the parity of DF20 replies", () => {
    assert.equal(common().icao("A0001839CA3800315800007448D9"), "400940");
    assert.equal(common().icao("A000139381951536E024D4CCF6B5"), "3C4DD2");
    assert.equal(common().icao("A000029CFFBAA11E2004727281F1"), "4243D0");
});

test("hex2bin keeps four bits per hex digit", () => {
    assert.equal(common().hex2bin("ABC"), "101010111100");
});

test("bin2hex", () => {
    assert.equal(common().bin2hex("01101110"), "6E");
    assert.equal(common().bin2hex("1101110"), "6E");
    assert.equal(common().bin2hex("0000111100000101"), "F05");
});

test("is_icao_assigned", () => {
    assert.equal(common().is_icao_assigned("406B90"), true);
    assert.equal(common().is_icao_assigned("200000"), false);
    assert.equal(common().is_icao_assigned("27FFFF"), false);
    assert.equal(common().is_icao_assigned("FFFFFF"), false);
});
