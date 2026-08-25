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
