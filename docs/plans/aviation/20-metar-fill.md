# 20 Fill from METAR

- Branch: `feature/metar-fill` (from an up-to-date `epic/super-app`, PR into it) · Size: L
- Depends on: [platform/09](../platform/09-share-links.md) · Can run alongside: 14 to 19, 21,
  fitness
- Status: not started

An item in the actions menu of three calculators, by the [shared design](../platform/00-epic.md)
(points 12 and 13).

## Goal

The user types an airport's code and gets temperature, dew point, pressure and wind from its latest
weather report into the form.

## Decisions

- **For practice with real weather** (default D1). The window shows the original report, its time
  and its age, and the training notice.
- **Source: the US Aviation Weather Center**, which publishes all reports of the world as one free
  file. Its rules (opened 2026-12-28): at most 100 requests a minute, no calls from browsers, and a
  user agent of one's own.
- **The server fetches that one file at most every 5 minutes**, however many users ask. No request
  per airport, and the service never learns which airport a user asked for.
- **Nothing is filled without asking.** The window lists old and new values, as with an aircraft.
- **Old reports are marked:** over 70 minutes with a warning, over 3 hours they can't be used. Most
  stations report every 30 or 60 minutes.
- **If the source is down, everything else works.** The user reads one sentence and types by hand.
- **Free, without an account.**

## Scope

`GET /api/metar?station=EFHK`, a window, filling density altitude, cloud base and crosswind.

## Out of scope

- Forecasts, winds aloft, NOTAMs, maps, airport names or runways, storing reports, other sources.

## Server

`lib/metar/`:

1. `fetchReports()`:

    ```ts
    const response = await fetch(METAR_FILE_URL, {
    	headers: { 'User-Agent': 'metar-training-tool/1.0' }, // no person, no address
    	next: { revalidate: 300 },
    	signal: AbortSignal.timeout(8000),
    });
    const csv = gunzipSync(await response.arrayBuffer(), { maxOutputLength: 10_000_000 });
    ```

    `METAR_FILE_URL` is `https://aviationweather.gov/data/cache/metars.cache.csv.gz`; `gunzipSync`
    comes from `node:zlib`.

2. `parseReports(csv)`: a small CSV parser for this file (quotes only around the first column). It
   reads the columns by the names in the first line. If `raw_text`, `station_id` or
   `observation_time` is missing, it throws.
3. `findReport(reports, station)`: the newest one of the station.

The route handler is the only public one without `handleRequest`, because no user is needed. It
checks `/^[A-Z][A-Z0-9]{3}$/` after `trim` and upper case (else 400), answers 404 "No current report
for {station}", 502 when the source fails, and sets `Cache-Control: public, max-age=60`.

The answer, in base units, with `null` for what is missing:

```ts
interface AirportReport {
	station: string;
	observedAt: string; // ISO time, UTC
	raw: string;
	temperature: number | null;
	dewPoint: number | null;
	qnh: number | null;
	elevation: number | null;
	wind: {
		direction: number | null; // true
		speed: number;
		gust: number | null;
		isVariable: boolean;
	} | null;
}
```

**What the file looks like** (one file of 2026-12-27, 23:42 UTC: 251 KB packed, 1 MB unpacked, 5,032
reports, the oldest 80 minutes old):

| Case                            | In the file                                         | What to do                                                     |
| ------------------------------- | --------------------------------------------------- | -------------------------------------------------------------- |
| variable wind (217 reports)     | direction `0` with a speed                          | `direction: null, isVariable: true`                            |
| calm (725)                      | direction `0`, speed `0`                            | speed 0, direction `null`, not variable                        |
| wind from north                 | direction `360`                                     | 360                                                            |
| wind missing (50)               | empty                                               | `wind: null`                                                   |
| pressure                        | always in inHg, 2 decimals, also for reports in hPa | `Q1017` in `raw_text` before `RMK` → 1017; else inHg × 33.8639 |
| pressure missing (259)          | empty                                               | `null`                                                         |
| temperature missing (47)        | empty                                               | `null`                                                         |
| dew point above temperature (2) | both given                                          | dew point `null`                                               |
| elevation unknown (20)          | `9999` or `null`                                    | `null`                                                         |
| speeds in m/s (144)             | already in kt                                       | use as they are                                                |
| column names                    | `sky_cover` and `cloud_base_ft_agl` four times      | not used                                                       |

Elevation is in metres; convert with `FOOT_IN_METRES`.

## Filling

`lib/metar/fillMaps.ts`:

| Calculator       | Fields                                           |
| ---------------- | ------------------------------------------------ |
| density altitude | `qnh`, `outsideAirTemperature`, `fieldElevation` |
| cloud base       | `temperature`, `dewPoint`, `elevation`           |
| crosswind        | `windSpeed`, `gustSpeed`, `windDirection`        |

- **Crosswind needs magnetic directions, a METAR gives true ones.** So the window asks for the
  magnetic variation (0 to 90°, east or west) and shows the result: magnetic = true − east, + west
  (`calculateHeading`'s rule). Without a variation the direction isn't filled.
- Variable wind: only the speed is filled, and a sentence says that the direction must be chosen.
  Calm: speed 0, direction unchanged.
- No gust in the report: `gustSpeed` is emptied.
- A value outside the calculator's limits isn't offered.
- The elevation is the weather station's. The window says so, because the runway can be higher or
  lower.

## UI

"Fill from a weather report (METAR)" in the actions menu. The window: a field for the code (4
letters, big letters while typing), "Get report", then the original report in a fixed-width font and
always left to right, "Observed at {time} UTC, {minutes} minutes ago", the fields with checkboxes
replaced by a simple list (all offered values are filled), "Fill" and "Cancel". The last code is
kept while the page is open, not longer.

## Texts

"Fill from a weather report (METAR)", "Airport code (ICAO)", `codeHint` "Four letters, for example
EFHK", "Get report", "Observed at {time} UTC", "{minutes, plural, one {# minute ago} other {#
minutes ago}}", `oldReport` "This report is older than usual.", `tooOld` "The latest report is more
than 3 hours old and can't be used.", `noReport`, `sourceDown` "Weather reports are not available
right now. Enter the values yourself.", `variableWind`, `stationElevation` "Elevation of the weather
station", `variationNeeded` "Winds in a METAR are true, runway directions are magnetic. Enter the
variation to convert the wind.", `source` "Source: Aviation Weather Center, US National Weather
Service".

## Files to create or change

1. `lib/metar/` with tests and a small made-up sample file.
2. `app/api/metar/route.ts` with a test (mocked `fetch`).
3. `lib/queryFns/metar.ts`, `components/Form/actions/FillFromMetar.tsx`.
4. Messages; the privacy page (the server fetches weather; the airport code goes only to our
   server); Info pages of the three calculators: one sentence; `AGENTS.md`; the epic and the notes
   in 02 and 09.

## Test cases

- `28005MPS … Q1021`, file speed `10`, direction `280`, altimeter `30.15`: 10 kt, 280°, 1021 hPa.
- `VRB02KT` with direction `0`: variable, 2 kt. `00000KT`: calm. Direction `360`: 360.
- `A3014` without a `Q`: 30.14 × 33.8639 = 1020.66 hPa (within 0.01).
- `9999` and `null` as elevation: `null`. 93 m: 305.118 ft.
- A `Q` or `VRB` after `RMK` is ignored.
- Wind 280° true, variation 10° E: 270° magnetic. 005° and 10° E: 355°. 355° and 10° W: 005°.
- `efhk ` works, `EFH`, `1ABC`, `../x` give 400, an unknown code 404.
- The source answers 500, times out, sends HTML or a file with other columns: 502, no crash.
- Two requests within 5 minutes call `fetch` with the same cache settings; the test checks the
  options.

## Acceptance criteria

- EFHK, ESSA and KSEA fill density altitude; compare with the original report by eye.
- With the network to the source blocked, the calculators work and the window shows the sentence.
- The browser talks only to our own address.
- The notice is in the window.

## Manual steps for the owner

- Look at `https://aviationweather.gov/data/api/` once a year, or when the error appears often: the
  service changes its files now and then (it did in 2025).

## Open questions

None.
