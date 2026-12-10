# THE PERFECT ORGANISM

A first-person 3D sci-fi horror game built with **Three.js**, inspired by *Alien* (1979) and *Alien: Isolation*.


## Campaign Levels (*USCSS Nostromo*)

1. **Level 1 — Deck C Corridor & Cargo Bay**  
   Wake up in the Hypersleep Bay (`POD 01`–`POD 06`), search 6 compartments for 3 emergency power cells while avoiding the Xenomorph, break free if grabbed (`Space` / `E`), and sprint across the Cargo Bay to the elevator.
2. **Level 2 — Upper Deck**  
   Explore the Containment Lab, Operating Room, Mess Hall, Science Lab (interrogate Ash), and *Nostromo* Bridge to unlock the Escape Tunnel and trigger the Steam Emergency.
3. **Level 3 — Space Subway**  
   Wait on the Sector 4 platform, clear the bogie collision using the manual Brake Release lever, and override the cab console to depart.
4. **Level 4 — MU-TH-UR 6000 & EVA Spacewalk**  
   Override Special Order 937, pick up the **Flamethrower**, head out onto the exterior EVA Spacewalk to pull 4 coolant canisters, arm Self-Destruct, and drive back the Xenomorph at the skywalk entrance.
5. **Level 5 — *Narcissus* Escape Pod**  
   Grab the **ASSO-400 Harpoon Grappling Gun** outside the airlock, launch the shuttle, survive the stowaway (hide in the slotted locker, pull the Airlock Blowout lever, or shoot it with the harpoon gun), and fire the main engines.

## Bonus Mode — Survivor Mode: *The Basement*

A standalone timed challenge accessible directly from the main menu:

- **Live Clock & Motion Tracker:** Track the Xenomorph's distance and direction on the green radar HUD with proximity sonar pings.
- **Main Objective:** Climb the central stairwell to the upper floor, crank the **Power Generator**, and escape via the **Central Elevator**.
- **Optional Objectives & Bonuses:** Collect **2 Crew ID Cards**, **Delete System Data**, trigger the **Stairwell Lockdown**, and earn **No Preparation (+4,000)** or **No Hiding (+2,000)** multipliers.

## Controls

| Action | Input |
| :--- | :--- |
| Move | `W` `A` `S` `D` |
| Sprint | `Shift` |
| Look | Mouse (click canvas to lock) or Arrow Keys |
| Interact / Open / Flee | `E` or Left-Click |
| Fire Flamethrower / Harpoon Gun | `F` or Right-Click |

## Project Structure

- `index.html` — Game UI, HUD, Motion Tracker canvas, and menu/end-screen overlays
- `game.js` — Three.js 3D world builder, AI, physics/collision, weapons, and Web Audio/MP3 engine
- `vendor/three.min.js` — Bundled Three.js library
- `assets/audio/` — Sound effects and ambience MP3s
- `deploy.py` & `firebase.json` — Firebase Hosting deployment script

## Local Run & Deploy

Serve locally with any static HTTP server:

```bash

<img width="1056" height="661" alt="Screenshot 2026-12-09 at 11 50 45 PM" src="https://github.com/user-attachments/assets/424e7a9c-a1ef-4c5c-b3cc-140c3e64edd4" />

python3 -m http.server 8000
