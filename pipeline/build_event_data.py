#!/usr/bin/env python3
"""Build the website dataset from the archived Qimai daily rank exports.

Input
  pipeline/raw/qimai_<game>_cn_20241225_20250410.json  Qimai rank-trend exports (China, iPhone, grossing)
  pipeline/raw/event_catalog_q1_2025.csv               18 selected events with official announcement URLs
Output
  pipeline/clean/daily_ranks.csv                       one row per game and date (blank rank = unknown)
  website/data/prototype.json, prototype-data.js, events.csv, summary.csv
"""
import csv
import json
import re
import sys
from datetime import date, timedelta
from pathlib import Path
from statistics import median

PIPELINE = Path(__file__).resolve().parent
RAW = PIPELINE / "raw"
CLEAN = PIPELINE / "clean"
SITE_DATA = PIPELINE.parent / "website" / "data"

GAMES = {  # catalog key -> (display name, raw file stem)
    "genshin": ("Genshin Impact", "qimai_genshin_cn_20241225_20250410"),
    "hsr": ("Honkai: Star Rail", "qimai_hsr_cn_20241225_20250410"),
    "wuwa": ("Wuthering Waves", "qimai_wuwa_cn_20241225_20250410"),
    "arknights": ("Arknights", "qimai_arknights_cn_20241225_20250410"),
}
# Short display labels, in each game's event-date order.
LABELS = {
    "genshin": ("Version 5.3", "5.3 Phase II", "Version 5.4", "5.4 Phase II", "Version 5.5"),
    "hsr": ("Version 3.0", "3.0 Phase II", "Version 3.1", "3.1 Phase II"),
    "wuwa": ("Version 2.0", "2.0 Phase II", "Version 2.1", "2.1 Phase II", "Version 2.2"),
    "arknights": ("CNY bundle", "New banner", "New banner", "Selectable rerun pool"),
}
# One featured character, including returning characters, per named banner.
FEATURED = {
    "genshin_5.3": "Mavuika",
    "genshin_5.3_p2": "Arlecchino",
    "genshin_5.4": "Yumemizuki Mizuki",
    "genshin_5.4_p2": "Furina",
    "genshin_5.5": "Varesa",
    "hsr_3.0": "The Herta",
    "hsr_3.0_p2": "Aglaea",
    "hsr_3.1": "Tribbie",
    "hsr_3.1_p2": "Mydei",
    "wuwa_2.0": "Carlotta",
    "wuwa_2.0_p2": "Roccia",
    "wuwa_2.1": "Phoebe",
    "wuwa_2.1_p2": "Brant",
    "wuwa_2.2": "Cantarella",
    "arknights_cn_cny": "Yu",
    "arknights_cn_feb14": "Entelechia",
    "arknights_cn_mar7": "Necrass",
    "arknights_cn_mar20": "Logos",  # One eligible returning operator in the selectable pool.
}
DATE_RE = re.compile(r"(\d{4})年(\d{2})月(\d{2})日")


def write_csv(path, rows):
    with path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, rows[0].keys())
        writer.writeheader()
        writer.writerows(rows)


def load_daily():
    """Parse the four raw exports; keep the all-apps grossing column. '-' becomes unknown."""
    panel, rows = {}, []
    for key, (name, stem) in GAMES.items():
        raw = json.loads((RAW / f"{stem}.json").read_text(encoding="utf-8"))
        if raw["device"] != "iPhone" or raw["chart"] != "grossing":
            raise ValueError(f"{stem}: unexpected scope {raw['device']}/{raw['chart']}")
        col = raw["headers"].index("all_apps")
        for record in raw["rows"]:
            m = DATE_RE.match(record[0])
            if not m:
                raise ValueError(f"{stem}: unrecognized date {record[0]!r}")
            day = date(int(m[1]), int(m[2]), int(m[3]))
            value = record[col].strip()
            rank = None if value in ("", "-") else int(value)
            if rank is not None and not 1 <= rank <= 200:
                raise ValueError(f"{stem}: rank out of range on {day}: {rank}")
            if (key, day) in panel:
                raise ValueError(f"{stem}: duplicate date {day}")
            panel[(key, day)] = rank
            rows.append({"game": name, "date": day.isoformat(),
                         "rank": "" if rank is None else rank,
                         "timestamp_shown": record[0], "source": raw["source"]})
    return panel, rows


def main():
    panel, daily_rows = load_daily()
    CLEAN.mkdir(exist_ok=True)
    write_csv(CLEAN / "daily_ranks.csv", daily_rows)

    catalog = list(csv.DictReader((RAW / "event_catalog_q1_2025.csv").open(encoding="utf-8")))
    data = {"provenance": "Qimai daily rank exports (archived), China iPhone all-apps grossing",
            "summary": [], "events": []}
    for key, (name, _) in GAMES.items():
        game_events = sorted((e for e in catalog if e["game"] == key), key=lambda e: e["event_date"])
        events = []
        for e, label in zip(game_events, LABELS[key], strict=True):
            launch = date.fromisoformat(e["event_date"])
            rank = lambda offset: panel.get((key, launch + timedelta(offset)))  # noqa: E731
            early = [rank(i) for i in range(4)]
            follow = [rank(i) for i in range(13)]
            before = [rank(i) for i in (-3, -2, -1)]
            if None in early or None in follow:
                raise ValueError(f"Incomplete Day 0-12 window for {name} on {launch}")
            peak = min(early)
            baseline = median(before) if None not in before else None   # all three dates required
            gain = baseline - peak if baseline is not None else None
            events.append({
                "id": f"{name}-{launch}", "game": name, "date": str(launch),
                "featured": FEATURED.get(e["event_id"]),
                "name": label, "peakRank": peak, "earlyGain": gain,
                "baselineRank": baseline,
                "top50Days": sum(r <= 50 for r in follow), "day7Rank": follow[7],
                "sourceUrl": e["official_source_urls"].split("|", 1)[0],
                # Daily path for the day-by-day view: Days -3 to 12 (blank = unknown).
                "path": [{"day": i, "rank": rank(i)} for i in range(-3, 13)],
            })
        paired = [ev for ev in events if ev["earlyGain"] is not None]
        data["events"].extend(events)
        data["summary"].append({
            "game": name, "gainMedian": median(ev["earlyGain"] for ev in paired),
            "peakMedian": median(ev["peakRank"] for ev in paired),
            "top50Median": median(ev["top50Days"] for ev in events),
            "day7Top50": sum(ev["day7Rank"] <= 50 for ev in events),
            "pairedEvents": len(paired), "totalEvents": len(events),
        })

    # Launch-window jumps (Milestone 6 RQ1): a comparable game-day is a Q1 date whose rank and
    # previous-date rank are both observed; a jump is an improvement of at least 40 places;
    # the launch window is Day 0 or Day 1 of a catalogued event for that game.
    keys = {name: key for key, (name, _) in GAMES.items()}
    launches = {(e["game"], date.fromisoformat(e["event_date"])) for e in catalog}
    comparable = window = jumps = jumps_in_window = 0
    day = date(2025, 1, 1)
    while day <= date(2025, 3, 31):
        for key in GAMES:
            prev, cur = panel.get((key, day - timedelta(1))), panel.get((key, day))
            if prev is None or cur is None:
                continue
            in_window = (key, day) in launches or (key, day - timedelta(1)) in launches
            comparable += 1
            window += in_window
            if prev - cur >= 40:
                jumps += 1
                jumps_in_window += in_window
        day += timedelta(1)
    data["launchJumps"] = {"threshold": 40, "comparableDays": comparable, "windowDays": window,
                           "jumps": jumps, "jumpsInWindow": jumps_in_window}
    data["daily"] = [{"game": r["game"], "date": r["date"], "rank": r["rank"] if r["rank"] != "" else None}
                     for r in daily_rows]

    # Known answers from the Milestone 6 process book (RQ1, RQ2, RQ3, RQ7).
    assert (comparable, window, jumps, jumps_in_window) == (353, 36, 16, 15)
    assert len(daily_rows) == 428 and sum(r["rank"] == "" for r in daily_rows) == 11
    assert len({ev["id"] for ev in data["events"]}) == 18
    assert [s["gainMedian"] for s in data["summary"]] == [45, 63.5, 121, 103.5]
    assert [s["peakMedian"] for s in data["summary"]] == [10, 8, 22, 30.5]
    assert [s["top50Median"] for s in data["summary"]] == [7, 5.5, 3, 2.5]
    assert sum(s["pairedEvents"] for s in data["summary"]) == 17
    assert sum(s["day7Top50"] for s in data["summary"]) == 5

    SITE_DATA.mkdir(parents=True, exist_ok=True)
    payload = json.dumps(data, ensure_ascii=False, indent=2)
    (SITE_DATA / "prototype.json").write_text(payload + "\n", encoding="utf-8")
    (SITE_DATA / "prototype-data.js").write_text("window.PROTOTYPE_DATA = " + payload + ";\n", encoding="utf-8")
    write_csv(SITE_DATA / "events.csv", [{k: v for k, v in ev.items() if k != "path"} for ev in data["events"]])
    write_csv(SITE_DATA / "summary.csv", data["summary"])
    print(f"Cleaned {len(daily_rows)} daily rows ({sum(r['rank'] == '' for r in daily_rows)} unknown). "
          "Rebuilt 18 event rows, four game summaries and the launch-window jump counts; all Milestone 6 checks passed.")


if __name__ == "__main__":
    sys.exit(main())
