# Know Your Home: a YouTube Shorts series

**Goal:** help the average homeowner understand the systems in their house: what each part is, what it does, and how the parts work together. Someone who understands their equipment can spot problems early, do simple upkeep themselves, and talk confidently with a contractor.

Every episode is a 1080×1920 vertical video, 85 seconds long, built with the same teaching structure:

| Time | Section | Teaching purpose |
|---|---|---|
| 0:00–0:05 | **Hook**: the question a homeowner would ask, plus "Every part, what it does, and how they all work together." | Sets the learning goal |
| 0:05–0:10 | **Exploded view**: the unit comes apart | Shows that it's just a set of understandable parts |
| 0:10–0:50 | **Parts tour**: 8 numbered callouts, 5 s each. The camera zooms to the part, it glows, and a plain-English caption explains it. | *What each part is and does* |
| 0:50–1:10 | **How the parts work together**: 4 animated steps with color-coded flows | *How the parts interact* |
| 1:10–1:15 | **All the parts**: every part labeled at once | Recap (also a good thumbnail frame) |
| 1:15–1:25 | **Big idea + homeowner tip + follow** | One thing to remember, and one thing to *do* |

## Episodes

| # | Folder | System | Parts covered | "How it works together" | Big idea / Tip |
|---|---|---|---|---|---|
| 1 | `01-ac-outdoor-unit` | AC outdoor unit (condenser) | Fan guard, fan motor, fan blade, condenser coil, compressor, contactor & capacitor, service valves & line set, cabinet & base | Refrigerant cycle: cool gas in → compressed → heat dumped at coil → liquid back inside | *Your AC doesn't make cold; it moves heat outside.* Tip: keep 2 ft clearance and rinse the coil. |
| 2 | `02-breaker-panel` | Circuit breaker panel | Dead-front cover, service cables, main breaker, bus bars, branch breakers, neutral bar, ground bar, enclosure | Power from the meter → main → bus bars → breaker → light → back on neutral; then an overload **trips** the breaker | *A tripped breaker isn't broken; it's doing its job.* Tip: label your breakers, and call an electrician if one keeps tripping. |
| 3 | `03-washing-machine` | Front-load washing machine | Control board, inlet valves & detergent drawer, door & seal, inner drum, outer tub, motor & belt, springs & dampers, drain pump & filter | Fill → wash → drain → spin | *Every load is fill, wash, drain, spin.* Tip: clean the pump filter and door seal. |
| 4 | `04-water-heater` | Gas tank water heater (cutaway) | Flue & draft hood, T&P relief valve, cold inlet & dip tube, anode rod, tank & insulation, gas valve & thermostat, burner, drain valve | Hot water out the top → cold in via dip tube → thermostat lights burner → heat up the flue (water layers shift from blue to red) | *Hot rises, cold sinks: the whole design uses it.* Tip: flush yearly, test the T&P valve, check the anode rod. |

Each episode folder holds the finished `.mp4`, a `README.md` with a **timed voiceover script**, and `episode.js` (the 3D model, text and animation for that system).

## Making changes / new episodes

- `engine/engine.js`: the shared look and teaching structure (3D renderer, callouts, captions, timeline, intro and outro).
- `NN-name/episode.js`: one system. It defines the 3D parts, how they explode, the 8 callouts, the 4 interaction steps, the big idea and the tip. Copy an existing episode to start a new one.
- Preview: open `NN-name/index.html` in a browser (it plays live).
- Thumbnails: `node thumbnails.mjs` writes `thumbnail-vertical.jpg` (Shorts cover) and `thumbnail-landscape.jpg` (1280×720) into each folder.
- Render: `node render.mjs NN-name` (about 5 min; needs Playwright + ffmpeg). Export stills for thumbnails with `node render.mjs NN-name --stills 72 --out <dir>`.

The videos have a **silent** audio track, so you can add the voiceover and music in YouTube Shorts or CapCut.

Ideas for next episodes: sump pump, garbage disposal, refrigerator, furnace, toilet, tankless water heater, GFCI outlet, dishwasher.
