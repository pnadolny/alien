# THE PERFECT ORGANISM

**Play online:** https://pnadolny.github.io/alien/

A first-person 3D sci-fi horror game built with **Three.js**, inspired by *Alien* (1979) and *Alien: Isolation*.

> **Non-Commercial Fan Tribute:** This is an unofficial, non-commercial fan project made solely for fun and learning. It is not affiliated with, endorsed by, or monetized against 20th Century Studios / The Walt Disney Company, Creative Assembly, or SEGA. All franchise trademarks, characters, audio, and original artwork belong to their respective owners.


## Campaign Levels (*USCSS Nostromo*)

1. **Level 1 — Hypersleep, LV-426 Derelict, Infirmary, Mess Hall, Bridge, MU-TH-UR 6000 & Cargo Bay**  
   Wake up in the Hypersleep Bay (`POD 01`–`POD 06`), suit up for the **LV-426 Derelict Ship** expedition (Space Jockey & Egg Chamber), examine Kane in the **Infirmary Quarantine** (with Dallas, Ash, live Medical Scanner, and backlit **Wall X-Ray Lightbox**), witness the **Mess Hall** chestburster, survive the *Nostromo* **Bridge** (upgraded 1979 CRT consoles & Xenomorph ceiling ambush on Dallas), enter the **MU-TH-UR 6000 Computer Room** (scan your eye at the retina scanner, override access to read **Special Order 937**, survive Ash's ambush from behind with Parker's rescue, interrogate Ash's head in the CRT dialog popup, and press `E — PULL PLUG` to dim his eyes), then sprint across the Cargo Bay to the elevator.
2. **Level 2 — Upper Deck**  
   Explore the Containment Lab, Operating Room, and Engine Room to unlock the Escape Tunnel and trigger the Steam Emergency.
3. **Level 3 — Space Subway**  
   Wait on the Sector 4 platform as the Xenomorph leaps clear of the arriving train, clear the bogie collision using the manual Brake Release lever, and override the cab console to depart.
4. **Level 4 — MU-TH-UR 6000 & EVA Spacewalk**  
   Authorize ship self-destruct at **MU-TH-UR 6000**, pick up the **Flamethrower**, head out onto the exterior EVA Spacewalk to pull 4 coolant canisters, arm Self-Destruct (with klaxon alarm & MU-TH-UR countdown), and drive back the Xenomorph at the skywalk entrance.
5. **Level 5 — *Narcissus* Escape Pod**  
   Grab the **ASSO-400 Harpoon Grappling Gun** outside the airlock (while keeping your Flamethrower), launch the shuttle to watch the *Nostromo* detonate, survive the stowaway (hide in the slotted locker, pull the Airlock Blowout lever, or shoot it with the harpoon gun), and record Ripley's final log.

## Bonus Mode — Survivor Mode: *The Basement*

A standalone timed challenge accessible directly from the main menu:

- **Live Clock & Motion Tracker:** Track the Xenomorph and Working Joe on the green radar HUD with proximity sonar pings that speed up in red range (`< 8m`).
- **Threats & Stealth:** Evade both the patrolling **Xenomorph** and the **Seegson Working Joe** (use the **Stun Baton** to short-circuit him for 10s, **Flamethrower** to ignite him, or hide in **3 Slotted Lockers** while they search outside).
- **Main Objective:** Climb the central stairwell to the upper floor, crank the **Power Generator**, and escape via the **Central Elevator**.
- **Optional Objectives & Bonuses:** Collect **2 Crew ID Cards**, **Delete System Data**, trigger the **Stairwell Lockdown**, and earn **No Preparation (+4,000)** or **No Hiding (+2,000)** multipliers.

## Controls

| Action | Input |
| :--- | :--- |
| Move | `W` `A` `S` `D` |
| Sprint | `Shift` |
| Look | Mouse (click canvas to lock) or Arrow Keys |
| Interact / Open / Flee | `E` or Left-Click |
| Fire Equipped Weapon | `F`, Left-Click, or Right-Click |
| Quick-Stun Baton | `G` |
| Switch Weapons | `1` / `2` / `3`, `Q`, or Mouse Wheel |

## Project Structure

- `index.html` — Game UI, HUD, Motion Tracker canvas, and menu/end-screen overlays
- `game.js` — Three.js 3D world builder, AI, physics/collision, weapons, and Web Audio/MP3 engine
- `vendor/three.min.js` — Bundled Three.js library
- `assets/audio/` — Sound effects and ambience MP3s

## Local Run & Deploy

Serve locally with any static HTTP server:

```bash

python3 -m http.server 8000
```

## Credits

- **3D Xenomorph Model (`assets/models/alien_isolation_xenomorph_rig.glb`):** ["Alien_isolation_xenomorph_rig"](https://skfb.ly/pCDOU) by vvmilleriii is licensed under [Creative Commons Attribution](http://creativecommons.org/licenses/by/4.0/).
- **3D Locker Model (`assets/models/alien_isolation_locker.glb`):** ["Alien Isolation: Locker"](https://skfb.ly/oZxnB) by NO DONT EAT ME CASEOH (Ferris wheel) is licensed under [Creative Commons Attribution](http://creativecommons.org/licenses/by/4.0/).
- **3D Ceiling Vent Model (`assets/models/alien_isolation_ceiling_vent.glb`):** ["Alien Isolation: Ceiling Vent"](https://skfb.ly/oZx6B) by NO DONT EAT ME CASEOH (Ferris wheel) is licensed under [Creative Commons Attribution](http://creativecommons.org/licenses/by/4.0/).
- **3D Vending Machine Model (`assets/models/alien_isolation_vending_machine.glb`):** ["Alien Isolation Vending Machine"](https://skfb.ly/SAYJ) by MattFiler is licensed under [Creative Commons Attribution](http://creativecommons.org/licenses/by/4.0/).
- **3D Shuttle Exterior (`assets/models/spaceship_colaid1_50k.glb`):** ["Spaceship COLAID1 50k"](https://skfb.ly/pHrEA) by Jungle Jim is licensed under [Creative Commons Attribution](http://creativecommons.org/licenses/by/4.0/).
- **3D Space Container Model (`assets/models/space_container_-_mars_mission.glb`):** ["Space container - Mars mission"](https://skfb.ly/owuPP) by Hansalex is licensed under [Creative Commons Attribution](http://creativecommons.org/licenses/by/4.0/).
- **3D Facehugger Egg Model (`assets/models/facehugger_egg.glb`):** ["Facehugger Egg"](https://skfb.ly/pEUHF) by OrangeSauceu is licensed under [Creative Commons Attribution](http://creativecommons.org/licenses/by/4.0/).
- **3D Motion Tracker Model (`assets/models/motion_tracker_-_alien_isolation.glb`):** ["Motion Tracker - Alien Isolation"](https://skfb.ly/orYMs) by ZachWilkins1997 is licensed under [Creative Commons Attribution](http://creativecommons.org/licenses/by/4.0/).
- **3D Medical Console Model (`assets/models/medical_console.glb`):** ["Medical Console"](https://skfb.ly/6YCZA) by Oliver Triplett is licensed under [Creative Commons Attribution](http://creativecommons.org/licenses/by/4.0/).
- **3D Drinking Bird Model (`assets/models/drinking_bird_asset.glb`):** ["Drinking_Bird_Asset"](https://skfb.ly/6ZDXn) by ZachWilkins1997 is licensed under [Creative Commons Attribution](http://creativecommons.org/licenses/by/4.0/).
- **3D Boombox Radio Model (`assets/models/generic_electric_boombox.glb`):** ["Generic Electric boombox"](https://skfb.ly/ovFqC) by Dani Satellite is licensed under [Creative Commons Attribution](http://creativecommons.org/licenses/by/4.0/).
- **3D Sleeping Pod Model (`assets/models/sleeping_pod.glb`):** ["Sleeping Pod"](https://skfb.ly/oxtpz) by Periklis is licensed under [Creative Commons Attribution](http://creativecommons.org/licenses/by/4.0/).
- **3D Flamethrower Model (`assets/models/flamethrower_final.glb`):** ["Flamethrower FINAL"](https://skfb.ly/6WONy) by ZachWilkins1997 is licensed under [Creative Commons Attribution](http://creativecommons.org/licenses/by/4.0/).
- **In-Game Wall Art, Posters & Audio (`assets/art/`, `assets/audio/`):** The posters, signage, and wall artwork are from *Alien: Isolation* (Creative Assembly / SEGA), and certain voice lines and audio clips are from *Alien* (1979) (20th Century Studios / The Walt Disney Company) and *Alien: Isolation*; none were created by the author of this repository. This is a non-commercial fan project made solely for fun, and all rights remain with their respective owners. If you are a rights holder and would like any asset removed, please open an issue or contact the repository owner.
