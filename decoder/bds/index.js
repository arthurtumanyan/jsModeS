const common = require('../../common');
const aero = require('../../extra/aero');
const bds10 = require('./bds10');
const bds17 = require('./bds17');
const bds20 = require('./bds20');
const bds30 = require('./bds30');
const bds40 = require('./bds40');
const bds44 = require('./bds44');
const bds45 = require('./bds45');
const bds50 = require('./bds50');
const bds60 = require('./bds60');

function vxy(v, angle) {
    let rad = angle * Math.PI / 180;
    return [v * Math.sin(rad), v * Math.cos(rad)];
}

module.exports = () => {
    return {
        /*
         * Use a reference ground speed, track and altitude (for example from
         * ADS-B) to tell BDS 5,0 from BDS 6,0 when a message passes both checks.
         * spd_ref in kts, trk_ref in degrees, alt_ref in ft.
         */
        is50or60(msg, spd_ref, trk_ref, alt_ref) {
            if (!(bds50().is50(msg) && bds60().is60(msg))) {
                return undefined;
            }

            // assuming BDS 6,0
            let h60 = bds60().hdg60(msg);
            let m60 = bds60().mach60(msg);
            let i60 = bds60().ias60(msg);

            // additional check now knowing the altitude
            if (m60 !== undefined && i60 !== undefined) {
                let ias_ = aero.mach2cas(m60, alt_ref * aero.ft) / aero.kts;
                if (Math.abs(i60 - ias_) > 20) {
                    return "BDS50";
                }
            }

            if (h60 === undefined || (m60 === undefined && i60 === undefined)) {
                return "BDS50,BDS60";
            }

            // assuming BDS 5,0
            let h50 = bds50().trk50(msg);
            let v50 = bds50().gs50(msg);

            if (h50 === undefined || v50 === undefined) {
                return "BDS50,BDS60";
            }

            let candidates = [
                ["BDS50", vxy(v50 * aero.kts, h50)],
                ["BDS60", vxy(aero.mach2tas(m60 === undefined ? NaN : m60, alt_ref * aero.ft), h60)],
                ["BDS60", vxy(aero.cas2tas(i60 === undefined ? NaN : i60 * aero.kts, alt_ref * aero.ft), h60)],
            ];
            let ref = vxy(spd_ref * aero.kts, trk_ref);

            let best;
            let mindist = Infinity;
            for (let [name, xy] of candidates) {
                let dist = Math.hypot(xy[0] - ref[0], xy[1] - ref[1]);
                if (dist < mindist) {
                    mindist = dist;
                    best = name;
                }
            }
            return best === undefined ? "BDS50,BDS60" : best;
        },
        /*
         * Estimate the most likely BDS code of a message. With mrar set,
         * BDS 4,4 and 4,5 are also considered.
         */
        infer(msg, mrar = false) {
            if (common().allzeros(msg)) {
                return "EMPTY";
            }

            if (common().df(msg) === 17) {
                let tc = common().typecode(msg);
                if (tc === undefined) {
                    return undefined;
                }
                if (1 <= tc && tc <= 4) {
                    return "BDS08"; // identification and category
                }
                if (5 <= tc && tc <= 8) {
                    return "BDS06"; // surface movement
                }
                if (9 <= tc && tc <= 18) {
                    return "BDS05"; // airborne position, baro-alt
                }
                if (tc === 19) {
                    return "BDS09"; // airborne velocity
                }
                if (20 <= tc && tc <= 22) {
                    return "BDS05"; // airborne position, gnss-alt
                }
                if (tc === 28) {
                    return "BDS61"; // aircraft status
                }
                if (tc === 29) {
                    return "BDS62"; // target state and status
                }
                if (tc === 31) {
                    return "BDS65"; // operational status
                }
            }

            // Comm-B replies
            let checks = [
                ["BDS10", () => bds10().is10(msg)],
                ["BDS17", () => bds17().is17(msg)],
                ["BDS20", () => bds20().is20(msg)],
                ["BDS30", () => bds30().is30(msg)],
                ["BDS40", () => bds40().is40(msg)],
                ["BDS50", () => bds50().is50(msg)],
                ["BDS60", () => bds60().is60(msg)],
            ];
            if (mrar) {
                checks.push(["BDS44", () => bds44().is44(msg)]);
                checks.push(["BDS45", () => bds45().is45(msg)]);
            }

            let found = checks.filter(([, check]) => check()).map(([name]) => name).sort();
            return found.length === 0 ? undefined : found.join(",");
        },
    };
};
