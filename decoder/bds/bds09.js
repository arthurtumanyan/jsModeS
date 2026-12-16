const common = require('../../common');

module.exports = () => {
    return {
        airborne_velocity(msg, source = false) {
            let spd;
            let trk_or_hdg;
            let vs;
            let spd_type;
            let dir_type;

            if (common().typecode(msg) !== 19) {
                throw new Error(msg + ": Not a airborne velocity message, expecting TC=19");
            }
            let mb = common().hex2bin(msg).slice(32);
            let subtype = common().bin2int(mb.slice(5, 8));
            if ([1, 2].includes(subtype)) {
                let v_ew = common().bin2int(mb.slice(14, 24));
                let v_ns = common().bin2int(mb.slice(25, 35));
                if (v_ew === 0 || v_ns === 0) {
                    spd = undefined;
                    trk_or_hdg = undefined;
                } else {
                    let v_ew_sign = mb.charAt(13) === "1" ? -1 : 1;
                    v_ew = v_ew - 1;
                    if (subtype === 2) {
                        v_ew *= 4;
                    }
                    let v_ns_sign = mb.charAt(24) === "1" ? -1 : 1;
                    v_ns = v_ns - 1;
                    if (subtype === 2) {
                        v_ns *= 4;
                    }
                    let v_we = v_ew_sign * v_ew;
                    let v_sn = v_ns_sign * v_ns;

                    spd = Math.trunc(Math.sqrt(v_sn * v_sn + v_we * v_we));

                    let trk = Math.atan2(v_we, v_sn) * 180 / Math.PI;
                    if (trk < 0) {
                        trk += 360;
                    }
                    trk_or_hdg = trk;
                }
                spd_type = "GS";
                dir_type = "TRUE_NORTH";
            } else {
                if (mb.charAt(13) === "0") {
                    trk_or_hdg = undefined;
                } else {
                    trk_or_hdg = common().bin2int(mb.slice(14, 24)) / 1024 * 360.0;
                }
                spd = common().bin2int(mb.slice(25, 35));
                if (spd === 0) {
                    spd = undefined;
                } else {
                    spd = spd - 1;
                    if (subtype === 4) {
                        spd *= 4;
                    }
                }
                spd_type = mb.charAt(24) === "0" ? "IAS" : "TAS";
                dir_type = "MAGNETIC_NORTH";
            }

            let vr_source = mb.charAt(35) === "0" ? "GNSS" : "BARO";
            let vr_sign = mb.charAt(36) === "1" ? -1 : 1;
            let vr = common().bin2int(mb.slice(37, 46));
            vs = vr === 0 ? undefined : vr_sign * (vr - 1) * 64;

            if (source === true) {
                return {
                    spd, trk_or_hdg, vs, spd_type, dir_type, vr_source
                };
            } else {
                return {
                    spd, trk_or_hdg, vs, spd_type
                };
            }
        },
        altitude_diff(msg) {
            let tc = common().typecode(msg);
            if (tc !== 19) {
                throw new Error(msg + ": Not a airborne velocity message, expecting TC=19");
            }
            let msgbin = common().hex2bin(msg);
            let sign = msgbin.charAt(80) === "1" ? -1 : 1;
            let value = common().bin2int(msgbin.slice(81, 88));
            if (value === 0 || value === 127) {
                return undefined;
            } else {
                return sign * (value - 1) * 25;
            }
        }
    }
}
