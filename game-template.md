# First-Person 3D Survival / Narrative Game — Master Prompt Template

Copy and paste the prompt below into a new chat, replacing the `[BRACKETED]` sections with your new game's story, levels, characters, and audio assets.

---

```markdown
Build a first-person 3D survival/narrative web game titled "[GAME_TITLE]" using the exact lightweight, zero-build browser tech stack and architecture described below.

## 1. Tech Stack & Project Structure
- **Runtime**: Pure client-side HTML5, CSS3, and vanilla ES5/ES6 JavaScript (`'use strict'`) — **no bundler, no npm build step, no TypeScript**. Runs directly via any static HTTP server or Firebase Hosting.
- **3D Engine**: `vendor/three.min.js` (Three.js UMD/global `THREE`, loaded via `<script src="vendor/three.min.js"></script>` before `<script src="game.js"></script>`).
- **Files**:
  - `index.html`: Single-page shell containing the `<canvas id="view">`, CSS HUD overlays, start menu with level-jump buttons, end/death modal, inspection card modals, and `<script>` tags.
  - `game.js`: Self-contained game engine (scene setup, procedural textures/models, level builders, collision, raycast interaction, audio manager, NPC/enemy state machines, cutscenes, and `requestAnimationFrame` loop).
  - `assets/audio/`: MP3/M4A sound effects and ambient loops (preloaded/primed on first user gesture).
  - `vendor/three.min.js`: Local Three.js library.

## 2. Core 3D & Camera Conventions
- **Coordinate System**: First-person camera (`THREE.PerspectiveCamera`) with local forward `-Z`, `UP = new THREE.Vector3(0, 1, 0)`.
- **Orientation Helper**:
  - `yaw = 0` looks down `-Z`.
  - `yawForForward(dir)` returns `Math.atan2(-dir.x, -dir.z)` so objects/NPCs built with a `-Z` front face the target cleanly.
  - `rotation.order = 'YXZ'` on camera and articulated characters.
- **Lighting & Atmosphere**:
  - `THREE.WebGLRenderer({ canvas, antialias: true })` with `SRGBColorSpace`, shadows enabled, and exponential/linear fog (`THREE.FogExp2`) for depth and tension.
  - Player-mounted flashlight (`THREE.SpotLight` attached to camera) plus per-room `PointLight`s and emissive fixtures.
  - Screen-space CSS overlays: `#vignette` (radial edge darkening), `#grain` (procedural 128×128 canvas noise tiled with `mix-blend-mode: overlay`), `#redflash`, `#blackout`, `#blood` / damage overlays.

## 3. Procedural Textures & 3D Modeling Pattern
- **Canvas Textures (`makeCanvas(w, h, drawFn)`)**:
  - Generate all wall panels, floor grates, ceiling ribs, signage, CRT computer screens, warning posters, and door decals procedurally onto offscreen `<canvas>` elements wrapped in `THREE.CanvasTexture` (`SRGBColorSpace`, `anisotropy = 8`).
  - Use `repeatedMat(src, rx, ry, rough, metal)` to clone and tile shared wall/floor/ceiling textures cleanly.
- **Geometry Builders**:
  - `box(w, h, d, x, y, z, material, castShadow)` for architectural walls, floors, ceilings, desks, crates, and consoles.
  - `capsuleMesh(p0, p1, radius, material)` for articulated limbs, pipes, and organic creature segments.
  - Hierarchical `THREE.Group` rigs with pivot sub-groups (`legL`, `legR`, `armL`, `armR`, `head`, `tail`) for walk cycles, head tracking, and scripted cutscenes.
  - **Detailed Doors (`dressDoor` helper)**: Attach recessed padded panels, structural ribs, circular vents, locking bars, status LEDs, and iconography decals as child meshes on the door mesh/group so vertical slide animations (`mesh.position.y`) and raycast hitboxes remain intact.

## 4. Collision & Spatial Navigation (`inside(x, z)`)
- **2D Footprint Collision**: Use a fast, deterministic `inside(x, z)` function (with player radius `R = 0.28`) rather than a heavy physics engine:
  - Define each room, hallway, doorway gap, and elevator cabin as axis-aligned or radial walkable bounds.
  - Subtract furniture/pillar/crate obstacles (`!(x > x0 - R && x < x1 + R && z > z0 - R && z < z1 + R)`).
  - Gate doorways dynamically using door lift/open variables (e.g., `doorLift > 0.85`) and progression flags (e.g., `visitedBridge && visitedLab`).
  - Slide smoothly along walls by testing `inside(nx, player.pos.z)` and `inside(player.pos.x, nz)` independently each frame.

## 5. Controls, Raycasting & Interaction
- **Movement & Look**:
  - `WASD` to move (`WALK` / `Shift` to `RUN`) with subtle sinusoidal head-bob (`EYE + Math.sin(bob) * ...`).
  - Pointer Lock (`canvas.requestPointerLock()`) for mouse look, with fallback click-drag and Arrow-key turning when pointer lock is unavailable.
- **Raycast Interaction**:
  - `THREE.Raycaster` from camera center (`(0, 0)`) on layer `1` (invisible oversized hitbox meshes `hit.layers.set(1)` placed around doors, switches, NPCs, pickups, and terminals).
  - Hovering an interactable updates `#prompt` (e.g., `E  —  OPEN DOOR`, `E  —  INSPECT TERMINAL`).
  - Pressing `E` or clicking triggers the context action (`interact()`).
- **UI & Feedback**:
  - Top-left `#hud` showing current deck/zone, inventory items, and current objective (`#need`).
  - Center `#toast` banner for story dialogue, alerts, and objective updates.
  - Modal overlays (e.g., `#cryo-log-card`, `#dallas-id-card`) that pause movement until dismissed with `E`, `Esc`, or click.

## 6. Audio Architecture
- **Hybrid Audio**:
  - Procedural Web Audio API (`AudioContext` + `master` gain) for ambient hums, footsteps, steam hisses, and synthesized impacts (`noiseBurst`).
  - Preloaded HTML5 `Audio` clips in `assets/audio/` (`primeClip` on first click/keypress to satisfy browser autoplay policies) for voice lines, creature screeches, alarms, doors, and music cues.
  - Helper functions per sound (`playDoor()`, `playFootstep()`, etc.) with a central `stopAllAudio()` called on reset/level jump.

## 7. Level Progression, Cutscenes & State Machines
- **Multi-Level World**:
  - Stack or separate levels cleanly in 3D space (e.g., via `ELEV_RISE = 72` vertical elevator shafts or distinct world offsets) and group objects into `level1Group`, `level2Group`, etc.
  - Provide a `jumpToLevel(lvl)` / `resetRun()` function wired to the Start Menu's "JUMP TO LEVEL" buttons so any level can be tested or replayed immediately.
- **Scripted Cutscenes**:
  - Drive NPC/creature cutscenes with explicit state machines (`'idle' -> 'playing' -> 'done'`) and a timer `sceneT += dt`.
  - Smoothly interpolate camera position/yaw/pitch (`lerp`, `smooth(t, a, b)`) or lock player movement during key story beats, then restore control cleanly when `state === 'done'`.
  - Support interactive/avoidable threats (enemy patrol/chase waypoints, stun/repel mechanics like flamethrower or steam vents, and a "Restart Level" option on death).

---

## 8. My New Game Specification
Fill this section out before sending:
- **Title**: `[GAME_TITLE]`
- **Setting & Visual Aesthetic**: `[e.g., 1970s retro-futuristic submarine / abandoned lunar mining base / haunted Victorian manor]`
- **Color Palette**: `[Primary accent, danger color, HUD font style]`
- **Levels & Progression**:
  1. **Level 1**: `[Starting room, key objective, puzzle/locked door, first encounter]`
  2. **Level 2**: `[Transition via elevator/airlock, companion/NPC guide, hazard/boss]`
  3. **Level 3**: `[Climax / escape sequence / bonus survival mode]`
- **Interactables & Items**: `[List keycards, tools, terminals, weapons, and inspectable objects]`
- **Audio Files Available** (in `assets/audio/`): `[List your mp3/wav files and when they should play]`
```
