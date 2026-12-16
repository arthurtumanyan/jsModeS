const common = require('../common');

function mbytes(msg) {
    return common().wrap(common().hex2bin(msg), 8);
}

function icswitch(codeLabel, icField) {
    if (codeLabel === 0) {
        return "II" + icField;
    } else if (codeLabel >= 1 && codeLabel <= 4) {
        return "SI" + (icField + (codeLabel - 1) * 16);
    }
    return "";
}

module.exports = () => {
    return {
        uplink_icao(msg) {
            // the address is overlaid on the parity by the high-order 24 bits of A(x) * G(x)
            let nbits = BigInt(msg.length * 4);
            let p_gen = BigInt(0xFFFA0480) << BigInt((msg.length - 14) * 4);
            let data = BigInt("0x" + msg.slice(0, -6));
            let PA = BigInt("0x" + msg.slice(-6));
            let ad = 0n;
            let topbit = 1n << (nbits - 25n);
            for (let j = 0n; j < nbits; j++) {
                if (data & topbit) {
                    data ^= p_gen;
                }
                data = (data << 1n) + ((PA >> 23n) & 1n);
                PA = PA << 1n;
                if (j > nbits - 26n) {
                    ad = ad + ((data >> (nbits - 25n)) & 1n);
                    ad = ad << 1n;
                }
            }
            return (ad >> 2n).toString(16).toUpperCase().padStart(6, "0");
        },
        uf(msg) {
            let ufbin = common().hex2bin(msg.slice(0, 2));
            return Math.min(common().bin2int(ufbin.slice(0, 5)), 24);
        },
        bds(msg) {
            let UF = this.uf(msg);
            if (![4, 5, 20, 21].includes(UF)) {
                return undefined;
            }
            let b = mbytes(msg);
            let di = b[1] & 0x7;
            let RR = (b[1] >> 3) & 0x1F;
            if (RR <= 15) {
                return undefined;
            }
            let BDS1 = RR - 16;
            let BDS2 = 0;
            if (di === 7) {
                BDS2 = b[2] & 0x0F;
            } else if (di === 3) {
                BDS2 = ((b[2] & 0x1) << 3) | ((b[3] & 0xE0) >> 5);
            }
            return BDS1.toString(16).toUpperCase() + BDS2.toString(16).toUpperCase();
        },
        pr(msg) {
            if (this.uf(msg) !== 11) {
                return undefined;
            }
            let b = mbytes(msg);
            return ((b[0] & 0x7) << 1) | ((b[1] & 0x80) >> 7);
        },
        ic(msg) {
            let UF = this.uf(msg);
            let b = mbytes(msg);
            let IC;
            if (UF === 11) {
                IC = icswitch(b[1] & 0x7, (b[1] >> 3) & 0xF);
            }
            if ([4, 5, 20, 21].includes(UF)) {
                let di = b[1] & 0x7;
                if (di === 0 || di === 1 || di === 7) {
                    IC = "II" + ((b[2] >> 4) & 0xF);
                } else if (di === 3) {
                    IC = "SI" + ((b[2] >> 2) & 0x3F);
                }
            }
            return IC;
        },
        lockout(msg) {
            if (![4, 5, 20, 21].includes(this.uf(msg))) {
                return undefined;
            }
            let b = mbytes(msg);
            let di = b[1] & 0x7;
            if (di === 1 || di === 7) {
                return ((b[3] & 0x40) >> 6) === 1;
            } else if (di === 3) {
                return ((b[2] & 0x2) >> 1) === 1;
            }
            return false;
        },
        uplink_fields(msg) {
            let UF = this.uf(msg);
            let b = mbytes(msg);
            let fields = {DI: "", IC: "", LOS: false, PR: "", RR: "", RRS: "", BDS: ""};
            if (UF === 11) {
                fields.PR = this.pr(msg);
                fields.IC = this.ic(msg);
            }
            if ([4, 5, 20, 21].includes(UF)) {
                fields.DI = b[1] & 0x7;
                fields.RR = (b[1] >> 3) & 0x1F;
                fields.IC = this.ic(msg) || "";
                fields.LOS = this.lockout(msg);
                if (fields.DI === 7) {
                    fields.RRS = b[2] & 0x0F;
                } else if (fields.DI === 3) {
                    fields.RRS = ((b[2] & 0x1) << 3) | ((b[3] & 0xE0) >> 5);
                }
                if (fields.RR > 15) {
                    fields.BDS = this.bds(msg);
                }
            }
            return fields;
        },
    }
}
