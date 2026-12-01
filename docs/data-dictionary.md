# Data dictionary

## Scope and units

The project compares **18 selected release events** in four games on the **China iPhone App Store all-apps grossing chart**. The release dates fall between January 1 and March 31, 2025. The daily archive runs from December 25, 2024 through April 10, 2025 so events near the quarter boundaries still have a pre-release and follow-up window.

A rank is an **ordinal position**, with `1` highest. A gain measures the number of chart positions moved. Ranks and their differences do not estimate revenue, downloads, player counts, or the causal effect of an update. The release catalogue is a selected sample rather than a complete inventory of updates. Some catalogued events bundle banners, new content, packs or other changes on the same date. Qimai's daily aggregation time and time zone are unconfirmed.

All processed calendar dates are `YYYY-MM-DD`. **Day 0** is the listed release date. Negative offsets are days before release. An unknown rank is blank in a CSV and `null` in JSON, distinct from any observed rank. A blank is never imputed, encoded as zero, or counted as outside the Top 50.

| Game | Qimai App ID | Selected releases | Paired climb observations |
| --- | --- | ---: | ---: |
| Genshin Impact | [1467190251](https://www.qimai.cn/app/rank/appid/1467190251/country/cn) | 5 | 5 |
| Honkai: Star Rail | [1523037824](https://www.qimai.cn/app/rank/appid/1523037824/country/cn) | 4 | 4 |
| Wuthering Waves | [6450693428](https://www.qimai.cn/app/rank/appid/6450693428/country/cn) | 5 | 4 |
| Arknights | [1454663939](https://www.qimai.cn/app/rank/appid/1454663939/country/cn) | 4 | 4 |

## File inventory

| File | Grain and purpose |
| --- | --- |
| [`pipeline/raw/qimai_*_cn_20241225_20250410.json`](../pipeline/raw) | Four archived Qimai exports, one per game with 107 daily rows each. |
| [`pipeline/raw/event_catalog_q1_2025.csv`](../pipeline/raw/event_catalog_q1_2025.csv) | 18 selected release bundles and the official announcement references used to date them. |
| [`pipeline/clean/daily_ranks.csv`](../pipeline/clean/daily_ranks.csv) | 428 game-date rows with one all-apps rank per row, including 417 observed ranks and 11 unknown ranks. |
| [`website/data/events.csv`](../website/data/events.csv) | 18 rows of release-level results, also downloadable from the site. Keeps scalar results and announcement URLs. |
| [`website/data/summary.csv`](../website/data/summary.csv) | One summary row per game, also downloadable from the site. |
| [`website/data/prototype.json`](../website/data/prototype.json) | Full chart payload with daily ranks, event results and paths, summaries, and default timing counts. |
| [`website/data/prototype-data.js`](../website/data/prototype-data.js) | Same full payload assigned to `window.PROTOTYPE_DATA` so the site can open from disk. |

## Raw rank exports

Each Qimai file is a JSON object. The filename identifies the game and date range. All `rows` arrays have five string values per row in the order defined by that file's `headers`.

| Key | Type | Meaning |
| --- | --- | --- |
| `source` | URL | China Qimai chart page for the game. The specific app ID is listed above. |
| `device` | String | Device reported in the archive, `iPhone`. |
| `chart` | String | Chart type, `grossing`. |
| `headers` | Array of strings | Field names in the order used by the row arrays. |
| `rows` | Array of string arrays | Daily records from the archived export. |

| Raw row field | Type | Meaning and use |
| --- | --- | --- |
| `timestamp_shown` | String | Displayed timestamp in the original format, such as `2024年12月25日00点`. The pipeline extracts the displayed calendar date and preserves the original string in the cleaned CSV. |
| `all_apps` | String integer or `-` | Daily position on the all-apps grossing chart. This is the rank series used by the project. The pipeline accepts observed ranks from 1 to 200. |
| `games` | String integer or `-` | Position on the games-only grossing chart. Retained in the archive. |
| `adventure` | String integer or `-` | Position in the adventure category for Genshin Impact and Honkai: Star Rail. Retained in the archive. |
| `action` | String integer or `-` | Position in the action category for Wuthering Waves. Retained in the archive. |
| `role_playing` | String integer or `-` | Position in the role-playing category for Genshin Impact, Honkai: Star Rail and Wuthering Waves. Retained in the archive. |
| `card` | String integer or `-` | Position in the card category for Arknights. Retained in the archive. |
| `strategy` | String integer or `-` | Position in the strategy category for Arknights. Retained in the archive. |

## Raw event catalogue

The grain is one selected release bundle for one game on its official start date. Content flags are independent, with `1` for a feature recorded as present and `0` otherwise. Multiple flags can be set for one event.

| Column | Type | Meaning |
| --- | --- | --- |
| `event_id` | String, unique | Source-catalogue event key, such as `genshin_5.3`. The pipeline uses it to look up the display character. |
| `game` | Enum | Source-game key, one of `genshin`, `hsr`, `wuwa`, and `arknights`. |
| `event_date` | Date | Official release or banner start date on the recorded calendar. Defines Day 0. |
| `event_label` | String | Descriptive release label, including original-language text in some records. |
| `event_group` | Enum | Bundle classification assigned in the catalogue. Values are `version_start`, `new_plus_rerun_phase`, `rerun_led_phase`, `content_plus_new_banner`, and `content_plus_returning_pool`. |
| `version_update` | Binary integer | Whether the event was recorded as a game-version update. |
| `new_high_rarity` | Binary integer | Whether the bundle featured a new high-rarity character or operator. |
| `rerun_high_rarity` | Binary integer | Whether it included returning high-rarity characters or operators. |
| `new_lower_rarity` | Binary integer | Whether it also featured a new lower-rarity character or operator. |
| `limited_content` | Binary integer | Whether limited content was recorded as part of the bundle. |
| `calendar` | String | Calendar used to date the event, `CN/Asia calendar` in this file. |
| `source_status` | String | Catalogue provenance status. All 18 entries are marked `verified_original`. |
| `official_source_urls` | Pipe-separated URLs | One or more original announcements. The first URL is exposed as `sourceUrl` in the published event record. |
| `raw_evidence` | Pipe-separated text locators | References to snapshots and notes from the original evidence audit. The referenced snapshot files are outside the submitted dataset. Use the official URLs for the public references. |
| `cooccurrence_notes` | Free text | Other changes released alongside the listed event and qualifications about the bundle. |
| `secondary_locator` | Nullable string | Reserved locator for a supplementary source. All entries in this archive are blank. |

## Clean daily ranks

One row per `(game, date)`. The pipeline rejects duplicate dates within a game and verifies device, chart type, and observed rank bounds. All 11 unknown ranks are from Wuthering Waves.

| Column | Type | Meaning |
| --- | --- | --- |
| `game` | String | Display name of the game, such as `Honkai: Star Rail`. |
| `date` | Date | Calendar date extracted from the displayed timestamp. |
| `rank` | Nullable integer, 1–200 | Daily all-apps grossing position. Blank means the position is unknown. |
| `timestamp_shown` | String | Preserved display timestamp from Qimai. |
| `source` | URL | Qimai source page from the corresponding raw export. |

## Published event results

[`events.csv`](../website/data/events.csv) contains the scalar fields below. Each `events[]` entry in [`prototype.json`](../website/data/prototype.json) adds the nested path.

| Field | Type | Meaning |
| --- | --- | --- |
| `id` | String, unique | Display-game name and ISO launch date joined by a hyphen, such as `Genshin Impact-2025-01-01`. This is the key shared by the interactive views. |
| `game` | String | Display-game name, matching `daily.game` and `summary.game`. |
| `date` | Date | Release date, or Day 0. |
| `featured` | String | Character or operator used to identify the release in the story. The representative can be returning. Logos represents one eligible operator in the March 20 Arknights selectable rerun pool. |
| `name` | String | Compact version, phase or bundle label shown in the interface. |
| `peakRank` | Integer rank | Smallest numerical rank from Days 0 through 3 inclusive. The rank window is complete for every event. |
| `earlyGain` | Nullable integer, places | `baselineRank − peakRank`. A positive value means the early peak was higher on the chart than the starting rank. |
| `baselineRank` | Nullable integer rank | Median of Days −3, −2 and −1. Requires an observed rank on all three dates. |
| `top50Days` | Integer, 0–13 days | Count of observed ranks at #50 or better from Day 0 through Day 12 inclusive. A later return counts as another qualifying date. |
| `day7Rank` | Integer rank | Observed rank exactly seven calendar days after Day 0. |
| `sourceUrl` | URL | First official announcement URL from the raw event catalogue. |
| `path` | Array of objects, JSON only | One object per relative day from −3 to 12 inclusive, ordered by day. |
| `path[].day` | Integer offset, days | Calendar day relative to the release date. |
| `path[].rank` | Nullable integer rank | Observed all-apps rank on the corresponding date. |

The January 2 Wuthering Waves 2.0 release lacks its Day −3 observation, December 30, 2024. Its baseline and gain are blank in the CSV and `null` in the JSON. Its early peak and follow-up are available. This leaves **17 paired events** for Climb & peak and **18 events** for Staying power.

## Per-game summaries

[`summary.csv`](../website/data/summary.csv) and `summary[]` in the JSON carry the same seven fields. Game medians describe only the selected releases for that game. The median of an even set can fall between two observed values.

| Field | Type | Meaning |
| --- | --- | --- |
| `game` | String | Display-game name. |
| `gainMedian` | Number, places | Median `earlyGain` across events eligible for the paired climb comparison. |
| `peakMedian` | Number, rank | Median `peakRank` across those same paired events. |
| `top50Median` | Number, days | Median `top50Days` across all selected releases for the game. |
| `day7Top50` | Integer, events | Count of selected releases with `day7Rank <= 50`. |
| `pairedEvents` | Integer, events | Selected releases with a three-day baseline and an early peak. |
| `totalEvents` | Integer, events | All selected releases for the game. |

## Chart payload and timing

| JSON field | Type | Meaning |
| --- | --- | --- |
| `provenance` | String | Short description of the archived Qimai chart scope. |
| `events` | Array of 18 objects | Release results and daily paths as defined above. |
| `summary` | Array of 4 objects | Per-game summary rows as defined above. |
| `daily` | Array of 428 objects | Game, date and rank series used to build the Timing comparison. |
| `daily[].game` | String | Display-game name. |
| `daily[].date` | Date | Calendar date for the observation. |
| `daily[].rank` | Nullable integer rank | All-apps rank, with `null` for an unknown value. |
| `launchJumps` | Object | Default full-sample timing results held as a reproducibility check. |
| `launchJumps.threshold` | Integer, places | Minimum one-day improvement, `40` in the saved default. |
| `launchJumps.comparableDays` | Integer, game-days | Q1 dates with a rank for that game on the date and the previous calendar date. Default result `353`. |
| `launchJumps.windowDays` | Integer, game-days | Comparable game-days within Day 0 or Day 1 of a selected release for that game. Default result `36`. |
| `launchJumps.jumps` | Integer, game-days | Comparable game-days where previous rank minus current rank is at least the threshold. Default result `16`. |
| `launchJumps.jumpsInWindow` | Integer, game-days | Threshold jumps inside the selected release windows. Default result `15`. |

A **game-day** means one game on one date, so multiple games on the same date contribute separate observations. Timing builds displayed jumps from `daily` and the event calendar. It recomputes them for the selected threshold (20, 30, 40, 60 or 80 places) and game view.

## Worked examples

| Release | Baseline rank | Early peak | Places gained | Top 50 days | Day 7 rank |
| --- | ---: | ---: | ---: | ---: | ---: |
| Brant, Wuthering Waves, March 6 | 183 | 26 | 157 | 2 | 159 |
| Mavuika, Genshin Impact, January 1 | 49 | 4 | 45 | 13 | 15 |

Brant climbed more positions. Mavuika reached a higher position and spent more days in the Top 50. The March Genshin releases for Furina and Varesa both qualify on seven dates, but the follow-up paths differ. Furina is inside on Days 1–7 and reaches #48 on Day 7. Varesa is inside on Days 0–6 and reaches #51 on Day 7.

## Rebuild the data

From the repository root, run the standard-library pipeline with Python 3.10 or newer.

```sh
python3 -B pipeline/build_event_data.py
```

The pipeline uses the included archives, regenerates the cleaned CSV and website data, and checks known totals against the project calculations. The [pipeline notes](../pipeline/README.md) describe the transformation sequence.
