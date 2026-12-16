# Claude + Molex MCP: Automotive LiDAR interconnect demo

An interactive, self-playing walkthrough of an engineer using Claude, with a Molex product-data MCP server connected, to design the interconnects for a 905 nm automotive flash LiDAR module.

Open `index.html` in any browser. It needs no build step and no dependencies.

## Chapters
1. **The brief**: plain-language design description, plus `get_application_guide`
2. **Requirements**: Claude derives electrical and environmental requirements (for example, a 9 V cold-crank gives a 2.4 A worst case)
3. **Parametric search**: `search_parts` and `compare_parts` for the sealed vehicle I/O connector (MX-DaSH vs HSAUTOLINK II + MX150 vs Mini50)
4. **Drawings & derating**: `get_part_details`, `get_drawing` and `get_derating_curve`, with a thermal margin check at 95 °C
5. **Internal connectors**: SlimStack, Easy-On FFC/FPC, Micro-Lock Plus and Pico-Clasp
6. **Validate**: `get_mating_parts`, `check_compliance` and `get_cad_models`
7. **BOM & handoff**: `build_bom` and a draft `create_sample_request`

## Controls
Play/pause (Space), chapters (←/→ or chapter chips), a seekable progress bar and 1× / 1.5× / 2× speed. Click any MCP tool card to see its request and response JSON. Click C1–C5 on the architecture diagram to see the selected part.

## Data
Every part number (the `DEMO-` prefix), spec, derating point and hours estimate is **illustrative sample data**. The product family names are real Molex families. To use live data, replace the `PARTS` object and the `r:` (response) payloads in the `chapters` script in `index.html` with real responses from the Molex MCP or API.
