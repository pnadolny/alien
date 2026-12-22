Build a first-person 3D sci-fi survival horror web game titled **THE PERFECT ORGANISM** (inspired by *Alien* 1979 and *Alien: Isolation*) aboard the *USCSS Nostromo*, using a zero-build, pure client-side browser stack.

## 1. Tech Stack & Project Layout

- **Runtime**: Pure HTML5, CSS3, and vanilla ES5/ES6 JavaScript (`'use strict'`) — no bundler, no npm build step, no TypeScript. Runs on any static HTTP server or GitHub Pages.
- **3D Engine**: Bundled Three.js r160 (`vendor/three.min.js`, global `THREE`) with a runtime GLB parser (`parseGLBToGroup`) loading 7 external GLB models from `assets/models/` (plus procedural fallback rigs like `createAlienRig`).
- **Files**:
  - `index.html`: Single-page shell with `<canvas id="view">`, CSS HUD/vignette/film-grain/damage overlays, Start Menu (**WAKE UP** and **THE BASEMENT** Survivor Mode launch), End/Death modal, `#credits-modal` (linked from footer `CREDITS`), and interactive modal overlays (`#dallas-id-card`, `#cryo-log-card`, `#muthur-terminal`, `#retina-scan`, `#security-tuner`, `#final-report`, `#motion-tracker`).
  - `game.js`: Self-contained engine (Three.js scene, procedural textures & 3D geometry builders, `inside()` collision, layer-1 raycast interaction, 5 campaign levels + Survivor Mode, NPC/Xenomorph/Working Joe/Facehugger AI, viewmodels/weapons, Web Audio + MP3 manager, cutscenes, self-test runner, and `requestAnimationFrame` loop).
  - `vendor/three.min.js`: Three.js r160 UMD bundle.
  - `assets/models/`: 7 GLB assets — `alien_isolation_xenomorph_rig.glb`, `alien_isolation_locker.glb` (shared fetch via `loadGlbLockerBuffer()`), `alien_isolation_ceiling_vent.glb`, `alien_isolation_vending_machine.glb`, `morris_door_loops.glb`, `space_container_-_mars_mission.glb`, and `spaceship_colaid1_50k.glb`.
  - `assets/art/`: *Alien: Isolation* posters, signage, and wall artwork (attributed in `readme.md` and `#credits-modal`).
  - `assets/audio/`: MP3/M4A sound effects, voice lines, alarms, and ambient loops.
  - `alien-pic.png`: Favicon and menu card icon.
  - `readme.md`: Documentation, controls, local run instructions, CC BY 4.0 model credits, and wall-art attribution.

## 2. Visual Aesthetic, Camera & Rendering

- **Palette & Typography**: Deep space black `#07080a`, amber HUD `#e6b15a` / `#a67c3d`, paper `#e7e1d6`, danger `#ff4d3a`, ok `#7dffa8`, CRT phosphor green `#39ff88`, cyan `#4ef0ff`. Condensed sans-serif (`"Avenir Next Condensed"`, `"Arial Narrow"`, `"Helvetica Neue"`) for HUD/menus; `ui-monospace, monospace` for CRT terminals, ID cards, and tuners.
- **Camera & Orientation**:
  - `THREE.PerspectiveCamera` with local forward `-Z`, `UP = (0, 1, 0)`, `rotation.order = 'YXZ'`.
  - `yaw = 0` faces `-Z`; `yawForForward(dir)` returns `Math.atan2(-dir.x, -dir.z)` so `-Z`-built NPCs and props orient cleanly.
  - Player-mounted flashlight (`THREE.SpotLight` attached to camera), per-room `PointLight`s, emissive fixtures, and `THREE.FogExp2`.
- **Screen-Space Overlays**: `#vignette`, `#grain` (128×128 procedural canvas noise with `mix-blend-mode: overlay`), `#blood` splatters, `#drool` strands, `#redflash`, `#blackout`.

## 3. Procedural Textures, Geometry & Collision

- **Procedural Canvas Textures**: `makeCanvas(w, h, drawFn)` -> `THREE.CanvasTexture` (`SRGBColorSpace`, renders canvases `>512px` at `0.5×` backing resolution, `anisotropy = 2` for `>=512px` / `1` for `<512px`), `repeatedMat()` for tiled walls/floors/grates, `makeSemioticTex()` for Ron Cobb *Nostromo* Semiotic Standard signage, CRT screens (`drawL1InfirmaryCrt`, `drawL1Xray`, `drawBridgeTrackerScreen`, `drawRetinaCanvas`), and crew portraits (`drawCrewPortrait`).
- **3D Builders**: `box()`, `capsuleMesh()`, articulated `THREE.Group` rigs with limb/head/tail pivots, `dressNostromoDoor()` / `dressBridgeDoor()` for recessed panels, ribs, vents, locking bars, and status LEDs, plus retro props (`createDrinkingBird`, `createTapeDeck`, `createNewtonsCradle`, `createLavaLamp`, `createRadarCRT`, `createJonesyCarrier`, `addFramedPoster`).
- **2D Footprint Collision**: Deterministic `inside(x, z)` (and level-specific `survInside`, `survVentInside`, `bayNpcCanStand`, `upperNpcCanStand`, `l4NpcCanStand`, `survNpcCanStand`) using player radius `R = 0.28`, axis-aligned room/corridor bounds, obstacle subtraction, door lift gating (`doorLift > 0.85`), and independent X/Z wall sliding (`movePlayer`).
- **Raycast Interaction**: `THREE.Raycaster` from screen center `(0, 0)` on layer `1` (`hit.layers.set(1)`) against invisible oversized hitboxes. Hovering updates `#prompt` (`E — ...`); `E` or Left-Click triggers `tryInteract()`.

## 4. Controls, Weapons & Tools

- **Movement & Look**: `WASD` move, `Shift` sprint, Pointer Lock mouse look (with click-drag and Arrow-key fallback), subtle sinusoidal head-bob.
- **Interact / Flee**: `E` or Left-Click interacts; when grabbed by the Xenomorph (`canFlee()`), mash `Space` or `E` to break free.
- **Weapons & Equipment** (first-person viewmodels + weapon switching via `1`/`2`/`3`, `Q`, or Mouse Wheel):
  - **Flamethrower**: Hold `F`, Left-Click, or Right-Click to fire (`updateFlamethrower`, `playFlameFireup`, `startFireBurning`) — drives back the Xenomorph and ignites Working Joes.
  - **ASSO-400 Harpoon Grappling Gun**: Fires a tethered harpoon (`fireHarpoon`, `updateHarpoon`) in Level 5.
  - **Stun Baton** (`G` quick-stun or equipped): Short-circuits Working Joes for 10s (`useStunBaton`, `playElectricZap`).
  - **Motion Tracker** (`#motion-tracker` canvas): Green radar HUD tracking Xenomorph and Working Joe positions with proximity sonar blips (`playMotionBlip`) that accelerate in red range (`< 8m`).

## 5. Campaign Mode (5 Levels — *USCSS Nostromo*)

1. **Level 1 — Hypersleep, LV-426 Derelict, Infirmary, Mess Hall & Cargo Bay**
   - **Hypersleep Bay (`buildCryoBay`)**: Wake from `POD 01`–`POD 06` with animated crew wake-up tour (`beginWakeTour`, `beginCrewWake`, skippable with `E`). Inspect the central MU-TH-UR computer (`#cryo-log-card`) to receive the LV-426 directive.
   - **LV-426 Derelict (`buildLv426`)**: Exit east airlock onto LV-426, explore the Space Jockey chamber and Egg Chamber with Facehugger ambush (`triggerFacehuggerDeath`).
   - **Infirmary Quarantine (`buildLevel1Infirmary`)**: Examine Kane with Dallas and Ash present, live Medical Scanner CRT (`drawL1InfirmaryCrt`), and backlit Wall X-Ray Lightbox (`drawL1Xray`).
   - **Mess Hall (`buildMessHall`)**: Witness the chestburster cutscene and collect the Mess Hall keycard (`pickupMessKeycard`), surrounded by framed crew portraits flanking the bulkhead EXIT door and `assets/art/` posters.
   - **Hallway & Cargo Bay (`buildHall`, `buildCargoBay`)**: Search compartments for 3 emergency power cells while evading the patrolling Xenomorph and robot (`buildRobot`), with Cargo Bay floor crates rendered from scaled `space_container_-_mars_mission.glb` clones (with box fallback). Optionally craft/use tools (`collectBayTorch`, `collectBayFuel`, `buildBayFlamethrower`, `enterPowerLoader`) and escape via the elevator (`enterElevator`).
2. **Level 2 — Upper Deck (`buildUpperDeck`)**
   - Explore the Containment Lab, Operating Room, *Nostromo* **Bridge** (`buildBridge` with 1979 CRT consoles and Xenomorph ceiling ambush on Dallas; inspectable Dallas ID card `#dallas-id-card`), Science Lab (`buildScienceLab` — interrogate Ash via `interrogateAsh`), and Engine Room (`buildEngineRoom` with Parker/Lambert chases).
   - Unlock the Escape Tunnel (`buildEscapeTunnel`), trigger the Steam Emergency (`triggerSteamEmergency`), and take the second elevator (`enterElevator2`) down to Sector 4.
3. **Level 3 — Space Subway (`buildLevel3Station`)**
   - Restore station power (`interactL3Generator`, `interactL3WorkingJoe`, `interactL3MaintLocker`, `interactL3FusePickup`, `interactL3FuseBox`), wait on the Sector 4 platform as the train arrives and the Xenomorph leaps clear (or gets smushed by the train), clear the bogie collision with the manual Brake Release lever (`interactL3BrakeLever`), and override the cab console (`interactL3Console`) to depart.
4. **Level 4 — MU-TH-UR 6000 & EVA Spacewalk (`buildLevel4Muthur`, `buildLevel4Spacewalk`)**
   - Pass the biometric Retina Scanner (`#retina-scan` — hold `Space` or click & hold to align eye and reach 100%) to access the **MU-TH-UR 6000** terminal (`#muthur-terminal`) and override Special Order 937.
   - Pick up the Flamethrower (`pickupFlamethrower`), venture out onto the exterior EVA Spacewalk to pull 4 coolant canisters (`interactL4Canister`), arm Self-Destruct (`interactL4SelfDestruct` with klaxon alarm and countdown), navigate the Egg Maze (`resetLevel4EggMaze`), and drive back the Xenomorph at the skywalk entrance.
5. **Level 5 — *Narcissus* Escape Pod (`buildLevel5Narcissus`)**
   - Grab the **ASSO-400 Harpoon Grappling Gun** outside the airlock while keeping the Flamethrower, launch the shuttle to watch the *Nostromo* detonate (`playMassiveExplosion`), survive the stowaway (hide in the slotted locker `interactL5Locker`, pull the Airlock Blowout lever `interactL5AirlockLever`, or shoot it with the harpoon gun), and record Ripley's final log (`#final-report` typewriter CRT + frost overlay + beacon sign-off).

## 6. Bonus Mode — Survivor Mode: *The Basement*

- Accessible directly from the Start Menu (`#play-basement`, `startSurvivor()`).
- **Live Clock & Motion Tracker**: Timed challenge tracking elapsed time (`formatSurvTime`), Motion Tracker radar, and score multipliers (**No Preparation +4,000**, **No Hiding +2,000**).
- **Threats & Stealth**: Evade a patrolling **Xenomorph** and two patrolling **Seegson Working Joes** (`updateWorkingJoe` — one per floor, with an empty open glass case on Floor 2, red/white eyes, voice lines, Stun Baton 10s stun, and Flamethrower ignition/death). Hide inside **3 Slotted Lockers** (`isPlayerHiddenInSurvLocker`) or **crawl vents** (`survVentInside`, `interactSurvVent`).
- **Objectives**:
  - Pick up Stun Baton, Flamethrower, and Motion Tracker (`pickupSurvStun`, `pickupSurvFlame`, `pickupSurvTracker`).
  - Optional: Collect **2 Crew ID Cards** (`pickupSurvCard`), **Delete System Data** (`interactSurvData`), and trigger the **Stairwell Lockdown** via the **Seegson Access Tuner** minigame (`#security-tuner` — match 4 symbols on a 4×4 scrolling grid using `F`).
  - Main: Climb the central stairwell to the upper floor, crank the **Power Generator** (`interactSurvGenerator`), and escape via the **Central Elevator** (`interactSurvElevator`).

## 7. Audio Engine & Assets

- **Hybrid Audio**:
  - Procedural Web Audio API (`audioCtx`, `master` gain) for synthesized footsteps, hydraulic doors, electric zaps, fire crackles, blips, and noise bursts.
  - Preloaded HTML5 `Audio` clips in `assets/audio/` (`primeClip` on first user gesture; `stopAllAudio` on reset/level jump), covering ambience (`calm-mystery intro-menu.mp3`, `deep-space-ambience-sound.mp3`, `crowd-background-chatter.mp3`), doors/elevators (`door.mp3`, `loud door opening 2.mp3`, `elevator.m4a`, `elevator-door-closing.mp3`, `doors-elevator-music.mp3`), alarms/explosions (`2 alarms, very long.mp3`, `klaxon alarm muffled.mp3`, `massive explosion, distant-outside.mp3`, `loud generator powering up.mp3`), weapons/gear (`flamethrower-start.mp3`, `flamethrower-fireup.mp3`, `fire-burning.mp3`, `pistol-fire.mp3`, `weapon-pickup.mp3`, `motion tracker blip.mp3`, `sharp-button.mp3`), train (`train-horn.mp3`, `distant-night-train-horn.mp3`, `train-rumble.mp3`, `train-iron-lever.mp3`, `alien-train-smush.mp3`), vents (`climbing into vent.mp3` / `2` / `3`, `slow movement in vents, muffled hiss.mp3`), creatures & crew (`alien.mp3`, `alien-footsteps.mp3`, `xeno hiss-growl.mp3`, `close xeno hiss-growl.mp3`, `xeno-moving-backstage-01.mp3`, `xenomorph-screech.mp3`, `distant creatures screeching 2.mp3`, `facehugger screech.mp3` / `2`, `facehugger-trill.mp3`, `working-joe-*-made-with-Voicemod.mp3`, `ash-can-you-hear-me.mp3`, `ash-die-1.mp3` / `2`, `cat-meow.mp3` / `1`, `cat-angry.mp3`, `female-heavy-breathing-0.mp3`, `man-scream.mp3`, `final-scream.mp3`, `scream-first.mp3`).

## 8. Level Jump, Restart & Self-Test Hooks

- Expose level-start helpers (`startGame`, `startLevel1Bridge`, `startLevel1Maint`, `startLevel2`, `startLevel3`, `startLevel4`, `startLevel5`, `startSurvivor`) and `restartLevel()` on death.
- Include built-in automated verification hooks (`runSelfTest`, `runWakeTest`, `runEndingTest`) outputting to `#test-out` when enabled.
