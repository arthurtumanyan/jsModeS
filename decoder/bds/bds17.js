const common = require('../../common');

const allbds = [
    "05", "06", "07", "08", "09", "0A", "20", "21", "40", "41", "42", "43",
    "44", "45", "48", "50", "51", "52", "53", "54", "55", "56", "5F", "60",
];

module.exports = () => {
    return {
        is17(msg) {
            if (common().allzeros(msg)) {
                return false;
            }
            let d = common().hex2bin(common().data(msg));
            if (common().bin2int(d.slice(24, 56)) !== 0) {
                return false;
            }
            // BDS 2,0 is always supported
            if (!this.cap17(msg).includes("BDS20")) {
                return false;
            }
            return true;
        },
        cap17(msg) {
            let d = common().hex2bin(common().data(msg));
            let capacity = [];
            for (let i = 0; i < 24; i++) {
                if (d.charAt(i) === "1") {
                    capacity.push("BDS" + allbds[i]);
                }
            }
            return capacity;
        },
    }
}
