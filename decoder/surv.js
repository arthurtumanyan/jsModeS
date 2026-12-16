const common = require('../common');

function checkdf(msg) {
    let df = common().df(msg);
    if (![4, 5].includes(df)) {
        throw new Error("Incorrect downlink format, expect 4 or 5, got " + df);
    }
}

module.exports = () => {
    return {
        fs(msg) {
            checkdf(msg);
            let msgbin = common().hex2bin(msg);
            let fs = common().bin2int(msgbin.slice(5, 8));
            let text = "";
            if (fs === 0) {
                text = "no alert, no SPI, aircraft is airborne";
            } else if (fs === 1) {
                text = "no alert, no SPI, aircraft is on-ground";
            } else if (fs === 2) {
                text = "alert, no SPI, aircraft is airborne";
            } else if (fs === 3) {
                text = "alert, no SPI, aircraft is on-ground";
            } else if (fs === 4) {
                text = "alert, SPI, aircraft is airborne or on-ground";
            } else if (fs === 5) {
                text = "no alert, SPI, aircraft is airborne or on-ground";
            }
            return {fs, text};
        },
        dr(msg) {
            checkdf(msg);
            let msgbin = common().hex2bin(msg);
            let dr = common().bin2int(msgbin.slice(8, 13));
            let text = "";
            if (dr === 0) {
                text = "no downlink request";
            } else if (dr === 1) {
                text = "request to send Comm-B message";
            } else if (dr === 4) {
                text = "Comm-B broadcast 1 available";
            } else if (dr === 5) {
                text = "Comm-B broadcast 2 available";
            } else if (dr >= 16) {
                text = "ELM downlink segments available: " + (dr - 15);
            }
            return {dr, text};
        },
        um(msg) {
            checkdf(msg);
            let msgbin = common().hex2bin(msg);
            let iis = common().bin2int(msgbin.slice(13, 17));
            let ids = common().bin2int(msgbin.slice(17, 19));
            let ids_text;
            if (ids === 1) {
                ids_text = "Comm-B interrogator identifier code";
            } else if (ids === 2) {
                ids_text = "Comm-C interrogator identifier code";
            } else if (ids === 3) {
                ids_text = "Comm-D interrogator identifier code";
            }
            return {iis, ids, ids_text};
        },
        altitude(msg) {
            checkdf(msg);
            return common().altcode(msg);
        },
        identity(msg) {
            checkdf(msg);
            return common().idcode(msg);
        },
    }
}
