"use strict"

// International Standard Atmosphere, SI units
const kts = 0.514444; // knot -> m/s
const ft = 0.3048; // ft -> m
const R = 287.05287; // m2/(s2 x K), gas constant, sea level ISA
const p0 = 101325; // Pa, air pressure, sea level ISA
const rho0 = 1.225; // kg/m3, air density, sea level ISA
const gamma = 1.40; // cp/cv for air

function atmos(H) {
    let T = Math.max(288.15 - 0.0065 * H, 216.65);
    let rhotrop = 1.225 * Math.pow(T / 288.15, 4.256848030018761);
    let dhstrat = Math.max(0.0, H - 11000.0);
    let rho = rhotrop * Math.exp(-dhstrat / 6341.552161);
    let p = rho * R * T;
    return {p, rho, T};
}

function vsound(H) {
    let {T} = atmos(H);
    return Math.sqrt(gamma * R * T);
}

function mach2tas(Mach, H) {
    return Mach * vsound(H);
}

function cas2tas(Vcas, H) {
    let {p, rho} = atmos(H);
    let qdyn = p0 * (Math.pow(1 + rho0 * Vcas * Vcas / (7 * p0), 3.5) - 1.0);
    return Math.sqrt(7 * p / rho * (Math.pow(1 + qdyn / p, 2 / 7.0) - 1.0));
}

function tas2cas(Vtas, H) {
    let {p, rho} = atmos(H);
    let qdyn = p * (Math.pow(1 + rho * Vtas * Vtas / (7 * p), 3.5) - 1.0);
    return Math.sqrt(7 * p0 / rho0 * (Math.pow(qdyn / p0 + 1.0, 2 / 7.0) - 1.0));
}

function mach2cas(Mach, H) {
    return tas2cas(mach2tas(Mach, H), H);
}

module.exports = {
    kts,
    ft,
    mach2tas,
    cas2tas,
    mach2cas,
};
