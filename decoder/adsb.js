const common = require('../common');
const bds05 = require('./bds/bds05');
const bds06 = require('./bds/bds06');
const bds08 = require('./bds/bds08');
const bds09 = require('./bds/bds09');
const bds61 = require('./bds/bds61');
const bds62 = require('./bds/bds62');
const uncertainty = require('./uncertainty');

module.exports = () => {
    return Object.assign({
        airborne_position: bds05().airborne_position,
        airborne_position_with_ref: bds05().airborne_position_with_ref,
    }, bds06(), bds08(), bds09(), bds61(), bds62(), {
        df(msg) {
            return common().df(msg);
        },
        icao(msg) {
            return common().icao(msg);
        },
        typecode(msg) {
            return common().typecode(msg);
        },
        position(msg0, msg1, t0, t1, lat_ref, lon_ref) {
            let tc0 = this.typecode(msg0);
            let tc1 = this.typecode(msg1);
            if ((tc0 >= 5 && tc0 <= 8) && (tc1 >= 5 && tc1 <= 8)) {
                if (lat_ref === undefined || lat_ref === null || lon_ref === undefined || lon_ref === null) {
                    throw new Error("Surface position encountered, a reference position. lat/lon required. Location of receiver can be used.");
                } else {
                    return bds06().surface_position(msg0, msg1, t0, t1, lat_ref, lon_ref);
                }
            } else if ((tc0 >= 9 && tc0 <= 18) && (tc1 >= 9 && tc1 <= 18)) {
                return bds05().airborne_position(msg0, msg1, t0, t1);
            } else if ((tc0 >= 20 && tc0 <= 22) && (tc1 >= 20 && tc1 <= 22)) {
                return bds05().airborne_position(msg0, msg1, t0, t1);
            } else {
                throw new Error("Incorrect or inconsistent message types");
            }
        },
        position_with_ref(msg, lat_ref, lon_ref) {
            let tc = this.typecode(msg);
            if (tc >= 5 && tc <= 8) {
                return bds06().surface_position_with_ref(msg, lat_ref, lon_ref);
            } else if ((tc >= 9 && tc <= 18) || (tc >= 20 && tc <= 22)) {
                return bds05().airborne_position_with_ref(msg, lat_ref, lon_ref);
            } else {
                throw new Error("Incorrect or inconsistent message types");
            }
        },
        altitude(msg) {
            let tc = this.typecode(msg);
            if (tc < 5 || tc === 19 || tc > 22) {
                throw new Error("Not a position message.");
            } else if (tc >= 5 && tc <= 8) {
                return 0;
            } else {
                return bds05().altitude(msg);
            }
        },
        velocity(msg, source = false) {
            let tc = this.typecode(msg);

            if (tc >= 5 && tc <= 8) {
                return bds06().surface_velocity(msg, source);
            } else if (tc === 19) {
                return bds09().airborne_velocity(msg, source);
            } else {
                throw new Error("Incorrect or inconsistent message types, expecting 4<TC<9 or TC=19");
            }
        },
        speed_heading(msg) {
            let {spd, trk_or_hdg, rocd, tag} = this.velocity(msg);
            return {spd, trk_or_hdg};
        },
        oe_flag(msg) {
            let msgbin = common().hex2bin(msg);
            return parseInt(msgbin.charAt(53));
        },
        version(msg) {
            let tc = this.typecode(msg);
            if (tc !== 31) {
                throw new Error(msg + ": Not a status operation message, expecting TC = 31");
            }
            let msgbin = common().hex2bin(msg);
            return common().bin2int(msgbin.slice(72, 75));
        },
        nuc_p(msg) {
            let tc = this.typecode(msg);
            if (tc === undefined || tc < 5 || tc === 19 || tc > 22) {
                throw new Error(msg + ": Not a surface position message (5<TC<8), airborne position message (8<TC<19), or airborne position with GNSS height (20<TC<22)");
            }
            let NUCp = uncertainty.TC_NUCp_lookup[tc];
            let {HPL, RCu} = uncertainty.NUCp[NUCp];
            // The vertical containment radius only applies to GNSS height
            let RCv = uncertainty.NA;
            if (tc === 20) {
                RCv = 4;
            } else if (tc === 21) {
                RCv = 15;
            }
            return {NUCp, HPL, RCu, RCv};
        },
        nuc_v(msg) {
            let tc = this.typecode(msg);
            if (tc !== 19) {
                throw new Error(msg + ": Not an airborne velocity message, expecting TC = 19");
            }
            let msgbin = common().hex2bin(msg);
            let NUCv = common().bin2int(msgbin.slice(42, 45));
            let {HVE, VVE} = uncertainty.NUCv[NUCv] || {HVE: uncertainty.NA, VVE: uncertainty.NA};
            return {NUCv, HVE, VVE};
        },
        nic_v1(msg, NICs) {
            let tc = this.typecode(msg);
            if (tc === undefined || tc < 5 || tc > 22) {
                throw new Error(msg + ": Not a surface position message (5<TC<8), airborne position message (8<TC<19), or airborne position with GNSS height (20<TC<22)");
            }
            let NIC = uncertainty.TC_NICv1_lookup[tc];
            if (NIC instanceof Object) {
                NIC = NIC[NICs];
            }
            let Rc = uncertainty.NA;
            let VPL = uncertainty.NA;
            let index = (uncertainty.NICv1[NIC] || {})[NICs];
            if (index !== undefined) {
                Rc = index["Rc"];
                VPL = index["VPL"];
            }
            return {NIC, Rc, VPL};
        },
        nic_v2(msg, NICa, NICbc) {
            let tc = this.typecode(msg);
            if (tc === undefined || tc < 5 || tc > 22) {
                throw new Error(msg + ": Not a surface position message (5<TC<8), airborne position message (8<TC<19), or airborne position with GNSS height (20<TC<22)");
            }
            let NIC = uncertainty.TC_NICv2_lookup[tc];
            let NICs;
            if (tc >= 20 && tc <= 22) {
                NICs = 0;
            } else {
                NICs = NICa * 2 + NICbc;
            }
            if (NIC instanceof Object) {
                NIC = NIC[NICs];
            }
            let index = (uncertainty.NICv2[NIC] || {})[NICs];
            if (index === undefined) {
                return {NIC: uncertainty.NA, Rc: uncertainty.NA};
            }
            return {NIC, Rc: index["Rc"]};
        },
        nic_s(msg) {
            let tc = this.typecode(msg);
            if (tc !== 31) {
                throw new Error(msg + ": Not a status operation message, expecting TC = 31");
            }
            let msgbin = common().hex2bin(msg);
            return parseInt(msgbin.charAt(75));
        },
        nic_a_c(msg) {
            let tc = this.typecode(msg);
            if (tc !== 31) {
                throw new Error(msg + ": Not a status operation message, expecting TC = 31");
            }
            let msgbin = common().hex2bin(msg);
            let nic_a = parseInt(msgbin.charAt(75));
            let nic_c = parseInt(msgbin.charAt(51));
            return {nic_a, nic_c};
        },
        nic_b(msg) {
            let tc = this.typecode(msg);
            if (tc === undefined || tc < 9 || tc > 18) {
                throw new Error(msg + ": Not a airborne position message, expecting 8<TC<19");
            }
            let msgbin = common().hex2bin(msg);
            return parseInt(msgbin.charAt(39));
        },
        nac_p(msg) {
            let NACp;
            let tc = this.typecode(msg);
            if (![29, 31].includes(tc)) {
                throw new Error(msg + ": Not a target state and status message, or operation status message, expecting TC = 29 or 31");
            }
            let msgbin = common().hex2bin(msg);
            if (tc === 29) {
                NACp = common().bin2int(msgbin.slice(71, 75));
            } else {
                NACp = common().bin2int(msgbin.slice(76, 80));
            }
            let {EPU, VEPU} = uncertainty.NACp[NACp] || {EPU: uncertainty.NA, VEPU: uncertainty.NA};
            return {NACp, EPU, VEPU};
        },
        nac_v(msg) {
            let tc = this.typecode(msg);
            if (tc !== 19) {
                throw new Error(msg + ": Not an airborne velocity message, expecting TC = 19");
            }
            let msgbin = common().hex2bin(msg);
            let NACv = common().bin2int(msgbin.slice(42, 45));
            let {HFOMr, VFOMr} = uncertainty.NACv[NACv] || {HFOMr: uncertainty.NA, VFOMr: uncertainty.NA};
            return {NACv, HFOMr, VFOMr};
        },
        sil(msg, version) {
            let SIL, SIL_SUP;
            let tc = this.typecode(msg);
            if (![29, 31].includes(tc)) {
                throw new Error(msg + ": Not a target state and status message, or operation status message, expecting TC = 29 or 31");
            }
            let msgbin = common().hex2bin(msg);
            if (tc === 29) {
                SIL = common().bin2int(msgbin.slice(76, 78));
            } else {
                SIL = common().bin2int(msgbin.slice(82, 84));
            }
            let {PE_RCu, PE_VPL} = uncertainty.SIL[SIL];
            let base = "unknown";
            if (version === 2) {
                if (tc === 29) {
                    SIL_SUP = common().bin2int(msgbin.charAt(39));
                } else {
                    SIL_SUP = common().bin2int(msgbin.charAt(86));
                }
                if (SIL_SUP === 0) {
                    base = "hour";
                } else if (SIL_SUP === 1) {
                    base = "sample";
                }
            }
            return {PE_RCu, PE_VPL, base};
        },
    });
}
