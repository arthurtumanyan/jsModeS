const common = require('../../common');

module.exports = () => {
    return {
        surface_position(msg0, msg1, t0, t1, lat_ref, lon_ref) {
            let lat, lon, nl, ni, m;
            let msgbin0 = common().hex2bin(msg0);
            let msgbin1 = common().hex2bin(msg1);

            let cprlat_even = common().bin2int(msgbin0.slice(54, 71)) / 131072;
            let cprlon_even = common().bin2int(msgbin0.slice(71, 88)) / 131072;
            let cprlat_odd = common().bin2int(msgbin1.slice(54, 71)) / 131072;
            let cprlon_odd = common().bin2int(msgbin1.slice(71, 88)) / 131072;

            let air_d_lat_even = 90 / 60;
            let air_d_lat_odd = 90 / 59;

            let j = common().floor(59 * cprlat_even - 60 * cprlat_odd + 0.5);
            let lat_even_n = air_d_lat_even * (((j % 60) + 60) % 60 + cprlat_even);
            let lat_odd_n = air_d_lat_odd * (((j % 59) + 59) % 59 + cprlat_odd);

            // the decoded latitude is ambiguous by 90 degrees, the reference picks the hemisphere
            let lat_even = lat_ref > 0 ? lat_even_n : lat_even_n - 90;
            let lat_odd = lat_ref > 0 ? lat_odd_n : lat_odd_n - 90;

            if (common().cprNL(lat_even) !== common().cprNL(lat_odd)) {
                return null;
            }

            if (t0 > t1) {
                lat = lat_even;
                nl = common().cprNL(lat_even);
                ni = Math.max(nl, 1);
                m = common().floor(cprlon_even * (nl - 1) - cprlon_odd * nl + 0.5);
                lon = (90 / ni) * (((m % ni) + ni) % ni + cprlon_even);
            } else {
                lat = lat_odd;
                nl = common().cprNL(lat_odd);
                ni = Math.max(nl - 1, 1);
                m = common().floor(cprlon_even * (nl - 1) - cprlon_odd * nl + 0.5);
                lon = (90 / ni) * (((m % ni) + ni) % ni + cprlon_odd);
            }

            // the decoded longitude is ambiguous by 90 degrees, take the one closest to the reference
            let lons = [lon, lon + 90, lon + 180, lon + 270].map((l) => ((l + 180) % 360) - 180);
            let dls = lons.map((l) => Math.abs(lon_ref - l));
            lon = lons[dls.indexOf(Math.min(...dls))];

            return [lat, lon];
        },
        surface_position_with_ref(msg, lat_ref, lon_ref) {
            let mb = common().hex2bin(msg).slice(32);

            let cprlat = common().bin2int(mb.slice(22, 39)) / 131072;
            let cprlon = common().bin2int(mb.slice(39, 56)) / 131072;

            let i = parseInt(mb.charAt(21));
            let d_lat = i ? 90 / 59 : 90 / 60;

            let j = common().floor(0.5 + lat_ref / d_lat - cprlat);
            let lat = d_lat * (j + cprlat);

            let ni = common().cprNL(lat) - i;
            let d_lon = ni > 0 ? 90 / ni : 90;

            let m = common().floor(0.5 + lon_ref / d_lon - cprlon);
            let lon = d_lon * (m + cprlon);

            return [lat, lon];
        },
        surface_velocity(msg, source = false) {
            let spd, trk;
            let tc = common().typecode(msg);
            if (tc === undefined || tc < 5 || tc > 8) {
                throw new Error(msg + ": Not a surface message, expecting 5<TC<8");
            }
            let mb = common().hex2bin(msg).slice(32);

            if (mb.charAt(12) === "1") {
                trk = common().bin2int(mb.slice(13, 20)) * 360 / 128;
            } else {
                trk = undefined;
            }

            // ground speed is coded in bands of increasing step
            let mov = common().bin2int(mb.slice(5, 12));
            if (mov === 0 || mov > 124) {
                spd = undefined;
            } else if (mov === 1) {
                spd = 0.0;
            } else if (mov === 124) {
                spd = 175.0;
            } else {
                let mov_lb = [2, 9, 13, 39, 94, 109, 124];
                let kts_lb = [0.125, 1, 2, 15, 70, 100, 175];
                let step = [0.125, 0.25, 0.5, 1, 2, 5];
                let i = mov_lb.findIndex((lb) => lb > mov);
                spd = kts_lb[i - 1] + (mov - mov_lb[i - 1]) * step[i - 1];
            }

            if (source === true) {
                return {spd, trk_or_hdg: trk, vs: 0, spd_type: "GS", dir_type: "TRUE_NORTH", vr_source: undefined};
            } else {
                return {spd, trk_or_hdg: trk, vs: 0, spd_type: "GS"};
            }
        },
    }
}
