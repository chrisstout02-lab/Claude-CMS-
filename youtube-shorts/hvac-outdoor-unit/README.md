# YouTube Short: How Your AC's Outdoor Unit Works

`hvac-outdoor-unit.mp4`: 1080×1920 (9:16), 30 fps, 85 s, H.264. The audio track is silent, so you can add voiceover or music in YouTube Shorts, CapCut, etc.

## Timed voiceover script (~150 words, reads in ~80 s)

| Time | On screen | Voiceover |
|---|---|---|
| 0:00–0:05 | Title, unit spinning, hot air rising | "What's actually inside your AC's outdoor unit? Let's find out." |
| 0:05–0:10 | Unit explodes apart | "Let's take it apart, piece by piece." |
| 0:10 | 1. Fan Guard / Top Grille | "Up top, the fan guard keeps debris out and lets hot air blow straight up." |
| 0:15 | 2. Condenser Fan Motor | "Under it hangs the fan motor, shaft pointing down." |
| 0:21 | 3. Fan Blade | "The fan pulls outdoor air in through the sides and pushes it out the top." |
| 0:26 | 4. Condenser Coil | "That air passes over the coil: copper tubes and thin aluminum fins that shed heat." |
| 0:31 | 5. Compressor | "At the bottom is the heart of the system, the compressor." |
| 0:36 | 6. Contactor & Capacitor | "When your thermostat calls for cooling, the contactor switches on power, and the capacitor gives the motors a kick to start." |
| 0:42 | 7. Service Valves & Line Set | "Two copper lines connect to your house: a big insulated suction line, and a small liquid line." |
| 0:47 | 8. Cabinet & Base Pan | "And the cabinet holds it all, level on its pad." |
| 0:52 | Cycle 1: blue flow | "Here's how it works. Cool refrigerant gas comes back from inside, carrying your home's heat." |
| 0:57 | Cycle 2: red flow | "The compressor squeezes it into a hot, high-pressure gas, hotter than the air outside." |
| 1:02 | Cycle 3: coil + airflow | "The fan blows outside air across the coil, so the heat escapes and the refrigerant turns to liquid." |
| 1:07 | Cycle 4: yellow flow | "That liquid heads back inside to expand, get cold, and soak up more heat." |
| 1:12 | All parts labeled | "That's every major part." |
| 1:17–1:25 | Reassemble + outro | "Remember: your AC doesn't make cold. It moves heat outside. Follow for more home tech!" |

## Editing / re-rendering

- `scene.html`: the whole animation as code. Open it in a browser for a live looping preview. Text, timing (`PARTS`, `CYCLE`, `T_*` constants), colors and camera moves are all at the top of the script.
- `render.mjs`: renders the MP4 with Playwright + ffmpeg: `node render.mjs` (about 5 min). `node render.mjs --stills 12,30 --out /some/dir` exports PNG stills, which are handy for a custom thumbnail.

Suggested title: **What's Inside Your AC's Outdoor Unit? 🔧❄️ #howitworks #hvac #homeowner**
