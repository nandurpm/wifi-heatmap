# Wi-Fi Dead-Zone Mapper

**Wi-Fi Dead-Zone Mapper** is a portable, local tool for recording manual Wi-Fi signal observations on a user-defined 2D floor or grid area. It renders an interpolated heatmap, highlights candidate weak areas, and keeps surveys as local JSON files. It does not collect credentials, attempt access to networks, or claim precise indoor positioning.

> **Measurement boundary:** A point’s location is the coordinate you enter while physically standing at that place. RSSI, SSID, channel, and frequency are recorded only when you supply them from your operating system or Wi-Fi tool. The interpolation summarizes measured samples; it is not a coverage guarantee.

| Capability | Local behavior |
|---|---|
| Survey project | Defines a named 2D floor/grid width, height, and unit. |
| Measurements | Validates coordinate, RSSI, optional SSID, channel, and frequency fields. |
| Heatmap and weak areas | Uses inverse-distance interpolation with weak suggestions below −75 dBm. |
| Interactive report | Provides a floor workspace, point hover/click detail, legend, quality and SSID filters, and browser-session point additions. |
| Export and import | Stores/imports survey JSON and exports JSON, CSV, or self-contained HTML. |

## Local Linux and Windows use

Install **Node.js 22+** and pnpm. This is a portable local application, not a hosted service or native installer, so it has no public website URL.

| Task | Linux / macOS shell | Windows PowerShell or Command Prompt |
|---|---|---|
| Generate the explicitly synthetic demo | `./run-local.sh demo --out reports/demo` | `run-local.cmd demo --out reports\demo` |
| Create a survey | `./run-local.sh create --name "Office" --width 12 --height 8 --unit m --out data/office.json` | `run-local.cmd create --name "Office" --width 12 --height 8 --unit m --out data\office.json` |
| Record a manual observation | `./run-local.sh record --survey data/office.json --x 4.5 --y 2 --rssi -67 --ssid "OfficeWiFi" --channel 36 --frequency 5180` | `run-local.cmd record --survey data\office.json --x 4.5 --y 2 --rssi -67 --ssid "OfficeWiFi" --channel 36 --frequency 5180` |
| Export an interactive report | `./run-local.sh export --survey data/office.json --format html --out reports/office.html` | `run-local.cmd export --survey data\office.json --format html --out reports\office.html` |
| Serve demo/report on a chosen local port | `./run-local.sh serve reports/demo --port=4050` | `run-local.cmd serve reports\demo --port=4050` |

The server binds only to `127.0.0.1`. Open the printed localhost URL on the same computer. The floor workspace can add a point only in that browser session; use **Download survey JSON** and the CLI import path to retain it intentionally.

## Validation

```bash
pnpm install
pnpm test
pnpm check
pnpm demo
```

Tests cover measurement validation, threshold classification, interpolation, weak-area detection, import/export persistence, and interactive report controls. `fixtures/demo-survey.json` is synthetic and must not be interpreted as a real building survey.

## License

MIT.

## Live Render Demo

A responsive, synthetic/demo report is available at [https://wifi-heatmap.onrender.com](https://wifi-heatmap.onrender.com). The hosted view is read-only and preserves the repository's documented local-first boundaries.

<!-- render-live-url:https://wifi-heatmap.onrender.com -->

<!-- clear-use-guide -->
## Clear use guide

### Install

Use Node.js 22 or newer, clone this repository, and install its dependencies:

```bash
git clone https://github.com/nandurpm/wifi-heatmap.git
cd wifi-heatmap
pnpm install
```

### Open it locally

Start the local web/report server:

```bash
pnpm start
```

Then open the URL printed by the terminal. The production report hosts use http://localhost:4080 unless a different PORT value is set. To choose another port, use PORT=5050 pnpm start on Linux/macOS or set PORT=5050 && pnpm start in Windows Command Prompt.


### Use the hosted version

**Live URL:** [https://wifi-heatmap.onrender.com](https://wifi-heatmap.onrender.com)

The hosted version is a browser-friendly report or application view. It runs on Render’s free tier, so the first request after inactivity can take longer while the instance starts.

### Windows and Linux

The same Node.js commands work in Windows PowerShell, Windows Command Prompt, and a Linux terminal. Use the platform-specific port command above only when you need a non-default local port.

### Important scope

This project follows its existing local-first and read-only boundaries. Demo/report content is generated or supplied through the documented local workflow; a hosted page does not provide hidden access to your device, private files, hardware, accounts, or network.

## Project structure

| Path | Responsibility |
|---|---|
| [`fixtures/`](fixtures/README.md) | Contains deterministic synthetic input used by Wi-Fi Dead-Zone Mapper's demonstrations and tests. |
| [`src/`](src/README.md) | Contains the production implementation of Wi-Fi Dead-Zone Mapper: command handling, domain rules, storage, reports, and local serving as applicable. |
| [`tests/`](tests/README.md) | Contains automated regression tests for Wi-Fi Dead-Zone Mapper's public behavior and important safety constraints. |

Important root files include `package.json` for supported commands, `run-local.sh` and `run-local.cmd` where present for platform launchers, and this README as the primary developer entry point.

## Documentation map

- [`fixtures/README.md`](fixtures/README.md) — Contains deterministic synthetic input used by Wi-Fi Dead-Zone Mapper's demonstrations and tests.
- [`src/README.md`](src/README.md) — Contains the production implementation of Wi-Fi Dead-Zone Mapper: command handling, domain rules, storage, reports, and local serving as applicable.
- [`tests/README.md`](tests/README.md) — Contains automated regression tests for Wi-Fi Dead-Zone Mapper's public behavior and important safety constraints.

