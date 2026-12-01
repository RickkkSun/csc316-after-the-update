<h1 align="center">✨ After the Update ✨</h1>

<p align="center"><strong>Rick Sun, Ina Wang, and Haiwen Yi</strong></p>

<p align="center">
  <a href="https://rickkksun.github.io/csc316-after-the-update/"><img src="./docs/images/hero.png" alt="The After the Update homepage, with illustrated game characters and the Enter the story button" width="960"></a>
</p>

---

<p align="center">
  <strong><a href="https://rickkksun.github.io/csc316-after-the-update/">Open the live website</a></strong>
  &nbsp;|&nbsp;
  <strong><a href="https://drive.google.com/file/d/1F2K6XxZb7bRWsafJCSZ7JiRfyJhcmhvu/view">Video demo</a></strong>
  &nbsp;|&nbsp;
  <strong><a href="#storyline">Storyline</a></strong>
  &nbsp;|&nbsp;
  <strong><a href="#the-data">Read the data</a></strong>
</p>

<p align="center">
  <a href="https://rickkksun.github.io/csc316-after-the-update/"><img alt="Demo on GitHub Pages" src="https://img.shields.io/badge/demo-GitHub%20Pages-2b8a5b"></a>
  <a href="./website/"><img alt="Frontend HTML, CSS and JavaScript" src="https://img.shields.io/badge/frontend-HTML%20%2F%20CSS%20%2F%20JS-e65a35"></a>
  <a href="./website/charts.js"><img alt="Charts built with D3 7.9" src="https://img.shields.io/badge/charts-D3%207.9-f0a13d"></a>
  <a href="./pipeline/"><img alt="Pipeline on Python 3.10 or newer" src="https://img.shields.io/badge/pipeline-Python%203.10%2B-2b668e"></a>
  <a href="./LICENSES.md"><img alt="Licenses and credits" src="https://img.shields.io/badge/licenses-see%20notices-2278a7"></a>
</p>

## Storyline

### 1. Setting

We built this interactive data story for players who see a ranking screenshot in a game community and want to know what happened after the camera stopped rolling.

**Four games. Eighteen releases. One group chat ready to call the race too early.**

Brant's release climbed **157 places**. Mavuika's climbed **45**. The victory emotes are already in the chat. Whose update actually ranked higher, and who was still in the Top 50 a week later?

Make your pick before you open the reveal.

### 2. Rising Insights

| Chapter | What to try | What it reveals |
| :-- | :-- | :-- |
| [Timing](https://rickkksun.github.io/csc316-after-the-update/#timing) | Change the jump threshold. | Day 0 and Day 1 accounted for **36 of 353** comparable game-days and **15 of 16** gains of at least 40 places. |
| [Climb & peak](https://rickkksun.github.io/csc316-after-the-update/#climb) | Sort by largest climb, then by best early rank. | The longest move on the chart can end below a shorter move. The same scale shows both endpoints. |
| [Staying power](https://rickkksun.github.io/csc316-after-the-update/#hold) | Find the outlined Day 7 column. | **Five of 18** selected releases were in the Top 50 one week after launch. The rows also show departures and returns. |
| [Daily paths](https://rickkksun.github.io/csc316-after-the-update/#path) | Compare the two March Genshin releases. | Furina and Varesa each logged seven Top 50 days. They reached **#48** and **#51** on Day 7, respectively. |

[![Animation selecting Furina’s Day 7 portrait in Staying power, opening her #48 detail card, and following See daily ranks to Daily paths](docs/images/portrait-demo.gif)](https://rickkksun.github.io/csc316-after-the-update/#hold)

Select Furina’s Day 7 portrait in Staying power to reveal **March 11, #48 and 7 of 13 days in the Top 50** for the March 4 release. Choose **See daily ranks** to follow the same release day by day.

### 3. Aha Moment

The opening pair returns after Daily paths, this time with the week that followed.

| Measure | Brant · Wuthering Waves | Mavuika · Genshin Impact |
| :-- | --: | --: |
| Starting rank | #183 | #49 |
| Places gained | **157** | **45** |
| Best early rank | #26 | #4 |
| Top 50 days out of 13 | 2 | 13 |
| Day 7 rank | #159 | #15 |

![The Aha scene places Brant and Mavuika side by side with gain, early peak, Top 50 days and Day 7 rank](docs/images/aha.png)

### 4. Solution & Next Steps

When the next screenshot lands, check **where the game started**, **how high it reached** and **how it held up**. Use the same chart and the same time windows for both releases.

## How to explore

- **Start with the reveal.** Scroll or use the chapter links. Guess which update ranked higher, then open **Reveal the two peaks**.
- **Look at one game.** The **Game view** buttons filter all four charts. Return to **All games** to restore the full sample.
- **Inspect a point.** Click or tap a mark. With a keyboard, use **Tab** to reach a mark and **Enter** or **Space** to open its card. Use **Escape** to close it.
- **Follow the release.** Where available, choose **See daily ranks** from the detail card. Use the two March releases as a worked example of what a day count can hide.
- **Take the data with you.** Open **Data & methods** to download the event-level records or game summaries.

## The data

The study covers **Genshin Impact**, **Honkai: Star Rail**, **Wuthering Waves** and **Arknights**. The ranking source is Qimai's **China iPhone all-apps grossing chart**. The archived series runs from **December 25, 2024 through April 10, 2025**, which covers the pre-release and follow-up days for the selected Q1 2025 releases. The archive has **428 game-date records**, with **417 observed ranks** and **11 missing ranks**. Official release announcements provide the event dates and are linked in the catalogue.

| Measure | Definition |
| :-- | :-- |
| Day 0 | The official start date of the selected release. |
| Starting rank | The median of Days −3, −2 and −1. All three ranks must be present. |
| Best early rank | The best position between Day 0 and Day 3. On this chart, **#1 is highest**. |
| Places gained | Starting rank minus best early rank. |
| Top 50 days | The number of days at #50 or better from Day 0 through Day 12, including returns. |
| Day 7 rank | The actual observed rank one week after release. |

The climb chart uses **17 complete pairs** because one Wuthering Waves release was missing a baseline observation. All **18 releases** have a complete 13-day follow-up. A one-day change uses two consecutive observed ranks, and the timing view counts Day 0 and Day 1 as the release window. The sample covers selected events and one chart. The analysis describes relative positions and timing. Revenue, player counts and causal effects require other evidence.

Browse the [data dictionary](docs/data-dictionary.md), [pipeline notes](pipeline/README.md), [event catalogue](pipeline/raw/event_catalog_q1_2025.csv), [event data](website/data/events.csv) and [game summaries](website/data/summary.csv).

## Run it locally

### Open the standalone build

Download or clone the repository and open `docs/index.html` in a modern browser. The charts, fonts and CSV downloads are bundled in the page. The optional soundtrack is stored alongside it in `docs/assets/`. The original source links open external sites.

### Run the editable site

With **Python 3.10+**, run this from the repository root.

```sh
python3 -m http.server 8000 --directory website
```

Open [http://localhost:8000](http://localhost:8000).

### Rebuild the data and standalone page

```sh
python3 -B pipeline/build_event_data.py
python3 -B build.py
```

The data script checks the source records, aligns the release windows and regenerates the chart payloads and CSV files. The build script writes `docs/index.html` and copies the soundtrack into `docs/assets/`. GitHub Pages serves those same files. Both scripts use the Python standard library. The browser uses HTML, CSS and vanilla JavaScript with vendored **D3 7.9**.

## Repository map

| Path | Contents |
| :-- | :-- |
| `website/` | Editable website, SVG chart code, assets and chart-ready data. |
| `pipeline/` | Qimai exports, official event catalogue, cleaned ranks and the data preparation script. |
| `docs/index.html` | Built standalone page for offline viewing. |
| `docs/` | Data dictionary and README images. |
| `DESIGN.md` | Design decisions behind the storyboard and the interactive charts. |

## Credits

The music-note control plays “Space Walk” by HOYO-MiX from the Honkai: Star Rail soundtrack. The recording is credited to miHoYo. Character and background artwork retain their respective creator credits. The site lists the original sources, and the repository includes the [license notices](LICENSES.md), [artwork credits](website/assets/game-artwork-sources.txt), [portrait credits](website/assets/character-art-sources.txt), [DINish font license](website/assets/DINish-OFL.txt) and [D3 license](website/vendor/D3-LICENSE).
