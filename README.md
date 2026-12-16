# jsModeS

Mode S and ADS-B message decoder for Node.js, ported from
[pyModeS](https://github.com/junzis/pyModeS).

Messages are hexadecimal strings: 14 characters for short (56-bit)
messages and 28 characters for long (112-bit) messages.

## Install

```sh
npm install git+https://github.com/arthurtumanyan/jsModeS.git
```

## Usage

Each module is a function that returns an object with the decoding
functions.

```js
const jsmodes = require('jsmodes');

const adsb = jsmodes.adsb();

adsb.icao("8D406B902015A678D4D220AA4BDA");      // "406B90"
adsb.typecode("8D406B902015A678D4D220AA4BDA");  // 4
adsb.callsign("8D406B902015A678D4D220AA4BDA");  // "EZY85MH_"

// airborne position from an even and an odd message
adsb.position("8D40621D58C382D690C8AC2863A7",
              "8D40621D58C386435CC412692AD6", 1, 0);
// [52.2572021484375, 3.91937255859375]

// position from one message and a reference position within 180 NM
adsb.position_with_ref("8D40058B58C901375147EFD09357", 49.0, 6.0);
// [49.8240966796875, 6.067850213301809]

adsb.altitude("8D40058B58C901375147EFD09357");  // 39000
adsb.velocity("8D485020994409940838175B284F");
// {spd: 159, trk_or_hdg: 182.88..., vs: -832, spd_type: "GS"}
```

Surface positions need a reference position, for example the location
of the receiver:

```js
adsb.position_with_ref("8FC8200A3AB8F5F893096B000000", -43.5, 172.5);
// [-43.48564..., 172.53941...]
```

### Modules

| Module | Contents |
| --- | --- |
| `common` | CRC, ICAO address, downlink format, type code, altitude and squawk codes, conversions |
| `adsb` | ADS-B position, altitude, velocity, identification, BDS 6,1 and 6,2, version, NUC/NIC/NAC/SIL |
| `commb` | Comm-B registers BDS 1,0, 1,7, 2,0, 3,0, 4,0, 4,4, 4,5, 5,0, 5,3 and 6,0 |
| `bds` | `infer(msg, mrar)` to guess the register of a message, `is50or60(msg, spd, trk, alt)` |
| `allcall` | DF11 all-call replies: address, interrogator code, capability |
| `surv` | DF4/DF5 surveillance replies: flight status, downlink request, utility message, altitude, identity |
| `uplink` | Uplink interrogations: address from the parity field, UF, requested BDS, PR, IC, lockout |
| `uncertainty` | NUC, NIC, NAC and SIL lookup tables (an object, not a function) |
| `aero` | ISA unit constants and airspeed conversions (an object, not a function) |

The register decoders can also be required one by one, for example
`require('jsmodes/decoder/bds/bds44')`.

Values are returned unrounded. Fields that a message marks as not
available are returned as `undefined`.

### Comm-B

```js
const commb = jsmodes.commb();

commb.cs20("A000083E202CC371C31DE0AA1CCF");          // "KLM1017_"
commb.select40mcp("A000029C85E42F313000007047D3");   // 3008
commb.hdg60("A00004128F39F91A7E27C46ADC21");         // 42.71484375

jsmodes.bds().infer("A00004128F39F91A7E27C46ADC21"); // "BDS60"
```

## Tests

```sh
npm test
```

The tests use the Node.js test runner, so Node.js 18 or newer is
needed.

## License

jsModeS is a port of [pyModeS](https://github.com/junzis/pyModeS),
Copyright (C) 2015 Junzi Sun (TU Delft), which is released under the
GNU General Public License version 3. jsModeS is distributed under the
same license; see [LICENSE](LICENSE).
