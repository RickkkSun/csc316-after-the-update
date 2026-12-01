# Data pipeline

## Sources

| File | Contents |
| --- | --- |
| `raw/qimai_<game>_cn_20241225_20250410.json` | Qimai rank-trend exports for Genshin Impact, Honkai: Star Rail, Wuthering Waves and Arknights: China App Store, iPhone, grossing. One row per date from 2024-12-25 to 2025-04-10 (107 dates). Columns: displayed timestamp, all-apps rank, games rank and two sub-genre ranks. `-` means no all-apps rank for that date. |
| `raw/event_catalog_q1_2025.csv` | The 18 selected Q1 2025 events (version starts, banner phases, Arknights bundles) with official announcement URLs and co-occurring content notes. |

The source page for each export is stored in its `source` field.

## Rebuild

From the submission root, with Python 3.10 or newer (standard library only):

```sh
python3 -B pipeline/build_event_data.py
```

The script:

1. **Cleans** the four exports into `clean/daily_ranks.csv` (428 game-date rows). It keeps only the all-apps grossing column, parses the displayed date, checks scope and rank range (1–200), rejects duplicate dates, and stores `-` as a blank (unknown, never zero). Wuthering Waves has 11 blank dates; the other games have none.
2. **Aligns** each catalogued event to Day 0 = official start date.
3. **Calculates** per event: baseline = median rank on Days −3 to −1 (all three required); achieved rank = best rank on Days 0–3; early gain = baseline − achieved rank; Top-50 days = dates ranked 1–50 on Days 0–12 (re-entry counts); Day 7 rank.
4. **Summarizes** each game: gain and peak medians over the 17 paired events (Wuthering Waves 2.0 lacks a 30 Dec rank, so it has no baseline), Top-50 medians over all 18 events.
5. **Checks** the results against the published Milestone 6 figures (game medians, 17 paired events, 5 events in the Top 50 on Day 7) and stops on any mismatch.
6. **Adds** the daily path (Days −3 to 12) to each event, the full daily table, and the launch-window jump counts for the "When" view: a comparable game-day is a Q1 date with ranks on that date and the previous date; a jump is a one-day gain of at least 40 places; the launch window is Day 0 or Day 1 of a catalogued event. Checked against Milestone 6: 36 of 353 game-days, 15 of 16 jumps.
7. **Writes** `website/data/prototype.json`, `prototype-data.js` (so the page opens without a server), `events.csv` and `summary.csv`.

## Limits

Ranks are ordinal chart positions, not revenue or player counts. Qimai's daily aggregation time and time zone are unconfirmed. The 18 events are a selection, not a complete calendar.
