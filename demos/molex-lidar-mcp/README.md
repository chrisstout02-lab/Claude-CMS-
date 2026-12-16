# Claude + Molex MCP: Automotive LiDAR interconnect demo

An interactive, self-playing walkthrough of an engineer using Claude, with a Molex product-data MCP server connected, to design the interconnects for a 905 nm automotive flash LiDAR module.

Open `index.html` in any browser. It needs no build step and no dependencies.

The demo has two parts, followed by a scorecard.

## Part 1: the legacy process (L1–L6)
This is a simulated browser session with live counters for hours, working days, sites, tabs, PDFs and hand-copied fields. Pain points pop up along the way.
- **L1:** the manufacturer catalog with faceted filters
- **L2:** datasheet and drawing PDFs, with the derating value read off a graph
- **L3:** distributor sites
- **L4:** aggregators (e.g., Octopart, OEMsecrets)
- **L5:** mating parts, compliance declarations and one-by-one CAD downloads
- **L6:** a manual BOM, an email to the rep, and a transcription error found late

Third-party sites appear as generic wireframes. To use real screenshots, see "Real screenshots" below.

## Part 2: with Claude + Molex MCP
1. **The brief**: plain-language design description, plus `get_application_guide`
2. **Requirements**: Claude derives electrical and environmental requirements (for example, a 9 V cold-crank gives a 2.4 A worst case)
3. **Parametric search**: `search_parts` and `compare_parts` for the sealed vehicle I/O connector (MX-DaSH vs HSAUTOLINK II + MX150 vs Mini50)
4. **Drawings & derating**: `get_part_details`, `get_drawing` and `get_derating_curve`, with a thermal margin check at 95 °C
5. **Internal connectors**: SlimStack, Easy-On FFC/FPC, Micro-Lock Plus and Pico-Clasp
6. **Validate**: `get_mating_parts`, `check_compliance` and `get_cad_models`
7. **Supply check**: `molex.get_inventory` (Molex direct stock and factory lead time) plus `distributor.check_stock`, with a buy-channel recommendation per part
8. **BOM & handoff**: `build_bom` and a draft `create_sample_request`

## Scorecard
A side-by-side comparison of the legacy process and the AI agent workflow.

## Real screenshots
Save captures in `assets/`, then map them in the `SCREENSHOTS` object in `index.html`, for example `SCREENSHOTS.catalog = 'assets/molex-catalog.png'`. A mapped page shows the image in place of its wireframe.

## Controls
Play/pause (Space), chapters (←/→ or chapter chips), a seekable progress bar and 1× / 1.5× / 2× speed. Click any MCP tool card to see its request and response JSON. Click C1–C5 on the architecture diagram to see the selected part.

## Data
Every part number (the `DEMO-` prefix), spec, derating point and hours estimate is **illustrative sample data**. The product family names are real Molex families. To use live data, replace the `PARTS` object and the `r:` (response) payloads in the `chapters` script in `index.html` with real responses from the Molex MCP or API.

### Capture tool
`capture/capture.mjs` opens a **visible** Chrome window on your computer and walks through each shot: the molex.com catalog, spec PDF, derating page, drawing and CAD page, plus a distributor page and an aggregator page. You handle any cookie banner, captcha or sign-in yourself, get the view right, then press Enter. It saves PNGs to `assets/` and writes `assets/screenshots.js`, which the demo loads automatically.

```
cd demos/molex-lidar-mcp/capture
PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm install
npm run capture            # all shots, or: npm run capture -- agg
```
It needs Node 18+ and Google Chrome installed.
