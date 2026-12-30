/* The Perfect Organism
   First-person frame: camera local forward is -Z.
   Movement reads that forward from the camera every frame.
   right = forward × up = (-fwd.z, 0, fwd.x). yaw 0 looks down the hall toward -Z.
   Objects that face the player also use a -Z front: yaw = atan2(-dir.x, -dir.z). */
'use strict';

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const shotT = Number(params.get('t') || '1.02');

const NEED_SCORE = 30;
const POINTS = 10;
const BLANKS = 0;
const HALL_HALF_W = 1.08;
const HALL_H = 2.68;
const WALL_T = 0.14;
const R = 0.28;
const EYE = 1.62;
const WALK = 2.55;
const RUN = 4.4;
const FIRST_Z = 5.4;
const SPACING = 3.2;
const COUNT = 3;
const Z_BACK = 17.2;
const Z_FACE = 0.18;
const AIR_END = -4.4;
const WIN_Z = -0.9;
const BAY_HALF_W = 5.8;
const BAY_H = 4.6;
const BAY_END = -24.2;
const POD_Z = -22.4;
const ALIEN_BAY_SPEED = 2.65;
const ELEV_DUR = 2.2;
const ELEV_RISE = 72;
const UPPER_HALF_W = 8.5;
const UPPER_H = 5.4;
const UPPER_Z_FAR = -0.5;
const UPPER_EXIT_X = 0.0;
const TUNNEL_END_Z = 24.0;
const ELEV2_X = -18.0;
const ELEV2_Z = 22.8;
const ELEV2_DUR = 2.2;
const LEVEL3_Y = ELEV_RISE * 2;
const ALIEN_UPPER_SPEED = 2.65;
const CLOSET_D = 2.45;
const ALIEN_INSET = 1.22;
const DOOR_H = 2.16;
const GAP = 1.02;
const DW = 0.96;
const LEFT_OPEN = -1.25;
const RIGHT_OPEN = 1.25;
const PITCH_LIMIT = 1.2;
const DEATH_DROP_A = 0.15;
const DEATH_DROP_B = 1.2;
const DEATH_DRAG_A = 0.85;
const DEATH_DRAG_B = 4.5;
const DEATH_ARRIVE_A = 4.2;
const DEATH_ARRIVE_B = 5.3;
const DEATH_STARE_A = 5.25;
const DEATH_STARE_B = 6.4;
const DEATH_OPEN_A = DEATH_STARE_B;
const DEATH_OPEN_B = 7.5;
const DEATH_CHOMP_A = 7.35;
const DEATH_CHOMP_B = 14.9;
const DEATH_DONE = 15.75;
const DEATH_EXIT_Z = 1.72;
const DEATH_BACK_Y = 0.34;
const UP = new THREE.Vector3(0, 1, 0);

const canvas = document.getElementById('view');
const keys = Object.create(null);
let state = 'menu';
let yaw = 0;
let pitch = 0;
let roll = 0;
let bob = 0;
let score = 0;
let opened = 0;
let exitLift = 0;
let exitTarget = 0;
let exitReadyVisual = false;
let deathT = 0;
let crunched = false;
let deathArmed = false;
let deathYaw0 = 0;
let deathPitch0 = 0;
let draggedSnd = false;
let fellSnd = false;
let fledUsed = false;
let fleeT = 0;
let fleeStepT = 0;
let wailCount = 0;
let wailNextT = 0;
let alienStepT = 0;
let fleeYaw0 = 0;
let fleePitch0 = 0;
let fleeRoll0 = 0;
let recaptureMode = false;
let deathRig = null;
let bayActive = false;
let baySealed = false;
let bayAlienDropped = false;
let bayDropT = 0;
let bayStepT = 0;
let parkerInspected = false;
let parkerGroup = null;
let parkerAliveGroup = null;
let parkerLegL = null, parkerLegR = null, parkerArmL = null, parkerArmR = null;
let parkerChaseState = 'idle';
let parkerChaseT = 0;
let parkerStepT = 0;
let parkerTalked = false;
let parkerAmbushTriggered = false;
let parkerAmbushDelay = 0;
let parkerWeldTorch = null;
let cargoWeldLight = null;
const cargoWeldSparks = [];
let cargoWeldTimer = 0;
let cargoWeldSoundT = 0;
let lambertChaseState = 'idle';
let lambertChaseT = 0;
let lambertInspectT = 0;
let victimCamWho = null;
let doomedRunWho = null;      // 'parker' | 'lambert' | null
let doomedRunPhase = null;    // 'run' | 'kill' | 'leap' | null
let doomedRunT = 0;
let doomedRunKillX = 0, doomedRunKillZ = 0, doomedRunToAlienYaw = 0, doomedRunToVictimYaw = 0;
let doomedRunAlienX = 0, doomedRunAlienZ = 0;
let doomedRunSavedBaySealed = false;
function showRunBanner(ms = 1500) {
  const el = document.getElementById('run-banner');
  if (!el) return;
  el.classList.add('on');
  clearTimeout(showRunBanner._t);
  showRunBanner._t = setTimeout(() => el.classList.remove('on'), ms);
}
function hideRunBanner() {
  const el = document.getElementById('run-banner');
  if (el) el.classList.remove('on');
  clearTimeout(showRunBanner._t);
}
function showCharBanner(name, sub = '') {
  const el = document.getElementById('char-banner');
  const nm = document.getElementById('char-banner-name');
  const sb = document.getElementById('char-banner-sub');
  if (!el || !nm) return;
  nm.textContent = name;
  if (sb) { sb.textContent = sub; sb.style.display = sub ? 'block' : 'none'; }
  el.classList.add('on');
}
function hideCharBanner() {
  const el = document.getElementById('char-banner');
  if (el) el.classList.remove('on');
}
let victimCamPhase = null;
let victimCamSavedPos = null;
let victimCamSavedYaw = 0;
let victimCamSavedPitch = 0;
let victimReturnShake = 0;
let victimIdWho = null;
let victimIdT = 0;
const VICTIM_STARE_SECS = 3;
let victimStareWho = null;
let victimStareT = 0;
let victimStareDone = null;
let victimStareFromWho = null;
const victimStareFromPos = new THREE.Vector3();
let victimStareFromX = 0, victimStareFromY = 0, victimStareFromZ = 0;
const victimStareEye = new THREE.Vector3();
const victimStareFwd = new THREE.Vector3();
const victimStareWant = new THREE.Vector3();
const victimStareMouth = new THREE.Vector3();
const victimStareTmp = new THREE.Vector3();
const victimCamEyeLocal = new THREE.Vector3(0, 1.55, -0.22);
const victimCamLookLocal = new THREE.Vector3(0, 1.48, -4);
const victimCamWorldEye = new THREE.Vector3();
const victimCamWorldLook = new THREE.Vector3();
let cargoLambertGroup = null;
let cargoLambertLegL = null, cargoLambertLegR = null;
let cargoLambertArmL = null, cargoLambertArmR = null;
let cargoLambertDeadGroup = null;
let bayTorchGot = false;
let bayFuelGot = false;
let bayFlameBuilt = false;
let bayCraftT = 0;
let bayCraftSparkT = 0;
let bayTorchGroup = null;
let bayFlamePickup = null;
let bayFuelGroup = null;
let bayBenchLight = null;
let bayBenchBeaconMat = null;
let bayBenchArcLight = null;
let bayBenchLed1Mat = null;
let bayBenchLed2Mat = null;
const bayBenchSparks = [];
let bayCraftGateOpen = false;
let bayCraftGateLift = 0;
let bayCraftGateMesh = null;
let bayGateLedMat = null;
let tunerTarget = 'survLockdown';
let bayAlienStunT = 0;
let loaderGroup = null;
let inPowerLoader = false;
let loaderObstacle = null;
const bayObstacles = [];
let airlockDoorMesh = null;
let cargoDoorOpen = false;
let podGlow = null;
let elevT = 0;
let elevY = 0;
let elevGroup = null;
let elevDoorMesh = null;
const elevFrom = new THREE.Vector3();
let upperActive = false;
const upperTubes = [];
const upperAliens = [];
const upperBubbles = [];
let opDoorOpen = false;
let opDoorLift = 0;
let opDoorMesh = null;
const opAcidDrops = [];
let chestburster = null;
let upperExitOpen = false;
let upperExitLift = 0;
let upperExitDoorMesh = null;
let upperAlienFree = false;
let upperAlienStepT = 0;
let upperAlienDropT = 0;
let upperDropAlien = null;
let freeAlien = null;
let steamBtnMesh = null;
let steamActive = false;
const steamClouds = [];
let elev2Group = null;
let elev2DoorMesh = null;
let elev2T = 0;
let elev2Y = ELEV_RISE;
const elev2From = new THREE.Vector3();
let level3Active = false;
const TRAIN_START_Z = 72;
const TRAIN_APPROACH_DUR = 8.0;
const TRAIN_DEST_Z = -110;
const TRAIN_DEPART_DUR = 7.2;
let subwayGroup = null;
let subwayDoorL = null;
let subwayDoorR = null;
let subwayDoorOpen = 0;
let trainState = 'waiting';
let trainWaitT = 0;
let trainT = 0;
let trainOffsetZ = TRAIN_START_Z;
let trainHornPlayed = false;
let l3Alien = null;
let l3SmushSplat = null;
let l3FrontCrackMesh = null;
let l3FrontGlassMesh = null;
let l3FrontBrokenEdgeGroup = null;
let l3GlassShattered = false;
const l3GlassShards = [];
let l3TrainThreatTriggered = false;
let l3AlienState = 'ledge';
let l3AlienFallT = 0;
let l3AlienTalked = false;
let l3ImpactT = 0;
const l3ImpactParts = [];
const l3BloodDrops = [];
const l3SmokePuffs = [];
let l3TrainStep = 'locked';
let l3DepartT = 0;
let l3ConsoleScreen = null;
let l3ConsoleCollisionTex = null;
let l3ConsoleReadyTex = null;
let l3ConsoleDepartTex = null;
let l3BrakeLeverArm = null;
let l3BrakeLight = null;
let l3JoeGroup = null, l3JoeHead = null, l3JoeLegL = null, l3JoeLegR = null, l3JoeArmL = null, l3JoeArmR = null;
let l3JoeGlassDoor = null, l3JoeLight = null, l3JoeCaseLedMat = null, l3JoeEyeMat = null;
let l3JoeState = 'inactive', l3JoeT = 0, l3JoeGlassOpen = 0, l3JoeSparkT = 0;
let l3GenDone = false, l3GenProgress = 0;
let l3GenLight = null, l3GenLever = null, l3GenBeaconMat = null, l3GenPanelMat = null, l3GenOffTex = null, l3GenReadyTex = null;
let l3Lights = [], l3CyanGlowMat = null, l3BoardMat = null, l3AlienLight = null, globalHemiLight = null, nostromoStars = null;
let l3MaintOpen = false, l3HasFuse = false, l3FuseReplaced = false;
let l3MaintDoor = null, l3FusePickup = null, l3FuseBoxLedMat = null, l3FuseBoxScreenMat = null, l3FuseOkTex = null, l3FuseBlownTex = null, l3ConsoleFuseTex = null;
let level4Active = false;
let l4MuthurOverridden = false;
let l4MuthurOpen = false;
let l4MuthurStep = 0;
let l4MuthurLogLines = [];
let l4MuthurScreen = null;
let l4MuthurLockTex = null;
let l4MuthurOverrideTex = null;
let l4MuthurArmedTex = null;
let l4WallBlinkMat = null;
let l4ExitDoorMesh = null;
let l4ExitDoorOpen = false;
let l4ExitLift = 0;
const L5_BAY_SHIFT_X = 9.0;
// Stern door is local x=-3.55. Dock so that door sits in the egg-room wall (world x=-1.42).
const L5_DOCK_X = 2.13;
let l4BayDoorMesh = null;
let l4BayDoorOpen = false;
let l4BayDoorLift = 0;
const l4MazeEggs = [];
let l4MazeFuelPickup = null;
let l4MazeFuelGot = false;
let l4MazeLight = null;
let l4MazeMistTex = null;
let l4FhLatchEgg = null;
let l4FhLatchT = 0;
let l4FhRestartMother = false;
let l4MuthurDoorMesh = null;
let l4MuthurDoorUnlocked = false;
let l4MuthurDoorLift = 0;
let l4RetinaLedMat = null;
let l4RetinaLight = null;
let l4RetinaPadMat = null;
let l4RetinaOpen = false;
let l4RetinaHolding = false;
let l4RetinaProgress = 0;
let l4RetinaTickT = 0;
let l4RetinaGrantedAt = 0;
let l4EvaDoorMesh = null;
let l4EvaLift = 0;
const l4Canisters = [];
let l4CanistersPulled = 0;
let l4SelfDestructLeverArm = null;
let l4SelfDestructLight = null;
let l4SelfDestructArmed = false;
let l4SelfDestructTimer = 60.0;
let l4SelfDestructBeep = 0;
let l4SelfDestructWarnMask = 0;
const l4Lights = [];
let hasFlamethrower = false;
let flameFuel = 100;
let activeWeapon = null;
let leftMouseDown = false;
let rightMouseDown = false;
let flamethrowerGroup = null;
let flameLight = null;
const flameParticles = [];
const flameParticlePool = [];
let flameSharedGeo = null;
function spawnFlameParticle(x, y, z, colorHex, baseRadius, initOpacity, life, vx, vy, vz) {
  if (!flameSharedGeo) flameSharedGeo = new THREE.SphereGeometry(1, 7, 5);
  let p = flameParticlePool.pop();
  if (!p) {
    const mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: initOpacity, depthWrite: false });
    const mesh = new THREE.Mesh(flameSharedGeo, mat);
    mesh.frustumCulled = false;
    scene.add(mesh);
    p = { mesh, mat, vel: new THREE.Vector3(), age: 0, life: 0.45, baseRadius: 0.11, initOpacity: 0.88 };
  }
  p.mat.color.setHex(colorHex);
  p.mat.opacity = initOpacity;
  p.mesh.position.set(x, y, z);
  p.mesh.scale.setScalar(baseRadius);
  p.mesh.visible = true;
  p.vel.set(vx, vy, vz);
  p.age = 0;
  p.life = life;
  p.baseRadius = baseRadius;
  p.initOpacity = initOpacity;
  flameParticles.push(p);
  return p;
}
const ventPuffs = [];
let bayAlienScreechPlayed = false;
let upperAlienScreechPlayed = false;
let flameEmitT = 0;
let l4FlamethrowerPickup = null;
let l4FtLight = null;
let l4FtBeaconMat = null;
let l4FtRingMat = null;
let l4FtTankMat = null;
let l4Alien = null;
let l4AlienState = 'idle';
let l4AlienHealth = 1.0;
let l4AlienStepT = 0;
let l4AlienTorchedT = 0;
let hasHarpoon = false;
let harpoonLoaded = true;
let harpoonReloadT = 0;
let harpoonGroup = null;
let harpoonSpearMesh = null;
let l5HarpoonPickup = null;
let l5HpLight = null;
let l5HpBeaconMat = null;
let l5HpRingMat = null;
let l5HpYellowMat = null;
let harpoonBolt = null;
let level5Active = false;
let l5Step = 'bay';
let narcissusGroup = null;
let l5CabinGroup = null;
let l5ExteriorShip = null;
let l5MorrisMixer = null;
let l5MorrisAction = null;
let l5MorrisDoorRoot = null;
let l5Carrier = null;
let l5ShuttleOffsetX = 0;
let l5ThrusterGroup = null;
let l5ThrusterLight = null;
let l5ShuttleDoorMesh = null;
let l5ShuttleDoorOpen = 1;
let l5ConsoleScreen = null;
let l5ConsoleReadyTex = null;
let l5ConsoleFlightTex = null;
let l5ConsoleStowawayTex = null;
let l5ConsoleBlownTex = null;
let l5ConsoleLaunchTex = null;
let l5AirlockLeverArm = null;
let l5AirlockLight = null;
let l5LockerOpen = false;
let l5LockerDoorMesh = null;
let l5LockerGlbEntry = null;
let l5FlightT = 0;
let l5PostBoomT = 0;
let l5Alien = null;
let l5AlienStepT = 0;
let l5StowawayT = 0;
let l5BlowT = 0;
let l5RipleyGroup = null;
let l5CockpitLight = null;
let l5SpaceLight = null;
let l5LaunchT = 0;
let l5ScreechT = 0;
let l5TurnT = 0;
let l5BoomT = 0;
let l5TurnYaw0 = 0;
let l5TurnLx0 = 0;
let l5TurnLz0 = 0;
let nostromoShipGroup = null;
let nostromoBoomGroup = null;
let nostromoBoomLight = null;
let nostromoShockwave = null;
let wakeTourOn = false;
let wakeTourT = 0;
let wakeTourSkipping = false;
let wakeSkipT = 0;
let wakeKeys = null;
const wakeSkipFrom = new THREE.Vector3();
const wakeSkipDir = new THREE.Vector3();
const wakeDirScratch = new THREE.Vector3();
const wakeMoveScratch = new THREE.Vector3();
const cryoPods = [];
let wakeActors = [];
let wakeCrewOn = false;
let wakeCrewT = 0;
let wakeKaneWalker = null;
let coffeeSteam = null;
let finalReportOn = false;
let finalReportT = 0;
let finalReportSigned = false;
let finalReportMeow = false;
let finalReportTone = false;
let reportDrone = null;
let reportSnapshot = '';
let reportSnapshotChars = 0;
let reportClicks = 0;
let reportStatusHeard = 0;
let reportScheduleCache = null;
const reportCamFrom = new THREE.Vector3();
let reportYaw0 = 0;
let reportPitch0 = 0;
const l5Lights = [];
const SURV_X = 70;
const SURV_Y = 0;
// The generator wing is authored at this height, then dropped onto SURV_Y by survBuildOffY.
const SURV_Y2 = 3.6;
// One floor: the old upper wing sits this far +X, joined by a corridor at z SURV_LINK_Z0..Z1.
const SURV_WING_X = 44;
const SURV_LINK_Z0 = 7.22;
const SURV_LINK_Z1 = 8.50;
function survWingOrigin() { return SURV_X + SURV_WING_X; }
function survLinkDoorX() { return SURV_X + SURV_WING_X * 0.5; }
function survInWing(x) { return x >= survLinkDoorX(); }
function survOriginX(x) { return survInWing(x) ? survWingOrigin() : SURV_X; }
let survBuildOffX = 0, survBuildOffY = 0;
function survBeginWingBuild() { survBuildOffX = SURV_WING_X; survBuildOffY = -SURV_Y2; }
function survEndWingBuild() { survBuildOffX = 0; survBuildOffY = 0; }
let survivorGroup = null;
let survivorActive = false;
let survStarted = false;
let survTime = 0;
let survReadyDoorOpen = false;
let survReadyDoorLift = 0;
let survReadyDoorMesh = null;
let survFlamePickup = null;
let survTookPrep = false;
let survUsedLocker = false;
let survCards = 0;
let survCard1Group = null;
let survCard2Group = null;
let survCard3Group = null;
let survCard4Group = null;
let survCard1Got = false;
let survCard2Got = false;
let survCard3Got = false;
let survCard4Got = false;
let survDataDeleted = false;
let survDataScreen = null;
let survDataReadyTex = null;
let survDataDoneTex = null;
let survRadioOn = false;
let survRadioT = 0;
let survRadioBeepT = 0;
let survRadioLedMat = null;
let survRadioLight = null;
let survRadioSnd = null;
let survAdSnd = null;
let survAdCooldown = 22;
let l3AdPlayed = false;
let survStairLocked = false;
let survStairCountdown = 0;
let survStairDoorMesh = null;
let survStairDoorDrop = 0;
let survLockdownLight = null;
const TUNER_SYMBOLS = ['◈', '△', '⏣', '⌖', '⊞', '⊗', '▽', '⋈'];
let tunerOpen = false;
let tunerCode = [];
let tunerStep = 0;
let tunerIdx = 0;
let tunerTick = 0;
let tunerTimer = null;
let tunerSlotEls = [];
let tunerCellEls = [];
let survGenProgress = 0;
let survGenDone = false;
let survGenLever = null;
let survGenLight = null;
let survElevDoorMesh = null;
let survElevDoorOpen = 0;
let survElevLight = null;
let survLocker1Open = false;
let survLocker1Door = null;
let survLocker2Open = false;
let survLocker2Door = null;
let survLocker3Open = false;
let survLocker3Door = null;
let survLocker4Open = false;
let survLocker4Door = null;
const survGlbLockers = [];
let glbLockerBuffer = null;
let glbLockerLoading = false;
let glbLockerShared = null;
let glbLockerPromise = null;
function loadGlbLockerBuffer() {
  if (glbLockerBuffer) return Promise.resolve(glbLockerBuffer);
  if (!glbLockerPromise) {
    glbLockerPromise = fetch('assets/models/alien_isolation_locker.glb')
      .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
      .then((buf) => { glbLockerBuffer = buf; return buf; })
      .catch((err) => { glbLockerPromise = null; throw err; });
  }
  return glbLockerPromise;
}

// Procedural Alien: Isolation style M314 Motion Tracker (replaces 3.3MB motion_tracker GLB)
let m314TrackerMats = null;
function getM314TrackerMaterials() {
  if (m314TrackerMats) return m314TrackerMats;
  const bodyTex = makeCanvas(512, 512, (g, w, h) => {
    let seed = 19790314;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    g.fillStyle = '#2f3530';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(0,0,0,0.45)';
    g.lineWidth = 4;
    g.strokeRect(18, 18, w - 36, h - 36);
    g.strokeStyle = 'rgba(255,255,255,0.06)';
    g.lineWidth = 2;
    g.strokeRect(22, 22, w - 44, h - 44);
    g.save();
    g.beginPath(); g.rect(24, 24, w - 48, 26); g.clip();
    g.fillStyle = '#141714'; g.fillRect(24, 24, w - 48, 26);
    g.fillStyle = '#d98a32';
    for (let x = 0; x < w + 40; x += 28) {
      g.beginPath();
      g.moveTo(x, 50); g.lineTo(x + 14, 50);
      g.lineTo(x + 28, 24); g.lineTo(x + 14, 24);
      g.closePath(); g.fill();
    }
    g.restore();
    g.fillStyle = 'rgba(232,226,212,0.74)';
    g.font = '700 22px ui-monospace, monospace';
    g.fillText('M314 // MOTION TRACKER', 38, 92);
    g.fillStyle = '#d98a32';
    g.font = '700 18px ui-monospace, monospace';
    g.fillText('SEEGSON MK-II · RF-937', 38, 118);
    for (let i = 0; i < 1200; i++) {
      g.fillStyle = rnd() < 0.65 ? 'rgba(0,0,0,0.16)' : 'rgba(235,240,228,0.05)';
      const s = 1 + Math.floor(rnd() * 3);
      g.fillRect(Math.floor(rnd() * w), Math.floor(rnd() * h), s, s);
    }
    for (let i = 0; i < 20; i++) {
      g.strokeStyle = 'rgba(215,220,208,0.14)';
      g.lineWidth = 1;
      const sx = rnd() * 480 + 16, sy = rnd() * 480 + 16;
      g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + (rnd() - 0.5) * 34, sy + (rnd() - 0.5) * 14); g.stroke();
    }
  });
  bodyTex.colorSpace = THREE.SRGBColorSpace;
  bodyTex.anisotropy = 4;
  m314TrackerMats = {
    chassis: new THREE.MeshStandardMaterial({ map: bodyTex, roughness: 0.56, metalness: 0.36 }),
    darkMetal: new THREE.MeshStandardMaterial({ color: 0x1b1f1c, roughness: 0.48, metalness: 0.76 }),
    gunmetal: new THREE.MeshStandardMaterial({ color: 0x3b423d, roughness: 0.36, metalness: 0.80 }),
    rubber: new THREE.MeshStandardMaterial({ color: 0x141715, roughness: 0.88, metalness: 0.06 }),
    amber: new THREE.MeshStandardMaterial({ color: 0xd98a32, roughness: 0.44, metalness: 0.25 }),
    redSwitch: new THREE.MeshStandardMaterial({ color: 0xb9342a, roughness: 0.40, metalness: 0.20 }),
    brass: new THREE.MeshStandardMaterial({ color: 0x9b7e48, roughness: 0.32, metalness: 0.86 }),
    ledGreen: new THREE.MeshStandardMaterial({ color: 0x39d988, emissive: 0x39d988, emissiveIntensity: 1.6, roughness: 0.25 }),
    ledAmber: new THREE.MeshStandardMaterial({ color: 0xd98a32, emissive: 0xd98a32, emissiveIntensity: 1.3, roughness: 0.25 }),
    glass: new THREE.MeshStandardMaterial({ color: 0xaad9be, transparent: true, opacity: 0.09, roughness: 0.06, metalness: 0.35 })
  };
  return m314TrackerMats;
}

function buildM314MotionTracker(opts = {}) {
  const m = getM314TrackerMaterials();
  const tracker = new THREE.Group();
  const addBox = (w, h, d, x, y, z, mat, parent = tracker, rx = 0, ry = 0, rz = 0) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    parent.add(mesh);
    return mesh;
  };
  const addCyl = (rt, rb, h, seg, x, y, z, mat, parent = tracker, rx = 0, ry = 0, rz = 0) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    parent.add(mesh);
    return mesh;
  };

  // Main upper CRT housing, side armor cheeks, rear cooling fins
  addBox(0.32, 0.24, 0.20, 0, 0.20, 0, m.chassis);
  addBox(0.036, 0.22, 0.22, -0.172, 0.20, 0.005, m.gunmetal);
  addBox(0.036, 0.22, 0.22,  0.172, 0.20, 0.005, m.gunmetal);
  addBox(0.28, 0.19, 0.045, 0, 0.20, -0.115, m.darkMetal);
  for (let i = -3; i <= 3; i++) {
    addBox(0.24, 0.012, 0.018, 0, 0.20 + i * 0.022, -0.140, m.gunmetal);
  }

  // Deep CRT bezel & protective rubber hood (+Z face)
  const hood = new THREE.Group();
  hood.position.set(0, 0.205, 0.102);
  tracker.add(hood);
  addBox(0.275, 0.026, 0.055, 0,  0.095, 0.022, m.rubber, hood);
  addBox(0.275, 0.022, 0.042, 0, -0.095, 0.016, m.rubber, hood);
  addBox(0.024, 0.212, 0.052, -0.128, 0, 0.020, m.rubber, hood);
  addBox(0.024, 0.212, 0.052,  0.128, 0, 0.020, m.rubber, hood);
  addBox(0.236, 0.010, 0.014, 0,  0.080, 0.006, m.gunmetal, hood);
  addBox(0.236, 0.010, 0.014, 0, -0.080, 0.006, m.gunmetal, hood);
  addBox(0.11, 0.010, 0.008, -0.068, -0.111, 0.004, m.amber, hood);

  // Recessed CRT screen (uses caller's live radar/glow screenMat)
  if (opts.screenMat) {
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.228, 0.156), opts.screenMat);
    scr.position.set(0, 0.205, 0.103);
    scr.frustumCulled = false;
    tracker.add(scr);
  }
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.232, 0.160), m.glass);
  glass.position.set(0, 0.205, 0.112);
  glass.frustumCulled = false;
  tracker.add(glass);

  for (const [bx, by] of [[-0.145, 0.300], [0.145, 0.300], [-0.145, 0.110], [0.145, 0.110]]) {
    addCyl(0.007, 0.007, 0.010, 8, bx, by, 0.103, m.gunmetal, tracker, Math.PI / 2);
  }

  // Top dual ultrasonic emitter array & protective roll bar
  addBox(0.24, 0.058, 0.125, 0, 0.345, -0.01, m.darkMetal);
  for (const ex of [-0.066, 0.066]) {
    addCyl(0.036, 0.040, 0.055, 16, ex, 0.352, 0.046, m.gunmetal, tracker, Math.PI / 2);
    addCyl(0.026, 0.026, 0.014, 14, ex, 0.352, 0.072, m.brass, tracker, Math.PI / 2);
    addCyl(0.010, 0.010, 0.018, 10, ex, 0.352, 0.075, m.darkMetal, tracker, Math.PI / 2);
  }
  addBox(0.052, 0.036, 0.05, 0, 0.354, 0.042, m.chassis);
  addCyl(0.008, 0.008, 0.014, 10, 0, 0.356, 0.068, m.ledAmber, tracker, Math.PI / 2);
  addCyl(0.008, 0.008, 0.25, 8, 0, 0.405, 0.02, m.gunmetal, tracker, 0, 0, Math.PI / 2);
  addCyl(0.008, 0.008, 0.065, 8, -0.12, 0.375, 0.02, m.gunmetal);
  addCyl(0.008, 0.008, 0.065, 8,  0.12, 0.375, 0.02, m.gunmetal);

  // Right-side dials, red toggle switch, and front status LEDs
  addCyl(0.028, 0.030, 0.032, 14, 0.198, 0.235, 0.02, m.gunmetal, tracker, 0, 0, Math.PI / 2);
  addCyl(0.016, 0.016, 0.036, 10, 0.200, 0.235, 0.02, m.amber, tracker, 0, 0, Math.PI / 2);
  addCyl(0.020, 0.022, 0.026, 12, 0.196, 0.160, 0.015, m.darkMetal, tracker, 0, 0, Math.PI / 2);
  addBox(0.024, 0.038, 0.034, 0.196, 0.282, -0.02, m.darkMetal);
  addBox(0.018, 0.014, 0.020, 0.210, 0.288, -0.02, m.redSwitch, tracker, 0, 0, -0.35);
  addCyl(0.007, 0.007, 0.012, 8, 0.088, 0.094, 0.103, m.ledGreen, tracker, Math.PI / 2);
  addCyl(0.007, 0.007, 0.012, 8, 0.112, 0.094, 0.103, m.ledAmber, tracker, Math.PI / 2);

  // Left-side coiled conduit cable
  addBox(0.026, 0.048, 0.042, -0.196, 0.26, -0.02, m.darkMetal);
  const cableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.20, 0.24, -0.02),
    new THREE.Vector3(-0.23, 0.16, -0.03),
    new THREE.Vector3(-0.21, 0.06, -0.02),
    new THREE.Vector3(-0.12, 0.01, -0.01),
    new THREE.Vector3(-0.04, 0.01, -0.01)
  ]);
  const cable = new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 20, 0.011, 6, false), m.rubber);
  cable.frustumCulled = false;
  tracker.add(cable);

  // Angled ribbed pistol grip, trigger paddle & heel battery pack
  addBox(0.20, 0.048, 0.145, 0, 0.056, -0.005, m.gunmetal);
  const grip = new THREE.Group();
  grip.position.set(0, -0.075, -0.012);
  grip.rotation.x = 0.20;
  tracker.add(grip);
  addBox(0.074, 0.22, 0.098, 0, 0, 0, m.darkMetal, grip);
  for (let i = -3; i <= 3; i++) {
    addBox(0.078, 0.016, 0.104, 0, i * 0.025, 0.002, m.rubber, grip);
  }
  addBox(0.042, 0.056, 0.030, 0, 0.042, 0.056, m.amber, grip, -0.18, 0, 0);
  addBox(0.098, 0.066, 0.132, 0, -0.118, -0.008, m.chassis, grip);
  addBox(0.102, 0.018, 0.136, 0, -0.088, -0.008, m.gunmetal, grip);
  addBox(0.068, 0.014, 0.016, 0, -0.118, 0.060, m.amber, grip);

  return tracker;
}

function attachGlbTracker(targetGroup, opts = {}) {
  const targetH = opts.targetHeight || 0.30;
  const tracker = buildM314MotionTracker(opts);
  const sc = targetH / 0.633;
  tracker.scale.setScalar(sc);
  tracker.position.set(0, -0.10 * sc, 0);
  if (opts.yaw) tracker.rotation.y = opts.yaw;
  targetGroup.add(tracker);
  for (const c of targetGroup.children) {
    if (c !== tracker && c.userData && c.userData.isProcTracker) c.visible = false;
  }
  return Promise.resolve(tracker);
}

let glbBirdBuffer = null;
let glbBirdShared = null;
let glbBirdPromise = null;
function loadGlbBirdBuffer() {
  if (glbBirdBuffer) return Promise.resolve(glbBirdBuffer);
  if (!glbBirdPromise) {
    glbBirdPromise = fetch('assets/models/drinking_bird_asset.glb')
      .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
      .then((buf) => { glbBirdBuffer = buf; return buf; })
      .catch((err) => { glbBirdPromise = null; throw err; });
  }
  return glbBirdPromise;
}

function attachGlbDrinkingBird(root, entry) {
  // drinking_bird_asset.glb is not bundled in this branch; keep procedural bird without a 404 fetch.
  return Promise.resolve(null);
}

let glbPodBuffer = null;
let glbPodShared = null;
let glbPodPromise = null;
function loadGlbPodBuffer() {
  if (glbPodBuffer) return Promise.resolve(glbPodBuffer);
  if (!glbPodPromise) {
    glbPodPromise = fetch('assets/models/sleeping_pod.glb?v=4')
      .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
      .then((buf) => { glbPodBuffer = buf; return buf; })
      .catch((err) => { glbPodPromise = null; throw err; });
  }
  return glbPodPromise;
}

function attachGlbPod(podGroup, rec) {
  return loadGlbPodBuffer().then((buf) => {
    if (!glbPodShared) glbPodShared = {};
    const glb = parseGLBToGroup(buf, glbPodShared);
    glb.traverse((o) => {
      if (o.isMesh || o.isSkinnedMesh) {
        o.castShadow = false;
        o.receiveShadow = true;
        o.frustumCulled = true;
        if (o.isSkinnedMesh && o.skeleton) {
          o.bindMode = THREE.AttachedBindMode || 'attached';
          o.bind(o.skeleton, new THREE.Matrix4().identity());
        }
      }
    });
    const anims = glb.userData.animations || [];
    const clip = anims.find((a) => a.name === 'ArmatureAction') || anims[0] || null;
    let mixer = null, action = null, duration = 5.0;
    if (clip) {
      mixer = new THREE.AnimationMixer(glb);
      action = mixer.clipAction(clip);
      action.setLoop(THREE.LoopOnce, 1);
      action.clampWhenFinished = true;
      action.enabled = true;
      action.play();
      action.paused = true;
      duration = Math.max(0.01, clip.duration || 5.0);
      action.time = 0;
      mixer.update(0);
    }
    // Native bounds: X [-0.62..0.62] (1.24m), Y [0..3.132], Z [-0.435..3.263] (3.698m)
    // Scale up so the sleeping tub/canopy fits a full-sized (~1.68m) crew member
    const sc = 0.82;
    glb.scale.setScalar(sc);
    glb.position.set(0, 0, -((3.263 - 0.435) * 0.5) * sc);
    podGroup.add(glb);
    for (const c of podGroup.children) {
      if (c !== glb && c.userData && c.userData.isProcPod) c.visible = false;
    }
    const ctrl = {
      group: glb,
      mixer,
      action,
      duration,
      setOpen(u) {
        if (!action || !mixer) return;
        const clamped = Math.max(0, Math.min(1, u));
        action.time = clamped * duration;
        mixer.update(0);
      }
    };
    rec.glbPod = ctrl;
    ctrl.setOpen(rec.lidU !== undefined ? rec.lidU : 1);
    return ctrl;
  }).catch((err) => {
    console.warn('[pod-glb] failed to load sleeping_pod.glb:', err);
    return null;
  });
}

let glbEggBuffer = null;
let glbEggShared = null;
let glbEggPromise = null;
function loadGlbEggBuffer() {
  if (glbEggBuffer) return Promise.resolve(glbEggBuffer);
  if (!glbEggPromise) {
    glbEggPromise = fetch('assets/models/facehugger_egg.glb')
      .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
      .then((buf) => { glbEggBuffer = buf; return buf; })
      .catch((err) => { glbEggPromise = null; throw err; });
  }
  return glbEggPromise;
}

function attachGlbEgg(targetGroup, opts = {}) {
  const targetH = opts.targetHeight || 0.90;
  const cloneMat = !!opts.cloneMaterial;
  const preferClip = opts.clipName || 'eggOpenSlow';
  return loadGlbEggBuffer().then((buf) => {
    if (!glbEggShared) glbEggShared = {};
    const glb = parseGLBToGroup(buf, glbEggShared);
    const meshes = [];
    glb.traverse((o) => {
      if (o.isMesh || o.isSkinnedMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
        o.frustumCulled = false;
        if (cloneMat && o.material) {
          o.material = o.material.clone();
          o.userData.origColor = o.material.color.clone();
          o.userData.origEmissive = o.material.emissive.clone();
          o.userData.origEmissiveIntensity = o.material.emissiveIntensity || 0;
        }
        meshes.push(o);
      }
    });
    const anims = glb.userData.animations || [];
    const clip = anims.find((a) => a.name === preferClip)
      || anims.find((a) => a.duration > 0.05)
      || anims[0]
      || null;
    let mixer = null, action = null, duration = 1.0;
    if (clip) {
      mixer = new THREE.AnimationMixer(glb);
      action = mixer.clipAction(clip);
      action.setLoop(THREE.LoopOnce, 1);
      action.clampWhenFinished = true;
      action.enabled = true;
      action.play();
      action.paused = true;
      action.time = 0;
      duration = Math.max(0.01, clip.duration || 1.0);
      mixer.update(0);
    }
    // Ensure AttachedBindMode with identity bindMatrix so Three.js cancels modelMatrix
    // (bindMatrixInverse = matrixWorld^-1) and renders strictly via bone.matrixWorld * ibm.
    // Verified for facehugger_egg.glb: bone.matrixWorld * ibm = exact 0.01 * I, raw mesh height = 0.9213 m.
    const skMesh = meshes.find((o) => o.isSkinnedMesh) || null;
    if (skMesh && skMesh.skeleton) {
      skMesh.bindMode = THREE.AttachedBindMode || 'attached';
      skMesh.bind(skMesh.skeleton, new THREE.Matrix4().identity());
    }
    const sc = targetH / 0.009213;
    glb.scale.setScalar(sc);
    glb.position.set(0, 0.00864 * 0.01 * sc, 0);
    if (opts.yaw) glb.rotation.y = opts.yaw;
    targetGroup.add(glb);
    glb.updateMatrixWorld(true);
    if (!window._eggGlbLogged) {
      window._eggGlbLogged = true;
      console.info('[egg-glb] attached OK', { scale: +sc.toFixed(2), pos: glb.position.toArray(), world: targetGroup.position.toArray() });
    }
    for (const c of targetGroup.children) {
      if (c !== glb && c.userData && c.userData.isProcEgg) c.visible = false;
    }
    const ctrl = {
      group: glb,
      meshes,
      mixer,
      action,
      duration,
      setOpen(u) {
        if (!action || !mixer) return;
        const clamped = Math.max(0, Math.min(1, u));
        action.time = clamped * duration;
        mixer.update(0);
      }
    };
    if (typeof opts.onReady === 'function') opts.onReady(ctrl);
    return ctrl;
  }).catch((err) => {
    console.warn('[egg-glb] failed to load facehugger_egg.glb:', err);
    return null;
  });
}

let glbFlamethrowerBuffer = null;
let glbFlamethrowerShared = null;
let glbFlamethrowerPromise = null;
function loadGlbFlamethrowerBuffer() {
  if (glbFlamethrowerBuffer) return Promise.resolve(glbFlamethrowerBuffer);
  if (!glbFlamethrowerPromise) {
    glbFlamethrowerPromise = fetch('assets/models/flamethrower_final.glb?v=2')
      .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
      .then((buf) => { glbFlamethrowerBuffer = buf; return buf; })
      .catch((err) => { glbFlamethrowerPromise = null; throw err; });
  }
  return glbFlamethrowerPromise;
}

function attachGlbFlamethrower(targetGroup, opts = {}) {
  const targetLen = opts.targetLength || 0.78;
  return loadGlbFlamethrowerBuffer().then((buf) => {
    if (!glbFlamethrowerShared) glbFlamethrowerShared = {};
    // Intentionally ignore embedded 'Take 001' clip (1-frame static pose with a broken offset).
    const glb = parseGLBToGroup(buf, glbFlamethrowerShared);
    glb.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = false;
        o.receiveShadow = true;
        o.frustumCulled = !opts.isViewmodel;
      }
    });
    const wrap = new THREE.Group();
    wrap.add(glb);
    // Raw barrel/nozzle points along +X; rotate +PI/2 around Y so it faces camera -Z.
    glb.rotation.y = Math.PI / 2;
    wrap.updateMatrixWorld(true);
    const b0 = new THREE.Box3().setFromObject(wrap);
    const s0 = new THREE.Vector3();
    b0.getSize(s0);
    const sc = s0.z > 0.001 ? (targetLen / s0.z) : 1;
    glb.scale.setScalar(sc);
    wrap.updateMatrixWorld(true);
    const b1 = new THREE.Box3().setFromObject(wrap);
    const c1 = new THREE.Vector3();
    b1.getCenter(c1);
    glb.position.set(-c1.x, -c1.y, -c1.z);
    targetGroup.add(wrap);
    for (const c of targetGroup.children) {
      if (c !== wrap && c.userData && c.userData.isProcFlame) c.visible = false;
    }
    return wrap;
  }).catch((err) => {
    console.warn('[flamethrower-glb] failed to load flamethrower_final.glb:', err);
    return null;
  });
}
const VENT_EYE = 0.82;
let survInVent = false;
let survVentMoveT = 0;
let survVentId = 0;
let survVentFloor = 1;
let survEyeCur = EYE;
let hasSurvTracker = false;
let survTrackerPickup = null;
let survTrackerOut = false;
let survTrackerAlertT = 0;
let survTrackerGroup = null;
let survTrackerTex = null;
let survTrackerLight = null;
let survTrackerLift = 0;
let survTrackerDrawAccum = 0;
let survNoisemakerPickup = null;
let survNoisemakerCount = 0;
let survNoisemakerActive = null;
let survAlienNoiseT = 0;
let survAlienNoiseHissed = false;
let survFlashGateMesh = null;
let survFlashGateDone = false;
let survFlashGateOpen = 0;
let survFlashPadLight = null;
let survFlashPickup = null;
let survFlashCount = 0;
let survFlashActive = null;
const survVentLights = [];
const survIrisVents = [];
const survCeilingVents = [];
let survCeilVentIdx = -1;
let survCeilVentTimer = 0;
let survCeilVentCooldown = 6.0;
let survCeilVentShifts = 0;
let survCeilDropT = 0;
let survCeilThudT = 0;
let hasStunBaton = false;
let stunCharges = 0;
let stunCooldown = 0;
let stunSwingT = 0;
let survStunPickup = null;
let stunViewGroup = null;
let stunArcLight = null;
let survJoeGroup = null;
let survJoeLeftEye = null;
let survJoeRightEye = null;
let survJoeLeftArm = null;
let survJoeRightArm = null;
let survJoeLeftLeg = null;
let survJoeRightLeg = null;
let survJoeState = 'patrol';
let survJoeSearchT = 0, survJoeSearchX = 0, survJoeSearchZ = 0, survJoeSearchLooked = false;
let survJoeWP = 0;
let survJoeStunT = 0;
let survJoeVoiceCooldown = 0;
let survJoeStepT = 0;
let survJoeBurnT = 0;
let survJoeLastClip = -1;
let survJoeDeathT = 0;
let survJoeScreamPlayed = false;
let survJoeKiller = 1, survJoeDeathBaseY = 0, survJoeDeathAwayX = 0, survJoeDeathAwayZ = -1, survJoeDeathLinePlayed = false;
let survJoe2Group = null;
let survJoe2LeftEye = null, survJoe2RightEye = null;
let survJoe2LeftArm = null, survJoe2RightArm = null;
let survJoe2LeftLeg = null, survJoe2RightLeg = null;
let survJoe2State = 'patrol';
let survJoe2SearchT = 0, survJoe2SearchX = 0, survJoe2SearchZ = 0, survJoe2SearchLooked = false;
let survJoe2WP = 0, survJoe2StunT = 0, survJoe2VoiceCooldown = 0, survJoe2StepT = 0, survJoe2BurnT = 0;
let survJoe2LockerId = 2, survJoe2EmergeT = 0, survJoe2AmbushLight = null;
let survLastKiller = 'alien';
const workingJoeClips = [];
let survAlien = null;
let survAlienState = 'patrol';
let survAlienSearchT = 0, survAlienSearchX = 0, survAlienSearchY = 0, survAlienSearchZ = 0, survAlienSearchHissed = false;
let survAlienVentId = 1, survAlienVentT = 0, survAlienVentDur = 0;
let survAlienVentFromX = 0, survAlienVentFromY = 0, survAlienVentFromZ = 0;
let survAlienVentToX = 0, survAlienVentToY = 0, survAlienVentToZ = 0;
const survAlienAim = new THREE.Vector3();
let survAlienFloor = 1;
let survAlienStepT = 0;
let survAlienStunT = 0;
let survAlienFleeT = 0;
let survAlienFleeTX = 0, survAlienFleeTZ = 0;
let survAlienWP = 0;
let survAlienHealth = 1.0;
let survScavGroup = null, survScavArmL = null, survScavArmR = null;
let survScavGun = null, survScavMuzzleLight = null, survScavTracer = null, survScavBlood = null;
let survScavState = 'guard'; // 'guard' | 'shooting' | 'attacked' | 'dead'
let survScavShotCd = 0, survScavFlash = 0, survScavAttackT = 0, survScavShots = 0;
let survPingT = 0;
const survLights = [];
let joeBurnEmitT = 0, joeBurnSndT = 0;
let survSkelGroup = null;
let survSkelBones = null;
let survSkelMixer = null;
let survSkelActions = null;
let survSkelCurAction = null;
let survSkelState = 'patrol';
let survSkelSearchT = 0, survSkelSearchX = 0, survSkelSearchZ = 0;
let survSkelWP = 0;
let survSkelStunT = 0;
let survSkelBurnT = 0;
let survSkelWalkT = 0;
let survSkelAnimT = 0;
let survSkelLoading = false;
let hasUpperExitKey = false;
let opKeysGroup = null;
let messDoorOpen = false;
let messDoorLift = 0;
let messDoorMesh = null;
let engDoorOpen = false;
let engDoorLift = 0;
let engDoorMesh = null;
const engDripDrops = [];
const engSteamPuffs = [];
let brettNpcGroup = null;
let brettSceneState = 'idle';
let brettSceneT = 0;
let brettInspectT = 0;
const brettCamStart = new THREE.Vector3();
let brettYaw0 = 0, brettPitch0 = 0;
let engAlien = null;
let brettFloorBlood = null;
const brettBloodDrips = [];
let l2JonesyGroup = null, l2JonesyTail = null;
let l2JonesyState = 'idle', l2JonesyWP = 0, l2JonesyMeowIn = 0.8, l2JonesyAlt = false, l2JonesyAngryIn = 0;
let messSceneState = 'idle';
let messSceneT = 0;
let cryoComputerInspected = false;
let cryoLogOpen = false;
let cryoCrtStandbyTex = null;
let cryoCrtLogTex = null;
const cryoCrtMats = [];
let lvState = 'locked'; // 'locked' | 'unlocked' | 'in_airlock' | 'suited' | 'cycling' | 'eva_walk' | 'egg_scene' | 'return_walk' | 'quarantine' | 'done'
let lvT = 0;
let lvSuited = false;
let lvEvaDone = false;
let lvKaneCamActive = false;
let lvKaneCamSavedPos = null, lvKaneCamSavedYaw = 0, lvKaneCamSavedPitch = 0;
let lvKaneCamTex = null, lvKaneCamCtx = null, lvKaneCamAccum = 0;
let l1InfirmaryDoorOpen = false, l1InfirmaryDoorLift = 0, l1InfirmaryDoorMesh = null;
let l1InfirmaryStage = 'ready', l1InfirmaryDone = false, l1InfirmaryT = 0;
let l1InfirmaryCrtScreen = null, l1InfirmaryCrtTex = null, l1InfirmaryCrtCtx = null, l1InfirmaryCrtAccum = 0;
let l1XrayScreen = null, l1XrayTex = null, l1XrayCtx = null;
let l1KaneBody = null, l1KaneUpper = null, l1KaneSitT = 0, l1Facehugger = null, l1FhTail = null, l1FhLegs = [];
let l1AcidSpot = null, l1AcidDrops = [], l1AcidLight = null;
let l1DallasGroup = null, l1AshGroup = null;
let l1JoeState = 'idle', l1JoeT = 0;
let l1JoeGroup = null, l1JoeGlassDoor = null, l1JoeCaseLedMat = null, l1JoeEyeMat = null, l1JoeLight = null;
let l1JoeLegL = null, l1JoeLegR = null, l1JoeArmL = null, l1JoeArmR = null, l1JoeHead = null;
let l1MedBoxLid = null, l1MedClamp = null, l1MedClampJawL = null, l1MedClampJawR = null, l1MedClampHeld = false;
let lvInnerDoorOpen = false, lvInnerDoorLift = 0, lvInnerDoorMesh = null;
let lvOuterDoorOpen = false, lvOuterDoorLift = 0, lvOuterDoorMesh = null;
let lvRampOpen = 0, lvRampGroup = null;
let lvSurfaceGroup = null;
let lvStrobeLight = null;
let lvDallas = null, lvKane = null, lvLambert = null, lvAsh = null;
let lvAshDialogActive = false, lvAshDialogDone = false, lvAshDialogT = 0;
let lvHeroEgg = null, lvHeroEggGlb = null, lvEggPetals = [], lvEggGlow = null;
let lvBeaconLight = null, lvBeaconOrbMat = null, lvBeaconRing = null;
let lvFacehugger = null, lvFhLegs = [];
const lvDust = [];
function lvGroundY(x, z) {
  return 0;
}
let kaneGroup = null;
let messTableBlood = null;
let messTableBlood2 = null;
let messFloorBlood = null;
let messKaneChair = null;
let messLambertChair = null;
let messDallasChair = null;
let messParkerChair = null;
let messBrettChair = null;
let messAshChair = null;
let messKaneSitGroup = null;
let messLambertGroup = null;
let messLamLegL = null, messLamLegR = null, messLamArmL = null, messLamArmR = null;
let messDallasGroup = null, messDallasLegL = null, messDallasLegR = null, messDallasArmL = null, messDallasArmR = null;
let messParkerGroup = null, messParkerLegL = null, messParkerLegR = null, messParkerArmL = null, messParkerArmR = null;
let messBrettGroup = null, messBrettLegL = null, messBrettLegR = null, messBrettArmL = null, messBrettArmR = null;
let messAshGroup = null, messAshLegL = null, messAshLegR = null, messAshArmL = null, messAshArmR = null;
let messBaby = null;
const messBloodDrops = [];
const messDripDrops = [];
let bridgeDoorOpen = false;
let bridgeDoorLift = 0;
let bridgeVisited = false;
let dallasTrillIn = 2.8;
let dallasRunState = 'idle';
let dallasRunT = 0;
let messLamWalkState = 'idle';
let messLamWalkT = 0;
let dallasRunGroup = null;
let dallasLegL = null, dallasLegR = null, dallasArmL = null, dallasArmR = null;
let bridgeDoorMesh = null;
let bridgeBaby = null;
let bridgeBabyState = 'ceiling';
let bridgeSceneState = 'idle';
let bridgeSceneT = 0;
const bridgeLights = [];
let bridgeTrackerGroup = null, bridgeTrackerCanvas = null, bridgeTrackerCtx = null, bridgeTrackerTex = null, bridgeTrackerLight = null;
let bridgeTrackerPingT = 0, bridgeTrackerLastDraw = -1;
let bridgeVentDoor = null;
let bridgeJonesyGroup = null, bridgeJonesyTail = null;
let dallasGroup = null;
let bridgeDallasSitGroup = null, bridgeDallasChair = null, bdLegL = null, bdLegR = null, bdKneeL = null, bdKneeR = null;
let bridgeDallasGun = null, bridgeDallasMuzzleLight = null, bridgeDallasTracer = null;
let bridgeLambertGroup = null, bridgeLambertChair = null, bridgeLamLegL = null, bridgeLamLegR = null, bridgeLamArmL = null, bridgeLamArmR = null;
let bridgeParkerGroup = null, bridgeParkerChair = null, bridgeParkerLegL = null, bridgeParkerLegR = null, bridgeParkerArmL = null, bridgeParkerArmR = null;
let bridgeBrettGroup = null, bridgeBrettChair = null, bridgeBrettLegL = null, bridgeBrettLegR = null, bridgeBrettArmL = null, bridgeBrettArmR = null;
let bridgeFacehugger = null;
let bridgeXenoRig = null;
const fhDeadLegs = [];
const bridgeFhLegs = [];
let bridgeBabyT = 0;
let bridgeAttachT = 0;
const bridgeSlobberDrops = [];
let bridgeFinalScreamPlayed = false;
let dallasIdOpen = false;
let dallasInspected = false;
let hasMessKeycard = false;
let messKeycardGroup = null;
let messScarePlayed = false;
let ashDoorOpen = false;
let ashDoorLift = 0;
let ashDoorMesh = null;
let ashInterrogated = false;
let ashVisited = false;
let ashSceneState = 'idle';
let ashSceneT = 0;
let ashPlayerStartX = -10.0, ashPlayerStartZ = -6.3;
let ashHitCount = 0;
let ashAliveGroup = null, ashAliveHead = null, ashAliveLegL = null, ashAliveLegR = null, ashAliveArmL = null, ashAliveArmR = null;
let ashAliveBrowL = null, ashAliveBrowR = null, ashAliveBrowCrease = null, ashAliveMouth = null, ashAliveTeeth = null;
let sciParkerGroup = null, sciParkerLegL = null, sciParkerLegR = null, sciParkerArmL = null, sciParkerArmR = null, sciParkerHead = null, sciParkerFe = null;
let ashBodyGroup = null, ashFeGroup = null, ashCounterPool = null, ashFloorMilk = null, ashFlyingHead = null;
let ashHeadGroup = null;
let l4AshGroup = null;
let ashCrtScreen = null;
let ashCrtStandbyTex = null;
let ashCrtWarnTex = null;
let ashRigLight = null;
let ashRetinaUnlocked = false;
let ashOrder937Read = false;
let ashRetinaLedMat = null;
let ashRetinaLight = null;
let ashRetinaPadMat = null;
let ashMuthurScreen = null;
let ashMuthurLockTex = null;
let ashMuthurOpenTex = null;
let muthurContext = 'l4';
let retinaContext = 'l4';
let ashMuthurStep = 0;
let ashMuthurLogLines = [];
let ashSneakStartX = -9.4, ashSneakStartZ = -6.3;
let ashHeadStep = 0;
let ashHeadLogLines = [];
let ashHeadDone = false;
let ashUnplugged = false;
let ashEyeGlow = 1.0;
const ashHeadEyeMats = [];
const ashFluidDrops = [];
const drinkingBirds = [];
const tapeReels = [];
const recLeds = [];
const cryoBlinkButtons = [];
const newtonsCradles = [];
const lavaBlobs = [];
const radarSweeps = [];
const bridgeCrtFeeds = [];
let bridgeCrtAccum = 0;
let jonesyTail = null;
const deathFrom = new THREE.Vector3();
const fleeFrom = new THREE.Vector3();
const fleeTarget = new THREE.Vector3(0, EYE, Z_BACK - 2.6);
const recaptureAlienPos = new THREE.Vector3();
const FLEE_RUN_DUR = 1.85;
const FLEE_TURN_A = 1.35;
const FLEE_TURN_B = 1.95;
const ALIEN_STALK_SPEED = 1.45;
let toastUntil = 0;
let dragging = false;
let creakIn = 7;
let stepT = 0;
let ac = null;
let master = null;

const player = { pos: new THREE.Vector3(0, EYE, 29.15) };
const tmpFwd = new THREE.Vector3();
const tmpRight = new THREE.Vector3();
const lastFwd = new THREE.Vector3(0, 0, -1);
const raycaster = new THREE.Raycaster();
const pickDir = new THREE.Vector3();
const pickTo = new THREE.Vector3();
raycaster.layers.enable(1);

let renderer, scene, camera, flash, alien, alienDoor, doors, exitSignMat, exitGlow;
let level1Group = null, level2Group = null, level3Group = null, buildTarget = null;
function addObj(o) {
  if ((survBuildOffX || survBuildOffY) && o && o.position) {
    o.position.x += survBuildOffX;
    o.position.y += survBuildOffY;
  }
  (buildTarget || scene).add(o);
  return o;
}
let robotWaitCount = 0;
const ROBOT_WHEEL_R = 0.055;
const ROBOT_WAIT_SLOTS = [
  { x: 0.0, z: 0.76 },
  { x: -0.44, z: 0.82 },
  { x: 0.44, z: 0.82 },
  { x: -0.24, z: 1.12 },
  { x: 0.24, z: 1.12 }
];
const ROBOT_COLORS = [
  { body: 0x3a9ad9, glow: 0x56f0ff },
  { body: 0xd94b3a, glow: 0xff6a56 },
  { body: 0x45b864, glow: 0x6bff91 },
  { body: 0xa65cd9, glow: 0xd185ff },
  { body: 0xe0a22e, glow: 0xffd15c }
];

window.onerror = (msg, src, line, col, err) => {
  document.title = 'FAIL';
  const el = document.getElementById('test-out');
  if (el) el.textContent += '\nERROR ' + msg + (err && err.stack ? '\n' + err.stack : '\n' + src + ':' + line);
};

function yawForForward(dir) {
  return Math.atan2(-dir.x, -dir.z);
}
function yawForXZ(x, z) {
  return Math.atan2(-x, -z);
}

function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function lerp(a, b, t) { return a + (b - a) * t; }

function makeCanvas(w, h, draw) {
  const scale = (w > 512 || h > 512) ? 0.5 : 1;
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * scale));
  c.height = Math.max(1, Math.round(h * scale));
  const ctx = c.getContext('2d');
  if (scale !== 1) ctx.scale(scale, scale);
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = (Math.max(c.width, c.height) >= 512) ? 2 : 1;
  return tex;
}

function installGrain() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const g = c.getContext('2d');
  const img = g.createImageData(128, 128);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = 160 + Math.random() * 95;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = n;
    img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  document.getElementById('grain').style.backgroundImage = 'url(' + c.toDataURL() + ')';
}

function buildBlood() {
  const root = document.getElementById('blood');
  for (let i = 0; i < 16; i++) {
    const drop = document.createElement('i');
    const size = 16 + (i * 37) % 110;
    drop.style.width = size + 'px';
    drop.style.height = Math.round(size * (0.55 + (i % 4) * 0.14)) + 'px';
    drop.style.left = (4 + (i * 53) % 88) + '%';
    drop.style.top = (4 + (i * 29) % 86) + '%';
    drop.style.transform = 'rotate(' + ((i * 47) % 180) + 'deg)';
    root.appendChild(drop);
  }
}

function buildDrool() {
  const root = document.getElementById('drool');
  for (let i = 0; i < 14; i++) {
    const streak = document.createElement('i');
    const w = 6 + (i * 7) % 12;
    const h = 36 + (i * 29) % 110;
    streak.style.width = w + 'px';
    streak.style.height = h + 'px';
    streak.style.left = (12 + (i * 43) % 76) + '%';
    streak.style.top = (6 + (i * 19) % 58) + '%';
    root.appendChild(streak);
  }
}

const wallPaint = () => makeCanvas(512, 512, (g, w, h) => {
  let seed = 19790525;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

  // Base aged Sevastopol putty/cream upper bulkhead
  const upGrad = g.createLinearGradient(0, 0, 0, 290);
  upGrad.addColorStop(0, '#625f54');
  upGrad.addColorStop(0.18, '#7e7a6d');
  upGrad.addColorStop(0.82, '#736f62');
  upGrad.addColorStop(1, '#5d5a4f');
  g.fillStyle = upGrad;
  g.fillRect(0, 0, w, 290);

  // Upper vertical panel bays with bevels and subtle tone variation
  const cols = [0, 128, 256, 384];
  for (let i = 0; i < cols.length; i++) {
    const x = cols[i];
    const shade = (i % 2 === 0) ? 'rgba(255,250,235,0.035)' : 'rgba(0,0,0,0.045)';
    g.fillStyle = shade;
    g.fillRect(x + 6, 18, 116, 256);
    // Recessed horizontal seam line halfway up the putty panels
    g.fillStyle = 'rgba(22,23,20,0.55)';
    g.fillRect(x + 4, 148, 120, 4);
    g.fillStyle = 'rgba(225,220,200,0.18)';
    g.fillRect(x + 4, 152, 120, 2);
    // Vertical panel border
    g.fillStyle = '#252622';
    g.fillRect(x, 0, 5, 290);
    g.fillStyle = 'rgba(228,224,206,0.22)';
    g.fillRect(x + 5, 18, 2, 256);
    // Corner rivets
    g.fillStyle = '#31322c';
    for (const rx of [x + 14, x + 114]) {
      for (const ry of [28, 138, 162, 264]) {
        g.beginPath(); g.arc(rx, ry, 2.3, 0, Math.PI * 2); g.fill();
        g.fillStyle = 'rgba(235,230,210,0.28)';
        g.beginPath(); g.arc(rx - 0.7, ry - 0.7, 0.9, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#31322c';
      }
    }
    // Subtle grime streak dripping from seam / rivets
    const gr = g.createLinearGradient(0, 148, 0, 286);
    gr.addColorStop(0, 'rgba(26,24,18,0.24)');
    gr.addColorStop(1, 'rgba(26,24,18,0)');
    g.fillStyle = gr;
    g.fillRect(x + 22 + (i * 19) % 50, 152, 16, 128);
  }

  // Upper cornice shadow strip
  g.fillStyle = '#242621';
  g.fillRect(0, 0, w, 16);
  g.fillStyle = '#393d35';
  g.fillRect(0, 16, w, 4);

  // Mid-height Sevastopol bumper rail & burnt-amber accent stripe
  g.fillStyle = '#1f211c';
  g.fillRect(0, 284, w, 6);
  g.fillStyle = '#9c5a2a';
  g.fillRect(0, 290, w, 12);
  g.fillStyle = 'rgba(255,205,150,0.28)';
  g.fillRect(0, 290, w, 2);
  g.fillStyle = 'rgba(40,18,6,0.45)';
  g.fillRect(0, 300, w, 2);
  g.fillStyle = '#232620';
  g.fillRect(0, 302, w, 14);
  g.fillStyle = 'rgba(190,195,180,0.10)';
  g.fillRect(0, 304, w, 2);

  // Lower dark olive-charcoal dado
  const lowGrad = g.createLinearGradient(0, 316, 0, 456);
  lowGrad.addColorStop(0, '#32362e');
  lowGrad.addColorStop(0.5, '#2b2f28');
  lowGrad.addColorStop(1, '#20231d');
  g.fillStyle = lowGrad;
  g.fillRect(0, 316, w, 140);

  for (let i = 0; i < cols.length; i++) {
    const x = cols[i];
    g.fillStyle = '#181a16';
    g.fillRect(x, 316, 5, 140);
    g.fillStyle = 'rgba(140,148,130,0.10)';
    g.fillRect(x + 5, 316, 2, 140);
    // Faint vertical oil/rust wash near base
    const oil = g.createLinearGradient(0, 390, 0, 456);
    oil.addColorStop(0, 'rgba(35,24,14,0)');
    oil.addColorStop(1, 'rgba(30,19,10,0.38)');
    g.fillStyle = oil;
    g.fillRect(x + 6, 390, 122, 66);
  }

  // Subtle horizontal ribs across lower dado
  for (let y = 344; y < 448; y += 26) {
    g.fillStyle = 'rgba(12,14,10,0.32)';
    g.fillRect(0, y, w, 2);
    g.fillStyle = 'rgba(130,136,118,0.08)';
    g.fillRect(0, y + 2, w, 1);
  }

  // Scuffed kickplate baseboard with weathered amber hazard ticks
  g.fillStyle = '#191b17';
  g.fillRect(0, 456, w, 56);
  g.fillStyle = '#2c2f28';
  g.fillRect(0, 456, w, 4);
  g.fillStyle = '#8b6028';
  for (let x = 0; x < w; x += 32) {
    g.fillRect(x + 2, 490, 14, 7);
  }
  g.fillStyle = 'rgba(0,0,0,0.35)';
  g.fillRect(0, 495, w, 17);

  // Subtle surface grain / aged paint mottling
  for (let i = 0; i < 2200; i++) {
    const gx = Math.floor(rnd() * w);
    const gy = Math.floor(rnd() * h);
    const gs = rnd() < 0.8 ? 2 : 3;
    const dark = rnd() < 0.55;
    g.fillStyle = dark ? 'rgba(18,18,14,0.06)' : 'rgba(225,220,200,0.045)';
    g.fillRect(gx, gy, gs, gs);
  }
});

const indWallPaint = () => makeCanvas(512, 512, (g, w, h) => {
  let seed = 19790704;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

  // Heavy grimy gunmetal olive upper bulkheads
  const up = g.createLinearGradient(0, 0, 0, 290);
  up.addColorStop(0, '#232622');
  up.addColorStop(0.2, '#2f332e');
  up.addColorStop(0.82, '#262925');
  up.addColorStop(1, '#1d201c');
  g.fillStyle = up;
  g.fillRect(0, 0, w, 290);

  for (let i = 0; i < 4; i++) {
    const x = i * 128;
    g.fillStyle = (i % 2 === 0) ? 'rgba(180,190,170,0.03)' : 'rgba(0,0,0,0.07)';
    g.fillRect(x + 6, 18, 116, 256);
    // Horizontal weld seam
    g.fillStyle = 'rgba(10,12,10,0.68)';
    g.fillRect(x + 4, 148, 120, 4);
    g.fillStyle = 'rgba(130,136,120,0.14)';
    g.fillRect(x + 4, 152, 120, 2);
    // Vertical seam
    g.fillStyle = '#141714';
    g.fillRect(x, 0, 5, 290);
    g.fillStyle = 'rgba(125,132,116,0.12)';
    g.fillRect(x + 5, 18, 2, 256);

    // Heavy industrial rivets
    g.fillStyle = '#1b1e1a';
    for (const rx of [x + 14, x + 114]) {
      for (const ry of [28, 138, 162, 264]) {
        g.beginPath(); g.arc(rx, ry, 2.5, 0, Math.PI * 2); g.fill();
        g.fillStyle = 'rgba(165,172,155,0.22)';
        g.beginPath(); g.arc(rx - 0.8, ry - 0.8, 0.9, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#1b1e1a';
      }
    }

    // Rusted seam streaks dripping down from joints and rivets
    const rust1 = g.createLinearGradient(0, 148, 0, 286);
    rust1.addColorStop(0, 'rgba(112,56,22,0.42)');
    rust1.addColorStop(0.45, 'rgba(84,42,16,0.22)');
    rust1.addColorStop(1, 'rgba(60,30,12,0)');
    g.fillStyle = rust1;
    g.fillRect(x + 10, 152, 10, 130);
    g.fillRect(x + 108, 152, 9, 105);

    const rust2 = g.createLinearGradient(0, 16, 0, 148);
    rust2.addColorStop(0, 'rgba(92,46,18,0.34)');
    rust2.addColorStop(1, 'rgba(65,32,12,0)');
    g.fillStyle = rust2;
    g.fillRect(x + 36 + (i * 29) % 48, 16, 14, 118);
  }

  // Cornice shadow
  g.fillStyle = '#141613';
  g.fillRect(0, 0, w, 16);
  g.fillStyle = '#252924';
  g.fillRect(0, 16, w, 4);

  // Mid-height weathered hazard yellow rail / diagonal chevrons
  g.fillStyle = '#141613';
  g.fillRect(0, 284, w, 6);
  g.fillStyle = '#a88424';
  g.fillRect(0, 290, w, 14);
  g.fillStyle = '#1b1d19';
  for (let x = -32; x < w + 32; x += 32) {
    g.beginPath();
    g.moveTo(x, 304);
    g.lineTo(x + 14, 304);
    g.lineTo(x + 26, 290);
    g.lineTo(x + 12, 290);
    g.closePath();
    g.fill();
  }
  // Scuff/grime wash over hazard band so it reads weathered
  g.fillStyle = 'rgba(28,24,16,0.32)';
  g.fillRect(0, 290, w, 14);
  g.fillStyle = '#1a1d19';
  g.fillRect(0, 304, w, 12);

  // Lower dark oily gunmetal dado
  const low = g.createLinearGradient(0, 316, 0, 456);
  low.addColorStop(0, '#262925');
  low.addColorStop(0.55, '#1f221e');
  low.addColorStop(1, '#161916');
  g.fillStyle = low;
  g.fillRect(0, 316, w, 140);

  for (let i = 0; i < 4; i++) {
    const x = i * 128;
    g.fillStyle = '#111310';
    g.fillRect(x, 316, 5, 140);
    // Oil + rust splash near bottom
    const oil = g.createLinearGradient(0, 380, 0, 456);
    oil.addColorStop(0, 'rgba(60,34,14,0)');
    oil.addColorStop(1, 'rgba(48,26,10,0.48)');
    g.fillStyle = oil;
    g.fillRect(x + 6, 380, 122, 76);
  }
  for (let y = 344; y < 448; y += 26) {
    g.fillStyle = 'rgba(8,10,8,0.44)';
    g.fillRect(0, y, w, 2);
    g.fillStyle = 'rgba(110,118,102,0.08)';
    g.fillRect(0, y + 2, w, 1);
  }

  // Heavy kickplate with faded hazard yellow ticks
  g.fillStyle = '#121411';
  g.fillRect(0, 456, w, 56);
  g.fillStyle = '#242722';
  g.fillRect(0, 456, w, 4);
  g.fillStyle = '#8b6d1e';
  for (let x = 0; x < w; x += 32) {
    g.fillRect(x + 2, 488, 14, 8);
  }
  g.fillStyle = 'rgba(0,0,0,0.42)';
  g.fillRect(0, 494, w, 18);

  // Grimy oily mottling & paint chips
  for (let i = 0; i < 2800; i++) {
    const gx = Math.floor(rnd() * w);
    const gy = Math.floor(rnd() * h);
    const gs = rnd() < 0.78 ? 2 : 3;
    const r = rnd();
    g.fillStyle = r < 0.45 ? 'rgba(12,13,10,0.10)' : (r < 0.8 ? 'rgba(125,132,115,0.045)' : 'rgba(110,54,20,0.08)');
    g.fillRect(gx, gy, gs, gs);
  }
});

const wallBumpPaint = () => makeCanvas(512, 512, (g, w, h) => {
  g.fillStyle = '#888888';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#404040';
  g.fillRect(0, 0, w, 16);
  g.fillStyle = '#a8a8a8';
  g.fillRect(0, 290, w, 26);
  g.fillStyle = '#2c2c2c';
  g.fillRect(0, 284, w, 6);
  g.fillRect(0, 316, w, 4);
  for (let x = 0; x < w; x += 128) {
    g.fillStyle = '#262626';
    g.fillRect(x, 0, 5, h);
    g.fillStyle = '#383838';
    g.fillRect(x + 4, 148, 120, 4);
    g.fillStyle = '#c8c8c8';
    for (const rx of [x + 14, x + 114]) {
      for (const ry of [28, 138, 162, 264]) {
        g.beginPath(); g.arc(rx, ry, 2.3, 0, Math.PI * 2); g.fill();
      }
    }
  }
  for (let y = 344; y < 448; y += 26) {
    g.fillStyle = '#505050';
    g.fillRect(0, y, w, 2);
  }
  g.fillStyle = '#606060';
  g.fillRect(0, 456, w, 56);
});

const floorPaint = () => makeCanvas(256, 256, (g, w, h) => {
  g.fillStyle = '#1a1c1f';
  g.fillRect(0, 0, w, h);
  g.strokeStyle = '#2c3036';
  g.lineWidth = 6;
  for (let y = 12; y < h; y += 32) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(w, y);
    g.stroke();
  }
  g.strokeStyle = '#121316';
  g.lineWidth = 2;
  for (let x = 0; x < w; x += 48) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, h);
    g.stroke();
  }
  g.fillStyle = 'rgba(0,0,0,0.25)';
  g.fillRect(0, 180, w, 40);
});

const ceilPaint = () => makeCanvas(256, 256, (g, w, h) => {
  g.fillStyle = '#14171b';
  g.fillRect(0, 0, w, h);
  g.strokeStyle = '#0c0e11';
  g.lineWidth = 8;
  for (let i = 0; i <= 4; i++) {
    g.beginPath();
    g.moveTo(0, i * 64);
    g.lineTo(w, i * 64);
    g.stroke();
  }
});

const closetPaint = () => makeCanvas(256, 256, (g, w, h) => {
  g.fillStyle = '#2a3036';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#1e242a';
  g.fillRect(16, 16, w - 32, h - 32);
  g.strokeStyle = '#3e4650';
  g.strokeRect(16, 16, w - 32, h - 32);
});

let sharedWallTex, sharedIndWallTex, sharedWallBumpTex, sharedQuiltTex, sharedQuiltBumpTex, sharedFloorTex, sharedCeilTex, sharedClosetTex;

function repeatedMat(src, rx, ry, rough, metal) {
  const map = src.clone();
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(rx, ry);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const matOpts = { map, roughness: rough, metalness: metal };
  if ((src === sharedWallTex || src === sharedIndWallTex) && sharedWallBumpTex) {
    const bumpMap = sharedWallBumpTex.clone();
    bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
    bumpMap.repeat.set(rx, ry);
    matOpts.bumpMap = bumpMap;
    matOpts.bumpScale = 0.035;
  }
  return new THREE.MeshStandardMaterial(matOpts);
}

function box(w, h, d, x, y, z, material, cast) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.position.set(x, y, z);
  m.castShadow = !!cast;
  m.receiveShadow = true;
  addObj(m);
  return m;
}

const _semioticCache = {};
function makeSemioticTex(kind) {
  if (_semioticCache[kind]) return _semioticCache[kind];
  const tex = makeCanvas(128, 128, (g, w, h) => {
    const RED = '#b81d18';
    const WHT = '#f2ede0';
    const BLK = '#121316';
    const GRY = '#6e6a5c';
    const YEL = '#d68616';
    const BLU = '#1b47a8';

    g.fillStyle = WHT;
    g.fillRect(0, 0, w, h);

    function rrect(x, y, rw, rh, r, fill, stroke, lw) {
      g.beginPath();
      g.moveTo(x + r, y);
      g.lineTo(x + rw - r, y);
      g.quadraticCurveTo(x + rw, y, x + rw, y + r);
      g.lineTo(x + rw, y + rh - r);
      g.quadraticCurveTo(x + rw, y + rh, x + rw - r, y + rh);
      g.lineTo(x + r, y + rh);
      g.quadraticCurveTo(x, y + rh, x, y + rh - r);
      g.lineTo(x, y + r);
      g.quadraticCurveTo(x, y, x + r, y);
      g.closePath();
      if (fill) { g.fillStyle = fill; g.fill(); }
      if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 14; g.stroke(); }
    }

    if (kind === 'pressurized') {
      rrect(12, 12, w - 24, h - 24, 14, WHT, RED, 14);
    } else if (kind === 'gravity') {
      rrect(12, 12, w - 24, h - 24, 14, WHT, RED, 14);
      g.fillStyle = RED;
      g.beginPath(); g.arc(64, 38, 9, 0, Math.PI * 2); g.fill();
      rrect(55, 53, 18, 44, 7, RED);
    } else if (kind === 'cryo') {
      rrect(12, 12, w - 24, h - 24, 14, WHT, RED, 14);
      g.fillStyle = BLU;
      g.beginPath(); g.moveTo(34, 30); g.lineTo(94, 30); g.lineTo(64, 78); g.closePath(); g.fill();
      g.fillStyle = RED;
      g.fillRect(36, 86, 40, 12);
      g.beginPath(); g.arc(88, 92, 6, 0, Math.PI * 2); g.fill();
    } else if (kind === 'airlock') {
      rrect(12, 12, w - 24, h - 24, 14, WHT, RED, 14);
      g.fillStyle = BLK;
      g.beginPath(); g.moveTo(22, 22); g.lineTo(106, 22); g.lineTo(106, 106); g.closePath(); g.fill();
      g.strokeStyle = WHT; g.lineWidth = 4;
      g.beginPath(); g.moveTo(22, 22); g.lineTo(106, 106); g.stroke();
    } else if (kind === 'bulkhead') {
      rrect(12, 12, w - 24, h - 24, 14, WHT, RED, 14);
      g.fillStyle = BLK;
      g.fillRect(66, 22, 40, 84);
      g.fillStyle = RED;
      g.fillRect(46, 22, 24, 14);
      g.fillRect(46, 92, 24, 14);
      g.fillRect(62, 36, 10, 56);
    } else if (kind === 'nonPressurized') {
      rrect(12, 12, w - 24, h - 24, 14, BLK, RED, 14);
      g.fillStyle = WHT;
      g.fillRect(58, 0, 12, 22);
    } else if (kind === 'hazard') {
      g.fillStyle = WHT;
      g.fillRect(0, 0, w, h);
      g.fillStyle = RED;
      g.fillRect(10, 10, 32, 34);
      g.fillRect(86, 10, 32, 34);
      g.fillRect(10, 84, 32, 34);
      g.fillRect(86, 84, 32, 34);
      g.fillRect(36, 28, 56, 72);
    } else if (kind === 'astronic') {
      rrect(12, 12, w - 24, h - 24, 14, WHT, RED, 14);
      g.fillStyle = GRY;
      g.fillRect(59, 28, 10, 34);
      g.fillRect(47, 40, 34, 10);
      g.fillRect(32, 70, 64, 28);
      g.fillStyle = WHT;
      g.beginPath(); g.arc(46, 84, 5, 0, Math.PI * 2); g.fill();
    } else if (kind === 'lifeSupport') {
      rrect(12, 12, w - 24, h - 24, 14, WHT, RED, 14);
      g.fillStyle = GRY;
      g.fillRect(28, 30, 72, 16);
      g.fillRect(28, 82, 72, 16);
      g.fillRect(28, 30, 22, 68);
      g.fillRect(78, 30, 22, 68);
      g.fillStyle = WHT;
      g.fillRect(44, 52, 40, 24);
    } else if (kind === 'exhaust') {
      rrect(12, 12, w - 24, h - 24, 14, WHT, RED, 14);
      g.fillStyle = YEL;
      g.fillRect(58, 22, 12, 84);
      g.beginPath(); g.moveTo(40, 22); g.lineTo(52, 22); g.lineTo(52, 76); g.lineTo(24, 104); g.lineTo(24, 88); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(76, 22); g.lineTo(88, 22); g.lineTo(104, 88); g.lineTo(104, 104); g.lineTo(76, 76); g.closePath(); g.fill();
    } else if (kind === 'radiation') {
      rrect(12, 12, w - 24, h - 24, 14, WHT, RED, 14);
      g.fillStyle = YEL;
      g.beginPath(); g.moveTo(24, 24); g.lineTo(104, 24); g.lineTo(64, 64); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(24, 104); g.lineTo(104, 104); g.lineTo(64, 64); g.closePath(); g.fill();
      g.fillStyle = BLK;
      g.beginPath(); g.moveTo(24, 24); g.lineTo(24, 104); g.lineTo(64, 64); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(104, 24); g.lineTo(104, 104); g.lineTo(64, 64); g.closePath(); g.fill();
      g.strokeStyle = WHT; g.lineWidth = 5;
      g.beginPath(); g.moveTo(22, 22); g.lineTo(106, 106); g.moveTo(106, 22); g.lineTo(22, 106); g.stroke();
    }
  });
  _semioticCache[kind] = tex;
  return tex;
}

let _doorMats = null;
function _getNostromoDoorMats() {
  if (_doorMats) return _doorMats;
  const padTex = makeCanvas(256, 256, (g, w, h) => {
    g.fillStyle = '#aba79a';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#7e7b70';
    g.lineWidth = 4;
    g.strokeRect(6, 6, w - 12, h - 12);
    g.strokeStyle = '#8b877c';
    g.lineWidth = 2;
    for (let i = 1; i < 4; i++) {
      g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke();
      g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke();
    }
    g.fillStyle = '#605e56';
    for (const rx of [16, w - 16]) {
      for (const ry of [16, h - 16]) {
        g.beginPath(); g.arc(rx, ry, 4, 0, Math.PI * 2); g.fill();
      }
    }
  });
  const ventTex = makeCanvas(128, 128, (g, w, h) => {
    g.fillStyle = '#15181c';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#495058';
    g.lineWidth = 8;
    g.beginPath(); g.arc(w / 2, h / 2, w * 0.44, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#090b0d';
    for (let y = 26; y <= 102; y += 14) {
      g.fillRect(26, y, 76, 7);
    }
  });
  const irisTex = makeCanvas(128, 128, (g, w, h) => {
    g.fillStyle = '#333940';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#1a1e23';
    g.lineWidth = 4;
    for (let i = 0; i < 12; i++) {
      g.beginPath(); g.moveTo(0, i * 11); g.lineTo(w, i * 11 + 8); g.stroke();
    }
  });
  _doorMats = {
    frame: new THREE.MeshStandardMaterial({ color: 0x1c2127, metalness: 0.70, roughness: 0.36 }),
    steel: new THREE.MeshStandardMaterial({ color: 0x525b64, metalness: 0.78, roughness: 0.28 }),
    pad: new THREE.MeshStandardMaterial({ map: padTex, roughness: 0.68, metalness: 0.14 }),
    vent: new THREE.MeshStandardMaterial({ map: ventTex, roughness: 0.55, metalness: 0.55 }),
    irisBlade: new THREE.MeshStandardMaterial({ map: irisTex, metalness: 0.74, roughness: 0.34 }),
    ledRed: new THREE.MeshStandardMaterial({ color: 0x2a0808, emissive: 0xff2b20, emissiveIntensity: 1.5 }),
    ledAmber: new THREE.MeshStandardMaterial({ color: 0x2a1a05, emissive: 0xff9a2a, emissiveIntensity: 1.4 }),
    ledCyan: new THREE.MeshStandardMaterial({ color: 0x06242a, emissive: 0x4ef0ff, emissiveIntensity: 1.3 }),
    semiotic: {}
  };
  return _doorMats;
}

function _getSemioticMat(kind) {
  const mats = _getNostromoDoorMats();
  if (!mats.semiotic[kind]) {
    mats.semiotic[kind] = new THREE.MeshStandardMaterial({
      map: makeSemioticTex(kind),
      roughness: 0.45,
      metalness: 0.12
    });
  }
  return mats.semiotic[kind];
}

function dressNostromoDoor(mesh, w, h, d, opts) {
  if (!mesh) return;
  const o = opts || {};
  const axis = o.axis || 'z';
  const mats = _getNostromoDoorMats();
  const icons = o.icons || ['bulkhead', 'pressurized'];
  const ledMat = o.led === 'cyan' ? mats.ledCyan : o.led === 'amber' ? mats.ledAmber : mats.ledRed;

  function place(geom, mat, u, v, n, rx, ry, rz) {
    const m = new THREE.Mesh(geom, mat);
    if (axis === 'z') {
      m.position.set(u, v, n);
    } else {
      m.position.set(n, v, u);
      m.rotation.y = Math.PI / 2;
    }
    if (rx) m.rotation.x += rx;
    if (ry) m.rotation.y += ry;
    if (rz) m.rotation.z += rz;
    m.castShadow = true;
    m.receiveShadow = true;
    mesh.add(m);
    return m;
  }

  const faceN = d / 2 + 0.012;
  const railW = Math.max(0.08, w * 0.07);
  place(new THREE.BoxGeometry(railW, h * 0.96, 0.03), mats.frame, -w / 2 + railW / 2, 0, 0);
  place(new THREE.BoxGeometry(railW, h * 0.96, 0.03), mats.frame, w / 2 - railW / 2, 0, 0);
  place(new THREE.BoxGeometry(w * 0.96, 0.09, 0.03), mats.frame, 0, h / 2 - 0.045, 0);
  place(new THREE.BoxGeometry(w * 0.96, 0.09, 0.03), mats.frame, 0, -h / 2 + 0.045, 0);

  for (const s of [-1, 1]) {
    const zOff = s * faceN;
    if (o.iris) {
      const radius = Math.min(w, h) * 0.34;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.055, 10, 24), mats.frame);
      if (axis === 'z') ring.position.set(0, 0.04, zOff);
      else { ring.position.set(zOff, 0.04, 0); ring.rotation.y = Math.PI / 2; }
      mesh.add(ring);

      const bladeCount = 8;
      for (let i = 0; i < bladeCount; i++) {
        const ang = (i / bladeCount) * Math.PI * 2;
        const blade = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.96, radius * 0.44, 0.014), mats.irisBlade);
        const bx = Math.cos(ang) * radius * 0.42;
        const by = 0.04 + Math.sin(ang) * radius * 0.42;
        const bz = zOff + (i % 2 === 0 ? 0.004 : -0.004) * s;
        if (axis === 'z') {
          blade.position.set(bx, by, bz);
          blade.rotation.z = ang + 0.48;
        } else {
          blade.position.set(bz, by, bx);
          blade.rotation.y = Math.PI / 2;
          blade.rotation.z = ang + 0.48;
        }
        mesh.add(blade);
      }
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.22, radius * 0.25, 0.035, 16), mats.steel);
      if (axis === 'z') { hub.rotation.x = Math.PI / 2; hub.position.set(0, 0.04, zOff + 0.01 * s); }
      else { hub.rotation.z = Math.PI / 2; hub.position.set(zOff + 0.01 * s, 0.04, 0); }
      mesh.add(hub);

      for (let i = 0; i < 4; i++) {
        const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
        place(new THREE.BoxGeometry(0.14, 0.06, 0.03), mats.steel, Math.cos(ang) * (radius + 0.04), 0.04 + Math.sin(ang) * (radius + 0.04), zOff + 0.01 * s, 0, 0, ang);
      }
      place(new THREE.BoxGeometry(w * 0.72, h * 0.14, 0.018), mats.pad, 0, h * 0.36, zOff);
      place(new THREE.BoxGeometry(w * 0.72, h * 0.14, 0.018), mats.pad, 0, -h * 0.36, zOff);
    } else if (o.keepCenterClear) {
      place(new THREE.BoxGeometry(w * 0.74, h * 0.28, 0.018), mats.pad, 0, -h * 0.28, zOff);
      place(new THREE.BoxGeometry(w * 0.80, 0.06, 0.028), mats.steel, 0, -h * 0.08, zOff);
    } else {
      place(new THREE.BoxGeometry(w * 0.74, h * 0.32, 0.018), mats.pad, 0, h * 0.22, zOff);
      place(new THREE.BoxGeometry(w * 0.74, h * 0.32, 0.018), mats.pad, 0, -h * 0.24, zOff);
      place(new THREE.BoxGeometry(w * 0.84, 0.08, 0.032), mats.steel, 0, -0.02, zOff);
      place(new THREE.BoxGeometry(0.12, 0.14, 0.04), mats.frame, -w * 0.34, -0.02, zOff);
      place(new THREE.BoxGeometry(0.12, 0.14, 0.04), mats.frame, w * 0.34, -0.02, zOff);
    }

    const ventY = o.iris ? -h * 0.36 : -h * 0.37;
    for (const vx of [-w * 0.30, w * 0.30]) {
      const vent = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.018, 16), mats.vent);
      if (axis === 'z') { vent.rotation.x = Math.PI / 2; vent.position.set(vx, ventY, zOff + 0.008 * s); }
      else { vent.rotation.z = Math.PI / 2; vent.position.set(zOff + 0.008 * s, ventY, vx); }
      mesh.add(vent);
    }

    place(new THREE.BoxGeometry(0.05, 0.025, 0.02), ledMat, w * 0.36, 0.08, zOff + 0.014 * s);

    const iconSize = Math.min(0.20, w * 0.14);
    const iconY = o.iris ? h * 0.36 : o.keepCenterClear ? -h * 0.28 : h * 0.22;
    const totalW = icons.length * (iconSize + 0.03) - 0.03;
    icons.forEach((kind, idx) => {
      const ix = -totalW / 2 + iconSize / 2 + idx * (iconSize + 0.03);
      place(new THREE.BoxGeometry(iconSize + 0.02, iconSize + 0.02, 0.012), mats.frame, ix, iconY, zOff + 0.008 * s);
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(iconSize, iconSize), _getSemioticMat(kind));
      if (axis === 'z') {
        plane.position.set(ix, iconY, zOff + 0.016 * s);
        if (s < 0) plane.rotation.y = Math.PI;
      } else {
        plane.position.set(zOff + 0.016 * s, iconY, ix);
        plane.rotation.y = s > 0 ? Math.PI / 2 : -Math.PI / 2;
      }
      mesh.add(plane);
    });
  }
}

function dressBridgeDoor(group, opts) {
  if (!group) return;
  const o = opts || {};
  const mats = _getNostromoDoorMats();
  const icons = o.icons || ['astronic', 'pressurized', 'bulkhead'];
  for (const s of [-1, 1]) {
    const nx = s * 0.062;
    const lowPad = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.72, 0.72), mats.pad);
    lowPad.position.set(nx, -0.65, 0);
    group.add(lowPad);
    const lockBar = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.07, 1.34), mats.steel);
    lockBar.position.set(nx, -0.20, 0);
    group.add(lockBar);
    for (const vz of [-0.52, 0.52]) {
      const vent = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.018, 16), mats.vent);
      vent.rotation.z = Math.PI / 2;
      vent.position.set(nx + 0.008 * s, -0.92, vz);
      group.add(vent);
    }
    const iconSize = 0.18;
    const totalW = icons.length * (iconSize + 0.03) - 0.03;
    icons.forEach((kind, idx) => {
      const iz = -totalW / 2 + iconSize / 2 + idx * (iconSize + 0.03);
      const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.012, iconSize + 0.02, iconSize + 0.02), mats.frame);
      bezel.position.set(nx + 0.01 * s, -0.65, iz);
      group.add(bezel);
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(iconSize, iconSize), _getSemioticMat(kind));
      plane.position.set(nx + 0.018 * s, -0.65, iz);
      plane.rotation.y = s > 0 ? Math.PI / 2 : -Math.PI / 2;
      group.add(plane);
    });
  }
}

function canExit() {
  return messSceneState === 'done';
}

function inside(x, z) {
  if (survivorActive) return survInside(x, z);

  if (level3Active) {
    const inElev2 = x >= -20.3 + R && x <= -18.0 - R && z >= 21.7 + R && z <= 23.9 - R;
    const inDoorGap = x >= -20.6 && x <= -19.8 && z >= 21.8 + R && z <= 23.8 - R;
    const inPlatform = x >= -32.0 + R && x <= -20.3 && z >= 16.8 + R && z <= 28.8 - R;
    const onBench1 = x > -26.8 - R && x < -24.2 + R && z > 17.6 - R && z < 18.3 + R;
    const onBench2 = x > -26.8 - R && x < -24.2 + R && z > 27.3 - R && z < 28.0 + R;
    const onJoeCase = x > -28.65 - R && x < -27.35 + R && z > 27.45 - R && z < 28.7 + R;
    const onL3Gen = x > -22.35 - R && x < -20.85 + R && z > 16.9 - R && z < 18.4 + R;
    const onL3MaintLocker = x > -22.05 - R && x < -21.15 + R && z > 27.95 - R && z < 28.8 + R;
    const onPillar1 = Math.hypot(x + 29.8, z - 18.4) < 0.34 + R;
    const onPillar2 = Math.hypot(x + 29.8, z - 27.2) < 0.34 + R;
    const onLeverBox = Math.hypot(x + 31.72, z - 18.6) < 0.2 + R;
    const trainReady = trainState === 'arrived' && subwayDoorOpen > 0.75 && l3TrainStep !== 'departing' && l3TrainStep !== 'arrived4';
    const inDepartingCar = l3TrainStep === 'departing' && x >= -35.0 + R && x <= -32.4 - R && z >= 18.3 + R + trainOffsetZ && z <= 27.7 - R + trainOffsetZ;
    const inSubwayDoor = trainReady && x >= -32.7 && x <= -31.6 && z >= 21.6 + R && z <= 24.0 - R;
    const inSubwayCar = trainReady && x >= -35.0 + R && x <= -32.4 - R && z >= 18.3 + R && z <= 27.7 - R;
    const inSubwayCar4 = l3TrainStep === 'arrived4' && x >= -35.0 + R && x <= -32.4 - R && z >= -91.7 + R && z <= -82.3 - R;
    const inL4Door = l3TrainStep === 'arrived4' && subwayDoorOpen > 0.75 && x >= -32.7 && x <= -31.6 && z >= -88.4 + R && z <= -86.0 - R;
    const inL4Vestibule = level4Active && x >= -32.0 + R && x <= -25.0 && z >= -92.0 + R && z <= -82.0 - R;
    const inL4Arch = level4Active && l4MuthurDoorLift > 0.85 && x >= -25.2 && x <= -24.5 && z >= -88.2 + R && z <= -85.8 - R;
    const onL4Desk = x > -19.15 - R && x < -17.85 + R && z > -87.75 - R && z < -86.25 + R;
    const inL4Mainframe = level4Active && x >= -24.8 + R && x <= -14.0 - R && z >= -92.5 + R && z <= -81.5 - R && !onL4Desk;
    const inL4EvaAirlock = level4Active && l4EvaLift > 0.5 && x >= -20.4 + R && x <= -18.4 - R && z >= -82.2 && z <= -78.5;
    const inL4Spacewalk = level4Active && l4EvaLift > 0.5 && x >= -20.4 + R && x <= -18.4 - R && z >= -79.2 && z <= -65.6;
    const onL4Canister = [[-21.4, -64.8], [-21.4, -63.2], [-17.4, -64.8], [-17.4, -63.2]].some(([cx, cz]) => Math.hypot(x - cx, z - cz) < 0.28 + R);
    const onL4SdPedestal = Math.hypot(x + 19.4, z + 62.4) < 0.28 + R;
    const inL4ReactorPlat = level4Active && l4EvaLift > 0.5 && x >= -22.3 + R && x <= -16.5 - R && z >= -66.4 && z <= -61.9 - R && !onL4Canister && !onL4SdPedestal;
    const onMazeEgg = level4Active && l4MazeEggs.some(e => !e.burned && Math.hypot(x - e.x, z - e.z) < 0.42 + R);
    const inL4ExitDoor = level4Active && l4ExitLift > 0.85 && x >= -14.3 && x <= -13.4 && z >= -88.0 + R && z <= -86.0 - R;
    const inL4Airlock = level4Active && l4ExitLift > 0.85 && x >= -13.82 + R && x <= -1.68 - R && z >= -92.5 + R && z <= -81.5 - R && !onMazeEgg;
    const inL4BayDoor = level4Active && l4BayDoorLift > 0.85 && x >= -2.1 && x <= -0.7 && z >= -88.2 + R && z <= -85.8 - R;
    // Hangar around the exterior hull. The centerline at the egg-room door is the cabin, not this bay.
    const inL5Hull = x > -1.75 && x < L5_DOCK_X + 10.8 && z > -92.85 && z < -81.15;
    const inL5DoorGap = z > -88.35 && z < -85.65 && x > -2.2 && x < L5_DOCK_X - 2.2;
    const inL5Bay = level4Active && l4BayDoorLift > 0.85 && x >= -1.5 + R && x <= L5_BAY_SHIFT_X + 4.5 - R && z >= -94.5 + R && z <= -79.5 - R && (!inL5Hull || inL5DoorGap);
    const lx = x - l5ShuttleOffsetX;
    const inL5ShuttleDoor = level5Active && l5ShuttleDoorOpen > 0.75 && lx >= -4.1 && lx <= -3.0 && z >= -88.2 + R && z <= -85.8 - R;
    const onL5Console = lx > 1.65 - R && lx < 2.65 + R && z > -88.0 - R && z < -86.0 + R;
    const onL5Chair = lx > 0.22 - R && lx < 0.78 + R && z > -87.32 - R && z < -86.68 + R;
    const onL5Cryo = lx > -1.97 - R && lx < 1.07 + R && z > -85.35 - R && z < -84.4;
    const onL5Lever = lx > -3.1 - R && lx < -2.3 + R && z > -85.4 - R && z < -84.4;
    const inL5Shuttle = level5Active && lx >= -3.5 + R && lx <= 2.8 - R && z >= -89.6 + R && z <= -84.4 - R && !onL5Console && !onL5Cryo && !onL5Lever && !onL5Chair;
    const inL5Locker = level5Active && ((l5LockerOpen && z <= -89.1) || (!l5LockerOpen && player.pos.z < -89.8 && z <= -89.85)) && lx >= -0.7 + R && lx <= 0.7 - R && z >= -90.9 + R;
    return inElev2 || inDoorGap || (inPlatform && !onBench1 && !onBench2 && !onJoeCase && !onL3Gen && !onL3MaintLocker && !onPillar1 && !onPillar2 && !onLeverBox) || inSubwayDoor || inSubwayCar || inDepartingCar || inSubwayCar4 || inL4Door || inL4Vestibule || inL4Arch || inL4Mainframe || inL4EvaAirlock || inL4Spacewalk || inL4ReactorPlat || inL4ExitDoor || inL4Airlock || inL4BayDoor || inL5Bay || inL5ShuttleDoor || inL5Shuttle || inL5Locker;
  }
  if (upperActive) {
    if (z < BAY_END + R) return Math.abs(x) <= 0.85 && z >= BAY_END - 2.15;
    if (z < -12.5 + R) {
      if (z > -12.5 - R && engDoorLift > 0.85 && Math.abs(x) <= 0.80 - R) return true;
      return Math.abs(x) <= 1.5 - R && z <= -12.5 - R;
    }
    if (z <= UPPER_Z_FAR - R) {
      if (x < -7.5 + R || x > 5.7 - R) return false;
      if (Math.hypot(x, z + 6.3) < 1.55 + R) return false;
      for (const [cx, cz] of [[2.3, -9.2], [2.3, -3.4], [-2.3, -9.2], [-2.3, -3.4]]) {
        if (Math.hypot(x - cx, z - cz) < 0.68 + R) return false;
      }
      if (x > -6.9 - R && x < -4.3 + R && z > -10.2 - R && z < -7.8 + R) return false;
      if (x > -6.9 - R && x < -4.3 + R && z > -4.8 - R && z < -2.4 + R) return false;
      return true;
    }
    if (z <= UPPER_Z_FAR + R + 0.12) {
      return upperExitLift > 0.85 && Math.abs(x - UPPER_EXIT_X) <= 0.76 - R;
    }
    const inTunnel = x >= UPPER_EXIT_X - 1.2 + R && x <= UPPER_EXIT_X + 1.2 - R && z <= TUNNEL_END_Z - R;
    const inRightPath = z >= 21.6 + R && z <= TUNNEL_END_Z - R && x >= -20.3 + R && x <= UPPER_EXIT_X + 1.2 - R;
    return inTunnel || inRightPath;
  }
  if ((!bridgeVisited || !ashVisited || !ashInterrogated || !cargoDoorOpen) && z < AIR_END + R + 0.08) return false;
  if (!doomedRunWho && (parkerChaseState === 'chasing' || lambertChaseState === 'running') && z < AIR_END + R) return false;
  if (z < AIR_END - R) {
    if (baySealed && z > AIR_END - R - 0.14) return false;
    if (Math.abs(x) > BAY_HALF_W - R) return false;
    if (z < BAY_END + R) return false;
    for (const ob of bayObstacles) {
      if (x > ob.x0 - R && x < ob.x1 + R && z > ob.z0 - R && z < ob.z1 + R) return false;
    }
    if (bayCraftGateLift < 0.85 && x > -2.22 - R && x < -1.98 + R && z > -6.90 - R && z < -5.50 + R) return false;
    if (!inPowerLoader && loaderObstacle && x > loaderObstacle.x0 - R && x < loaderObstacle.x1 + R && z > loaderObstacle.z0 - R && z < loaderObstacle.z1 + R) return false;
    return true;
  }
  if (x > 6.2 - R && z >= 15.5 && z <= 32.5) {
    if (x <= 6.36 + R) return lvInnerDoorLift > 0.85 && z >= 22.9 + R && z <= 24.7 - R;
    if (x <= 12.2 - R) return z >= 21.2 + R && z <= 26.4 - R;
    // Block player from stepping out through the outer hatch during Kane's EVA spacewalk (watch via Kane Cam)
    if (x <= 16.5) return false;
    if (x > 40.0 - R || z < 15.5 + R || z > 32.5 - R) return false;
    if (Math.hypot(x - 18.0, z - 17.5) < 1.35 + R) return false;
    if (Math.hypot(x - 34.5, z - 23.8) < 0.75 + R) return false;
    return true;
  }
  if (x <= -6.2 + R && z >= 20.5 && z <= 27.1) {
    if (x >= -6.36 - R) return l1InfirmaryDoorLift > 0.85 && z >= 22.9 + R && z <= 24.7 - R;
    if (x < -12.6 + R || z < 20.5 + R || z > 27.1 - R) return false;
    if (x > -10.8 - R && x < -8.4 + R && z > 23.3 - R && z < 24.3 + R) return false;
    if (x > -11.9 - R && x < -10.9 + R && z > 23.2 - R && z < 24.4 + R) return false;
    if (Math.hypot(x + 9.4, z - 22.8) < 0.35 + R) return false;
    if (Math.hypot(x + 9.8, z - 24.8) < 0.35 + R) return false;
    return true;
  }
  if (z > Z_BACK - R) {
    if (z < Z_BACK + 0.16 + R) return messDoorLift > 0.85 && Math.abs(x) <= 0.75 - R;
    if (z > 29.8 - R || Math.abs(x) > 6.2 - R) return false;
    if (Math.abs(x) + Math.abs(z - 23.57) > 9.65) return false;
    if (Math.hypot(x, z - 23.8) < 0.98 + R) return false;
    if (x > 1.09 - R && x < 3.61 + R && z < 18.65 + R) return false;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      if (Math.hypot(x - Math.cos(a) * 2.65, z - (23.8 + Math.sin(a) * 2.65)) < 0.78 + R) return false;
    }
    return true;
  }
  if (x >= 6.1 + R && x <= 15.8 - R && z >= -2.5 + R && z <= 7.6 - R) {
    if (x < 6.85 + R && z > 0.0 - R && z < 5.8 + R) return false;
    if (x > 15.05 - R && z > 0.0 - R && z < 5.8 + R) return false;
    if (Math.hypot(x - 10.95, z - 5.85) < 0.44 + R) return false;
    if (Math.hypot(x - 10.95, z - 6.72) < 0.48 + R) return false;
    if (Math.hypot(x - 12.65, z - 5.45) < 0.44 + R) return false;
    if (Math.hypot(x - 12.90, z - 6.32) < 0.48 + R) return false;
    return true;
  }
  if (z < Z_FACE + R) {
    if (z > -R) {
      if (exitLift < 0.92 || baySealed) return false;
      return Math.abs(x) <= 0.62 - R;
    }
    if (x > HALL_HALF_W - R) {
      const inBridgeHall = x <= 6.1 - 0.12 - R && z >= -2.3 + R && z <= -0.7 - R;
      const inBridgeDoor = x > 6.1 - 0.12 - R && x < 6.1 + R && bridgeDoorLift > 0.85 && z >= -2.3 + R && z <= -0.7 - R;
      const inBridgeRoom = x >= 6.1 + R && x <= 15.8 - R && z >= -2.5 + R && z <= 7.6 - R;
      if (!inBridgeHall && !inBridgeDoor && !inBridgeRoom) return false;
      if (inBridgeRoom) {
        if (x < 6.85 + R && z > 0.0 - R && z < 5.8 + R) return false;
        if (x > 15.05 - R && z > 0.0 - R && z < 5.8 + R) return false;
        if (Math.hypot(x - 10.95, z - 5.85) < 0.44 + R) return false;
        if (Math.hypot(x - 10.95, z - 6.72) < 0.48 + R) return false;
        if (Math.hypot(x - 12.65, z - 5.45) < 0.44 + R) return false;
        if (Math.hypot(x - 12.90, z - 6.32) < 0.48 + R) return false;
      }
      return true;
    }
    if (x < -HALL_HALF_W + R) {
      const inSciHall = x >= -6.1 + 0.12 + R && z >= -3.0 + R && z <= -1.4 - R;
      const inSciDoor = x < -6.1 + 0.12 + R && x > -6.1 - R && ashDoorLift > 0.85 && z >= -3.0 + R && z <= -1.4 - R;
      const onSciCounter = x < -11.31 + R && z > -4.3 - R && z < -0.1 + R;
      const inSciRoom = x >= -12.41 + R && x <= -6.1 - R && z >= -5.5 + R && z <= 1.1 - R && !onSciCounter;
      return inSciHall || inSciDoor || inSciRoom;
    }
    return Math.abs(x) <= HALL_HALF_W - R;
  }
  // Level 1 Mess Hall (z in [Z_FACE + R, Z_BACK - R], x in [-4.8, 4.8])
  if (Math.abs(x) > 4.8 - R) return false;
  if (x > -1.5 - R && x < 1.5 + R && z > 8.0 - R && z < 9.3 + R) return false;
  if (x > 3.9 - R && z > 6.35 - R && z < 10.95 + R) return false;
  for (const [cx, cz] of [[0.8, 7.6], [-0.8, 7.6], [-0.8, 9.7], [0.8, 9.7], [-1.95, 8.65], [1.95, 8.65]]) {
    if (Math.hypot(x - cx, z - cz) < 0.24 + R) return false;
  }
  return true;
}

function planDoors() {
  return [];
}

function numberTex(label) {
  return makeCanvas(256, 128, (g, w, h) => {
    g.fillStyle = '#000';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff';
    g.font = '600 22px ui-monospace, monospace';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('HATCH', w / 2, 28);
    g.font = '700 72px ui-monospace, monospace';
    g.fillText(label, w / 2, 84);
  });
}

function buildDoor(door) {
  const side = door.side;
  const hingeZ = door.z - DW / 2;
  const pivot = new THREE.Group();
  pivot.position.set(side * HALL_HALF_W, 0, hingeZ);
  addObj(pivot);

  const face = new THREE.MeshStandardMaterial({ color: 0x2a3036, metalness: 0.55, roughness: 0.42 });
  const edge = new THREE.MeshStandardMaterial({ color: 0x1a1e22, metalness: 0.4, roughness: 0.55 });
  const panel = new THREE.Mesh(new THREE.BoxGeometry(0.07, DOOR_H, DW), [face, face, edge, edge, edge, edge]);
  panel.position.set(0, DOOR_H / 2, DW / 2);
  panel.castShadow = true;
  panel.receiveShadow = true;
  pivot.add(panel);

  const plateMat = new THREE.MeshStandardMaterial({
    color: 0x000000,
    emissive: 0xffb040,
    emissiveMap: numberTex(door.label),
    emissiveIntensity: 0.95,
    roughness: 0.4
  });
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.18), plateMat);
  plate.position.set(-side * 0.045, 1.15, DW / 2);
  plate.rotation.y = -side * Math.PI / 2;
  pivot.add(plate);

  const hit = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, DOOR_H, DW + 0.08),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })
  );
  hit.position.set(-side * 0.22, DOOR_H / 2, DW / 2);
  hit.layers.set(1);
  hit.userData.kind = 'hatch';
  hit.userData.door = door;
  pivot.add(hit);

  const ledMat = new THREE.MeshStandardMaterial({
    color: 0x140000, emissive: 0xff2a2a, emissiveIntensity: 1.3, roughness: 0.4
  });
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), ledMat);
  led.position.set(side * (HALL_HALF_W - 0.03), DOOR_H + 0.1, door.z);
  addObj(led);

  door.pivot = pivot;
  door.panel = panel;
  door.led = led;
  door.angle = 0;
  door.target = 0;
  door.opened = false;
  interactables.push(hit);
}

function buildCloset(door) {
  const side = door.side;
  const z = door.z;
  const xInner = side * HALL_HALF_W;
  const xOuter = side * (HALL_HALF_W + CLOSET_D);
  const midX = (xInner + xOuter) / 2;
  const mat = repeatedMat(sharedClosetTex, 1.2, 1.4, 0.86, 0.08);
  mat.side = THREE.DoubleSide;
  box(0.08, HALL_H, GAP, xOuter - side * 0.04, HALL_H / 2, z, mat, false);
  box(CLOSET_D, HALL_H, 0.06, midX, HALL_H / 2, z - GAP / 2, mat, false);
  box(CLOSET_D, HALL_H, 0.06, midX, HALL_H / 2, z + GAP / 2, mat, false);
  box(CLOSET_D, 0.08, GAP, midX, HALL_H, z, mat, false);

  const light = new THREE.PointLight(door.alien ? 0xff4a3a : 0xd5e2ff, 0, 4.2, 2);
  light.position.set(midX, 2.15, z);
  addObj(light);
  door.roomLight = light;

  if (door.alien) return;
  buildRobot(door);
  const propX = xOuter - side * 0.38;
  const n = Number(door.label);
  const propMat = new THREE.MeshStandardMaterial({ color: n % 2 ? 0x4a4034 : 0x2e3438, roughness: 0.8, metalness: 0.15 });
  if (n % 2 === 0) {
    box(0.42, 0.32, 0.36, propX, 0.16, z, propMat, true);
  } else {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.3, 8), propMat);
    pipe.position.set(propX, 1.7, z);
    pipe.rotation.z = Math.PI / 2;
    pipe.castShadow = true;
    addObj(pipe);
  }
}

function buildSideWall(side, doorList) {
  const zs = doorList.filter((d) => d.side === side).map((d) => d.z).sort((a, b) => a - b);
  const x = side * (HALL_HALF_W + WALL_T / 2);
  let cursor = -0.2;
  function segment(z0, z1) {
    if (z1 - z0 < 0.08) return;
    const len = z1 - z0;
    box(WALL_T, HALL_H, len, x, HALL_H / 2, (z0 + z1) / 2, repeatedMat(sharedWallTex, len / 1.35, HALL_H / 1.35, 0.82, 0.16), false);
  }
  for (const z of zs) {
    segment(cursor, z - GAP / 2);
    const lintelH = HALL_H - DOOR_H;
    box(WALL_T, lintelH, GAP, x, DOOR_H + lintelH / 2, z, repeatedMat(sharedWallTex, 1, 1, 0.82, 0.16), false);
    const jambMat = new THREE.MeshStandardMaterial({ color: 0x23282d, metalness: 0.45, roughness: 0.5 });
    box(0.1, DOOR_H, 0.08, side * (HALL_HALF_W - 0.01), DOOR_H / 2, z - GAP / 2, jambMat, true);
    box(0.1, DOOR_H, 0.08, side * (HALL_HALF_W - 0.01), DOOR_H / 2, z + GAP / 2, jambMat, true);
    cursor = z + GAP / 2;
  }
  segment(cursor, Z_BACK);
}

function buildExit() {
  const jamb = new THREE.MeshStandardMaterial({ color: 0x2a241c, metalness: 0.4, roughness: 0.55 });
  const wallMat = repeatedMat(sharedWallTex, 2, 2, 0.8, 0.2);
  const gapW = 1.28;
  const mhWallH = 4.2;
  const wingW = 4.8 - gapW / 2;
  box(wingW, mhWallH, WALL_T, -(gapW / 2 + wingW / 2), mhWallH / 2, 0, wallMat, true);
  box(wingW, mhWallH, WALL_T, (gapW / 2 + wingW / 2), mhWallH / 2, 0, wallMat, true);
  box(gapW, mhWallH - 2.22, WALL_T, 0, 2.22 + (mhWallH - 2.22) / 2, 0, wallMat, true);
  box(0.08, 2.22, 0.1, -gapW / 2, 1.11, 0.08, jamb, true);
  box(0.08, 2.22, 0.1, gapW / 2, 1.11, 0.08, jamb, true);

  const tex = makeDoorSignTex('EXIT', '#c94a38', { w: 512, h: 256, sub: 'EMERGENCY EGRESS // DECK C', text: '#f6ebd2' });
  exitSignMat = new THREE.MeshStandardMaterial({
    color: 0x000000,
    emissive: 0xff2a2a,
    emissiveMap: tex,
    emissiveIntensity: 1.35,
    roughness: 0.35
  });
  const exitDoorMat = new THREE.MeshStandardMaterial({ color: 0x2e312a, metalness: 0.52, roughness: 0.44 });
  const exitDoor = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.18, 0.08), exitDoorMat);
  exitDoor.position.set(0, 0.02 + 1.09, 0.12);
  exitDoor.castShadow = true;
  exitDoor.receiveShadow = true;
  exitDoor.userData.kind = 'exit';
  addObj(exitDoor);
  interactables.push(exitDoor);
  exitDoorMesh = exitDoor;
  dressNostromoDoor(exitDoorMesh, 1.2, 2.18, 0.08, { axis: 'z', icons: ['bulkhead', 'hazard'], led: 'red' });

  const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.28), exitSignMat);
  sign.position.set(0, 2.48, 0.2);
  addObj(sign);

  exitGlow = new THREE.PointLight(0xff2218, 0.7, 8, 2);
  exitGlow.position.set(0, 2.35, 0.55);
  addObj(exitGlow);

  // Small framed crew portraits flanking the Mess Hall EXIT door
  const portraitFrameMat = new THREE.MeshStandardMaterial({ color: 0x1a1e22, metalness: 0.62, roughness: 0.36 });
  const portraitSpecs = [
    { name: 'DALLAS',  x: -3.75, suit: '#4a5046', collar: '#685842', skin: '#c9a68c', hair: '#3a281d', iris: '#4a5a4e', beard: true, messyHair: true },
    { name: 'KANE',    x: -2.90, suit: '#cfc8b6', collar: '#8a8270', skin: '#d2bea9', hair: '#432e21', iris: '#4e6268', wavyHair: true, straps: true },
    { name: 'RIPLEY',  x: -2.05, suit: '#7f857b', collar: '#5e645b', skin: '#d4b49c', hair: '#261d18', iris: '#4b3b2c', longHair: true },
    { name: 'LAMBERT', x: -1.20, suit: '#5a635b', collar: '#454e49', skin: '#dec0a8', hair: '#62442c', hairHi: '#7c5c3e', iris: '#465864', featheredHair: true, straps: true },
    { name: 'PARKER',  x:  1.20, suit: '#625d49', collar: '#484434', skin: '#5c3b28', hair: '#161210', iris: '#2a1c14', headband: '#35523b', mustache: true, broad: true },
    { name: 'BRETT',   x:  2.05, suit: '#255c8a', collar: '#a8342e', skin: '#c8a68b', hair: '#2f2824', iris: '#483b32', truckerCap: true, hawaii: true, kerchief: true, stubble: true },
    { name: 'ASH',     x:  2.90, suit: '#bfd5e4', collar: '#f4f7fa', skin: '#d8c4b4', hair: '#4b382c', iris: '#3b4d5a', sidePart: true, wyPin: true },
    { name: 'JONESY',  x:  3.75, isCat: true }
  ];
  const frameZ = WALL_T / 2 + 0.018;
  for (const ps of portraitSpecs) {
    const tex = makeCanvas(160, 208, (g, w, h) => {
      // Matte photo backdrop with warm/steel rim gradient
      g.fillStyle = '#0f1215';
      g.fillRect(0, 0, w, h);
      const grad = g.createRadialGradient(w * 0.44, h * 0.34, 10, w * 0.5, h * 0.44, 112);
      grad.addColorStop(0, '#4f5860');
      grad.addColorStop(0.65, '#252b31');
      grad.addColorStop(1, '#14181c');
      g.fillStyle = grad;
      g.fillRect(10, 10, w - 20, h - 54);
      // Portrait
      if (ps.isCat) {
        g.fillStyle = '#d47c2e';
        g.beginPath(); g.ellipse(w * 0.5, 146, 36, 26, 0, Math.PI, 0, false); g.lineTo(w * 0.5 + 36, h - 44); g.lineTo(w * 0.5 - 36, h - 44); g.closePath(); g.fill();
        g.beginPath(); g.ellipse(w * 0.5, 100, 30, 26, 0, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.moveTo(w * 0.5 - 26, 86); g.lineTo(w * 0.5 - 20, 56); g.lineTo(w * 0.5 - 4, 78); g.closePath(); g.fill();
        g.beginPath(); g.moveTo(w * 0.5 + 26, 86); g.lineTo(w * 0.5 + 20, 56); g.lineTo(w * 0.5 + 4, 78); g.closePath(); g.fill();
        g.fillStyle = '#8f4714';
        g.fillRect(w * 0.5 - 4, 78, 8, 12);
        g.fillStyle = '#7dff88';
        g.beginPath(); g.arc(w * 0.5 - 11, 98, 4.5, 0, Math.PI * 2); g.arc(w * 0.5 + 11, 98, 4.5, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#111';
        g.fillRect(w * 0.5 - 12, 95, 2, 6); g.fillRect(w * 0.5 + 10, 95, 2, 6);
        g.fillStyle = '#e89ca0';
        g.beginPath(); g.moveTo(w * 0.5 - 5, 108); g.lineTo(w * 0.5 + 5, 108); g.lineTo(w * 0.5, 114); g.closePath(); g.fill();
      } else {
        const shPad = ps.broad ? 14 : 22;
        // Shoulders & suit
        g.fillStyle = ps.suit;
        g.beginPath();
        g.moveTo(shPad, h - 44);
        g.quadraticCurveTo(shPad + 6, 122, w * 0.5, 117);
        g.quadraticCurveTo(w - shPad - 6, 122, w - shPad, h - 44);
        g.closePath();
        g.fill();
        // Retro Hawaiian pattern + open undershirt for Brett
        if (ps.hawaii) {
          g.fillStyle = '#e8f0f6';
          for (const [fx, fy] of [[42,138],[64,150],[112,136],[96,154],[122,158]]) {
            g.beginPath(); g.arc(fx, fy, 4, 0, Math.PI * 2); g.fill();
          }
          g.fillStyle = '#dad7ce';
          g.beginPath(); g.moveTo(w * 0.5 - 14, 118); g.lineTo(w * 0.5 + 14, 118); g.lineTo(w * 0.5 + 12, h - 44); g.lineTo(w * 0.5 - 12, h - 44); g.closePath(); g.fill();
        }
        // Harness straps
        if (ps.straps) {
          g.fillStyle = '#242622';
          g.fillRect(w * 0.5 - 26, 122, 8, h - 166);
          g.fillRect(w * 0.5 + 18, 122, 8, h - 166);
        }
        // Collar / undershirt
        if (ps.collar) {
          g.fillStyle = ps.collar;
          g.beginPath(); g.moveTo(w * 0.5 - 22, 120); g.lineTo(w * 0.5 + 22, 120); g.lineTo(w * 0.5 + 16, 134); g.lineTo(w * 0.5 - 16, 134); g.closePath(); g.fill();
        }
        if (ps.wyPin) {
          g.fillStyle = '#d4a82a';
          g.fillRect(w * 0.5 - 30, 140, 16, 6);
          g.fillStyle = '#1a2c4e';
          g.fillRect(w * 0.5 - 25, 140, 6, 6);
        }
        // Neck & shadow
        g.fillStyle = ps.skin;
        g.fillRect(w * 0.5 - 10, 102, 20, 24);
        g.fillStyle = 'rgba(20,14,10,0.22)';
        g.fillRect(w * 0.5 - 10, 106, 20, 8);
        // Red kerchief knot for Brett
        if (ps.kerchief) {
          g.fillStyle = '#a8342e';
          g.fillRect(w * 0.5 - 18, 118, 36, 10);
          g.fillRect(w * 0.5 - 5, 126, 12, 16);
        }
        // Back hair for longer styles
        if (ps.longHair) {
          g.fillStyle = ps.hair;
          g.beginPath(); g.roundRect(w * 0.5 - 30, 52, 60, 78, 20); g.fill();
        } else if (ps.featheredHair) {
          g.fillStyle = ps.hair;
          g.beginPath(); g.roundRect(w * 0.5 - 30, 52, 60, 62, 18); g.fill();
          g.fillStyle = ps.hairHi || ps.hair;
          g.beginPath(); g.ellipse(w * 0.5 - 26, 86, 10, 22, 0.25, 0, Math.PI * 2); g.fill();
          g.beginPath(); g.ellipse(w * 0.5 + 26, 86, 10, 22, -0.25, 0, Math.PI * 2); g.fill();
        } else if (ps.wavyHair) {
          g.fillStyle = ps.hair;
          g.beginPath(); g.roundRect(w * 0.5 - 28, 52, 56, 52, 16); g.fill();
        }
        // Head
        g.fillStyle = ps.skin;
        g.beginPath(); g.ellipse(w * 0.5, 86, ps.broad ? 25 : 22, 28, 0, 0, Math.PI * 2); g.fill();
        // Facial shading on right cheek
        g.fillStyle = 'rgba(20,14,10,0.12)';
        g.beginPath(); g.ellipse(w * 0.5 + 12, 90, 11, 20, 0, -Math.PI * 0.5, Math.PI * 0.5); g.fill();
        // Hair / Cap / Headband
        if (ps.truckerCap) {
          g.fillStyle = ps.hair;
          g.fillRect(w * 0.5 - 24, 72, 6, 16);
          g.fillRect(w * 0.5 + 18, 72, 6, 16);
          g.fillStyle = '#a82820';
          g.beginPath(); g.arc(w * 0.5, 68, 25, Math.PI, 0, false); g.fill();
          g.fillStyle = '#eae6de';
          g.fillRect(w * 0.5 - 15, 50, 30, 16);
          g.fillStyle = '#d4882a';
          g.fillRect(w * 0.5 - 12, 56, 24, 3);
          g.fillStyle = '#a82820';
          g.fillRect(w * 0.5 - 26, 65, 52, 6);
        } else {
          g.fillStyle = ps.hair;
          g.beginPath(); g.arc(w * 0.5, 74, 24, Math.PI, 0, false); g.fill();
          if (ps.sidePart) {
            g.fillStyle = '#3a2a20';
            g.beginPath(); g.ellipse(w * 0.5 + 6, 60, 18, 7, -0.15, 0, Math.PI * 2); g.fill();
          } else if (ps.messyHair) {
            g.beginPath(); g.ellipse(w * 0.5 - 8, 59, 14, 8, -0.2, 0, Math.PI * 2); g.fill();
            g.beginPath(); g.ellipse(w * 0.5 + 9, 61, 12, 7, 0.25, 0, Math.PI * 2); g.fill();
          } else if (ps.featheredHair) {
            g.fillStyle = ps.hairHi || ps.hair;
            g.fillRect(w * 0.5 - 20, 56, 40, 10);
          }
          if (ps.headband) {
            g.fillStyle = ps.headband;
            g.fillRect(w * 0.5 - 25, 60, 50, 8);
          }
        }
        // Facial hair
        if (ps.beard) {
          g.fillStyle = 'rgba(42,30,22,0.52)';
          g.beginPath(); g.arc(w * 0.5, 92, 20, 0.14 * Math.PI, 0.86 * Math.PI, false); g.fill();
        } else if (ps.stubble) {
          g.fillStyle = 'rgba(48,38,32,0.32)';
          g.beginPath(); g.arc(w * 0.5, 93, 19, 0.18 * Math.PI, 0.82 * Math.PI, false); g.fill();
        }
        if (ps.mustache) {
          g.fillStyle = ps.hair;
          g.fillRect(w * 0.5 - 11, 96, 22, 5);
        }
        // Brows
        g.fillStyle = ps.hair;
        g.fillRect(w * 0.5 - 13, 79, 9, 2.5);
        g.fillRect(w * 0.5 + 4, 79, 9, 2.5);
        // Eyes with sclera, iris & catchlight
        for (const sx of [-1, 1]) {
          const ex = w * 0.5 + sx * 8;
          g.fillStyle = '#f2f0ec';
          g.beginPath(); g.ellipse(ex, 86, 4.2, 2.8, 0, 0, Math.PI * 2); g.fill();
          g.fillStyle = ps.iris || '#2a2a2a';
          g.beginPath(); g.arc(ex, 86, 2.4, 0, Math.PI * 2); g.fill();
          g.fillStyle = '#111418';
          g.beginPath(); g.arc(ex, 86, 1.3, 0, Math.PI * 2); g.fill();
          g.fillStyle = '#ffffff';
          g.fillRect(ex - 1, 84.5, 1.2, 1.2);
        }
        // Nose & mouth
        g.fillStyle = 'rgba(40,26,18,0.28)';
        g.fillRect(w * 0.5 - 1.5, 86, 3, 9);
        g.strokeStyle = 'rgba(65,34,30,0.72)';
        g.lineWidth = 2;
        g.beginPath(); g.moveTo(w * 0.5 - 7, 102); g.lineTo(w * 0.5 + 7, 102); g.stroke();
      }
      // Crisp inner photo border
      g.strokeStyle = '#6f777f';
      g.lineWidth = 2;
      g.strokeRect(10, 10, w - 20, h - 54);
      // Nameplate at bottom of frame
      g.fillStyle = '#121518';
      g.fillRect(10, h - 42, w - 20, 32);
      g.fillStyle = '#e8edf2';
      g.font = '700 18px ui-monospace, monospace';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(ps.name, w * 0.5, h - 25);
    });
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.72, 0.036), portraitFrameMat);
    frame.position.set(ps.x, 1.62, frameZ);
    addObj(frame);
    const photo = new THREE.Mesh(
      new THREE.PlaneGeometry(0.48, 0.63),
      new THREE.MeshStandardMaterial({
        map: tex,
        emissive: 0xffffff,
        emissiveMap: tex,
        emissiveIntensity: 0.28,
        roughness: 0.55
      })
    );
    photo.position.set(ps.x, 1.62, frameZ + 0.02);
    addObj(photo);
    const pHit = new THREE.Mesh(
      new THREE.BoxGeometry(0.64, 0.80, 0.16),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })
    );
    pHit.position.set(ps.x, 1.62, frameZ + 0.06);
    pHit.layers.set(1);
    pHit.userData.kind = 'crewPortrait';
    pHit.userData.who = ps.name.toLowerCase();
    pHit.userData.label = ps.name;
    addObj(pHit);
    interactables.push(pHit);
  }

  const hazard = makeCanvas(128, 64, (g, w, h) => {
    g.fillStyle = '#1a140c';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#c45512';
    for (let i = -4; i < 12; i++) {
      g.beginPath();
      g.moveTo(i * 20, 0);
      g.lineTo(i * 20 + 14, 0);
      g.lineTo(i * 20 + 14 - 28, h);
      g.lineTo(i * 20 - 28, h);
      g.fill();
    }
  });
  const hazardMat = new THREE.MeshStandardMaterial({ map: hazard, roughness: 0.7, metalness: 0.1 });
  const hz = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.7), hazardMat);
  hz.rotation.x = -Math.PI / 2;
  hz.position.set(0, 0.012, 0.85);
  addObj(hz);

  const airMat = new THREE.MeshStandardMaterial({ color: 0xd5ddd8, roughness: 0.55, metalness: 0.08 });
  const airGap = 1.86;
  const airWing = (HALL_HALF_W * 2 - airGap) / 2;
  box(airWing, HALL_H, 0.12, -(airGap / 2 + airWing / 2), HALL_H / 2, AIR_END, airMat, false);
  box(airWing, HALL_H, 0.12, (airGap / 2 + airWing / 2), HALL_H / 2, AIR_END, airMat, false);
  box(airGap, HALL_H - 2.22, 0.12, 0, 2.22 + (HALL_H - 2.22) / 2, AIR_END, airMat, false);
  airlockDoorMesh = box(1.82, 2.2, 0.08, 0, 1.1, AIR_END + 0.06, jamb, true);
  airlockDoorMesh.userData.kind = 'cargoDoor';
  interactables.push(airlockDoorMesh);
  dressNostromoDoor(airlockDoorMesh, 1.82, 2.2, 0.08, { axis: 'z', iris: true, icons: ['airlock', 'nonPressurized', 'hazard'], led: 'amber' });
  const cargoDoorTex = makeDoorSignTex('CARGO BAY', '#d98a32', { sub: 'SECTOR C-04 // HEAVY STORAGE', text: '#f6ebd2' });
  const cargoDoorSign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.18, 0.30),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xff9a3a, emissiveMap: cargoDoorTex, emissiveIntensity: 1.35 })
  );
  cargoDoorSign.position.set(0, 2.45, AIR_END + 0.07);
  addObj(cargoDoorSign);
  box(HALL_HALF_W * 2, 0.1, 4.2, 0, HALL_H + 0.02, -2.1, airMat, false);
  const airLight = new THREE.PointLight(0xe8fff2, 1.4, 6, 2);
  airLight.position.set(0, 2.1, -1.8);
  addObj(airLight);
  const lamp = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.08, 0.5),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xbfffd2, emissiveIntensity: 1.5 })
  );
  lamp.position.set(0, HALL_H - 0.02, -1.8);
  addObj(lamp);

  // Corridor side walls (z in [AIR_END, 0]) with right-hand hallway branching to the Nostromo Bridge
  const corrWallMat = repeatedMat(sharedWallTex, 2, 2, 0.8, 0.2);
  const corrFloorMat = repeatedMat(sharedFloorTex, 4, 2, 0.88, 0.14);
  const corrCeilMat = repeatedMat(sharedCeilTex, 4, 2, 0.88, 0.10);
  // Left wall split around Science Lab hallway doorway (z in [-3.0, -1.4])
  box(WALL_T, HALL_H, 1.4, -HALL_HALF_W - WALL_T / 2, HALL_H / 2, -3.7, corrWallMat, false);
  box(WALL_T, HALL_H, 1.4, -HALL_HALF_W - WALL_T / 2, HALL_H / 2, -0.7, corrWallMat, false);
  box(WALL_T, HALL_H - 2.34, 1.60, -HALL_HALF_W - WALL_T / 2, 2.34 + (HALL_H - 2.34) / 2, -2.2, corrWallMat, false);
  const sciCorrTex = makeDoorSignTex('<- MU-TH-UR 6000', '#39d988', { sub: 'INTERFACE 2037 // WEST', text: '#e8fff0' });
  const sciCorrSign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.24, 0.28),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x39ff88, emissiveMap: sciCorrTex, emissiveIntensity: 1.25 })
  );
  sciCorrSign.position.set(-HALL_HALF_W + 0.01, 2.48, -2.2);
  sciCorrSign.rotation.y = Math.PI / 2;
  addObj(sciCorrSign);

  // Hallway to Ash's Science Lab (x in [-6.1, -HALL_HALF_W], z in [-3.0, -1.4])
  const sciHallLen = 6.1 - HALL_HALF_W;
  const sciHallMidX = (-6.1 - HALL_HALF_W) / 2;
  box(sciHallLen, 0.2, 1.8, sciHallMidX, -0.1, -2.2, corrFloorMat, false);
  box(sciHallLen, 0.14, 1.8, sciHallMidX, HALL_H + 0.07, -2.2, corrCeilMat, false);
  box(sciHallLen, HALL_H, WALL_T, sciHallMidX, HALL_H / 2, -3.0 - WALL_T / 2, corrWallMat, false);
  box(sciHallLen, HALL_H, WALL_T, sciHallMidX, HALL_H / 2, -1.4 + WALL_T / 2, corrWallMat, false);
  for (const hx of [-2.4, -4.6]) {
    const sLamp = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.07, 0.45),
      new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x7dffa8, emissiveIntensity: 1.35 })
    );
    sLamp.position.set(hx, HALL_H - 0.02, -2.2);
    addObj(sLamp);
    const sLight = new THREE.PointLight(0xbfffd2, 0.9, 6.5, 1.8);
    sLight.position.set(hx, 2.25, -2.2);
    addObj(sLight);
  }

  // Science Lab Door at x = -6.1
  const sciDoorMat = new THREE.MeshStandardMaterial({ color: 0x2e312a, metalness: 0.52, roughness: 0.44 });
  ashDoorMesh = box(0.1, 2.34, 1.56, -6.1 + 0.05, 1.17, -2.2, sciDoorMat, true);
  ashDoorMesh.userData.kind = 'ashDoor';
  interactables.push(ashDoorMesh);
  dressNostromoDoor(ashDoorMesh, 1.56, 2.34, 0.1, { axis: 'x', icons: ['lifeSupport', 'astronic', 'hazard'], led: 'cyan' });
  const sciDoorTex = makeDoorSignTex('MU-TH-UR 6000', '#48d4e6', { sub: 'MAINFRAME ACCESS // RESTRICTED', text: '#e6fbff' });
  const sciSign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.42, 0.30),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x4ef0ff, emissiveMap: sciDoorTex, emissiveIntensity: 1.25 })
  );
  sciSign.position.set(-6.02, 2.50, -2.2);
  sciSign.rotation.y = Math.PI / 2;
  addObj(sciSign);
  // Right wall split around Bridge hallway doorway (z in [-2.3, -0.7])
  box(WALL_T, HALL_H, 2.1, HALL_HALF_W + WALL_T / 2, HALL_H / 2, -3.35, corrWallMat, false);
  box(WALL_T, HALL_H, 0.7, HALL_HALF_W + WALL_T / 2, HALL_H / 2, -0.35, corrWallMat, false);
  box(WALL_T, HALL_H - 2.34, 1.60, HALL_HALF_W + WALL_T / 2, 2.34 + (HALL_H - 2.34) / 2, -1.5, corrWallMat, false);

  const brTex = makeDoorSignTex('BRIDGE  ->', '#48d4e6', { sub: 'COMMAND DECK // EAST', text: '#e6fbff' });
  const brCorrSign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.24, 0.28),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x4ef0ff, emissiveMap: brTex, emissiveIntensity: 1.25 })
  );
  brCorrSign.position.set(HALL_HALF_W - 0.01, 2.48, -1.5);
  brCorrSign.rotation.y = -Math.PI / 2;
  addObj(brCorrSign);

  // Hallway to the Nostromo Bridge (x in [HALL_HALF_W, 6.1], z in [-2.3, -0.7])
  const brHallLen = 6.1 - HALL_HALF_W;
  const brHallMidX = (HALL_HALF_W + 6.1) / 2;
  box(brHallLen, 0.2, 1.8, brHallMidX, -0.1, -1.5, corrFloorMat, false);
  box(brHallLen, 0.14, 1.8, brHallMidX, HALL_H + 0.07, -1.5, corrCeilMat, false);
  box(brHallLen, HALL_H, WALL_T, brHallMidX, HALL_H / 2, -2.3 - WALL_T / 2, corrWallMat, false);
  box(brHallLen, HALL_H, WALL_T, brHallMidX, HALL_H / 2, -0.7 + WALL_T / 2, corrWallMat, false);
  for (const hx of [2.4, 4.6]) {
    const hLamp = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.07, 0.45),
      new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x9ef0ff, emissiveIntensity: 1.35 })
    );
    hLamp.position.set(hx, HALL_H - 0.02, -1.5);
    addObj(hLamp);
    const hLight = new THREE.PointLight(0xc2f2ff, 0.9, 6.5, 1.8);
    hLight.position.set(hx, 2.25, -1.5);
    addObj(hLight);
  }

  // Bridge Door at x = 6.1 with spaceship-style viewport window
  const brDoorMat = new THREE.MeshStandardMaterial({ color: 0x222a2c, metalness: 0.56, roughness: 0.42 });
  const brFrameMat = new THREE.MeshStandardMaterial({ color: 0x171c22, metalness: 0.72, roughness: 0.34 });
  const brGlassMat = new THREE.MeshStandardMaterial({ color: 0x163442, transparent: true, opacity: 0.20, roughness: 0.08, metalness: 0.55, side: THREE.DoubleSide, depthWrite: false });
  bridgeDoorMesh = new THREE.Group();
  bridgeDoorMesh.position.set(6.1 - 0.05, 1.17, -1.5);
  addObj(bridgeDoorMesh);
  function addBrDoorPart(w, h, d, py, pz, mat, isInteractable) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(0, py, pz);
    m.castShadow = true;
    m.receiveShadow = true;
    if (isInteractable) {
      m.userData.kind = 'bridgeDoor';
      interactables.push(m);
    }
    bridgeDoorMesh.add(m);
    return m;
  }
  addBrDoorPart(0.10, 2.34, 0.36, 0, -0.60, brDoorMat, true);
  addBrDoorPart(0.10, 2.34, 0.36, 0, 0.60, brDoorMat, true);
  addBrDoorPart(0.10, 1.04, 0.84, -0.65, 0, brDoorMat, true);
  addBrDoorPart(0.10, 0.52, 0.84, 0.91, 0, brDoorMat, true);
  addBrDoorPart(0.12, 0.06, 0.88, -0.13, 0, brFrameMat, true);
  addBrDoorPart(0.12, 0.06, 0.88, 0.65, 0, brFrameMat, true);
  addBrDoorPart(0.12, 0.78, 0.06, 0.26, -0.42, brFrameMat, true);
  addBrDoorPart(0.12, 0.78, 0.06, 0.26, 0.42, brFrameMat, true);
  for (const [cy, cz, rot] of [[-0.04, -0.33, Math.PI / 4], [-0.04, 0.33, -Math.PI / 4], [0.56, -0.33, -Math.PI / 4], [0.56, 0.33, Math.PI / 4]]) {
    const gusset = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 0.20), brFrameMat);
    gusset.position.set(0, cy, cz);
    gusset.rotation.x = rot;
    bridgeDoorMesh.add(gusset);
  }
  addBrDoorPart(0.03, 0.76, 0.82, 0.26, 0, brGlassMat, true);
  dressBridgeDoor(bridgeDoorMesh, { icons: ['astronic', 'pressurized', 'bulkhead'] });
  const brDoorTex = makeDoorSignTex('NOSTROMO BRIDGE', '#48d4e6', { sub: 'FLIGHT & NAVIGATION // DECK A', text: '#e6fbff' });
  const brSign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.42, 0.30),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x4ef0ff, emissiveMap: brDoorTex, emissiveIntensity: 1.25 })
  );
  brSign.position.set(6.02, 2.50, -1.5);
  brSign.rotation.y = -Math.PI / 2;
  addObj(brSign);
}

function buildCargoBay() { /* removed for basement-only branch */ }

let exitDoorMesh = null;
const interactables = [];
const ceilingLights = [];
const robots = [];

function buildRobot(door) {
  const root = new THREE.Group();
  root.rotation.order = 'YXZ';

  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xc28a3a, metalness: 0.42, roughness: 0.44 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x20252b, metalness: 0.65, roughness: 0.38 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x121417, metalness: 0.25, roughness: 0.82 });
  const visorMat = new THREE.MeshStandardMaterial({
    color: 0x05151a, emissive: 0x56f0ff, emissiveIntensity: 1.45, roughness: 0.25
  });
  const tipMat = new THREE.MeshStandardMaterial({
    color: 0x1a1204, emissive: 0xffb84d, emissiveIntensity: 1.3, roughness: 0.3
  });

  const wheels = [];
  for (const wx of [-0.115, 0.115]) {
    const wg = new THREE.Group();
    wg.position.set(wx, ROBOT_WHEEL_R, 0);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(ROBOT_WHEEL_R, ROBOT_WHEEL_R, 0.032, 14), wheelMat);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    wg.add(tire);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.036, 10), trimMat);
    hub.rotation.z = Math.PI / 2;
    wg.add(hub);
    root.add(wg);
    wheels.push(wg);
  }

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.125, 0.22), bodyMat);
  chassis.position.set(0, ROBOT_WHEEL_R + 0.072, 0);
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  root.add(chassis);

  const bumper = new THREE.Mesh(new THREE.BoxGeometry(0.195, 0.035, 0.235), trimMat);
  bumper.position.set(0, ROBOT_WHEEL_R + 0.022, 0);
  root.add(bumper);

  const head = new THREE.Group();
  head.position.set(0, ROBOT_WHEEL_R + 0.175, -0.015);
  const headBox = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.075, 0.125), bodyMat);
  headBox.castShadow = true;
  head.add(headBox);

  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.026, 0.012), visorMat);
  visor.position.set(0, 0.005, -0.064);
  head.add(visor);

  const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.007, 0.08, 6), trimMat);
  stalk.position.set(0.035, 0.075, 0.02);
  head.add(stalk);

  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), tipMat);
  tip.position.set(0.035, 0.118, 0.02);
  head.add(tip);

  const cellCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.028, 0.09, 10),
    new THREE.MeshStandardMaterial({ color: 0x052028, emissive: 0x4ef0ff, emissiveIntensity: 1.5, roughness: 0.25 })
  );
  cellCore.rotation.z = Math.PI / 2;
  cellCore.position.set(0, ROBOT_WHEEL_R + 0.155, 0.065);
  root.add(cellCore);

  root.add(head);

  const startX = door.side * (HALL_HALF_W + 0.58);
  root.position.set(startX, 0, door.z);
  root.rotation.y = yawForForward(new THREE.Vector3(-door.side, 0, 0));
  addObj(root);

  const robot = {
    root,
    head,
    wheels,
    bodyMat,
    visorMat,
    tipMat,
    doorZ: door.z,
    side: door.side,
    state: 'idle',
    delay: 0,
    dist: 0,
    bobPhase: Math.random() * Math.PI * 2,
    waitX: 0,
    waitZ: 0.76
  };
  door.robot = robot;
  robots.push(robot);
}

function buildHall() { /* removed for basement-only branch */ }

function buildCryoBay() { /* removed for basement-only branch */ }

function buildLevel1Infirmary() { /* removed for basement-only branch */ }

const CRYO_LOOK = {
  DALLAS: { suit: 0x3d4440, torso: 0x464838, skin: 0xcfc4b6, hair: 0x3b2d22 },
  KANE: { suit: 0xdcd6c8, torso: 0xdcd6c8, skin: 0xcfc4b6, hair: 0x3b2d22 },
  RIPLEY: { suit: 0x8a8f86, torso: 0x9aa396, skin: 0xd2b29b, hair: 0x2a211c },
  LAMBERT: { suit: 0x6b7064, torso: 0x6b7064, skin: 0xd2b29b, hair: 0x4a3222 },
  PARKER: { suit: 0x6b6652, torso: 0x6b6652, skin: 0x5a3825, hair: 0x181412 },
  BRETT: { suit: 0x265c8a, torso: 0x4d6072, skin: 0xc9a88e, hair: 0x2b221c },
  ASH: { suit: 0xbcd6e8, torso: 0xf4f7fa, skin: 0xcfc4b6, hair: 0x9ea4aa }
};

function setPodLid(pod, u) {
  const k = clamp(u, 0, 1);
  pod.lid.position.set(lerp(0, -0.32, k), lerp(0.78, 0.88, k), 0);
  pod.lid.rotation.z = lerp(0, 0.62, k);
  pod.lidU = k;
  if (pod.glbPod) pod.glbPod.setOpen(k);
}

function makeCryoSleeper(podGroup, name) {
  const look = CRYO_LOOK[name] || CRYO_LOOK.KANE;
  const suit = new THREE.MeshStandardMaterial({ color: look.suit, roughness: 0.72, metalness: 0.08 });
  const torsoMat = new THREE.MeshStandardMaterial({ color: look.torso, roughness: 0.68, metalness: 0.08 });
  const skin = new THREE.MeshStandardMaterial({ color: look.skin, roughness: 0.56 });
  const hairMat = new THREE.MeshStandardMaterial({ color: look.hair, roughness: 0.78 });
  const boot = new THREE.MeshStandardMaterial({ color: 0x1a1d22, roughness: 0.55 });
  const sleeper = new THREE.Group();
  // Seated inside the scaled-up sleeping_pod.glb tub (full human proportions)
  sleeper.position.set(0, 0.38, 0.28);
  sleeper.scale.setScalar(0.96);
  sleeper.visible = false;
  podGroup.add(sleeper);
  const hip = new THREE.Group();
  hip.position.set(0, 0, 0.18);
  sleeper.add(hip);
  for (const sx of [-0.095, 0.095]) {
    hip.add(capsuleMesh(v3(sx, 0.02, 0.02), v3(sx, 0.02, 0.42), 0.062, suit));
    hip.add(capsuleMesh(v3(sx, 0.02, 0.42), v3(sx, 0.015, 0.70), 0.05, boot));
    const toe = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.09, 0.06), boot);
    toe.position.set(sx, 0.045, 0.72);
    hip.add(toe);
  }
  const torso = new THREE.Group();
  hip.add(torso);
  const tMesh = capsuleMesh(v3(0, 0.03, -0.02), v3(0, 0.04, -0.40), 0.11, torsoMat);
  tMesh.scale.set(1.24, 0.86, 1.0);
  torso.add(tMesh);
  for (const sx of [-1, 1]) {
    torso.add(capsuleMesh(v3(sx * 0.17, 0.035, -0.34), v3(sx * 0.185, 0.025, -0.08), 0.045, torsoMat));
    torso.add(capsuleMesh(v3(sx * 0.185, 0.025, -0.08), v3(sx * 0.115, 0.045, 0.05), 0.038, torsoMat));
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 6), skin);
    hand.position.set(sx * 0.105, 0.048, 0.065);
    torso.add(hand);
  }
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.10, 14, 12), skin);
  head.position.set(0, 0.07, -0.56);
  torso.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.104, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat);
  hair.position.set(0, 0.10, -0.56);
  hair.rotation.x = 0.4;
  torso.add(hair);
  if (name === 'BRETT') {
    const capMat = new THREE.MeshStandardMaterial({ color: 0xa82820, roughness: 0.72 });
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.108, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), capMat);
    cap.position.set(0, 0.12, -0.56);
    torso.add(cap);
  } else if (name === 'LAMBERT') {
    const bun = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.10, 0.10), hairMat);
    bun.position.set(0, 0.08, -0.44);
    torso.add(bun);
  } else if (name === 'PARKER') {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.102, 0.014, 6, 12), new THREE.MeshStandardMaterial({ color: 0x2e4a38, roughness: 0.75 }));
    band.position.set(0, 0.08, -0.56);
    band.rotation.x = Math.PI / 2;
    torso.add(band);
  }
  return { group: sleeper, torso, head };
}

function capsuleMesh(p0, p1, radius, material) {
  const a = p0.clone();
  const b = p1.clone();
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  if (len < radius * 2) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(radius, 10, 8), material);
    s.position.copy(a.add(b).multiplyScalar(0.5));
    return s;
  }
  const geo = new THREE.CapsuleGeometry(radius, len - radius * 2, 4, 8);
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.copy(a.add(b).multiplyScalar(0.5));
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return mesh;
}

function v3(x, y, z) { return new THREE.Vector3(x, y, z); }

function createDrinkingBird(x, y, z, rotY) {
  const root = new THREE.Group();
  root.position.set(x, y, z);
  root.rotation.y = rotY || 0;
  addObj(root);

  const standMat = new THREE.MeshStandardMaterial({ color: 0x9aa4ae, metalness: 0.85, roughness: 0.25 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xc8f0ff, transparent: true, opacity: 0.48, roughness: 0.08, metalness: 0.35
  });
  const fluidMat = new THREE.MeshStandardMaterial({
    color: 0xd92820, emissive: 0x520a06, emissiveIntensity: 0.45, roughness: 0.18
  });
  const feltMat = new THREE.MeshStandardMaterial({ color: 0xd92820, roughness: 0.85 });
  const hatMat = new THREE.MeshStandardMaterial({ color: 0x181a1d, roughness: 0.65 });
  const beakMat = new THREE.MeshStandardMaterial({ color: 0xff6a2a, roughness: 0.4 });
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x56d8ff, emissive: 0x10485c, emissiveIntensity: 0.4, transparent: true, opacity: 0.72, roughness: 0.1
  });

  // Base & A-frame stand
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.01, 14), standMat);
  base.position.set(0, 0.005, 0);
  root.add(base);
  for (const sx of [-0.022, 0.022]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.004, 0.095, 6), standMat);
    leg.position.set(sx, 0.052, 0);
    root.add(leg);
  }
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.05, 6), standMat);
  axle.rotation.z = Math.PI / 2;
  axle.position.set(0, 0.095, 0);
  root.add(axle);

  // Pivoting bird
  const pivot = new THREE.Group();
  pivot.position.set(0, 0.095, 0);
  root.add(pivot);

  const lowerBulb = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 10), fluidMat);
  lowerBulb.position.set(0, -0.045, 0);
  pivot.add(lowerBulb);
  const neckTube = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.12, 10), glassMat);
  neckTube.position.set(0, 0.02, 0);
  pivot.add(neckTube);
  const redColumn = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.005, 0.075, 8), fluidMat);
  redColumn.position.set(0, -0.005, 0);
  pivot.add(redColumn);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 10), feltMat);
  head.position.set(0, 0.088, 0);
  pivot.add(head);
  const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.004, 12), hatMat);
  hatBrim.position.set(0, 0.104, 0);
  pivot.add(hatBrim);
  const hatTop = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.015, 0.02, 12), hatMat);
  hatTop.position.set(0, 0.115, 0);
  pivot.add(hatTop);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.007, 0.028, 8), beakMat);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 0.086, 0.028);
  pivot.add(beak);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.01, 0.032, 6), hatMat);
  tail.rotation.x = -Math.PI * 0.65;
  tail.position.set(0, -0.055, -0.025);
  pivot.add(tail);

  // Water cup in front of the bird
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.026, 0.058, 12, 1, true), glassMat);
  cup.position.set(0, 0.029, 0.105);
  root.add(cup);
  const water = new THREE.Mesh(new THREE.CylinderGeometry(0.029, 0.025, 0.042, 12), waterMat);
  water.position.set(0, 0.022, 0.105);
  root.add(water);

  for (const c of root.children) c.userData.isProcBird = true;
  const entry = { pivot, glbPivot: null, phase: Math.random() * Math.PI * 2 };
  drinkingBirds.push(entry);
  attachGlbDrinkingBird(root, entry);
  return root;
}

function createTapeDeck(x, y, z, rotY, useGlb = true) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY || 0;
  addObj(g);
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x262a2e, metalness: 0.55, roughness: 0.42 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd0d8e0, metalness: 0.85, roughness: 0.2 });
  const tapeMat = new THREE.MeshStandardMaterial({ color: 0x181410, roughness: 0.7 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.28), bodyMat);
  body.position.set(0, 0.06, 0);
  g.add(body);
  for (const rx of [-0.1, 0.1]) {
    const reel = new THREE.Group();
    reel.position.set(rx, 0.128, -0.02);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.012, 16), chromeMat);
    const tape = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.014, 14), tapeMat);
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.016, 0.012), bodyMat);
    reel.add(hub, tape, spoke);
    g.add(reel);
    tapeReels.push(reel);
  }
  const ledMat = new THREE.MeshStandardMaterial({ color: 0x220000, emissive: 0xff2218, emissiveIntensity: 1.5 });
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), ledMat);
  led.position.set(0.16, 0.125, 0.09);
  g.add(led);
  recLeds.push(ledMat);
  for (const c of g.children) c.userData.isProcTape = true;
}

function createNewtonsCradle(x, y, z, rotY) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY || 0;
  addObj(g);
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x9aa4ae, metalness: 0.88, roughness: 0.2 });
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x1c2024, roughness: 0.55 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.02, 0.16), baseMat);
  base.position.set(0, 0.01, 0);
  g.add(base);
  for (const sx of [-0.12, 0.12]) {
    for (const sz of [-0.06, 0.06]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.2, 6), frameMat);
      post.position.set(sx, 0.11, sz);
      g.add(post);
    }
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.12, 6), frameMat);
    bar.rotation.x = Math.PI / 2;
    bar.position.set(sx, 0.21, 0);
    g.add(bar);
  }
  for (const sz of [-0.06, 0.06]) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.24, 6), frameMat);
    rail.rotation.z = Math.PI / 2;
    rail.position.set(0, 0.21, sz);
    g.add(rail);
  }
  const balls = [];
  for (let i = 0; i < 5; i++) {
    const p = new THREE.Group();
    p.position.set((i - 2) * 0.036, 0.21, 0);
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.0015, 0.0015, 0.15, 4), frameMat);
    wire.position.set(0, -0.075, 0);
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.017, 12, 10), frameMat);
    sphere.position.set(0, -0.15, 0);
    p.add(wire, sphere);
    g.add(p);
    balls.push(p);
  }
  newtonsCradles.push({ left: balls[0], right: balls[4], phase: Math.random() * Math.PI * 2 });
}


// =========================================================================
// Seegson Working Joe — Procedural Articulated Android Factory
// (Adapted from working-joe-viewer.html; faces -Z to match game rigs)
// =========================================================================
let _joeAssetsCache = null;
function getWorkingJoeAssets() {
  if (_joeAssetsCache) return _joeAssetsCache;
  function mkTex(w, h, draw, repeatX = 1, repeatY = 1, isSRGB = true) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    draw(g, w, h);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeatX, repeatY);
    if (isSRGB && 'colorSpace' in t) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }
  function pNoise(g, w, h, n, minA, maxA, bright) {
    for (let i = 0; i < n; i++) {
      const a = minA + Math.random() * (maxA - minA);
      g.fillStyle = bright ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`;
      g.fillRect(Math.random() * w, Math.random() * h, 0.7 + Math.random() * 2.0, 0.7 + Math.random() * 2.0);
    }
  }
  const skinMap = mkTex(512, 512, (g, w, h) => {
    g.fillStyle = '#aeb3c0'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 80; i++) {
      const x = Math.random() * w, y = Math.random() * h, r = 18 + Math.random() * 48;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      const sh = Math.random() > 0.5 ? '188,194,210' : '142,148,162';
      gr.addColorStop(0, `rgba(${sh},0.16)`); gr.addColorStop(1, `rgba(${sh},0)`);
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    g.strokeStyle = 'rgba(72,76,88,0.22)'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(0, h * 0.68); g.lineTo(w, h * 0.68); g.stroke();
    pNoise(g, w, h, 3200, 0.015, 0.05, false);
    pNoise(g, w, h, 2200, 0.015, 0.045, true);
  }, 1, 1, true);
  const skinBump = mkTex(512, 512, (g, w, h) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
    pNoise(g, w, h, 5000, 0.05, 0.22, false);
    pNoise(g, w, h, 3600, 0.04, 0.16, true);
    g.strokeStyle = '#404040'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, h * 0.68); g.lineTo(w, h * 0.68); g.stroke();
  }, 1, 1, false);
  const skinRough = mkTex(512, 512, (g, w, h) => {
    g.fillStyle = '#c2c2c2'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 100; i++) {
      const x = Math.random() * w, y = Math.random() * h, r = 10 + Math.random() * 34;
      const v = Math.random() > 0.5 ? 168 : 212;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(${v},${v},${v},0.28)`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`);
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
  }, 1, 1, false);
  function mkFabric(baseHex, grimeHex, rx, ry) {
    const map = mkTex(256, 256, (g, w, h) => {
      g.fillStyle = baseHex; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(0,0,0,0.14)'; g.lineWidth = 1;
      for (let i = -h; i < w + h; i += 4) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); }
      g.strokeStyle = 'rgba(255,255,255,0.04)';
      for (let i = -h; i < w + h; i += 4) { g.beginPath(); g.moveTo(i, h); g.lineTo(i + h, 0); g.stroke(); }
      for (let i = 0; i < 24; i++) {
        const x = Math.random() * w, y = Math.random() * h, r = 14 + Math.random() * 36;
        const gr = g.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, grimeHex); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
      }
      pNoise(g, w, h, 2000, 0.02, 0.06, false);
    }, rx, ry, true);
    const bump = mkTex(256, 256, (g, w, h) => {
      g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#606060';
      for (let i = -h; i < w + h; i += 4) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); }
      g.strokeStyle = '#9a9a9a';
      for (let i = -h; i < w + h; i += 4) { g.beginPath(); g.moveTo(i, h); g.lineTo(i + h, 0); g.stroke(); }
      pNoise(g, w, h, 1400, 0.05, 0.14, false);
    }, rx, ry, false);
    return { map, bump };
  }
  const jFab = mkFabric('#3b332b', 'rgba(18,15,12,0.34)', 2, 2);
  const pFab = mkFabric('#2c2a27', 'rgba(14,13,12,0.38)', 2, 2);
  const oFab = mkFabric('#a84d1e', 'rgba(42,16,8,0.28)', 1.5, 1.5);
  const badgeTex = mkTex(256, 80, (g, w, h) => {
    g.fillStyle = '#14171b'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#d95a1e'; g.fillRect(0, 0, w, 12);
    g.strokeStyle = '#3f474e'; g.lineWidth = 4; g.strokeRect(2, 2, w - 4, h - 4);
    g.fillStyle = '#e7edf2'; g.font = '700 34px ui-monospace, monospace';
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SEEGSON', w / 2, h * 0.56);
  }, 1, 1, true);
  _joeAssetsCache = {
    skinMat: new THREE.MeshStandardMaterial({ map: skinMap, bumpMap: skinBump, bumpScale: 0.0028, roughnessMap: skinRough, roughness: 0.75, metalness: 0.06 }),
    jacketMat: new THREE.MeshStandardMaterial({ map: jFab.map, bumpMap: jFab.bump, bumpScale: 0.005, roughness: 0.88, metalness: 0.04 }),
    pantsMat: new THREE.MeshStandardMaterial({ map: pFab.map, bumpMap: pFab.bump, bumpScale: 0.0045, roughness: 0.90, metalness: 0.04 }),
    orangeMat: new THREE.MeshStandardMaterial({ map: oFab.map, bumpMap: oFab.bump, bumpScale: 0.004, roughness: 0.78, metalness: 0.05 }),
    gunmetalMat: new THREE.MeshStandardMaterial({ color: 0x22262b, roughness: 0.42, metalness: 0.78 }),
    rubberMat: new THREE.MeshStandardMaterial({ color: 0x17191c, roughness: 0.72, metalness: 0.12 }),
    soleMat: new THREE.MeshStandardMaterial({ color: 0x111316, roughness: 0.9 }),
    socketMat: new THREE.MeshStandardMaterial({ color: 0x0e1116, roughness: 0.88, metalness: 0.05 }),
    mouthMat: new THREE.MeshStandardMaterial({ color: 0x3b4049, roughness: 0.82 }),
    badgeMat: new THREE.MeshStandardMaterial({ map: badgeTex, roughness: 0.45 }),
    ledMat: new THREE.MeshStandardMaterial({ color: 0x102822, emissive: 0x48c9a8, emissiveIntensity: 2.0, roughness: 0.25 }),
  };
  return _joeAssetsCache;
}

function buildWorkingJoeUnit(opts = {}) {
  const A = getWorkingJoeAssets();
  const root = new THREE.Group();
  const eyeMat = opts.eyeMat || new THREE.MeshStandardMaterial({
    color: 0xdff6ff, emissive: 0xaee8ff, emissiveIntensity: 2.2, roughness: 0.15, metalness: 0.2
  });

  // Hips / pelvis (feet planted at y = 0)
  const hips = new THREE.Group();
  hips.position.set(0, 0.94, 0);
  root.add(hips);
  const pelvis = new THREE.Mesh(
    new THREE.LatheGeometry([
      new THREE.Vector2(0.115, -0.09),
      new THREE.Vector2(0.155, -0.02),
      new THREE.Vector2(0.165, 0.05),
      new THREE.Vector2(0.152, 0.09),
    ], 18),
    A.pantsMat
  );
  pelvis.scale.set(1.06, 1, 0.72);
  hips.add(pelvis);

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.164, 0.168, 0.048, 20), A.rubberMat);
  belt.scale.set(1.05, 1, 0.73);
  belt.position.set(0, 0.088, 0);
  hips.add(belt);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.044, 0.024), A.gunmetalMat);
  buckle.position.set(0, 0.088, -0.12);
  hips.add(buckle);

  // Spine -> Chest
  const spine = new THREE.Group();
  spine.position.set(0, 0.10, 0);
  hips.add(spine);
  const abdomen = new THREE.Mesh(
    new THREE.LatheGeometry([
      new THREE.Vector2(0.150, 0.0),
      new THREE.Vector2(0.156, 0.09),
      new THREE.Vector2(0.168, 0.18),
    ], 18),
    A.jacketMat
  );
  abdomen.scale.set(1.06, 1, 0.72);
  spine.add(abdomen);

  const chest = new THREE.Group();
  chest.position.set(0, 0.17, 0);
  spine.add(chest);
  const ribcage = new THREE.Mesh(
    new THREE.LatheGeometry([
      new THREE.Vector2(0.166, 0.0),
      new THREE.Vector2(0.186, 0.12),
      new THREE.Vector2(0.205, 0.25),
      new THREE.Vector2(0.188, 0.305),
      new THREE.Vector2(0.102, 0.325),
    ], 20),
    A.jacketMat
  );
  ribcage.scale.set(1.08, 1, 0.68);
  chest.add(ribcage);

  const yoke = new THREE.Mesh(new THREE.BoxGeometry(0.455, 0.095, 0.265), A.orangeMat);
  yoke.position.set(0, 0.268, 0);
  chest.add(yoke);
  const yokeTrim = new THREE.Mesh(new THREE.BoxGeometry(0.448, 0.022, 0.272), A.rubberMat);
  yokeTrim.position.set(0, 0.214, 0);
  chest.add(yokeTrim);

  const placket = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.45, 0.016), A.rubberMat);
  placket.position.set(0, 0.09, -0.141);
  chest.add(placket);
  const zipper = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.44, 0.018), A.gunmetalMat);
  zipper.position.set(0, 0.09, -0.143);
  chest.add(zipper);

  for (const [px, py, pw, ph, pz] of [
    [-0.105, 0.145, 0.098, 0.092, -0.138],
    [ 0.105, 0.145, 0.098, 0.092, -0.138],
    [-0.108, -0.045, 0.102, 0.10, -0.126],
    [ 0.108, -0.045, 0.102, 0.10, -0.126],
  ]) {
    const pkt = new THREE.Mesh(new THREE.BoxGeometry(pw, ph, 0.024), A.jacketMat);
    pkt.position.set(px, py, pz);
    chest.add(pkt);
    const flap = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.004, 0.022, 0.028), A.rubberMat);
    flap.position.set(px, py + ph * 0.42, pz - 0.002);
    chest.add(flap);
  }

  const badge = new THREE.Mesh(
    new THREE.BoxGeometry(0.102, 0.032, 0.008),
    [A.gunmetalMat, A.gunmetalMat, A.gunmetalMat, A.gunmetalMat, A.gunmetalMat, A.badgeMat]
  );
  badge.position.set(0.105, 0.215, -0.143);
  chest.add(badge);

  const ledHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.013, 0.012, 10), A.gunmetalMat);
  ledHousing.rotation.x = Math.PI / 2;
  ledHousing.position.set(-0.072, 0.278, -0.135);
  chest.add(ledHousing);
  const ledLens = new THREE.Mesh(new THREE.SphereGeometry(0.0072, 8, 6), A.ledMat);
  ledLens.position.set(-0.072, 0.278, -0.142);
  chest.add(ledLens);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.108, 0.068, 16), A.rubberMat);
  collar.position.set(0, 0.34, -0.004);
  chest.add(collar);

  // Neck & Head
  const neck = new THREE.Group();
  neck.position.set(0, 0.365, -0.005);
  chest.add(neck);
  const neckCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.066, 0.105, 14), A.skinMat);
  neckCyl.position.set(0, 0.045, 0);
  neck.add(neckCyl);
  const neckRing = new THREE.Mesh(new THREE.TorusGeometry(0.061, 0.0055, 6, 18), A.gunmetalMat);
  neckRing.rotation.x = Math.PI / 2;
  neckRing.position.set(0, 0.018, 0);
  neck.add(neckRing);

  const head = new THREE.Group();
  head.position.set(0, 0.092, -0.01);
  neck.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.112, 22, 18), A.skinMat);
  skull.scale.set(0.86, 1.16, 0.96);
  skull.position.set(0, 0.095, 0.004);
  head.add(skull);
  const jaw = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, 0.048, 6, 12), A.skinMat);
  jaw.scale.set(1.02, 0.88, 0.92);
  jaw.position.set(0, 0.036, -0.030);
  head.add(jaw);
  const brow = new THREE.Mesh(new THREE.BoxGeometry(0.132, 0.022, 0.046), A.skinMat);
  brow.position.set(0, 0.125, -0.088);
  brow.rotation.x = -0.12;
  head.add(brow);
  for (const side of [-1, 1]) {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 8), A.skinMat);
    cheek.scale.set(1.12, 0.65, 0.72);
    cheek.position.set(side * 0.054, 0.072, -0.078);
    head.add(cheek);
    const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.022, 0.016, 10), A.skinMat);
    ear.rotation.z = Math.PI / 2;
    ear.scale.set(1.15, 1, 0.75);
    ear.position.set(side * 0.098, 0.092, 0.008);
    head.add(ear);
  }
  const noseBridge = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.054, 0.034), A.skinMat);
  noseBridge.position.set(0, 0.088, -0.098);
  noseBridge.rotation.x = 0.18;
  head.add(noseBridge);
  const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 8), A.skinMat);
  noseTip.scale.set(1.1, 0.85, 1.0);
  noseTip.position.set(0, 0.062, -0.109);
  head.add(noseTip);
  const mouthSeam = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.0045, 0.012), A.mouthMat);
  mouthSeam.position.set(0, 0.029, -0.096);
  head.add(mouthSeam);

  const eyeMeshes = [];
  for (const side of [-1, 1]) {
    const socket = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 10), A.socketMat);
    socket.scale.set(1.18, 0.76, 0.65);
    socket.position.set(side * 0.037, 0.103, -0.086);
    head.add(socket);
    const em = side < 0 ? eyeMat : eyeMat.clone();
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.0112, 10, 8), opts.shareEyeMat ? eyeMat : em);
    iris.scale.set(1, 1, 0.65);
    iris.position.set(side * 0.037, 0.103, -0.093);
    head.add(iris);
    eyeMeshes.push(iris);
  }
  eyeMeshes[0].name = 'joeLE';
  eyeMeshes[1].name = 'joeRE';

  // Arms
  function makeArm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.252, 0.258, 0);
    chest.add(shoulder);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), A.orangeMat);
    cap.scale.set(1.05, 0.92, 0.96);
    shoulder.add(cap);
    const jointRing = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.024, 12), A.gunmetalMat);
    jointRing.position.set(0, -0.052, 0);
    shoulder.add(jointRing);
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.051, 0.21, 6, 12), A.orangeMat);
    upper.position.set(0, -0.175, 0);
    shoulder.add(upper);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.305, 0);
    elbow.rotation.x = 0.14;
    shoulder.add(elbow);
    elbow.add(new THREE.Mesh(new THREE.SphereGeometry(0.047, 10, 8), A.gunmetalMat));
    const lower = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.195, 6, 12), A.jacketMat);
    lower.position.set(0, -0.145, 0);
    elbow.add(lower);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.046, 0.042, 12), A.rubberMat);
    cuff.position.set(0, -0.252, 0);
    elbow.add(cuff);

    const wrist = new THREE.Group();
    wrist.position.set(0, -0.285, 0);
    elbow.add(wrist);
    wrist.add(new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.024, 10), A.gunmetalMat));
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.082, 0.068), A.skinMat);
    palm.position.set(0, -0.048, -0.002);
    wrist.add(palm);
    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.009, 0.034, 4, 6), A.skinMat);
    thumb.position.set(-side * 0.012, -0.042, -0.036);
    thumb.rotation.x = -0.45;
    wrist.add(thumb);
    for (let i = 0; i < 4; i++) {
      const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.0072, 0.042, 4, 6), A.skinMat);
      f.position.set(0, -0.105, 0.022 - i * 0.016);
      f.rotation.z = side * -0.10;
      wrist.add(f);
    }
    shoulder.name = side < 0 ? 'joeLA' : 'joeRA';
    return shoulder;
  }
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Legs (feet planted flush at y = 0)
  function makeLeg(side) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.112, -0.04, 0);
    hips.add(hip);
    hip.add(new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), A.gunmetalMat));
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.074, 0.30, 6, 12), A.pantsMat);
    thigh.position.set(0, -0.21, 0);
    hip.add(thigh);
    const thighStripe = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.32, 0.030), A.orangeMat);
    thighStripe.position.set(side * 0.071, -0.21, 0);
    hip.add(thighStripe);

    const knee = new THREE.Group();
    knee.position.set(0, -0.41, 0);
    hip.add(knee);
    const kneeJoint = new THREE.Mesh(new THREE.CylinderGeometry(0.060, 0.060, 0.068, 12), A.gunmetalMat);
    kneeJoint.rotation.z = Math.PI / 2;
    knee.add(kneeJoint);
    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.064, 0.27, 6, 12), A.pantsMat);
    shin.position.set(0, -0.205, 0);
    knee.add(shin);
    const shinStripe = new THREE.Mesh(new THREE.BoxGeometry(0.013, 0.28, 0.026), A.orangeMat);
    shinStripe.position.set(side * 0.061, -0.20, 0);
    knee.add(shinStripe);

    const ankle = new THREE.Group();
    ankle.position.set(0, -0.40, 0);
    knee.add(ankle);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.070, 0.075, 12), A.rubberMat);
    cuff.position.set(0, -0.005, 0);
    ankle.add(cuff);
    const upperBoot = new THREE.Mesh(new THREE.BoxGeometry(0.118, 0.056, 0.225), A.rubberMat);
    upperBoot.position.set(0, -0.045, -0.042);
    ankle.add(upperBoot);
    const toeCap = new THREE.Mesh(new THREE.SphereGeometry(0.059, 10, 8), A.gunmetalMat);
    toeCap.scale.set(1.0, 0.56, 0.85);
    toeCap.position.set(0, -0.048, -0.132);
    ankle.add(toeCap);
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.126, 0.024, 0.262), A.soleMat);
    sole.position.set(0, -0.078, -0.048);
    ankle.add(sole);

    hip.name = side < 0 ? 'joeLL' : 'joeRL';
    return hip;
  }
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  return { root, head, leftLeg, rightLeg, leftArm, rightArm, leftEye: eyeMeshes[0], rightEye: eyeMeshes[1], eyeMat };
}


// =========================================================================
// Captain Dallas (Nostromo) — Procedural Articulated Crewman Factory
// (Adapted from dallas-viewer.html; supports facing +Z or -Z & seated pose)
// =========================================================================
let _dallasAssetsCache = null;
function getDallasAssets() {
  if (_dallasAssetsCache) return _dallasAssetsCache;
  function mkTex(w, h, draw, rx = 1, ry = 1, isSRGB = true) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    draw(g, w, h);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    if (isSRGB && 'colorSpace' in t) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }
  function pNoise(g, w, h, n, minA, maxA, bright) {
    for (let i = 0; i < n; i++) {
      const a = minA + Math.random() * (maxA - minA);
      g.fillStyle = bright ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`;
      g.fillRect(Math.random() * w, Math.random() * h, 0.7 + Math.random() * 2.0, 0.7 + Math.random() * 2.0);
    }
  }
  const skinMap = mkTex(512, 512, (g, w, h) => {
    g.fillStyle = '#c89e82'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      const x = Math.random() * w, y = Math.random() * h, r = 16 + Math.random() * 44;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      const col = Math.random() > 0.5 ? '216,170,140' : '168,122,98';
      gr.addColorStop(0, `rgba(${col},0.16)`); gr.addColorStop(1, `rgba(${col},0)`);
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    const stGrad = g.createLinearGradient(0, h * 0.55, 0, h);
    stGrad.addColorStop(0, 'rgba(62,48,40,0)');
    stGrad.addColorStop(0.5, 'rgba(58,44,36,0.16)');
    stGrad.addColorStop(1, 'rgba(48,36,30,0.28)');
    g.fillStyle = stGrad; g.fillRect(0, h * 0.55, w, h * 0.45);
    for (let i = 0; i < 1800; i++) {
      g.fillStyle = `rgba(48,34,26,${0.08 + Math.random() * 0.14})`;
      g.fillRect(Math.random() * w, h * 0.58 + Math.random() * h * 0.42, 1.2, 1.8);
    }
    pNoise(g, w, h, 2800, 0.015, 0.045, false);
    pNoise(g, w, h, 2000, 0.015, 0.04, true);
  }, 1, 1, true);
  const skinBump = mkTex(512, 512, (g, w, h) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
    pNoise(g, w, h, 5000, 0.05, 0.2, false);
    pNoise(g, w, h, 3200, 0.04, 0.14, true);
  }, 1, 1, false);
  const skinRough = mkTex(512, 512, (g, w, h) => {
    g.fillStyle = '#9e9e9e'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) {
      const x = Math.random() * w, y = Math.random() * h, r = 12 + Math.random() * 34;
      const v = Math.random() > 0.5 ? 128 : 185;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(${v},${v},${v},0.3)`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`);
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
  }, 1, 1, false);
  const hairTex = mkTex(256, 256, (g, w, h) => {
    g.fillStyle = '#3b281c'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 180; i++) {
      const x = Math.random() * w;
      g.strokeStyle = Math.random() > 0.45 ? 'rgba(92,64,44,0.45)' : 'rgba(24,16,11,0.55)';
      g.lineWidth = 1 + Math.random() * 2.2;
      g.beginPath(); g.moveTo(x, 0);
      g.bezierCurveTo(x + (Math.random() - 0.5) * 14, h * 0.35, x + (Math.random() - 0.5) * 18, h * 0.7, x + (Math.random() - 0.5) * 12, h);
      g.stroke();
    }
  }, 1, 1, true);
  function mkFab(baseHex, grimeHex) {
    const map = mkTex(256, 256, (g, w, h) => {
      g.fillStyle = baseHex; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(0,0,0,0.16)'; g.lineWidth = 1;
      for (let i = -h; i < w + h; i += 4) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); }
      g.strokeStyle = 'rgba(255,255,255,0.045)';
      for (let i = -h; i < w + h; i += 4) { g.beginPath(); g.moveTo(i, h); g.lineTo(i + h, 0); g.stroke(); }
      g.strokeStyle = 'rgba(0,0,0,0.22)'; g.setLineDash([4, 3]);
      g.beginPath(); g.moveTo(0, h * 0.5); g.lineTo(w, h * 0.5); g.stroke(); g.setLineDash([]);
      for (let i = 0; i < 24; i++) {
        const x = Math.random() * w, y = Math.random() * h, r = 14 + Math.random() * 38;
        const gr = g.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, grimeHex); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
      }
      pNoise(g, w, h, 2000, 0.02, 0.06, false);
    }, 2, 2, true);
    const bump = mkTex(256, 256, (g, w, h) => {
      g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#5e5e5e';
      for (let i = -h; i < w + h; i += 4) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); }
      g.strokeStyle = '#9c9c9c';
      for (let i = -h; i < w + h; i += 4) { g.beginPath(); g.moveTo(i, h); g.lineTo(i + h, 0); g.stroke(); }
      pNoise(g, w, h, 1400, 0.05, 0.14, false);
    }, 2, 2, false);
    return { map, bump };
  }
  const sFab = mkFab('#464e44', 'rgba(18,16,12,0.34)');
  const jFab = mkFab('#3a424c', 'rgba(16,16,18,0.32)');
  const chestPatchTex = mkTex(256, 84, (g, w, h) => {
    g.fillStyle = '#1b1d20'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#c89b52'; g.lineWidth = 5; g.strokeRect(4, 4, w - 8, h - 8);
    g.fillStyle = '#e7dcc8'; g.font = '700 32px ui-monospace, monospace';
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DALLAS', w / 2, h * 0.53);
  }, 1, 1, true);
  const shoulderPatchTex = mkTex(160, 160, (g, w, h) => {
    g.fillStyle = '#1d242e'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#c89b52'; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = '#d4a34a';
    g.beginPath(); g.moveTo(w / 2, 28); g.lineTo(w - 30, 80); g.lineTo(w / 2, 112); g.lineTo(30, 80); g.closePath(); g.fill();
    g.fillStyle = '#182028'; g.font = '700 20px ui-monospace, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('W-Y', w / 2, 74);
    g.fillStyle = '#e7dcc8'; g.font = '700 18px ui-monospace, monospace'; g.fillText('NOSTROMO', w / 2, 134);
  }, 1, 1, true);
  _dallasAssetsCache = {
    skinMat: new THREE.MeshStandardMaterial({ map: skinMap, bumpMap: skinBump, bumpScale: 0.0026, roughnessMap: skinRough, roughness: 0.68, metalness: 0.03 }),
    hairMat: new THREE.MeshStandardMaterial({ map: hairTex, bumpMap: hairTex, bumpScale: 0.008, roughness: 0.84, metalness: 0.04 }),
    beardMat: new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.92, metalness: 0.02 }),
    suitMat: new THREE.MeshStandardMaterial({ map: sFab.map, bumpMap: sFab.bump, bumpScale: 0.005, roughness: 0.88, metalness: 0.04 }),
    jacketMat: new THREE.MeshStandardMaterial({ map: jFab.map, bumpMap: jFab.bump, bumpScale: 0.005, roughness: 0.86, metalness: 0.05 }),
    collarMat: new THREE.MeshStandardMaterial({ map: jFab.map, bumpMap: jFab.bump, bumpScale: 0.005, roughness: 0.86, metalness: 0.05, side: THREE.DoubleSide }),
    gearMat: new THREE.MeshStandardMaterial({ color: 0x262522, roughness: 0.78, metalness: 0.14 }),
    leatherMat: new THREE.MeshStandardMaterial({ color: 0x2a1e16, roughness: 0.65, metalness: 0.1 }),
    metalMat: new THREE.MeshStandardMaterial({ color: 0x5c646c, roughness: 0.36, metalness: 0.82 }),
    soleMat: new THREE.MeshStandardMaterial({ color: 0x121315, roughness: 0.92 }),
    socketMat: new THREE.MeshStandardMaterial({ color: 0x1f1410, roughness: 0.9 }),
    scleraMat: new THREE.MeshStandardMaterial({ color: 0xe6e2dc, roughness: 0.25, metalness: 0.02 }),
    irisMat: new THREE.MeshStandardMaterial({ color: 0x4b3b28, roughness: 0.22, metalness: 0.08 }),
    pupilMat: new THREE.MeshBasicMaterial({ color: 0x0b0b0c }),
    fatigueMat: new THREE.MeshStandardMaterial({ color: 0x8a6458, roughness: 0.85, transparent: true, opacity: 0.42 }),
    chestPatchMat: new THREE.MeshStandardMaterial({ map: chestPatchTex, roughness: 0.75 }),
    shoulderPatchMat: new THREE.MeshStandardMaterial({ map: shoulderPatchTex, roughness: 0.72 }),
    slashMat: new THREE.MeshStandardMaterial({ color: 0x3b070a, roughness: 0.25, metalness: 0.15, emissive: 0x1a0204, emissiveIntensity: 0.35 }),
  };
  return _dallasAssetsCache;
}

function buildDallasUnit(opts = {}) { /* removed for basement-only branch */ }


// =========================================================================
// Executive Officer Kane (Nostromo) — Procedural Articulated Crewman Factory
// (Adapted from kane-viewer.html; supports facing +Z or -Z & seated pose)
// =========================================================================
let _kaneAssetsCache = null;
function getKaneAssets() {
  if (_kaneAssetsCache) return _kaneAssetsCache;
  function mkTex(w, h, draw, rx = 1, ry = 1, isSRGB = true) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    draw(g, w, h);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    if (isSRGB && 'colorSpace' in t) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }
  function pNoise(g, w, h, n, minA, maxA, bright) {
    for (let i = 0; i < n; i++) {
      const a = minA + Math.random() * (maxA - minA);
      g.fillStyle = bright ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`;
      g.fillRect(Math.random() * w, Math.random() * h, 0.7 + Math.random() * 2.0, 0.7 + Math.random() * 2.0);
    }
  }
  const skinMap = mkTex(512, 512, (g, w, h) => {
    g.fillStyle = '#d4b29c'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 85; i++) {
      const x = Math.random() * w, y = Math.random() * h, r = 16 + Math.random() * 44;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      const col = Math.random() > 0.5 ? '228,194,172' : '178,136,118';
      gr.addColorStop(0, `rgba(${col},0.16)`); gr.addColorStop(1, `rgba(${col},0)`);
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    pNoise(g, w, h, 2800, 0.014, 0.042, false);
    pNoise(g, w, h, 2000, 0.014, 0.038, true);
  }, 1, 1, true);
  const skinBump = mkTex(512, 512, (g, w, h) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
    pNoise(g, w, h, 5000, 0.045, 0.19, false);
    pNoise(g, w, h, 3200, 0.04, 0.14, true);
  }, 1, 1, false);
  const skinRough = mkTex(512, 512, (g, w, h) => {
    g.fillStyle = '#a4a4a4'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) {
      const x = Math.random() * w, y = Math.random() * h, r = 12 + Math.random() * 34;
      const v = Math.random() > 0.5 ? 132 : 192;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(${v},${v},${v},0.3)`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`);
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
  }, 1, 1, false);
  const hairTex = mkTex(256, 256, (g, w, h) => {
    g.fillStyle = '#2d1c14'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 200; i++) {
      const x = Math.random() * w;
      g.strokeStyle = Math.random() > 0.42 ? 'rgba(96,56,36,0.48)' : 'rgba(20,12,8,0.58)';
      g.lineWidth = 1 + Math.random() * 2.2;
      g.beginPath(); g.moveTo(x, 0);
      g.bezierCurveTo(x + (Math.random() - 0.5) * 20, h * 0.35, x + (Math.random() - 0.5) * 22, h * 0.7, x + (Math.random() - 0.5) * 14, h);
      g.stroke();
    }
  }, 1, 1, true);
  function mkFab(baseHex, grimeHex) {
    const map = mkTex(256, 256, (g, w, h) => {
      g.fillStyle = baseHex; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(0,0,0,0.14)'; g.lineWidth = 1;
      for (let i = -h; i < w + h; i += 4) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); }
      g.strokeStyle = 'rgba(255,255,255,0.05)';
      for (let i = -h; i < w + h; i += 4) { g.beginPath(); g.moveTo(i, h); g.lineTo(i + h, 0); g.stroke(); }
      g.strokeStyle = 'rgba(0,0,0,0.22)'; g.setLineDash([4, 3]);
      g.beginPath(); g.moveTo(0, h * 0.5); g.lineTo(w, h * 0.5); g.stroke(); g.setLineDash([]);
      for (let i = 0; i < 24; i++) {
        const x = Math.random() * w, y = Math.random() * h, r = 14 + Math.random() * 38;
        const gr = g.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, grimeHex); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
      }
      pNoise(g, w, h, 2000, 0.02, 0.06, false);
    }, 2, 2, true);
    const bump = mkTex(256, 256, (g, w, h) => {
      g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#606060';
      for (let i = -h; i < w + h; i += 4) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); }
      g.strokeStyle = '#9e9e9e';
      for (let i = -h; i < w + h; i += 4) { g.beginPath(); g.moveTo(i, h); g.lineTo(i + h, 0); g.stroke(); }
      pNoise(g, w, h, 1400, 0.05, 0.14, false);
    }, 2, 2, false);
    return { map, bump };
  }
  const sFab = mkFab('#676c64', 'rgba(22,20,16,0.32)');
  const tFab = mkFab('#494e4c', 'rgba(18,18,18,0.36)');
  const chestPatchTex = mkTex(256, 84, (g, w, h) => {
    g.fillStyle = '#181c1e'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#96a89c'; g.lineWidth = 5; g.strokeRect(4, 4, w - 8, h - 8);
    g.fillStyle = '#e5ece8'; g.font = '700 34px ui-monospace, monospace';
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('KANE', w / 2, h * 0.53);
  }, 1, 1, true);
  const shoulderPatchTex = mkTex(160, 160, (g, w, h) => {
    g.fillStyle = '#20262a'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#b4965a'; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = '#6bc48d';
    g.beginPath(); g.moveTo(w / 2, 28); g.lineTo(w - 30, 80); g.lineTo(w / 2, 112); g.lineTo(30, 80); g.closePath(); g.fill();
    g.fillStyle = '#14201a'; g.font = '700 22px ui-monospace, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('XO', w / 2, 74);
    g.fillStyle = '#e7ece8'; g.font = '700 18px ui-monospace, monospace'; g.fillText('NOSTROMO', w / 2, 134);
  }, 1, 1, true);
  _kaneAssetsCache = {
    skinMat: new THREE.MeshStandardMaterial({ map: skinMap, bumpMap: skinBump, bumpScale: 0.0024, roughnessMap: skinRough, roughness: 0.68, metalness: 0.03 }),
    hairMat: new THREE.MeshStandardMaterial({ map: hairTex, bumpMap: hairTex, bumpScale: 0.009, roughness: 0.82, metalness: 0.04 }),
    suitMat: new THREE.MeshStandardMaterial({ map: sFab.map, bumpMap: sFab.bump, bumpScale: 0.005, roughness: 0.88, metalness: 0.04 }),
    trimMat: new THREE.MeshStandardMaterial({ map: tFab.map, bumpMap: tFab.bump, bumpScale: 0.0045, roughness: 0.84, metalness: 0.06 }),
    collarMat: new THREE.MeshStandardMaterial({ map: tFab.map, bumpMap: tFab.bump, bumpScale: 0.0045, roughness: 0.84, metalness: 0.06, side: THREE.DoubleSide }),
    undershirtMat: new THREE.MeshStandardMaterial({ color: 0x3b3f3d, roughness: 0.9 }),
    gearMat: new THREE.MeshStandardMaterial({ color: 0x222524, roughness: 0.78, metalness: 0.16 }),
    leatherMat: new THREE.MeshStandardMaterial({ color: 0x261d17, roughness: 0.66, metalness: 0.1 }),
    metalMat: new THREE.MeshStandardMaterial({ color: 0x626a70, roughness: 0.36, metalness: 0.82 }),
    cableMat: new THREE.MeshStandardMaterial({ color: 0x1a1e20, roughness: 0.55, metalness: 0.25 }),
    soleMat: new THREE.MeshStandardMaterial({ color: 0x101213, roughness: 0.92 }),
    socketMat: new THREE.MeshStandardMaterial({ color: 0x1f1716, roughness: 0.9 }),
    scleraMat: new THREE.MeshStandardMaterial({ color: 0xe6e4df, roughness: 0.24, metalness: 0.02 }),
    irisMat: new THREE.MeshStandardMaterial({ color: 0x5c6860, roughness: 0.22, metalness: 0.08 }),
    pupilMat: new THREE.MeshBasicMaterial({ color: 0x0b0b0c }),
    fatigueMat: new THREE.MeshStandardMaterial({ color: 0x765c58, roughness: 0.88, transparent: true, opacity: 0.48 }),
    mouthMat: new THREE.MeshStandardMaterial({ color: 0x8f5b52, roughness: 0.72 }),
    chestPatchMat: new THREE.MeshStandardMaterial({ map: chestPatchTex, roughness: 0.72 }),
    shoulderPatchMat: new THREE.MeshStandardMaterial({ map: shoulderPatchTex, roughness: 0.72 }),
    commsLedMat: new THREE.MeshStandardMaterial({ color: 0x10281c, emissive: 0x58bc82, emissiveIntensity: 2.0 }),
  };
  return _kaneAssetsCache;
}

function buildKaneUnit(opts = {}) { /* removed for basement-only branch */ }

// =========================================================================
// ASH (Hyperdyne Systems 120-A/2 Science Officer) — Cached procedural rig
// =========================================================================
let _ashAssets = null;
function getAshAssets() {
  if (_ashAssets) return _ashAssets;
  const skinTex = makeCanvas(256, 256, (c, w, h) => {
    c.fillStyle = '#d8c4b4'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 650; i++) {
      c.fillStyle = `rgba(${150 + (i % 25)},${120 + (i % 20)},${105 + (i % 18)},0.06)`;
      c.fillRect((i * 53) % w, (i * 97) % h, 2, 2);
    }
    const g = c.createRadialGradient(w * 0.5, h * 0.5, 18, w * 0.5, h * 0.5, 110);
    g.addColorStop(0, 'rgba(255,244,236,0.12)');
    g.addColorStop(1, 'rgba(130,108,96,0.12)');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  });
  const suitTex = makeCanvas(256, 256, (c, w, h) => {
    c.fillStyle = '#bfd5e4'; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,255,255,0.06)';
    for (let y = 0; y < h; y += 3) c.fillRect(0, y, w, 1);
    c.fillStyle = 'rgba(60,82,100,0.07)';
    for (let x = 0; x < w; x += 4) c.fillRect(x, 0, 1, h);
    c.fillStyle = 'rgba(40,56,70,0.12)';
    for (let i = 0; i < 40; i++) c.fillRect((i * 41) % w, (i * 67) % h, 14, 2);
  });
  _ashAssets = {
    skinMat: new THREE.MeshStandardMaterial({ map: skinTex, roughness: 0.44, metalness: 0.04 }),
    suitMat: new THREE.MeshStandardMaterial({ map: suitTex, roughness: 0.52, metalness: 0.05 }),
    pocketMat: new THREE.MeshStandardMaterial({ color: 0xa6c0d4, roughness: 0.56, metalness: 0.05 }),
    whiteMat: new THREE.MeshStandardMaterial({ color: 0xf4f7fa, roughness: 0.42, metalness: 0.04 }),
    hairMat: new THREE.MeshStandardMaterial({ color: 0x4b382c, roughness: 0.62, metalness: 0.08 }),
    beltMat: new THREE.MeshStandardMaterial({ color: 0x1b2026, roughness: 0.68 }),
    metalMat: new THREE.MeshStandardMaterial({ color: 0xaab4be, roughness: 0.28, metalness: 0.82 }),
    sneakerMat: new THREE.MeshStandardMaterial({ color: 0xf2f4f7, roughness: 0.46 }),
    soleMat: new THREE.MeshStandardMaterial({ color: 0x8d959e, roughness: 0.72 }),
    eyeWhiteMat: new THREE.MeshStandardMaterial({ color: 0xf6f8fa, roughness: 0.18 }),
    irisMat: new THREE.MeshStandardMaterial({ color: 0x3b4d5a, roughness: 0.16 }),
    pupilMat: new THREE.MeshStandardMaterial({ color: 0x0e1216, roughness: 0.12 }),
    mouthMat: new THREE.MeshStandardMaterial({ color: 0x7a4846, roughness: 0.52 }),
    wyGoldMat: new THREE.MeshStandardMaterial({ color: 0xd4a82a, metalness: 0.48, roughness: 0.34 }),
    wyNavyMat: new THREE.MeshStandardMaterial({ color: 0x1a2c4e, roughness: 0.48 }),
    patchRedMat: new THREE.MeshStandardMaterial({ color: 0xd04028, roughness: 0.52 }),
    creaseMat: new THREE.MeshStandardMaterial({ color: 0xa08878, roughness: 0.52 }),
    teethMat: new THREE.MeshStandardMaterial({ color: 0xf4f6f8, roughness: 0.28 }),
  };
  return _ashAssets;
}

function buildAshUnit(opts = {}) { /* removed for basement-only branch */ }

// =========================================================================
// PARKER (Chief Engineer) — Cached procedural rig (~1.88m broad build)
// =========================================================================
let _parkerAssets = null;
function getParkerAssets() {
  if (_parkerAssets) return _parkerAssets;
  const skinTex = makeCanvas(256, 256, (c, w, h) => {
    c.fillStyle = '#5c3b28'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 800; i++) {
      c.fillStyle = i % 3 === 0 ? 'rgba(130,86,56,0.10)' : 'rgba(32,18,12,0.12)';
      c.fillRect((i * 47) % w, (i * 83) % h, 2, 2);
    }
    // subtle sweat sheen gradient
    const g = c.createRadialGradient(w * 0.5, h * 0.4, 15, w * 0.5, h * 0.5, 115);
    g.addColorStop(0, 'rgba(180,128,88,0.14)');
    g.addColorStop(1, 'rgba(20,12,8,0.15)');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  });
  const suitTex = makeCanvas(256, 256, (c, w, h) => {
    c.fillStyle = '#625d49'; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,255,255,0.04)';
    for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 1);
    c.fillStyle = 'rgba(28,24,16,0.16)';
    for (let i = 0; i < 70; i++) c.fillRect((i * 37) % w, (i * 71) % h, 10 + (i % 12), 4 + (i % 6));
  });
  _parkerAssets = {
    skinMat: new THREE.MeshStandardMaterial({ map: skinTex, roughness: 0.42, metalness: 0.05 }),
    suitMat: new THREE.MeshStandardMaterial({ map: suitTex, roughness: 0.78, metalness: 0.04 }),
    trimMat: new THREE.MeshStandardMaterial({ color: 0x484434, roughness: 0.80 }),
    hairMat: new THREE.MeshStandardMaterial({ color: 0x161210, roughness: 0.90 }),
    bandMat: new THREE.MeshStandardMaterial({ color: 0x35523b, roughness: 0.76 }),
    beltMat: new THREE.MeshStandardMaterial({ color: 0x221e1a, roughness: 0.72 }),
    metalMat: new THREE.MeshStandardMaterial({ color: 0x8e969e, roughness: 0.38, metalness: 0.72 }),
    bootMat: new THREE.MeshStandardMaterial({ color: 0x1c1816, roughness: 0.62, metalness: 0.12 }),
    ragMat: new THREE.MeshStandardMaterial({ color: 0xa23828, roughness: 0.86 }),
    patchMat: new THREE.MeshStandardMaterial({ color: 0xc8c0aa, roughness: 0.70 }),
    eyeWhiteMat: new THREE.MeshStandardMaterial({ color: 0xf2f0ea, roughness: 0.22 }),
    pupilMat: new THREE.MeshStandardMaterial({ color: 0x120d0a, roughness: 0.16 }),
    mouthMat: new THREE.MeshStandardMaterial({ color: 0x42241a, roughness: 0.58 }),
  };
  return _parkerAssets;
}

function buildParkerUnit(opts = {}) { /* removed for basement-only branch */ }

// =========================================================================
// LAMBERT (Navigator) — Cached procedural rig (~1.68m narrower build)
// =========================================================================
let _lambertAssets = null;
function getLambertAssets() {
  if (_lambertAssets) return _lambertAssets;
  const skinTex = makeCanvas(256, 256, (c, w, h) => {
    c.fillStyle = '#dec0a8'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 550; i++) {
      c.fillStyle = `rgba(${160 + (i % 20)},${125 + (i % 15)},${105 + (i % 15)},0.06)`;
      c.fillRect((i * 59) % w, (i * 89) % h, 2, 2);
    }
  });
  const suitTex = makeCanvas(256, 256, (c, w, h) => {
    c.fillStyle = '#5a635b'; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,255,255,0.04)';
    for (let y = 0; y < h; y += 3) c.fillRect(0, y, w, 1);
    c.fillStyle = 'rgba(30,36,30,0.12)';
    for (let i = 0; i < 45; i++) c.fillRect((i * 43) % w, (i * 61) % h, 12, 3);
  });
  _lambertAssets = {
    skinMat: new THREE.MeshStandardMaterial({ map: skinTex, roughness: 0.48, metalness: 0.03 }),
    suitMat: new THREE.MeshStandardMaterial({ map: suitTex, roughness: 0.72, metalness: 0.06 }),
    panelMat: new THREE.MeshStandardMaterial({ color: 0x454e49, roughness: 0.76 }),
    hairMat: new THREE.MeshStandardMaterial({ color: 0x62442c, roughness: 0.78 }),
    hairHiMat: new THREE.MeshStandardMaterial({ color: 0x7c5c3e, roughness: 0.82 }),
    beltMat: new THREE.MeshStandardMaterial({ color: 0x242622, roughness: 0.72 }),
    metalMat: new THREE.MeshStandardMaterial({ color: 0x9aa2aa, roughness: 0.34, metalness: 0.76 }),
    bootMat: new THREE.MeshStandardMaterial({ color: 0x1a1c1e, roughness: 0.60, metalness: 0.14 }),
    patchMat: new THREE.MeshStandardMaterial({ color: 0xd0c6ae, roughness: 0.65 }),
    eyeWhiteMat: new THREE.MeshStandardMaterial({ color: 0xf6f6f2, roughness: 0.22 }),
    pupilMat: new THREE.MeshStandardMaterial({ color: 0x1a1c20, roughness: 0.16 }),
    mouthMat: new THREE.MeshStandardMaterial({ color: 0x945854, roughness: 0.50 }),
  };
  return _lambertAssets;
}

function buildLambertUnit(opts = {}) { /* removed for basement-only branch */ }

// =========================================================================
// BRETT (Engineering Technician) — Cached procedural rig (~1.78m lean)
// =========================================================================
let _brettAssets = null;
function getBrettAssets() {
  if (_brettAssets) return _brettAssets;
  const skinTex = makeCanvas(256, 256, (c, w, h) => {
    c.fillStyle = '#c8a68b'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      c.fillStyle = i % 2 === 0 ? 'rgba(90,72,58,0.10)' : 'rgba(210,180,150,0.06)';
      c.fillRect((i * 51) % w, (i * 79) % h, 2, 2);
    }
  });
  const hawaiiTex = makeCanvas(256, 256, (c, w, h) => {
    c.fillStyle = '#255c8a'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#e8f0f6';
    for (let y = 18; y < h; y += 52) {
      for (let x = 18; x < w; x += 52) {
        const ox = x + ((y / 52) % 2) * 20;
        c.beginPath(); c.arc(ox, y, 8, 0, Math.PI * 2); c.fill();
        c.fillRect(ox - 12, y - 3, 24, 6);
        c.fillRect(ox - 3, y - 12, 6, 24);
      }
    }
  });
  const capFrontTex = makeCanvas(128, 64, (c, w, h) => {
    c.fillStyle = '#eae6de'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#d4882a'; c.fillRect(20, 18, w - 40, 10);
    c.fillStyle = '#1d4f91'; c.font = '700 18px ui-monospace, monospace';
    c.textAlign = 'center'; c.fillText('NOSTROMO', w / 2, 46);
  });
  _brettAssets = {
    skinMat: new THREE.MeshStandardMaterial({ map: skinTex, roughness: 0.58 }),
    pantsMat: new THREE.MeshStandardMaterial({ color: 0x4c5f70, roughness: 0.78 }),
    hawaiiMat: new THREE.MeshStandardMaterial({ map: hawaiiTex, roughness: 0.74 }),
    underMat: new THREE.MeshStandardMaterial({ color: 0xdad7ce, roughness: 0.80 }),
    kerchiefMat: new THREE.MeshStandardMaterial({ color: 0xa8342e, roughness: 0.82 }),
    capRedMat: new THREE.MeshStandardMaterial({ color: 0xa82820, roughness: 0.72 }),
    capFrontMat: new THREE.MeshStandardMaterial({ map: capFrontTex, roughness: 0.68 }),
    hairMat: new THREE.MeshStandardMaterial({ color: 0x2f2824, roughness: 0.88 }),
    beltMat: new THREE.MeshStandardMaterial({ color: 0x262220, roughness: 0.72 }),
    metalMat: new THREE.MeshStandardMaterial({ color: 0x9aa2aa, roughness: 0.36, metalness: 0.78 }),
    wristBandMat: new THREE.MeshStandardMaterial({ color: 0x2e649a, roughness: 0.86 }),
    patchMat: new THREE.MeshStandardMaterial({ color: 0xd4882a, roughness: 0.54 }),
    sneakerMat: new THREE.MeshStandardMaterial({ color: 0x3c4248, roughness: 0.72 }),
    soleMat: new THREE.MeshStandardMaterial({ color: 0xe6e4dc, roughness: 0.64 }),
    eyeWhiteMat: new THREE.MeshStandardMaterial({ color: 0xf4f2ec, roughness: 0.24 }),
    pupilMat: new THREE.MeshStandardMaterial({ color: 0x161412, roughness: 0.16 }),
    mouthMat: new THREE.MeshStandardMaterial({ color: 0x764c44, roughness: 0.58 }),
  };
  return _brettAssets;
}

function buildBrettUnit(opts = {}) { /* removed for basement-only branch */ }


function createLavaLamp(x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  addObj(g);
  const metalMat = new THREE.MeshStandardMaterial({ color: 0xb0bac4, metalness: 0.85, roughness: 0.22 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xffb84d, emissive: 0x662808, emissiveIntensity: 0.45, transparent: true, opacity: 0.48, roughness: 0.12
  });
  const blobMat = new THREE.MeshStandardMaterial({ color: 0xff5a1a, emissive: 0xff4810, emissiveIntensity: 1.4, roughness: 0.2 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.07, 0.09, 14), metalMat);
  base.position.set(0, 0.045, 0);
  g.add(base);
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.062, 0.28, 16), glassMat);
  cone.position.set(0, 0.23, 0);
  g.add(cone);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.025, 0.05, 14), metalMat);
  cap.position.set(0, 0.39, 0);
  g.add(cap);
  for (let i = 0; i < 4; i++) {
    const blob = new THREE.Mesh(new THREE.SphereGeometry(0.022 + (i % 2) * 0.008, 10, 8), blobMat);
    blob.position.set((i % 2 === 0 ? 0.01 : -0.01), 0.14 + i * 0.04, 0);
    g.add(blob);
    lavaBlobs.push({ mesh: blob, minY: 0.12, maxY: 0.32, phase: i * 1.6, speed: 0.65 + i * 0.12 });
  }
  const light = new THREE.PointLight(0xff7828, 0.85, 3.2, 2);
  light.position.set(0, 0.24, 0);
  g.add(light);
  return g;
}

function createRadarCRT(x, y, z, rotY) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY || 0;
  addObj(g);
  const boxMat = new THREE.MeshStandardMaterial({ color: 0x22282e, metalness: 0.6, roughness: 0.4 });
  const crt = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.26), boxMat);
  crt.position.set(0, 0.14, 0);
  g.add(crt);
  const dialTex = makeCanvas(256, 256, (c, w, h) => {
    c.fillStyle = '#03140a';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#1f7a44';
    c.lineWidth = 3;
    for (const r of [40, 80, 115]) { c.beginPath(); c.arc(w / 2, h / 2, r, 0, Math.PI * 2); c.stroke(); }
    c.beginPath(); c.moveTo(w / 2, 10); c.lineTo(w / 2, h - 10); c.moveTo(10, h / 2); c.lineTo(w - 10, h / 2); c.stroke();
  });
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.24, 0.22),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x39ff88, emissiveMap: dialTex, emissiveIntensity: 1.15 })
  );
  screen.position.set(0, 0.15, 0.134);
  g.add(screen);
  const sweep = new THREE.Group();
  sweep.position.set(0, 0.15, 0.138);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.095, 0.004), new THREE.MeshBasicMaterial({ color: 0x9effc8 }));
  arm.position.set(0, 0.047, 0);
  sweep.add(arm);
  g.add(sweep);
  radarSweeps.push(sweep);
}

function createJonesyCarrier(x, y, z, rotY) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY || 0;
  addObj(g);
  const shellTex = makeCanvas(256, 128, (c, w, h) => {
    c.fillStyle = '#d8d6ce';
    c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(70, 68, 62, 0.16)';
    for (let i = 0; i < 45; i++) {
      c.fillRect((i * 47) % w, (i * 29) % h, 10 + (i % 14), 3 + (i % 5));
    }
    c.fillStyle = '#c4c7c4';
    c.fillRect(0, h - 22, w, 22);
  });
  const crateMat = new THREE.MeshStandardMaterial({ map: shellTex, roughness: 0.68, metalness: 0.12 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x181b1f, roughness: 0.48, metalness: 0.35 });
  const barMat = new THREE.MeshStandardMaterial({ color: 0xb0bac4, metalness: 0.88, roughness: 0.22 });
  const catMat = new THREE.MeshStandardMaterial({ color: 0xd96b27, roughness: 0.72 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x8eff4a });
  const bot = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.56), crateMat);
  bot.position.set(0, 0.08, 0);
  const clearTopMat = new THREE.MeshStandardMaterial({
    color: 0xc8f0ff, transparent: true, opacity: 0.22, roughness: 0.08, metalness: 0.35, side: THREE.DoubleSide, depthWrite: false
  });
  const top = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.03, 0.52), clearTopMat);
  top.position.set(0, 0.39, 0);
  g.add(bot, top);
  for (const sx of [-0.19, 0.19]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.06, 0.56), trimMat);
    rail.position.set(sx, 0.38, 0);
    g.add(rail);
    const latch = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.06, 0.08), barMat);
    latch.position.set(sx + (sx > 0 ? 0.025 : -0.025), 0.17, 0);
    g.add(latch);
  }
  for (const sz of [-0.26, 0.26]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.04), trimMat);
    rail.position.set(0, 0.38, sz);
    g.add(rail);
  }
  // Red & blue Weyland-Yutani / Nostromo company decals on both sides
  const decalTex = makeCanvas(256, 64, (c, w, h) => {
    c.fillStyle = '#d4d2ca';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#c82820';
    c.fillRect(10, 10, w - 20, 14);
    c.fillStyle = '#1e58a8';
    c.fillRect(10, 28, w - 20, 14);
    c.fillStyle = '#181b1f';
    c.font = '700 13px ui-monospace, monospace';
    c.fillText('USCSS NOSTROMO // BIO-UNIT', 14, 57);
  });
  const decalMat = new THREE.MeshStandardMaterial({ map: decalTex, roughness: 0.5 });
  for (const sx of [-1, 1]) {
    const decal = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.10), decalMat);
    decal.position.set(sx * 0.212, 0.09, 0);
    decal.rotation.y = sx * Math.PI / 2;
    g.add(decal);
  }
  for (const sx of [-0.19, 0.19]) {
    for (const sz of [-0.25, 0.25]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.18, 0.045), trimMat);
      post.position.set(sx, 0.24, sz);
      g.add(post);
    }
  }
  for (let i = -2; i <= 2; i++) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.2, 6), barMat);
    bar.position.set(i * 0.06, 0.22, 0.27);
    g.add(bar);
  }
  const catGroup = new THREE.Group();
  g.add(catGroup);
  g.userData.catGroup = catGroup;
  const catBody = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), catMat);
  catBody.scale.set(0.9, 0.75, 1.35);
  catBody.position.set(0, 0.21, -0.04);
  const catHead = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), catMat);
  catHead.position.set(0, 0.28, 0.1);
  catGroup.add(catBody, catHead);
  for (const ex of [-0.042, 0.042]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.048, 4), catMat);
    ear.position.set(ex, 0.35, 0.09);
    catGroup.add(ear);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 6), eyeMat);
    eye.position.set(ex * 0.65, 0.29, 0.165);
    catGroup.add(eye);
  }
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.2, -0.18);
  const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.14, 4, 6), catMat);
  tail.rotation.x = Math.PI / 3;
  tail.position.set(0, 0.05, -0.06);
  tailPivot.add(tail);
  catGroup.add(tailPivot);
  jonesyTail = tailPivot;
  return g;
}

function makeCrtScreenTex(header, lines, accent, opts) {
  const o = opts || {};
  const w = o.w || 512, h = o.h || 256;
  const bgCol = o.bg || '#06110c';
  const hdrCol = o.headerColor || accent;
  const code = o.code || 'TERM-1979';
  const tex = makeCanvas(w, h, (g, cw, ch) => {
    // Deep dark bezel
    g.fillStyle = '#0e110f';
    g.fillRect(0, 0, cw, ch);
    g.fillStyle = '#1d221f';
    g.fillRect(4, 4, cw - 8, ch - 8);

    // Phosphor CRT glass background with soft vignette
    const pad = Math.max(8, Math.round(ch * 0.045));
    const sw = cw - pad * 2, sh = ch - pad * 2;
    g.fillStyle = bgCol;
    g.fillRect(pad, pad, sw, sh);
    const vig = g.createRadialGradient(cw / 2, ch / 2, Math.min(sw, sh) * 0.18, cw / 2, ch / 2, Math.max(sw, sh) * 0.72);
    vig.addColorStop(0, 'rgba(255,255,255,0.05)');
    vig.addColorStop(0.7, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.48)');
    g.fillStyle = vig;
    g.fillRect(pad, pad, sw, sh);

    // Inner phosphor frame border
    g.strokeStyle = accent;
    g.lineWidth = Math.max(2, Math.round(ch * 0.015));
    g.globalAlpha = 0.78;
    g.strokeRect(pad + 3, pad + 3, sw - 6, sh - 6);
    g.globalAlpha = 1;

    // Header status bar
    const hh = Math.max(24, Math.round(ch * 0.17));
    g.fillStyle = 'rgba(0,0,0,0.45)';
    g.fillRect(pad + 4, pad + 4, sw - 8, hh);
    g.fillStyle = accent;
    g.globalAlpha = 0.22;
    g.fillRect(pad + 4, pad + 4, sw - 8, hh);
    g.globalAlpha = 1;
    g.fillStyle = accent;
    g.fillRect(pad + 4, pad + 4 + hh - 2, sw - 8, 2);

    // Small status indicator dot
    const dotR = Math.max(3, Math.round(hh * 0.16));
    g.fillStyle = hdrCol;
    g.beginPath();
    g.arc(pad + 14 + dotR, pad + 4 + hh / 2, dotR, 0, Math.PI * 2);
    g.fill();

    // Header text
    const hFont = Math.max(11, Math.round(hh * 0.44));
    g.fillStyle = hdrCol;
    g.font = '700 ' + hFont + 'px ui-monospace, monospace';
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.fillText(header, pad + 22 + dotR * 2, pad + 4 + hh / 2, sw - 120);
    g.textAlign = 'right';
    g.globalAlpha = 0.7;
    g.fillText(code, cw - pad - 12, pad + 4 + hh / 2);
    g.globalAlpha = 1;

    // Body readout lines with subtle phosphor glow
    const bodyTop = pad + 4 + hh + Math.round(ch * 0.08);
    const bodyBot = ch - pad - Math.max(18, Math.round(ch * 0.13));
    const step = lines.length > 0 ? (bodyBot - bodyTop) / Math.max(1, lines.length) : 28;
    const bFont = Math.max(11, Math.round(Math.min(ch * 0.105, step * 0.62)));
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    for (let i = 0; i < lines.length; i++) {
      const ln = lines[i];
      const txt = typeof ln === 'string' ? ln : ln.text;
      const col = (typeof ln === 'object' && ln.color) ? ln.color : accent;
      const ly = bodyTop + (i + 0.5) * step;
      g.save();
      g.shadowColor = col;
      g.shadowBlur = 4;
      g.fillStyle = col;
      g.font = '700 ' + bFont + 'px ui-monospace, monospace';
      g.fillText(txt, pad + 14, ly, sw - 28);
      g.restore();
    }

    // Bottom command prompt line
    const footY = ch - pad - Math.max(10, Math.round(ch * 0.065));
    g.fillStyle = 'rgba(0,0,0,0.35)';
    g.fillRect(pad + 4, footY - Math.round(ch * 0.045), sw - 8, Math.round(ch * 0.085));
    g.fillStyle = accent;
    g.globalAlpha = 0.78;
    g.font = '700 ' + Math.max(10, Math.round(ch * 0.055)) + 'px ui-monospace, monospace';
    g.textBaseline = 'middle';
    g.fillText('> READY _', pad + 14, footY);
    g.globalAlpha = 1;

    // Fine horizontal CRT scanlines
    g.fillStyle = 'rgba(0,0,0,0.22)';
    const scanStep = Math.max(3, Math.round(ch / 70));
    for (let sy = pad; sy < ch - pad; sy += scanStep) {
      g.fillRect(pad, sy, sw, 1);
    }

    // Corner bezel screws
    for (const [bx, by] of [[10, 10], [cw - 10, 10], [10, ch - 10], [cw - 10, ch - 10]]) {
      g.fillStyle = '#090b09';
      g.beginPath(); g.arc(bx, by, 2.2, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#4e544d';
      g.beginPath(); g.arc(bx - 0.5, by - 0.5, 1.0, 0, Math.PI * 2); g.fill();
    }
  });
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeDoorSignTex(label, accent, opts) {
  const o = opts || {};
  const w = o.w || 512, h = o.h || 128;
  const textCol = o.text || '#efe8d8';
  const subTxt = o.sub || 'USCSS NOSTROMO // W-Y STD-1979';
  const tex = makeCanvas(w, h, (g, cw, ch) => {
    let seed = 19791001;
    for (let i = 0; i < label.length; i++) seed = (seed * 31 + label.charCodeAt(i)) >>> 0;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

    // Recessed dark gunmetal bezel
    g.fillStyle = '#141714';
    g.fillRect(0, 0, cw, ch);
    g.fillStyle = '#262b25';
    g.fillRect(5, 5, cw - 10, ch - 10);

    // Inner backlit charcoal plate
    const bg = g.createLinearGradient(0, 10, 0, ch - 10);
    bg.addColorStop(0, '#1d221e');
    bg.addColorStop(0.5, '#151916');
    bg.addColorStop(1, '#101310');
    g.fillStyle = bg;
    g.fillRect(10, 10, cw - 20, ch - 20);

    // Accent bar on left + top/bottom edge rules
    g.fillStyle = accent;
    g.fillRect(10, 10, 16, ch - 20);
    g.fillRect(10, 10, cw - 20, 4);
    g.fillRect(10, ch - 14, cw - 20, 4);

    // Diagonal hazard ticks on right side
    g.save();
    g.beginPath();
    g.rect(cw - 88, 14, 78, ch - 28);
    g.clip();
    g.fillStyle = accent;
    g.globalAlpha = 0.85;
    for (let hx = cw - 105; hx < cw + 30; hx += 22) {
      g.beginPath();
      g.moveTo(hx, ch - 14);
      g.lineTo(hx + 10, ch - 14);
      g.lineTo(hx + 34, 14);
      g.lineTo(hx + 24, 14);
      g.closePath();
      g.fill();
    }
    g.restore();

    // Subtle divider before hazard ticks
    g.fillStyle = 'rgba(255,255,255,0.16)';
    g.fillRect(cw - 92, 16, 2, ch - 32);

    // Bold industrial uppercase title
    const tx = 40;
    const maxW = cw - tx - 104;
    const fontSize = Math.round(ch * 0.42);
    g.fillStyle = textCol;
    g.font = '800 ' + fontSize + 'px "Helvetica Neue", Arial, sans-serif';
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.fillText(label, tx, ch * 0.44, maxW);

    // Tiny technical footer rule + code
    g.fillStyle = accent;
    g.globalAlpha = 0.8;
    g.fillRect(tx, Math.round(ch * 0.71), Math.min(72, maxW * 0.28), 3);
    g.globalAlpha = 1;
    g.fillStyle = 'rgba(225,220,206,0.68)';
    g.font = '700 ' + Math.max(10, Math.round(ch * 0.115)) + 'px ui-monospace, monospace';
    g.textBaseline = 'middle';
    g.fillText(subTxt, tx, ch * 0.83, maxW);

    // Faint weathering / grime specks
    for (let i = 0; i < 160; i++) {
      g.fillStyle = rnd() < 0.55 ? 'rgba(0,0,0,0.18)' : 'rgba(255,250,235,0.06)';
      g.fillRect(Math.floor(rnd() * cw), Math.floor(rnd() * ch), 2, 2);
    }

    // Corner rivets
    for (const [bx, by] of [[18, 18], [cw - 18, 18], [18, ch - 18], [cw - 18, ch - 18]]) {
      g.fillStyle = '#0a0c0a';
      g.beginPath(); g.arc(bx, by, 3.2, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#6c7268';
      g.beginPath(); g.arc(bx - 0.6, by - 0.6, 1.8, 0, Math.PI * 2); g.fill();
    }
  });
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function addFramedPoster(x, y, z, rotY, title, sub, accent) {
  const tex = makeCanvas(640, 400, (c, w, h) => {
    let seed = 19790913;
    for (let i = 0; i < title.length; i++) seed = (seed * 31 + title.charCodeAt(i)) >>> 0;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

    // Outer recessed gunmetal bezel
    c.fillStyle = '#1b1e1a';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#2d322c';
    c.fillRect(8, 8, w - 16, h - 16);

    // Aged Sevastopol enamel face (warm muted bone/putty)
    const bg = c.createLinearGradient(0, 20, 0, h - 20);
    bg.addColorStop(0, '#cfc9ba');
    bg.addColorStop(0.55, '#c2bba9');
    bg.addColorStop(1, '#a9a290');
    c.fillStyle = bg;
    c.fillRect(16, 16, w - 32, h - 32);

    // Top color-coded header bar (Semiotic / Sevastopol style)
    const barH = 74;
    c.fillStyle = '#1d201c';
    c.fillRect(16, 16, w - 32, barH);
    c.fillStyle = accent;
    c.fillRect(16, 16, 22, barH);
    c.fillRect(16, 16 + barH - 8, w - 32, 8);

    // Diagonal hazard ticks on top-right of header bar
    c.save();
    c.beginPath();
    c.rect(w - 138, 16, 122, barH - 8);
    c.clip();
    c.fillStyle = accent;
    for (let hx = w - 150; hx < w + 20; hx += 24) {
      c.beginPath();
      c.moveTo(hx, 16 + barH);
      c.lineTo(hx + 10, 16 + barH);
      c.lineTo(hx + 34, 16);
      c.lineTo(hx + 24, 16);
      c.closePath();
      c.fill();
    }
    c.restore();

    // Small Semiotic geometric pictogram on the left side of header
    c.fillStyle = '#e8e2d5';
    c.font = '700 18px ui-monospace, monospace';
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    const isDanger = /survivor|basement|authorized|muthur|mu-th-ur|decontam/i.test(title + ' ' + sub);
    const codeTxt = isDanger ? 'NOTICE // PRIORITY' : 'FACILITY // STANDARD';
    c.fillText(codeTxt, 56, 16 + (barH - 8) / 2);

    // Left vertical icon box (Ron Cobb inspired rounded badge)
    const ix = 44, iy = 122, iw = 108, ih = 152;
    c.fillStyle = '#1c1f1b';
    c.fillRect(ix, iy, iw, ih);
    c.strokeStyle = accent;
    c.lineWidth = 6;
    c.strokeRect(ix + 6, iy + 6, iw - 12, ih - 12);
    c.fillStyle = accent;
    if (isDanger) {
      c.beginPath();
      c.moveTo(ix + iw / 2, iy + 32);
      c.lineTo(ix + iw - 24, iy + 114);
      c.lineTo(ix + 24, iy + 114);
      c.closePath();
      c.fill();
      c.fillStyle = '#1c1f1b';
      c.fillRect(ix + iw / 2 - 5, iy + 58, 10, 28);
      c.beginPath();
      c.arc(ix + iw / 2, iy + 99, 6, 0, Math.PI * 2);
      c.fill();
    } else {
      c.strokeStyle = '#e8e2d5';
      c.lineWidth = 7;
      c.strokeRect(ix + 26, iy + 32, iw - 52, 42);
      c.fillRect(ix + 26, iy + 88, iw - 52, 10);
      c.fillStyle = '#e8e2d5';
      c.fillRect(ix + 26, iy + 108, iw - 68, 10);
    }

    // Bold left-aligned industrial title & subtitle
    const tx = 178;
    const maxTw = w - tx - 44;
    c.fillStyle = '#181a17';
    c.font = '800 44px "Helvetica Neue", Arial, sans-serif';
    c.textAlign = 'left';
    c.textBaseline = 'alphabetic';
    c.fillText(title, tx, 178, maxTw);

    // Thin divider rule
    c.fillStyle = '#252924';
    c.fillRect(tx, 198, maxTw, 5);
    c.fillStyle = accent;
    c.fillRect(tx, 198, Math.min(120, maxTw * 0.35), 5);

    c.fillStyle = '#2b2f29';
    c.font = '700 24px ui-monospace, monospace';
    c.fillText(sub, tx, 240, maxTw);

    c.fillStyle = '#53574e';
    c.font = '600 16px ui-monospace, monospace';
    c.fillText('DIRECTIVE: MAINTAIN SEALED BULKHEADS', tx, 270, maxTw);

    // Footer technical strip
    c.fillStyle = '#222621';
    c.fillRect(16, h - 58, w - 32, 42);
    c.fillStyle = '#c8c2b2';
    c.font = '700 16px ui-monospace, monospace';
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillText('USCSS NOSTROMO  //  W-Y STD-1979', 36, h - 37);
    c.textAlign = 'right';
    c.fillStyle = accent;
    c.fillText('REF ' + String((seed % 899) + 100) + '-B', w - 36, h - 37);

    // Subtle weathering, scuffs & grime streaks
    for (let i = 0; i < 6; i++) {
      const sx = 24 + Math.floor(rnd() * (w - 48));
      const sw = 6 + Math.floor(rnd() * 14);
      const gr = c.createLinearGradient(0, 16, 0, 16 + 70 + rnd() * 120);
      gr.addColorStop(0, 'rgba(26,22,16,0.22)');
      gr.addColorStop(1, 'rgba(26,22,16,0)');
      c.fillStyle = gr;
      c.fillRect(sx, 16, sw, 190);
    }
    for (let i = 0; i < 700; i++) {
      const gx = Math.floor(rnd() * w);
      const gy = Math.floor(rnd() * h);
      c.fillStyle = rnd() < 0.6 ? 'rgba(20,18,14,0.08)' : 'rgba(245,240,228,0.08)';
      c.fillRect(gx, gy, 2, 2);
    }

    // Corner mounting bolts
    for (const [bx, by] of [[30, 30], [w - 30, 30], [30, h - 30], [w - 30, h - 30]]) {
      c.fillStyle = '#0e100d';
      c.beginPath(); c.arc(bx, by, 6, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#6c7268';
      c.beginPath(); c.arc(bx - 1, by - 1, 3.8, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#1d201c';
      c.lineWidth = 2;
      c.beginPath(); c.moveTo(bx - 3, by - 2); c.lineTo(bx + 2, by + 2); c.stroke();
    }
  });
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x20241f, roughness: 0.58, metalness: 0.52 });
  const back = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.96, 0.04), frameMat);
  back.position.z = -0.022;
  grp.add(back);
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(1.4, 0.88),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.42, metalness: 0.18 })
  );
  grp.add(face);
  addObj(grp);
}

function createAlienRig() {
  const root = new THREE.Group();
  const shell = new THREE.MeshStandardMaterial({
    color: 0x14181c, metalness: 0.78, roughness: 0.26,
    emissive: 0x0c1218, emissiveIntensity: 0.22
  });
  const belly = new THREE.MeshStandardMaterial({
    color: 0x2a1618, metalness: 0.32, roughness: 0.5,
    emissive: 0x140608, emissiveIntensity: 0.2
  });
  const bone = new THREE.MeshStandardMaterial({
    color: 0xe4dccb, metalness: 0.08, roughness: 0.32,
    emissive: 0x3a3428, emissiveIntensity: 0.2
  });
  const gum = new THREE.MeshStandardMaterial({
    color: 0x4a1216, metalness: 0.15, roughness: 0.45,
    emissive: 0x7a1820, emissiveIntensity: 0.85
  });

  function limb(a, b, r, mat) {
    const m = capsuleMesh(a, b, r, mat);
    m.castShadow = true;
    root.add(m);
  }

  limb(v3(0.11, 0.96, 0.02), v3(0.13, 0.46, 0.05), 0.065, shell);
  limb(v3(0.13, 0.46, 0.05), v3(0.12, 0.02, -0.02), 0.05, shell);
  limb(v3(-0.11, 0.96, 0.02), v3(-0.12, 0.44, -0.02), 0.065, shell);
  limb(v3(-0.12, 0.44, -0.02), v3(-0.14, 0.02, 0.1), 0.05, shell);
  for (const [fx, fz] of [[0.12, -0.02], [-0.14, 0.1]]) {
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.05, 0.22), shell);
    foot.position.set(fx, 0.025, fz - 0.06);
    foot.castShadow = true;
    root.add(foot);
    const heel = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.11, 5), shell);
    heel.position.set(fx, 0.03, fz + 0.08);
    heel.rotation.x = -Math.PI * 0.55;
    root.add(heel);
    for (let t = -1; t <= 1; t++) {
      const toe = new THREE.Mesh(new THREE.ConeGeometry(0.020, 0.24, 5), shell);
      toe.position.set(fx + t * 0.036, 0.022, fz - 0.25);
      toe.rotation.x = -Math.PI / 2;
      root.add(toe);
      const toeNail = new THREE.Mesh(new THREE.ConeGeometry(0.008, 0.065, 5), bone);
      toeNail.position.set(fx + t * 0.036, 0.022, fz - 0.36);
      toeNail.rotation.x = -Math.PI / 2;
      root.add(toeNail);
    }
  }
  limb(v3(0, 1.02, 0.04), v3(0, 1.5, -0.02), 0.15, shell);

  // Dorsal back spikes / biomechanical spinal fins along +Z
  const backSpikes = [
    { y: 1.52, z: 0.11, r: 0.034, h: 0.26, rx: 0.95, dx: -0.055 },
    { y: 1.52, z: 0.11, r: 0.034, h: 0.26, rx: 0.95, dx: 0.055 },
    { y: 1.38, z: 0.13, r: 0.032, h: 0.24, rx: 1.08, dx: -0.05 },
    { y: 1.38, z: 0.13, r: 0.032, h: 0.24, rx: 1.08, dx: 0.05 },
    { y: 1.24, z: 0.13, r: 0.028, h: 0.18, rx: 1.18, dx: 0 },
    { y: 1.11, z: 0.13, r: 0.025, h: 0.15, rx: 1.25, dx: 0 }
  ];
  for (const sp of backSpikes) {
    const spike = new THREE.Mesh(new THREE.ConeGeometry(sp.r, sp.h, 6), shell);
    spike.position.set(sp.dx, sp.y, sp.z + sp.h * 0.35);
    spike.rotation.x = sp.rx;
    spike.castShadow = true;
    root.add(spike);
  }

  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.18, 18, 14), shell);
  chest.scale.set(0.95, 1.15, 0.72);
  chest.position.set(0, 1.36, -0.03);
  chest.castShadow = true;
  root.add(chest);

  const abd = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 12), belly);
  abd.scale.set(0.85, 1.2, 0.65);
  abd.position.set(0, 1.12, -0.06);
  root.add(abd);

  limb(v3(0, 1.5, -0.02), v3(0, 1.66, -0.12), 0.065, shell);

  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.24, 28, 20), shell);
  dome.scale.set(0.62, 0.82, 1.85);
  dome.position.set(0, 1.74, 0.02);
  dome.rotation.x = 0.22;
  dome.castShadow = true;
  root.add(dome);

  for (let i = 0; i < 4; i++) {
    const tube = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.22, 3, 6), shell);
    tube.position.set((i - 1.5) * 0.045, 1.86, 0.12 + i * 0.02);
    tube.rotation.x = 0.7;
    root.add(tube);
  }

  limb(v3(0.16, 1.48, -0.02), v3(0.24, 1.05, -0.18), 0.045, shell);
  limb(v3(0.24, 1.05, -0.18), v3(0.28, 0.72, -0.42), 0.035, shell);
  limb(v3(-0.16, 1.48, -0.02), v3(-0.22, 1.02, -0.2), 0.045, shell);
  limb(v3(-0.22, 1.02, -0.2), v3(-0.26, 0.68, -0.46), 0.035, shell);
  for (const hx of [0.28, -0.26]) {
    for (let f = 0; f < 3; f++) {
      const cx = hx + (hx > 0 ? 0.022 : -0.022) * f;
      const cz = -0.54 - f * 0.02;
      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.22, 5), shell);
      claw.position.set(cx, 0.65, cz);
      claw.rotation.x = -Math.PI / 2 - 0.22;
      root.add(claw);
      const nail = new THREE.Mesh(new THREE.ConeGeometry(0.006, 0.055, 5), bone);
      nail.position.set(cx, 0.625, cz - 0.105);
      nail.rotation.x = -Math.PI / 2 - 0.22;
      root.add(nail);
    }
  }

  limb(v3(0, 0.95, 0.1), v3(0.04, 0.72, 0.42), 0.04, shell);
  limb(v3(0.04, 0.72, 0.42), v3(-0.02, 0.5, 0.78), 0.03, shell);
  const tailSegs = [
    [v3(0, 0.95, 0.1), v3(0.04, 0.72, 0.42), 3],
    [v3(0.04, 0.72, 0.42), v3(-0.02, 0.5, 0.78), 4]
  ];
  for (const [ta, tb, n] of tailSegs) {
    for (let i = 1; i <= n; i++) {
      const t = i / (n + 1);
      const p = new THREE.Vector3().lerpVectors(ta, tb, t);
      const tSpike = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.095, 5), shell);
      tSpike.position.set(p.x, p.y + 0.052, p.z + 0.015);
      tSpike.rotation.x = 0.55;
      root.add(tSpike);
    }
  }
  const blade = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.22, 5), shell);
  blade.position.set(-0.02, 0.45, 0.91);
  blade.rotation.x = Math.PI / 2;
  root.add(blade);

  const mouth = v3(0, 1.4, -0.4);
  const throat = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 12), gum);
  throat.position.copy(mouth);
  throat.position.z += 0.06;
  throat.visible = false;
  root.add(throat);

  for (let i = 0; i < 7; i++) {
    const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.055, 5), bone);
    const x = (i - 3) * 0.028;
    tooth.position.set(x, 1.44, -0.5);
    tooth.rotation.x = Math.PI * 0.85;
    root.add(tooth);
  }

  const jaw = new THREE.Group();
  jaw.position.set(0, 1.36, -0.3);
  const jawBone = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.05, 0.22), belly);
  jawBone.position.set(0, -0.03, -0.1);
  jaw.add(jawBone);
  for (let i = 0; i < 6; i++) {
    const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.013, 0.05, 5), bone);
    tooth.position.set((i - 2.5) * 0.03, -0.02, -0.2);
    tooth.rotation.x = -Math.PI * 0.8;
    jaw.add(tooth);
  }
  root.add(jaw);

  const inner = new THREE.Group();
  inner.position.copy(mouth);
  const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.04, 0.42, 8), gum);
  stalk.rotation.x = Math.PI / 2;
  stalk.position.set(0, 0, -0.12);
  inner.add(stalk);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), gum);
  tip.position.set(0, 0, -0.34);
  inner.add(tip);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.055, 4), bone);
    tooth.position.set(Math.cos(a) * 0.045, Math.sin(a) * 0.045, -0.36);
    tooth.rotation.x = Math.PI / 2;
    inner.add(tooth);
  }
  inner.visible = false;
  root.add(inner);

  const mawLight = new THREE.PointLight(0xffc8c0, 0, 3.2, 2);
  mawLight.position.copy(mouth);
  root.add(mawLight);

  // Pupils sit on local -Z, the same front as the mouth. A narrow snout:
  // the pair is close, just above the teeth, clear of the dome.
  function makeEye(x) {
    const eye = new THREE.Group();
    eye.position.set(x, 1.61, -0.5);
    const socket = new THREE.Mesh(
      new THREE.SphereGeometry(0.052, 14, 12),
      new THREE.MeshStandardMaterial({
        color: 0x07080a, roughness: 0.6, metalness: 0.2,
        emissive: 0x050607, emissiveIntensity: 0.2
      })
    );
    eye.add(socket);
    const sclera = new THREE.Mesh(
      new THREE.SphereGeometry(0.04, 16, 12),
      new THREE.MeshStandardMaterial({
        color: 0xd7dcc8, roughness: 0.32, metalness: 0.02,
        emissive: 0x243024, emissiveIntensity: 0.25
      })
    );
    sclera.position.z = -0.016;
    eye.add(sclera);
    const pupil = new THREE.Mesh(
      new THREE.SphereGeometry(0.016, 12, 10),
      new THREE.MeshBasicMaterial({ color: 0xd6ff4a })
    );
    pupil.scale.set(0.48, 1.2, 0.42);
    pupil.position.set(0, 0, -0.052);
    eye.add(pupil);
    const glint = new THREE.Mesh(
      new THREE.SphereGeometry(0.005, 6, 5),
      new THREE.MeshBasicMaterial({ color: 0xf3ffe4 })
    );
    glint.position.set(0.01, 0.012, -0.058);
    eye.add(glint);
    eye.userData.pupil = pupil;
    root.add(eye);
    return eye;
  }
  const eyes = [makeEye(-0.072), makeEye(0.072)];

  root.rotation.order = 'YXZ';
  addObj(root);
  const droolMat = new THREE.MeshStandardMaterial({
    color: 0xc2e6b0,
    emissive: 0x3a5230,
    emissiveIntensity: 0.45,
    roughness: 0.08,
    metalness: 0.15,
    transparent: true,
    opacity: 0.78
  });
  const drool = [];
  for (let i = 0; i < 5; i++) {
    const strand = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.006, 0.24, 6), droolMat);
    const x = (i - 2) * 0.036;
    const z = -0.44 - (i % 2) * 0.04;
    strand.position.set(x, 1.38, z);
    strand.visible = false;
    root.add(strand);
    drool.push({ mesh: strand, kind: 'strand', x, y0: 1.38, z, phase: i * 1.1 });
  }
  for (let i = 0; i < 4; i++) {
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), droolMat);
    drop.scale.set(0.75, 1.55, 0.75);
    const x = (i - 1.5) * 0.045;
    drop.position.set(x, 1.3, -0.46);
    drop.visible = false;
    root.add(drop);
    drool.push({ mesh: drop, kind: 'drop', x, y0: 1.34, z: -0.45 - (i % 2) * 0.04, phase: i * 0.25 });
  }

  for (const ch of root.children) {
    if (!ch.isLight) ch.userData.isProceduralPart = true;
  }
  const rig = { root, jaw, inner, throat, mouth, mawLight, eyes, drool, glbGroup: null, glbMixer: null, glbActions: null, glbCurAction: null, isDead: false };
  glbAlienRigs.push(rig);
  if (useGlbXenomorph) syncRigGlbDemo(rig);
  return rig;
}

let useGlbXenomorph = params.get('glb') !== '0';
let glbXenomorphBuffer = null;
let glbXenomorphLoading = false;
const glbAlienRigs = [];

function parseGLBToGroup(arrayBuffer, sharedCache = null) {
  const dv = new DataView(arrayBuffer);
  if (dv.getUint32(0, true) !== 0x46546C67) throw new Error('Invalid GLB header');
  const jsonLen = dv.getUint32(12, true);
  const jsonText = new TextDecoder().decode(new Uint8Array(arrayBuffer, 20, jsonLen));
  const gltf = JSON.parse(jsonText);
  const binOff = 20 + jsonLen + 8;

  const texCache = {};
  function loadGlbTexture(texInfo, colorSpace) {
    if (!texInfo || texInfo.index === undefined || !gltf.textures || !gltf.images) return null;
    const key = texInfo.index + ':' + colorSpace;
    if (texCache[key]) return texCache[key];
    const texDef = gltf.textures[texInfo.index];
    const imgDef = texDef && gltf.images[texDef.source];
    if (!imgDef || imgDef.bufferView === undefined) return null;
    const bv = gltf.bufferViews[imgDef.bufferView];
    const off = binOff + (bv.byteOffset || 0);
    const bytes = new Uint8Array(arrayBuffer, off, bv.byteLength);
    const blob = new Blob([bytes], { type: imgDef.mimeType || 'image/png' });
    const url = URL.createObjectURL(blob);
    const tex = new THREE.TextureLoader().load(url, () => URL.revokeObjectURL(url));
    tex.flipY = false;
    tex.colorSpace = colorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    texCache[key] = tex;
    return tex;
  }

  const mats = (sharedCache && sharedCache.mats) ? sharedCache.mats : (gltf.materials || []).map((m) => {
    const specGloss = m.extensions && m.extensions.KHR_materials_pbrSpecularGlossiness;
    const pbr = m.pbrMetallicRoughness || {};
    const bc = (specGloss && specGloss.diffuseFactor) || pbr.baseColorFactor || [1, 1, 1, 1];
    const em = m.emissiveFactor || [0, 0, 0];
    const map = loadGlbTexture((specGloss && specGloss.diffuseTexture) || pbr.baseColorTexture, THREE.SRGBColorSpace);
    const normalMap = loadGlbTexture(m.normalTexture, THREE.NoColorSpace);
    const mrMap = loadGlbTexture(pbr.metallicRoughnessTexture, THREE.NoColorSpace);
    const emissiveMap = loadGlbTexture(m.emissiveTexture, THREE.SRGBColorSpace);
    const matOpts = {
      color: new THREE.Color(bc[0], bc[1], bc[2]),
      metalness: pbr.metallicFactor !== undefined ? pbr.metallicFactor : (mrMap ? 1 : (specGloss ? 0.25 : 0)),
      roughness: pbr.roughnessFactor !== undefined ? pbr.roughnessFactor : (specGloss ? 0.35 : 1),
      emissive: new THREE.Color(em[0], em[1], em[2]),
      transparent: m.alphaMode === 'BLEND',
      opacity: bc[3] !== undefined ? bc[3] : 1
    };
    if (map) matOpts.map = map;
    if (normalMap) matOpts.normalMap = normalMap;
    if (mrMap) { matOpts.roughnessMap = mrMap; matOpts.metalnessMap = mrMap; }
    if (emissiveMap) matOpts.emissiveMap = emissiveMap;
    if (m.doubleSided) matOpts.side = THREE.DoubleSide;
    return new THREE.MeshStandardMaterial(matOpts);
  });
  if (sharedCache && !sharedCache.mats) sharedCache.mats = mats;

  function readAccessor(idx) {
    const acc = gltf.accessors[idx];
    const bv = gltf.bufferViews[acc.bufferView];
    const off = binOff + (bv.byteOffset || 0) + (acc.byteOffset || 0);
    const comps = acc.type === 'VEC4' ? 4 : (acc.type === 'VEC3' ? 3 : (acc.type === 'VEC2' ? 2 : (acc.type === 'MAT4' ? 16 : 1)));
    const len = acc.count * comps;
    const arrTypes = { 5121: [Uint8Array, 1], 5123: [Uint16Array, 2], 5125: [Uint32Array, 4], 5126: [Float32Array, 4] };
    const entry = arrTypes[acc.componentType];
    if (!entry) return null;
    const [TypedArr, elemSize] = entry;
    if (bv.byteStride && bv.byteStride !== comps * elemSize) {
      const out = new TypedArr(len);
      const src = new Uint8Array(arrayBuffer, off, acc.count * bv.byteStride);
      for (let i = 0; i < acc.count; i++) {
        const slice = src.slice(i * bv.byteStride, i * bv.byteStride + comps * elemSize);
        out.set(new TypedArr(slice.buffer), i * comps);
      }
      return out;
    }
    if (off % elemSize !== 0) {
      const copy = arrayBuffer.slice(off, off + len * elemSize);
      return new TypedArr(copy);
    }
    return new TypedArr(arrayBuffer, off, len);
  }

  const builtMeshes = (sharedCache && sharedCache.builtMeshes) ? sharedCache.builtMeshes : (gltf.meshes || []).map((meshDef) =>
    meshDef.primitives.map((prim) => {
      const geo = new THREE.BufferGeometry();
      const attrMap = [
        ['POSITION', 'position', 3],
        ['NORMAL', 'normal', 3],
        ['TEXCOORD_0', 'uv', 2],
        ['JOINTS_0', 'skinIndex', 4],
        ['WEIGHTS_0', 'skinWeight', 4]
      ];
      for (const [gltfAttr, threeAttr, size] of attrMap) {
        if (prim.attributes[gltfAttr] !== undefined) {
          const data = readAccessor(prim.attributes[gltfAttr]);
          if (data) geo.setAttribute(threeAttr, new THREE.BufferAttribute(data, size));
        }
      }
      if (prim.indices !== undefined) {
        const idx = readAccessor(prim.indices);
        if (idx) geo.setIndex(new THREE.BufferAttribute(idx, 1));
      }
      return { geo, mat: mats[prim.material] || new THREE.MeshStandardMaterial({ color: 0x14181c }) };
    })
  );
  if (sharedCache && !sharedCache.builtMeshes) sharedCache.builtMeshes = builtMeshes;

  const jointNodes = new Set();
  for (const sk of (gltf.skins || [])) {
    for (const ji of sk.joints) jointNodes.add(ji);
  }
  const nodeObjs = [];
  const bonesByName = {};
  const skinBindings = [];

  function buildGlbNode(nodeIdx) {
    const nd = gltf.nodes[nodeIdx];
    let obj;
    const isJoint = jointNodes.has(nodeIdx);
    if (nd.mesh !== undefined && !isJoint) {
      const prims = builtMeshes[nd.mesh];
      if (prims.length === 1) {
        const bm = prims[0];
        obj = nd.skin !== undefined ? new THREE.SkinnedMesh(bm.geo, bm.mat) : new THREE.Mesh(bm.geo, bm.mat);
        obj.castShadow = true;
        if (nd.skin !== undefined) {
          obj.frustumCulled = false;
          skinBindings.push({ mesh: obj, skinIndex: nd.skin });
        }
      } else {
        obj = new THREE.Group();
        for (const bm of prims) {
          const part = nd.skin !== undefined ? new THREE.SkinnedMesh(bm.geo, bm.mat) : new THREE.Mesh(bm.geo, bm.mat);
          part.castShadow = true;
          if (nd.skin !== undefined) {
            part.frustumCulled = false;
            skinBindings.push({ mesh: part, skinIndex: nd.skin });
          }
          obj.add(part);
        }
      }
    } else if (isJoint) {
      obj = new THREE.Bone();
    } else {
      obj = new THREE.Group();
    }
    if (nd.name) obj.name = nd.name;
    if (nd.matrix) {
      const m4 = new THREE.Matrix4().fromArray(nd.matrix);
      m4.decompose(obj.position, obj.quaternion, obj.scale);
    } else {
      if (nd.translation) obj.position.set(nd.translation[0], nd.translation[1], nd.translation[2]);
      if (nd.rotation) obj.quaternion.set(nd.rotation[0], nd.rotation[1], nd.rotation[2], nd.rotation[3]);
      if (nd.scale) obj.scale.set(nd.scale[0], nd.scale[1], nd.scale[2]);
    }
    obj.userData.restQ = obj.quaternion.clone();
    obj.userData.restP = obj.position.clone();
    nodeObjs[nodeIdx] = obj;
    if (obj.isBone && nd.name) bonesByName[nd.name] = obj;
    if (nd.children) {
      for (const cid of nd.children) obj.add(buildGlbNode(cid));
    }
    return obj;
  }

  const sceneDef = gltf.scenes[gltf.scene || 0];
  const group = new THREE.Group();
  for (const nid of sceneDef.nodes) group.add(buildGlbNode(nid));

  group.updateMatrixWorld(true);
  for (const { mesh, skinIndex } of skinBindings) {
    const skinDef = gltf.skins[skinIndex];
    const bones = skinDef.joints.map((ji) => nodeObjs[ji]);
    const boneInverses = [];
    if (skinDef.inverseBindMatrices !== undefined) {
      const ibmData = readAccessor(skinDef.inverseBindMatrices);
      for (let i = 0; i < bones.length; i++) {
        boneInverses.push(new THREE.Matrix4().fromArray(ibmData, i * 16));
      }
    }
    mesh.bind(new THREE.Skeleton(bones, boneInverses), new THREE.Matrix4());
  }

  const animations = [];
  for (let ai = 0; ai < (gltf.animations || []).length; ai++) {
    const animDef = gltf.animations[ai];
    const tracks = [];
    for (const ch of (animDef.channels || [])) {
      if (ch.target.node === undefined) continue;
      const targetObj = nodeObjs[ch.target.node];
      if (!targetObj) continue;
      const sampler = animDef.samplers && animDef.samplers[ch.sampler];
      if (!sampler) continue;
      const rawTimes = readAccessor(sampler.input);
      const rawVals = readAccessor(sampler.output);
      if (!rawTimes || !rawVals) continue;
      const times = rawTimes instanceof Float32Array ? rawTimes : new Float32Array(rawTimes);
      const vals = rawVals instanceof Float32Array ? rawVals : new Float32Array(rawVals);
      let track = null;
      if (ch.target.path === 'translation') {
        track = new THREE.VectorKeyframeTrack(targetObj.uuid + '.position', times, vals);
      } else if (ch.target.path === 'rotation') {
        track = new THREE.QuaternionKeyframeTrack(targetObj.uuid + '.quaternion', times, vals);
      } else if (ch.target.path === 'scale') {
        track = new THREE.VectorKeyframeTrack(targetObj.uuid + '.scale', times, vals);
      }
      if (track) {
        if (sampler.interpolation === 'STEP') track.setInterpolation(THREE.InterpolateDiscrete);
        tracks.push(track);
      }
    }
    if (tracks.length > 0) {
      animations.push(new THREE.AnimationClip(animDef.name || ('anim_' + ai), -1, tracks));
    }
  }

  group.userData.bones = bonesByName;
  group.userData.animations = animations;
  return group;
}

function syncRigGlbDemo(rig) {
  if (!rig || !rig.root) return;
  if (useGlbXenomorph) {
    if (!glbXenomorphBuffer) {
      if (!glbXenomorphLoading) {
        glbXenomorphLoading = true;
        fetch('assets/models/alien_isolation_xenomorph_rig.glb')
          .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
          .then((buf) => {
            glbXenomorphBuffer = buf;
            glbXenomorphLoading = false;
            applyXenoModelMode();
          })
          .catch((err) => {
            glbXenomorphLoading = false;
            useGlbXenomorph = false;
            applyXenoModelMode();
            console.warn('Could not load alien_isolation_xenomorph_rig.glb:', err);
            toast('GLB LOAD FAILED (USE LOCAL SERVER)');
          });
      }
      return;
    }
    if (!rig.glbGroup) {
      if (!syncRigGlbDemo._shared) syncRigGlbDemo._shared = {};
      const alienScene = parseGLBToGroup(glbXenomorphBuffer, syncRigGlbDemo._shared);
      alienScene.traverse((ch) => {
        if (ch.isMesh) {
          ch.castShadow = false;
          if (ch.isSkinnedMesh && ch.geometry) {
            const geo = ch.geometry;
            if (!geo.boundingSphere) geo.computeBoundingSphere();
            if (geo.boundingSphere && !geo.userData._cullPad) {
              geo.boundingSphere.radius *= 1.75;
              geo.userData._cullPad = true;
            }
            ch.frustumCulled = true;
          }
          if (ch.material) {
            const mats = Array.isArray(ch.material) ? ch.material : [ch.material];
            for (const m of mats) {
              if (m.metalness > 0.35) m.metalness = 0.35;
            }
          }
        }
      });
      alienScene.scale.setScalar(1);
      alienScene.position.set(0, 0, 0);
      const pivot = new THREE.Group();
      pivot.rotation.y = Math.PI;
      pivot.add(alienScene);
      rig.glbGroup = pivot;
      rig.root.add(pivot);
      const clips = alienScene.userData.animations || [];
      if (clips.length > 0) {
        rig.glbMixer = new THREE.AnimationMixer(alienScene);
        rig.glbActions = {};
        for (const clip of clips) {
          const shortName = clip.name.split('|').pop().toLowerCase();
          rig.glbActions[shortName] = rig.glbMixer.clipAction(clip);
        }
        if (!rig.glbActions.run1 && rig.glbActions.run) rig.glbActions.run1 = rig.glbActions.run;
        if (!rig.glbActions.die && rig.glbActions.death) rig.glbActions.die = rig.glbActions.death;
        if (!rig.glbActions.kill1 && rig.glbActions.attack1) rig.glbActions.kill1 = rig.glbActions.attack1;
        const startName = rig.isDead ? 'die' : 'idle';
        const startAct = rig.glbActions[startName] || rig.glbActions.idle || rig.glbActions[Object.keys(rig.glbActions)[0]];
        if (startAct) {
          startAct.play();
          if (rig.isDead) { startAct.time = startAct.getClip().duration; startAct.paused = true; }
          rig.glbCurAction = startAct;
          rig.glbMixer.update(0.016);
        }
      }
      alienScene.updateMatrixWorld(true);
      const xBox = new THREE.Box3().setFromObject(alienScene);
      const xH = xBox.max.y - xBox.min.y;
      if (xH > 0.01 && isFinite(xH)) {
        const s = 2.18 / xH;
        alienScene.scale.setScalar(s);
        alienScene.position.y = -xBox.min.y * s;
      }
    }
    rig.glbGroup.visible = true;
    for (const ch of rig.root.children) {
      if (ch.userData && ch.userData.isProceduralPart) {
        if (ch.userData.wasVisible === undefined) ch.userData.wasVisible = ch.visible;
        ch.visible = false;
      }
    }
  } else {
    if (rig.glbGroup) rig.glbGroup.visible = false;
    for (const ch of rig.root.children) {
      if (ch.userData && ch.userData.isProceduralPart) {
        ch.visible = ch.userData.wasVisible !== undefined ? ch.userData.wasVisible : ch.visible;
        delete ch.userData.wasVisible;
      }
    }
  }
}

function playGlbRigAnim(rig, name, fade = 0.22, loopOnce = false) {
  if (!rig || !rig.glbActions) return;
  const next = rig.glbActions[name] || rig.glbActions.idle;
  if (!next || next === rig.glbCurAction) return;
  if (!loopOnce && rig._animCooldown > 0) return;
  rig._animCooldown = 0.25;
  next.reset();
  next.setLoop(loopOnce ? THREE.LoopOnce : THREE.LoopRepeat);
  next.clampWhenFinished = loopOnce;
  next.paused = false;
  next.enabled = true;
  next.play();
  if (rig.glbCurAction) rig.glbCurAction.crossFadeTo(next, fade, true);
  rig.glbCurAction = next;
}

function isObjTreeVisible(obj) {
  let p = obj;
  while (p) {
    if (!p.visible) return false;
    p = p.parent;
  }
  return true;
}

function updateAllGlbAlienMixers(dt) {
  if (!useGlbXenomorph) return;
  for (const rig of glbAlienRigs) {
    if (!rig.glbMixer || !isObjTreeVisible(rig.root)) continue;
    if (rig.inner && rig.inner.visible) rig.inner.visible = false;
    if (rig._stareHold) {
      if (rig.glbCurAction) rig.glbCurAction.paused = true;
      if (!rig._stareSettled) { rig.glbMixer.update(0); rig._stareSettled = true; }
      continue;
    }
    rig._stareSettled = false;
    if (rig.glbCurAction && rig.glbCurAction.paused && !rig.isDead) rig.glbCurAction.paused = false;
    if (rig._animCooldown > 0) rig._animCooldown = Math.max(0, rig._animCooldown - dt);
    if (rig === bridgeXenoRig && bridgeSceneState === 'playing') {
      if (rig.glbCurAction && rig.glbCurAction.paused) rig.glbCurAction.paused = false;
      rig.glbMixer.update(dt);
      continue;
    }
    if (rig.isDead) {
      if (rig.glbActions && rig.glbActions.die && rig.glbCurAction !== rig.glbActions.die) {
        playGlbRigAnim(rig, 'die', 0.01, true);
        rig.glbCurAction.time = rig.glbCurAction.getClip().duration;
        rig.glbCurAction.paused = true;
        rig._deadSettled = false;
      }
      if (!rig._deadSettled) { rig.glbMixer.update(0); rig._deadSettled = true; }
      continue;
    }
    rig._deadSettled = false;
    let instSpeed = 0;
    if (rig._prevPos && dt > 0.0001) {
      const dx = rig.root.position.x - rig._prevPos.x;
      const dz = rig.root.position.z - rig._prevPos.z;
      instSpeed = Math.hypot(dx, dz) / dt;
    } else if (!rig._prevPos) {
      rig._prevPos = new THREE.Vector3();
      rig._prevPos.copy(rig.root.position);
    }
    rig._prevPos.copy(rig.root.position);
    if (rig._smoothSpeed === undefined) rig._smoothSpeed = instSpeed;
    else rig._smoothSpeed = lerp(rig._smoothSpeed, instSpeed, 1 - Math.exp(-dt * 8));
    const spd = rig._smoothSpeed;
    if (rig._fearT > 0) rig._fearT = Math.max(0, rig._fearT - dt);
    const nearKill = (state === 'dying' || state === 'dead') && rig.root.position.distanceTo(player.pos) < 3.2;
    const curName = rig._animName || 'idle';
    let target = curName;
    if (nearKill) {
      if (rig._ventKill && rig.glbActions && rig.glbActions.crawling) {
        target = 'crawling';
      } else if (state === 'dying' && deathT < 2.25) {
        target = 'idle';
      } else {
        target = (rig.glbActions && rig.glbActions.attack1) ? 'attack1' : 'kill1';
      }
    } else if (rig._fearT > 0 && rig.glbActions && rig.glbActions.fear1) {
      target = 'fear1';
    } else if (rig._customAnim && rig.glbActions && (rig.glbActions[rig._customAnim] || rig.glbActions.idle_searching)) {
      target = rig.glbActions[rig._customAnim] ? rig._customAnim : 'idle_searching';
    } else if (curName === 'run1') {
      if (spd < 0.12) target = 'idle';
      else if (spd < 2.15) target = 'walk';
    } else if (curName === 'walk') {
      if (spd > 2.6) target = 'run1';
      else if (spd < 0.12) target = 'idle';
    } else {
      if (spd > 2.6) target = 'run1';
      else if (spd > 0.3) target = 'walk';
      else target = 'idle';
    }
    rig._animName = target;
    if ((nearKill || target === 'fear1') && target !== curName) rig._animCooldown = 0;
    const playOnce = (target === 'attack1' || target === 'kill1');
    playGlbRigAnim(rig, target, (nearKill || target === 'fear1') ? 0.1 : 0.22, playOnce);
    rig.glbMixer.update(dt);
  }
}

function applyXenoModelMode() {
  for (const rig of glbAlienRigs) syncRigGlbDemo(rig);
}

function buildAlien() {
  alien = createAlienRig();
  alienDoor = doors.find((d) => d.alien) || null;
  if (alienDoor) {
    const face = new THREE.Vector3(-alienDoor.side, 0, 0);
    alien.root.position.set(alienDoor.side * (HALL_HALF_W + ALIEN_INSET), 0, alienDoor.z);
    alien.root.rotation.y = yawForForward(face);
  } else {
    alien.root.visible = false;
    alien.root.position.set(0, -50, 0);
  }
}

function buildUpperDeck() { /* removed for basement-only branch */ }

function buildBridge(y0) { /* removed for basement-only branch */ }

function buildLv426() { /* removed for basement-only branch */ }

function buildMessHall(y0) { /* removed for basement-only branch */ }

function buildScienceLab(y0) { /* removed for basement-only branch */ }

function buildOperatingRoom(y0) { /* removed for basement-only branch */ }

function buildEngineRoom(y0) { /* removed for basement-only branch */ }

function buildEscapeTunnel(y0) { /* removed for basement-only branch */ }

function buildLevel3Station(y3) { /* removed for basement-only branch */ }

function buildLevel4Muthur(y3) { /* removed for basement-only branch */ }

function buildLevel4Spacewalk(y3) { /* removed for basement-only branch */ }

function buildLevel5Narcissus(y3) { /* removed for basement-only branch */ }

function buildEnvironment() {
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x0b0d11);
  function pane(color, x, y, z, sx, sy, sz) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), new THREE.MeshBasicMaterial({ color }));
    m.position.set(x, y, z);
    envScene.add(m);
  }
  pane(0x101418, 0, -2, 0, 18, 0.3, 18);
  pane(0xd5e2ec, 0, 4.5, -5, 6, 0.3, 0.3);
  pane(0xf0e0c0, -4, 2, 2, 0.4, 2.2, 0.4);
  pane(0x8e1a16, 4, 1.4, -1, 0.35, 0.7, 0.35);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const tex = pmrem.fromScene(envScene, 0.04).texture;
  pmrem.dispose();
  return tex;
}

function applyCameraOrientation() {
  camera.rotation.order = 'YXZ';
  camera.rotation.y = yaw;
  camera.rotation.x = pitch;
  camera.rotation.z = roll;
}

function readBasis() {
  camera.getWorldDirection(tmpFwd);
  tmpFwd.y = 0;
  if (tmpFwd.lengthSq() < 1e-6) tmpFwd.copy(lastFwd);
  else {
    tmpFwd.normalize();
    lastFwd.copy(tmpFwd);
  }
  tmpRight.crossVectors(tmpFwd, UP);
}

function pointerLocked() {
  return document.pointerLockElement === canvas;
}

function applyLook(mx, my) {
  if (state === 'dying' || state === 'dead' || (victimCamLocked() && !(doomedRunWho && doomedRunPhase === 'run'))) return;
  const sens = 0.0022;
  yaw -= mx * sens;
  pitch -= my * sens;
  pitch = clamp(pitch, -PITCH_LIMIT, PITCH_LIMIT);
}

function keyboardLook(dt) {
  const s = 1.7 * dt;
  if (keys.ArrowLeft) yaw += s;
  if (keys.ArrowRight) yaw -= s;
  if (keys.ArrowUp) pitch += s;
  if (keys.ArrowDown) pitch -= s;
  pitch = clamp(pitch, -PITCH_LIMIT, PITCH_LIMIT);
}

function movePlayer(dt) {
  readBasis();
  let inputF = 0;
  let inputR = 0;
  if (keys.KeyW) inputF += 1;
  if (keys.KeyS) inputF -= 1;
  if (keys.KeyD) inputR += 1;
  if (keys.KeyA) inputR -= 1;
  if (pointerLocked()) {
    if (keys.ArrowUp) inputF += 1;
    if (keys.ArrowDown) inputF -= 1;
    if (keys.ArrowRight) inputR += 1;
    if (keys.ArrowLeft) inputR -= 1;
  }
  const len = Math.hypot(inputF, inputR);
  if (len > 1) { inputF /= len; inputR /= len; }
  const inSurvVent = survivorActive && survInVent;
  const speed = inSurvVent ? ((keys.ShiftLeft || keys.ShiftRight) ? 3.2 : 2.3) : (keys.ShiftLeft || keys.ShiftRight ? RUN : WALK);
  const dx = (tmpFwd.x * inputF + tmpRight.x * inputR) * speed * dt;
  const dz = (tmpFwd.z * inputF + tmpRight.z * inputR) * speed * dt;
  if (inside(player.pos.x + dx, player.pos.z)) player.pos.x += dx;
  if (inside(player.pos.x, player.pos.z + dz)) player.pos.z += dz;
  if (len > 0 && !inSurvVent && (keys.ShiftLeft || keys.ShiftRight)) {
    stepT -= dt;
    if (stepT <= 0) {
      stepT = 0.32;
      footstep();
    }
  }
  if (inSurvVent && len > 0) survVentMoveT = 0.18;
}

const _pickEuler = new THREE.Euler(0, 0, 0, 'YXZ');
let _pickCacheValid = false;
let _pickCacheVal = null;

function pickTarget(forceFresh = false) {
  if (!forceFresh && _pickCacheValid) return _pickCacheVal;
  const res = _pickTargetImpl();
  _pickCacheVal = res;
  _pickCacheValid = true;
  return res;
}

function _pickTargetImpl() {
  if (lvKaneCamActive || victimCamLocked()) return null;
  if (level5Active && !params.has('selftest') && (
    (l5Step === 'flight' && l5FlightT < 4.5) ||
    (l5Step === 'postboom' && l5PostBoomT < 2.8)
  )) return null;
  if (survivorActive && state === 'play' && !survInVent) {
    const lkIn = playerInsideSurvLockerId();
    if (lkIn) return { type: 'survLocker' + lkIn };
  }
  _pickEuler.set(pitch, yaw, 0, 'YXZ');
  pickDir.set(0, 0, -1).applyEuler(_pickEuler);
  const dir = pickDir;
  raycaster.set(player.pos, dir);
  raycaster.far = 2.75;
  const hits = raycaster.intersectObjects(interactables, false);
  const inBayCage = bayCraftGateOpen && bayCraftGateLift >= 0.85 && player.pos.x < -1.80 && player.pos.z > -7.8 && player.pos.z < -4.6;
  for (const h of hits) {
    if (h.distance > 2.75) break;
    const k = h.object.userData.kind;
    if (k === 'bayTorch' && !bayTorchGot && inBayCage) return { type: 'bayTorch' };
    if (k === 'bayFuel' && !bayFuelGot && inBayCage) return { type: 'bayFuel' };
  }
  for (const h of hits) {
    if (h.distance > 2.75) break;
    const ud = h.object.userData;
    if (ud.kind === 'bayTorch' && bayTorchGot) continue;
    if (ud.kind === 'bayFuel' && bayFuelGot) continue;
    if (ud.kind === 'exit') return { type: 'exit' };
    if (ud.kind === 'messKane' && messSceneState === 'idle') return { type: 'messKane' };
    if (ud.kind === 'opdoor') return { type: 'opdoor' };
    if (ud.kind === 'messDoor') return { type: 'messDoor' };
    if (ud.kind === 'bridgeDoor') return { type: 'bridgeDoor' };
    if (ud.kind === 'cargoDoor') return { type: 'cargoDoor' };
    if (ud.kind === 'parkerAlive') {
      if (parkerChaseState === 'working' && parkerAliveGroup && parkerAliveGroup.visible) return { type: 'parkerAlive' };
      continue;
    }
    if (ud.kind === 'lambertAlive') {
      if (lambertCanInspect()) return { type: 'lambertAlive' };
      continue;
    }
    if (ud.kind === 'messKeycard') return { type: 'messKeycard' };
    if (ud.kind === 'ashDoor') return { type: 'ashDoor' };
    if (ud.kind === 'ashRetinaScanner') {
      if (!ashRetinaUnlocked && ashSceneState === 'idle') return { type: 'ashRetinaScanner' };
      continue;
    }
    if (ud.kind === 'ashMuthur') {
      if (ashSceneState === 'idle') return { type: 'ashMuthur' };
      continue;
    }
    if (ud.kind === 'ashAlive') {
      if (ashSceneState === 'idle' && ashAliveGroup && ashAliveGroup.visible) return { type: 'ashAlive' };
      continue;
    }
    if (ud.kind === 'ashHead') {
      if (ashHeadGroup && ashHeadGroup.visible) return { type: 'ashHead' };
      continue;
    }
    if (ud.kind === 'upperExit') return { type: 'upperExit' };
    if (ud.kind === 'engDoor') return { type: 'engDoor' };
    if (ud.kind === 'brettNpc') return { type: 'brettNpc' };
    if (ud.kind === 'opKeys') return { type: 'opKeys' };
    if (ud.kind === 'steamBtn') return { type: 'steamBtn' };
    if (ud.kind === 'l3Gen') return { type: 'l3Gen' };
    if (ud.kind === 'l3WorkingJoe') return { type: 'l3WorkingJoe' };
    if (ud.kind === 'l3FuseBox') return { type: 'l3FuseBox' };
    if (ud.kind === 'l3MaintLocker') return { type: 'l3MaintLocker' };
    if (ud.kind === 'l3FusePickup') return { type: 'l3FusePickup' };
    if (ud.kind === 'l3Console') return { type: 'l3Console' };
    if (ud.kind === 'l3BrakeLever') return { type: 'l3BrakeLever' };
    if (ud.kind === 'l4RetinaDoor') return { type: 'l4RetinaDoor' };
    if (ud.kind === 'l4RetinaScanner') return { type: 'l4RetinaScanner' };
    if (ud.kind === 'l4ExitDoor') return { type: 'l4ExitDoor' };
    if (ud.kind === 'l4BayDoor') return { type: 'l4BayDoor' };
    if (ud.kind === 'l4MazeFuel') return { type: 'l4MazeFuel' };
    if (ud.kind === 'l4Muthur') return { type: 'l4Muthur' };
    if (ud.kind === 'l4Flamethrower') return { type: 'l4Flamethrower' };
    if (ud.kind === 'l4Canister') return { type: 'l4Canister', idx: ud.idx };
    if (ud.kind === 'l4SelfDestruct') return { type: 'l4SelfDestruct' };
    if (ud.kind === 'l5Console') return { type: 'l5Console' };
    if (ud.kind === 'l5AirlockLever') return { type: 'l5AirlockLever' };
    if (ud.kind === 'l5Locker') return { type: 'l5Locker' };
    if (ud.kind === 'l5Harpoon') return { type: 'l5Harpoon' };
    if (ud.kind === 'l5JonesyCryo') return { type: 'l5JonesyCryo' };
    if (ud.kind === 'survReadyDoor') return { type: 'survReadyDoor' };
    if (ud.kind === 'survFlame') return { type: 'survFlame' };
    if (ud.kind === 'survTracker') return { type: 'survTracker' };
    if (ud.kind === 'survNoisemaker') return { type: 'survNoisemaker' };
    if (ud.kind === 'survFlashGate') return { type: 'survFlashGate' };
    if (ud.kind === 'survFlashPickup') return { type: 'survFlashPickup' };
    if (ud.kind === 'survCard1') return { type: 'survCard1' };
    if (ud.kind === 'survCard2') return { type: 'survCard2' };
    if (ud.kind === 'survCard3') return { type: 'survCard3' };
    if (ud.kind === 'survCard4') return { type: 'survCard4' };
    if (ud.kind === 'survData') return { type: 'survData' };
    if (ud.kind === 'survRadio') return { type: 'survRadio' };
    if (ud.kind === 'survLockdown') return { type: 'survLockdown' };
    if (ud.kind === 'survGen') return { type: 'survGen' };
    if (ud.kind === 'survElev') return { type: 'survElev' };
    if (ud.kind === 'survLocker1') return { type: 'survLocker1' };
    if (ud.kind === 'survLocker2') return { type: 'survLocker2' };
    if (ud.kind === 'survLocker3') return { type: 'survLocker3' };
    if (ud.kind === 'survLocker4') return { type: 'survLocker4' };
    if (typeof ud.kind === 'string' && /^survVent[1-8]$/.test(ud.kind)) return { type: ud.kind };
    if (ud.kind === 'survStun') return { type: 'survStun' };
    if (ud.kind === 'survEmptyJoeCase') return { type: 'survEmptyJoeCase' };
    if (ud.kind === 'l1InfirmaryDoor') return { type: 'l1InfirmaryDoor' };
    if (ud.kind === 'l1InfirmaryScanner') return { type: 'l1InfirmaryScanner' };
    if (ud.kind === 'l1InfirmaryFacehugger') return { type: 'l1InfirmaryFacehugger' };
    if (ud.kind === 'l1InfirmaryDallas') return { type: 'l1InfirmaryDallas' };
    if (ud.kind === 'l1InfirmaryAsh') return { type: 'l1InfirmaryAsh' };
    if (ud.kind === 'l1WorkingJoe') return { type: 'l1WorkingJoe' };

    if (ud.kind === 'dallasAlive') {
      if (dallasCanInspect()) return { type: 'dallasAlive' };
      continue;
    }
    if (ud.kind === 'dallasBody') { if (!dallasGroup || !dallasGroup.visible) continue; return { type: 'dallasBody' }; }
    if (ud.kind === 'ashBody') return { type: 'ashBody' };
    if (ud.kind === 'kaneBody') { if (!kaneGroup || !kaneGroup.visible) continue; return { type: 'kaneBody' }; }
    if (ud.kind === 'parkerBody') { if (!parkerGroup || !parkerGroup.visible) continue; return { type: 'parkerBody' }; }
    if (ud.kind === 'lambertBody') return { type: 'lambertBody' };
    if (ud.kind === 'powerLoader' && inPowerLoader) continue;
    if (ud.kind === 'cryoComputer') return { type: 'cryoComputer' };
    if (ud.kind === 'lvInnerDoor') return { type: 'lvInnerDoor' };
    if (ud.kind === 'lvSuitRack') return { type: 'lvSuitRack' };
    if (ud.kind === 'lvConsole') return { type: 'lvConsole' };
    if (ud.kind === 'lvKaneCam') return { type: 'lvKaneCam' };
    if (ud.kind === 'lvOuterDoor') return { type: 'lvOuterDoor' };
    if (ud.kind === 'jonesyCarrier') return { type: 'jonesyCarrier' };
    if (ud.kind === 'crewPortrait') return { type: 'crewPortrait', who: ud.who, label: ud.label };
    if (ud.kind === 'powerLoader') return { type: 'powerLoader' };
    if (ud.kind === 'bayBench') { if (!inBayCage) continue; return { type: 'bayBench' }; }
    if (ud.kind === 'bayGateKeypad') return { type: 'bayGateKeypad' };
    if (ud.kind === 'hatch') return { type: 'hatch', door: ud.door };
  }
  let best = null;
  let bestDot = 0.42;
  for (const door of doors) {
    const to = pickTo.set(door.side * HALL_HALF_W - camera.position.x, 0, door.z - camera.position.z);
    const dist = to.length();
    if (dist > 1.65 || dist < 1e-4) continue;
    to.multiplyScalar(1 / dist);
    const dot = dir.x * to.x + dir.z * to.z;
    if (dot > bestDot) { bestDot = dot; best = door; }
  }
  if (best) return { type: 'hatch', door: best };
  if (player.pos.z < 2.15 && Math.abs(player.pos.x) < 0.85 && dir.z < -0.45) return { type: 'exit' };
  return null;
}

function beginOpen(door) {
  if (!door || door.opened || state !== 'play') return;
  door.opened = true;
  door.target = door.side < 0 ? LEFT_OPEN : RIGHT_OPEN;
  opened += 1;
  playDoorSound();
  if (door.alien) {
    stopClip(xenoBackstageSnd);
    door.led.material.emissive.setHex(0x000000);
    deathFrom.copy(player.pos);
    deathYaw0 = yaw;
    deathPitch0 = pitch;
    deathArmed = true;
    draggedSnd = false;
    fellSnd = false;
    fledUsed = false;
    recaptureMode = false;
    state = 'dying';
    deathT = 0;
    crunched = false;
    finalScreamPlayed = false;
    zombiePlayed = false;
    alienMixPlayed = false;
    roll = 0;
    document.body.classList.add('dying');
    screech();
    playAlienMix(true);
    toast('IT HAS YOU');
  } else if (door.blank) {
    door.led.material.emissive.setHex(0x8a6a32);
    blip(160, 0.09, 'sine', 0.04);
    toast('NOTHING INSIDE');
  } else {
    door.led.material.emissive.setHex(0x39ff88);
    score += POINTS;
    scoreBlip();
    hydraulic();
    toast(canExit() ? 'POWER CELL +1    AIRLOCK UNLOCKED' : 'POWER CELL +1');
  }
  if (!door.alien && door.robot && door.robot.state === 'idle') {
    const idx = robotWaitCount % ROBOT_WAIT_SLOTS.length;
    const slot = ROBOT_WAIT_SLOTS[idx];
    const palette = ROBOT_COLORS[idx % ROBOT_COLORS.length];
    robotWaitCount += 1;
    door.robot.bodyMat.color.setHex(palette.body);
    door.robot.visorMat.emissive.setHex(palette.glow);
    door.robot.tipMat.emissive.setHex(palette.glow);
    door.robot.waitX = slot.x;
    door.robot.waitZ = slot.z;
    door.robot.state = 'exitCloset';
    door.robot.delay = 0.2;
    robotChirp();
  }
}

function requestExit() {
  if (state !== 'play' || exitTarget > 0) return;
  if (!canExit()) {
    deny();
    toast('SEALED — CHECK ON KANE IN THE MESS HALL');
    return;
  }
  exitTarget = 1;
  if (parkerChaseState === 'idle') startCargoWorking();
  hydraulic();
  playDoorSound();
  toast(parkerChaseState === 'working' ? 'CARGO BAY — PARKER & LAMBERT ARE WORKING AHEAD' : 'AIRLOCK OPEN');
}

function tryInteract() {
  if (state !== 'play') return;
  const target = pickTarget(true);
  if (!target) { if (inPowerLoader) exitPowerLoader(); return; }
  if (target.type === 'exit') requestExit();
  else if (target.type === 'messKane' && messSceneState === 'idle') {
    startVictimEyes('kane');
    showCharBanner('KANE', 'MESS HALL');
    messSceneState = 'playing';
    messSceneT = 2.0;
  } else if (target.type === 'opdoor') {
    if (!opDoorOpen) {
      opDoorOpen = true;
      hydraulic();
      playDoorSound();
      toast('INFIRMARY');
    }
  } else if (target.type === 'l1InfirmaryDoor') {
    if (!lvEvaDone) {
      toast('COMPLETE THE LV-426 MAIN AIRLOCK EXPEDITION FIRST');
      return;
    }
    if (!l1InfirmaryDoorOpen) {
      l1InfirmaryDoorOpen = true;
      hydraulic();
      playDoorSound();
      toast('INFIRMARY QUARANTINE — SCAN KANE AT THE MED CONSOLE');
    }
  } else if (target.type === 'l1InfirmaryScanner') {
    if (l1InfirmaryStage === 'ready') {
      l1InfirmaryStage = 'scanned';
      blip(780, 0.08, 'sine', 0.06);
      toast('SCAN: TAIL WRAPPED AROUND AIRWAY — ACID BLOOD DETECTED');
    } else if (l1InfirmaryStage === 'scanned' || l1InfirmaryStage === 'pulled') {
      l1InfirmaryStage = 'detaching';
      l1InfirmaryT = 0;
      playFacehuggerScreech();
      blip(620, 0.08, 'triangle', 0.05);
      toast('STABILIZING O2 — MONITORING UNTIL IT RELEASES...');
    }
  } else if (target.type === 'l1InfirmaryDallas') {
    blip(420, 0.05, 'triangle', 0.04);
    if (l1InfirmaryStage === 'pulled') toast('DALLAS: "DON\'T TOUCH IT! THE ACID IS EATING THROUGH THE HULL!"');
    else if (l1InfirmaryDone) toast('DALLAS: "IT DROPPED OFF ON ITS OWN. LET\'S GET HIM TO THE MESS HALL."');
    else toast('DALLAS: "ASH, SCAN HIM — HOW DO WE GET THIS THING OFF?"');
  } else if (target.type === 'l1WorkingJoe') {
    if (l1JoeState === 'idle' && !l1InfirmaryDone) {
      l1JoeState = 'opening';
      l1JoeT = 0;
      if (l1JoeCaseLedMat) l1JoeCaseLedMat.emissive.setHex(0x39ff88);
      if (l1JoeLight) l1JoeLight.color.setHex(0x4ef0ff);
      if (l1JoeEyeMat) l1JoeEyeMat.emissiveIntensity = 1.8;
      blip(520, 0.12, 'triangle', 0.06);
      toast('WORKING JOE: "PLEASE HOLD. REMOVING PARASITIC ORGANISM."');
    } else if (l1InfirmaryDone) {
      blip(440, 0.06, 'sine', 0.04);
      toast('WORKING JOE: "TASK COMPLETE. STANDBY MODE."');
    }
  } else if (target.type === 'l1InfirmaryAsh') {
    blip(520, 0.05, 'sine', 0.04);
    if (l1InfirmaryStage === 'pulled') toast('ASH: "LEAVE IT ALONE — STABILIZE HIS O2 AT THE CONSOLE."');
    else if (l1InfirmaryDone) toast('ASH: "HE\'S WAKING UP. GO ON AHEAD TO THE MESS HALL."');
    else toast('ASH: "IT\'S FEEDING HIM OXYGEN. IF WE CUT IT, IT\'LL KILL HIM."');
  } else if (target.type === 'l1InfirmaryFacehugger') {
    if (l1InfirmaryStage === 'ready' || l1InfirmaryStage === 'scanned') {
      l1InfirmaryStage = 'pulled';
      if (l1AcidSpot) l1AcidSpot.visible = true;
      if (l1AcidLight) l1AcidLight.intensity = 1.6;
      for (const d of l1AcidDrops) d.mesh.visible = true;
      playFacehuggerScreech2();
      noiseBurst(0.55, 0.35, 2200);
      blip(240, 0.16, 'sawtooth', 0.1);
      toast('TAIL TIGHTENED & ACID BURNED FLOOR! STABILIZE O2 AT SCANNER!');
    }
  } else if (target.type === 'messDoor') {
    if (!cryoComputerInspected) {
      toast('INSPECT THE CENTRAL HYPERSLEEP COMPUTER FIRST');
      return;
    }
    if (!lvEvaDone) {
      toast('COMPLETE THE LV-426 MAIN AIRLOCK EXPEDITION FIRST');
      return;
    }
    if (!l1InfirmaryDone) {
      toast('EXAMINE KANE IN THE INFIRMARY FIRST (WEST CRYO DOOR)');
      return;
    }
    if (!messDoorOpen) {
      messDoorOpen = true;
      playCrowdChatter();
      if (messSceneState === 'idle') {
        messLamWalkState = 'done';
        const seatCrew = [
          [messLambertGroup, 1.3, -0.36, 9.7, 0, messLamLegL, messLamLegR, messLamArmL, messLamArmR],
          [messDallasGroup, -0.8, -0.36, 9.7, 0, messDallasLegL, messDallasLegR, messDallasArmL, messDallasArmR],
          [messParkerGroup, -0.8, -0.36, 7.6, Math.PI, messParkerLegL, messParkerLegR, messParkerArmL, messParkerArmR],
          [messBrettGroup, -1.95, -0.36, 8.65, -Math.PI / 2, messBrettLegL, messBrettLegR, messBrettArmL, messBrettArmR],
          [messAshGroup, 1.95, -0.36, 8.65, Math.PI / 2, messAshLegL, messAshLegR, messAshArmL, messAshArmR]
        ];
        for (const [grp, sx, sy, sz, sry, lL, lR, aL, aR] of seatCrew) {
          if (grp) {
            grp.visible = true;
            grp.position.set(sx, sy, sz);
            grp.rotation.set(0, sry, 0);
            if (lL) lL.rotation.x = Math.PI / 2;
            if (lR) lR.rotation.x = Math.PI / 2;
            if (aL) aL.rotation.x = 0;
            if (aR) aR.rotation.x = 0;
          }
        }
        if (messKaneSitGroup) {
          messKaneSitGroup.visible = true;
          messKaneSitGroup.position.set(0.8, 0, 7.6);
          messKaneSitGroup.rotation.set(0, Math.PI, 0);
        }
        toast('MESS HALL — CHECK ON KANE AT THE TABLE');
      }
      hydraulic();
      playDoorSound();
    }
  } else if (target.type === 'cargoDoor') {
    if (!bridgeVisited) {
      deny();
      toast('CARGO BAY LOCKED — VISIT NOSTROMO BRIDGE FIRST');
    } else if (!ashVisited || !ashInterrogated) {
      deny();
      toast(!ashVisited ? 'CARGO BAY LOCKED — ACCESS MU-TH-UR 6000 FIRST' : 'CARGO BAY LOCKED — ACTIVATE ASH\'S HEAD IN MU-TH-UR FIRST');
    } else if (!cargoDoorOpen) {
      cargoDoorOpen = true;
      hydraulic();
      playDoorSound();
      if (parkerChaseState === 'idle') startCargoWorking();
      toast(parkerChaseState === 'working' ? 'CARGO BAY — PARKER & LAMBERT ARE WORKING AHEAD' : 'CARGO BAY');
    }
  } else if (target.type === 'parkerAlive') {
    if (parkerChaseState === 'working' && !parkerTalked) {
      parkerTalked = true;
      parkerAmbushTriggered = true;
      parkerAmbushDelay = 0;
      beginVictimInspect('parker');
      noiseBurst(0.24, 0.14, 150);
      toast('PARKER: "Coolant line\'s almost patched — watch your step!"');
      showVictimIdCard('parker');
    }
  } else if (target.type === 'lambertAlive') {
    if (lambertChaseState === 'waiting') {
      lambertChaseState = 'inspect';
      lambertInspectT = 0;
      beginVictimInspect('lambert');
      noiseBurst(0.16, 0.1, 180);
      toast('LAMBERT: "He\'s not getting up. We need to move."');
      showVictimIdCard('lambert');
    }
  } else if (target.type === 'bridgeDoor') {
    if (!bridgeDoorOpen) {
      bridgeDoorOpen = true;
      playCrowdChatter();
      hydraulic();
      playDoorSound();
      toast('NOSTROMO BRIDGE');
    }
  } else if (target.type === 'messKeycard') {
    pickupMessKeycard();
  } else if (target.type === 'ashDoor') {
    if (!bridgeVisited) {
      deny();
      toast('MU-TH-UR 6000 LOCKED — VISIT NOSTROMO BRIDGE FIRST');
    } else if (!ashDoorOpen) {
      ashDoorOpen = true;
      hydraulic();
      playDoorSound();
      toast('MU-TH-UR 6000 — SCAN EYE AT TERMINAL');
    }
  } else if (target.type === 'ashRetinaScanner') {
    if (ashRetinaUnlocked) toast('BIOMETRIC LOCK ALREADY CLEARED');
    else openRetinaScanner('ash');
  } else if (target.type === 'ashMuthur') {
    if (!ashRetinaUnlocked) {
      deny();
      toast('BIOMETRIC LOCK — USE EYE RETINA SCANNER RIGHT OF TERMINAL');
    } else {
      openMuthurTerminal('ash');
    }
  } else if (target.type === 'ashAlive') {
    if (ashSceneState === 'idle') {
      ashSceneState = 'speaking';
      ashSceneT = 0;
      playAshCanYouHearMe();
      toast('ASH: "CAN YOU HEAR ME?"');
    }
  } else if (target.type === 'ashHead') {
    interrogateAsh();
  } else if (target.type === 'engDoor') {
    if (!engDoorOpen) {
      engDoorOpen = true;
      playDoorSound();
      toast('ENGINE ROOM OPEN');
    }
  } else if (target.type === 'brettNpc') {
    if (brettSceneState === 'idle') {
      brettSceneState = 'inspect';
      brettInspectT = 0;
      brettSceneT = 0;
      brettCamStart.copy(player.pos);
      beginVictimInspect('brett');
      toast('BRETT: "Right. Coolant\'s leaking again — watch the steam."');
      showVictimIdCard('brett');
    }
  } else if (target.type === 'opKeys') {
    pickupUpperKeys();
  } else if (target.type === 'upperExit') {
    if (brettSceneState === 'idle') {
      deny();
      toast('LOCKED — INSPECT BRETT IN ENGINE ROOM FIRST');
    } else if (!upperExitOpen) {
      upperExitOpen = true;
      hydraulic();
      playDoorSound();
      releaseUpperAlien();
    }
  } else if (target.type === 'steamBtn') {
    triggerSteamEmergency();
  } else if (target.type === 'l3Gen') {
    interactL3Generator();
  } else if (target.type === 'l3WorkingJoe') {
    interactL3WorkingJoe();
  } else if (target.type === 'l3FuseBox') {
    interactL3FuseBox();
  } else if (target.type === 'l3MaintLocker') {
    interactL3MaintLocker();
  } else if (target.type === 'l3FusePickup') {
    interactL3FusePickup();
  } else if (target.type === 'l3Console') {
    interactL3Console();
  } else if (target.type === 'l3BrakeLever') {
    interactL3BrakeLever();
  } else if (target.type === 'l4RetinaDoor') {
    if (l4MuthurDoorUnlocked) toast('MU-TH-UR BULKHEAD OPEN');
    else { deny(); toast('BIOMETRIC LOCK — USE RETINA SCANNER RIGHT OF DOOR'); }
  } else if (target.type === 'l4RetinaScanner') {
    if (l4MuthurDoorUnlocked) toast('BIOMETRIC LOCK ALREADY CLEARED');
    else openRetinaScanner();
  } else if (target.type === 'l4ExitDoor') {
    if (!l4SelfDestructArmed) {
      deny();
      toast('SEALED — ARM SELF-DESTRUCT ON REACTOR PLATFORM FIRST');
    } else if (!l4ExitDoorOpen) {
      l4ExitDoorOpen = true;
      hydraulic();
      playDoorSound();
      toast('CONTAINMENT OPEN — WATCH FOR ALIEN EGGS!');
    }
  } else if (target.type === 'l4BayDoor') {
    if (!l4BayDoorOpen) {
      l4BayDoorOpen = true;
      hydraulic();
      playDoorSound();
      toast('SHUTTLE DOOR OPEN — STEP INTO THE CABIN');
    }
  } else if (target.type === 'l4MazeFuel') {
    if (!l4MazeFuelGot) {
      l4MazeFuelGot = true;
      if (l4MazeFuelPickup) l4MazeFuelPickup.visible = false;
      flameFuel = 100;
      blip(740, 0.08, 'triangle', 0.08);
      toast('FLAMETHROWER FUEL REFILLED (100%)');
    }
  } else if (target.type === 'l4Muthur') {
    interactL4Muthur();
  } else if (target.type === 'l4Flamethrower') {
    pickupFlamethrower();
  } else if (target.type === 'l4Canister') {
    interactL4Canister(target.idx);
  } else if (target.type === 'l4SelfDestruct') {
    interactL4SelfDestruct();
  } else if (target.type === 'l5Console') {
    interactL5Console();
  } else if (target.type === 'l5AirlockLever') {
    interactL5AirlockLever();
  } else if (target.type === 'l5Locker') {
    interactL5Locker();
  } else if (target.type === 'l5Harpoon') {
    pickupHarpoon();
  } else if (target.type === 'l5JonesyCryo') {
    if (level5Active && l5Step === 'hypersleep') {
      hydraulic();
      finishWin();
    } else {
      showCrewIdCard('jonesy');
    }
  } else if (target.type === 'survReadyDoor') {
    interactSurvReadyDoor();
  } else if (target.type === 'survFlame') {
    pickupSurvFlame();
  } else if (target.type === 'survTracker') {
    pickupSurvTracker();
  } else if (target.type === 'survNoisemaker') {
    pickupSurvNoisemaker();
  } else if (target.type === 'survFlashGate') {
    interactSurvFlashGate();
  } else if (target.type === 'survFlashPickup') {
    pickupSurvFlash();
  } else if (target.type === 'survCard1' || target.type === 'survCard2' || target.type === 'survCard3' || target.type === 'survCard4') {
    pickupSurvCard(Number(target.type.slice(-1)));
  } else if (target.type === 'survData') {
    interactSurvData();
  } else if (target.type === 'survRadio') {
    interactSurvRadio();
  } else if (target.type === 'survLockdown') {
    interactSurvLockdown();
  } else if (target.type === 'survGen') {
    interactSurvGenerator();
  } else if (target.type === 'survElev') {
    interactSurvElevator();
  } else if (target.type === 'survLocker1' || target.type === 'survLocker2' || target.type === 'survLocker3' || target.type === 'survLocker4') {
    interactSurvLocker(target.type === 'survLocker1' ? 1 : (target.type === 'survLocker2' ? 2 : (target.type === 'survLocker3' ? 3 : 4)));
  } else if (typeof target.type === 'string' && /^survVent[1-8]$/.test(target.type)) {
    interactSurvVent(Number(target.type.slice(-1)));
  } else if (target.type === 'survStun') {
    pickupSurvStun();
  } else if (target.type === 'survEmptyJoeCase') {
    interactSurvEmptyJoeCase();

  } else if (target.type === 'dallasAlive') {
    if (dallasCanInspect()) {
      beginVictimInspect('dallas');
      noiseBurst(0.16, 0.1, 160);
      toast('DALLAS: "Hold here. Tracker has something in the vents."');
      showVictimIdCard('dallas');
    }
  } else if (target.type === 'dallasBody') {
    inspectDallas();
  } else if (target.type === 'ashBody') {
    inspectAshBody();
  } else if (target.type === 'kaneBody') {
    inspectKaneBody();
  } else if (target.type === 'parkerBody') {
    inspectParkerBody();
  } else if (target.type === 'lambertBody') {
    inspectLambertBody();
  } else if (target.type === 'bayTorch') {
    collectBayTorch();
  } else if (target.type === 'bayFuel') {
    collectBayFuel();
  } else if (target.type === 'cryoComputer') {
    inspectCryoComputer();
  } else if (target.type === 'lvInnerDoor') {
    if (!cryoComputerInspected) {
      deny();
      toast('INSPECT THE CENTRAL HYPERSLEEP COMPUTER FIRST');
    } else if (lvEvaDone) {
      deny();
      toast('AIRLOCK SEALED — QUARANTINE LOCKDOWN');
    } else if (!lvInnerDoorOpen) {
      lvInnerDoorOpen = true;
      if (lvState === 'locked' || lvState === 'unlocked') lvState = 'in_airlock';
      hydraulic();
      playDoorSound();
      toast('MAIN AIRLOCK — CYCLE HATCH AT THE LEFT CONSOLE (E)');
    }
  } else if (target.type === 'lvKaneCam') {
    if (lvKaneCamActive) {
      exitKaneCam();
    } else if (lvState === 'unlocked' || lvState === 'in_airlock' || lvState === 'suited') {
      lvState = 'cycling';
      lvT = 0;
      lvInnerDoorOpen = false;
      hydraulic();
      noiseBurst(0.18, 0.32, 95);
      toast('INNER BULKHEAD SEALED — DEPRESSURIZING (PRESS E AGAIN FOR KANE CAM)');
    } else if (lvState === 'cycling' || lvState === 'eva_walk' || lvState === 'egg_scene' || lvState === 'return_walk' || lvState === 'quarantine') {
      enterKaneCam();
    } else {
      deny();
      toast('AIRLOCK CONSOLE STANDBY — INSPECT MU-TH-UR FIRST');
    }
  } else if (target.type === 'lvOuterDoor') {
    if (lvState === 'return_walk') {
      if (lvDallas && lvDallas.grp.position.x <= 18.5 && lvLambert && lvLambert.grp.position.x <= 18.5) {
        stopClip(spaceSuitSnd);
        lvState = 'quarantine';
        lvT = 0;
        lvOuterDoorOpen = false;
        hydraulic();
      } else {
        toast('WAIT FOR DALLAS & LAMBERT WITH KANE');
      }
    }
  } else if (target.type === 'jonesyCarrier') {
    inspectJonesyCarrier();
  } else if (target.type === 'crewPortrait') {
    showCrewIdCard(target.who, { hideStatus: true });
  } else if (target.type === 'powerLoader') {
    enterPowerLoader();
  } else if (target.type === 'bayBench') {
    buildBayFlamethrower();
  } else if (target.type === 'bayGateKeypad') {
    interactBayGateKeypad();
  } else beginOpen(target.door);
}

function updateDoors(dt) {
  const k = shot ? 1 : 1 - Math.exp(-dt * 7);
  for (const door of doors) {
    door.angle += (door.target - door.angle) * k;
    door.pivot.rotation.y = door.angle;
    if (door.opened && door.roomLight) {
      const goal = door.alien ? 1.35 : 1.15;
      door.roomLight.intensity += (goal - door.roomLight.intensity) * k;
    }
  }
}

function updateRobots(dt) {
  if (shot) return;
  const turnK = 1 - Math.exp(-dt * 9);
  const now = performance.now() * 0.001;
  for (const r of robots) {
    if (r.state === 'idle') continue;
    if (r.delay > 0) {
      r.delay -= dt;
      if (r.delay <= 0 && !r.soundPlayed) {
        r.soundPlayed = true;
        if (!params.has('selftest')) playRobotMiniSound();
      }
      continue;
    }
    if (r.state === 'exitCloset' || r.state === 'toExit') {
      const tx = r.waitX;
      const tz = r.state === 'exitCloset' ? r.doorZ : r.waitZ;
      const dx = tx - r.root.position.x;
      const dz = tz - r.root.position.z;
      const dist = Math.hypot(dx, dz);
      const speed = r.state === 'exitCloset' ? 1.55 : 1.9;
      const stepDist = Math.min(dist, speed * dt);
      if (dist > 1e-4) {
        const nx = dx / dist;
        const nz = dz / dist;
        r.root.position.x += nx * stepDist;
        r.root.position.z += nz * stepDist;
        r.dist += stepDist;
        const targetYaw = yawForForward(new THREE.Vector3(nx, 0, nz));
        r.root.rotation.y = lerpAngle(r.root.rotation.y, targetYaw, turnK);
        const spin = -stepDist / ROBOT_WHEEL_R;
        for (const w of r.wheels) w.rotation.x += spin;
        r.root.position.y = Math.abs(Math.sin(r.dist * 14)) * 0.006;
      }
      if (dist <= 0.03) {
        r.root.position.set(tx, 0, tz);
        r.state = r.state === 'exitCloset' ? 'toExit' : 'waiting';
      }
    } else if (r.state === 'waiting') {
      const faceHallYaw = yawForForward(new THREE.Vector3(0, 0, 1));
      r.root.rotation.y = lerpAngle(r.root.rotation.y, faceHallYaw, 1 - Math.exp(-dt * 5));
      r.root.position.y = 0;
      r.head.position.y = ROBOT_WHEEL_R + 0.175 + Math.sin(now * 3.2 + r.bobPhase) * 0.004;
      r.tipMat.emissiveIntensity = 0.75 + 0.65 * Math.sin(now * 4 + r.bobPhase);
    }
  }
}

function updateExit(dt) {
  const k = 1 - Math.exp(-dt * 3.2);
  exitLift += (exitTarget - exitLift) * (shot ? 1 : k);
  if (exitDoorMesh) exitDoorMesh.position.y = 0.02 + 1.09 + exitLift * 2.55;
  const ready = canExit();
  if (ready !== exitReadyVisual && exitSignMat) {
    exitReadyVisual = ready;
    exitSignMat.emissive.setHex(ready ? 0x39ff88 : 0xff2a2a);
    if (exitGlow) exitGlow.color.setHex(ready ? 0x39ff88 : 0xff2218);
  }
}

function lerpAngle(a, b, t) {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}

function canFlee() {
  return state === 'dying' && !fledUsed && !shot && deathT >= DEATH_DRAG_A && deathT < DEATH_DRAG_B;
}

function tryFlee() {
  if (!canFlee()) return false;
  fledUsed = true;
  state = 'fleeing';
  fleeT = 0;
  fleeStepT = 0;
  wailCount = 0;
  wailNextT = 1.5;
  alienStepT = 0;
  fleeFrom.copy(player.pos);
  fleeYaw0 = yaw;
  fleePitch0 = pitch;
  fleeRoll0 = roll;
  stopClip(zombieSnd);
  stopClip(screamFirstSnd);
  stopClip(alienSnd);
  document.body.classList.remove('dying', 'can-flee');
  noiseBurst(0.22, 0.25, 320);
  blip(320, 0.14, 'triangle', 0.08);
  toast('BROKE FREE — RUN!');
  return true;
}

function updateFleeing(dt) {
  if (state !== 'fleeing') return false;
  fleeT += dt;
  const runU = smooth(fleeT, 0, FLEE_RUN_DUR);
  player.pos.copy(fleeFrom).lerp(fleeTarget, runU);
  if (runU > 0 && runU < 1) {
    player.pos.y += Math.abs(Math.sin(fleeT * 14)) * 0.045;
    fleeStepT -= dt;
    if (fleeStepT <= 0) { fleeStepT = 0.22; footstep(); }
  }
  const turnAway = smooth(fleeT, 0, 0.45);
  const turnAround = smooth(fleeT, FLEE_TURN_A, FLEE_TURN_B);
  yaw = lerpAngle(lerpAngle(fleeYaw0, Math.PI, turnAway), 0, turnAround);
  pitch = lerp(fleePitch0, -0.04, smooth(fleeT, 0, 0.5));
  roll = lerp(fleeRoll0, 0, smooth(fleeT, 0, 0.4));

  const faceYou = yawForForward(new THREE.Vector3(0, 0, 1));
  alien.root.rotation.order = 'YXZ';
  alien.root.rotation.y = lerpAngle(alien.root.rotation.y, faceYou, 1 - Math.exp(-dt * 6));
  alien.root.rotation.x = lerp(alien.root.rotation.x, 0, 1 - Math.exp(-dt * 6));
  alien.root.rotation.z = 0;
  alien.jaw.rotation.x = lerp(alien.jaw.rotation.x, 0, 1 - Math.exp(-dt * 8));
  alien.mawLight.intensity = lerp(alien.mawLight.intensity, 0.12, 1 - Math.exp(-dt * 6));

  if (fleeT >= 0.4) {
    const targetZ = player.pos.z - 0.72;
    const dz = targetZ - alien.root.position.z;
    const stepZ = Math.min(Math.max(0, dz), ALIEN_STALK_SPEED * dt);
    alien.root.position.z += stepZ;
    alien.root.position.x = lerp(alien.root.position.x, 0, 1 - Math.exp(-dt * 4));
    alien.root.position.y = Math.abs(Math.sin(fleeT * 5.2)) * 0.035;
    if (stepZ > 0.0005) {
      alienStepT -= dt;
      if (alienStepT <= 0) {
        alienStepT = 0.62;
        playGiantFootsteps(alien.root.position);
      }
    }
    if (!shot && !params.has('selftest') && wailCount < 2 && fleeT >= wailNextT) {
      playWailGirl();
      wailCount += 1;
      wailNextT = fleeT + 1.6;
    }
  }

  if (fleeT >= FLEE_TURN_B && alien.root.position.z >= player.pos.z - 0.85) {
    stopClip(wailGirlSnd);
    stopClip(giantFootstepsSnd);
    recaptureMode = true;
    recaptureAlienPos.copy(alien.root.position);
    deathFrom.copy(player.pos);
    deathYaw0 = yaw;
    deathPitch0 = pitch;
    deathArmed = true;
    draggedSnd = false;
    fellSnd = false;
    state = 'dying';
    deathT = 0;
    crunched = false;
    finalScreamPlayed = false;
    zombiePlayed = false;
    alienMixPlayed = false;
    roll = 0;
    document.body.classList.add('dying');
    screech();
    playAlienMix(true);
    toast('IT CAUGHT YOU');
  }
  return true;
}

function poseScriptedDeath(dt) {
  const scripted = (shot === 'alien' && !!alienDoor) || shot === 'death';
  const live = state === 'dying' || (state === 'dead' && (!survivorActive || survLastKiller === 'alien'));
  if (!scripted && !live) return false;
  if (state === 'dying') {
    deathT += dt;
    if (survivorActive) {
      for (const e of survGlbLockers) {
        if (e.ripped && e.xenoAction && e.mixer) { e.ripT += dt; e.mixer.update(dt); }
      }
    }
    if (!fellSnd && deathT >= DEATH_DROP_B) {
      fellSnd = true;
      noiseBurst(0.24, 0.32, 80);
      blip(42, 0.35, 'sine', 0.14);
    }
    if (!draggedSnd && deathT >= DEATH_DRAG_A) {
      draggedSnd = true;
      noiseBurst(0.55, 0.14, 180);
      // Player drag scream (zombie.mp3) removed
    }
    if (deathT >= DEATH_DRAG_B && zombieSnd && !zombieSnd.paused) stopClip(zombieSnd);
    if (!alienMixPlayed && deathT >= DEATH_STARE_A) playAlienMix();
    // Final scream removed from alien death sequence
    if (!crunched && deathT >= DEATH_CHOMP_B) {
      crunched = true;
      crunch();
    }
    if (deathT >= DEATH_DONE) finishDeath();
  }
  const t = shot === 'alien' ? 0.7 : (shot === 'death' ? shotT : deathT);
  poseDeath(t);
  driveDeathOverlay(t);
  return true;
}

function startAlienDeath(rig) {
  if (state === 'dying' || state === 'dead') return;
  if (params.has('selftest')) { finishDeath(); return; }
  deathRig = rig || alien;
  fledUsed = true;
  recaptureMode = true;
  if (deathRig) recaptureAlienPos.copy(deathRig.root.position);
  deathFrom.copy(player.pos);
  deathYaw0 = yaw;
  deathPitch0 = pitch;
  deathArmed = true;
  draggedSnd = false;
  fellSnd = false;
  state = 'dying';
  deathT = 0;
  crunched = false;
  finalScreamPlayed = false;
  zombiePlayed = false;
  alienMixPlayed = false;
  roll = 0;
  stopClip(giantFootstepsSnd);
  stopClip(fireBurningSnd);
  stopClip(lockerBreathingSnd);
  document.body.classList.add('dying');
  screech();
  playAlienMix(true);
  toast('IT CAUGHT YOU');
}

function poseDeath(t) {
  const rig = deathRig || ((survivorActive && survAlien) ? survAlien : alien);
  const customKill = !!deathRig || survivorActive;
  const worldOffX = (rig === l5Alien) ? l5ShuttleOffsetX : 0;
  const survBaseY = survivorActive ? survGroundY(deathFrom.x, deathFrom.z) : (level3Active ? LEVEL3_Y : (upperActive ? ELEV_RISE : 0));
  const door = alienDoor;
  const side = door ? door.side : 1;
  const from = deathArmed ? deathFrom : new THREE.Vector3(side * 0.4, EYE, door ? door.z : 0);
  const yawFrom = deathArmed ? deathYaw0 : yawForForward(new THREE.Vector3(side, 0, 0));
  const pitchFrom = deathArmed ? deathPitch0 : -0.04;
  const chomp = chompPose(t);

  if (useGlbXenomorph && customKill && !shot) {
    const grab = smooth(t, 0.05, 0.55);
    const lift = smooth(t, 0.35, 1.35);
    const dirX = (recaptureAlienPos.x + worldOffX) - from.x;
    const dirZ = recaptureAlienPos.z - from.z;
    const dirLen = Math.hypot(dirX, dirZ);
    const nx = dirLen > 0.05 ? dirX / dirLen : 0;
    const nz = dirLen > 0.05 ? dirZ / dirLen : ((survivorActive && from.z > 0) ? -1 : 1);

    const inVentKill = survivorActive && survInVent;
    const eyeTargetY = inVentKill ? (survBaseY + VENT_EYE) : (survBaseY + 1.66);
    const liftedY = lerp(from.y, eyeTargetY, lift) + Math.sin(t * 15) * (inVentKill ? 0.008 : 0.014) * lift;
    player.pos.set(from.x, liftedY, from.z);

    const standDist = lerp(inVentKill ? 0.98 : 1.28, inVentKill ? 0.82 : 1.12, lift) - (chomp.active ? chomp.near * 0.10 : 0);
    const alienTargetY = inVentKill ? survBaseY : (survBaseY + 0.1 * lift);
    const targetAlienPos = new THREE.Vector3(
      (from.x - worldOffX) + nx * standDist,
      alienTargetY,
      from.z + nz * standDist
    );
    const feet = recaptureAlienPos.clone().lerp(targetAlienPos, grab);
    rig.root.position.copy(feet);
    rig.root.rotation.order = 'YXZ';
    const faceYou = yawForForward(new THREE.Vector3(-nx, 0, -nz));
    rig.root.rotation.y = lerpAngle(rig.root.rotation.y, faceYou, Math.max(grab, 0.25));
    rig.root.rotation.x = lerp(0, inVentKill ? 0.12 : 0.05, lift);
    rig.root.rotation.z = 0;

    const lookYaw = yawForForward(new THREE.Vector3(nx, 0, nz));
    const lookHeadY = inVentKill ? (survBaseY + 0.86) : (survBaseY + 1.95);
    const lookPitch = Math.atan2(lookHeadY - liftedY, Math.max(0.35, standDist));
    yaw = lerpAngle(yawFrom, lookYaw, grab);
    pitch = lerp(pitchFrom, lookPitch, Math.max(grab, lift));
    roll = Math.sin(t * 5.2) * 0.07 * lift;

    if (rig.mawLight) rig.mawLight.intensity = 0.25 + 1.8 * lift;
    return;
  }

  const drop = smooth(t, DEATH_DROP_A, DEATH_DROP_B);
  const drag = smooth(t, DEATH_DRAG_A, DEATH_DRAG_B);
  const loom = smooth(t, DEATH_ARRIVE_A, DEATH_ARRIVE_B);

  const flat = new THREE.Vector3((bayActive || customKill) ? from.x : 0, survBaseY + DEATH_BACK_Y, from.z);
  const dragGoalZ = customKill ? (survivorActive ? (from.z + (from.z > 0 ? -2.0 : 2.0)) : (level5Active ? clamp(from.z - 1.2, -88.2, -85.0) : from.z - 1.5)) : (bayActive ? Math.max(POD_Z + 1.5, from.z - 5.5) : DEATH_EXIT_Z);
  const atExit = new THREE.Vector3(customKill ? from.x : (bayActive ? from.x * 0.5 : 0), survBaseY + DEATH_BACK_Y, dragGoalZ);
  const hauled = from.clone().lerp(flat, drop).lerp(atExit, drag);
  if (drag > 0 && drag < 1) {
    hauled.x += Math.sin(t * 8) * 0.03;
    hauled.y += Math.abs(Math.sin(t * 13)) * 0.018;
  }
  player.pos.copy(hauled);

  yaw = lerpAngle(yawFrom, (survivorActive && from.z > 0) ? Math.PI : 0, smooth(t, 0.08, 0.85));
  pitch = lerp(pitchFrom, 1.5, drop);
  pitch = lerp(pitch, 1.48, smooth(t, DEATH_ARRIVE_A, DEATH_ARRIVE_B));
  pitch = lerp(pitch, 1.12, smooth(t, DEATH_OPEN_A, DEATH_CHOMP_A + 0.8));
  const dropPhase = clamp((t - DEATH_DROP_A) / (DEATH_DROP_B - DEATH_DROP_A), 0, 1);
  roll = Math.sin(dropPhase * Math.PI) * 0.55;

  const doorZ = door ? door.z : 0;
  const closet = (recaptureMode || customKill) ? recaptureAlienPos.clone() : new THREE.Vector3(side * (HALL_HALF_W + ALIEN_INSET), 0, doorZ);
  const steppedOut = (recaptureMode || customKill) ? recaptureAlienPos.clone() : new THREE.Vector3(side * 0.2, 0, doorZ);
  const aheadZ = customKill ? (hauled.z + ((survivorActive && from.z > 0) ? 1.75 : -1.75)) : Math.max(1.05, hauled.z - 1.75);
  const ahead = new THREE.Vector3(customKill ? (hauled.x - worldOffX) : 0, survBaseY, aheadZ);
  const over = new THREE.Vector3(customKill ? (hauled.x - worldOffX) : 0, survBaseY - 0.12, customKill ? (hauled.z + ((survivorActive && from.z > 0) ? 0.96 : -0.96)) : 0.4);
  const feet = closet.clone().lerp(steppedOut, smooth(t, 0.05, 0.55));
  feet.lerp(ahead, Math.max(drop, drag));
  feet.lerp(over, loom);
  if (chomp.active) {
    feet.y += chomp.near * 0.06;
    feet.z += chomp.near * ((survivorActive && from.z > 0) ? -0.18 : 0.18);
  }
  rig.root.position.copy(feet);
  rig.root.rotation.order = 'YXZ';
  const toPlayerX = (hauled.x - worldOffX) - feet.x;
  const toPlayerZ = hauled.z - feet.z;
  const faceYou = (Math.hypot(toPlayerX, toPlayerZ) > 0.05)
    ? yawForForward(new THREE.Vector3(toPlayerX, 0, toPlayerZ))
    : yawForForward(new THREE.Vector3(0, 0, (survivorActive && from.z > 0) ? -1 : 1));
  const faceHall = (recaptureMode || customKill) ? faceYou : yawForForward(new THREE.Vector3(-side, 0, 0));
  rig.root.rotation.y = lerpAngle(faceHall, faceYou, Math.max(drop, drag));
  rig.root.rotation.x = lerp(0, -1.02, loom);
  rig.root.rotation.z = 0;
  if (loom > 0.05) {
    const headDist = Math.max(0.28, Math.hypot(toPlayerX, toPlayerZ) - 0.35);
    const lookPitch = Math.atan2(Math.max(0.35, (feet.y + 1.05) - hauled.y), headDist);
    const lookYaw = yawForForward(new THREE.Vector3(-toPlayerX, 0, -toPlayerZ));
    if (Math.hypot(toPlayerX, toPlayerZ) > 0.05) yaw = lerpAngle(yaw, lookYaw, loom);
    pitch = lerp(pitch, lookPitch, loom);
  }

  const firstOpen = smooth(t, DEATH_OPEN_A, DEATH_OPEN_B);
  const wide = chomp.active ? lerp(1, 0.4, chomp.near) : 1;
  const gape = chomp.active ? chomp.open * wide : firstOpen;
  rig.jaw.rotation.x = -1.05 * gape;
  rig.inner.position.copy(rig.mouth);
  rig.inner.position.z += 0.5;
  rig.inner.visible = false;
  rig.throat.visible = false;
  rig.mawLight.intensity = 0.08 + 2.6 * gape + (chomp.active ? 1.4 * chomp.snap : 0);

  const droolActive = gape > 0.12 || chomp.active;
  for (const d of rig.drool) {
    d.mesh.visible = droolActive;
    if (!droolActive) continue;
    if (d.kind === 'strand') {
      const stretch = 0.4 + 1.1 * gape + Math.sin(t * 7 + d.phase) * 0.15;
      d.mesh.scale.set(1, stretch, 1);
      d.mesh.position.set(d.x, d.y0 - 0.11 * stretch, d.z);
    } else {
      const fall = chomp.active ? ((t * 1.35 + d.phase) % 1) : ((t * 0.7 + d.phase) % 1);
      d.mesh.position.set(d.x, d.y0 - fall * 0.55, d.z - fall * 0.08);
    }
  }
}

const eyeWorld = new THREE.Vector3();
const eyeAway = new THREE.Vector3();

function aimAlienEyes() {
  const rig = deathRig || ((survivorActive && survAlien) ? survAlien : alien);
  rig.root.updateMatrixWorld(true);
  for (const eye of rig.eyes) {
    eye.getWorldPosition(eyeWorld);
    eyeAway.copy(eyeWorld).multiplyScalar(2).sub(camera.position);
    eye.lookAt(eyeAway);
  }
}

function chompPose(t) {
  if (t < DEATH_CHOMP_A) return { active: false, open: 0, near: 0, snap: 0, landed: 0 };
  const span = DEATH_CHOMP_B - DEATH_CHOMP_A;
  const u = clamp((t - DEATH_CHOMP_A) / span, 0, 1);
  const bites = 8;
  const phase = u * bites;
  const i = Math.min(bites - 1, Math.floor(phase));
  const f = phase - i;
  let open = 0;
  if (f < 0.36) open = f / 0.36;
  else if (f < 0.54) open = 1 - (f - 0.36) / 0.18;
  const near = clamp((i + Math.min(f / 0.54, 1)) / bites, 0, 1);
  const snap = f >= 0.36 && f < 0.62 ? 1 - Math.abs(f - 0.48) / 0.16 : 0;
  const landed = i + (f >= 0.54 ? 1 : 0);
  return { active: true, open, near, snap: clamp(snap, 0, 1), landed };
}

let biteShake = 0;

function driveDeathOverlay(t) {
  const droolEl = document.getElementById('drool');
  if (droolEl) droolEl.style.opacity = '0';
  const blood = document.getElementById('blood');
  if (blood) blood.style.opacity = '0';
  document.getElementById('redflash').style.opacity = '0';
  document.getElementById('blackout').style.opacity = String(clamp((t - DEATH_CHOMP_B) / 0.7, 0, 1));
  biteShake = 0;
}

function smooth(x, a, b) {
  if (x <= a) return 0;
  if (x >= b) return 1;
  const t = (x - a) / (b - a);
  return t * t * (3 - 2 * t);
}

function updateLights(now) {
  const dim = (state === 'dying' || state === 'dead')
    ? clamp(1 - smooth(deathT, DEATH_CHOMP_A + 5, DEATH_CHOMP_B), 0.16, 1)
    : 1;
  for (const L of ceilingLights) {
    let n = L.base * dim;
    if (L.flicker && state === 'play') {
      const s = Math.sin(now * 13 + L.phase);
      if (s > 0.86) n *= 0.2;
      else n *= 0.78 + 0.22 * Math.sin(now * 28 + L.phase);
    }
    L.bulb.intensity = n;
    L.housingMat.emissiveIntensity = 0.35 + n * 1.4;
  }
  if (flash) {
    flash.intensity = (state === 'dying' || state === 'dead')
      ? lerp(2.5, 0.3, smooth(deathT, DEATH_CHOMP_A + 3, DEATH_CHOMP_B))
      : 2.5;
  }
}

function sealText(el) {
  if (!el || el._textSealed) return el;
  el._textSealed = true;
  const desc = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent');
  let last = desc.get.call(el);
  Object.defineProperty(el, 'textContent', {
    configurable: true,
    get() { return desc.get.call(el); },
    set(v) {
      const s = v == null ? '' : String(v);
      if (s === last) return;
      last = s;
      desc.set.call(el, s);
    }
  });
  return el;
}

function updateHud() {
  sealText(document.getElementById('score'));
  sealText(document.getElementById('opened'));
  sealText(document.getElementById('exit-state'));
  sealText(document.getElementById('need'));
  sealText(document.getElementById('inv'));
  sealText(document.getElementById('prompt'));
  sealText(document.getElementById('flame-hint'));
  document.body.classList.toggle('playing', state === 'play' || state === 'dying' || state === 'fleeing' || state === 'elevator' || state === 'elevator2');
  document.body.classList.toggle('dying', state === 'dying');
  document.body.classList.toggle('can-flee', canFlee());
  document.body.classList.toggle('unlocked', !pointerLocked());
  const showFlameHint = state === 'play' && hasFlamethrower && !level5Active && !inPowerLoader && flameFuel > 0;
  const showHarpoonHint = state === 'play' && hasHarpoon && level5Active && l5Step === 'stowaway';
  const flameUrgent = (showFlameHint && level4Active && l4AlienState === 'stalking') || showHarpoonHint;
  document.body.classList.toggle('has-flame', showFlameHint || showHarpoonHint);
  document.body.classList.toggle('flame-urgent', flameUrgent);
  document.body.classList.toggle('survivor-mode', survivorActive);
  const flameHintEl = document.getElementById('flame-hint');
  if (flameHintEl) {
    flameHintEl.textContent = showHarpoonHint
      ? 'FIRE HARPOON GUN — PRESS F OR RIGHT-CLICK!'
      : (flameUrgent
        ? 'FIRE FLAMETHROWER — HOLD F OR RIGHT-CLICK!'
        : 'FLAMETHROWER: HOLD F OR RIGHT-CLICK TO FIRE');
  }
  const cells = Math.floor(score / POINTS);
  document.getElementById('score').textContent = String(cells);
  document.getElementById('opened').textContent = String(opened);
  const exitEl = document.getElementById('exit-state');
  const ready = canExit();
  const inLvSurface = !upperActive && !level3Active && !bayActive && player.pos.x > 12.2 && player.pos.z >= 15.5;
  const inMainAirlock = !upperActive && !level3Active && !bayActive && player.pos.x > 6.2 && player.pos.x <= 12.2 && player.pos.z > Z_BACK;
  const inCryoBay = !upperActive && !level3Active && !bayActive && player.pos.z > Z_BACK && player.pos.x <= 6.2;
  const inTunnel = upperActive && !level3Active && player.pos.z > UPPER_Z_FAR + 0.3;
  const inEngineRoom = upperActive && !level3Active && player.pos.z >= -12.5 && player.pos.z <= UPPER_Z_FAR + 0.3;
  const inMessHall = !upperActive && !level3Active && !bayActive && player.pos.z <= Z_BACK && player.pos.z >= Z_FACE && player.pos.x <= 6.2;
  const inBridge = !upperActive && !level3Active && !bayActive && player.pos.x > 6.1 && player.pos.z >= -2.5 && player.pos.z <= 7.6;
  const inScienceLab = (level4Active && player.pos.z < -92.4) || (!upperActive && !level3Active && !bayActive && player.pos.x < -2.2 && player.pos.z <= 7.6);
  const inSubwayCar = level3Active && !level4Active && player.pos.x < -32.1;
  const inEvaSpacewalk = level4Active && !level5Active && player.pos.z > -79.0 && player.pos.x < -14.0;
  const inShuttle = level5Active && (player.pos.x - l5ShuttleOffsetX) > -3.6;
  exitEl.textContent = survivorActive ? ('THE BASEMENT // ' + formatSurvTime(survTime)) : (inShuttle ? 'NARCISSUS SHUTTLE' : (level5Active ? 'SHUTTLE BAY' : (inEvaSpacewalk ? 'EVA SPACEWALK' : (inSubwayCar ? 'SUBWAY CAR' : (level4Active ? 'MU-TH-UR 6000' : (level3Active ? 'SUBWAY STATION' : (state === 'elevator2' ? 'ELEVATOR' : (inTunnel ? 'ESCAPE TUNNEL' : (inEngineRoom ? 'ENGINE ROOM' : (inBridge ? 'BRIDGE' : (inMessHall ? 'MESS HALL' : (inScienceLab ? 'MU-TH-UR 6000' : (upperActive ? 'UPPER DECK' : (state === 'elevator' ? 'ELEVATOR' : (bayActive ? 'CARGO BAY' : (inLvSurface ? 'LV-426 SURFACE' : (inMainAirlock ? 'MAIN AIRLOCK' : (inCryoBay ? 'HYPERSLEEP BAY' : (exitLift > 0.9 ? 'AIRLOCK OPEN' : (ready ? 'AIRLOCK READY' : 'AIRLOCK SEALED'))))))))))))))))))));
  exitEl.classList.toggle('ready', survivorActive ? survGenDone : (level5Active || level4Active || level3Active || upperActive || state === 'elevator' || state === 'elevator2' || (!bayActive && (ready || exitLift > 0.9))));
  const need = document.getElementById('need');
  if (survivorActive) {
    const floorTxt = survInVent ? 'AIR VENTS' : (survInWing(player.pos.x) ? 'GENERATOR WING' : 'BASEMENT');
    const mainObj = !survStarted ? 'Leave Ready Room (clock starts on exit)' : (survGenDone ? 'POWER RESTORED — Reach the Elevator!' : (survGenProgress > 0 ? 'Cranking Generator ' + Math.round(survGenProgress * 100) + '%...' : (survStairLocked ? 'Find & start the Generator' : 'Hack the door to the generator wing')));
    need.textContent = floorTxt + ' · ' + mainObj;
  } else if (level5Active && l5Step === 'bay') need.textContent = 'Board the Narcissus shuttle & start launch';
  else if (level5Active && l5Step === 'flight') need.textContent = 'Blasting into deep space...';
  else if (level5Active && l5Step === 'stowaway') need.textContent = (player.pos.z < -89.55 && !l5LockerOpen) ? 'HIDDEN IN LOCKER — Wait for alien to pass, then blow airlock!' : 'STOWAWAY! Hide in Locker or pull Airlock Blowout lever!';
  else if (level5Active && l5Step === 'blown') need.textContent = 'Stowaway clinging outside stern — Fire engines at console!';
  else if (level5Active && l5Step === 'launching') need.textContent = 'ENGINES FIRING — Watch the back window!';
  else if (level5Active && l5Step === 'turning') need.textContent = 'TURNING AROUND — Look out the front windshield!';
  else if (level5Active && l5Step === 'boom') need.textContent = 'USCSS NOSTROMO SELF-DESTRUCT DETONATION!';
  else if (level5Active && l5Step === 'postboom') need.textContent = 'Drifting through deep space...';
  else if (level5Active && l5Step === 'hypersleep') need.textContent = 'Alien destroyed — Enter Hypersleep Pod (E)';
  else if (level4Active && !l4MuthurDoorUnlocked) need.textContent = 'Use the Eye Retina Scanner to unlock MU-TH-UR 6000';
  else if (level4Active && !l4MuthurOverridden) need.textContent = 'Access MU-TH-UR 6000 to authorize ship self-destruct';
  else if (level4Active && !l4SelfDestructArmed && l4CanistersPulled < 4) need.textContent = 'EVA Spacewalk: Pull coolant canisters (' + l4CanistersPulled + '/4)';
  else if (level4Active && !l4SelfDestructArmed) need.textContent = 'Pull the Self-Destruct Lever on the reactor platform';
  else if (level4Active && l4SelfDestructArmed) need.textContent = 'SELF-DESTRUCT T-MINUS ' + Math.ceil(l4SelfDestructTimer) + 's — ' + (level5Active ? 'LAUNCH THE NARCISSUS!' : 'Race to the Shuttle Bay!');
  else if (level3Active && l3TrainStep === 'departing') need.textContent = 'Sector 4 Express — Departing station...';
  else if (inSubwayCar && l3TrainStep === 'released') need.textContent = 'Press E at cab monitor to Override & Depart';
  else if (level3Active && l3JoeState !== 'inactive' && l3JoeState !== 'done') need.textContent = l3JoeState === 'repairing' ? 'Working Joe clearing collision lock...' : 'Working Joe heading to fix the train...';
  else if (level3Active && l3TrainStep === 'fuse_blown' && !l3HasFuse) need.textContent = 'Main Fuse Blown — Find Spare Fuse in Maintenance Locker (SE wall)';
  else if (level3Active && l3TrainStep === 'fuse_blown' && l3HasFuse) need.textContent = 'Spare Fuse acquired — Replace blown fuse at Main Fuse Box (N wall)';
  else if (level3Active && trainState === 'arrived' && l3TrainStep !== 'released') need.textContent = 'Collision Lock — Activate Working Joe in glass case (left) to fix train';
  else if (inSubwayCar) need.textContent = 'Space Subway Car — Look around';
  else if (level3Active && !l3GenDone) need.textContent = 'Station Blackout — Follow emergency light & start Generator (E)';
  else if (level3Active && trainState === 'waiting') need.textContent = 'Power Restored — Wait on platform for train';
  else if (level3Active && trainState === 'approaching') need.textContent = 'Train approaching platform...';
  else if (level3Active) need.textContent = 'Train fixed — Board subway car & use cab monitor (E)';
  else if (state === 'elevator2') need.textContent = 'Ascending to Level 3...';
  else if (inTunnel) need.textContent = steamActive ? 'Turn right to Level 3 Elevator' : 'Run to STEAM EMERGENCY at end of tunnel';
  else if (inMessHall) need.textContent = messSceneState === 'done' ? 'Mess Hall — Follow the crew through the EXIT door' : 'Mess Hall — Join the crew at the table';
  else if (inScienceLab) need.textContent = !ashRetinaUnlocked ? 'MU-TH-UR 6000 — Scan your eye at the Retina Scanner (E)' : (!ashOrder937Read ? 'MU-TH-UR 6000 — Access terminal & read Special Order 937 (E)' : (!ashVisited ? 'MU-TH-UR 6000 — Something is moving behind you!' : (!ashInterrogated ? 'MU-TH-UR 6000 — Interrogate Ash\'s head on the console (E)' : 'Ash: "You can\'t beat it" — Get to Cargo Bay')));
  else if (upperActive) {
    if (brettSceneState === 'idle') need.textContent = 'Enter Engine Room & inspect Brett to unlock the Exit';
    else if (brettSceneState === 'inspect') need.textContent = 'BRETT: "Coolant\'s leaking again — watch the steam."';
    else if (brettSceneState === 'playing') need.textContent = victimCamPhase === 'eyes' ? 'BRETT — something is in the steam' : 'Brett is down — head for the exit when it clears';
    else need.textContent = 'Exit unlocked — head to the EXIT hatch!';
  }
  else if (state === 'elevator') need.textContent = 'Ascending to Upper Deck...';
  else if (parkerChaseState === 'working') need.textContent = parkerAmbushTriggered ? 'PARKER: "Coolant line\'s almost patched — watch your step!"' : 'Cargo Bay — Talk to Parker (E)';
  else if (parkerChaseState === 'chasing') need.textContent = victimCamPhase === 'eyes' ? 'PARKER — the alien drops from the ceiling' : 'Parker is down — the alien is still in the bay';
  else if (lambertChaseState === 'waiting') need.textContent = 'Lambert is at the back of the bay — Inspect her (E)';
  else if (lambertChaseState === 'inspect') need.textContent = 'LAMBERT: "He\'s not getting up. We need to move."';
  else if (lambertChaseState === 'running') need.textContent = victimCamPhase === 'eyes' ? 'LAMBERT — she runs for the crates' : 'Lambert is down — stay where you are';
  else if (bayActive && !baySealed) need.textContent = !parkerInspected ? 'Inspect Parker (E) to search the Maintenance Bay' : (bayCraftT > 0 ? 'WELDING FLAMETHROWER... ' + Math.round((bayCraftT / 1.2) * 100) + '%' : (!bayFlameBuilt ? 'CRAFT FLAMETHROWER AT WORKBENCH -> (or head to elevator)' : 'Flamethrower ready — Sprint (Shift) to the Elevator!'));
  else if (bayActive) need.textContent = 'Sprint (Shift) to the Elevator';
  else if (inBridge && bridgeDoorOpen && bridgeSceneState !== 'done') {
    if (victimCamPhase === 'eyes') need.textContent = 'DALLAS — something is in the vents';
    else if (bridgeSceneState === 'playing') need.textContent = 'Dallas is down — it went back into the vent';
    else if (victimCamPhase === 'inspect') need.textContent = 'DALLAS: "Hold here. Tracker has something in the vents."';
    else need.textContent = 'Inspect Captain Dallas (E)';
  }
  else if (exitLift > 0.9) {
    if (!bridgeVisited) need.textContent = inBridge ? 'Inspect Captain Dallas (E)' : 'Proceed East to the Nostromo Bridge (E)';
    else if (inBridge && !dallasInspected) need.textContent = 'Inspect Captain Dallas in his chair (E)';
    else if (!ashVisited) need.textContent = 'MU-TH-UR 6000 unlocked — Head West to override access (E)';
    else if (!ashInterrogated) need.textContent = 'MU-TH-UR 6000 — Interrogate Ash\'s head on the console (E)';
    else if (!cargoDoorOpen) need.textContent = 'Get to MU-TH-UR 6000 — Open Cargo Bay Airlock (E)';
    else need.textContent = 'Get to MU-TH-UR 6000 — Enter Cargo Bay Airlock';
  }
  else if (ready) need.textContent = 'Open the airlock at the end of the hall';
  else if (inLvSurface || inMainAirlock || (inCryoBay && cryoComputerInspected && !lvEvaDone)) {
    if (!lvInnerDoorOpen && !lvEvaDone) need.textContent = 'Proceed East to the Main Airlock (E)';
    else if (lvState === 'in_airlock' || lvState === 'unlocked' || lvState === 'suited') need.textContent = 'Main Airlock — Cycle the Airlock Console (E)';
    else if (lvState === 'cycling') need.textContent = lvT < 1.1 ? 'Main Airlock — Depressurizing... (E on console for Kane Cam)' : (lvT < 3.0 ? 'Main Airlock — Venting atmosphere & unlocking outer hatch...' : 'Main Airlock — Outer hatch opening... (E for Kane Cam)');
    else if (lvState === 'eva_walk') need.textContent = lvKaneCamActive ? 'CAM 02 (Kane) — Approaching the Egg Pit  ([E] Airlock)' : 'Airlock Console (E) — Switch to Kane\'s Helmet Cam';
    else if (lvState === 'egg_scene') need.textContent = lvKaneCamActive ? 'CAM 02 (Kane) — Inspecting an Ovomorph egg...  ([E] Airlock)' : 'Airlock Console (E) — Kane is inspecting an Ovomorph egg...';
    else if (lvState === 'return_walk') need.textContent = lvKaneCamActive ? 'CAM 02 (Kane) — Crew carrying Kane back to Airlock...' : 'Kane is down! Crew returning to the Airlock...';
    else if (lvState === 'quarantine') need.textContent = 'Quarantine standoff — Ash is at the override console...';
    else need.textContent = !l1InfirmaryDone ? 'Examine Kane in the Infirmary (West Cryo Door)' : 'Kane recovered — Head to the Mess Hall';
  }
  else if (inCryoBay) need.textContent = !cryoComputerInspected ? 'Hypersleep Chamber — Inspect the central MU-TH-UR computer' : (!l1InfirmaryDone ? 'Examine Kane in the Infirmary (West Cryo Door)' : (!messDoorOpen ? 'Hypersleep Chamber — Open the Mess Hall door' : 'Enter the Mess Hall'));
  else need.textContent = 'Proceed through the Mess Hall to the EXIT';

  const invEl = document.getElementById('inv');
  if (invEl) {
    const items = [];
    if (hasMessKeycard) items.push('KEYCARD');
    if (ashInterrogated) items.push('ASH OVERRIDE');
    if (survivorActive) {
      items.push('FINDS ' + survCards + '/4');
      if (survDataDeleted) items.push('DATA WIPED');
      if (survStairLocked) items.push('WING OPEN');
      if (hasSurvTracker) items.push(survTrackerOut ? '► TRACKER ON [M/TAB]' : 'TRACKER [M/TAB]');
      if (survNoisemakerCount > 0) items.push('NOISEMAKER x' + survNoisemakerCount + ' [N]');
      if (survFlashCount > 0) items.push('FLASHBANG x' + survFlashCount + ' [B]');
    }
    const ownedWeapons = getOwnedWeapons();
    const curWeapon = ensureActiveWeapon();
    ownedWeapons.forEach((wId, idx) => {
      const mark = curWeapon === wId ? '► ' : '';
      const slot = '[' + (idx + 1) + '] ';
      if (wId === 'flame') items.push(mark + slot + 'FLAMETHROWER ' + Math.ceil(flameFuel) + '%');
      else if (wId === 'stun') items.push(mark + slot + 'STUN BATON (' + stunCharges + ')');
      else if (wId === 'harpoon') items.push(mark + slot + 'HARPOON GUN');
    });
    if (hasFlamethrower && inPowerLoader) items.push('FLAMETHROWER [STOWED IN P-5000]');
    if (ownedWeapons.length > 1) items.push('[1-' + ownedWeapons.length + ' / Q / SCROLL]');
    else if (ownedWeapons.length === 1) items.push('[CLICK / F]');
    invEl.textContent = items.length ? 'INVENTORY: ' + items.join(' · ') : '';
  }
  const prompt = document.getElementById('prompt');
  if (canFlee()) { prompt.textContent = 'SPACE / E  —  FLEE'; return; }
  if (state !== 'play') { prompt.textContent = ''; return; }
  const target = pickTarget();
  if (!target) { prompt.textContent = inPowerLoader ? 'E  —  EXIT P-5000 POWER LOADER' : ''; return; }
  if (target.type === 'opdoor') {
    prompt.textContent = opDoorOpen ? '' : 'E  —  OPEN INFIRMARY';
  } else if (target.type === 'l1InfirmaryDoor') {
    if (l1InfirmaryDoorOpen) prompt.textContent = '';
    else if (!lvEvaDone) prompt.textContent = 'LOCKED  —  COMPLETE LV-426 EXPEDITION FIRST';
    else prompt.textContent = 'E  —  OPEN INFIRMARY';
  } else if (target.type === 'l1InfirmaryScanner') {
    if (l1InfirmaryStage === 'ready') prompt.textContent = 'E  —  SCAN KANE\'S VITALS';
    else if (l1InfirmaryStage === 'scanned' || l1InfirmaryStage === 'pulled') prompt.textContent = 'E  —  STABILIZE O2 & MONITOR';
    else prompt.textContent = '';
  } else if (target.type === 'l1InfirmaryDallas') {
    prompt.textContent = 'E  —  TALK TO DALLAS';
  } else if (target.type === 'l1WorkingJoe') {
    if (l1JoeState === 'idle' && !l1InfirmaryDone) prompt.textContent = 'E  —  ACTIVATE WORKING JOE (REMOVE FACEHUGGER)';
    else if (l1InfirmaryDone) prompt.textContent = 'WORKING JOE  —  STANDBY';
    else prompt.textContent = '';
  } else if (target.type === 'l1InfirmaryAsh') {
    prompt.textContent = 'E  —  TALK TO ASH';
  } else if (target.type === 'l1InfirmaryFacehugger') {
    if (l1InfirmaryStage === 'ready' || l1InfirmaryStage === 'scanned') prompt.textContent = 'E  —  TRY TO REMOVE FACEHUGGER';
    else prompt.textContent = '';
  } else if (target.type === 'messDoor') {
    if (messDoorOpen) prompt.textContent = '';
    else if (!cryoComputerInspected) prompt.textContent = 'LOCKED  —  INSPECT CENTRAL COMPUTER FIRST';
    else if (!lvEvaDone) prompt.textContent = 'LOCKED  —  COMPLETE LV-426 MAIN AIRLOCK FIRST';
    else if (!l1InfirmaryDone) prompt.textContent = 'LOCKED  —  EXAMINE KANE IN INFIRMARY FIRST';
    else prompt.textContent = 'E  —  OPEN MESS HALL';
  } else if (target.type === 'cargoDoor') {
    if (cargoDoorOpen) prompt.textContent = '';
    else if (!bridgeVisited) prompt.textContent = 'LOCKED  —  VISIT NOSTROMO BRIDGE FIRST';
    else if (!ashVisited) prompt.textContent = 'LOCKED  —  ACCESS MU-TH-UR 6000 FIRST';
    else if (!ashInterrogated) prompt.textContent = 'LOCKED  —  ACTIVATE ASH\'S HEAD IN MU-TH-UR FIRST';
    else prompt.textContent = 'E  —  OPEN CARGO BAY';
  } else if (target.type === 'parkerAlive') {
    prompt.textContent = (parkerChaseState === 'working' && !parkerTalked) ? 'E  —  TALK TO PARKER' : '';
  } else if (target.type === 'lambertAlive') {
    prompt.textContent = lambertCanInspect() ? 'E  —  INSPECT LAMBERT' : '';
  } else if (target.type === 'bridgeDoor') {
    prompt.textContent = bridgeDoorOpen ? '' : 'E  —  OPEN BRIDGE';
  } else if (target.type === 'ashDoor') {
    prompt.textContent = ashDoorOpen ? '' : (bridgeVisited ? 'E  —  OPEN MU-TH-UR 6000' : 'LOCKED  —  VISIT NOSTROMO BRIDGE FIRST');
  } else if (target.type === 'ashRetinaScanner') {
    prompt.textContent = ashRetinaUnlocked ? 'BIOMETRIC MATCH: E. RIPLEY' : 'E  —  SCAN EYE (RETINA SCANNER)';
  } else if (target.type === 'ashMuthur') {
    prompt.textContent = ashRetinaUnlocked ? 'E  —  ACCESS MU-TH-UR 6000 (SPECIAL ORDER 937)' : 'LOCKED  —  USE EYE RETINA SCANNER FIRST';
  } else if (target.type === 'ashAlive') {
    prompt.textContent = ashSceneState === 'idle' ? 'E  —  INSPECT ASH' : '';
  } else if (target.type === 'ashHead') {
    prompt.textContent = ashUnplugged ? 'ASH — POWER DISCONNECTED' : 'E  —  INTERROGATE ASH';
  } else if (target.type === 'messKeycard') {
    prompt.textContent = hasMessKeycard ? '' : 'E  —  PICK UP CREW KEYCARD';
  } else if (target.type === 'engDoor') {
    prompt.textContent = engDoorOpen ? '' : 'E  —  OPEN ENGINE ROOM';
  } else if (target.type === 'brettNpc') {
    prompt.textContent = brettSceneState === 'idle' ? 'E  —  INSPECT BRETT' : '';
  } else if (target.type === 'opKeys') {
    prompt.textContent = hasUpperExitKey ? '' : 'E  —  PICK UP MEDICAL KEYCARD';
  } else if (target.type === 'upperExit') {
    if (upperExitOpen) prompt.textContent = '';
    else if (brettSceneState === 'idle') prompt.textContent = 'LOCKED  —  INSPECT BRETT IN ENGINE ROOM';
    else prompt.textContent = 'E  —  UNLOCK & OPEN EXIT';
  } else if (target.type === 'steamBtn') {
    prompt.textContent = steamActive ? 'STEAM RELEASED' : 'E  —  STEAM EMERGENCY';
  } else if (target.type === 'l3Gen') {
    prompt.textContent = l3GenDone ? 'GENERATOR RUNNING' : (l3GenProgress > 0 ? 'E  —  CRANKING... ' + Math.round(l3GenProgress * 100) + '%' : 'E  —  START STATION GENERATOR');
  } else if (target.type === 'l3WorkingJoe') {
    if (l3JoeState === 'inactive') prompt.textContent = 'E  —  ACTIVATE WORKING JOE';
    else if (l3JoeState === 'done') prompt.textContent = l3FuseReplaced ? 'WORKING JOE — SHORTED OUT (TRAIN CLEARED)' : 'WORKING JOE — SHORTED OUT (MAIN FUSE BLOWN)';
    else prompt.textContent = 'WORKING JOE: CLEARING COLLISION LOCK...';
  } else if (target.type === 'l3MaintLocker') {
    prompt.textContent = l3MaintOpen ? 'MAINTENANCE LOCKER OPEN' : 'E  —  OPEN MAINTENANCE LOCKER';
  } else if (target.type === 'l3FusePickup') {
    prompt.textContent = l3HasFuse ? '' : 'E  —  TAKE SPARE HIGH-VOLTAGE FUSE';
  } else if (target.type === 'l3FuseBox') {
    if (l3TrainStep === 'fuse_blown') prompt.textContent = l3HasFuse ? 'E  —  REPLACE BLOWN TRACTION FUSE' : 'FUSE BLOWN — FIND SPARE FUSE IN MAINT LOCKER';
    else if (l3TrainStep === 'released' || l3TrainStep === 'departing' || l3TrainStep === 'arrived4') prompt.textContent = 'TRACTION FUSE: ONLINE';
    else prompt.textContent = 'MAIN FUSE BOX — STANDBY';
  } else if (target.type === 'l3Console') {
    if (l3TrainStep === 'locked' || l3TrainStep === 'inspected') prompt.textContent = 'COLLISION LOCK — ACTIVATE WORKING JOE';
    else if (l3TrainStep === 'fuse_blown') prompt.textContent = 'TRACTION POWER DEAD — REPLACE BLOWN FUSE ON PLATFORM';
    else if (l3TrainStep === 'released') prompt.textContent = 'E  —  OVERRIDE & DEPART';
    else prompt.textContent = 'DEPARTING...';
  } else if (target.type === 'l3BrakeLever') {
    if (l3TrainStep === 'released' || l3TrainStep === 'departing' || l3TrainStep === 'arrived4') prompt.textContent = 'CLEARED BY WORKING JOE';
    else prompt.textContent = 'COLLISION LOCK — REQUIRES WORKING JOE';
  } else if (target.type === 'l4RetinaDoor') {
    prompt.textContent = l4MuthurDoorUnlocked ? '' : 'LOCKED — EYE RETINA SCAN REQUIRED';
  } else if (target.type === 'l4RetinaScanner') {
    prompt.textContent = l4MuthurDoorUnlocked ? 'RETINA SCAN: ACCESS GRANTED' : 'E  —  EYE RETINA SCANNER';
  } else if (target.type === 'l4ExitDoor') {
    prompt.textContent = l4ExitDoorOpen ? '' : (l4SelfDestructArmed ? 'E  —  OPEN CONTAINMENT BAY' : 'SEALED — ARM SELF-DESTRUCT FIRST');
  } else if (target.type === 'l4BayDoor') {
    prompt.textContent = l4BayDoorOpen ? '' : 'E  —  OPEN SHUTTLE DOOR';
  } else if (target.type === 'l4MazeFuel') {
    prompt.textContent = l4MazeFuelGot ? '' : 'E  —  REFILL FLAMETHROWER FUEL';
  } else if (target.type === 'l4Muthur') {
    prompt.textContent = l4SelfDestructArmed ? 'E  —  CHECK MU-TH-UR (DESTRUCT ARMED)' : (l4MuthurOverridden ? 'EVA SPACEWALK UNLOCKED' : 'E  —  ACCESS MU-TH-UR 6000');
  } else if (target.type === 'l4Flamethrower') {
    prompt.textContent = hasFlamethrower ? '' : 'E  —  PICK UP FLAMETHROWER';
  } else if (target.type === 'l4Canister') {
    const c = l4Canisters[target.idx];
    prompt.textContent = (c && c.pulled) ? 'CANISTER PULLED (' + l4CanistersPulled + '/4)' : 'E  —  PULL COOLANT CANISTER (' + l4CanistersPulled + '/4)';
  } else if (target.type === 'l4SelfDestruct') {
    if (l4SelfDestructArmed) prompt.textContent = 'E  —  ABORT SELF-DESTRUCT (T-MINUS ' + Math.ceil(l4SelfDestructTimer) + 's)';
    else if (l4CanistersPulled < 4) prompt.textContent = 'PULL ALL 4 COOLANT CANISTERS FIRST (' + l4CanistersPulled + '/4)';
    else prompt.textContent = 'E  —  ARM SELF-DESTRUCT';
  } else if (target.type === 'l5Console') {
    if (l5Step === 'bay') prompt.textContent = 'E  —  INITIATE SHUTTLE LAUNCH';
    else if (l5Step === 'flight') prompt.textContent = 'BLASTING INTO DEEP SPACE...';
    else if (l5Step === 'stowaway') prompt.textContent = 'STOWAWAY! PULL AIRLOCK BLOWOUT LEVER';
    else if (l5Step === 'blown') prompt.textContent = 'E  —  FIRE ENGINES & FRY ALIEN';
    else if (l5Step === 'turning' || l5Step === 'boom') prompt.textContent = 'NOSTROMO DETONATING...';
    else prompt.textContent = 'FIRING ENGINES...';
  } else if (target.type === 'l5AirlockLever') {
    if (l5Step === 'bay' || l5Step === 'flight' || l5Step === 'turning' || l5Step === 'boom') prompt.textContent = 'WAIT FOR SAFE ORBIT...';
    else if (l5Step === 'stowaway') prompt.textContent = 'E  —  BLOW AIRLOCK';
    else prompt.textContent = 'AIRLOCK BLOWN';
  } else if (target.type === 'l5Locker') {
    prompt.textContent = l5LockerOpen ? 'E  —  CLOSE LOCKER' : 'E  —  OPEN LOCKER';
  } else if (target.type === 'l5Harpoon') {
    prompt.textContent = hasHarpoon ? '' : 'E  —  PICK UP ASSO-400 HARPOON GUN';
  } else if (target.type === 'l5JonesyCryo') {
    prompt.textContent = (level5Active && l5Step === 'hypersleep') ? 'E  —  ENTER HYPERSLEEP (FINISH)' : 'E  —  INSPECT JONESY POD';
  } else if (target.type === 'survReadyDoor') {
    prompt.textContent = survReadyDoorOpen ? '' : 'E  —  OPEN READY ROOM (STARTS CLOCK)';
  } else if (target.type === 'survFlame') {
    prompt.textContent = hasFlamethrower ? '' : 'E  —  PICK UP FLAMETHROWER (100% FUEL)';
  } else if (target.type === 'survTracker') {
    prompt.textContent = hasSurvTracker ? '' : 'E  —  PICK UP MOTION TRACKER';
  } else if (target.type === 'survNoisemaker') {
    prompt.textContent = survNoisemakerPickup && survNoisemakerPickup.visible ? 'E  —  PICK UP NOISEMAKER (x2)' : '';
  } else if (target.type === 'survFlashGate') {
    prompt.textContent = survFlashGateDone ? 'SECURITY GATE OPEN' : 'E  —  HACK SECURITY GATE';
  } else if (target.type === 'survFlashPickup') {
    if (!survFlashPickup || !survFlashPickup.visible) prompt.textContent = '';
    else if (!survFlashGateDone || survFlashGateOpen <= 0.5) prompt.textContent = 'LOCKED — HACK SECURITY GATE FIRST';
    else prompt.textContent = 'E  —  PICK UP FLASHBANG (x2)';
  } else if (target.type === 'survCard1' || target.type === 'survCard4') {
    prompt.textContent = 'E  —  COLLECT DIPPING BIRD';
  } else if (target.type === 'survCard2' || target.type === 'survCard3') {
    prompt.textContent = 'E  —  COLLECT LAVA LAMP';
  } else if (target.type === 'survData') {
    prompt.textContent = survDataDeleted ? 'SYSTEM DATA WIPED (+7000)' : 'E  —  DELETE SYSTEM DATA';
  } else if (target.type === 'survRadio') {
    prompt.textContent = survRadioOn ? 'E  —  TURN OFF RADIO' : 'E  —  TURN ON RADIO (DISTRACTION)';
  } else if (target.type === 'survLockdown') {
    prompt.textContent = survStairLocked ? 'WING DOOR OPEN' : 'E  —  HACK WING DOOR';
  } else if (target.type === 'survGen') {
    prompt.textContent = survGenDone ? 'GENERATOR RUNNING' : (survGenProgress > 0 ? 'CRANKING... ' + Math.round(survGenProgress * 100) + '%' : 'E  —  START GENERATOR');
  } else if (target.type === 'survElev') {
    prompt.textContent = survGenDone ? 'E  —  ENTER ELEVATOR & ESCAPE' : 'ELEVATOR UNPOWERED — START GENERATOR';
  } else if (target.type === 'survLocker1') {
    prompt.textContent = survLocker1Open ? 'E  —  CLOSE LOCKER' : 'E  —  OPEN LOCKER';
  } else if (target.type === 'survLocker2') {
    prompt.textContent = survLocker2Open ? 'E  —  CLOSE LOCKER' : 'E  —  OPEN LOCKER';
  } else if (target.type === 'survLocker3') {
    prompt.textContent = survLocker3Open ? 'E  —  CLOSE LOCKER' : 'E  —  OPEN LOCKER';
  } else if (target.type === 'survLocker4') {
    prompt.textContent = survLocker4Open ? 'E  —  CLOSE LOCKER' : 'E  —  OPEN LOCKER';
  } else if (typeof target.type === 'string' && /^survVent[1-8]$/.test(target.type)) {
    prompt.textContent = survInVent ? 'E  —  EXIT VENT' : 'E  —  OPEN & ENTER VENT';
  } else if (target.type === 'survStun') {
    prompt.textContent = hasStunBaton ? '' : 'E  —  PICK UP STUN BATON (QUIET · 4 CHARGES)';
  } else if (target.type === 'survEmptyJoeCase') {
    prompt.textContent = 'E  —  INSPECT EMPTY WORKING JOE CASE';

  } else if (target.type === 'dallasAlive') {
    prompt.textContent = dallasCanInspect() ? 'E  —  INSPECT DALLAS' : '';
  } else if (target.type === 'dallasBody') {
    prompt.textContent = dallasInspected ? 'DALLAS (ID INSPECTED)' : 'E  —  INSPECT DALLAS';
  } else if (target.type === 'ashBody') {
    prompt.textContent = 'E  —  INSPECT ASH BODY';
  } else if (target.type === 'kaneBody') {
    prompt.textContent = 'E  —  INSPECT KANE';
  } else if (target.type === 'parkerBody') {
    prompt.textContent = 'E  —  INSPECT PARKER';
  } else if (target.type === 'lambertBody') {
    prompt.textContent = 'E  —  INSPECT LAMBERT';
  } else if (target.type === 'bayTorch') {
    prompt.textContent = !parkerInspected ? 'INSPECT PARKER FIRST' : 'E  —  COLLECT WELDING TORCH';
  } else if (target.type === 'bayFuel') {
    prompt.textContent = !parkerInspected ? 'INSPECT PARKER FIRST' : 'E  —  COLLECT FUEL CANISTER';
  } else if (target.type === 'cryoComputer') {
    prompt.textContent = cryoComputerInspected ? 'E  —  VIEW MU-TH-UR WAKE LOG' : 'E  —  INSPECT MU-TH-UR COMPUTER';
  } else if (target.type === 'lvInnerDoor') {
    prompt.textContent = lvInnerDoorOpen ? '' : (cryoComputerInspected ? 'E  —  OPEN MAIN AIRLOCK' : 'LOCKED  —  INSPECT MU-TH-UR FIRST');
  } else if (target.type === 'lvSuitRack') {
    prompt.textContent = lvSuited ? 'PRESSURE SUIT SEALED' : 'E  —  PUT ON PRESSURE SUIT';
  } else if (target.type === 'lvConsole') {
    if (!lvSuited) prompt.textContent = 'PUT ON PRESSURE SUIT FIRST';
    else if (lvState === 'suited') prompt.textContent = 'E  —  CYCLE AIRLOCK DOOR';
    else prompt.textContent = 'AIRLOCK CYCLED';
  } else if (target.type === 'lvKaneCam') {
    if (lvKaneCamActive) {
      prompt.textContent = 'E  —  RETURN TO AIRLOCK';
    } else if (lvState === 'unlocked' || lvState === 'in_airlock' || lvState === 'suited') {
      prompt.textContent = 'E  —  CYCLE AIRLOCK & LOWER RAMP';
    } else if (lvState === 'cycling' || lvState === 'eva_walk' || lvState === 'egg_scene' || lvState === 'return_walk' || lvState === 'quarantine') {
      prompt.textContent = 'E  —  SWITCH TO KANE HELMET CAM';
    } else {
      prompt.textContent = 'AIRLOCK STANDBY';
    }
  } else if (target.type === 'lvOuterDoor') {
    prompt.textContent = '';
  } else if (target.type === 'jonesyCarrier') {
    prompt.textContent = 'E  —  INSPECT JONESY CARRIER';
  } else if (target.type === 'crewPortrait') {
    prompt.textContent = 'E  —  INSPECT ' + (target.label || 'CREW ID');
  } else if (target.type === 'powerLoader') {
    prompt.textContent = 'E  —  ENTER P-5000 POWER LOADER';
  } else if (target.type === 'bayGateKeypad') {
    prompt.textContent = bayCraftGateOpen ? 'GATE OPEN' : (!parkerInspected ? 'INSPECT PARKER FIRST' : 'E  —  UNLOCK WORKBENCH GATE');
  } else if (target.type === 'bayBench') {
    if (!parkerInspected) prompt.textContent = 'INSPECT PARKER FIRST';
    else if (bayFlameBuilt) prompt.textContent = 'FLAMETHROWER TAKEN';
    else prompt.textContent = 'E  —  TAKE FLAMETHROWER';
  } else if (target.type === 'exit') {
    if (exitLift > 0.9) prompt.textContent = 'WALK THROUGH';
    else if (ready) prompt.textContent = 'E  —  OPEN AIRLOCK';
    else prompt.textContent = 'SEALED  —  CHECK ON KANE';
  } else if (target.type === 'messKane') {
    prompt.textContent = messSceneState === 'idle' ? 'E  —  CHECK ON KANE' : '';
  } else if (target.door.opened) {
    prompt.textContent = target.door.alien ? '' : 'HATCH ' + target.door.label + '  CLEAR';
  } else {
    prompt.textContent = 'E  —  OPEN HATCH ' + target.door.label;
  }
}

function updateToast() {
  if (performance.now() > toastUntil) document.getElementById('toast').classList.remove('on');
}

function toast(text, ms = 1700) {
  const el = document.getElementById('toast');
  el.textContent = text;
  el.classList.add('on');
  toastUntil = performance.now() + ms;
}

function menuDrift(dt) {
  const t = performance.now() * 0.00015;
  player.pos.set(SURV_X - 10.5, SURV_Y + EYE, 7.6);
  yaw = Math.sin(t) * 0.22 - 0.04;
  pitch = -0.04 + Math.sin(t * 0.7) * 0.015;
}

function finishDeath() {
  if (state === 'dead') return;
  dismissFinalReport();
  if (survivorActive) { finishSurvivorDeath(); return; }

  state = 'dead';
  if (window.trackGameEvent) window.trackGameEvent('death/main', 'Death — Main Story (Alien)');
  stopClip(lockerBreathingSnd);
  if (document.exitPointerLock) document.exitPointerLock();
  document.body.classList.remove('playing');
  const end = document.getElementById('end');
  const onUpper = upperActive || level3Active;
  const lvlBtn = document.getElementById('end-lvl-btn');
  if (lvlBtn) {
    lvlBtn.style.display = onUpper ? 'inline-block' : 'none';
    lvlBtn.textContent = level5Active ? 'RESTART POD ESCAPE' : (level3Active ? 'RESTART LEVEL 3' : 'RESTART LEVEL 2');
  }
  document.getElementById('end-kicker').textContent = level5Active ? 'LEVEL 5 — NARCISSUS' : (level3Active ? 'LEVEL 3' : (upperActive ? 'UPPER DECK' : (alienDoor && alienDoor.label ? 'HATCH ' + alienDoor.label : 'DECK C-17')));
  document.getElementById('end-title').textContent = 'CONSUMED';
  document.getElementById('end-body').textContent = level5Active
    ? 'It caught you aboard the Narcissus. Restart the pod escape sequence or start the entire game over?'
    : (onUpper
      ? 'It caught you on ' + (level3Active ? 'Level 3' : 'the Upper Deck') + '. Restart this level or start the entire game over?'
      : 'It dragged you down the hall on your back. At the exit, the teeth kept coming.');
  document.getElementById('end-score').textContent = 'Power cells ' + Math.floor(score / POINTS) + '/3    Hatches opened ' + opened;
  document.getElementById('end-btn').textContent = onUpper ? 'RESTART GAME' : 'TRY AGAIN';
  end.classList.add('show');
}

function triggerSelfDestructBlast() {
  if (state === 'dead') return;
  dismissFinalReport();
  state = 'dead';
  stopClip(lockerBreathingSnd);
  stopClip(fireBurningSnd);
  stopClip(klaxonAlarmSnd);
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
  playMassiveExplosion();
  noiseBurst(1.2, 0.55, 160);
  blip(55, 0.7, 'sawtooth', 0.25);
  document.getElementById('redflash').style.opacity = '0.85';
  if (document.exitPointerLock) document.exitPointerLock();
  document.body.classList.remove('playing');
  const end = document.getElementById('end');
  const lvlBtn = document.getElementById('end-lvl-btn');
  if (lvlBtn) {
    lvlBtn.style.display = 'inline-block';
    lvlBtn.textContent = level5Active ? 'RESTART POD ESCAPE' : 'RESTART LEVEL 3';
  }
  document.getElementById('end-kicker').textContent = 'USCSS NOSTROMO // SELF-DESTRUCT';
  document.getElementById('end-title').textContent = 'NOSTROMO DETONATED';
  document.getElementById('end-body').textContent = 'You failed to launch the Narcissus before the reactor went critical. Restart or start the entire game over?';
  document.getElementById('end-score').textContent = 'Self-destruct timer expired';
  document.getElementById('end-btn').textContent = 'RESTART GAME';
  end.classList.add('show');
}

function triggerFacehuggerDeath() {
  if (state === 'dead') return;
  dismissFinalReport();
  state = 'dead';
  stopClip(lockerBreathingSnd);
  stopClip(fireBurningSnd);
  stopClip(klaxonAlarmSnd);
  screech();
  noiseBurst(0.45, 0.35, 420);
  document.getElementById('redflash').style.opacity = '0.72';
  document.getElementById('blackout').style.opacity = '0';
  if (document.exitPointerLock) document.exitPointerLock();
  document.body.classList.remove('playing');
  const end = document.getElementById('end');
  const lvlBtn = document.getElementById('end-lvl-btn');
  l4FhRestartMother = true;
  if (lvlBtn) {
    lvlBtn.style.display = 'inline-block';
    lvlBtn.textContent = 'RESTART IN MU-TH-UR';
  }
  document.getElementById('end-kicker').textContent = 'USCSS NOSTROMO // CONTAINMENT BAY';
  document.getElementById('end-title').textContent = 'FACEHUGGER AMBUSH';
  document.getElementById('end-body').textContent = 'A facehugger burst from the egg maze and latched onto you before you could torch it.';
  document.getElementById('end-score').textContent = 'Containment Bay — Use the Flamethrower on opening eggs';
  document.getElementById('end-btn').textContent = 'RESTART GAME';
  end.classList.add('show');
}

function restartLevel() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
  document.getElementById('end').classList.remove('show');
  document.body.classList.remove('dying', 'can-flee');
  if (l4FhRestartMother) {
    l4FhRestartMother = false;
    resetLevel4EggMaze();
    state = 'play';
    document.body.classList.add('playing');
    document.getElementById('redflash').style.opacity = '0';
    document.getElementById('blackout').style.opacity = '0';
    player.pos.set(-19.5, LEVEL3_Y + EYE, -87.0);
    yaw = -Math.PI / 2;
    pitch = 0;
    l4SelfDestructTimer = Math.max(l4SelfDestructTimer, 60.0);
    l4ExitLift = 1;
    if (l4ExitDoorMesh) l4ExitDoorMesh.position.y = LEVEL3_Y + 1.18 + 2.5;
    l4BayDoorOpen = false;
    l4BayDoorLift = 0;
    if (l4BayDoorMesh) l4BayDoorMesh.position.y = LEVEL3_Y + 1.18;
    flameFuel = Math.max(flameFuel, 100);
    hasFlamethrower = true;
    if (!activeWeapon) activeWeapon = 'flamethrower';
    updateHud();
    if (canvas.requestPointerLock) canvas.requestPointerLock();
    toast('MU-TH-UR 6000 — EGG ROOM RESET');
    return;
  }
  document.getElementById('blood').style.opacity = '0';
  document.getElementById('drool').style.opacity = '0';
  document.getElementById('redflash').style.opacity = '0';
  document.getElementById('blackout').style.opacity = '0';
  stopClip(giantFootstepsSnd);
  stopClip(screamFirstSnd);
  stopClip(zombieSnd);
  stopClip(finalScreamSnd);
  stopClip(manScreamSnd);
  stopClip(catMeowSnd);
  stopClip(catMeow1Snd);
  stopClip(crowdChatterSnd);
  stopClip(alienSnd);
  stopClip(trainRumbleSnd);
  stopClip(xenoBackstageSnd);
  stopClip(facehuggerThrillSnd);
  stopClip(fireBurningSnd);
  stopClip(klaxonAlarmSnd);
  stopClip(massiveExplosionSnd);
  stopClip(alienHissSnd);
  stopClip(distantScreechesSnd);
  stopClip(closeGrowlSnd);
  stopClip(survGenPowerSnd);
  stopClip(flameFireupSnd);
  stopClip(facehuggerScreech2Snd);
  stopClip(facehuggerScreechSnd);
  stopClip(lockerBreathingSnd);
  stopClip(bridgeAmbienceSnd);
  stopClip(spookyDiscoverySnd);
  stopClip(spaceWhiteNoiseSnd);
  stopClip(airplaneWhiteNoiseSnd);
  stopClip(suddenPanicSnd);
  stopClip(ominousBassSnd);
  stopClip(ashCanYouHearMeSnd);
  facehuggerPlayCount = 0;
  facehuggerInOpRoom = false;
  facehuggerNextT = 0;
  l5ScreechT = 0;
  leftMouseDown = false;
  rightMouseDown = false;
  activeWeapon = null;
  for (const k in keys) keys[k] = false;
  if (alertLoop) alertLoop.volume = 0.55;
  pitch = 0;
  roll = 0;
  deathRig = null;
  recaptureMode = false;
  state = 'play';
  document.body.classList.add('playing');
  if (survivorActive) {
    startSurvivor();
    return;
  }

  if (level5Active) {
    if (level1Group) level1Group.visible = false;
    if (level2Group) level2Group.visible = false;
    if (elevGroup) elevGroup.visible = false;
    if (level3Group) level3Group.visible = true;
    upperActive = true;
    level3Active = true;
    trainState = 'arrived';
    level4Active = true;
    l3TrainStep = 'arrived4';
    l4MuthurOverridden = true;
    l4SelfDestructArmed = true;
    l4SelfDestructTimer = 90.0;
    l4SelfDestructBeep = 0;
    l4SelfDestructWarnMask = 0;
    l4ExitDoorOpen = true;
    l4ExitLift = 1;
    l4BayDoorOpen = true;
    l4BayDoorLift = 1;
    if (l4ExitDoorMesh) l4ExitDoorMesh.position.y = LEVEL3_Y + 1.18 + 2.5;
    if (l4BayDoorMesh) l4BayDoorMesh.position.y = LEVEL3_Y + 1.18 + 2.5;
    if (l4Alien) l4Alien.root.visible = false;
    hasFlamethrower = false;
    if (flamethrowerGroup) flamethrowerGroup.visible = false;
    if (flameLight) flameLight.intensity = 0;
    hasHarpoon = false;
    harpoonLoaded = true;
    harpoonReloadT = 0;
    if (harpoonBolt && harpoonBolt.mesh) { scene.remove(harpoonBolt.mesh); harpoonBolt = null; }
    if (harpoonGroup) harpoonGroup.visible = false;
    if (l5HarpoonPickup) l5HarpoonPickup.visible = true;
    if (l5HpLight) l5HpLight.visible = true;
    l2JonesyState = 'follow';
    if (l2JonesyGroup) { l2JonesyGroup.visible = true; l2JonesyGroup.position.set(L5_DOCK_X - 2.0, LEVEL3_Y, -87.0); }
    if (l5Carrier && l5Carrier.userData.catGroup) l5Carrier.userData.catGroup.visible = false;
    level5Active = true;
    l5Step = 'bay';
    l5ShuttleOffsetX = L5_DOCK_X;
    if (narcissusGroup) { narcissusGroup.position.set(L5_DOCK_X, 0, 0); narcissusGroup.rotation.y = 0; }
    if (l5RipleyGroup) l5RipleyGroup.visible = false;
    if (l5CockpitLight) l5CockpitLight.intensity = 0;
    if (l5SpaceLight) l5SpaceLight.intensity = 0;
    if (l5ThrusterGroup) l5ThrusterGroup.visible = false;
    if (nostromoShipGroup) nostromoShipGroup.visible = true;
    if (nostromoBoomGroup) { nostromoBoomGroup.visible = false; nostromoBoomGroup.scale.setScalar(1); }
    if (nostromoBoomLight) nostromoBoomLight.intensity = 0;
    if (scene && scene.fog) scene.fog.density = 0.03;
    l5ShuttleDoorOpen = 1;
    l5LockerOpen = false;
    l5FlightT = 0;
    l5PostBoomT = 0;
    l5AlienStepT = 0;
    l5StowawayT = 0;
    l5BlowT = 0;
    l5LaunchT = 0;
    l5TurnT = 0;
    l5BoomT = 0;
    l5ScreechT = 0;
    if (l5ShuttleDoorMesh) l5ShuttleDoorMesh.position.y = LEVEL3_Y + 1.18 + 2.5;
    if (l5LockerDoorMesh) l5LockerDoorMesh.position.set(0.0, LEVEL3_Y + 1.17, -89.8 - 0.05); if (l5LockerGlbEntry) l5LockerGlbEntry.openT = 0;
    if (l5ConsoleScreen && l5ConsoleReadyTex) {
      setEmissiveMap(l5ConsoleScreen.material, l5ConsoleReadyTex);
    }
    if (l5AirlockLeverArm) l5AirlockLeverArm.rotation.x = 0.55;
    if (l5AirlockLight) l5AirlockLight.material.emissive.setHex(0xff2a20);
    if (l5Alien) {
      l5Alien.root.visible = false;
      l5Alien.root.scale.set(1, 1, 1);
      l5Alien.root.position.set(-2.9, LEVEL3_Y, -89.1);
      l5Alien.root.rotation.set(0, yawForForward(new THREE.Vector3(1, 0, 0.4)), 0);
      l5Alien.jaw.rotation.x = 0;
      l5Alien.mawLight.intensity = 0.25;
      for (const d of l5Alien.drool) d.mesh.visible = false;
    }
    for (const lt of l5Lights) lt.color.setHex(0xff9848);
    player.pos.set(L5_DOCK_X - 2.5, LEVEL3_Y + EYE, -87.0);
    yaw = yawForForward(new THREE.Vector3(1, 0, 0));
    syncShuttleShell();
    toast('NARCISSUS — POD ESCAPE');
  } else if (level3Active) {
    player.pos.set(-19.15, LEVEL3_Y + EYE, ELEV2_Z);
    yaw = yawForForward(new THREE.Vector3(-1, 0, 0));
    if (level1Group) level1Group.visible = false;
    if (level2Group) level2Group.visible = false;
    if (level3Group) level3Group.visible = true;
    resetLevel3Train();
    toast('LEVEL 3 — SPACE SUBWAY STATION');
  } else if (upperActive) {
    player.pos.set(0, ELEV_RISE + EYE, BAY_END + 1.4);
    yaw = yawForForward(new THREE.Vector3(0, 0, 1));
    opDoorOpen = false;
    opDoorLift = 0;
    if (opDoorMesh) opDoorMesh.position.y = ELEV_RISE + 1.17;
    upperExitOpen = false;
    upperExitLift = 0;
    if (upperExitDoorMesh) upperExitDoorMesh.position.y = ELEV_RISE + 1.17;
    hasUpperExitKey = false;
    if (opKeysGroup) opKeysGroup.visible = true;
    engDoorOpen = false;
    engDoorLift = 0;
    if (engDoorMesh) engDoorMesh.position.y = ELEV_RISE + 1.17;
    brettSceneState = 'idle';
    brettSceneT = 0;
    if (brettNpcGroup) { brettNpcGroup.visible = true; brettNpcGroup.position.set(1.4, ELEV_RISE, -7.8); brettNpcGroup.rotation.set(0, yawForForward(new THREE.Vector3(-1, 0, 1)), 0); }
    if (engAlien) { engAlien.root.visible = false; engAlien._customAnim = null; engAlien.root.position.set(3.25, ELEV_RISE, -10.1); engAlien.root.rotation.set(0, 0, 0); }
    if (brettNpcGroup) { brettNpcGroup.visible = true; brettNpcGroup.position.set(2.15, ELEV_RISE, -6.3); brettNpcGroup.rotation.set(0, yawForForward(new THREE.Vector3(-1, 0, 0)), 0); }
    if (brettFloorBlood) brettFloorBlood.visible = false;
    for (const d of brettBloodDrips) { d.mesh.visible = false; }
    l2JonesyState = 'idle';
    l2JonesyWP = 0;
    l2JonesyMeowIn = 0.8;
    l2JonesyAlt = false;
    l2JonesyAngryIn = 0;
    if (l2JonesyGroup) { l2JonesyGroup.visible = false; l2JonesyGroup.position.set(0.0, ELEV_RISE, -14.2); l2JonesyGroup.rotation.set(0, yawForForward(new THREE.Vector3(0, 0, -1)), 0); }
    messDoorOpen = false;
    messSceneState = 'idle';
    messSceneT = 0;
    if (kaneGroup) kaneGroup.visible = false;
    if (messTableBlood) { messTableBlood.visible = false; messTableBlood.scale.setScalar(1); }
    if (messTableBlood2) messTableBlood2.visible = false;
    if (messFloorBlood) messFloorBlood.visible = false;
    for (const d of messDripDrops) d.mesh.visible = false;
    if (messKaneSitGroup) { messKaneSitGroup.visible = true; messKaneSitGroup.position.set(13.1, ELEV_RISE, -5.25); messKaneSitGroup.rotation.set(0, 0, 0); }
    if (messKaneChair) { messKaneChair.position.set(0.8, 0, 7.6); messKaneChair.rotation.set(0, Math.PI, 0); }
    if (messLambertChair) { messLambertChair.position.set(1.3, 0, 9.7); messLambertChair.rotation.set(0, 0, 0); }
    if (messDallasChair) { messDallasChair.position.set(-0.8, 0, 9.7); messDallasChair.rotation.set(0, 0, 0); }
    if (messParkerChair) { messParkerChair.position.set(-0.8, 0, 7.6); messParkerChair.rotation.set(0, Math.PI, 0); }
    if (messBrettChair) { messBrettChair.position.set(-1.95, 0, 8.65); messBrettChair.rotation.set(0, -Math.PI / 2, 0); }
    if (messAshChair) { messAshChair.position.set(1.95, 0, 8.65); messAshChair.rotation.set(0, Math.PI / 2, 0); }
    if (messBaby) messBaby.visible = false;
    messDoorLift = 0;
    if (messDoorMesh) messDoorMesh.position.y = 1.17;
    const l1ResetCrew = [
      [messLambertGroup, 1.3, -0.36, 9.7, 0, messLamLegL, messLamLegR, messLamArmL, messLamArmR],
      [messDallasGroup, -0.8, -0.36, 9.7, 0, messDallasLegL, messDallasLegR, messDallasArmL, messDallasArmR],
      [messParkerGroup, -0.8, -0.36, 7.6, Math.PI, messParkerLegL, messParkerLegR, messParkerArmL, messParkerArmR],
      [messBrettGroup, -1.95, -0.36, 8.65, -Math.PI / 2, messBrettLegL, messBrettLegR, messBrettArmL, messBrettArmR],
      [messAshGroup, 1.95, -0.36, 8.65, Math.PI / 2, messAshLegL, messAshLegR, messAshArmL, messAshArmR]
    ];
    for (const [grp, sx, sy, sz, sry, lL, lR, aL, aR] of l1ResetCrew) {
      if (grp) {
        grp.visible = true;
        grp.position.set(sx, sy, sz);
        grp.rotation.set(0, sry, 0);
        if (lL) lL.rotation.x = Math.PI / 2;
        if (lR) lR.rotation.x = Math.PI / 2;
        if (aL) aL.rotation.x = 0;
        if (aR) aR.rotation.x = 0;
      }
    }
    if (messKaneSitGroup) { messKaneSitGroup.visible = true; messKaneSitGroup.position.set(0.8, 0, 7.6); messKaneSitGroup.rotation.set(0, Math.PI, 0); }
    cryoComputerInspected = false;
    resetLv426();
    cryoLogOpen = false;
    const cLog1 = document.getElementById('cryo-log-card');
    if (cLog1) cLog1.classList.remove('show');
    if (cryoCrtStandbyTex) for (const m of cryoCrtMats) { setEmissiveMap(m, cryoCrtStandbyTex); }
    bridgeDoorOpen = false;
    bridgeDoorLift = 0;
    bridgeVisited = false;
    cargoDoorOpen = false;
    if (airlockDoorMesh) airlockDoorMesh.position.y = 1.1;
    dallasRunState = 'idle';
    dallasRunT = 0;
    messLamWalkState = 'idle';
    messLamWalkT = 0;
    if (dallasRunGroup) dallasRunGroup.visible = false;
    if (bridgeDoorMesh) bridgeDoorMesh.position.y = 1.17;
    bridgeBabyState = 'ceiling';
    bridgeSceneState = 'idle';
    bridgeSceneT = 0;
    bridgeTrackerPingT = 0;
    bridgeTrackerLastDraw = -1;
    for (const bl of bridgeLights) bl.light.intensity = bl.base;
    if (bridgeTrackerLight) { bridgeTrackerLight.intensity = 0.6; bridgeTrackerLight.color.setHex(0x39ff88); }
    if (bridgeVentDoor) bridgeVentDoor.rotation.y = 0;
    if (bridgeJonesyGroup) bridgeJonesyGroup.visible = false;
    if (dallasGroup) { dallasGroup.visible = false; dallasGroup.position.set(10.95, -0.34, 5.85); dallasGroup.rotation.set(0, 0, 0); }
    if (bridgeDallasSitGroup) { bridgeDallasSitGroup.visible = true; bridgeDallasSitGroup.position.set(10.95, -0.34, 5.85); bridgeDallasSitGroup.rotation.set(0, 0, 0); }
    if (bridgeDallasGun) { bridgeDallasGun.visible = false; bridgeDallasGun.rotation.set(0, 0, 0); }
    if (bridgeDallasMuzzleLight) bridgeDallasMuzzleLight.intensity = 0;
    if (bridgeDallasTracer) bridgeDallasTracer.visible = false;
    if (bridgeDallasChair) bridgeDallasChair.rotation.y = 0;
    if (bridgeLambertChair) bridgeLambertChair.rotation.y = -0.26;
    if (bdLegL) bdLegL.rotation.x = -Math.PI / 2;
    if (bdLegR) bdLegR.rotation.x = -Math.PI / 2;
    if (bdKneeL) bdKneeL.rotation.x = Math.PI / 2;
    if (bdKneeR) bdKneeR.rotation.x = Math.PI / 2;
    if (bridgeParkerChair) bridgeParkerChair.rotation.y = 0;
    if (bridgeBrettChair) bridgeBrettChair.rotation.y = 0.22;
    const brResetCrew = [];
    for (const g of [bridgeLambertGroup, bridgeParkerGroup, bridgeBrettGroup]) { if (g) g.visible = false; }
    for (const [grp, sx, sy, sz, sry, lL, lR, aL, aR] of brResetCrew) {
      if (grp) {
        grp.visible = true;
        grp.position.set(sx, sy, sz);
        grp.rotation.set(0, sry, 0);
        if (lL) lL.rotation.x = -Math.PI / 2;
        if (lR) lR.rotation.x = -Math.PI / 2;
        if (aL) aL.rotation.x = 0;
        if (aR) aR.rotation.x = 0;
      }
    }
    if (bridgeXenoRig && bridgeXenoRig.root) bridgeXenoRig.root.visible = false;
    bridgeBabyT = 0;
    bridgeAttachT = 0;
    bridgeFinalScreamPlayed = false;
    dallasIdOpen = false;
    dallasInspected = false;
    const dCard = document.getElementById('dallas-id-card');
    if (dCard) dCard.classList.remove('show');
    if (bridgeBaby) { bridgeBaby.visible = false; bridgeBaby.position.set(10.95, 4.1, 2.5); bridgeBaby.rotation.set(0, 0, 0); }
    hasMessKeycard = false;
    if (messKeycardGroup) messKeycardGroup.visible = true;
    messScarePlayed = false;
    ashDoorOpen = false;
    ashDoorLift = 0;
    ashVisited = false;
    ashSceneState = 'idle';
    ashSceneT = 0;
    ashHitCount = 0;
    if (ashDoorMesh) ashDoorMesh.position.y = 1.17;
    ashRetinaUnlocked = false;
    ashOrder937Read = false;
    ashMuthurStep = 0;
    ashMuthurLogLines = [];
    ashHeadStep = 0;
    ashHeadLogLines = [];
    ashHeadDone = false;
    ashUnplugged = false;
    ashEyeGlow = 1.0;
    for (const em of ashHeadEyeMats) { em.color.setHex(0x4ef0ff); em.emissive.setHex(0x38d8ff); em.emissiveIntensity = 1.25; }
    if (ashRetinaLedMat) ashRetinaLedMat.emissive.setHex(0xff3828);
    if (ashRetinaLight) { ashRetinaLight.color.setHex(0xff3828); ashRetinaLight.intensity = 1.0; }
    if (ashMuthurScreen && ashMuthurLockTex) { setEmissiveMap(ashMuthurScreen.material, ashMuthurLockTex); }
    if (ashAliveGroup) { ashAliveGroup.visible = false; ashAliveGroup.position.set(-9.4, 0, -6.3); ashAliveGroup.rotation.set(0, yawForForward(new THREE.Vector3(-1, 0, 0)), 0); }
    if (ashAliveLegL) ashAliveLegL.rotation.x = 0;
    if (ashAliveLegR) ashAliveLegR.rotation.x = 0;
    if (ashAliveArmL) ashAliveArmL.rotation.x = 0;
    if (ashAliveArmR) ashAliveArmR.rotation.x = 0;
    if (ashAliveHead) ashAliveHead.visible = true;
    if (ashFlyingHead) ashFlyingHead.visible = false;
    if (sciParkerGroup) sciParkerGroup.visible = false;
    if (sciParkerHead) sciParkerHead.visible = false;
    if (sciParkerFe) sciParkerFe.visible = true;
    if (ashBodyGroup) ashBodyGroup.visible = false;
    if (ashHeadGroup) ashHeadGroup.visible = false;
    if (ashFeGroup) ashFeGroup.visible = false;
    if (ashCounterPool) ashCounterPool.visible = false;
    if (ashFloorMilk) ashFloorMilk.visible = false;
    ashInterrogated = false;
    if (ashCrtScreen && ashCrtStandbyTex) {
      setEmissiveMap(ashCrtScreen.material, ashCrtStandbyTex);
    }
    upperAlienFree = false;
    upperAlienDropT = 0;
    if (upperDropAlien) {
      upperDropAlien.brokenOut = false;
      upperDropAlien.rig.root.visible = false;
      upperDropAlien.rig.root.position.set(upperDropAlien.tx, ELEV_RISE + 5.2, upperDropAlien.tz);
      upperDropAlien.rig.root.rotation.y = 0;
    }
    freeAlien = null;
    steamActive = false;
    for (const sc of steamClouds) {
      if (sc.mesh && sc.mesh.parent) sc.mesh.parent.remove(sc.mesh);
    }
    steamClouds.length = 0;
    if (steamBtnMesh) steamBtnMesh.material.emissive.setHex(0xff2820);
    if (level1Group) level1Group.visible = false;
    if (level2Group) level2Group.visible = true;
    if (level3Group) level3Group.visible = false;
    if (elev2Group) elev2Group.visible = true;
    toast('LEVEL 2 — UPPER DECK');
  }
  const lock = canvas.requestPointerLock && canvas.requestPointerLock();
  if (lock && lock.catch) lock.catch(() => {});
}

function victimCamLocked() {
  return victimCamPhase === 'inspect' || victimCamPhase === 'eyes';
}

function lambertCanInspect() {
  return lambertChaseState === 'waiting' && !!(cargoLambertGroup && cargoLambertGroup.visible);
}

function dallasCanInspect() {
  return bridgeSceneState === 'idle' && bridgeDoorOpen && !!(bridgeDallasSitGroup && bridgeDallasSitGroup.visible);
}

function setVictimHeadVisible(who, vis) {
  const group = who === 'parker' ? parkerAliveGroup : (who === 'lambert' ? cargoLambertGroup : (who === 'brett' ? brettNpcGroup : (who === 'dallas' ? bridgeDallasSitGroup : (who === 'kane' ? messKaneSitGroup : null))));
  if (!group) return;
  const names = who === 'parker' ? ['paHead', 'paHair', 'paBand'] : (who === 'lambert' ? ['clHead', 'clHair'] : (who === 'brett' ? ['bHead', 'bCapGrp'] : (who === 'kane' ? ['ksHead', 'ksHair'] : ['bdHead', 'bdHair', 'bdFace'])));
  for (let i = 0; i < names.length; i++) {
    const obj = group.getObjectByName(names[i]);
    if (obj) obj.visible = vis;
  }
}

function saveVictimPose() {
  if (!victimCamSavedPos) victimCamSavedPos = new THREE.Vector3();
  victimCamSavedPos.copy(player.pos);
  victimCamSavedYaw = yaw;
  victimCamSavedPitch = pitch;
}

function beginVictimInspect(who) {
  victimCamWho = who;
  victimCamPhase = 'inspect';
  saveVictimPose();
}

function startVictimEyes(who) {
  victimCamWho = who;
  if (victimCamPhase !== 'inspect') saveVictimPose();
  victimCamPhase = 'eyes';
  setVictimHeadVisible(who, false);
}

function endVictimEyes() {
  if (victimCamPhase !== 'eyes') return;
  const who = victimCamWho;
  setVictimHeadVisible(who, true);
  if (who === 'parker') {
    player.pos.set(0, EYE, -5.8);
    yaw = yawForForward(new THREE.Vector3(0, 0, -1));
    pitch = 0;
  } else if (who === 'lambert') {
    player.pos.set(0, EYE, AIR_END + 2.4);
    yaw = yawForForward(new THREE.Vector3(0, 0, -1));
    pitch = 0;
  } else if (who === 'brett') {
    brettCamStart.set(0, ELEV_RISE + EYE, -10.8);
    player.pos.set(0, ELEV_RISE + EYE, -10.8);
    yaw = yawForForward(new THREE.Vector3(0, 0, 1));
    pitch = 0;
  } else {
    if (victimCamSavedPos) player.pos.copy(victimCamSavedPos);
    yaw = victimCamSavedYaw;
    pitch = victimCamSavedPitch;
  }
  roll = 0;
  victimCamPhase = null;
  victimCamWho = null;
  victimReturnShake = 0.08;
  camera.up.set(0, 1, 0);
}

function hideCrewIdCard() {
  dallasIdOpen = false;
  const el = document.getElementById('dallas-id-card');
  if (el) el.classList.remove('show');
  const closeEl = document.querySelector('#dallas-id-card .id-close');
  if (closeEl) closeEl.textContent = 'PRESS E, ESC, OR CLICK TO CLOSE';
}

function clearVictimStare() {
  victimStareWho = null;
  victimStareT = 0;
  victimStareDone = null;
  victimStareFromWho = null;
  if (alien) alien._stareHold = false;
  if (engAlien) engAlien._stareHold = false;
  if (bridgeXenoRig) bridgeXenoRig._stareHold = false;
}

function clearVictimCam() {
  if (victimCamWho) setVictimHeadVisible(victimCamWho, true);
  victimCamWho = null;
  victimCamPhase = null;
  victimReturnShake = 0;
  clearVictimStare();
  const pendingCard = !!victimIdWho;
  victimIdWho = null;
  victimIdT = 0;
  if (pendingCard) hideCrewIdCard();
}

function showVictimIdCard(who) {
  showCrewIdCard(who);
  if (!dallasIdOpen) {
    startVictimAttack(who);
    return;
  }
  victimIdWho = who;
  victimIdT = 2.6;
  const sEl = document.getElementById('id-status');
  if (sEl) {
    sEl.style.color = '#7dffa8';
    sEl.textContent = 'STATUS: ACTIVE // ONBOARD';
  }
  const closeEl = document.querySelector('#dallas-id-card .id-close');
  if (closeEl) closeEl.textContent = 'PRESS E, ESC, OR CLICK TO CONTINUE';
}

function releaseVictimIdCard() {
  const who = victimIdWho;
  victimIdWho = null;
  victimIdT = 0;
  if (dallasIdOpen) hideCrewIdCard();
  if (state === 'play') {
    const lock = canvas.requestPointerLock && canvas.requestPointerLock();
    if (lock && lock.catch) lock.catch(() => {});
  }
  if (who) startVictimAttack(who);
}

function startVictimAttack(who) {
  if (victimStareDone === who) victimStareDone = null;
  if (who === 'parker') {
    if (parkerChaseState !== 'working') return;
    beginParkerChase();
  } else if (who === 'lambert') {
    if (lambertChaseState !== 'inspect') return;
    beginLambertChase();
  } else if (who === 'brett') {
    if (brettSceneState !== 'inspect') return;
    beginBrettChase();
  } else if (who === 'dallas') {
    if (bridgeSceneState !== 'idle') return;
    bridgeSceneState = 'playing';
    bridgeSceneT = 0;
    startVictimEyes('dallas');
  }
}

function hideVictimViewmodels() {
  if (flamethrowerGroup) flamethrowerGroup.visible = false;
  if (harpoonGroup) harpoonGroup.visible = false;
  if (stunViewGroup) stunViewGroup.visible = false;
  if (survTrackerGroup) survTrackerGroup.visible = false;
}

function victimGroupOf(who) {
  if (who === 'parker') return parkerAliveGroup;
  if (who === 'lambert') return cargoLambertGroup;
  if (who === 'brett') return brettNpcGroup;
  if (who === 'dallas') return bridgeDallasSitGroup;
  return null;
}

function victimRigOf(who) {
  if (who === 'brett') return engAlien;
  if (who === 'dallas') return bridgeXenoRig;
  return alien;
}

function xenoLipBone(rig) {
  if (!rig) return null;
  if (rig._lipBone && rig._lipBone.parent) return rig._lipBone;
  rig._lipBone = null;
  if (!rig.glbGroup) return null;
  rig.glbGroup.traverse((o) => {
    if (rig._lipBone || !o.name) return;
    if (o.name.indexOf('head lip upper middle') !== -1 && o.name.indexOf('end') === -1) rig._lipBone = o;
  });
  return rig._lipBone;
}

function freezeXenoIdle(rig) {
  rig._customAnim = 'idle';
  rig._stareHold = true;
  rig._fearT = 0;
  rig._animCooldown = 0;
  if (!rig.glbMixer || !rig.glbActions || !rig.glbActions.idle) return;
  const act = rig.glbActions.idle;
  if (rig.glbCurAction !== act) {
    rig.glbMixer.stopAllAction();
    act.reset();
    act.enabled = true;
    act.setLoop(THREE.LoopRepeat, Infinity);
    act.setEffectiveWeight(1);
    act.play();
    rig.glbCurAction = act;
    rig._animName = 'idle';
  }
  act.paused = true;
  rig.glbMixer.update(0);
}

function plantVictimStill(who) {
  if (who === 'parker') {
    if (parkerAliveGroup) parkerAliveGroup.rotation.x = 0;
    if (parkerLegL) parkerLegL.rotation.x = 0;
    if (parkerLegR) parkerLegR.rotation.x = 0;
    if (parkerArmL) parkerArmL.rotation.x = 0.35;
    if (parkerArmR) parkerArmR.rotation.x = 0.35;
  } else if (who === 'lambert') {
    if (cargoLambertGroup) cargoLambertGroup.rotation.x = 0;
    if (cargoLambertLegL) cargoLambertLegL.rotation.x = 0;
    if (cargoLambertLegR) cargoLambertLegR.rotation.x = 0;
    if (cargoLambertArmL) cargoLambertArmL.rotation.x = 0.4;
    if (cargoLambertArmR) cargoLambertArmR.rotation.x = 0.4;
  } else if (who === 'brett' && brettNpcGroup) {
    brettNpcGroup.rotation.x = 0;
  } else if (who === 'dallas' && bridgeDallasSitGroup) {
    bridgeDallasSitGroup.rotation.x = 0;
    bridgeDallasSitGroup.rotation.z = 0;
  }
}

// Park the visible mouth a half-metre in front of the victim's eyes.
// The GLB snout is not at rig.mouth; the lip bone is, once the model is mounted.
function poseVictimStare(who) {
  const group = victimGroupOf(who);
  const rig = victimRigOf(who);
  if (!group || !rig || !rig.root) return;
  const face = who === 'dallas' ? 1 : -1;
  group.rotation.x = 0;
  group.rotation.z = 0;
  if (group.parent) group.parent.updateWorldMatrix(true, false);
  group.updateMatrixWorld(true);
  victimStareEye.set(0, 1.55, 0.22 * face).applyMatrix4(group.matrixWorld);
  victimStareFwd.set(0, 0, face).applyQuaternion(group.quaternion);
  victimStareFwd.y = 0;
  if (victimStareFwd.lengthSq() < 1e-6) victimStareFwd.set(0, 0, face);
  else victimStareFwd.normalize();

  rig.root.visible = true;
  freezeXenoIdle(rig);
  rig.root.rotation.order = 'YXZ';
  victimStareTmp.copy(victimStareFwd).multiplyScalar(-1);
  rig.root.rotation.y = yawForForward(victimStareTmp);
  rig.root.rotation.x = -0.25;
  rig.root.rotation.z = 0;
  if (rig.jaw) rig.jaw.rotation.x = -0.9;
  if (rig.inner) rig.inner.visible = false;
  if (rig.throat) rig.throat.visible = false;
  if (rig.mawLight) rig.mawLight.intensity = 1.7;

  victimStareWant.copy(victimStareEye).addScaledVector(victimStareFwd, 1.05);
  if (rig.root.parent) rig.root.parent.updateWorldMatrix(true, false);
  rig.root.updateMatrixWorld(true);
  const lip = xenoLipBone(rig);
  if (lip) lip.getWorldPosition(victimStareMouth);
  else victimStareMouth.set(0, 1.44, -0.5).applyMatrix4(rig.root.matrixWorld);
  // Slide the rig, in its parent's space, until the teeth sit on that point.
  victimStareTmp.copy(victimStareWant).sub(victimStareMouth);
  rig.root.getWorldPosition(victimStareMouth);
  victimStareMouth.add(victimStareTmp);
  if (rig.root.parent) rig.root.parent.worldToLocal(victimStareMouth);
  rig.root.position.copy(victimStareMouth);
  rig.root.updateMatrixWorld(true);
  plantVictimStill(who);
  if (rig.eyes) {
    for (let i = 0; i < rig.eyes.length; i++) {
      const eye = rig.eyes[i];
      eye.getWorldPosition(victimStareMouth);
      victimStareTmp.copy(victimStareMouth).multiplyScalar(2).sub(victimStareEye);
      eye.lookAt(victimStareTmp);
    }
  }
}

function victimToothPoint(out) {
  const rig = victimRigOf(victimStareWho);
  if (!rig || !rig.root) return false;
  rig.root.updateMatrixWorld(true);
  const lip = xenoLipBone(rig);
  if (lip) lip.getWorldPosition(out);
  else out.set(0, 1.44, -0.5).applyMatrix4(rig.root.matrixWorld);
  out.y += 0.08;
  return true;
}

// Rewind the chase clock while the victim is face to face with the creature,
// so the fall and the hand-back stay on their existing timestamps.
function holdVictimStare(who, t, dt, strike, rewind) {
  if (victimStareDone === who) return false;
  if (victimCamWho !== who || victimCamPhase !== 'eyes') return false;
  if (victimStareWho !== who) {
    if (t < strike) return false;
    victimStareWho = who;
    victimStareT = 0;
    playAlienHiss();
  } else {
    victimStareT += dt;
  }
  if (victimStareT >= VICTIM_STARE_SECS) {
    const rig = victimRigOf(who);
    if (rig && rig.root) {
      rig._stareHold = false;
      rig._animCooldown = 0;
      victimStareFromPos.copy(rig.root.position);
      victimStareFromX = rig.root.rotation.x;
      victimStareFromY = rig.root.rotation.y;
      victimStareFromZ = rig.root.rotation.z;
      victimStareFromWho = who;
    }
    victimStareWho = null;
    victimStareDone = who;
    rewind();
    return true;
  }
  rewind();
  poseVictimStare(who);
  return true;
}

function easeXenoFromStare(rig, who, t, strike) {
  if (victimStareFromWho !== who || !rig || !rig.root) return;
  const k = smooth(t, strike, strike + 0.45);
  const gx = rig.root.rotation.x;
  const gy = rig.root.rotation.y;
  const gz = rig.root.rotation.z;
  victimStareWant.copy(rig.root.position);
  rig.root.position.lerpVectors(victimStareFromPos, victimStareWant, k);
  rig.root.rotation.x = lerp(victimStareFromX, gx, k);
  rig.root.rotation.y = lerpAngle(victimStareFromY, gy, k);
  rig.root.rotation.z = lerp(victimStareFromZ, gz, k);
  if (k >= 1) victimStareFromWho = null;
}

function applyVictimCam() {
  if (victimCamWho === 'kane') {
    const t = messSceneT;
    let ex, ey, ez, lx, ly, lz, shake = 0;
    if (t < 5.0) {
      // Calm seated moment at the table with the crew before choking begins
      shake = 0;
      ex = 0.8 + Math.sin(t * 0.9) * 0.01;
      ey = 1.18 + Math.sin(t * 1.8) * 0.01;
      ez = 7.66;
      lx = 0.25 + Math.sin(t * 0.7) * 0.35;
      ly = 1.06;
      lz = 9.25;
    } else if (t < 7.0) {
      // Choking at the table looking down toward chest & across the table
      shake = 0.045;
      ex = 0.8 + Math.sin(t * 48) * 0.025;
      ey = 1.18 + Math.sin(t * 36) * 0.02;
      ez = 7.66 + Math.cos(t * 40) * 0.02;
      lx = 0.8 + Math.sin(t * 14) * 0.08;
      ly = 0.86 + Math.sin(t * 22) * 0.05;
      lz = 8.45;
    } else if (t < 8.5) {
      // Chestburst & falling backward off the chair
      const fu = smooth(t, 7.0, 7.85);
      shake = t < 7.9 ? 0.14 : 0.08;
      ex = lerp(0.8, 1.15, fu);
      ey = lerp(1.18, 0.36, fu);
      ez = lerp(7.66, 6.75, fu);
      if (messBaby && messBaby.visible) {
        lx = messBaby.position.x;
        ly = messBaby.position.y + 0.12;
        lz = messBaby.position.z;
      } else {
        lx = 0.8;
        ly = 0.92;
        lz = 8.35;
      }
    } else {
      // Dying on the floor looking up at the chestburster and fleeing crew
      shake = t < 11.0 ? 0.025 : 0.008;
      ex = 1.15;
      ey = 0.36 + Math.sin(t * 1.8) * 0.015;
      ez = 6.75;
      if (messBaby && messBaby.visible) {
        lx = messBaby.position.x;
        ly = messBaby.position.y + 0.15;
        lz = messBaby.position.z;
      } else {
        lx = 0.3;
        ly = 0.95;
        lz = 8.5;
      }
    }
    if (shake > 0) {
      ex += (Math.random() - 0.5) * shake;
      ey += (Math.random() - 0.5) * shake * 0.45;
      ez += (Math.random() - 0.5) * shake;
    }
    camera.up.set(0, 1, 0);
    camera.position.set(ex, ey, ez);
    camera.lookAt(lx, ly, lz);
    camera.updateMatrixWorld(true);
    aimFlash();
    hideVictimViewmodels();
    return;
  }
  const group = victimCamWho === 'parker' ? parkerAliveGroup : (victimCamWho === 'lambert' ? cargoLambertGroup : (victimCamWho === 'brett' ? brettNpcGroup : (victimCamWho === 'dallas' ? bridgeDallasSitGroup : null)));
  if (!group) return;
  // Dallas's face is built on local +Z. Parker, Lambert, and Brett face local -Z.
  const face = victimCamWho === 'dallas' ? 1 : -1;
  const savedX = group.rotation.x;
  const savedZ = group.rotation.z;
  group.rotation.x = 0;
  group.rotation.z = 0;
  if (group.parent) group.parent.updateWorldMatrix(true, false);
  group.updateMatrixWorld(true);
  victimCamEyeLocal.set(0, 1.55, 0.22 * face);
  victimCamLookLocal.set(0, 1.48, 4 * face);
  victimCamWorldEye.copy(victimCamEyeLocal).applyMatrix4(group.matrixWorld);
  victimCamWorldLook.copy(victimCamLookLocal).applyMatrix4(group.matrixWorld);
  group.rotation.x = savedX;
  group.rotation.z = savedZ;
  group.updateMatrixWorld(true);
  const pivotY = group.matrixWorld.elements[13];
  let fx = victimCamWorldLook.x - victimCamWorldEye.x;
  let fz = victimCamWorldLook.z - victimCamWorldEye.z;
  const flen = Math.hypot(fx, fz);
  if (flen > 1e-4) { fx /= flen; fz /= flen; }
  else { fx = 0; fz = face; }
  const fall = clamp(-savedX / (Math.PI * 0.5), 0, 1);
  const uprightEyeY = victimCamWorldEye.y;
  const uprightLookY = victimCamWorldLook.y;
  victimCamWorldEye.x += fx * (0.32 * fall);
  victimCamWorldEye.z += fz * (0.32 * fall);
  victimCamWorldEye.y = lerp(uprightEyeY, pivotY + 0.34, fall);
  const lookDist = lerp(3.78, 1.45, fall);
  const lookY = lerp(uprightLookY, pivotY + 0.12, fall);
  let bob = 0;
  let shake = 0;
  if (fall < 0.2) {
    if (victimCamWho === 'parker' && parkerChaseT < 4) bob = Math.sin(parkerChaseT * 16) * 0.028;
    else if (victimCamWho === 'lambert') {
      const lt = lambertChaseT + 1.4;
      if (lt >= 2.6 && lt < 5.4) bob = Math.sin(lt * 17) * 0.028;
    } else if (victimCamWho === 'brett') bob = Math.sin(brettSceneT * 2.2) * 0.012;
    else if (victimCamWho === 'dallas' && bridgeSceneT < 16.15) bob = Math.sin(bridgeSceneT * 2.2) * 0.01;
  }
  if (victimCamWho === 'parker' && parkerChaseT > 3.72) shake = 0.07;
  else if (victimCamWho === 'lambert') {
    const lt = lambertChaseT + 1.4;
    if (lt > 5.15) shake = 0.07;
  } else if (victimCamWho === 'brett' && brettSceneT > 4.72) shake = 0.07;
  else if (victimCamWho === 'dallas' && bridgeSceneT > 15.9) shake = 0.07;
  if (fall > 0.65) shake = Math.max(shake, 0.13);
  if (victimStareWho === victimCamWho) {
    bob = 0;
    shake = 0;
  }
  victimCamWorldEye.y += bob;
  if (shake > 0) {
    victimCamWorldEye.x += (Math.random() - 0.5) * shake;
    victimCamWorldEye.y += (Math.random() - 0.5) * shake * 0.35;
    victimCamWorldEye.z += (Math.random() - 0.5) * shake;
  }
  const minEye = pivotY + 0.22;
  if (victimCamWorldEye.y < minEye) victimCamWorldEye.y = minEye;
  victimCamWorldLook.set(victimCamWorldEye.x + fx * lookDist, lookY, victimCamWorldEye.z + fz * lookDist);
  if (victimStareWho === victimCamWho && victimToothPoint(victimStareWant)) victimCamWorldLook.copy(victimStareWant);
  camera.up.set(0, 1, 0);
  camera.position.copy(victimCamWorldEye);
  camera.lookAt(victimCamWorldLook);
  camera.updateMatrixWorld(true);
  aimFlash();
  hideVictimViewmodels();
}

function startCargoWorking() {
  parkerChaseState = 'working';
  parkerChaseT = 0;
  parkerStepT = 0;
  parkerTalked = false;
  parkerAmbushTriggered = false;
  parkerAmbushDelay = 0;
  cargoWeldTimer = 0;
  cargoWeldSoundT = 0;
  if (parkerGroup) parkerGroup.visible = false;
  if (parkerAliveGroup) {
    parkerAliveGroup.visible = true;
    parkerAliveGroup.position.set(1.15, 0, -7.50);
    parkerAliveGroup.rotation.set(-0.16, 0, 0);
  }
  if (parkerLegL) parkerLegL.rotation.x = 0;
  if (parkerLegR) parkerLegR.rotation.x = 0;
  if (parkerArmL) parkerArmL.rotation.x = 0.55;
  if (parkerArmR) parkerArmR.rotation.x = 0.85;
  if (parkerWeldTorch) parkerWeldTorch.visible = true;
  if (cargoLambertGroup) {
    cargoLambertGroup.visible = true;
    cargoLambertGroup.position.set(0.0, 0, -12.2);
    cargoLambertGroup.rotation.set(0, yawForForward(new THREE.Vector3(0, 0, 1)), 0);
    const tab = cargoLambertGroup.getObjectByName('clTablet');
    if (tab) tab.visible = false;
    const lw = cargoLambertGroup.getObjectByName('lambertWeldTorch');
    if (lw) lw.visible = true;
    if (window._lambertWeldBlock) window._lambertWeldBlock.visible = true;
  }
  if (cargoLambertLegL) cargoLambertLegL.rotation.x = 0;
  if (cargoLambertLegR) cargoLambertLegR.rotation.x = 0;
  if (cargoLambertArmL) cargoLambertArmL.rotation.x = 0.72;
  if (cargoLambertArmR) cargoLambertArmR.rotation.x = 0.58;
  if (alien) alien.root.visible = false;
  if (cargoWeldLight) cargoWeldLight.intensity = 0;
  for (const sp of cargoWeldSparks) sp.mesh.visible = false;
}

function beginParkerChase() {
  parkerChaseState = 'chasing';
  parkerChaseT = 0;
  parkerStepT = 0;
  doomedRunSavedBaySealed = baySealed;
  baySealed = true;
  playDoorSound();
  hydraulic();
  doomedRunWho = 'parker';
  doomedRunPhase = 'run';
  doomedRunT = 0;
  doomedRunAlienX = 0.0;
  doomedRunAlienZ = -22.2;
  if (parkerWeldTorch) parkerWeldTorch.visible = false;
  if (cargoWeldLight) cargoWeldLight.intensity = 0;
  for (const sp of cargoWeldSparks) sp.mesh.visible = false;
  if (parkerAliveGroup) {
    parkerAliveGroup.visible = false;
    parkerAliveGroup.position.set(1.15, 0, -7.50);
    parkerAliveGroup.rotation.x = 0;
  }
  if (cargoLambertGroup) {
    cargoLambertGroup.visible = true;
    cargoLambertGroup.position.set(0.0, 0, -12.2);
    cargoLambertGroup.rotation.set(0, yawForForward(new THREE.Vector3(0, 0, 1)), 0);
    const lw = cargoLambertGroup.getObjectByName('lambertWeldTorch');
    if (lw) lw.visible = false;
    if (window._lambertWeldLight) window._lambertWeldLight.intensity = 0;
  }
  if (alien) {
    alien.root.visible = true;
    alien.root.position.set(0.0, 4.4, -22.2);
    alien.root.rotation.set(0, yawForForward(new THREE.Vector3(1.15, 0, 14.7)), 0);
    alien._customAnim = 'attack3';
  }
  startVictimEyes('parker');
  player.pos.set(1.15, EYE, -7.50);
  yaw = yawForForward(new THREE.Vector3(-1.15, 0, -14.7));
  pitch = 0;
  roll = 0;
  showRunBanner(1500);
  showCharBanner('PARKER', 'CARGO BAY');
  toast('DOOR SEALED — YOU ARE PARKER!', 1600);
}

function updateCargoWorking(dt) {
  if (parkerChaseState !== 'working') return;
  parkerChaseT += dt;
  cargoWeldTimer += dt;
  const t = parkerChaseT;

  const weldCycle = cargoWeldTimer % 1.35;
  const weldingNow = !parkerAmbushTriggered && weldCycle < 0.78;
  const distToPlayer = Math.hypot(player.pos.x - 1.15, player.pos.z + 7.50);

  if (parkerAliveGroup) {
    parkerAliveGroup.visible = true;
    parkerAliveGroup.position.set(1.15, Math.sin(t * 2.4) * 0.012, -7.50);
    if (parkerAmbushTriggered) {
      parkerAliveGroup.rotation.x = lerp(parkerAliveGroup.rotation.x, -0.05, Math.min(1, dt * 6));
      const lookYaw = yawForForward(new THREE.Vector3(-1.15, 0, -3.0));
      parkerAliveGroup.rotation.y = lerp(parkerAliveGroup.rotation.y, lookYaw, Math.min(1, dt * 5));
      if (parkerArmR) parkerArmR.rotation.x = lerp(parkerArmR.rotation.x, 0.25, Math.min(1, dt * 6));
      if (parkerArmL) parkerArmL.rotation.x = lerp(parkerArmL.rotation.x, 0.15, Math.min(1, dt * 6));
    } else {
      parkerAliveGroup.rotation.x = -0.16 - Math.sin(t * 1.8) * 0.02;
      parkerAliveGroup.rotation.y = Math.sin(t * 1.2) * 0.08;
      if (parkerArmR) parkerArmR.rotation.x = 0.92 + (weldingNow ? Math.sin(t * 22) * 0.04 : -0.14);
      if (parkerArmL) parkerArmL.rotation.x = 0.58 + Math.sin(t * 2.1) * 0.03;
    }
  }

  if (cargoLambertGroup) {
    cargoLambertGroup.visible = true;
    cargoLambertGroup.position.set(0.0, Math.sin(t * 1.9 + 1.0) * 0.01, -12.2);
    const lw = cargoLambertGroup.getObjectByName('lambertWeldTorch');
    if (parkerAmbushTriggered) {
      if (lw) lw.visible = false;
      if (window._lambertWeldLight) window._lambertWeldLight.intensity = 0;
      const lookYaw = yawForForward(new THREE.Vector3(0, 0, 1));
      cargoLambertGroup.rotation.y = lerp(cargoLambertGroup.rotation.y, lookYaw, Math.min(1, dt * 5));
      if (cargoLambertArmL) cargoLambertArmL.rotation.x = lerp(cargoLambertArmL.rotation.x, 0.52, Math.min(1, dt * 5));
      if (cargoLambertArmR) cargoLambertArmR.rotation.x = lerp(cargoLambertArmR.rotation.x, 0.35, Math.min(1, dt * 5));
    } else {
      if (lw) lw.visible = true;
      if (window._lambertWeldBlock) window._lambertWeldBlock.visible = true;
      if (window._lambertWeldLight) {
        const lPulse = Math.sin(t * 2.7 + 1.3) > -0.15;
        window._lambertWeldLight.intensity = lPulse ? 1.8 * (0.6 + Math.abs(Math.sin(t * 43.0)) * 1.2) : 0.15;
      }
      const openYaw = yawForForward(new THREE.Vector3(0, 0, 1)) + Math.sin(t * 0.85) * 0.16;
      cargoLambertGroup.rotation.y = lerp(cargoLambertGroup.rotation.y, openYaw, Math.min(1, dt * 3));
      if (cargoLambertArmL) cargoLambertArmL.rotation.x = 0.58 + Math.sin(t * 2.2) * 0.05;
      if (cargoLambertArmR) cargoLambertArmR.rotation.x = 0.88 + Math.sin(t * 8.5) * 0.06;
    }
  }

  // Flickering blue-white arc light & spark shower during active weld bursts
  if (cargoWeldLight) {
    if (weldingNow) {
      const flicker = 0.55 + Math.abs(Math.sin(t * 47.0)) * 1.4 + (Math.random() > 0.72 ? 1.3 : 0);
      cargoWeldLight.intensity = 2.6 * flicker;
      cargoWeldLight.position.set(1.12 + Math.sin(t * 9) * 0.06, 0.62, -7.86);
      cargoWeldSoundT -= dt;
      if (cargoWeldSoundT <= 0 && distToPlayer < 14.0) {
        cargoWeldSoundT = 0.11 + Math.random() * 0.09;
        noiseBurst(0.06, 0.035, 2200 + Math.random() * 900);
      }
    } else {
      cargoWeldLight.intensity *= Math.max(0, 1 - dt * 16);
    }
  }
  for (const sp of cargoWeldSparks) {
    sp.age += dt;
    if (sp.age >= sp.life) {
      if (weldingNow && Math.random() < 0.75) {
        sp.age = 0;
        sp.life = 0.16 + Math.random() * 0.24;
        sp.mesh.position.set(1.12 + (Math.random() - 0.5) * 0.12, 0.56, -7.86 + (Math.random() - 0.5) * 0.08);
        sp.vx = (Math.random() - 0.5) * 2.4;
        sp.vy = 0.9 + Math.random() * 2.0;
        sp.vz = 0.35 + Math.random() * 1.5;
        sp.mesh.visible = true;
      } else {
        sp.mesh.visible = false;
      }
    } else {
      sp.vy -= 8.8 * dt;
      sp.mesh.position.x += sp.vx * dt;
      sp.mesh.position.y += sp.vy * dt;
      sp.mesh.position.z += sp.vz * dt;
      if (sp.mesh.position.y < 0.02) {
        sp.mesh.position.y = 0.02;
        sp.vy *= -0.35;
      }
      sp.mesh.visible = true;
    }
  }
}

function runDoomedCargoStep(who, dt) {
  doomedRunT += dt;
  const t = doomedRunT;
  const isParker = who === 'parker';
  const vGroup = isParker ? parkerAliveGroup : cargoLambertGroup;
  const dGroup = isParker ? parkerGroup : cargoLambertDeadGroup;
  if (doomedRunPhase === 'run') {
    if (vGroup) vGroup.visible = false;
    if (alien) {
      alien.root.visible = true;
      if (t < 0.45) {
        alien._customAnim = 'attack3';
        const du = smooth(t, 0, 0.45);
        alien.root.position.set(doomedRunAlienX, lerp(4.4, 0, du * du), doomedRunAlienZ);
        alien.root.rotation.y = yawForForward(new THREE.Vector3(player.pos.x - doomedRunAlienX, 0, player.pos.z - doomedRunAlienZ));
        if (t >= 0.42 && t - dt < 0.42) { noiseBurst(0.24, 0.35, 90); playAlienMix(true); }
      } else {
        alien._customAnim = null;
        const dx = player.pos.x - doomedRunAlienX;
        const dz = player.pos.z - doomedRunAlienZ;
        const dist = Math.max(0.001, Math.hypot(dx, dz));
        // 1 - 1.5s reaction window (slow stalk), then escalates relentlessly so escape is impossible
        const speed = t < 1.5 ? 2.0 : lerp(2.8, 7.8, smooth(t, 1.5, 9.5));
        const ux = dx / dist, uz = dz / dist;
        const stepDist = Math.min(dist, speed * dt);
        const tx = doomedRunAlienX + ux * stepDist;
        const tz = doomedRunAlienZ + uz * stepDist;
        let mx = doomedRunAlienX, mz = doomedRunAlienZ;
        if (bayNpcCanStand(tx, tz)) {
          mx = tx; mz = tz;
        } else {
          const moveX = Math.abs(tx - doomedRunAlienX) > 0.004 && bayNpcCanStand(tx, doomedRunAlienZ);
          const moveZ = Math.abs(tz - doomedRunAlienZ) > 0.004 && bayNpcCanStand(doomedRunAlienX, tz);
          if (moveX && !moveZ) mx = tx;
          else if (moveZ && !moveX) mz = tz;
          else if (moveX && moveZ) {
            if (Math.abs(ux) >= Math.abs(uz)) mx = tx;
            else mz = tz;
          } else {
            const px = -uz, pz = ux;
            const sideBias = (doomedRunAlienX >= 0 ? 1 : -1);
            const lx = doomedRunAlienX + px * stepDist, lz = doomedRunAlienZ + pz * stepDist;
            const rx = doomedRunAlienX - px * stepDist, rz = doomedRunAlienZ - pz * stepDist;
            const okL = bayNpcCanStand(lx, lz);
            const okR = bayNpcCanStand(rx, rz);
            if (okL && okR) {
              if ((px * sideBias + (player.pos.x - doomedRunAlienX) * px) >= 0) {
                mx = lx; mz = lz;
              } else {
                mx = rx; mz = rz;
              }
            } else if (okL) { mx = lx; mz = lz; }
            else if (okR) { mx = rx; mz = rz; }
          }
        }
        doomedRunAlienX = mx;
        doomedRunAlienZ = mz;
        alien.root.position.set(doomedRunAlienX, Math.abs(Math.sin(t * (t < 1.5 ? 5.2 : 11.0))) * 0.04, doomedRunAlienZ);
        alien.root.rotation.y = yawForForward(new THREE.Vector3(dx, 0, dz));
        if (alien.jaw) alien.jaw.rotation.x = -0.35 - Math.abs(Math.sin(t * 9)) * 0.25;
        parkerStepT -= dt;
        if (parkerStepT <= 0) { parkerStepT = t < 1.5 ? 0.56 : 0.30; playGiantFootsteps(alien.root.position); }
        const newDist = Math.hypot(player.pos.x - doomedRunAlienX, player.pos.z - doomedRunAlienZ);
        if (newDist < 1.38 || t >= 11.5) {
          hideRunBanner();
          doomedRunPhase = 'kill';
          doomedRunT = 0;
          doomedRunKillX = player.pos.x;
          doomedRunKillZ = player.pos.z;
          const ax = doomedRunAlienX, az = doomedRunAlienZ;
          const kx = doomedRunKillX, kz = doomedRunKillZ;
          const adx = ax - kx, adz = az - kz;
          const ad = Math.max(0.001, Math.hypot(adx, adz));
          const candAX = kx + (adx / ad) * 1.15;
          const candAZ = kz + (adz / ad) * 1.15;
          if (bayNpcCanStand(candAX, candAZ)) {
            doomedRunAlienX = candAX;
            doomedRunAlienZ = candAZ;
          } else if (bayNpcCanStand(ax, az)) {
            doomedRunAlienX = ax;
            doomedRunAlienZ = az;
          }
          doomedRunToAlienYaw = yawForForward(new THREE.Vector3(adx, 0, adz));
          doomedRunToVictimYaw = yawForForward(new THREE.Vector3(-adx, 0, -adz));
          if (alien) alien._animCooldown = 0;
          if (isParker) playManScream();
          noiseBurst(0.32, 0.45, 70);
          playAlienMix(true);
          startLockerBreathing();
          toast(isParker ? 'THE ALIEN GOT PARKER!' : 'THE ALIEN GOT LAMBERT!', 2000);
        }
      }
    }
    return;
  }
  if (doomedRunPhase === 'kill') {
    if (vGroup && t < 0.85) {
      vGroup.visible = true;
      vGroup.position.set(doomedRunKillX, 0, doomedRunKillZ);
      vGroup.rotation.y = doomedRunToAlienYaw;
      const fu = t < 0.35 ? smooth(t, 0, 0.35) : 1;
      vGroup.rotation.x = fu * (Math.PI / 2);
      if (dGroup) dGroup.visible = false;
    } else {
      if (victimCamWho === who && victimCamPhase === 'eyes') endVictimEyes();
      if (vGroup) vGroup.visible = false;
      if (dGroup) {
        dGroup.position.set(doomedRunKillX, 0, doomedRunKillZ);
        dGroup.visible = true;
      }
    }
    if (alien) {
      alien._customAnim = 'attack1';
      alien.root.position.set(doomedRunAlienX, 0, doomedRunAlienZ);
      alien.root.rotation.set(0, doomedRunToVictimYaw, 0);
      if (alien.jaw) alien.jaw.rotation.x = -0.58;
    }
    if (t >= 1.2) {
      doomedRunPhase = 'leap';
      doomedRunT = 0;
      if (alien) { alien._animCooldown = 0; alien._customAnim = null; }
    }
    return;
  }
  if (doomedRunPhase === 'leap') {
    const ju = smooth(t, 0, 0.95);
    if (alien) {
      const jx = lerp(doomedRunAlienX, 0.0, ju);
      const jz = lerp(doomedRunAlienZ, isParker ? -11.5 : -12.6, ju);
      alien.root.position.set(jx, ju * 4.6 + Math.sin(ju * Math.PI) * 1.1, jz);
      alien.root.rotation.y = yawForForward(new THREE.Vector3(-doomedRunAlienX, 0, (isParker ? -11.5 : -12.6) - doomedRunAlienZ));
    }
    if (t >= 0.95) {
      if (alien) alien.root.visible = false;
      if (vGroup) vGroup.visible = false;
      if (dGroup) { dGroup.position.set(doomedRunKillX, 0, doomedRunKillZ); dGroup.visible = true; }
      stopClip(lockerBreathingSnd);
      hideRunBanner();
      baySealed = doomedRunSavedBaySealed;
      if (!isParker) {
        cargoDoorOpen = false;
        if (airlockDoorMesh) airlockDoorMesh.position.y = 1.1;
      }
      if (victimCamWho === who && victimCamPhase === 'eyes') endVictimEyes();
      player.pos.set(0, EYE, isParker ? -5.8 : AIR_END + 2.4);
      yaw = yawForForward(new THREE.Vector3(0, 0, -1));
      pitch = 0;
      roll = 0;
      doomedRunWho = null;
      doomedRunPhase = null;
      hideCharBanner();
      if (isParker) {
        parkerChaseState = 'done';
        parkerInspected = true;
        lambertChaseState = 'waiting';
        lambertChaseT = 0;
        lambertInspectT = 0;
        if (cargoLambertGroup) {
          cargoLambertGroup.visible = true;
          cargoLambertGroup.position.set(0.0, 0, -12.2);
          cargoLambertGroup.rotation.set(0, yawForForward(new THREE.Vector3(0, 0, 1)), 0);
          const tab = cargoLambertGroup.getObjectByName('clTablet');
          if (tab) tab.visible = false;
          const lw = cargoLambertGroup.getObjectByName('lambertWeldTorch');
          if (lw) lw.visible = false;
        }
        noiseBurst(0.2, 0.25, 110);
        toast('LAMBERT: "PARKER!! NO!!"', 2400);
      } else {
        lambertChaseState = 'done';
        noiseBurst(0.2, 0.25, 110);
        toast('LAMBERT IS DEAD — ENTER THE CARGO BAY', 2400);
      }
    }
  }
}

function updateParkerChase(dt) {
  if (parkerChaseState !== 'chasing') return;
  parkerChaseT += dt;
  runDoomedCargoStep('parker', dt);
}

function beginBrettChase() {
  brettSceneState = 'playing';
  brettSceneT = 0;
  parkerStepT = 0;
  engDoorOpen = false;
  playDoorSound();
  hydraulic();
  playXenoBackstage();
  doomedRunWho = 'brett';
  doomedRunPhase = 'run';
  doomedRunT = 0;
  doomedRunAlienX = 4.1;
  doomedRunAlienZ = -2.0;
  if (brettNpcGroup) brettNpcGroup.visible = false;
  if (engAlien) {
    engAlien.root.visible = true;
    engAlien.root.position.set(4.1, ELEV_RISE + 4.4, -2.0);
    engAlien.root.rotation.set(0, yawForForward(new THREE.Vector3(2.15 - 4.1, 0, -6.3 - (-2.0))), 0);
    engAlien._customAnim = 'attack3';
  }
  startVictimEyes('brett');
  player.pos.set(2.15, ELEV_RISE + EYE, -6.3);
  yaw = yawForForward(new THREE.Vector3(4.1 - 2.15, 0, -2.0 - (-6.3)));
  pitch = 0;
  roll = 0;
  showRunBanner(1500);
  showCharBanner('BRETT', 'ENGINE ROOM');
  toast('DOOR SEALED — YOU ARE BRETT!', 1600);
}

function runDoomedBrettStep(dt) {
  doomedRunT += dt;
  const t = doomedRunT;
  const y0 = ELEV_RISE;
  if (doomedRunPhase === 'run') {
    if (brettNpcGroup) brettNpcGroup.visible = false;
    if (engAlien) {
      engAlien.root.visible = true;
      if (t < 0.45) {
        engAlien._customAnim = 'attack3';
        const du = smooth(t, 0, 0.45);
        engAlien.root.position.set(doomedRunAlienX, y0 + lerp(4.4, 0, du * du), doomedRunAlienZ);
        engAlien.root.rotation.y = yawForForward(new THREE.Vector3(player.pos.x - doomedRunAlienX, 0, player.pos.z - doomedRunAlienZ));
        if (t >= 0.42 && t - dt < 0.42) { noiseBurst(0.24, 0.35, 90); playAlienMix(true); }
      } else {
        engAlien._customAnim = null;
        const dx = player.pos.x - doomedRunAlienX;
        const dz = player.pos.z - doomedRunAlienZ;
        const dist = Math.max(0.001, Math.hypot(dx, dz));
        const speed = t < 1.5 ? 2.0 : lerp(2.8, 7.8, smooth(t, 1.5, 9.5));
        const ux = dx / dist, uz = dz / dist;
        const stepDist = Math.min(dist, speed * dt);
        const tx = doomedRunAlienX + ux * stepDist;
        const tz = doomedRunAlienZ + uz * stepDist;
        let mx = doomedRunAlienX, mz = doomedRunAlienZ;
        if (upperNpcCanStand(tx, tz)) {
          mx = tx; mz = tz;
        } else {
          const canX = upperNpcCanStand(tx, doomedRunAlienZ);
          const canZ = upperNpcCanStand(doomedRunAlienX, tz);
          if (canX && !canZ) mx = tx;
          else if (canZ && !canX) mz = tz;
          else if (canX && canZ) {
            if (Math.abs(ux) >= Math.abs(uz)) mx = tx;
            else mz = tz;
          } else {
            const px = -uz, pz = ux;
            const lx = doomedRunAlienX + px * stepDist, lz = doomedRunAlienZ + pz * stepDist;
            const rx = doomedRunAlienX - px * stepDist, rz = doomedRunAlienZ - pz * stepDist;
            const okL = upperNpcCanStand(lx, lz);
            const okR = upperNpcCanStand(rx, rz);
            if (okL && okR) {
              if (Math.hypot(player.pos.x - lx, player.pos.z - lz) <= Math.hypot(player.pos.x - rx, player.pos.z - rz)) {
                mx = lx; mz = lz;
              } else {
                mx = rx; mz = rz;
              }
            } else if (okL) { mx = lx; mz = lz; }
            else if (okR) { mx = rx; mz = rz; }
          }
        }
        doomedRunAlienX = mx;
        doomedRunAlienZ = mz;
        engAlien.root.position.set(doomedRunAlienX, y0 + Math.abs(Math.sin(t * (t < 1.5 ? 5.2 : 11.0))) * 0.04, doomedRunAlienZ);
        engAlien.root.rotation.y = yawForForward(new THREE.Vector3(dx, 0, dz));
        if (engAlien.jaw) engAlien.jaw.rotation.x = -0.35 - Math.abs(Math.sin(t * 9)) * 0.25;
        parkerStepT -= dt;
        if (parkerStepT <= 0) { parkerStepT = t < 1.5 ? 0.56 : 0.30; playGiantFootsteps(engAlien.root.position); }
        const newDist = Math.hypot(player.pos.x - doomedRunAlienX, player.pos.z - doomedRunAlienZ);
        if (newDist < 1.38 || t >= 11.5) {
          hideRunBanner();
          doomedRunPhase = 'kill';
          doomedRunT = 0;
          doomedRunKillX = player.pos.x;
          doomedRunKillZ = player.pos.z;
          const ax = doomedRunAlienX, az = doomedRunAlienZ;
          const kx = doomedRunKillX, kz = doomedRunKillZ;
          const adx = ax - kx, adz = az - kz;
          const ad = Math.max(0.001, Math.hypot(adx, adz));
          const candAX = kx + (adx / ad) * 1.15;
          const candAZ = kz + (adz / ad) * 1.15;
          if (upperNpcCanStand(candAX, candAZ)) {
            doomedRunAlienX = candAX;
            doomedRunAlienZ = candAZ;
          } else if (upperNpcCanStand(ax, az)) {
            doomedRunAlienX = ax;
            doomedRunAlienZ = az;
          }
          doomedRunToAlienYaw = yawForForward(new THREE.Vector3(adx, 0, adz));
          doomedRunToVictimYaw = yawForForward(new THREE.Vector3(-adx, 0, -adz));
          if (engAlien) engAlien._animCooldown = 0;
          if (brettFloorBlood) {
            brettFloorBlood.position.set(kx, y0 + 0.014, kz);
            brettFloorBlood.visible = true;
          }
          noiseBurst(0.32, 0.45, 75);
          playAlienMix(true);
          startLockerBreathing();
          toast('XENOMORPH STRUCK BRETT!', 2000);
        }
      }
    }
    return;
  }
  if (doomedRunPhase === 'kill') {
    const ku = smooth(t, 0, 1.35);
    const fu = smooth(t, 0.25, 1.05);
    if (brettNpcGroup) {
      brettNpcGroup.visible = true;
      brettNpcGroup.position.set(doomedRunKillX, y0 + 0.14 * fu, doomedRunKillZ);
      brettNpcGroup.rotation.set(Math.PI * 0.46 * fu, doomedRunToAlienYaw, 0.15 * fu);
    }
    if (engAlien) {
      engAlien.root.visible = true;
      engAlien._customAnim = 'attack1';
      engAlien.root.position.set(doomedRunAlienX, y0, doomedRunAlienZ);
      engAlien.root.rotation.set(0, doomedRunToVictimYaw, 0);
      if (engAlien.jaw) engAlien.jaw.rotation.x = -0.68;
      if (engAlien.inner) engAlien.inner.visible = false;
      if (engAlien.mawLight) engAlien.mawLight.intensity = 1.6;
    }
    player.pos.set(doomedRunKillX, y0 + lerp(EYE, 0.55, fu), doomedRunKillZ);
    yaw = doomedRunToAlienYaw;
    pitch = lerp(0, 0.18, ku);
    roll = 0.12 * fu;
    if (t >= 1.35) {
      doomedRunPhase = 'leap';
      doomedRunT = 0;
      if (victimCamWho === 'brett' && victimCamPhase === 'eyes') endVictimEyes();
      stopClip(lockerBreathingSnd);
      if (engAlien) engAlien._animCooldown = 0;
    }
    return;
  }
  if (doomedRunPhase === 'leap') {
    const ju = smooth(t, 0, 0.95);
    if (engAlien) {
      engAlien.root.visible = true;
      engAlien._customAnim = 'attack3';
      const jx = lerp(doomedRunAlienX, 3.15, ju);
      const jz = lerp(doomedRunAlienZ, -9.9, ju);
      engAlien.root.position.set(jx, y0 + Math.sin(ju * Math.PI) * 3.2, jz);
      engAlien.root.rotation.y = yawForForward(new THREE.Vector3(3.15 - doomedRunAlienX, 0, -9.9 - doomedRunAlienZ));
      if (engAlien.mawLight) engAlien.mawLight.intensity = 1.2 * (1 - ju);
    }
    if (brettNpcGroup) {
      brettNpcGroup.visible = true;
      brettNpcGroup.position.set(doomedRunKillX, y0 + 0.14, doomedRunKillZ);
      brettNpcGroup.rotation.set(Math.PI * 0.46, doomedRunToAlienYaw, 0.15);
    }
    if (t >= 0.95) {
      if (engAlien) { engAlien._customAnim = null; engAlien.root.visible = false; }
      engDoorOpen = true;
      playDoorSound();
      hydraulic();
      brettCamStart.set(0, y0 + EYE, -10.8);
      player.pos.set(0, y0 + EYE, -10.8);
      yaw = yawForForward(new THREE.Vector3(0, 0, 1));
      pitch = 0;
      roll = 0;
      doomedRunWho = null;
      doomedRunPhase = null;
      hideCharBanner();
      brettSceneState = 'done';
      toast('BRETT IS DOWN — HEAD TO THE EXIT!');
    }
  }
}

function beginLambertChase() {
  lambertChaseState = 'running';
  lambertChaseT = 0;
  parkerStepT = 0;
  doomedRunSavedBaySealed = baySealed;
  baySealed = true;
  playDoorSound();
  hydraulic();
  doomedRunWho = 'lambert';
  doomedRunPhase = 'run';
  doomedRunT = 0;
  doomedRunAlienX = 0.0;
  doomedRunAlienZ = -22.2;
  if (cargoLambertGroup) {
    cargoLambertGroup.visible = false;
    const tab = cargoLambertGroup.getObjectByName('clTablet');
    if (tab) tab.visible = false;
    const lw = cargoLambertGroup.getObjectByName('lambertWeldTorch');
    if (lw) lw.visible = false;
    if (window._lambertWeldLight) window._lambertWeldLight.intensity = 0;
  }
  if (alien) {
    alien.root.visible = true;
    alien.root.position.set(0.0, 4.4, -22.2);
    alien.root.rotation.set(0, yawForForward(new THREE.Vector3(0, 0, 10.0)), 0);
    alien._customAnim = 'attack3';
  }
  startVictimEyes('lambert');
  player.pos.set(0.0, EYE, -12.2);
  yaw = yawForForward(new THREE.Vector3(0, 0, -10.0));
  pitch = 0;
  roll = 0;
  showRunBanner(1500);
  showCharBanner('LAMBERT', 'CARGO BAY');
  toast('DOOR SEALED — YOU ARE LAMBERT!', 1600);
}

function updateLambertChase(dt) {
  if (lambertChaseState === 'inspect') return;
  if (lambertChaseState !== 'running') return;
  lambertChaseT += dt;
  runDoomedCargoStep('lambert', dt);
}

function enterCargoBay() {
  if (bayActive) return;
  bayActive = true;
  if (parkerChaseState !== 'chasing' && parkerChaseState !== 'working' && parkerGroup) parkerGroup.visible = true;
  stopClip(xenoBackstageSnd);
  toast('CARGO BAY — REACH THE ELEVATOR');
}

function updateCargoBay(dt) {
  if (!bayActive || upperActive || state !== 'play') return;
  if (airlockDoorMesh) {
    const goalY = baySealed ? 1.1 : 3.6;
    airlockDoorMesh.position.y += (goalY - airlockDoorMesh.position.y) * (1 - Math.exp(-dt * 12));
  }
  bayCraftGateLift += ((bayCraftGateOpen ? 1 : 0) - bayCraftGateLift) * (1 - Math.exp(-dt * 6));
  if (bayCraftGateMesh) bayCraftGateMesh.position.y = bayCraftGateLift * 2.45;
  if (bayGateLedMat) {
    bayGateLedMat.emissive.setHex(bayCraftGateOpen ? 0x39ff88 : (parkerInspected ? 0xffa82a : 0xff3020));
    bayGateLedMat.emissiveIntensity = bayCraftGateOpen ? 1.2 : (parkerInspected ? 1.4 + 0.8 * Math.sin(performance.now() * 0.008) : 0.8);
  }
  if (bayBenchLed1Mat) bayBenchLed1Mat.emissive.setHex((bayTorchGot || bayFlameBuilt) ? 0x39ff88 : 0xff3020);
  if (bayBenchLed2Mat) bayBenchLed2Mat.emissive.setHex((bayFuelGot || bayFlameBuilt) ? 0x39ff88 : 0xff3020);
  if (bayBenchBeaconMat && bayBenchLight) {
    if (parkerInspected && !bayFlameBuilt) {
      const bp = 0.5 + 0.5 * Math.sin(performance.now() * 0.008);
      bayBenchBeaconMat.emissive.setHex(bayCraftT > 0 ? 0x4ef0ff : 0xffa82a);
      bayBenchBeaconMat.emissiveIntensity = 0.8 + bp * 1.8;
      bayBenchLight.color.setHex(bayCraftT > 0 ? 0x9ef6ff : 0xffdfa8);
      bayBenchLight.intensity = 1.4 + bp * 1.4;
    } else {
      bayBenchBeaconMat.emissive.setHex(bayFlameBuilt ? 0x39ff88 : 0x553010);
      bayBenchBeaconMat.emissiveIntensity = bayFlameBuilt ? 0.9 : 0.3;
      bayBenchLight.color.setHex(0xffdfb0);
      bayBenchLight.intensity = 1.0;
    }
  }
  pulsePickupHalo(bayFlamePickup, performance.now() * 0.001);
  if (bayCraftT > 0 && !bayFlameBuilt) {
    bayCraftT += dt;
    bayCraftSparkT -= dt;
    if (bayCraftSparkT <= 0) {
      bayCraftSparkT = 0.16;
      noiseBurst(0.05, 0.14, 1900);
    }
    if (bayBenchArcLight) bayBenchArcLight.intensity = 1.5 + Math.random() * 2.8;
    for (const sp of bayBenchSparks) {
      sp.mesh.visible = true;
      const t = (bayCraftT * 5 + sp.phase) % 1;
      const ang = sp.phase * 2.7;
      sp.mesh.position.set(-2.85 + Math.cos(ang) * 0.28 * t, 0.92 + Math.sin(t * Math.PI) * 0.34, -6.15 + Math.sin(ang) * 0.28 * t);
    }
    if (bayCraftT >= 1.2) {
      bayCraftT = 0;
      bayFlameBuilt = true;
      hasFlamethrower = true;
      flameFuel = 100;
      if (bayBenchArcLight) bayBenchArcLight.intensity = 0;
      for (const sp of bayBenchSparks) sp.mesh.visible = false;
      hydraulic();
      playWeaponPickup();
      scoreBlip();
      toast('FLAMETHROWER BUILT! [F / R-CLICK]');
    }
  }
  const cargoCutsceneActive = victimCamLocked() || parkerChaseState === 'chasing' || lambertChaseState === 'inspect' || lambertChaseState === 'running';
  if (!baySealed && !cargoCutsceneActive && lambertChaseState !== 'waiting' && player.pos.z < -10.5) {
    baySealed = true;
    bayAlienDropped = true;
    bayAlienScreechPlayed = false;
    bayDropT = 0;
    bayStepT = 0;
    let dropX = 2.2, dropZ = -11.5;
    for (const [cx, cz] of [[2.2, -11.5], [-2.2, -11.5], [0, -9.2], [2.2, -9.5], [-2.2, -9.5], [0, -13.2]]) {
      if (bayNpcCanStand(cx, cz)) { dropX = cx; dropZ = cz; break; }
    }
    alien.root.visible = false;
    alien.root.position.set(dropX, 3.2, dropZ);
    alien.root.rotation.set(0, yawForForward(new THREE.Vector3(0, 0, -1)), 0);
    hydraulic();
    spawnVentSteamCue(dropX, 3.35, dropZ);
    toast('AIRLOCK SEALED — OVERHEAD VENT HISSING!');
  }
  if (bayAlienDropped && !cargoCutsceneActive) {
    if (bayAlienStunT > 0) bayAlienStunT = Math.max(0, bayAlienStunT - dt);
    bayDropT += dt;
    if (bayDropT < 0.80) {
      if (alien) alien.root.visible = false;
    } else if (bayDropT < 1.25) {
      if (alien) alien.root.visible = true;
      if (!bayAlienScreechPlayed) {
        bayAlienScreechPlayed = true;
        screech();
        playAlienHiss();
        playAlienMix(true);
        toast('XENOMORPH DROPPED — RUN!');
      }
      const u = smooth(bayDropT, 0.80, 1.25);
      alien.root.position.y = lerp(3.2, 0, u);
      if (bayDropT >= 1.21) noiseBurst(0.24, 0.35, 90);
    } else {
      if (alien) alien.root.visible = true;
      const dx = player.pos.x - alien.root.position.x;
      const dz = player.pos.z - alien.root.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.05) {
        const nx = dx / dist;
        const nz = dz / dist;
        const baySpd = bayAlienStunT > 0 ? 0.55 : ALIEN_BAY_SPEED;
        const stepDist = Math.min(dist, baySpd * dt);
        moveNpcWithSlide(alien.root.position, nx * stepDist, nz * stepDist, bayNpcCanStand);
        alien.root.position.y = Math.abs(Math.sin(bayDropT * 8)) * 0.04;
        const facePlayer = yawForForward(new THREE.Vector3(nx, 0, nz));
        alien.root.rotation.y = lerpAngle(alien.root.rotation.y, facePlayer, 1 - Math.exp(-dt * 8));
        alien.root.rotation.x = 0;
        alien.root.rotation.z = 0;
        bayStepT -= dt;
        if (bayStepT <= 0) {
          bayStepT = 0.48;
          playGiantFootsteps(alien.root.position);
        }
      }
      aimAlienEyes();
      if (inPowerLoader) {
        if (dist < 1.35) {
          bayAlienStunT = 1.25;
          const pushX = alien.root.position.x - player.pos.x;
          const pushZ = alien.root.position.z - player.pos.z;
          const pLen = Math.hypot(pushX, pushZ) || 1;
          alien.root.position.x += (pushX / pLen) * 0.85;
          alien.root.position.z += (pushZ / pLen) * 0.85;
          noiseBurst(0.18, 0.25, 110);
          toast('P-5000 ARMOR DEFLECTED THE ALIEN!');
        }
      } else if (dist < 0.92) {
        fledUsed = true;
        recaptureMode = true;
        recaptureAlienPos.copy(alien.root.position);
        deathFrom.copy(player.pos);
        deathYaw0 = yaw;
        deathPitch0 = pitch;
        deathArmed = true;
        draggedSnd = false;
        fellSnd = false;
        state = 'dying';
        deathT = 0;
        crunched = false;
        finalScreamPlayed = false;
        zombiePlayed = false;
        alienMixPlayed = false;
        roll = 0;
        stopClip(giantFootstepsSnd);
        document.body.classList.add('dying');
        screech();
        playAlienMix(true);
        toast('IT CAUGHT YOU');
      }
    }
  }
  if (inPowerLoader && loaderGroup) {
    player.pos.y = EYE + 0.50;
    loaderGroup.position.set(player.pos.x, 0, player.pos.z);
    loaderGroup.rotation.y = yaw;
  }
  if (player.pos.z < POD_Z && Math.abs(player.pos.x) < 1.25) {
    if (inPowerLoader) exitPowerLoader(true);
    enterElevator();
  }
}

function enterElevator() {
  if (state === 'elevator' || state === 'won' || state === 'dead') return;
  if (level2Group) level2Group.visible = true;
  state = 'elevator';
  elevT = 0;
  elevY = 0;
  elevFrom.copy(player.pos);
  stopClip(giantFootstepsSnd);
  playElevatorMusic();
  hydraulic();
  toast('ELEVATOR — ASCENDING');
}

function updateElevator(dt) {
  if (state !== 'elevator') return;
  elevT += dt;
  if (elevDoorMesh) {
    const doorU = smooth(elevT, 0.05, 0.65);
    elevDoorMesh.position.y = lerp(3.85, 1.3, doorU);
  }
  const centerU = smooth(elevT, 0, 0.7);
  elevY = ELEV_RISE * smooth(elevT, 0.65, ELEV_DUR);
  if (elevGroup) elevGroup.position.y = elevY;
  player.pos.x = lerp(elevFrom.x, 0, centerU);
  player.pos.z = lerp(elevFrom.z, BAY_END - 1.15, centerU);
  player.pos.y = EYE + elevY + (elevT > 0.65 ? Math.sin(elevT * 42) * 0.004 : 0);
  if (elevT >= ELEV_DUR) enterUpperDeck();
}

function enterUpperDeck() {
  if (upperActive) return;
  if (level1Group) level1Group.visible = false;
  if (level2Group) level2Group.visible = true;
  if (elev2Group) elev2Group.visible = true;
  if (l2JonesyGroup) l2JonesyGroup.visible = true;
  upperActive = true;
  bayActive = false;
  parkerInspected = false;
  parkerChaseState = 'idle';
  parkerTalked = false;
  parkerAmbushTriggered = false;
  parkerAmbushDelay = 0;
  if (parkerWeldTorch) parkerWeldTorch.visible = false;
  if (cargoWeldLight) cargoWeldLight.intensity = 0;
  for (const sp of cargoWeldSparks) sp.mesh.visible = false;
  lambertChaseState = 'idle';
  lambertChaseT = 0;
  lambertInspectT = 0;
  clearVictimCam();
  if (parkerGroup) parkerGroup.visible = false;
  if (parkerAliveGroup) parkerAliveGroup.visible = false;
  if (cargoLambertGroup) cargoLambertGroup.visible = false;
  if (cargoLambertDeadGroup) cargoLambertDeadGroup.visible = false;
  bayTorchGot = false;
  bayFuelGot = false;
  bayFlameBuilt = false;
  bayCraftT = 0;
  bayCraftSparkT = 0;
  bayCraftGateOpen = false;
  bayCraftGateLift = 0;
  if (bayCraftGateMesh) bayCraftGateMesh.position.y = 0;
  if (bayBenchArcLight) bayBenchArcLight.intensity = 0;
  for (const sp of bayBenchSparks) sp.mesh.visible = false;
  inPowerLoader = false;
  loaderObstacle = { x0: -0.72, x1: 0.72, z0: -11.92, z1: -10.48 };
  if (loaderGroup) { loaderGroup.position.set(0.0, 0, -11.2); loaderGroup.rotation.y = Math.PI; }
  bayAlienStunT = 0;
  if (bayTorchGroup) bayTorchGroup.visible = false;
  if (bayFuelGroup) bayFuelGroup.visible = false;
  if (bayFlamePickup) bayFlamePickup.visible = true;
  bayAlienDropped = false;
  state = 'play';
  player.pos.y = ELEV_RISE + EYE;
  stopClip(elevatorSnd);
  if (alertLoop) alertLoop.volume = 0.55;
  hydraulic();
  toast('UPPER DECK — CONTAINMENT LAB');
}

function pickupUpperKeys() {
  if (hasUpperExitKey) return;
  hasUpperExitKey = true;
  if (opKeysGroup) opKeysGroup.visible = false;
  scoreBlip();
  toast('PICKED UP MEDICAL KEYCARD');
}

function pickupMessKeycard() {
  if (hasMessKeycard) return;
  hasMessKeycard = true;
  if (messKeycardGroup) messKeycardGroup.visible = false;
  scoreBlip();
  toast('PICKED UP CREW KEYCARD');
}

function interrogateAsh() {
  if (ashUnplugged || ashInterrogated) {
    toast('ASH — POWER DISCONNECTED.');
    return;
  }
  openMuthurTerminal('ash_head');
}

function disconnectAshPower() {
  if (ashUnplugged) return;
  ashUnplugged = true;
  ashInterrogated = true;
  if (ashCrtScreen && ashCrtWarnTex) {
    setEmissiveMap(ashCrtScreen.material, ashCrtWarnTex);
  }
  playSharpButton();
  noiseBurst(0.5, 0.28, 620);
  blip(320, 0.14, 'sawtooth', 0.08);
  setTimeout(() => blip(140, 0.26, 'sawtooth', 0.06), 110);
  setTimeout(() => blip(62, 0.34, 'sine', 0.05), 240);
  toast('POWER DISCONNECTED — CARGO BAY OVERRIDE LOGGED.');
}

function releaseUpperAlien() {
  if (upperAlienFree || !upperDropAlien) return;
  upperAlienFree = true;
  upperAlienScreechPlayed = false;
  upperAlienStepT = 0;
  upperAlienDropT = 0;
  freeAlien = upperDropAlien;
  freeAlien.brokenOut = true;
  freeAlien.rig.root.visible = false;
  freeAlien.rig.root.position.set(freeAlien.tx, ELEV_RISE + 5.2, freeAlien.tz);
  freeAlien.rig.root.rotation.y = yawForForward(new THREE.Vector3(player.pos.x - freeAlien.tx, 0, player.pos.z - freeAlien.tz));
  playCatAngry();
  l2JonesyAngryIn = 3.4;
  spawnVentSteamCue(freeAlien.tx, ELEV_RISE + 3.45, freeAlien.tz);
  toast('OVERHEAD VENT HISSING — SOMETHING IS IN THE DUCT!');
}

function triggerSteamEmergency() {
  if (steamActive) return;
  steamActive = true;
  if (steamBtnMesh) steamBtnMesh.material.emissive.setHex(0x39ff88);
  hydraulic();
  noiseBurst(1.4, 0.42, 1600);
  blip(520, 0.25, 'sawtooth', 0.06);
  const steamMat = new THREE.MeshStandardMaterial({
    color: 0xe6f2f5, emissive: 0x3b484d, emissiveIntensity: 0.45, transparent: true, opacity: 0.42, roughness: 0.9, depthWrite: false
  });
  for (let i = 0; i < 30; i++) {
    const r = 0.65 + (i % 4) * 0.22;
    const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), steamMat);
    const z = UPPER_Z_FAR + 0.8 + (i / 29) * 23.0;
    const x = UPPER_EXIT_X + ((i % 3) - 1) * 0.42;
    const y = ELEV_RISE + 0.8 + (i % 3) * 0.65;
    puff.position.set(x, y, z);
    (level2Group || scene).add(puff);
    steamClouds.push({ mesh: puff, x0: x, y0: y, phase: i * 0.7 });
  }
  toast('STEAM RELEASED — TURN RIGHT TO ELEVATOR!');
}

function enterElevator2() {
  if (state === 'elevator2' || level3Active || state === 'dead') return;
  if (level3Group) level3Group.visible = true;
  state = 'elevator2';
  elev2T = 0;
  elev2Y = ELEV_RISE;
  elev2From.copy(player.pos);
  stopClip(giantFootstepsSnd);
  playElevatorMusic();
  hydraulic();
  toast('ELEVATOR — LEVEL 3');
}

function updateElevator2(dt) {
  if (state !== 'elevator2') return;
  elev2T += dt;
  if (elev2DoorMesh) {
    const doorU = smooth(elev2T, 0.05, 0.65);
    elev2DoorMesh.position.y = lerp(3.85, 1.3, doorU);
  }
  const centerU = smooth(elev2T, 0, 0.7);
  elev2Y = lerp(ELEV_RISE, LEVEL3_Y, smooth(elev2T, 0.35, ELEV2_DUR));
  if (elev2Group) elev2Group.position.y = elev2Y;
  player.pos.x = lerp(elev2From.x, -19.15, centerU);
  player.pos.z = lerp(elev2From.z, ELEV2_Z, centerU);
  player.pos.y = EYE + elev2Y + (elev2T > 0.65 ? Math.sin(elev2T * 42) * 0.004 : 0);
  if (elev2T >= ELEV2_DUR) enterLevel3();
}

function resetLevel3Train() {
  dismissFinalReport();
  trainState = 'waiting';
  trainWaitT = 0;
  trainT = 0;
  trainOffsetZ = TRAIN_START_Z;
  if (subwayGroup) subwayGroup.position.z = TRAIN_START_Z;
  trainHornPlayed = false;
  subwayDoorOpen = 0;
  if (subwayDoorL) subwayDoorL.position.z = 22.2;
  if (subwayDoorR) subwayDoorR.position.z = 23.4;
  l3TrainStep = 'locked';
  l3DepartT = 0;
  l3AlienState = 'ledge';
  l3AlienFallT = 0;
  l3AlienTalked = false;
  l3TrainThreatTriggered = false;
  if (l3FrontCrackMesh) l3FrontCrackMesh.visible = false;
  if (l3FrontGlassMesh) l3FrontGlassMesh.visible = true;
  if (l3FrontBrokenEdgeGroup) l3FrontBrokenEdgeGroup.visible = false;
  l3GlassShattered = false;
  for (const sh of l3GlassShards) {
    sh.life = 0;
    if (sh.mesh) sh.mesh.visible = false;
  }
  l3ImpactT = 0;
  for (const list of [l3ImpactParts, l3BloodDrops, l3SmokePuffs]) {
    for (const item of list) {
      if (item.mesh && item.mesh.parent) item.mesh.parent.remove(item.mesh);
    }
    list.length = 0;
  }
  l3GenDone = false;
  l3GenProgress = 0;
  if (l3GenLever) l3GenLever.rotation.x = -0.55;
  if (l3GenPanelMat && l3GenOffTex) { setEmissiveMap(l3GenPanelMat, l3GenOffTex); }
  if (l3GenLight) { l3GenLight.color.setHex(0xff5a22); l3GenLight.intensity = 3.0; }
  if (l3GenBeaconMat) l3GenBeaconMat.emissive.setHex(0xff4a1a);
  setLevel3Power(false);
  l3MaintOpen = false;
  l3HasFuse = false;
  l3FuseReplaced = false;
  if (l3MaintDoor) l3MaintDoor.rotation.y = 0;
  if (l3FusePickup) l3FusePickup.visible = true;
  if (l3FuseBoxScreenMat && l3FuseOkTex) { setEmissiveMap(l3FuseBoxScreenMat, l3FuseOkTex); }
  if (l3FuseBoxLedMat) l3FuseBoxLedMat.emissive.setHex(0x39ff88);
  l3JoeState = 'inactive';
  l3JoeT = 0;
  l3JoeGlassOpen = 0;
  l3JoeSparkT = 0;
  if (l3JoeGlassDoor) l3JoeGlassDoor.position.y = LEVEL3_Y + 1.24;
  if (l3JoeCaseLedMat) l3JoeCaseLedMat.emissive.setHex(0xff3b28);
  if (l3JoeLight) { l3JoeLight.position.set(-28.0, LEVEL3_Y + 2.15, 27.95); l3JoeLight.color.setHex(0xff5238); l3JoeLight.intensity = 0.08; }
  if (l3JoeEyeMat) { l3JoeEyeMat.emissive.setHex(0xffffff); l3JoeEyeMat.emissiveIntensity = 0.0; }
  if (l3JoeGroup) {
    l3JoeGroup.position.set(-28.0, LEVEL3_Y + 0.22, 28.05);
    l3JoeGroup.rotation.set(0, yawForForward(new THREE.Vector3(0, 0, -1)), 0);
  }
  if (l3JoeHead) { l3JoeHead.rotation.x = 0.22; l3JoeHead.rotation.z = 0; }
  if (l3JoeLegL) l3JoeLegL.rotation.x = 0;
  if (l3JoeLegR) l3JoeLegR.rotation.x = 0;
  if (l3JoeArmL) l3JoeArmL.rotation.x = 0;
  if (l3JoeArmR) l3JoeArmR.rotation.x = 0;
  if (l3ConsoleScreen && l3ConsoleCollisionTex) {
    setEmissiveMap(l3ConsoleScreen.material, l3ConsoleCollisionTex);
  }
  if (l3BrakeLeverArm) l3BrakeLeverArm.rotation.x = 0.55;
  if (l3BrakeLight) l3BrakeLight.material.emissive.setHex(0xff2a20);
  if (l3Alien) {
    l3Alien.root.scale.set(1, 1, 1);
    l3Alien.root.visible = true;
    l3Alien.root.position.set(-37.4, LEVEL3_Y, 22.8);
    l3Alien.root.rotation.set(0, yawForForward(new THREE.Vector3(1, 0, 0)), 0);
    l3Alien.jaw.rotation.x = 0;
  }
  if (l3SmushSplat) {
    l3SmushSplat.visible = false;
    l3SmushSplat.scale.set(1, 1, 1);
  }
  level4Active = false;
  l4MuthurOverridden = false;
  l4MuthurOpen = false;
  l4MuthurStep = 0;
  l4MuthurLogLines = [];
  const mTerm = document.getElementById('muthur-terminal');
  if (mTerm) { mTerm.classList.remove('show'); mTerm.setAttribute('aria-hidden', 'true'); }
  l4MuthurDoorUnlocked = false;
  l4MuthurDoorLift = 0;
  l4RetinaOpen = false;
  l4RetinaHolding = false;
  l4RetinaProgress = 0;
  l4RetinaTickT = 0;
  l4RetinaGrantedAt = 0;
  const rEl = document.getElementById('retina-scan');
  if (rEl) { rEl.classList.remove('show'); rEl.setAttribute('aria-hidden', 'true'); }
  if (l4MuthurDoorMesh) l4MuthurDoorMesh.position.y = LEVEL3_Y + 1.30;
  if (l4RetinaLedMat) l4RetinaLedMat.emissive.setHex(0xff3828);
  if (l4RetinaLight) { l4RetinaLight.color.setHex(0xff3828); l4RetinaLight.intensity = 0.9; }
  if (l4AshGroup) l4AshGroup.visible = false;
  if (globalHemiLight) globalHemiLight.intensity = 0.22;
  l4ExitDoorOpen = false;
  l4ExitLift = 0;
  l4BayDoorOpen = false;
  l4BayDoorLift = 0;
  l4EvaLift = 0;
  l4CanistersPulled = 0;
  l4SelfDestructArmed = false;
  stopClip(klaxonAlarmSnd);
  l4SelfDestructTimer = 90.0;
  l4SelfDestructBeep = 0;
  l4SelfDestructWarnMask = 0;
  resetLevel4EggMaze();
  hasFlamethrower = false;
  flameFuel = 100;
  rightMouseDown = false;
  if (flamethrowerGroup) flamethrowerGroup.visible = false;
  if (flameLight) flameLight.intensity = 0;
  if (l4FlamethrowerPickup) l4FlamethrowerPickup.visible = true;
  if (l4FtLight) l4FtLight.visible = true;
  hasHarpoon = false;
  harpoonLoaded = true;
  harpoonReloadT = 0;
  if (harpoonGroup) harpoonGroup.visible = false;
  if (l5HarpoonPickup) l5HarpoonPickup.visible = true;
  if (l5HpLight) l5HpLight.visible = true;
  l4AlienState = 'idle';
  l4AlienHealth = 1.0;
  if (l4Alien) l4Alien.root.visible = false;
  if (l4MuthurScreen && l4MuthurLockTex) {
    setEmissiveMap(l4MuthurScreen.material, l4MuthurLockTex);
  }
  if (l4ExitDoorMesh) l4ExitDoorMesh.position.y = LEVEL3_Y + 1.18;
  if (l4BayDoorMesh) l4BayDoorMesh.position.y = LEVEL3_Y + 1.18;
  if (l4EvaDoorMesh) l4EvaDoorMesh.position.y = LEVEL3_Y + 1.28;
  if (l4SelfDestructLeverArm) l4SelfDestructLeverArm.rotation.x = 0.55;
  if (l4SelfDestructLight) l4SelfDestructLight.material.emissive.setHex(0xff2a20);
  for (const c of l4Canisters) {
    c.pulled = false;
    c.lift = 0;
    c.mesh.position.y = c.baseY;
    c.mat.emissive.setHex(0x4ef0ff);
    c.light.color.setHex(0x4ef0ff);
  }
  for (const lt of l4Lights) lt.color.setHex(0xfff0d6);
  level5Active = false;
  l5Step = 'bay';
  l5ShuttleOffsetX = L5_DOCK_X;
  if (l5Carrier && l5Carrier.userData.catGroup) l5Carrier.userData.catGroup.visible = false;
  if (narcissusGroup) { narcissusGroup.position.set(L5_DOCK_X, 0, 0); narcissusGroup.rotation.y = 0; }
  if (l5RipleyGroup) l5RipleyGroup.visible = false;
  if (l5CockpitLight) l5CockpitLight.intensity = 0;
  if (l5SpaceLight) l5SpaceLight.intensity = 0;
  if (l5ThrusterGroup) l5ThrusterGroup.visible = false;
  if (nostromoShipGroup) nostromoShipGroup.visible = true;
  if (nostromoBoomGroup) { nostromoBoomGroup.visible = false; nostromoBoomGroup.scale.setScalar(1); }
  if (nostromoBoomLight) nostromoBoomLight.intensity = 0;
  if (scene && scene.fog) scene.fog.density = 0.03;
  l5ShuttleDoorOpen = 1;
  l5LockerOpen = false;
  l5FlightT = 0;
  l5PostBoomT = 0;
  l5AlienStepT = 0;
  l5StowawayT = 0;
  l5BlowT = 0;
  l5LaunchT = 0;
  l5TurnT = 0;
  l5BoomT = 0;
  l5ScreechT = 0;
  if (l5ShuttleDoorMesh) l5ShuttleDoorMesh.position.y = LEVEL3_Y + 1.18 + 2.5;
  if (l5LockerDoorMesh) l5LockerDoorMesh.position.set(0.0, LEVEL3_Y + 1.17, -89.8 - 0.05); if (l5LockerGlbEntry) l5LockerGlbEntry.openT = 0;
  if (l5ConsoleScreen && l5ConsoleReadyTex) {
    setEmissiveMap(l5ConsoleScreen.material, l5ConsoleReadyTex);
  }
  if (l5AirlockLeverArm) l5AirlockLeverArm.rotation.x = 0.55;
  if (l5AirlockLight) l5AirlockLight.material.emissive.setHex(0xff2a20);
  if (l5Alien) {
    l5Alien.root.visible = false;
    l5Alien.root.scale.set(1, 1, 1);
    l5Alien.root.position.set(-2.9, LEVEL3_Y, -89.1);
    l5Alien.root.rotation.set(0, yawForForward(new THREE.Vector3(1, 0, 0.4)), 0);
  }
  for (const lt of l5Lights) lt.color.setHex(0xff9848);
  if (subwayGroup) subwayGroup.position.z = TRAIN_START_Z;
  if (subwayDoorL) subwayDoorL.position.z = 22.2;
  if (subwayDoorR) subwayDoorR.position.z = 23.4;
  stopClip(distantTrainHornSnd);
  stopClip(trainRumbleSnd);
  stopClip(fireBurningSnd);
  stopClip(lockerBreathingSnd);
  stopClip(trainHornSnd);
  stopClip(alienSnd);
  stopClip(alienTrainSmushSnd);
  stopClip(trainIronLeverSnd);
  stopClip(sharpButtonSnd);
}

const MUTHUR_PROMPTS = [
  'INITIATE EMERGENCY DESTRUCT SEQUENCE',
  'OVERRIDE DIRECTIVE 937 — PREPARE SHIP FOR DESTRUCTION',
  'UNLOCK EVA SPACEWALK & REACTOR COOLANT ACCESS',
  'CONFIRM AUTHORIZATION — BLOW THE SHIP'
];

const ASH_MUTHUR_PROMPTS = [
  'EMERGENCY COMMAND OVERRIDE 100375. ACCESS SPECIAL ORDER 937',
  'CONFIRM SCIENCE OFFICER OVERRIDE — DISPLAY DIRECTIVE'
];

const ASH_HEAD_PROMPTS = [
  'RIPLEY: "What were your orders, Ash? What was Special Order 937?"',
  'RIPLEY: "How do we kill it, Ash? There has to be a way to destroy it."',
  'RIPLEY: "You know what it is. Tell me what we\'re dealing with."',
  'RIPLEY: "You admire it."',
  'RIPLEY: "I\'ve heard enough."'
];

function renderMuthurTerminal() {
  const logEl = document.getElementById('muthur-log');
  const textEl = document.getElementById('muthur-cmd-text');
  const badgeEl = document.getElementById('muthur-cmd-badge');
  const isAsh = muthurContext === 'ash';
  const isHead = muthurContext === 'ash_head';
  const lines = isHead ? ashHeadLogLines : (isAsh ? ashMuthurLogLines : l4MuthurLogLines);
  const done = isHead ? ashHeadDone : (isAsh ? ashOrder937Read : l4MuthurOverridden);
  const prompts = isHead ? ASH_HEAD_PROMPTS : (isAsh ? ASH_MUTHUR_PROMPTS : MUTHUR_PROMPTS);
  const step = isHead ? ashHeadStep : (isAsh ? ashMuthurStep : l4MuthurStep);
  if (logEl) {
    logEl.innerHTML = lines.map((l) => `<div class="muthur-line ${l.cls || 'sys'}">${l.text}</div>`).join('');
    logEl.scrollTop = logEl.scrollHeight;
  }
  if (textEl && badgeEl) {
    if (done) {
      if (isHead) {
        textEl.textContent = 'PULL PLUG — DISCONNECT ASH\'S POWER';
        badgeEl.textContent = 'E — PULL PLUG';
      } else {
        textEl.textContent = isAsh ? 'CLOSE TERMINAL' : 'CLOSE TERMINAL & PROCEED TO EVA AIRLOCK';
        badgeEl.textContent = 'EXIT [E / ESC]';
      }
    } else {
      textEl.textContent = isHead ? prompts[Math.min(step, prompts.length - 1)] : ('> ' + prompts[Math.min(step, prompts.length - 1)]);
      badgeEl.textContent = isHead ? 'SPEAK [E / ENTER]' : 'TRANSMIT [ENTER]';
    }
  }
}

function openMuthurTerminal(ctx = 'l4') {
  if (l4MuthurOpen) return;
  muthurContext = ctx;
  l4MuthurOpen = true;
  if (ctx === 'ash_head') {
    if (ashHeadLogLines.length === 0) {
      ashHeadLogLines = [
        { cls: 'sys', text: 'HYPERDYNE SYSTEMS 120-A/2 // NEURAL LINK ACTIVE' },
        { cls: 'sys', text: 'POWER RELAY: CONNECTED (UNSTABLE)' }
      ];
    }
    playAshCanYouHearMe();
  } else if (ctx === 'ash') {
    if (ashMuthurLogLines.length === 0) {
      ashMuthurLogLines = [
        { cls: 'sys', text: 'MU-TH-UR 6000 // INTERFACE 2037 — SCIENCE SUB-TERMINAL' },
        { cls: 'sys', text: 'BIOMETRIC MATCH: WARRANT OFFICER E. RIPLEY' },
        { cls: 'warn', text: 'WARNING: SPECIAL ORDER 937 — SCIENCE OFFICER EYES ONLY.' }
      ];
    }
    playSpookyDiscovery();
  } else if (l4MuthurLogLines.length === 0) {
    l4MuthurLogLines = [
      { cls: 'sys', text: 'MU-TH-UR 6000 // INTERFACE 2037 READY.' },
      { cls: 'sys', text: 'COMMAND AUTHORITY: WARRANT OFFICER E. RIPLEY' }
    ];
  }
  renderMuthurTerminal();
  const el = document.getElementById('muthur-terminal');
  if (el) { el.classList.add('show'); el.setAttribute('aria-hidden', 'false'); }
  if (document.pointerLockElement === canvas) document.exitPointerLock();
  blip(640, 0.08, 'square', 0.05);
}

function closeMuthurTerminal() {
  if (!l4MuthurOpen) return;
  const wasAsh = muthurContext === 'ash';
  l4MuthurOpen = false;
  const el = document.getElementById('muthur-terminal');
  if (el) { el.classList.remove('show'); el.setAttribute('aria-hidden', 'true'); }
  if (state === 'play' && canvas.requestPointerLock) canvas.requestPointerLock();
  if (wasAsh && ashOrder937Read && ashSceneState === 'idle') {
    const SCI_OX = 2.79, SCI_OZ = 4.1;
    const pLocalX = player.pos.x - SCI_OX;
    const pLocalZ = player.pos.z - SCI_OZ;
    ashPlayerStartX = player.pos.x;
    ashPlayerStartZ = player.pos.z;
    ashSneakStartX = Math.min(-9.35, Math.max(pLocalX + 2.1, -11.6));
    ashSneakStartZ = Math.max(-8.1, Math.min(-4.5, pLocalZ));
    ashSceneState = 'sneaking';
    ashSceneT = 0;
    if (ashAliveGroup) {
      ashAliveGroup.visible = true;
      ashAliveGroup.position.set(ashSneakStartX, 0, ashSneakStartZ);
      ashAliveGroup.rotation.set(0, yawForForward(new THREE.Vector3(-1, 0, 0)), 0);
    }
    toast('SPECIAL ORDER 937: "CREW EXPENDABLE."');
  }
}

function openRetinaScanner(ctx = 'l4') {
  if (l4RetinaOpen) return;
  if (ctx === 'ash' ? ashRetinaUnlocked : l4MuthurDoorUnlocked) return;
  retinaContext = ctx;
  l4RetinaOpen = true;
  l4RetinaHolding = false;
  l4RetinaProgress = 0;
  l4RetinaTickT = 0;
  l4RetinaGrantedAt = 0;
  const el = document.getElementById('retina-scan');
  if (el) { el.classList.add('show'); el.setAttribute('aria-hidden', 'false'); }
  const tel = document.getElementById('retina-telemetry');
  if (tel) tel.classList.remove('granted');
  if (document.pointerLockElement === canvas) document.exitPointerLock();
  drawRetinaCanvas(performance.now() * 0.001);
  blip(520, 0.06, 'sine', 0.06);
}

function closeRetinaScanner() {
  if (!l4RetinaOpen) return;
  l4RetinaOpen = false;
  l4RetinaHolding = false;
  const btn = document.getElementById('retina-hold-btn');
  if (btn) btn.classList.remove('active');
  const el = document.getElementById('retina-scan');
  if (el) { el.classList.remove('show'); el.setAttribute('aria-hidden', 'true'); }
  if (state === 'play' && canvas.requestPointerLock) canvas.requestPointerLock();
}

function drawRetinaCanvas(t) {
  const c = document.getElementById('retina-canvas');
  if (!c) return;
  const g = c.getContext('2d');
  const w = c.width, h = c.height;
  const cx = w / 2, cy = h / 2;
  const p = Math.min(1, Math.max(0, l4RetinaProgress));
  const granted = l4RetinaGrantedAt > 0;

  g.fillStyle = '#030b0f';
  g.fillRect(0, 0, w, h);

  // Subtle biometric grid
  g.strokeStyle = 'rgba(78, 240, 255, 0.08)';
  g.lineWidth = 1;
  for (let gx = 20; gx < w; gx += 24) { g.beginPath(); g.moveTo(gx, 0); g.lineTo(gx, h); g.stroke(); }
  for (let gy = 20; gy < h; gy += 24) { g.beginPath(); g.moveTo(0, gy); g.lineTo(w, gy); g.stroke(); }

  // Organic eye micro-saccade drift that locks steady as scan progresses
  const jitter = granted ? 0 : (1 - p * 0.85) * (l4RetinaHolding ? 5.5 : 13.0);
  const ex = cx + Math.sin(t * 2.9) * jitter + Math.cos(t * 7.1) * jitter * 0.35;
  const ey = cy + Math.cos(t * 2.3) * jitter * 0.65 + Math.sin(t * 5.7) * jitter * 0.25;

  // Eye almond clip
  g.save();
  g.beginPath();
  g.moveTo(ex - 118, ey);
  g.quadraticCurveTo(ex, ey - 84, ex + 118, ey);
  g.quadraticCurveTo(ex, ey + 84, ex - 118, ey);
  g.closePath();
  g.fillStyle = '#c8d6d8';
  g.fill();
  g.clip();

  // Sclera shading + subtle blood vessels
  const sclGrad = g.createRadialGradient(ex, ey, 34, ex, ey, 118);
  sclGrad.addColorStop(0, 'rgba(220,234,236,0.2)');
  sclGrad.addColorStop(1, 'rgba(18,34,40,0.85)');
  g.fillStyle = sclGrad;
  g.fillRect(ex - 125, ey - 80, 250, 160);

  // Retinal vascular capillaries glowing as laser illuminates Stage 2
  const vascAlpha = granted ? 0.85 : Math.max(0.15, (p - 0.35) * 1.4);
  g.strokeStyle = granted ? `rgba(57, 255, 136, ${vascAlpha})` : `rgba(255, 70, 58, ${vascAlpha})`;
  g.lineWidth = 1.4;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.2;
    g.beginPath();
    g.moveTo(ex + Math.cos(a) * 44, ey + Math.sin(a) * 44);
    g.quadraticCurveTo(
      ex + Math.cos(a + 0.18) * 74, ey + Math.sin(a + 0.18) * 74,
      ex + Math.cos(a - 0.12) * 112, ey + Math.sin(a - 0.12) * 112
    );
    g.stroke();
  }

  // Iris
  const irisR = 46;
  const irisGrad = g.createRadialGradient(ex, ey, 12, ex, ey, irisR);
  irisGrad.addColorStop(0, '#4a6b5c');
  irisGrad.addColorStop(0.55, '#2b4744');
  irisGrad.addColorStop(1, '#101d21');
  g.fillStyle = irisGrad;
  g.beginPath();
  g.arc(ex, ey, irisR, 0, Math.PI * 2);
  g.fill();

  // Radial iris fibers
  g.strokeStyle = 'rgba(140, 220, 200, 0.28)';
  g.lineWidth = 1;
  for (let i = 0; i < 42; i++) {
    const a = (i / 42) * Math.PI * 2;
    g.beginPath();
    g.moveTo(ex + Math.cos(a) * 17, ey + Math.sin(a) * 17);
    g.lineTo(ex + Math.cos(a) * (irisR - 2), ey + Math.sin(a) * (irisR - 2));
    g.stroke();
  }

  // Pupil constricting under optical laser
  const pupilR = 22 - p * 9;
  g.fillStyle = '#020405';
  g.beginPath();
  g.arc(ex, ey, pupilR, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = 'rgba(210, 248, 255, 0.55)';
  g.beginPath();
  g.arc(ex - 7, ey - 7, 3.2, 0, Math.PI * 2);
  g.fill();
  g.restore();

  // Eye outline
  g.strokeStyle = granted ? '#39ff88' : (l4RetinaHolding ? '#ffd26a' : '#4ef0ff');
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(ex - 118, ey);
  g.quadraticCurveTo(ex, ey - 84, ex + 118, ey);
  g.quadraticCurveTo(ex, ey + 84, ex - 118, ey);
  g.stroke();

  // Sweeping optical laser beam while scanning
  if (l4RetinaHolding || granted) {
    const scanY = cy + Math.sin(t * (granted ? 14 : 7.5)) * 58;
    const beamCol = granted ? 'rgba(57, 255, 136, 0.85)' : (p > 0.45 ? 'rgba(255, 65, 50, 0.9)' : 'rgba(78, 240, 255, 0.8)');
    g.strokeStyle = beamCol;
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(26, scanY); g.lineTo(w - 26, scanY);
    g.stroke();
    g.fillStyle = granted ? 'rgba(57, 255, 136, 0.14)' : 'rgba(255, 65, 50, 0.12)';
    g.fillRect(26, scanY - 8, w - 52, 16);
  }

  // Target reticle & lock rings
  const retR = 62 - p * 16;
  g.strokeStyle = granted ? '#39ff88' : (p > 0.45 ? '#ffd26a' : '#4ef0ff');
  g.lineWidth = 1.6;
  g.beginPath();
  g.arc(cx, cy, retR, 0, Math.PI * 2);
  g.stroke();
  g.beginPath();
  g.moveTo(cx - retR - 12, cy); g.lineTo(cx - retR + 6, cy);
  g.moveTo(cx + retR - 6, cy); g.lineTo(cx + retR + 12, cy);
  g.moveTo(cx, cy - retR - 12); g.lineTo(cx, cy - retR + 6);
  g.moveTo(cx, cy + retR - 6); g.lineTo(cx, cy + retR + 12);
  g.stroke();

  if (granted) {
    g.fillStyle = 'rgba(57, 255, 136, 0.16)';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#39ff88';
    g.font = '700 15px ui-monospace, monospace';
    g.textAlign = 'center';
    g.fillText('MATCH: RIPLEY, ELLEN // AUTH OK', cx, h - 18);
  }
}

function updateRetinaScan(dt) {
  if (!l4RetinaOpen) return;
  const now = performance.now() * 0.001;
  const phaseEl = document.getElementById('retina-phase');
  const pctEl = document.getElementById('retina-pct');
  const barEl = document.getElementById('retina-bar');
  const btn = document.getElementById('retina-hold-btn');
  if (btn) btn.classList.toggle('active', l4RetinaHolding);

  if (l4RetinaGrantedAt > 0) {
    drawRetinaCanvas(now);
    if (now - l4RetinaGrantedAt >= 0.9) {
      closeRetinaScanner();
      if (retinaContext === 'ash') toast('BIOMETRIC MATCH: E. RIPLEY — ACCESS MU-TH-UR 6000');
      else toast('BIOMETRIC MATCH: E. RIPLEY — MU-TH-UR UNLOCKED');
    }
    return;
  }

  if (l4RetinaHolding) {
    l4RetinaProgress = Math.min(1, l4RetinaProgress + dt * 0.34);
    l4RetinaTickT -= dt;
    if (l4RetinaTickT <= 0) {
      l4RetinaTickT = Math.max(0.06, 0.20 - l4RetinaProgress * 0.13);
      blip(380 + l4RetinaProgress * 660, 0.03, 'square', 0.045);
    }
    if (l4RetinaProgress >= 1) {
      l4RetinaGrantedAt = now;
      if (retinaContext === 'ash') {
        ashRetinaUnlocked = true;
        if (ashRetinaLedMat) ashRetinaLedMat.emissive.setHex(0x39ff88);
        if (ashRetinaLight) { ashRetinaLight.color.setHex(0x39ff88); ashRetinaLight.intensity = 1.25; }
        if (ashMuthurScreen && ashMuthurOpenTex) {
          setEmissiveMap(ashMuthurScreen.material, ashMuthurOpenTex);
        }
      } else {
        l4MuthurDoorUnlocked = true;
        if (l4RetinaLedMat) l4RetinaLedMat.emissive.setHex(0x39ff88);
        if (l4RetinaLight) { l4RetinaLight.color.setHex(0x39ff88); l4RetinaLight.intensity = 1.2; }
        hydraulic();
        playDoorSound();
      }
      const tel = document.getElementById('retina-telemetry');
      if (tel) tel.classList.add('granted');
      blip(784, 0.09, 'sine', 0.09);
      setTimeout(() => blip(1046, 0.16, 'sine', 0.1), 90);
    }
  } else if (l4RetinaProgress > 0) {
    l4RetinaProgress = Math.max(0, l4RetinaProgress - dt * 0.25);
  }

  const pct = Math.round(l4RetinaProgress * 100);
  if (pctEl) pctEl.textContent = pct + '%';
  if (barEl) barEl.style.width = pct + '%';
  if (phaseEl) {
    if (l4RetinaGrantedAt > 0) phaseEl.textContent = 'ACCESS GRANTED // WARRANT OFFICER RIPLEY';
    else if (!l4RetinaHolding) phaseEl.textContent = 'ALIGN EYE TO OPTICAL SENSOR';
    else if (l4RetinaProgress < 0.45) phaseEl.textContent = 'CORNEAL ALIGNMENT LOCKING...';
    else phaseEl.textContent = 'VASCULAR RETINA SWEEP ACTIVE...';
  }
  drawRetinaCanvas(now);
}

function completeL4MuthurOverride() {
  if (l4MuthurOverridden) return;
  l4MuthurOverridden = true;
  if (l4AshGroup) l4AshGroup.visible = true;
  playSharpButton();
  hydraulic();
  playDoorSound();
  if (l4MuthurScreen && l4MuthurOverrideTex) {
    setEmissiveMap(l4MuthurScreen.material, l4MuthurOverrideTex);
  }
  toast('EVA SPACEWALK UNLOCKED — PULL 4 COOLANT CANISTERS!');
}

function advanceMuthurTerminal() {
  if (muthurContext === 'ash_head') {
    if (ashHeadDone) {
      disconnectAshPower();
      closeMuthurTerminal();
      return;
    }
    const line = ASH_HEAD_PROMPTS[ashHeadStep];
    if (!line) return;
    ashHeadLogLines.push({ cls: 'cmd', text: line });
    playSharpButton();
    if (ashHeadStep === 0) {
      ashHeadLogLines.push({ cls: 'warn', text: 'ASH: "Ensure return of the organism for analysis. All other considerations secondary. Crew expendable."' });
      ashHeadStep = 1;
    } else if (ashHeadStep === 1) {
      ashHeadLogLines.push({ cls: 'warn', text: 'ASH: "You can\'t."' });
      ashHeadStep = 2;
    } else if (ashHeadStep === 2) {
      ashHeadLogLines.push({ cls: 'warn', text: 'ASH: "You still don\'t understand what you\'re dealing with, do you? The perfect organism. Its structural perfection is matched only by its hostility."' });
      ashHeadStep = 3;
    } else if (ashHeadStep === 3) {
      ashHeadLogLines.push({ cls: 'warn', text: 'ASH: "I admire its purity. A survivor... unclouded by conscience, remorse, or delusions of morality."' });
      ashHeadStep = 4;
    } else if (ashHeadStep === 4) {
      ashHeadLogLines.push({ cls: 'warn', text: 'ASH: "I can\'t lie to you about your chances, but... you have my sympathies."' });
      ashHeadDone = true;
      ashHeadStep = 5;
    }
    renderMuthurTerminal();
    return;
  }
  if (muthurContext === 'ash') {
    if (ashOrder937Read) {
      closeMuthurTerminal();
      return;
    }
    const cmd = ASH_MUTHUR_PROMPTS[ashMuthurStep];
    if (!cmd) return;
    ashMuthurLogLines.push({ cls: 'cmd', text: '> ' + cmd });
    playSharpButton();
    if (ashMuthurStep === 0) {
      ashMuthurLogLines.push({ cls: 'sys', text: 'OVERRIDE 100375 ACCEPTED. DECRYPTING SPECIAL ORDER 937...' });
      blip(780, 0.10, 'sine', 0.06);
      ashMuthurStep = 1;
    } else if (ashMuthurStep === 1) {
      ashMuthurLogLines.push({
        cls: 'warn',
        text: 'SPECIAL ORDER 937 — PRIORITY ONE.\nNOSTROMO REROUTED TO NEW CO-ORDINATES.\nINVESTIGATE LIFE FORM. GATHER SPECIMEN.\nINSURE RETURN OF ORGANISM FOR ANALYSIS.\nALL OTHER CONSIDERATIONS SECONDARY.\nCREW WAS DESIGNATED AS "EXPENDABLE".'
      });
      scoreBlip();
      ashOrder937Read = true;
      ashMuthurStep = 2;
    }
    renderMuthurTerminal();
    return;
  }
  if (l4MuthurOverridden) {
    closeMuthurTerminal();
    return;
  }
  const cmd = MUTHUR_PROMPTS[l4MuthurStep];
  if (!cmd) return;
  l4MuthurLogLines.push({ cls: 'cmd', text: '> ' + cmd });
  playSharpButton();
  if (l4MuthurStep === 0) {
    l4MuthurLogLines.push({ cls: 'warn', text: 'NEGATIVE. PRIORITY ONE REMAINS ACTIVE: SPECIAL ORDER 937.' });
    blip(320, 0.09, 'square', 0.05);
    l4MuthurStep = 1;
  } else if (l4MuthurStep === 1) {
    l4MuthurLogLines.push({ cls: 'warn', text: 'DESTRUCTION REQUIRES COOLANT DISENGAGEMENT. MANUAL OVERRIDE ONLY.' });
    deny();
    l4MuthurStep = 2;
  } else if (l4MuthurStep === 2) {
    l4MuthurLogLines.push({ cls: 'sys', text: 'COMMAND AUTHORITY VERIFIED. CONFIRM DESTRUCT AUTHORIZATION.' });
    blip(780, 0.10, 'sine', 0.06);
    l4MuthurStep = 3;
  } else if (l4MuthurStep === 3) {
    l4MuthurLogLines.push({ cls: 'warn', text: 'DESTRUCT PREP AUTHORIZED.\nPULL 4 COOLANT CANISTERS ON EVA SPACEWALK.\nTHEN ENGAGE SELF-DESTRUCT LEVER ON REACTOR PLATFORM.' });
    l4MuthurLogLines.push({ cls: 'sys', text: 'EVA SPACEWALK AIRLOCK UNLOCKED.' });
    scoreBlip();
    completeL4MuthurOverride();
    l4MuthurStep = 4;
  }
  renderMuthurTerminal();
}

function interactL4Muthur() {
  if (!level4Active) return;
  if (l4SelfDestructArmed) {
    deny();
    toast('MU-TH-UR 6000: OPTION TO OVERRIDE EXPIRED — SEQUENCE IRREVERSIBLE!');
    return;
  }
  if (l4MuthurOverridden) return;
  openMuthurTerminal();
}

function interactL4Canister(idx) {
  const c = l4Canisters[idx];
  if (!level4Active || !c || c.pulled) return;
  c.pulled = true;
  l4CanistersPulled += 1;
  hydraulic();
  noiseBurst(0.45, 0.25, 1100);
  c.mat.emissive.setHex(0xff3828);
  c.light.color.setHex(0xff3828);
  if (l4CanistersPulled >= 4) {
    scoreBlip();
    toast('4/4 CANISTERS PULLED — PULL SELF-DESTRUCT LEVER!');
  } else {
    blip(520 + l4CanistersPulled * 90, 0.12, 'triangle', 0.08);
    toast('COOLANT CANISTER PULLED (' + l4CanistersPulled + '/4)');
  }
}

function interactL4SelfDestruct() {
  if (!level4Active) return;
  if (l4SelfDestructArmed) {
    deny();
    toast('OPTION TO OVERRIDE EXPIRED — DESTRUCT SEQUENCE IRREVERSIBLE!');
    return;
  }
  if (l4CanistersPulled < 4) {
    deny();
    toast('PULL ALL 4 COOLANT CANISTERS FIRST (' + l4CanistersPulled + '/4)');
    return;
  }
  l4SelfDestructArmed = true;
  l4SelfDestructTimer = 90.0;
  l4SelfDestructBeep = 0;
  l4SelfDestructWarnMask = 0;
  playMotherDestruct(60);
  startKlaxonAlarm();
  playTrainIronLever();
  hydraulic();
  playDoorSound();
  if (l4MuthurScreen && l4MuthurArmedTex) {
    setEmissiveMap(l4MuthurScreen.material, l4MuthurArmedTex);
  }
  if (l4SelfDestructLeverArm) l4SelfDestructLeverArm.rotation.x = -0.65;
  if (l4SelfDestructLight) l4SelfDestructLight.material.emissive.setHex(0x39ff88);
  if (l4Alien) {
    l4AlienState = 'stalking';
    l4AlienHealth = 1.0;
    l4AlienStepT = 0;
    l4AlienTorchedT = 0;
    l4Alien.root.visible = true;
    l4Alien.root.position.set(-19.4, LEVEL3_Y, -81.2);
    l4Alien.root.rotation.set(0, yawForForward(new THREE.Vector3(0, 0, 1)), 0);
    screech();
    playAlienHiss();
    if (!shot && !params.has('selftest')) playAlienMix(true);
  }
  toast('SELF-DESTRUCT ARMED — THE WOUNDED XENOMORPH SURVIVED THE TRAIN! USE THE FLAMETHROWER!');
}

function resetLevel4EggMaze() {
  l4MazeFuelGot = false;
  l4FhLatchEgg = null;
  l4FhLatchT = 0;
  const bo = document.getElementById('blackout');
  if (bo) bo.style.opacity = '0';
  if (l4MazeFuelPickup) l4MazeFuelPickup.visible = true;
  const trapA = Math.floor(Math.random() * 8);
  const trapB = 8 + Math.floor(Math.random() * Math.max(1, l4MazeEggs.length - 8));
  for (let i = 0; i < l4MazeEggs.length; i++) {
    const e = l4MazeEggs[i];
    e.state = 'dormant';
    e.isTrap = (i === trapA || i === trapB);
    e.burned = false;
    e.openT = 0;
    e.burnHp = 1.0;
    e.group.scale.set(1, 1, 1);
    e.baseMat.color.setHex(0x35402d);
    e.coreMat.emissive.setHex(0x224428);
    e.coreMat.emissiveIntensity = 0.45;
    for (const p of e.petals) p.rotation.z = 0;
    if (e.glbEgg) {
      e.glbEgg.setOpen(0);
      for (const m of e.glbEgg.meshes) {
        if (m.userData.origColor) m.material.color.copy(m.userData.origColor);
        if (m.userData.origEmissive) m.material.emissive.copy(m.userData.origEmissive);
        m.material.emissiveIntensity = m.userData.origEmissiveIntensity || 0;
      }
    }
    e.fh.visible = false;
    e.fh.scale.set(1, 1, 1);
    e.fh.rotation.set(0, 0, 0);
    e.fh.position.set(e.x, LEVEL3_Y + 0.65, e.z);
  }
}

function getOwnedWeapons() {
  const list = [];
  if (hasFlamethrower && !inPowerLoader) list.push('flame');
  if (survivorActive && hasStunBaton) list.push('stun');
  if (hasHarpoon && level5Active) list.push('harpoon');
  return list;
}

function ensureActiveWeapon() {
  const owned = getOwnedWeapons();
  if (owned.length === 0) { activeWeapon = null; return null; }
  if (!owned.includes(activeWeapon)) activeWeapon = owned[0];
  return activeWeapon;
}

function switchWeapon(target) {
  const owned = getOwnedWeapons();
  if (owned.length === 0) { activeWeapon = null; return; }
  if (owned.length === 1) { activeWeapon = owned[0]; return; }
  const curIdx = Math.max(0, owned.indexOf(ensureActiveWeapon()));
  let next = activeWeapon;
  if (target === 'next') next = owned[(curIdx + 1) % owned.length];
  else if (target === 'prev') next = owned[(curIdx - 1 + owned.length) % owned.length];
  else if (typeof target === 'number') { if (target >= 0 && target < owned.length) next = owned[target]; else return; }
  else if (owned.includes(target)) next = target;
  if (next === activeWeapon) return;
  activeWeapon = next;
  blip(540, 0.03, 'triangle', 0.03);
  const names = { flame: 'FLAMETHROWER', stun: 'STUN BATON', harpoon: 'ASSO-400 HARPOON GUN' };
  toast('EQUIPPED: ' + (names[activeWeapon] || activeWeapon.toUpperCase()));
}

function pickupFlamethrower() {
  if (hasFlamethrower) return;
  hasFlamethrower = true;
  flameFuel = 100;
  activeWeapon = 'flame';
  if (l4FlamethrowerPickup) l4FlamethrowerPickup.visible = false;
  if (l4FtLight) l4FtLight.visible = false;
  playWeaponPickup();
  scoreBlip();
  toast('FLAMETHROWER EQUIPPED — CLICK / [F] TO FIRE');
}

function pickupHarpoon() {
  if (hasHarpoon) return;
  hasHarpoon = true;
  activeWeapon = 'harpoon';
  harpoonLoaded = true;
  harpoonReloadT = 0;
  if (l5HarpoonPickup) l5HarpoonPickup.visible = false;
  if (l5HpLight) l5HpLight.visible = false;
  playWeaponPickup();
  scoreBlip();
  toast('ASSO-400 HARPOON GUN — CLICK / [F] TO FIRE');
}

function buildHarpoonViewmodel() {
  harpoonGroup = new THREE.Group();
  harpoonGroup.position.set(0.26, -0.22, -0.42);
  harpoonGroup.visible = false;
  camera.add(harpoonGroup);
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x262c34, metalness: 0.65, roughness: 0.35 });
  const yellowMat = new THREE.MeshStandardMaterial({ color: 0xe6a828, metalness: 0.35, roughness: 0.42 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xd0d8e0, metalness: 0.88, roughness: 0.2 });
  const rec = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.09, 0.28), bodyMat);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.26, 10), yellowMat);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.02, -0.22);
  const gauge = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), new THREE.MeshBasicMaterial({ color: 0x4ef0ff }));
  gauge.position.set(-0.028, 0.04, -0.04);
  harpoonSpearMesh = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.34, 8), steelMat);
  shaft.rotation.x = Math.PI / 2;
  shaft.position.set(0, 0.02, -0.34);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.06, 6), steelMat);
  tip.rotation.x = -Math.PI / 2;
  tip.position.set(0, 0.02, -0.52);
  harpoonSpearMesh.add(shaft, tip);
  harpoonGroup.add(rec, barrel, gauge, harpoonSpearMesh);
}

function buildStunBatonViewmodel() {
  stunViewGroup = new THREE.Group();
  stunViewGroup.position.set(-0.24, -0.22, -0.38);
  stunViewGroup.visible = false;
  camera.add(stunViewGroup);
  const gripMat = new THREE.MeshStandardMaterial({ color: 0x181b1f, roughness: 0.78 });
  const shaftMat = new THREE.MeshStandardMaterial({ color: 0x6c7680, metalness: 0.85, roughness: 0.25 });
  const orangeMat = new THREE.MeshStandardMaterial({ color: 0xd95a1e, roughness: 0.42, metalness: 0.25 });
  const tipMat = new THREE.MeshStandardMaterial({ color: 0x4ef0ff, emissive: 0x4ef0ff, emissiveIntensity: 1.5 });
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.020, 0.16, 10), gripMat);
  grip.rotation.x = Math.PI / 2;
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.04, 10), orangeMat);
  collar.rotation.x = Math.PI / 2; collar.position.set(0, 0, -0.09);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.015, 0.26, 10), shaftMat);
  shaft.rotation.x = Math.PI / 2; shaft.position.set(0, 0, -0.23);
  const prongL = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.012, 0.06), tipMat);
  prongL.position.set(-0.014, 0, -0.38);
  const prongR = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.012, 0.06), tipMat);
  prongR.position.set(0.014, 0, -0.38);
  stunArcLight = new THREE.PointLight(0x4ef0ff, 0, 2.5, 2);
  stunArcLight.position.set(0, 0, -0.40);
  stunViewGroup.add(grip, collar, shaft, prongL, prongR, stunArcLight);
}

function buildSurvTrackerViewmodel() {
  survTrackerGroup = new THREE.Group();
  survTrackerGroup.position.set(-0.20, -0.45, -0.36);
  survTrackerGroup.rotation.set(-0.18, 0.28, 0.04);
  survTrackerGroup.visible = false;
  camera.add(survTrackerGroup);
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x383e36, metalness: 0.45, roughness: 0.55 });
  const bezelMat = new THREE.MeshStandardMaterial({ color: 0x16191c, metalness: 0.65, roughness: 0.4 });
  const gripMat = new THREE.MeshStandardMaterial({ color: 0x141618, roughness: 0.85 });
  const ledMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x39ff88, emissiveIntensity: 1.6 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.175, 0.046), bodyMat);
  const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.128, 0.128, 0.012), bezelMat);
  bezel.position.set(0, 0.012, 0.022);
  const hood = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.032, 0.056), bezelMat);
  hood.position.set(0, 0.10, 0);
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.007, 0.045, 8), bezelMat);
  ant.position.set(0.045, 0.12, -0.01);
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.11, 0.044), gripMat);
  handle.position.set(0, -0.125, -0.008);
  handle.rotation.x = 0.22;
  const powerLed = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.008, 0.008), ledMat);
  powerLed.position.set(-0.048, -0.068, 0.024);
  const c = document.getElementById('motion-tracker');
  let liveScrMat = null;
  if (c) {
    survTrackerTex = new THREE.CanvasTexture(c);
    survTrackerTex.minFilter = THREE.LinearFilter;
    liveScrMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: survTrackerTex, emissiveIntensity: 1.35, roughness: 0.25 });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.114, 0.114), liveScrMat);
    screen.position.set(0, 0.012, 0.029);
    screen.userData.isProcTracker = true;
    survTrackerGroup.add(screen);
  }
  survTrackerLight = new THREE.PointLight(0x39ff88, 0.45, 1.4, 2);
  survTrackerLight.position.set(0, 0.02, 0.08);
  for (const part of [body, bezel, hood, ant, handle, powerLed]) part.userData.isProcTracker = true;
  survTrackerGroup.add(body, bezel, hood, ant, handle, powerLed, survTrackerLight);
  attachGlbTracker(survTrackerGroup, { targetHeight: 0.30, screenMat: liveScrMat });
}

function useStunBaton() {
  if (!survivorActive || !hasStunBaton || isPlayerHiddenInSurvLocker() || state !== 'play' || tunerOpen) return;
  if (stunCooldown > 0) return;
  if (stunCharges <= 0) {
    deny();
    toast('STUN BATON DEPLETED');
    return;
  }
  stunCharges -= 1;
  stunCooldown = 0.85;
  stunSwingT = 0.32;
  let hitJoe = false;
  if (survJoeGroup && survJoeGroup.visible && survJoeState !== 'stunned') {
    const d = Math.hypot(survJoeGroup.position.x - player.pos.x, survJoeGroup.position.z - player.pos.z);
    const sameFl = Math.abs(player.pos.y - EYE - survJoeGroup.position.y) < 1.8;
    if (sameFl && d < 3.4) {
      hitJoe = true;
      survJoeState = 'stunned';
      survJoeStunT = 10.0;
      toast('WORKING JOE SHORT-CIRCUITED (10S)!');
    }
  }
  if (survJoe2Group && survJoe2Group.visible && survJoe2State !== 'stunned') {
    const d2 = Math.hypot(survJoe2Group.position.x - player.pos.x, survJoe2Group.position.z - player.pos.z);
    const sameFl2 = Math.abs(player.pos.y - EYE - survJoe2Group.position.y) < 1.8;
    if (sameFl2 && d2 < 3.4) {
      hitJoe = true;
      survJoe2State = 'stunned';
      survJoe2StunT = 10.0;
      toast('WORKING JOE SHORT-CIRCUITED (10S)!');
    }
  }
  if (survSkelGroup && survSkelGroup.visible && survSkelState !== 'stunned') {
    const sd = Math.hypot(survSkelGroup.position.x - player.pos.x, survSkelGroup.position.z - player.pos.z);
    const sameFl = Math.abs(player.pos.y - EYE - survSkelGroup.position.y) < 1.8;
    if (sameFl && sd < 3.4) {
      hitJoe = true;
      survSkelState = 'stunned';
      survSkelStunT = 8.0;
      toast('XENOMORPH STUNNED (8S)!');
    }
  }
  playElectricZap(hitJoe);
}

function updateStunBaton(dt) {
  if (stunCooldown > 0) stunCooldown = Math.max(0, stunCooldown - dt);
  if (stunSwingT > 0) stunSwingT = Math.max(0, stunSwingT - dt);
  const show = survivorActive && hasStunBaton && !isPlayerHiddenInSurvLocker() && state === 'play' && ensureActiveWeapon() === 'stun';
  if (stunViewGroup) {
    stunViewGroup.visible = show;
    if (show) {
      const u = stunSwingT > 0 ? Math.sin((stunSwingT / 0.32) * Math.PI) : 0;
      stunViewGroup.position.set(-0.24 + u * 0.06, -0.22 + u * 0.04, -0.38 - u * 0.22);
      stunViewGroup.rotation.set(u * 0.45, -u * 0.25, 0);
      if (stunArcLight) stunArcLight.intensity = u * 2.5;
    }
  }
}

function fireHarpoon() {
  if (!hasHarpoon || !level5Active || state !== 'play' || !harpoonLoaded || ensureActiveWeapon() !== 'harpoon') return;
  harpoonLoaded = false;
  harpoonReloadT = 1.2;
  hydraulic();
  noiseBurst(0.18, 0.35, 1800);
  blip(220, 0.14, 'sawtooth', 0.1);
  const dir = new THREE.Vector3();
  camera.getWorldDirection(dir);
  const startPos = new THREE.Vector3(0.24, -0.18, -0.82).applyMatrix4(camera.matrixWorld);
  const boltMat = new THREE.MeshStandardMaterial({ color: 0xd8e0e6, emissive: 0x4ef0ff, emissiveIntensity: 0.6, metalness: 0.85, roughness: 0.2 });
  const boltMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.55, 8), boltMat);
  boltMesh.position.copy(startPos);
  boltMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  scene.add(boltMesh);
  if (harpoonBolt && harpoonBolt.mesh) scene.remove(harpoonBolt.mesh);
  harpoonBolt = { mesh: boltMesh, vel: dir.clone().multiplyScalar(22), age: 0, life: 0.6 };

  if (l5Step === 'stowaway' && l5Alien && l5Alien.root.visible) {
    const toAlien = new THREE.Vector3(
      l5Alien.root.position.x + l5ShuttleOffsetX - camera.position.x,
      l5Alien.root.position.y + 1.2 - camera.position.y,
      l5Alien.root.position.z - camera.position.z
    );
    const dist = toAlien.length();
    if (dist < 10.5 && dist > 0.1) {
      toAlien.multiplyScalar(1 / dist);
      if (dir.dot(toAlien) > 0.72) {
        l5Step = 'blown';
        l5BlowT = 0;
        l5ScreechT = 2.4;
        playTrainIronLever();
        screech();
        if (!shot && !params.has('selftest')) playAlienMix(true);
        if (l5AirlockLeverArm) l5AirlockLeverArm.rotation.x = -0.65;
        if (l5AirlockLight) l5AirlockLight.material.emissive.setHex(0x39ff88);
        if (l5ConsoleScreen && l5ConsoleBlownTex) {
          setEmissiveMap(l5ConsoleScreen.material, l5ConsoleBlownTex);
        }
        toast('HARPOON HIT! STOWAWAY BLOWN OUTSIDE — FIRE ENGINES AT CONSOLE!');
      }
    }
  }
}

function isL5ExternalCutscene() {
  return level5Active && !params.has('selftest') && (
    (l5Step === 'flight' && l5FlightT < 4.5) ||
    (l5Step === 'postboom' && l5PostBoomT < 2.8)
  );
}

function updateHarpoon(dt) {
  const canUse = hasHarpoon && level5Active && state === 'play' && !isL5ExternalCutscene() && ensureActiveWeapon() === 'harpoon';
  if (harpoonGroup) harpoonGroup.visible = canUse;
  if (harpoonSpearMesh) harpoonSpearMesh.visible = harpoonLoaded;
  if (!harpoonLoaded && l5Step !== 'blown' && l5Step !== 'launching') {
    harpoonReloadT -= dt;
    if (harpoonReloadT <= 0) harpoonLoaded = true;
  }
  if (harpoonBolt) {
    harpoonBolt.age += dt;
    harpoonBolt.mesh.position.addScaledVector(harpoonBolt.vel, dt);
    if (harpoonBolt.age >= harpoonBolt.life) {
      scene.remove(harpoonBolt.mesh);
      harpoonBolt = null;
    }
  }
}

function buildFlamethrowerViewmodel() {
  flamethrowerGroup = new THREE.Group();
  flamethrowerGroup.position.set(0.26, -0.25, -0.45);
  flamethrowerGroup.visible = false;
  camera.add(flamethrowerGroup);
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x3b4432, metalness: 0.55, roughness: 0.42 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x9aa4ae, metalness: 0.85, roughness: 0.25 });
  const tankMat = new THREE.MeshStandardMaterial({ color: 0xd99220, metalness: 0.45, roughness: 0.35 });
  const rec = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.10, 0.38), bodyMat);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.32, 10), steelMat);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.015, -0.30);
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.24, 10), tankMat);
  tank.rotation.x = Math.PI / 2;
  tank.position.set(0, -0.065, -0.04);
  const pilot = new THREE.Mesh(
    new THREE.SphereGeometry(0.014, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0x4ef0ff })
  );
  pilot.position.set(0, 0.032, -0.47);
  for (const part of [rec, barrel, tank, pilot]) part.userData.isProcFlame = true;
  flamethrowerGroup.add(rec, barrel, tank, pilot);
  attachGlbFlamethrower(flamethrowerGroup, { targetLength: 0.78, isViewmodel: true });
  flameLight = new THREE.PointLight(0xff7a22, 0, 14, 1.6);
  flameLight.position.set(0, 0.04, -0.46);
  flamethrowerGroup.add(flameLight);
}

const _ftDir = new THREE.Vector3();
const _ftStart = new THREE.Vector3();
const _ftTo = new THREE.Vector3();
const _joeSampleVec = new THREE.Vector3();
const _scavP0 = new THREE.Vector3();
const _scavP1 = new THREE.Vector3();
const ventPuffPool = [];
let _ventSteamGeo = null;
let _ventSparkGeo = null;

function updateFlamethrower(dt) {
  const inSurvLocker = survivorActive && isPlayerHiddenInSurvLocker();
  const canUse = hasFlamethrower && !inPowerLoader && !inSurvLocker && state === 'play' && !isL5ExternalCutscene() && ensureActiveWeapon() === 'flame';
  if (flamethrowerGroup) flamethrowerGroup.visible = canUse;
  const firing = canUse && !tunerOpen && !victimCamLocked() && (keys.KeyF || rightMouseDown || (leftMouseDown && !pickTarget())) && flameFuel > 0;
  if (flamethrowerGroup && canUse) {
    const tNow = performance.now() * 0.001;
    const swayX = Math.sin(tNow * 1.9) * 0.006;
    const swayY = Math.cos(tNow * 3.8) * 0.004;
    const recoilZ = firing ? (0.022 + Math.sin(tNow * 38) * 0.006) : 0;
    const recoilPitch = firing ? (0.035 + Math.sin(tNow * 31) * 0.012) : 0;
    const k = Math.min(1, dt * 14);
    flamethrowerGroup.position.x += (0.26 + swayX - flamethrowerGroup.position.x) * k;
    flamethrowerGroup.position.y += (-0.25 + swayY - flamethrowerGroup.position.y) * k;
    flamethrowerGroup.position.z += (-0.45 + recoilZ - flamethrowerGroup.position.z) * k;
    flamethrowerGroup.rotation.x += (recoilPitch - flamethrowerGroup.rotation.x) * k;
  }
  if (firing) {
    if (!flameWasFiring) playFlameFireup();
    flameWasFiring = true;
    flameFuel = Math.max(0, flameFuel - 6.5 * dt);
    if (flameLight) flameLight.intensity = 3.2 + Math.random() * 2.2;
    startFireBurning();
    camera.getWorldDirection(_ftDir);
    flameEmitT -= dt;
    if (flameEmitT <= 0) {
      flameEmitT = 0.032;
      noiseBurst(0.11, 0.45, 780);
      if (Math.random() < 0.5) blip(75, 0.10, 'sawtooth', 0.14);
      _ftStart.set(0.24, -0.18, -0.92).applyMatrix4(camera.matrixWorld);
      spawnFlameParticle(
        _ftStart.x, _ftStart.y, _ftStart.z,
        Math.random() < 0.4 ? 0xffe27a : 0xff6a1a, 0.11, 0.88, 0.45,
        _ftDir.x * 11.5 + (Math.random() - 0.5) * 1.1,
        _ftDir.y * 11.5 + (Math.random() - 0.3) * 0.9,
        _ftDir.z * 11.5 + (Math.random() - 0.5) * 1.1
      );
    }
    if (survivorActive && survAlien && survAlien.root.visible && survAlienState !== 'fleeing') {
      _ftTo.set(
        survAlien.root.position.x - camera.position.x,
        survAlien.root.position.y + 1.2 - camera.position.y,
        survAlien.root.position.z - camera.position.z
      );
      const dist = _ftTo.length();
      if (dist < 7.8 && dist > 0.1) {
        _ftTo.multiplyScalar(1 / dist);
        if (_ftDir.dot(_ftTo) > 0.72) {
          survAlienStunT = 0.28;
          survAlien._fearT = Math.max(survAlien._fearT || 0, 0.55);
          survAlienHealth -= 0.85 * dt;
          survAlien.mawLight.intensity = 2.6;
          survAlien.jaw.rotation.x = -0.85;
          if (survAlienHealth <= 0) {
            if (survAlienState === 'ceil_camp' && survCeilVentIdx >= 0) {
              const oldCv = survCeilingVents[survCeilVentIdx];
              if (oldCv) oldCv.wantOpen = 0;
              const others = [];
              const hereFloor = survInWing(survAlien.root.position.x) ? 2 : 1;
              for (let i = 0; i < survCeilingVents.length; i++) {
                if (survCeilingVents[i].floor === hereFloor && i !== survCeilVentIdx) others.push(i);
              }
              if (others.length) survCeilVentIdx = others[Math.floor(Math.random() * others.length)];
              survCeilVentTimer = 14.0;
              survAlienHealth = 1.0;
              screech();
              playAlienHiss();
              if (!shot && !params.has('selftest')) playAlienMix(true);
              noiseBurst(0.24, 0.35, 140);
              toast('YOU SCARED IT BACK INTO THE DUCTS!');
              return;
            }
            survAlienState = 'fleeing';
            survAlienFleeT = 7.0;
            survAlien._fearT = 1.0;
            survAlienHealth = 1.0;
            const fleeHome = survOriginX(survAlien.root.position.x);
            const fleeSouth = survInWing(survAlien.root.position.x) ? 8.0 : 7.0;
            const fleeCorners = [[fleeHome + 10.5, -8.5], [fleeHome - 10.5, -8.5], [fleeHome - 10.5, fleeSouth], [fleeHome + 10.5, fleeSouth]];
            let bestC = fleeCorners[0], bestD = -1;
            for (const c of fleeCorners) {
              const d = Math.hypot(c[0] - player.pos.x, c[1] - player.pos.z);
              if (d > bestD) { bestD = d; bestC = c; }
            }
            survAlienFleeTX = bestC[0];
            survAlienFleeTZ = bestC[1];
            screech();
            if (!shot && !params.has('selftest')) playAlienMix(true);
            toast('ALIEN DRIVEN BACK — MOVE!');
          }
        }
      }
    }
    if (survivorActive && survJoeGroup && survJoeGroup.visible) {
      _ftTo.set(
        survJoeGroup.position.x - camera.position.x,
        survJoeGroup.position.y + 1.2 - camera.position.y,
        survJoeGroup.position.z - camera.position.z
      );
      const dist = _ftTo.length();
      if (dist < 7.5 && dist > 0.1) {
        _ftTo.multiplyScalar(1 / dist);
        if (_ftDir.dot(_ftTo) > 0.72) {
          const wasBurning = survJoeBurnT > 0.2;
          survJoeBurnT = 6.5;
          if (!wasBurning) toast('WORKING JOE IGNITED — FIRE WON\'T KILL IT!');
        }
      }
    }
    if (survivorActive && survJoe2Group && survJoe2Group.visible) {
      _ftTo.set(
        survJoe2Group.position.x - camera.position.x,
        survJoe2Group.position.y + 1.2 - camera.position.y,
        survJoe2Group.position.z - camera.position.z
      );
      const dist2 = _ftTo.length();
      if (dist2 < 7.5 && dist2 > 0.1) {
        _ftTo.multiplyScalar(1 / dist2);
        if (_ftDir.dot(_ftTo) > 0.72) {
          const wasBurning2 = survJoe2BurnT > 0.2;
          survJoe2BurnT = 6.5;
          if (!wasBurning2) toast('WORKING JOE IGNITED — FIRE WON\'T KILL IT!');
        }
      }
    }
    if (survivorActive && survSkelGroup && survSkelGroup.visible) {
      _ftTo.set(
        survSkelGroup.position.x - camera.position.x,
        survSkelGroup.position.y + 1.1 - camera.position.y,
        survSkelGroup.position.z - camera.position.z
      );
      const dist = _ftTo.length();
      if (dist < 7.5 && dist > 0.1) {
        _ftTo.multiplyScalar(1 / dist);
        if (_ftDir.dot(_ftTo) > 0.72) {
          const wasBurning = survSkelBurnT > 0.2;
          survSkelBurnT = 5.0;
          if (!wasBurning) toast('XENOMORPH IGNITED!');
        }
      }
    }
    if (bayActive && !upperActive && bayAlienDropped && alien) {
      const bToAlien = new THREE.Vector3(
        alien.root.position.x - camera.position.x,
        alien.root.position.y + 1.2 - camera.position.y,
        alien.root.position.z - camera.position.z
      );
      const bDist = bToAlien.length();
      if (bDist < 5.2 && bDist > 0.1) {
        bToAlien.multiplyScalar(1 / bDist);
        if (bFwd.dot(bToAlien) > 0.72) {
          bayAlienStunT = 0.45;
          alien._fearT = Math.max(alien._fearT || 0, 0.55);
        }
      }
    }
    if (level4Active && l4Alien && l4AlienState === 'stalking') {
      const camDir = new THREE.Vector3();
      camera.getWorldDirection(camDir);
      const toAlien = new THREE.Vector3(
        l4Alien.root.position.x - camera.position.x,
        l4Alien.root.position.y + 1.2 - camera.position.y,
        l4Alien.root.position.z - camera.position.z
      );
      const dist = toAlien.length();
      if (dist < 7.8 && dist > 0.1) {
        toAlien.multiplyScalar(1 / dist);
        if (camDir.dot(toAlien) > 0.78) {
          l4AlienTorchedT = 0.25;
          l4Alien._fearT = Math.max(l4Alien._fearT || 0, 0.55);
          l4AlienHealth -= 0.72 * dt;
          l4Alien.mawLight.intensity = 2.6;
          l4Alien.jaw.rotation.x = -0.85;
          if (l4AlienHealth <= 0) {
            l4AlienState = 'fleeing';
            l4Alien._fearT = 1.0;
            screech();
            if (!shot && !params.has('selftest')) playAlienMix(true);
            toast('ALIEN DRIVEN BACK — GET TO THE CONTAINMENT BAY!');
          }
        }
      }
    }
    if (level4Active && !level5Active && l4ExitDoorOpen && (player.pos.x > -13.8 || l4ExitLift > 0.85)) {
      const camDir = new THREE.Vector3();
      camera.getWorldDirection(camDir);
      for (const e of l4MazeEggs) {
        if (e.burned) continue;
        const tx = e.state === 'lunging' ? e.fh.position.x : e.x;
        const ty = e.state === 'lunging' ? e.fh.position.y : (LEVEL3_Y + 0.65);
        const tz = e.state === 'lunging' ? e.fh.position.z : e.z;
        const toE = new THREE.Vector3(tx - camera.position.x, ty - camera.position.y, tz - camera.position.z);
        const dist = toE.length();
        if (dist < 6.4 && dist > 0.08) {
          toE.multiplyScalar(1 / dist);
          if (camDir.dot(toE) > 0.72) {
            e.burnHp -= (e.state === 'dormant' ? 1.15 : 2.1) * dt;
            e.coreMat.emissive.setHex(0xff6622);
            e.coreMat.emissiveIntensity = 1.8;
            if (e.glbEgg) {
              for (const m of e.glbEgg.meshes) {
                m.material.emissive.setHex(0xff6622);
                m.material.emissiveIntensity = 0.85;
              }
            }
            if (e.burnHp <= 0) {
              e.burned = true;
              e.state = 'burned';
              e.fh.visible = false;
              e.baseMat.color.setHex(0x161412);
              e.coreMat.emissive.setHex(0x110804);
              e.coreMat.emissiveIntensity = 0.2;
              if (e.glbEgg) {
                for (const m of e.glbEgg.meshes) {
                  m.material.color.setHex(0x161412);
                  m.material.emissive.setHex(0x110804);
                  m.material.emissiveIntensity = 0.2;
                }
              }
              e.group.scale.set(0.85, 0.45, 0.85);
              screech();
              toast('FACEHUGGER & EGG INCINERATED!');
            }
          }
        }
      }
    }
  } else {
    flameWasFiring = false;
    if (flameLight) flameLight.intensity = 0;
    if (!level5Active || l5Step !== 'launching') stopClip(fireBurningSnd);
  }
  for (let i = flameParticles.length - 1; i >= 0; i--) {
    const p = flameParticles[i];
    p.age += dt;
    if (p.age >= p.life) {
      p.mesh.visible = false;
      flameParticles.splice(i, 1);
      flameParticlePool.push(p);
      continue;
    }
    const u = p.age / p.life;
    p.mesh.position.addScaledVector(p.vel, dt);
    p.mesh.position.y += 1.2 * dt;
    const sc = (p.baseRadius != null ? p.baseRadius : 1) * (1 + u * 3.4);
    p.mesh.scale.setScalar(sc);
    p.mat.opacity = (p.initOpacity != null ? p.initOpacity : 0.88) * (1 - u);
  }
}

function spawnVentSteamCue(x, y, z) {
  noiseBurst(0.65, 0.24, 2400);
  noiseBurst(0.35, 0.16, 4200);
  if (!_ventSteamGeo) _ventSteamGeo = new THREE.SphereGeometry(0.18, 7, 5);
  if (!_ventSparkGeo) _ventSparkGeo = new THREE.BoxGeometry(0.035, 0.035, 0.035);
  const spawnOne = (geo, colorHex, initOpacity, life, baseScale, grow, vx, vy, vz, px, py, pz) => {
    let p = null;
    for (let i = ventPuffPool.length - 1; i >= 0; i--) {
      if (ventPuffPool[i].mesh.geometry === geo) { p = ventPuffPool.splice(i, 1)[0]; break; }
    }
    if (!p) {
      const mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: initOpacity, depthWrite: false });
      const mesh = new THREE.Mesh(geo, mat);
      scene.add(mesh);
      p = { mesh, mat, vel: new THREE.Vector3(), age: 0, life, baseScale, grow, initOpacity };
    }
    p.mat.color.setHex(colorHex);
    p.mat.opacity = initOpacity;
    p.mesh.position.set(px, py, pz);
    p.mesh.scale.setScalar(baseScale);
    p.mesh.visible = true;
    p.vel.set(vx, vy, vz);
    p.age = 0;
    p.life = life;
    p.baseScale = baseScale;
    p.grow = grow;
    p.initOpacity = initOpacity;
    ventPuffs.push(p);
  };
  for (let i = 0; i < 10; i++) {
    spawnOne(
      _ventSteamGeo, i % 3 === 0 ? 0xc8f6ff : 0xe8f4f8, 0.72, 0.85,
      0.78 + Math.random() * 0.65, 2.8,
      (Math.random() - 0.5) * 1.4, -1.6 - Math.random() * 1.2, (Math.random() - 0.5) * 1.4,
      x + (Math.random() - 0.5) * 0.55, y + (Math.random() - 0.5) * 0.2, z + (Math.random() - 0.5) * 0.55
    );
  }
  for (let i = 0; i < 5; i++) {
    spawnOne(
      _ventSparkGeo, 0xffb84d, 0.95, 0.55,
      1, -0.6,
      (Math.random() - 0.5) * 2.4, -2.5 - Math.random() * 1.8, (Math.random() - 0.5) * 2.4,
      x + (Math.random() - 0.5) * 0.4, y, z + (Math.random() - 0.5) * 0.4
    );
  }
}

function updateVentPuffs(dt) {
  for (let i = ventPuffs.length - 1; i >= 0; i--) {
    const p = ventPuffs[i];
    p.age += dt;
    if (p.age >= p.life) {
      p.mesh.visible = false;
      ventPuffs.splice(i, 1);
      ventPuffPool.push(p);
      continue;
    }
    const u = p.age / p.life;
    p.mesh.position.addScaledVector(p.vel, dt);
    const sc = Math.max(0.1, p.baseScale + u * p.grow);
    p.mesh.scale.set(sc, sc, sc);
    p.mat.opacity = (p.initOpacity != null ? p.initOpacity : 0.78) * (1 - u);
  }
}

function interactL5Locker() {
  if (!level5Active) return;
  l5LockerOpen = !l5LockerOpen;
  if (!l5LockerOpen && player.pos.z < -89.55) {
    player.pos.x = l5ShuttleOffsetX + clamp(player.pos.x - l5ShuttleOffsetX, -0.4, 0.4);
    player.pos.z = Math.min(player.pos.z, -90.05);
  }
  hydraulic();
  playDoorSound();
}

function interactL5Console() {
  if (!level5Active) return;
  if (l5Step === 'bay') {
    l5Step = 'flight';
    l5FlightT = 0;
    playSharpButton();
    hydraulic();
    playDoorSound();
    startTrainRumble();
    if (l5ConsoleScreen && l5ConsoleFlightTex) {
      setEmissiveMap(l5ConsoleScreen.material, l5ConsoleFlightTex);
    }
    toast('LAUNCHED — BLASTING INTO DEEP SPACE!');
  } else if (l5Step === 'blown') {
    l5Step = 'launching';
    l5LaunchT = 0;
    l5ScreechT = 2.0;
    playSharpButton();
    hydraulic();
    startTrainRumble();
    startFireBurning();
    screech();
    if (!shot && !params.has('selftest')) playAlienMix(true);
    if (l5ConsoleScreen && l5ConsoleLaunchTex) {
      setEmissiveMap(l5ConsoleScreen.material, l5ConsoleLaunchTex);
    }
    toast('ENGINES FIRING — WATCH THE BACK WINDOW!');
  }
}

function interactL5AirlockLever() {
  if (!level5Active || l5Step !== 'stowaway') return;
  l5Step = 'blown';
  l5BlowT = 0;
  l5ScreechT = 2.4;
  playTrainIronLever();
  hydraulic();
  noiseBurst(1.1, 0.42, 1500);
  screech();
  if (!shot && !params.has('selftest')) playAlienMix(true);
  if (l5AirlockLeverArm) l5AirlockLeverArm.rotation.x = -0.65;
  if (l5AirlockLight) l5AirlockLight.material.emissive.setHex(0x39ff88);
  if (l5ConsoleScreen && l5ConsoleBlownTex) {
    setEmissiveMap(l5ConsoleScreen.material, l5ConsoleBlownTex);
  }
  toast('STOWAWAY BLOWN OUTSIDE — FIRE ENGINES AT CONSOLE!');
}

function loadShuttleDoorAndHull(y3) {
  l5ExteriorShip = new THREE.Group();
  narcissusGroup.add(l5ExteriorShip);
  // Bridge-style procedural bulkhead door sized to fully seal the 2.40m x 2.80m shuttle doorway (zero edge gaps)
  const doorRoot = new THREE.Group();
  l5MorrisDoorRoot = doorRoot;
  doorRoot.position.set(-3.55, y3 + 1.44, -87.0);
  doorRoot.userData.baseY = y3 + 1.44;
  const shDoorMat = new THREE.MeshStandardMaterial({ color: 0x2e312a, metalness: 0.52, roughness: 0.44 });
  const shFrameMat = new THREE.MeshStandardMaterial({ color: 0x171c22, metalness: 0.72, roughness: 0.34 });
  const shGlassMat = new THREE.MeshStandardMaterial({ color: 0x163442, transparent: true, opacity: 0.22, roughness: 0.08, metalness: 0.55, side: THREE.DoubleSide, depthWrite: false });
  function addShDoorPart(w, h, d, py, pz, mat) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(0, py, pz);
    m.castShadow = false;
    m.receiveShadow = true;
    doorRoot.add(m);
    return m;
  }
  // Total leaf span: 2.56m wide (z: -1.28..+1.28) x 2.88m tall (y: -1.44..+1.44), overlapping jambs & header
  addShDoorPart(0.12, 2.88, 0.78, 0, -0.89, shDoorMat);
  addShDoorPart(0.12, 2.88, 0.78, 0, 0.89, shDoorMat);
  addShDoorPart(0.12, 1.06, 1.00, -0.91, 0, shDoorMat);
  addShDoorPart(0.12, 1.04, 1.00, 0.92, 0, shDoorMat);
  // Viewport window frame (z: -0.50..+0.50, y: -0.38..+0.40 => world eye-level ~1.06..1.84m)
  addShDoorPart(0.14, 0.06, 1.04, -0.38, 0, shFrameMat);
  addShDoorPart(0.14, 0.06, 1.04, 0.40, 0, shFrameMat);
  addShDoorPart(0.14, 0.78, 0.06, 0.01, -0.50, shFrameMat);
  addShDoorPart(0.14, 0.78, 0.06, 0.01, 0.50, shFrameMat);
  for (const [cy, cz, rot] of [[-0.29, -0.41, Math.PI / 4], [-0.29, 0.41, -Math.PI / 4], [0.31, -0.41, -Math.PI / 4], [0.31, 0.41, Math.PI / 4]]) {
    const gusset = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.22), shFrameMat);
    gusset.position.set(0, cy, cz);
    gusset.rotation.x = rot;
    doorRoot.add(gusset);
  }
  addShDoorPart(0.03, 0.76, 0.98, 0.01, 0, shGlassMat);
  dressBridgeDoor(doorRoot, { icons: ['airlock', 'pressurized', 'bulkhead'] });
  narcissusGroup.add(doorRoot);
  l5MorrisMixer = null;
  l5MorrisAction = null;
  // Hide the old l4BayDoorMesh visual so only the Bridge-style shuttle door renders (keep hitbox active)
  if (l4BayDoorMesh) {
    l4BayDoorMesh.material = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
    l4BayDoorMesh.traverse((ch) => { if (ch !== l4BayDoorMesh) ch.visible = false; });
  }

  // Procedural Alien: Isolation style Narcissus escape shuttle (replaces 8.4MB spaceship_colaid1_50k.glb)
  const makeShuttleHullTex = (label) => {
    const tex = makeCanvas(512, 512, (g, w, h) => {
      let seed = 19790824;
      const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
      const bg = g.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#cfc9ba');
      bg.addColorStop(0.55, '#beb7a6');
      bg.addColorStop(1, '#9d9686');
      g.fillStyle = bg;
      g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(28,30,28,0.55)';
      g.lineWidth = 3;
      for (const py of [64, 192, 320, 448]) { g.beginPath(); g.moveTo(0, py); g.lineTo(w, py); g.stroke(); }
      for (const px of [96, 256, 416]) { g.beginPath(); g.moveTo(px, 0); g.lineTo(px, h); g.stroke(); }
      g.fillStyle = 'rgba(0,0,0,0.06)';
      g.fillRect(96, 64, 160, 128);
      g.fillRect(256, 192, 160, 128);
      g.fillStyle = '#d98a32';
      g.fillRect(0, 232, w, 34);
      g.fillStyle = '#1b1f1c';
      g.fillRect(0, 266, w, 10);
      if (label) {
        g.fillStyle = '#1e221e';
        g.font = '800 32px "Helvetica Neue", Arial, sans-serif';
        g.fillText(label, 28, 152);
        g.font = '700 16px ui-monospace, monospace';
        g.fillStyle = 'rgba(30,34,30,0.72)';
        g.fillText('WEYLAND-YUTANI CORP // EEV-180924', 28, 178);
      }
      g.fillStyle = 'rgba(25,28,25,0.45)';
      for (let x = 16; x < w; x += 28) {
        for (const py of [72, 184, 328, 440]) g.fillRect(x, py, 3, 3);
      }
      for (let i = 0; i < 1200; i++) {
        g.fillStyle = rnd() < 0.72 ? 'rgba(20,22,20,0.14)' : 'rgba(250,246,235,0.08)';
        const s = 1 + Math.floor(rnd() * 3);
        g.fillRect(Math.floor(rnd() * w), Math.floor(rnd() * h), s, s);
      }
      for (let i = 0; i < 16; i++) {
        const sx = rnd() * 480 + 16, sy = rnd() * 460;
        const sg = g.createLinearGradient(sx, sy, sx, sy + 55);
        sg.addColorStop(0, 'rgba(18,20,18,0.22)');
        sg.addColorStop(1, 'rgba(18,20,18,0)');
        g.fillStyle = sg;
        g.fillRect(sx, sy, 4 + rnd() * 8, 55);
      }
    });
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  };
  const shuttleHazardTex = makeCanvas(256, 64, (g, w, h) => {
    g.fillStyle = '#181b19'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#d98a32';
    for (let x = -32; x < w + 40; x += 36) {
      g.beginPath(); g.moveTo(x, h); g.lineTo(x + 18, h); g.lineTo(x + 42, 0); g.lineTo(x + 24, 0); g.closePath(); g.fill();
    }
  });
  shuttleHazardTex.colorSpace = THREE.SRGBColorSpace;

  const shHullMainMat = new THREE.MeshStandardMaterial({ map: makeShuttleHullTex('NARCISSUS'), roughness: 0.62, metalness: 0.28 });
  const shHullPlainMat = new THREE.MeshStandardMaterial({ map: makeShuttleHullTex(''), roughness: 0.64, metalness: 0.28 });
  const shArmorMat = new THREE.MeshStandardMaterial({ color: 0x262b28, roughness: 0.52, metalness: 0.68 });
  const shGunmetalMat = new THREE.MeshStandardMaterial({ color: 0x454c48, roughness: 0.40, metalness: 0.78 });
  const shScorchedMat = new THREE.MeshStandardMaterial({ color: 0x1a1918, roughness: 0.72, metalness: 0.62 });
  const shHazMat = new THREE.MeshStandardMaterial({ map: shuttleHazardTex, roughness: 0.54, metalness: 0.22 });
  const shCanopyMat = new THREE.MeshStandardMaterial({ color: 0x1b2d34, emissive: 0x3b2a14, emissiveIntensity: 0.45, roughness: 0.12, metalness: 0.75 });
  const shRedMat = new THREE.MeshStandardMaterial({ color: 0xff3b2d, emissive: 0xff3b2d, emissiveIntensity: 2.0, roughness: 0.2 });
  const shGreenMat = new THREE.MeshStandardMaterial({ color: 0x39d988, emissive: 0x39d988, emissiveIntensity: 1.9, roughness: 0.2 });
  const shAmberMat = new THREE.MeshStandardMaterial({ color: 0xf2a33a, emissive: 0xf2a33a, emissiveIntensity: 1.9, roughness: 0.2 });
  const shNozzleGlowMat = new THREE.MeshBasicMaterial({ color: 0xff9a38, transparent: true, opacity: 0.62 });

  const model = new THREE.Group();
  const sBox = (w, h, d, x, y, z, mat, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.castShadow = false;
    m.receiveShadow = true;
    m.frustumCulled = true;
    model.add(m);
    return m;
  };
  const sCyl = (rt, rb, h, seg, x, y, z, mat, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.castShadow = false;
    m.receiveShadow = true;
    m.frustumCulled = true;
    model.add(m);
    return m;
  };

  // Core fuselage, dorsal armor & keel ribs
  sBox(8.8, 2.75, 4.9, 0.2, 1.85, 0, shHullMainMat);
  sBox(8.1, 0.68, 3.85, -0.1, 3.45, 0, shHullPlainMat);
  sBox(6.4, 0.36, 1.65, -0.5, 3.92, 0, shArmorMat);
  for (const rx of [-3.2, -1.6, 0.0, 1.6, 3.2]) sBox(0.28, 0.48, 4.05, rx, 3.48, 0, shArmorMat);
  sBox(8.4, 0.56, 4.1, 0.0, 0.36, 0, shArmorMat);
  for (const kx of [-2.8, -0.8, 1.2, 3.0]) sBox(0.32, 0.26, 4.45, kx, 0.24, 0, shGunmetalMat);

  // Forward cockpit nose (+X)
  sBox(2.75, 2.15, 3.75, 5.55, 1.68, 0, shHullPlainMat);
  sBox(1.7, 0.48, 3.4, 5.5, 2.86, 0, shArmorMat, 0, 0, -0.28);
  sBox(1.4, 0.62, 3.55, 6.25, 0.68, 0, shGunmetalMat, 0, 0, 0.22);
  sBox(0.18, 0.24, 3.35, 6.90, 0.80, 0, shHazMat);
  sBox(0.16, 0.96, 2.95, 6.89, 1.88, 0, shCanopyMat);
  for (const mz of [-1.45, -0.52, 0.52, 1.45]) sBox(0.24, 1.08, 0.14, 6.92, 1.88, mz, shArmorMat);
  sBox(0.24, 0.14, 3.15, 6.92, 2.38, 0, shArmorMat);
  sBox(0.24, 0.14, 3.15, 6.92, 1.38, 0, shArmorMat);
  for (const lz of [-1.45, 1.45]) {
    sCyl(0.16, 0.20, 0.28, 10, 6.72, 1.02, lz, shGunmetalMat, 0, 0, Math.PI / 2);
    sCyl(0.12, 0.12, 0.08, 8, 6.86, 1.02, lz, shAmberMat, 0, 0, Math.PI / 2);
  }

  // Side docking collars & portholes
  for (const sz of [-1, 1]) {
    sCyl(1.12, 1.24, 0.52, 8, 1.2, 1.80, sz * 2.68, shArmorMat, Math.PI / 2);
    sCyl(0.86, 0.86, 0.18, 8, 1.2, 1.80, sz * 2.92, shGunmetalMat, Math.PI / 2);
    sBox(1.5, 0.18, 0.10, 1.2, 0.88, sz * 2.52, shHazMat);
    sCyl(0.28, 0.30, 0.14, 10, 3.4, 2.02, sz * 2.48, shArmorMat, Math.PI / 2);
    sCyl(0.20, 0.20, 0.16, 10, 3.4, 2.02, sz * 2.49, shCanopyMat, Math.PI / 2);
  }

  // Aft engineering spine & twin retro thruster nacelles (-X)
  sBox(3.2, 2.35, 3.85, -4.85, 1.85, 0, shArmorMat);
  sBox(2.4, 1.65, 2.9, -6.35, 1.82, 0, shGunmetalMat);
  for (const sz of [-1, 1]) {
    sBox(2.8, 0.88, 2.65, -3.55, 1.72, sz * 3.15, shHullPlainMat);
    sBox(1.8, 0.22, 2.45, -3.55, 2.22, sz * 3.15, shHazMat);
    sBox(5.4, 2.35, 2.55, -4.15, 1.75, sz * 4.25, shHullPlainMat);
    sBox(5.55, 0.34, 2.70, -4.15, 2.86, sz * 4.25, shArmorMat);
    sBox(5.55, 0.34, 2.70, -4.15, 0.64, sz * 4.25, shArmorMat);
    sBox(0.55, 1.85, 2.15, -1.35, 1.75, sz * 4.25, shGunmetalMat);
    for (const gy of [-0.55, -0.18, 0.18, 0.55]) sBox(0.22, 0.10, 1.95, -1.08, 1.75 + gy, sz * 4.25, shScorchedMat);
    for (const hx of [-5.6, -4.8, -4.0, -3.2]) sBox(0.26, 1.35, 0.16, hx, 1.75, sz * 5.56, shArmorMat);
    sCyl(1.06, 0.86, 1.35, 14, -7.15, 1.75, sz * 4.25, shScorchedMat, 0, 0, Math.PI / 2);
    sCyl(0.92, 0.92, 0.14, 14, -6.92, 1.75, sz * 4.25, shGunmetalMat, 0, 0, Math.PI / 2);
    sCyl(0.76, 0.76, 0.12, 14, -7.65, 1.75, sz * 4.25, shNozzleGlowMat, 0, 0, Math.PI / 2);
  }
  sCyl(0.58, 0.46, 0.85, 12, -7.55, 1.82, 0, shScorchedMat, 0, 0, Math.PI / 2);
  sCyl(0.40, 0.40, 0.10, 12, -7.90, 1.82, 0, shNozzleGlowMat, 0, 0, Math.PI / 2);

  // Dorsal comms mast & nav beacons
  sBox(0.85, 0.42, 0.95, 1.65, 4.26, 0, shGunmetalMat);
  sCyl(0.06, 0.08, 1.55, 8, 1.65, 5.15, 0.2, shGunmetalMat);
  sCyl(0.03, 0.05, 1.15, 8, 1.45, 4.95, -0.26, shGunmetalMat);
  sCyl(0.42, 0.18, 0.20, 10, 1.92, 4.65, 0.2, shArmorMat, 0, 0, -0.55);
  for (const [bx, by, bz, mat] of [[-4.2, 2.95, -5.58, shRedMat], [-4.2, 2.95, 5.58, shGreenMat], [1.65, 5.95, 0.20, shAmberMat], [6.45, 2.86, 0.0, shAmberMat]]) {
    const bm = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), mat);
    bm.position.set(bx, by, bz);
    model.add(bm);
  }

  // Fit identically to the old COLAID hull bounds inside the Shuttle Bay (nose along +X)
  const probe = new THREE.Group();
  probe.add(model);
  probe.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(model);
  const center = bounds.getCenter(new THREE.Vector3());
  model.position.x += -3.75 - bounds.min.x;
  model.position.y += y3 - bounds.min.y;
  model.position.z += -87.0 - center.z;
  l5ExteriorShip.add(model);
  syncShuttleShell();
}

function syncShuttleShell() {
  if (!narcissusGroup) return;
  const ang = narcissusGroup.rotation.y;
  const c = Math.cos(ang);
  const s = Math.sin(ang);
  const dx = player.pos.x - l5ShuttleOffsetX;
  const dz = player.pos.z + 87.0;
  const lx = dx * c - dz * s;
  const lz = -87.0 + (dx * s + dz * c);
  const inCab = lx > -3.7 && lx < 3.55 && lz > -90.5 && lz < -83.5;
  const doorAmt = level5Active ? l5ShuttleDoorOpen : l4BayDoorLift;
  const atOpenDoor = doorAmt > 0.35 && lx > -6.2 && lx < -2.4 && lz > -89.3 && lz < -84.7;
  const exteriorCut = !params.has('selftest') && level5Active && (
    (l5Step === 'flight' && l5FlightT < 4.5) ||
    (l5Step === 'postboom' && l5PostBoomT < 2.8)
  );
  const showCabin = !exteriorCut && (inCab || atOpenDoor);
  if (l5CabinGroup) l5CabinGroup.visible = showCabin;
  if (l5ExteriorShip) l5ExteriorShip.visible = !showCabin;
  if (l5MorrisDoorRoot) {
    l5MorrisDoorRoot.visible = !exteriorCut;
    const baseY = l5MorrisDoorRoot.userData.baseY !== undefined ? l5MorrisDoorRoot.userData.baseY : (LEVEL3_Y + 1.18);
    l5MorrisDoorRoot.position.y = baseY + clamp(doorAmt, 0, 1) * 2.95;
  }
}

function updateLevel5(dt) {
  if (!level5Active || state !== 'play') return;
  syncShuttleShell();
  if (l5SpaceLight) {
    const fromFront = l5Step === 'flight' || l5Step === 'turning' || l5Step === 'boom' || l5Step === 'postboom';
    l5SpaceLight.position.set(fromFront ? 14.5 : -8.4, LEVEL3_Y + 4.6, fromFront ? -82.6 : -80.2);
  }
  const nowSec = performance.now() * 0.001;
  const pulse = Math.sin(nowSec * 6.5) > 0;
  for (const lt of l5Lights) lt.color.setHex(pulse ? 0xff3828 : 0xff9848);
  if (player.pos.z < -89.55 && !l5LockerOpen) startLockerBreathing();
  else stopClip(lockerBreathingSnd);

  const goalOpen = (l5Step === 'bay' || l5Step === 'blown') ? 1 : 0;
  l5ShuttleDoorOpen += (goalOpen - l5ShuttleDoorOpen) * (1 - Math.exp(-dt * 8));
  if (l5ShuttleDoorMesh) l5ShuttleDoorMesh.position.y = LEVEL3_Y + 1.18 + l5ShuttleDoorOpen * 2.5;

  if (l5LockerGlbEntry) {
    const wantL5 = l5LockerOpen ? 1 : 0;
    l5LockerGlbEntry.openT += (wantL5 - l5LockerGlbEntry.openT) * (1 - Math.exp(-dt * 7.5));
    if (l5LockerGlbEntry.action && l5LockerGlbEntry.mixer) {
      l5LockerGlbEntry.action.time = clamp(l5LockerGlbEntry.openT, 0, 1) * l5LockerGlbEntry.dur;
      l5LockerGlbEntry.mixer.update(0);
    }
  }

  if (l5Step === 'flight') {
    l5FlightT += dt;
    const prevX = l5ShuttleOffsetX;
    l5ShuttleOffsetX = L5_DOCK_X + 48 * smooth(l5FlightT, 0, 4.5);
    const dx = l5ShuttleOffsetX - prevX;
    if (narcissusGroup) narcissusGroup.position.x = l5ShuttleOffsetX;
    player.pos.x += dx;
    if (l5ThrusterGroup) {
      l5ThrusterGroup.visible = l5FlightT < 4.2;
      l5ThrusterGroup.scale.set(0.85 + Math.sin(nowSec * 45) * 0.2, 1, 1);
    }
    const inFlightCut = l5FlightT < 4.5 && !params.has('selftest');
    if (scene && scene.fog) scene.fog.density = inFlightCut ? 0.0025 : 0.03;
    if (l5RipleyGroup) l5RipleyGroup.visible = inFlightCut;
    if (l5CockpitLight) l5CockpitLight.intensity = inFlightCut ? 2.4 : 0;
    if (l5SpaceLight) l5SpaceLight.intensity = inFlightCut ? 3.5 : 0;
    if (trainRumbleSnd && !trainRumbleSnd.paused) trainRumbleSnd.volume = lerp(0.75, 0.18, clamp(l5FlightT / 4.5, 0, 1));
    if (l5FlightT >= 4.5) {
      if (l5RipleyGroup) l5RipleyGroup.visible = false;
      if (l5CockpitLight) l5CockpitLight.intensity = 0;
      if (l5SpaceLight) l5SpaceLight.intensity = 0;
      if (l5ThrusterGroup) l5ThrusterGroup.visible = false;
      stopClip(trainRumbleSnd);
      l5Step = 'turning';
      l5TurnT = 0;
      l5TurnYaw0 = yaw;
      l5TurnLx0 = player.pos.x - l5ShuttleOffsetX;
      l5TurnLz0 = player.pos.z + 87.0;
      toast('SAFE DISTANCE — TURNING TO WATCH NOSTROMO!');
    }
  } else if (l5Step === 'stowaway' && l5Alien) {
    if (l5ThrusterGroup) l5ThrusterGroup.visible = false;
    l5StowawayT += dt;
    l5Alien.jaw.rotation.x = -0.25 - Math.abs(Math.sin(nowSec * 2.4)) * 0.25;
    l5Alien.mawLight.intensity = 0.55 + Math.sin(nowSec * 3.0) * 0.2;
    for (const d of l5Alien.drool) {
      d.mesh.visible = true;
      if (d.kind === 'strand') {
        const stretch = 0.65 + 0.55 * Math.abs(Math.sin(nowSec * 2.5 + d.phase));
        d.mesh.scale.set(1, stretch, 1);
        d.mesh.position.set(d.x, d.y0 - 0.11 * stretch, d.z);
      } else {
        const fall = (nowSec * 0.85 + d.phase) % 1;
        d.mesh.position.set(d.x, d.y0 - fall * 0.65, d.z - fall * 0.08);
      }
    }
    if (l5StowawayT > 5.5) {
      const playerHidden = player.pos.z < -89.55 && !l5LockerOpen;
      if (playerHidden) {
        const patrolX = 0.8 + Math.sin(nowSec * 0.45) * 1.4;
        const patrolZ = -86.6 + Math.cos(nowSec * 0.35) * 1.1;
        const dx = patrolX - l5Alien.root.position.x;
        const dz = patrolZ - l5Alien.root.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.05) {
          const nx = dx / dist;
          const nz = dz / dist;
          const stepDist = Math.min(dist, 0.65 * dt);
          l5Alien.root.position.x += nx * stepDist;
          l5Alien.root.position.z += nz * stepDist;
          l5Alien.root.position.y = LEVEL3_Y + Math.abs(Math.sin(nowSec * 5)) * 0.03;
          l5Alien.root.rotation.y = lerpAngle(l5Alien.root.rotation.y, yawForForward(new THREE.Vector3(nx, 0, nz)), 1 - Math.exp(-dt * 6));
        }
      } else {
        const localPlayerX = player.pos.x - l5ShuttleOffsetX;
        const dx = localPlayerX - l5Alien.root.position.x;
        const dz = player.pos.z - l5Alien.root.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.05) {
          const nx = dx / dist;
          const nz = dz / dist;
          const stepDist = Math.min(dist, 0.58 * dt);
          l5Alien.root.position.x += nx * stepDist;
          l5Alien.root.position.z += nz * stepDist;
          l5Alien.root.position.y = LEVEL3_Y + Math.abs(Math.sin(nowSec * 6)) * 0.04;
          l5Alien.root.rotation.y = lerpAngle(l5Alien.root.rotation.y, yawForForward(new THREE.Vector3(nx, 0, nz)), 1 - Math.exp(-dt * 8));
          l5AlienStepT -= dt;
          if (l5AlienStepT <= 0) {
            l5AlienStepT = 0.68;
            playGiantFootsteps(l5Alien.root.getWorldPosition(new THREE.Vector3()));
          }
        }
        if (dist < 0.72) startAlienDeath(l5Alien);
        l5ScreechT -= dt;
        if (!shot && !params.has('selftest') && l5ScreechT <= 0) {
          playAlienMix(true);
          l5ScreechT = 3.6 + Math.random() * 1.4;
        }
      }
    }
    l5Alien.root.updateMatrixWorld(true);
    for (const eye of l5Alien.eyes) {
      eye.getWorldPosition(eyeWorld);
      eyeAway.copy(eyeWorld).multiplyScalar(2).sub(camera.position);
      eye.lookAt(eyeAway);
    }
  } else if (l5Step === 'blown' && l5Alien && l5Alien.root.visible) {
    l5BlowT += dt;
    if (l5RipleyGroup) l5RipleyGroup.visible = false;
    if (l5CockpitLight) l5CockpitLight.intensity = 0;
    if (l5SpaceLight) l5SpaceLight.intensity = 0;
    if (scene && scene.fog) scene.fog.density = 0.03;
    l5ScreechT -= dt;
    if (!shot && !params.has('selftest') && l5ScreechT <= 0) {
      playAlienMix(true);
      l5ScreechT = 3.2 + Math.random() * 1.2;
    }
    if (l5BlowT < 0.55) {
      l5Alien.root.position.x = lerp(l5Alien.root.position.x, -5.8, 1 - Math.exp(-dt * 7));
      l5Alien.root.position.z = lerp(l5Alien.root.position.z, -87.0, 1 - Math.exp(-dt * 5));
    } else {
      l5Alien.root.position.x = -5.8 + Math.sin(nowSec * 2.1) * 0.25;
      l5Alien.root.position.z = -87.0 + Math.cos(nowSec * 1.7) * 0.45;
    }
    l5Alien.root.position.y = LEVEL3_Y + 0.55 + Math.sin(nowSec * 3.0) * 0.18;
    l5Alien.root.rotation.x += 2.2 * dt;
    l5Alien.root.rotation.z += 1.6 * dt;
  } else if (l5Step === 'launching') {
    if (l5RipleyGroup) l5RipleyGroup.visible = false;
    if (l5CockpitLight) l5CockpitLight.intensity = 0;
    if (l5SpaceLight) l5SpaceLight.intensity = 0;
    if (scene && scene.fog) scene.fog.density = 0.03;
    l5LaunchT += dt;
    l5ShuttleOffsetX += 14 * dt;
    if (narcissusGroup) narcissusGroup.position.x = l5ShuttleOffsetX;
    player.pos.x += 14 * dt;
    if (l5ThrusterGroup) {
      l5ThrusterGroup.visible = true;
      l5ThrusterGroup.scale.set(1.0 + Math.sin(nowSec * 55) * 0.28, 1, 1);
      if (l5ThrusterLight) l5ThrusterLight.intensity = 4.0 + Math.sin(nowSec * 60) * 1.5;
    }
    if (l5Alien && l5Alien.root.visible) {
      l5Alien.mawLight.intensity = 3.5;
      l5Alien.jaw.rotation.x = -0.95;
      l5Alien.root.rotation.x += 8.5 * dt;
      l5Alien.root.rotation.z += 6.2 * dt;
      if (l5LaunchT > 0.7) {
        l5Alien.root.position.x -= 8.5 * dt;
        const sc = Math.max(0.15, 1 - (l5LaunchT - 0.7) * 0.35);
        l5Alien.root.scale.set(sc, sc, sc);
      }
      if (l5LaunchT < 3.2) {
        l5ScreechT -= dt;
        if (!shot && !params.has('selftest') && l5ScreechT <= 0) {
          playAlienMix(true);
          l5ScreechT = 2.4;
        }
      } else {
        l5Alien.root.visible = false;
        stopClip(alienSnd);
      }
    }
    if (trainRumbleSnd && !trainRumbleSnd.paused) trainRumbleSnd.volume = 0.9;
    if (l5LaunchT >= 3.6) {
      if (l5ThrusterGroup) l5ThrusterGroup.visible = false;
      if (l5Alien) l5Alien.root.visible = false;
      if (l5SpaceLight) l5SpaceLight.intensity = 0;
      if (scene && scene.fog) scene.fog.density = 0.03;
      stopClip(fireBurningSnd);
      stopClip(trainRumbleSnd);
      roll = 0;
      l5Step = 'hypersleep';
      player.pos.set(l5ShuttleOffsetX - 0.45, LEVEL3_Y + EYE, -86.6);
      yaw = yawForForward(new THREE.Vector3(0, 0, 1));
      pitch = -0.15;
      toast('ALIEN TOASTED — ENTER HYPERSLEEP POD!');
    }
  } else if (l5Step === 'turning') {
    if (scene && scene.fog) scene.fog.density = 0.0025;
    l5TurnT += dt;
    const u = smooth(l5TurnT, 0, 2.4);
    const ang = Math.PI * u;
    if (narcissusGroup) {
      narcissusGroup.rotation.y = ang;
      narcissusGroup.position.set(l5ShuttleOffsetX + 87 * Math.sin(ang), 0, 87 * Math.cos(ang) - 87);
    }
    const lx = lerp(l5TurnLx0, 1.6, u);
    const lz = lerp(l5TurnLz0, 0.0, u);
    player.pos.x = l5ShuttleOffsetX + lx * Math.cos(ang) + lz * Math.sin(ang);
    player.pos.z = -87.0 + (-lx * Math.sin(ang) + lz * Math.cos(ang));
    yaw = lerpAngle(l5TurnYaw0, Math.PI / 2, u);
    pitch = lerp(pitch, -0.02, 1 - Math.exp(-dt * 4));
    if (l5TurnT >= 2.4) {
      l5Step = 'boom';
      l5BoomT = 0;
      if (nostromoBoomGroup) { nostromoBoomGroup.visible = false; nostromoBoomGroup.scale.setScalar(0.5); }
      if (nostromoBoomLight) nostromoBoomLight.intensity = 0;
      toast('USCSS NOSTROMO — SELF-DESTRUCT IMMINENT...');
    }
  } else if (l5Step === 'boom') {
    if (scene && scene.fog) scene.fog.density = 0.0025;
    l5BoomT += dt;
    if (l5BoomT >= 2.0) {
      const bt = l5BoomT - 2.0;
      if (nostromoBoomGroup && !nostromoBoomGroup.visible) {
        nostromoBoomGroup.visible = true;
        playMassiveExplosion();
        noiseBurst(2.2, 0.72, 130);
        blip(36, 1.8, 'sine', 0.35);
        toast('USCSS NOSTROMO DETONATING!');
      }
      if (bt > 1.8 && nostromoShipGroup) nostromoShipGroup.visible = false;
      if (nostromoBoomGroup) {
        const sc = 0.5 + bt * 2.2;
        nostromoBoomGroup.scale.setScalar(sc);
        if (nostromoShockwave) nostromoShockwave.scale.setScalar(1 + bt * 0.9);
      }
      if (nostromoBoomLight) nostromoBoomLight.intensity = Math.max(0, 18 * (1 - bt / 5.5));
      roll = Math.sin(bt * 22) * 0.024 * Math.max(0, 1 - bt / 3.2);
    }
    if (l5BoomT >= 6.8) {
      roll = 0;
      if (narcissusGroup) {
        narcissusGroup.rotation.y = 0;
        narcissusGroup.position.set(l5ShuttleOffsetX, 0, 0);
      }
      l5Step = 'postboom';
      l5PostBoomT = 0;
      toast('NOSTROMO DESTROYED — DRIFTING IN DEEP SPACE...');
    }
  } else if (l5Step === 'postboom') {
    l5PostBoomT += dt;
    const inPostCut = l5PostBoomT < 2.8 && !params.has('selftest');
    if (scene && scene.fog) scene.fog.density = inPostCut ? 0.0025 : 0.03;
    if (l5RipleyGroup) l5RipleyGroup.visible = inPostCut;
    if (l5CockpitLight) l5CockpitLight.intensity = inPostCut ? 2.4 : 0;
    if (l5SpaceLight) l5SpaceLight.intensity = inPostCut ? 3.5 : 0;
    if (l5PostBoomT >= 2.8) {
      if (scene && scene.fog) scene.fog.density = 0.03;
      if (l5RipleyGroup) l5RipleyGroup.visible = false;
      if (l5CockpitLight) l5CockpitLight.intensity = 0;
      if (l5SpaceLight) l5SpaceLight.intensity = 0;
      player.pos.set(l5ShuttleOffsetX + 1.4, LEVEL3_Y + EYE, -87.0);
      yaw = yawForForward(new THREE.Vector3(-1, 0, 0));
      pitch = 0;
      l5Step = 'stowaway';
      l5StowawayT = 0;
      l5ScreechT = 3.8;
      if (l5ConsoleScreen && l5ConsoleStowawayTex) {
        setEmissiveMap(l5ConsoleScreen.material, l5ConsoleStowawayTex);
      }
      if (l5Alien) {
        l5Alien.root.visible = true;
        l5Alien.root.scale.set(1, 1, 1);
        l5Alien.root.position.set(-2.9, LEVEL3_Y, -89.1);
        l5Alien.root.rotation.set(0, yawForForward(new THREE.Vector3(1, 0, 0.4)), 0);
      }
      screech();
      if (!shot && !params.has('selftest')) playAlienMix(true);
      toast('STOWAWAY DETECTED — HIDE IN LOCKER OR BLOW AIRLOCK!');
    }
  }
}

function setLevel3Power(on) {
  for (const lt of l3Lights) lt.intensity = on ? 1.25 : 0.0;
  if (l3CyanGlowMat) l3CyanGlowMat.emissiveIntensity = on ? 1.25 : 0.0;
  if (l3BoardMat) l3BoardMat.emissiveIntensity = on ? 1.05 : 0.04;
  if (l3AlienLight) l3AlienLight.intensity = on ? 1.15 : 0.0;
  if (l3JoeLight && l3JoeState === 'inactive') l3JoeLight.intensity = on ? 0.65 : 0.08;
  if (level3Active && !level4Active && globalHemiLight) globalHemiLight.intensity = on ? 0.22 : 0.015;
}

function interactL3Generator() {
  if (!level3Active || l3GenDone) return;
  l3GenProgress = Math.min(1.0, l3GenProgress + 0.34);
  const crankGain = 0.45 + l3GenProgress * 0.45;
  noiseBurst(0.36, crankGain, 360 + l3GenProgress * 240);
  blip(220 + l3GenProgress * 260, 0.18, 'sawtooth', 0.16 + l3GenProgress * 0.14);
  blip(75 + l3GenProgress * 45, 0.16, 'square', 0.14 + l3GenProgress * 0.10);
  if (l3GenProgress >= 1.0) {
    l3GenDone = true;
    if (l3GenLever) l3GenLever.rotation.x = 0.55;
    if (l3GenPanelMat && l3GenReadyTex) { setEmissiveMap(l3GenPanelMat, l3GenReadyTex); }
    if (l3GenLight) { l3GenLight.color.setHex(0x39ff88); l3GenLight.intensity = 1.6; }
    if (l3GenBeaconMat) l3GenBeaconMat.emissive.setHex(0x39ff88);
    setLevel3Power(true);
    playGenPowerUp();
    scoreBlip();
    hydraulic();
    toast('STATION POWER RESTORED — TRAIN INBOUND!');
  } else {
    toast('CRANKING GENERATOR ' + Math.round(l3GenProgress * 100) + '% — PRESS E AGAIN!');
  }
}

function interactL3WorkingJoe() {
  if (l3JoeState !== 'inactive') return;
  l3JoeState = 'waking';
  l3JoeT = 0;
  playSharpButton();
  hydraulic();
  blip(660, 0.14, 'square', 0.08);
  playWorkingJoeLine();
  if (l3JoeCaseLedMat) l3JoeCaseLedMat.emissive.setHex(0x4ef0ff);
  if (l3JoeLight) { l3JoeLight.color.setHex(0x9ef6ff); l3JoeLight.intensity = 1.65; }
  if (l3JoeEyeMat) l3JoeEyeMat.emissiveIntensity = 1.8;
  toast('WORKING JOE: "SEEGSON SYNTHETIC ONLINE. DIAGNOSING TRANSIT FAULT..."');
}

function interactL3MaintLocker() {
  if (!level3Active || l3MaintOpen) return;
  l3MaintOpen = true;
  if (l3MaintDoor) l3MaintDoor.rotation.y = -1.65;
  hydraulic();
  playDoorSound();
  toast(l3HasFuse ? 'MAINTENANCE LOCKER OPEN' : 'MAINTENANCE LOCKER OPENED — GRAB THE SPARE FUSE!');
}

function interactL3FusePickup() {
  if (!level3Active || l3HasFuse) return;
  if (!l3MaintOpen) interactL3MaintLocker();
  l3HasFuse = true;
  if (l3FusePickup) l3FusePickup.visible = false;
  scoreBlip();
  toast('SPARE HIGH-VOLTAGE FUSE ACQUIRED — INSERT AT MAIN FUSE BOX!');
}

function interactL3FuseBox() {
  if (!level3Active) return;
  if (l3TrainStep === 'fuse_blown') {
    if (!l3HasFuse) {
      deny();
      toast('MAIN FUSE BLOWN! GRAB A SPARE FUSE FROM THE MAINTENANCE LOCKER!');
      return;
    }
    l3FuseReplaced = true;
    l3TrainStep = 'released';
    if (l3FuseBoxScreenMat && l3FuseOkTex) { setEmissiveMap(l3FuseBoxScreenMat, l3FuseOkTex); }
    if (l3FuseBoxLedMat) l3FuseBoxLedMat.emissive.setHex(0x39ff88);
    if (l3ConsoleScreen && l3ConsoleReadyTex) { setEmissiveMap(l3ConsoleScreen.material, l3ConsoleReadyTex); }
    playTrainIronLever();
    scoreBlip();
    hydraulic();
    toast('TRACTION POWER RESTORED! BOARD THE TRAIN & OVERRIDE CAB!');
  } else if (l3TrainStep === 'released' || l3TrainStep === 'departing') {
    toast('MAIN TRACTION FUSE IS ONLINE');
  } else {
    toast('MAIN FUSE BOX — CLEAR BRAKE INTERLOCK FIRST');
  }
}

function interactL3Console() {
  if (trainState !== 'arrived') return;
  if (l3TrainStep === 'locked' || l3TrainStep === 'inspected') {
    playSharpButton();
    deny();
    toast('COLLISION LOCK — ACTIVATE WORKING JOE IN GLASS CASE');
  } else if (l3TrainStep === 'fuse_blown') {
    playSharpButton();
    deny();
    toast('TRACTION POWER DEAD — REPLACE BLOWN FUSE ON PLATFORM');
  } else if (l3TrainStep === 'released') {
    playSharpButton();
    hydraulic();
    playDoorSound();
    playTrainHorn();
    startTrainRumble();
    l3TrainStep = 'departing';
    l3DepartT = 0;
    if (l3ConsoleScreen && l3ConsoleDepartTex) {
      setEmissiveMap(l3ConsoleScreen.material, l3ConsoleDepartTex);
    }
    toast('OVERRIDE ACTIVE — DOORS CLOSING');
  }
}

function interactL3BrakeLever() {
  if (trainState !== 'arrived') return;
  if (l3TrainStep !== 'released' && l3TrainStep !== 'departing' && l3TrainStep !== 'arrived4') {
    deny();
    toast('ONLY WORKING JOE CAN CLEAR THE COLLISION LOCK');
  }
}

function spawnL3SmushFX(y3) {
  const parent = level3Group || scene;
  const ox = -34.1;
  const oy = y3 - 0.1;
  const oz = 22.8;
  const acidMat = new THREE.MeshStandardMaterial({
    color: 0x39ff4a, emissive: 0x28d638, emissiveIntensity: 1.35, roughness: 0.15, transparent: true, opacity: 0.92
  });

  // Green acid blood droplets bursting outward & splatting on landing
  for (let i = 0; i < 28; i++) {
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.045 + (i % 3) * 0.02, 8, 6), acidMat);
    drop.position.set(ox + (Math.random() - 0.5) * 0.35, oy + 0.1 + Math.random() * 0.4, oz + (Math.random() - 0.5) * 0.35);
    parent.add(drop);
    l3BloodDrops.push({
      mesh: drop,
      vx: 1.5 + Math.random() * 6.0 - (i % 4 === 0 ? 5.0 : 0),
      vy: 2.2 + Math.random() * 4.8,
      vz: -1.5 - Math.random() * 6.0 + (Math.random() * 3.0),
      splatted: false
    });
  }

  // Impact smoke & acid mist clouds
  for (let i = 0; i < 20; i++) {
    const isGreen = i % 3 === 0;
    const sMat = new THREE.MeshStandardMaterial({
      color: isGreen ? 0x3b6642 : 0x262b30,
      emissive: isGreen ? 0x16381a : 0x0a0c0e,
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: 0.65,
      roughness: 0.95,
      depthWrite: false
    });
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.32 + (i % 4) * 0.14, 10, 8), sMat);
    puff.position.set(ox + (Math.random() - 0.5) * 0.8, oy + 0.1 + Math.random() * 0.5, oz + (Math.random() - 0.5) * 0.8);
    parent.add(puff);
    l3SmokePuffs.push({
      mesh: puff,
      mat: sMat,
      vx: (Math.random() - 0.3) * 2.4,
      vy: 1.1 + Math.random() * 1.8,
      vz: -1.5 - Math.random() * 3.0,
      age: 0,
      life: 1.8 + Math.random() * 1.0
    });
  }
}

function playL3IntercomAdOnce() {
  if (l3AdPlayed || shot || params.has('selftest')) return;
  l3AdPlayed = true;
  if (!survAdSnd) {
    survAdSnd = new Audio('assets/audio/intercom%20seegson%20advertisement.mp3');
    survAdSnd.volume = 0.45;
  }
  survAdSnd.currentTime = 0;
  survAdSnd.play().catch(() => {});
}

function enterLevel3() {
  if (level3Active) return;
  if (level2Group) level2Group.visible = false;
  if (elevGroup) elevGroup.visible = false;
  if (level3Group) level3Group.visible = true;
  level3Active = true;
  state = 'play';
  player.pos.y = LEVEL3_Y + EYE;
  if (l2JonesyGroup && !survivorActive) {
    l2JonesyState = 'follow';
    l2JonesyGroup.visible = true;
    l2JonesyGroup.position.set(player.pos.x + 1.25, LEVEL3_Y, player.pos.z);
  }
  stopClip(elevatorSnd);
  stopClip(facehuggerThrillSnd);
  if (alertLoop) alertLoop.volume = 0.45;
  resetLevel3Train();
  l3AdPlayed = false;
  playL3IntercomAdOnce();
  hydraulic();
  toast('LEVEL 3 — POWER OUT! FIND THE EMERGENCY-LIT GENERATOR');
}

function updateLevel3(dt) {
  if (!level3Active || state !== 'play') return;
  if (l3AlienState === 'escaped') {
    l3ImpactT += dt;
    if (l3Alien && l3Alien.root && l3Alien.root.visible) {
      const turnU = clamp(l3ImpactT / 0.25, 0, 1);
      const runU = clamp((l3ImpactT - 0.15) / 1.45, 0, 1);
      const startYaw = yawForForward(new THREE.Vector3(1, 0, 0));
      const runYaw = yawForForward(new THREE.Vector3(-0.08, 0, -1));
      let dYaw = runYaw - startYaw;
      while (dYaw > Math.PI) dYaw -= Math.PI * 2;
      while (dYaw < -Math.PI) dYaw += Math.PI * 2;
      l3Alien.root.position.set(
        lerp(-36.6, -37.7, runU),
        LEVEL3_Y + (runU > 0 ? Math.abs(Math.sin(l3ImpactT * 14)) * 0.06 : 0),
        lerp(22.8, 9.0, runU)
      );
      l3Alien.root.rotation.set(
        runU > 0 ? -0.15 : 0,
        startYaw + dYaw * turnU,
        runU > 0 ? Math.sin(l3ImpactT * 16) * 0.06 : 0
      );
      if (runU >= 1) l3Alien.root.visible = false;
    }
  }
  if (l3Alien && l3AlienState !== 'escaped') {
    l3Alien.root.updateMatrixWorld(true);
    for (const eye of l3Alien.eyes) {
      eye.getWorldPosition(eyeWorld);
      eyeAway.copy(eyeWorld).multiplyScalar(2).sub(camera.position);
      eye.lookAt(eyeAway);
    }
    if (l3GenDone && !l3AlienTalked && player.pos.x < -20.5) {
      const camDir = new THREE.Vector3();
      camera.getWorldDirection(camDir);
      const toAlien = new THREE.Vector3(
        l3Alien.root.position.x - camera.position.x,
        l3Alien.root.position.y + 1.4 - camera.position.y,
        l3Alien.root.position.z - camera.position.z
      ).normalize();
      if (camDir.dot(toAlien) > 0.45) {
        l3AlienTalked = true;
        if (!shot && !params.has('selftest')) playAlienMix(true);
      }
    }
    if (l3AlienTalked && alienSnd && !alienSnd.paused) {
      l3Alien.jaw.rotation.x = -0.22 - Math.abs(Math.sin(performance.now() * 0.018)) * 0.35;
    } else {
      l3Alien.jaw.rotation.x = 0;
    }
  }
  const glassTarget = l3JoeState === 'inactive' ? 0 : 1;
  l3JoeGlassOpen += (glassTarget - l3JoeGlassOpen) * (1 - Math.exp(-dt * 5));
  if (l3JoeGlassDoor) l3JoeGlassDoor.position.y = LEVEL3_Y + 1.24 + l3JoeGlassOpen * 2.05;
  if (l3JoeState === 'waking') {
    l3JoeT += dt;
    if (l3JoeHead) l3JoeHead.rotation.x = lerp(0.22, 0, smooth(l3JoeT, 0, 0.9));
    if (l3JoeT >= 1.2) {
      l3JoeState = 'walking';
      l3JoeT = 0;
    }
  } else if (l3JoeState === 'walking') {
    l3JoeT += dt;
    const wps = [[-28.0, 28.05], [-28.0, 26.2], [-30.9, 19.4], [-31.1, 18.65]];
    const dur = 6.5;
    const u = clamp(l3JoeT / dur, 0, 1);
    const cu = u * (wps.length - 1);
    const wi = Math.min(wps.length - 2, Math.floor(cu));
    const wf = cu - wi;
    const jx = lerp(wps[wi][0], wps[wi + 1][0], wf);
    const jz = lerp(wps[wi][1], wps[wi + 1][1], wf);
    const jy = LEVEL3_Y + (u < 0.12 ? lerp(0.22, 0, u / 0.12) : 0);
    const dx = wps[wi + 1][0] - wps[wi][0], dz = wps[wi + 1][1] - wps[wi][1];
    if (l3JoeGroup) {
      l3JoeGroup.position.set(jx, jy, jz);
      if (Math.hypot(dx, dz) > 0.001) l3JoeGroup.rotation.y = yawForForward(new THREE.Vector3(dx, 0, dz));
    }
    const sw = Math.sin(l3JoeT * 5.5) * 0.45;
    if (l3JoeLegL) l3JoeLegL.rotation.x = sw;
    if (l3JoeLegR) l3JoeLegR.rotation.x = -sw;
    if (l3JoeArmL) l3JoeArmL.rotation.x = -sw * 0.7;
    if (l3JoeArmR) l3JoeArmR.rotation.x = sw * 0.7;
    if (u >= 1) {
      l3JoeState = 'repairing';
      l3JoeT = 0;
      l3JoeSparkT = 0;
      if (l3JoeGroup) {
        l3JoeGroup.position.set(-31.1, LEVEL3_Y, 18.65);
        l3JoeGroup.rotation.y = yawForForward(new THREE.Vector3(-1, 0, 0));
      }
      if (l3JoeLegL) l3JoeLegL.rotation.x = 0;
      if (l3JoeLegR) l3JoeLegR.rotation.x = 0;
      if (l3JoeLight) { l3JoeLight.position.set(-31.3, LEVEL3_Y + 1.4, 18.6); l3JoeLight.color.setHex(0x4ef0ff); }
      blip(980, 0.14, 'sawtooth', 0.12);
      blip(420, 0.18, 'square', 0.10);
      noiseBurst(0.28, 0.28, 2200);
      playWorkingJoeLine();
      toast('WORKING JOE: "HIGH VOLTAGE SURGE! CONTINUING MAINTENANCE..."');
    }
  } else if (l3JoeState === 'repairing') {
    const prevJoeT = l3JoeT;
    l3JoeT += dt;
    l3JoeSparkT -= dt;
    const flk = Math.sin(performance.now() * 0.045) > 0;
    if (l3JoeEyeMat) {
      l3JoeEyeMat.emissive.setHex(flk ? 0x4ef0ff : 0x111111);
      l3JoeEyeMat.emissiveIntensity = flk ? 2.8 : 0.0;
    }
    if (l3JoeLight) l3JoeLight.intensity = flk ? 3.2 : 0.4;
    if (l3JoeGroup) {
      l3JoeGroup.rotation.x = 0.18 + Math.sin(l3JoeT * 46) * 0.07;
      l3JoeGroup.rotation.z = Math.sin(l3JoeT * 38) * 0.06;
    }
    if (l3JoeHead) l3JoeHead.rotation.z = Math.sin(l3JoeT * 52) * 0.14;
    if (l3JoeArmL) l3JoeArmL.rotation.x = 1.05 + Math.sin(l3JoeT * 36) * 0.14;
    if (l3JoeArmR) l3JoeArmR.rotation.x = 1.05 - Math.sin(l3JoeT * 36) * 0.14;
    if (l3JoeSparkT <= 0) {
      l3JoeSparkT = 0.45;
      spawnVentSteamCue(-31.65, LEVEL3_Y + 0.9, 18.6);
      blip(860 + Math.random() * 240, 0.09, 'sawtooth', 0.09);
      noiseBurst(0.16, 0.22, 1800);
    }
    if (prevJoeT < 1.5 && l3JoeT >= 1.5) {
      playTrainIronLever();
      if (l3BrakeLeverArm) l3BrakeLeverArm.rotation.x = -0.65;
    }
    if (l3JoeT >= 2.2 && trainState === 'arrived') {
      l3JoeState = 'done';
      l3JoeT = 0;
      if (l3JoeGroup) {
        l3JoeGroup.position.set(-30.85, LEVEL3_Y + 0.14, 18.65);
        l3JoeGroup.rotation.set(Math.PI / 2, yawForForward(new THREE.Vector3(-1, 0, 0)), -0.12);
        l3JoeGroup.updateMatrixWorld(true);
        const chestPos = l3JoeGroup.localToWorld(new THREE.Vector3(0, 1.15, 0));
        if (l3JoeLight) { l3JoeLight.position.set(chestPos.x, chestPos.y + 0.45, chestPos.z); l3JoeLight.color.setHex(0xff6a1a); l3JoeLight.intensity = 2.1; }
        spawnVentSteamCue(chestPos.x, chestPos.y + 0.2, chestPos.z);
      }
      if (l3BrakeLight) l3BrakeLight.material.emissive.setHex(0x39ff88);
      if (l3FuseBoxScreenMat && l3FuseBlownTex) {
        setEmissiveMap(l3FuseBoxScreenMat, l3FuseBlownTex);
      }
      if (l3FuseBoxLedMat) l3FuseBoxLedMat.emissive.setHex(0xff3830);
      spawnVentSteamCue(-28.0, LEVEL3_Y + 1.32, 17.15);
      if (l3ConsoleScreen && l3ConsoleFuseTex) {
        setEmissiveMap(l3ConsoleScreen.material, l3ConsoleFuseTex);
      }
      l3TrainStep = 'fuse_blown';
      hydraulic();
      playDoorSound();
      toast('BRAKE RELEASED — BUT JOE TRIPPED THE MAIN FUSE! FIND A SPARE FUSE!');
    }
  } else if (l3JoeState === 'done') {
    l3JoeT += dt;
    if (l3JoeGroup) emitJoeFireAndSmoke(l3JoeGroup.position, dt, l3JoeGroup);
    if (l3JoeLight) l3JoeLight.intensity = 1.5 + Math.sin(l3JoeT * 22) * 0.55;
    if (l3JoeT < 4.0) {
      const decay = 1 - l3JoeT / 4.0;
      const flk = Math.sin(performance.now() * 0.045) > 0;
      if (l3JoeEyeMat) {
        l3JoeEyeMat.emissive.setHex(flk ? 0x4ef0ff : 0x111111);
        l3JoeEyeMat.emissiveIntensity = flk ? 2.2 * decay : 0.0;
      }
      if (l3JoeGroup) {
        l3JoeGroup.rotation.x = Math.PI / 2 + Math.sin(l3JoeT * 46) * 0.055 * decay;
        l3JoeGroup.rotation.z = -0.12 + Math.sin(l3JoeT * 38) * 0.07 * decay;
      }
      if (l3JoeHead) l3JoeHead.rotation.z = Math.sin(l3JoeT * 54) * 0.15 * decay;
      if (l3JoeArmL) l3JoeArmL.rotation.x = 0.35 + Math.sin(l3JoeT * 40) * 0.18 * decay;
      if (l3JoeArmR) l3JoeArmR.rotation.x = 0.25 - Math.sin(l3JoeT * 40) * 0.18 * decay;
    } else {
      if (l3JoeEyeMat) l3JoeEyeMat.emissiveIntensity = 0.0;
      if (l3JoeGroup) { l3JoeGroup.rotation.x = Math.PI / 2; l3JoeGroup.rotation.z = -0.12; }
      if (l3JoeHead) l3JoeHead.rotation.z = 0;
    }
  }
  if (l3GenLight && !l3GenDone) {
    const p = 0.65 + 0.35 * Math.sin(performance.now() * 0.007);
    l3GenLight.intensity = 2.4 + 1.2 * p;
    if (l3GenBeaconMat) l3GenBeaconMat.emissiveIntensity = 0.8 + 1.4 * p;
  }
  if (trainState === 'waiting') {
    if (l3GenDone) {
      trainWaitT += dt;
      if (player.pos.x < -21.2 || trainWaitT >= 1.2) {
        trainState = 'approaching';
      trainT = 0;
      trainHornPlayed = false;
      playDistantTrainHorn();
      startTrainRumble();
        toast('TRAIN APPROACHING');
      }
    }
  } else if (trainState === 'approaching') {
    trainT += dt;
    const u = clamp(trainT / TRAIN_APPROACH_DUR, 0, 1);
    const ease = 1 - Math.pow(1 - u, 2.5);
    trainOffsetZ = TRAIN_START_Z * (1 - ease);
    if (subwayGroup) subwayGroup.position.z = trainOffsetZ;
    if (trainRumbleSnd && !trainRumbleSnd.paused) {
      trainRumbleSnd.volume = lerp(0.25, 0.95, ease);
    }
    if (!trainHornPlayed && trainOffsetZ <= 18) {
      trainHornPlayed = true;
      playTrainHorn();
    }
    if (l3Alien && l3AlienState === 'ledge' && trainT >= 1.0) {
      l3AlienState = 'lunging';
      l3AlienFallT = 0;
      screech();
    } else if (l3Alien && l3AlienState === 'lunging') {
      l3AlienFallT += dt;
      const fu = clamp(l3AlienFallT / 0.45, 0, 1);
      l3Alien.root.position.x = lerp(-37.4, -36.6, fu);
      l3Alien.root.position.y = LEVEL3_Y + Math.sin(fu * Math.PI) * 0.25;
    }
    if (l3Alien && (l3AlienState === 'ledge' || l3AlienState === 'lunging') && 17.2 + trainOffsetZ <= 31.0) {
      l3AlienState = 'escaped';
      l3ImpactT = 0;
      l3Alien.root.position.set(-36.6, LEVEL3_Y, 22.8);
      l3Alien.root.scale.set(1, 1, 1);
      stopClip(alienSnd);
      screech();
      playAlienHiss();
      toast('THE XENOMORPH TURNED AND FLED INTO THE DARK TUNNEL!');
    }
    if (u >= 1) {
      trainState = 'arrived';
      trainOffsetZ = 0;
      if (subwayGroup) subwayGroup.position.z = 0;
      stopClip(trainRumbleSnd);
      hydraulic();
      playDoorSound();
      toast('TRANSIT FAULT — ACTIVATE WORKING JOE IN GLASS CASE TO FIX TRAIN');
    }
  } else if (trainState === 'arrived') {
    if (l3TrainStep === 'departing') {
      l3DepartT += dt;
      subwayDoorOpen = Math.max(0, subwayDoorOpen - dt * 1.8);
      if (subwayDoorL) subwayDoorL.position.z = 22.2 - subwayDoorOpen * 1.15;
      if (subwayDoorR) subwayDoorR.position.z = 23.4 + subwayDoorOpen * 1.15;
      if (l3DepartT >= 0.75) {
        const moveU = clamp((l3DepartT - 0.75) / TRAIN_DEPART_DUR, 0, 1);
        const ease = moveU < 0.5 ? 2 * moveU * moveU : 1 - Math.pow(-2 * moveU + 2, 2) / 2;
        const prevZ = trainOffsetZ;
        trainOffsetZ = TRAIN_DEST_Z * ease;
        const dz = trainOffsetZ - prevZ;
        if (subwayGroup) subwayGroup.position.z = trainOffsetZ;
        player.pos.z += dz;
        if (trainRumbleSnd && !trainRumbleSnd.paused) {
          trainRumbleSnd.volume = moveU < 0.8 ? lerp(0.45, 0.95, moveU / 0.8) : lerp(0.95, 0.2, (moveU - 0.8) / 0.2);
        }
        if (moveU >= 1) {
          document.getElementById('redflash').style.opacity = '0';
          l3TrainStep = 'arrived4';
          level4Active = true;
          stopClip(trainRumbleSnd);
          hydraulic();
          playDoorSound();
          toast('LEVEL 4 — MU-TH-UR 6000 MAINFRAME');
        }
      }
    } else if (l3TrainStep === 'arrived4') {
      subwayDoorOpen = Math.min(1, subwayDoorOpen + dt * 1.4);
      if (subwayDoorL) subwayDoorL.position.z = 22.2 - subwayDoorOpen * 1.15;
      if (subwayDoorR) subwayDoorR.position.z = 23.4 + subwayDoorOpen * 1.15;
      const nowSec = performance.now() * 0.001;
      if (l4WallBlinkMat) {
        l4WallBlinkMat.emissiveIntensity = 0.65 + 0.35 * Math.sin(nowSec * 7.5);
      }
      if (level4Active && l4FlamethrowerPickup && l4FlamethrowerPickup.visible) {
        const ftBlink = 0.5 + 0.5 * Math.sin(nowSec * 7.0);
        if (l4FtLight) l4FtLight.intensity = 0.4 + ftBlink * 2.8;
        if (l4FtBeaconMat) l4FtBeaconMat.emissiveIntensity = 0.3 + ftBlink * 2.4;
        if (l4FtTankMat) l4FtTankMat.emissiveIntensity = 0.15 + ftBlink * 0.75;
        if (l4FtRingMat) l4FtRingMat.opacity = 0.25 + ftBlink * 0.65;
        l4FlamethrowerPickup.position.y = LEVEL3_Y + 0.82 + 0.035 * Math.sin(nowSec * 3.5);
      }
      if ((level4Active || level5Active) && l5HarpoonPickup && l5HarpoonPickup.visible) {
        const hpBlink = 0.5 + 0.5 * Math.sin(nowSec * 7.0 + 1.2);
        if (l5HpLight) l5HpLight.intensity = 0.4 + hpBlink * 2.8;
        if (l5HpBeaconMat) l5HpBeaconMat.emissiveIntensity = 0.3 + hpBlink * 2.4;
        if (l5HpYellowMat) l5HpYellowMat.emissiveIntensity = 0.15 + hpBlink * 0.75;
        if (l5HpRingMat) l5HpRingMat.opacity = 0.25 + hpBlink * 0.65;
        l5HarpoonPickup.position.y = LEVEL3_Y + 0.92 + 0.035 * Math.sin(nowSec * 3.5);
      }

      if (l4MuthurDoorUnlocked) {
        l4MuthurDoorLift = Math.min(1, l4MuthurDoorLift + dt * 1.2);
        if (l4MuthurDoorMesh) l4MuthurDoorMesh.position.y = LEVEL3_Y + 1.30 + l4MuthurDoorLift * 2.6;
      } else if (l4RetinaLight) {
        l4RetinaLight.intensity = 0.55 + 0.55 * Math.sin(nowSec * 5.0);
      }
      if (l4MuthurOverridden) {
        l4EvaLift = Math.min(1, l4EvaLift + dt * 1.2);
        if (l4EvaDoorMesh) l4EvaDoorMesh.position.y = LEVEL3_Y + 1.28 + l4EvaLift * 2.6;
        for (const c of l4Canisters) {
          if (c.pulled && c.lift < 1) {
            c.lift = Math.min(1, c.lift + dt * 2.5);
            c.mesh.position.y = c.baseY - c.lift * 1.15;
          }
        }
        if (!level5Active) {
          if (player.pos.z > -79.0 && player.pos.x < -14.0) startLockerBreathing();
          else stopClip(lockerBreathingSnd);
        }
      }
      if (l4SelfDestructArmed) {
        if (l4ExitDoorOpen) {
          l4ExitLift = Math.min(1, l4ExitLift + dt * 1.2);
          if (l4ExitDoorMesh) l4ExitDoorMesh.position.y = LEVEL3_Y + 1.18 + l4ExitLift * 2.5;
          if (l4MazeMistTex && !level5Active) {
            l4MazeMistTex.offset.x = (l4MazeMistTex.offset.x + dt * 0.025) % 1;
            l4MazeMistTex.offset.y = (l4MazeMistTex.offset.y + dt * 0.012) % 1;
          }
        }
        if (l4BayDoorOpen) {
          l4BayDoorLift = Math.min(1, l4BayDoorLift + dt * 1.2);
          if (l4BayDoorMesh) l4BayDoorMesh.position.y = LEVEL3_Y + 1.18;
        }
        syncShuttleShell();
        const pulse = Math.sin(nowSec * 6.5) > 0;
        for (const lt of l4Lights) lt.color.setHex(pulse ? 0xff3828 : 0xffe6c4);
        if (state === 'play' && (!level5Active || l5Step === 'bay') && !params.has('selftest') && !shot) {
          l4SelfDestructTimer = Math.max(0, l4SelfDestructTimer - dt);
          startKlaxonAlarm();
          if (l4SelfDestructTimer <= 30 && !(l4SelfDestructWarnMask & 1)) {
            l4SelfDestructWarnMask |= 1;
            playMotherDestruct(30);
            toast('MU-TH-UR: T-MINUS 30 SECONDS TO DETONATION!');
          }
          if (l4SelfDestructTimer <= 10 && !(l4SelfDestructWarnMask & 2)) {
            l4SelfDestructWarnMask |= 2;
            playMotherDestruct(10);
            toast('MU-TH-UR: T-MINUS 10 SECONDS — LAUNCH NOW!');
          }
          if (l4SelfDestructTimer <= 0) {
            triggerSelfDestructBlast();
            return;
          }
        }
        // Update Dark Egg Maze & Facehuggers
        if (globalHemiLight) {
          const inDarkMaze = !level5Active && l4ExitDoorOpen && player.pos.x > -13.9 && player.pos.x < -1.4;
          globalHemiLight.intensity = inDarkMaze ? 0.006 : 0.22;
        }
        if (!level5Active && l4ExitDoorOpen) {
          for (const e of l4MazeEggs) {
            if (e.burned) continue;
            const dPlayer = Math.hypot(player.pos.x - e.x, player.pos.z - e.z);
            if (e.state === 'dormant') {
              e.coreMat.emissiveIntensity = 0.35 + 0.25 * Math.sin(nowSec * 3.0 + e.x);
              if (e.isTrap && dPlayer < 2.7 && player.pos.x > -13.6) {
                e.state = 'opening';
                e.openT = 0;
                playAlienHiss();
                toast('OVOMORPH OPENING — TORCH IT WITH THE FLAMETHROWER!');
              }
            } else if (e.state === 'opening') {
              e.openT += dt;
              const u = Math.min(1, e.openT / 1.05);
              e.coreMat.emissive.setHex(0x66ff66);
              e.coreMat.emissiveIntensity = 0.8 + u * 1.4;
              for (const p of e.petals) p.rotation.z = -u * 0.95;
              if (e.glbEgg) e.glbEgg.setOpen(u);
              if (e.openT >= 1.05) {
                e.state = 'lunging';
                e.fh.visible = true;
                e.fh.position.set(e.x, LEVEL3_Y + 0.85, e.z);
                screech();
              }
            } else if (e.state === 'lunging') {
              const dx = player.pos.x - e.fh.position.x;
              const dy = (player.pos.y - 0.15) - e.fh.position.y;
              const dz = player.pos.z - e.fh.position.z;
              const d = Math.hypot(dx, dy, dz);
              if (d > 0.05) {
                const spd = 3.6 * dt;
                e.fh.position.x += (dx / d) * spd;
                e.fh.position.y += (dy / d) * spd;
                e.fh.position.z += (dz / d) * spd;
                e.fh.rotation.y = yawForForward(new THREE.Vector3(dx, 0, dz));
                for (let li = 0; li < e.fhLegs.length; li++) {
                  e.fhLegs[li].rotation.z = Math.sin(nowSec * 28 + li * 1.3) * 0.45;
                }
              }
              if (d < 0.72 && !params.has('selftest') && !l4FhLatchEgg) {
                l4FhLatchEgg = e;
                l4FhLatchT = 0;
                e.state = 'latched';
                e.fh.visible = true;
                screech();
                noiseBurst(0.55, 0.4, 340);
                toast('GET IT OFF!');
                break;
              }
            }
          }
          if (l4FhLatchEgg) {
            l4FhLatchT += dt;
            const fh = l4FhLatchEgg.fh;
            const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
            const up = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
            const shake = Math.max(0, 1 - l4FhLatchT / 2.35);
            camera.position.x += Math.sin(l4FhLatchT * 52) * 0.028 * shake;
            camera.position.y += Math.cos(l4FhLatchT * 44) * 0.022 * shake;
            fh.position.copy(camera.position).addScaledVector(fwd, 0.21).addScaledVector(up, -0.03);
            fh.quaternion.copy(camera.quaternion);
            fh.rotateX(Math.PI / 2);
            fh.scale.setScalar(1.45);
            for (let li = 0; li < l4FhLatchEgg.fhLegs.length; li++) {
              l4FhLatchEgg.fhLegs[li].rotation.z = 0.35 + Math.sin(nowSec * 22 + li * 0.9) * 0.14;
            }
            document.getElementById('redflash').style.opacity = String(0.38 + 0.28 * Math.sin(l4FhLatchT * 14));
            if (l4FhLatchT > 1.55) {
              document.getElementById('blackout').style.opacity = String(Math.min(1, (l4FhLatchT - 1.55) / 0.75));
            }
            if (l4FhLatchT >= 2.35) {
              fh.visible = false;
              l4FhLatchEgg.state = 'burned';
              l4FhLatchEgg = null;
              triggerFacehuggerDeath();
              return;
            }
          }
        }
        if (!level5Active && l4Alien && l4Alien.root.visible) {
          if (l4AlienTorchedT > 0) l4AlienTorchedT = Math.max(0, l4AlienTorchedT - dt);
          if (l4AlienState === 'stalking') {
            let tx = player.pos.x, tz = player.pos.z;
            if ((l4Alien.root.position.x < -25.0 && player.pos.x > -24.8) || (l4Alien.root.position.x > -24.8 && player.pos.x < -25.0)) {
              tx = -24.8; tz = -87.0;
            } else if (l4Alien.root.position.z > -82.2 && l4Alien.root.position.z < -66.0 && player.pos.z >= -66.0) {
              tx = -19.4;
            } else if (l4Alien.root.position.z >= -66.0 && player.pos.z < -66.4) {
              tx = -19.4; tz = -66.4;
            }
            const dx = tx - l4Alien.root.position.x;
            const dz = tz - l4Alien.root.position.z;
            const dist = Math.hypot(dx, dz);
            if (dist > 0.05) {
              const nx = dx / dist;
              const nz = dz / dist;
              const spd = l4AlienTorchedT > 0 ? 0.65 : 2.25;
              const stepDist = Math.min(dist, spd * dt);
              moveNpcWithSlide(l4Alien.root.position, nx * stepDist, nz * stepDist, l4NpcCanStand);
              l4Alien.root.position.y = LEVEL3_Y + Math.abs(Math.sin(nowSec * 8)) * 0.04;
              l4Alien.root.rotation.y = lerpAngle(l4Alien.root.rotation.y, yawForForward(new THREE.Vector3(nx, 0, nz)), 1 - Math.exp(-dt * 8));
              l4AlienStepT -= dt;
              if (l4AlienStepT <= 0) { l4AlienStepT = 0.48; playGiantFootsteps(l4Alien.root.position); }
            }
            l4Alien.root.updateMatrixWorld(true);
            for (const eye of l4Alien.eyes) {
              eye.getWorldPosition(eyeWorld);
              eyeAway.copy(eyeWorld).multiplyScalar(2).sub(camera.position);
              eye.lookAt(eyeAway);
            }
            if (dist < 0.92) startAlienDeath(l4Alien);
          } else if (l4AlienState === 'fleeing') {
            let fx = -23.6, fz = -90.8;
            if (l4Alien.root.position.z > -66.0 && Math.abs(l4Alien.root.position.x + 19.4) > 0.45) {
              fx = -19.4; fz = -66.0;
            } else if (l4Alien.root.position.z > -82.2) {
              fx = -19.4; fz = -82.8;
            }
            const dx = fx - l4Alien.root.position.x;
            const dz = fz - l4Alien.root.position.z;
            const dist = Math.hypot(dx, dz);
            const finalDist = Math.hypot(-23.6 - l4Alien.root.position.x, -90.8 - l4Alien.root.position.z);
            if (finalDist > 0.45) {
              if (dist > 0.05) {
                const nx = dx / dist;
                const nz = dz / dist;
                const stepDist = Math.min(dist, 4.5 * dt);
                moveNpcWithSlide(l4Alien.root.position, nx * stepDist, nz * stepDist, l4NpcCanStand);
                l4Alien.root.position.y = LEVEL3_Y + Math.abs(Math.sin(nowSec * 12)) * 0.05;
                l4Alien.root.rotation.y = lerpAngle(l4Alien.root.rotation.y, yawForForward(new THREE.Vector3(nx, 0, nz)), 1 - Math.exp(-dt * 10));
              }
            } else {
              l4Alien.root.visible = false;
              l4AlienState = 'gone';
            }
          }
        }
        if (!level5Active && player.pos.x > -1.2 && Math.abs(player.pos.z + 87.0) < 2.2) {
          stopClip(lockerBreathingSnd);
          stopClip(fireBurningSnd);
          hasFlamethrower = false;
          if (flamethrowerGroup) flamethrowerGroup.visible = false;
          if (flameLight) flameLight.intensity = 0;
          if (l4Alien) l4Alien.root.visible = false;
          level5Active = true;
          toast('LEVEL 5 — NARCISSUS SHUTTLE BAY');
        }
        if (level5Active) updateLevel5(dt);
      }
    } else {
      subwayDoorOpen = Math.min(1, subwayDoorOpen + dt * 1.4);
      if (subwayDoorL) subwayDoorL.position.z = 22.2 - subwayDoorOpen * 1.15;
      if (subwayDoorR) subwayDoorR.position.z = 23.4 + subwayDoorOpen * 1.15;
    }
  }
}

function resetL1Infirmary() {
  l1InfirmaryDoorOpen = false; l1InfirmaryDoorLift = 0;
  if (l1InfirmaryDoorMesh) l1InfirmaryDoorMesh.position.y = 1.17;
  l1InfirmaryStage = 'ready'; l1InfirmaryDone = false; l1InfirmaryT = 0; l1KaneSitT = 0;
  l1JoeState = 'idle'; l1JoeT = 0;
  if (l1JoeGroup) { l1JoeGroup.position.set(-10.95, 0.22, 26.42); l1JoeGroup.rotation.set(0, 0, 0); }
  if (l1JoeLegL) l1JoeLegL.rotation.x = 0; if (l1JoeLegR) l1JoeLegR.rotation.x = 0;
  if (l1JoeArmL) l1JoeArmL.rotation.x = 0; if (l1JoeArmR) l1JoeArmR.rotation.x = 0;
  if (l1JoeHead) l1JoeHead.rotation.x = 0.22;
  if (l1JoeGlassDoor) l1JoeGlassDoor.position.set(-10.95, 1.24, 25.96);
  if (l1JoeCaseLedMat) l1JoeCaseLedMat.emissive.setHex(0xff3b28);
  if (l1JoeLight) l1JoeLight.color.setHex(0xff5238);
  if (l1JoeEyeMat) l1JoeEyeMat.emissiveIntensity = 0.0;
  l1MedClampHeld = false;
  if (l1MedBoxLid) l1MedBoxLid.rotation.z = 0;
  if (l1MedClamp) {
    if (l1MedClamp.parent !== scene) scene.add(l1MedClamp);
    l1MedClamp.position.set(-11.48, 0.91, 25.45);
    l1MedClamp.rotation.set(0, Math.PI / 2, 0);
  }
  if (l1MedClampJawL) l1MedClampJawL.rotation.y = 0;
  if (l1MedClampJawR) l1MedClampJawR.rotation.y = 0;
  if (l1KaneUpper) l1KaneUpper.rotation.z = 0;
  if (l1Facehugger) { l1Facehugger.position.set(-10.16, 1.18, 23.8); l1Facehugger.rotation.set(0, 0, 0); }
  if (l1AcidSpot) l1AcidSpot.visible = false;
  if (l1AcidLight) l1AcidLight.intensity = 0;
  for (const d of l1AcidDrops) d.mesh.visible = false;
  drawL1InfirmaryCrt(0);
}

function drawKaneCamConsole(g, w, h) {
  g.fillStyle = '#04120a';
  g.fillRect(0, 0, w, h);
  g.strokeStyle = '#58e88c';
  g.lineWidth = 3;
  g.strokeRect(4, 4, w - 8, h - 8);
  g.fillStyle = 'rgba(88, 232, 140, 0.12)';
  for (let y = 0; y < h; y += 6) g.fillRect(0, y, w, 2);
  g.fillStyle = '#7dffab';
  g.font = '700 16px ui-monospace, monospace';
  g.fillText('CAM 02 // KANE', 14, 30);
  g.fillStyle = (lvState === 'egg_scene' || lvState === 'return_walk') ? '#ff6a52' : '#ffd57a';
  g.font = '700 13px ui-monospace, monospace';
  const line =
    lvState === 'egg_scene' ? 'BIO-ALERT!' :
    lvState === 'return_walk' ? 'MAN DOWN!' :
    lvState === 'eva_walk' ? 'LV-426 LIVE' :
    lvState === 'cycling' ? 'CYCLING...' :
    'STANDBY';
  const needCycle = (lvState === 'locked' || lvState === 'unlocked' || lvState === 'in_airlock' || lvState === 'suited');
  g.fillText('FEED: ' + (needCycle ? 'LOCKED' : line), 14, 58);
  g.fillStyle = '#a8ffbe';
  g.font = '600 13px ui-monospace, monospace';
  g.fillText(needCycle ? '[E] CYCLE AIRLOCK' : '[E] KANE HELMET CAM', 14, 96);
}

function enterKaneCam() {
  if (lvKaneCamActive || !lvKane) return;
  lvKaneCamActive = true;
  lvKaneCamSavedPos = player.pos.clone();
  lvKaneCamSavedYaw = yaw;
  lvKaneCamSavedPitch = pitch;
  const hudEl = document.getElementById('kane-cam-hud');
  if (hudEl) hudEl.classList.add('active');
  playSharpButton();
  noiseBurst(0.14, 0.14, 900);
  toast('CAM 02 — KANE HELMET FEED  ([E] RETURN TO AIRLOCK)');
}

function exitKaneCam(msg) {
  if (!lvKaneCamActive) return;
  lvKaneCamActive = false;
  if (lvKane && lvKane.head) lvKane.head.visible = true;
  if (lvKaneCamSavedPos) player.pos.copy(lvKaneCamSavedPos);
  yaw = lvKaneCamSavedYaw;
  pitch = lvKaneCamSavedPitch;
  const hudEl = document.getElementById('kane-cam-hud');
  if (hudEl) {
    hudEl.classList.remove('active');
    hudEl.classList.remove('alert');
  }
  const flashEl = document.getElementById('kane-cam-flash');
  if (flashEl) flashEl.style.opacity = '0';
  if (msg) {
    playSharpButton();
    noiseBurst(0.12, 0.12, 700);
    toast(msg);
  }
}

function resetLv426() {
  exitKaneCam();
  stopClip(spaceSuitSnd);
  lvState = 'locked';
  lvT = 0;
  lvSuited = false;
  lvEvaDone = false;
  resetL1Infirmary();
  lvInnerDoorOpen = false;
  lvInnerDoorLift = 0;
  if (lvInnerDoorMesh) lvInnerDoorMesh.position.y = 1.17;
  lvOuterDoorOpen = false;
  lvOuterDoorLift = 0;
  if (lvOuterDoorMesh) lvOuterDoorMesh.position.y = 1.2;
  lvRampOpen = 0;
  if (lvRampGroup) lvRampGroup.rotation.z = 1.42;
  if (lvSurfaceGroup) lvSurfaceGroup.visible = true;
  if (lvStrobeLight) lvStrobeLight.intensity = 0;
  const resetCrewPos = [
    [lvDallas, 9.8, 0, 23.0, -Math.PI / 2],
    [lvKane, 10.6, 0, 23.9, -Math.PI / 2],
    [lvLambert, 9.7, 0, 24.7, -Math.PI / 2]
  ];
  for (const [c, cx, cy, cz, cry] of resetCrewPos) {
    if (!c) continue;
    c.grp.visible = true;
    c.grp.position.set(cx, cy, cz);
    c.grp.rotation.set(0, cry, 0);
    c.legL.rotation.set(0, 0, 0);
    c.legR.rotation.set(0, 0, 0);
    c.armL.rotation.set(0, 0, 0);
    c.armR.rotation.set(0, 0, 0);
    c.head.rotation.set(0, 0, 0);
  }
  lvAshDialogActive = false;
  lvAshDialogDone = false;
  lvAshDialogT = 0;
  if (lvAsh) {
    lvAsh.grp.visible = false;
    lvAsh.grp.position.set(10.80, 0, 22.1);
    lvAsh.grp.rotation.set(0, -Math.PI / 2, 0);
    lvAsh.armR.rotation.set(0, 0, 0);
  }
  for (const p of lvEggPetals) p.rotation.z = 0;
  if (lvHeroEggGlb) lvHeroEggGlb.setOpen(0);
  if (lvEggGlow) lvEggGlow.intensity = 0.4;
  if (lvFacehugger) {
    if (lvFacehugger.parent !== scene) scene.add(lvFacehugger);
    lvFacehugger.visible = false;
  }
}

function updateLv426(dt) {
  const now = performance.now() * 0.001;
  // Keep Ripley inside the airlock while the crew is outside on LV-426
  if ((lvState === 'cycling' || lvState === 'eva_walk' || lvState === 'egg_scene' || lvState === 'return_walk' || lvState === 'quarantine') &&
      !lvKaneCamActive && player.pos.z >= 21.0 && player.pos.z <= 26.6 && player.pos.x > 11.75) {
    player.pos.x = 11.75;
  }
  if (lvKaneCamCtx && lvKaneCamTex) {
    lvKaneCamAccum += dt;
    if (lvKaneCamAccum >= 0.35) {
      lvKaneCamAccum = 0;
      drawKaneCamConsole(lvKaneCamCtx, 192, 128);
      lvKaneCamTex.needsUpdate = true;
    }
  }
  // Animate doors & ramp
  const innerTarget = lvInnerDoorOpen ? 1 : 0;
  lvInnerDoorLift += (innerTarget - lvInnerDoorLift) * (1 - Math.exp(-dt * 5));
  if (lvInnerDoorMesh) lvInnerDoorMesh.position.y = 1.17 + lvInnerDoorLift * 2.5;

  const outerTarget = lvOuterDoorOpen ? 1 : 0;
  lvOuterDoorLift += (outerTarget - lvOuterDoorLift) * (1 - Math.exp(-dt * 5));
  if (lvOuterDoorMesh) lvOuterDoorMesh.position.y = 1.2 + lvOuterDoorLift * 2.55;

  const rampTarget = lvOuterDoorOpen ? 1 : 0;
  lvRampOpen += (rampTarget - lvRampOpen) * (1 - Math.exp(-dt * 3.5));
  if (lvRampGroup) lvRampGroup.rotation.z = lerp(1.42, -Math.atan2(1.2, 4.3), lvRampOpen);

  // Seal inner airlock door behind Ripley once she leaves after Kane is carried in, and hide LV-426 once outer door closes
  if (lvState === 'done') {
    if (lvOuterDoorOpen) lvOuterDoorOpen = false;
    if (lvInnerDoorOpen && player.pos.x < 6.0) {
      lvInnerDoorOpen = false;
      hydraulic();
      playDoorSound();
    }
    if (lvSurfaceGroup && lvSurfaceGroup.visible && lvOuterDoorLift <= 0.05) {
      lvSurfaceGroup.visible = false;
    }
  }
  if (!lvSurfaceGroup || lvSurfaceGroup.visible) {
    // Drifting LV-426 dust
    for (const d of lvDust) {
      d.mesh.position.z = d.z0 + Math.sin(now * d.speed + d.phase) * 0.85;
      d.mesh.position.x = d.x0 + Math.cos(now * 0.6 * d.speed + d.phase) * 0.45;
    }
    // Pulsing distress beacon signal near the eggs
    if (lvBeaconOrbMat && lvBeaconLight) {
      const bp = (now * 0.48) % 1.0;
      const flash = bp < 0.22 ? Math.sin((bp / 0.22) * Math.PI) : 0.12;
      lvBeaconOrbMat.emissiveIntensity = 0.4 + flash * 2.4;
      lvBeaconLight.intensity = 0.45 + flash * 3.2;
      if (lvBeaconRing) {
        const rs = 1.0 + bp * 8.5;
        lvBeaconRing.scale.set(rs, rs, 1);
        lvBeaconRing.material.opacity = Math.max(0, (1 - bp) * 0.65);
      }
    }
  }

  // Amber strobe during cycling & quarantine
  if (lvStrobeLight) {
    lvStrobeLight.intensity = (lvState === 'cycling' || lvState === 'quarantine')
      ? (Math.sin(now * 14) > 0 ? 2.4 : 0.25)
      : 0;
  }

  if (lvState === 'locked' && cryoComputerInspected) {
    lvState = 'unlocked';
  }

  function walkCrewToward(c, tx, tz, speed) {
    if (!c) return true;
    const dx = tx - c.grp.position.x;
    const dz = tz - c.grp.position.z;
    const dist = Math.hypot(dx, dz);
    if (dist > 0.14) {
      const step = Math.min(dist, speed * dt);
      c.grp.position.x += (dx / dist) * step;
      c.grp.position.z += (dz / dist) * step;
      c.grp.position.y = lvGroundY(c.grp.position.x, c.grp.position.z);
      c.grp.rotation.y = yawForForward(new THREE.Vector3(dx, 0, dz));
      const sw = Math.sin(now * 6.5) * 0.42;
      c.legL.rotation.x = sw;
      c.legR.rotation.x = -sw;
      c.armL.rotation.x = -sw * 0.7;
      c.armR.rotation.x = sw * 0.7;
      return false;
    }
    c.legL.rotation.x = 0;
    c.legR.rotation.x = 0;
    c.armL.rotation.x = 0;
    c.armR.rotation.x = 0;
    return true;
  }

  if (lvState === 'cycling') {
    const prevT = lvT;
    lvT += dt;
    const hatchYaw = yawForForward(new THREE.Vector3(1, 0, 0));
    for (const c of [lvDallas, lvKane, lvLambert]) {
      if (c) c.grp.rotation.y = lerpAngle(c.grp.rotation.y, hatchYaw, 1 - Math.exp(-dt * 4));
    }
    for (const bt of [0.25, 1.05, 1.85, 2.65]) {
      if (prevT < bt && lvT >= bt) {
        blip(720, 0.14, 'square', 0.08);
        blip(540, 0.14, 'square', 0.06);
      }
    }
    if (prevT < 1.1 && lvT >= 1.1) {
      noiseBurst(1.4, 0.22, 1100);
      noiseBurst(0.6, 0.18, 65);
      spawnVentSteamCue(9.2, 2.55, 22.8);
      spawnVentSteamCue(11.1, 2.55, 24.6);
    }
    if (prevT < 2.2 && lvT >= 2.2) {
      blip(380, 0.12, 'sawtooth', 0.10);
      noiseBurst(0.15, 0.26, 130);
      toast('ATMOSPHERE VENTED — UNLOCKING OUTER HATCH');
    }
    if (lvT >= 1.1 && lvT < 3.4) {
      roll = Math.sin(lvT * 42) * 0.012 * Math.max(0, 1 - (lvT - 1.1) / 2.3);
    } else {
      roll = 0;
    }
    if (lvT >= 3.0 && !lvOuterDoorOpen) {
      lvOuterDoorOpen = true;
      hydraulic();
      playDoorSound();
      noiseBurst(1.8, 0.26, 480);
      spawnVentSteamCue(12.2, 1.9, 23.8);
      toast('OUTER HATCH UNSEALING — OPENING AIRLOCK DOOR');
    }
    if (lvT >= 5.0) {
      roll = 0;
      lvState = 'eva_walk';
      lvT = 0;
      startSpaceSuitAudio();
      toast('OUTER HATCH OPEN — CREW EXITING TO LV-426');
    }
  } else if (lvState === 'eva_walk') {
    const waitAtMid = player.pos.x < 17.5 && !lvKaneCamActive;
    const goalX = waitAtMid ? 22.5 : 31.6;
    walkCrewToward(lvDallas, goalX - 0.6, 23.0, 2.05);
    walkCrewToward(lvKane, goalX + 0.5, 23.8, 2.15);
    walkCrewToward(lvLambert, goalX - 0.8, 24.6, 2.0);
    if (lvOuterDoorOpen && (player.pos.x > 17.5 || lvKaneCamActive) &&
        (!lvDallas || lvDallas.grp.position.x > 17.5) &&
        (!lvKane || lvKane.grp.position.x > 17.5) &&
        (!lvLambert || lvLambert.grp.position.x > 17.5)) {
      lvOuterDoorOpen = false;
      hydraulic();
    }
    if (player.pos.x > 29.2 || (lvKaneCamActive && lvKane && lvKane.grp.position.x >= 30.8)) {
      lvState = 'egg_scene';
      lvT = 0;
      toast('KANE: "THERE IS SOMETHING DOWN HERE..."');
    }
  } else if (lvState === 'egg_scene') {
    const prevT = lvT;
    lvT += dt;
    const t = lvT;
    if (t < 2.0) {
      walkCrewToward(lvKane, 33.2, 23.8, 1.8);
      if (lvKane && t > 1.0) {
        const lean = smooth(t, 1.0, 2.0);
        lvKane.grp.rotation.y = -Math.PI / 2;
        lvKane.head.rotation.x = lean * 0.35;
      }
    } else if (t < 3.3) {
      const openU = smooth(t, 2.0, 3.2);
      for (const p of lvEggPetals) p.rotation.z = -1.18 * openU;
      if (lvHeroEggGlb) lvHeroEggGlb.setOpen(openU);
      if (lvEggGlow) lvEggGlow.intensity = 0.4 + openU * 2.6;
      if (prevT < 2.0 && t >= 2.0) toast('THE EGG IS OPENING!');
    } else if (t < 4.4) {
      const leapU = smooth(t, 3.3, 4.15);
      if (prevT < 3.3 && t >= 3.3) playManScream();
      if (lvFacehugger) {
        if (lvFacehugger.parent !== scene) scene.add(lvFacehugger);
        lvFacehugger.visible = true;
        lvFacehugger.position.set(
          lerp(34.5, 33.36, leapU),
          lerp(0.65, 1.62, leapU) + Math.sin(leapU * Math.PI) * 0.55,
          23.8
        );
        lvFacehugger.rotation.set(0.4, Math.PI / 2, 0);
        for (let l = 0; l < lvFhLegs.length; l++) {
          lvFhLegs[l].rotation.z = Math.sin(now * 28 + l) * 0.35;
        }
      }
    } else if (t < 7.5) {
      const fallU = smooth(t, 4.4, 5.2);
      if (lvKane) {
        lvKane.grp.rotation.order = 'YXZ';
        lvKane.grp.position.set(33.2, lerp(0, 0.18, fallU), 23.8);
        lvKane.grp.rotation.set(fallU * 1.48, -Math.PI / 2, 0);
        if (lvFacehugger && lvFacehugger.parent !== lvKane.head) {
          lvKane.head.add(lvFacehugger);
          lvFacehugger.position.set(0, 0.01, -0.21);
          lvFacehugger.rotation.set(-Math.PI / 2, 0, 0);
        }
      }
      if (lvFacehugger) {
        for (let l = 0; l < lvFhLegs.length; l++) {
          lvFhLegs[l].rotation.z = Math.sin(now * 20 + l) * 0.18;
        }
      }
      walkCrewToward(lvDallas, 32.5, 22.9, 2.1);
      walkCrewToward(lvLambert, 32.5, 24.7, 2.1);
    } else {
      lvState = 'return_walk';
      lvT = 0;
      toast('KANE IS DOWN! RETURN TO THE NOSTROMO AIRLOCK');
    }
  } else if (lvState === 'return_walk') {
    walkCrewToward(lvDallas, 17.5, 23.1, 1.85);
    walkCrewToward(lvLambert, 17.5, 24.5, 1.85);
    if (lvKane && lvDallas && lvLambert) {
      const kx = (lvDallas.grp.position.x + lvLambert.grp.position.x) * 0.5;
      const kz = (lvDallas.grp.position.z + lvLambert.grp.position.z) * 0.5;
      const ky = lvGroundY(kx, kz) + 0.55;
      lvKane.grp.rotation.order = 'YXZ';
      lvKane.grp.position.set(kx + 0.75, ky, kz);
      lvKane.grp.rotation.set(Math.PI / 2, -Math.PI / 2, 0);
      if (lvFacehugger) {
        for (let l = 0; l < lvFhLegs.length; l++) {
          lvFhLegs[l].rotation.z = Math.sin(now * 16 + l) * 0.15;
        }
      }
    }
    if (lvAsh) {
      lvAsh.grp.visible = true;
      lvAsh.grp.position.set(10.80, 0, 22.1);
      lvAsh.grp.rotation.y = -Math.PI / 2;
      lvAsh.armR.rotation.x = 0;
    }
    if ((player.pos.x < 19.0 || lvKaneCamActive) &&
        (!lvDallas || lvDallas.grp.position.x <= 18.0) &&
        (!lvLambert || lvLambert.grp.position.x <= 18.0)) {
      if (lvKaneCamActive) exitKaneCam('SIGNAL LOST — SWITCHING TO AIRLOCK VIEW');
      stopClip(spaceSuitSnd);
      lvState = 'quarantine';
      lvT = 0;
    }
  } else if (lvState === 'quarantine') {
    const prevT = lvT;
    lvT += dt;
    const t = lvT;
    if (lvAsh) lvAsh.grp.visible = true;
    if (prevT === 0) toast('DALLAS: "OPEN THE HATCH! KANE HAS SOMETHING ON HIS FACE!"');
    if (prevT < 2.2 && t >= 2.2) toast('RIPLEY: "QUARANTINE PROTOCOL — WE CANNOT LET IT IN!"');
    if (t < 3.6 && lvAsh) {
      lvAsh.grp.position.set(10.80, 0, 22.1);
      lvAsh.grp.rotation.y = -Math.PI / 2;
      lvAsh.armR.rotation.x = 0;
    } else if (t >= 3.6 && lvAsh) {
      const u = smooth(t, 3.6, 4.4);
      lvAsh.grp.position.set(10.80, 0, 22.1);
      lvAsh.grp.rotation.y = -Math.PI / 2;
      // +X rotation swings local -Y arm forward (-Z -> world +X) to touch ashScreen at x=11.25, y=1.18
      lvAsh.armR.rotation.x = u * 1.28;
    }
    if (prevT < 4.5 && t >= 4.5) {
      playSharpButton();
      hydraulic();
      playDoorSound();
      lvOuterDoorOpen = true;
      lvInnerDoorOpen = true;
      toast('ASH OVERRIDES QUARANTINE — HATCH OPENING');
    }
    if (t >= 5.5) {
      lvState = 'carry_in';
      lvT = 0;
      lvEvaDone = true;
      toast('ASH OPENS THE HATCH — CARRYING KANE TO THE INFIRMARY');
    }
  } else if (lvState === 'carry_in') {
    lvT += dt;
    const dx = lvDallas ? lvDallas.grp.position.x : -8;
    let txD, tzD, txL, tzL;
    const dz = lvDallas ? lvDallas.grp.position.z : 23.8;
    if (dx > 6.5) {
      txD = 6.2; tzD = 23.3;
      txL = 6.2; tzL = 24.3;
    } else if (dx > 4.6) {
      // Swing wide east of Pod 1 & Pod 6 before heading north
      txD = 4.55; tzD = 20.1;
      txL = 4.55; tzL = 20.9;
    } else if (dx > -4.6 && dz > 20.2) {
      // Clear north of Pods 5 & 6 (outer edge is z = 20.54)
      txD = 4.3; tzD = 19.3;
      txL = 4.3; tzL = 20.0;
    } else if (dx > -4.6) {
      // Walk west along the wide-open north aisle (south of MU-TH-UR station at z = 18.15)
      txD = -4.8; tzD = 19.3;
      txL = -4.8; tzL = 20.0;
    } else if (dx > -6.0) {
      // Swing down west of Pod 4 & Pod 5 toward the Infirmary door
      txD = -6.2; tzD = 23.4;
      txL = -6.2; tzL = 24.2;
    } else {
      txD = -7.6; tzD = 23.4;
      txL = -7.6; tzL = 24.2;
    }
    if (dx < -3.5 && !l1InfirmaryDoorOpen) {
      l1InfirmaryDoorOpen = true;
      hydraulic();
      playDoorSound();
    }
    walkCrewToward(lvDallas, txD, tzD, 2.05);
    walkCrewToward(lvLambert, txL, tzL, 2.05);
    if (lvKane && lvDallas && lvLambert) {
      const kx = (lvDallas.grp.position.x + lvLambert.grp.position.x) * 0.5;
      const kz = (lvDallas.grp.position.z + lvLambert.grp.position.z) * 0.5;
      const ky = lvGroundY(kx, kz) + 0.55;
      lvKane.grp.rotation.order = 'YXZ';
      lvKane.grp.position.set(kx + 0.75, ky, kz);
      lvKane.grp.rotation.set(Math.PI / 2, -Math.PI / 2, 0);
      if (lvFacehugger) {
        for (let l = 0; l < lvFhLegs.length; l++) {
          lvFhLegs[l].rotation.z = Math.sin(now * 16 + l) * 0.15;
        }
      }
    }
    if (!lvAshDialogDone && !lvAshDialogActive && dx <= 12.0) {
      lvAshDialogActive = true;
      lvAshDialogT = 0;
      if (player.pos.x < 6.8 || player.pos.x > 11.8 || player.pos.z < 21.6 || player.pos.z > 25.8) {
        player.pos.set(9.15, EYE, 23.15);
      }
      toast('RIPLEY: "When Dallas and Kane are off the ship, I\'m Senior Officer."', 3500);
    }
    if (lvAsh && !lvAshDialogActive) {
      lvAsh.grp.visible = true;
      lvAsh.grp.position.set(10.80, 0, 22.1);
      lvAsh.armR.rotation.x = lerp(lvAsh.armR.rotation.x, 0, Math.min(1, dt * 6));
      if (lvAsh.legL) lvAsh.legL.rotation.x = 0;
      if (lvAsh.legR) lvAsh.legR.rotation.x = 0;
      const toPlayerYaw = yawForForward(new THREE.Vector3(player.pos.x - 10.80, 0, player.pos.z - 22.1));
      lvAsh.grp.rotation.y = lerpAngle(lvAsh.grp.rotation.y, toPlayerYaw, Math.min(1, dt * 4));
    }
    if (!lvAshDialogActive && ((lvDallas && lvDallas.grp.position.x <= -7.3) || lvT >= 18.0)) {
      stopClip(spaceSuitSnd);
      lvState = 'done';
      lvOuterDoorOpen = false;
      hydraulic();
      if (lvDallas) lvDallas.grp.visible = false;
      if (lvKane) lvKane.grp.visible = false;
      if (lvLambert) lvLambert.grp.visible = false;
      if (lvFacehugger) lvFacehugger.visible = false;
      toast('KANE BROUGHT TO INFIRMARY — CHECK WEST CRYO DOOR');
    }
  }
  if (lvAshDialogActive) {
    const prevD = lvAshDialogT;
    lvAshDialogT += dt;
    const dtNow = lvAshDialogT;
    if (lvAsh) {
      const ax = 10.80, az = 22.1;
      lvAsh.grp.visible = true;
      lvAsh.grp.position.set(ax, 0, az);
      lvAsh.armR.rotation.x = lerp(lvAsh.armR.rotation.x, 0, Math.min(1, dt * 6));
      if (lvAsh.legL) lvAsh.legL.rotation.x = 0;
      if (lvAsh.legR) lvAsh.legR.rotation.x = 0;
      const toRipleyYaw = yawForForward(new THREE.Vector3(player.pos.x - ax, 0, player.pos.z - az));
      lvAsh.grp.rotation.y = lerpAngle(lvAsh.grp.rotation.y, toRipleyYaw, Math.min(1, dt * 6));
      const toAshDx = ax - player.pos.x;
      const toAshDz = az - player.pos.z;
      const toAshDist = Math.max(0.01, Math.hypot(toAshDx, toAshDz));
      const wantYaw = yawForForward(new THREE.Vector3(toAshDx, 0, toAshDz));
      const wantPitch = clamp(Math.atan2(1.48 - player.pos.y, toAshDist), -0.4, 0.4);
      yaw = lerpAngle(yaw, wantYaw, Math.min(1, dt * 6));
      pitch = lerp(pitch, wantPitch, Math.min(1, dt * 6));
    }
    if (prevD < 3.6 && dtNow >= 3.6) {
      toast('ASH: "You know his only chance of survival was to get him in here."', 3500);
    } else if (prevD < 7.2 && dtNow >= 7.2) {
      toast('RIPLEY: "Unfortunately, by breaking quarantine, you risk everybody\'s life."', 3500);
    } else if (prevD < 10.8 && dtNow >= 10.8) {
      toast('ASH: "Maybe I\'ve jeopardized the rest of us, but it was a risk I was willing to take."', 3800);
    } else if (dtNow >= 14.8) {
      lvAshDialogActive = false;
      lvAshDialogDone = true;
    }
  }
}

function drawL1InfirmaryCrt(t) {
  if (!l1InfirmaryCrtCtx || !l1InfirmaryCrtTex) return;
  const g = l1InfirmaryCrtCtx, w = 256, h = 160;
  g.fillStyle = l1InfirmaryStage === 'pulled' ? '#1a0406' : '#03130d';
  g.fillRect(0, 0, w, h);
  g.strokeStyle = l1InfirmaryStage === 'pulled' ? '#ff4a4a' : '#4ef0ff';
  g.lineWidth = 3; g.strokeRect(4, 4, w - 8, h - 8);
  g.fillStyle = l1InfirmaryStage === 'pulled' ? '#ff8888' : '#7dffa8';
  g.font = '700 14px ui-monospace, monospace';
  g.fillText('MED-BAY // KANE, G.', 12, 24);
  const hr = l1InfirmaryStage === 'pulled' ? 188 : (l1InfirmaryStage === 'detached' ? 76 : 112);
  const col = l1InfirmaryStage === 'pulled' ? '#ff4a4a' : '#39ff88';
  g.strokeStyle = col; g.lineWidth = 2.2; g.beginPath();
  for (let px = 12; px < w - 12; px += 4) {
    const ph = ((px * 0.14 - t * (l1InfirmaryStage === 'pulled' ? 9 : 4.5)) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
    const spike = ph < 0.45 ? -22 * Math.sin((ph / 0.45) * Math.PI) : 0;
    const py = 78 + spike + Math.sin(px * 0.25 + t * 2) * 3;
    if (px === 12) g.moveTo(px, py); else g.lineTo(px, py);
  }
  g.stroke();
  g.fillStyle = col; g.font = '700 13px ui-monospace, monospace';
  g.fillText('HR ' + hr + ' BPM   O2 ' + (l1InfirmaryStage === 'pulled' ? '64%' : '96%'), 12, 118);
  const msg = l1InfirmaryStage === 'ready' ? 'STATUS: PARASITE ATTACHED' : (l1InfirmaryStage === 'scanned' ? 'X-RAY: AIRWAY CONSTRICTED' : (l1InfirmaryStage === 'pulled' ? 'ALERT: ACID BLOOD / HYPOXIA' : (l1InfirmaryStage === 'detaching' ? 'RELEASING GRIP...' : 'DETACHED — VITALS STABLE')));
  g.fillStyle = l1InfirmaryStage === 'pulled' ? '#ffd26a' : '#4ef0ff';
  g.fillText(msg, 12, 142);
  l1InfirmaryCrtTex.needsUpdate = true;
  drawL1Xray(t);
}

function drawL1Xray(t) {
  if (!l1XrayCtx || !l1XrayTex) return;
  const g = l1XrayCtx, w = 384, h = 240;
  const st = l1InfirmaryStage;
  const isAlert = st === 'pulled';
  const hasScan = st !== 'ready';
  const hasProboscis = st === 'scanned' || st === 'pulled';
  const pulse = 0.5 + 0.5 * Math.sin(t * (isAlert ? 8 : 3.2));

  // Backlit X-ray film background
  g.fillStyle = st === 'ready' ? '#040b12' : (isAlert ? '#12080c' : '#081a28');
  g.fillRect(0, 0, w, h);
  // Subtle clinical film grid
  g.strokeStyle = 'rgba(110, 200, 240, 0.08)';
  g.lineWidth = 1;
  for (let gx = 24; gx < w; gx += 24) { g.beginPath(); g.moveTo(gx, 28); g.lineTo(gx, h - 24); g.stroke(); }
  for (let gy = 36; gy < h - 24; gy += 24) { g.beginPath(); g.moveTo(12, gy); g.lineTo(w - 12, gy); g.stroke(); }
  // Lightbox bezel border
  g.strokeStyle = isAlert ? '#ff5555' : (hasScan ? '#6ce8ff' : '#2a4d66');
  g.lineWidth = 3;
  g.strokeRect(4, 4, w - 8, h - 8);

  // Header
  g.fillStyle = hasScan ? '#b8f2ff' : '#4d7a96';
  g.font = '700 13px ui-monospace, monospace';
  g.fillText('MED-BAY X-RAY // KANE, G.', 14, 24);
  g.fillStyle = isAlert ? '#ff6a6a' : (hasScan ? '#4ef0ff' : '#4d7a96');
  const tag = st === 'ready' ? 'STANDBY' : (isAlert ? 'CRITICAL' : (hasProboscis ? 'ANOMALY' : 'POST-DETACH'));
  g.fillText(tag, w - 102, 24);

  if (!hasScan) {
    // Standby reticle
    g.strokeStyle = 'rgba(78, 240, 255, 0.28)';
    g.lineWidth = 1.5;
    g.strokeRect(112, 54, 160, 124);
    g.beginPath(); g.moveTo(192, 66); g.lineTo(192, 166); g.moveTo(128, 116); g.lineTo(256, 116); g.stroke();
    g.fillStyle = '#62a4c4';
    g.font = '700 14px ui-monospace, monospace';
    g.fillText('AWAITING BIOMETRIC SCAN', 92, 112);
    g.font = '600 12px ui-monospace, monospace';
    g.fillStyle = '#477a96';
    g.fillText('ACTIVATE MEDICAL SCANNER', 98, 134);
    l1XrayTex.needsUpdate = true;
    return;
  }

  // Radiograph: Skull (top-left) + Spine + Ribcage (center)
  const boneCol = 'rgba(185, 238, 255, 0.78)';
  const boneDim = 'rgba(120, 200, 235, 0.35)';
  // Skull & jaw
  g.strokeStyle = boneCol; g.lineWidth = 2.4;
  g.beginPath(); g.arc(92, 86, 26, Math.PI * 0.65, Math.PI * 2.15); g.stroke();
  g.beginPath(); g.moveTo(72, 104); g.lineTo(82, 120); g.lineTo(106, 118); g.lineTo(112, 102); g.stroke();
  // Eye socket
  g.fillStyle = 'rgba(8, 22, 34, 0.9)'; g.beginPath(); g.arc(102, 84, 6, 0, Math.PI * 2); g.fill();
  // Cervical & thoracic spine
  g.strokeStyle = boneDim; g.lineWidth = 5;
  g.beginPath(); g.moveTo(88, 118); g.quadraticCurveTo(108, 148, 178, 162); g.lineTo(298, 164); g.stroke();
  // Trachea / airway tube
  g.strokeStyle = 'rgba(90, 175, 215, 0.45)'; g.lineWidth = 6;
  g.beginPath(); g.moveTo(106, 112); g.quadraticCurveTo(132, 126, 186, 132); g.stroke();

  // Ribcage (6 rib arches across thorax)
  g.strokeStyle = boneCol; g.lineWidth = 2.6;
  for (let r = 0; r < 6; r++) {
    const rx = 164 + r * 20;
    const ryTop = 84 + Math.abs(r - 2.5) * 3.5;
    const ryBot = 172 - Math.abs(r - 2.5) * 3.5;
    g.beginPath();
    g.moveTo(rx, 162);
    g.bezierCurveTo(rx - 8, ryTop, rx + 16, ryTop, rx + 12, 128);
    g.stroke();
    g.beginPath();
    g.moveTo(rx, 162);
    g.bezierCurveTo(rx - 6, ryBot, rx + 14, ryBot, rx + 12, 128);
    g.stroke();
  }

  // Facehugger proboscis down the trachea (when attached)
  if (hasProboscis) {
    g.strokeStyle = isAlert ? '#ff6a4a' : '#ffd26a';
    g.lineWidth = 4.2;
    g.beginPath();
    g.moveTo(112, 92);
    g.bezierCurveTo(126, 108, 122, 124, 146, 128);
    g.quadraticCurveTo(166, 131, 186, 132);
    g.stroke();
    // Callout label for proboscis
    g.fillStyle = isAlert ? '#ff8888' : '#ffd26a';
    g.font = '700 11px ui-monospace, monospace';
    g.fillText('PROBOSCIS IN TRACHEA', 18, 152);
    g.strokeStyle = 'rgba(255, 210, 106, 0.65)'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(128, 140); g.lineTo(148, 129); g.stroke();
  } else {
    g.fillStyle = '#7dffa8';
    g.font = '700 11px ui-monospace, monospace';
    g.fillText('AIRWAY CLEAR', 22, 152);
  }

  // Glowing chest mass / embryo inside the ribcage (persists even after detachment!)
  const ex = 216, ey = 128;
  const grad = g.createRadialGradient(ex, ey, 3, ex, ey, 26 + pulse * 6);
  grad.addColorStop(0, 'rgba(255, 220, 120, 0.95)');
  grad.addColorStop(0.45, 'rgba(255, 110, 40, 0.65)');
  grad.addColorStop(1, 'rgba(255, 80, 20, 0)');
  g.fillStyle = grad;
  g.beginPath(); g.arc(ex, ey, 28 + pulse * 6, 0, Math.PI * 2); g.fill();
  // Organic embryo silhouette
  g.fillStyle = '#ffb84d';
  g.beginPath(); g.ellipse(ex, ey, 11, 7, -0.35, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(255, 190, 90, 0.85)'; g.lineWidth = 1.5;
  g.beginPath(); g.arc(ex, ey, 17 + pulse * 3, 0, Math.PI * 2); g.stroke();

  // Callout to chest mass
  g.strokeStyle = 'rgba(255, 184, 77, 0.8)'; g.lineWidth = 1.2;
  g.beginPath(); g.moveTo(232, 118); g.lineTo(266, 82); g.lineTo(366, 82); g.stroke();
  g.fillStyle = '#ffd26a';
  g.font = '700 11px ui-monospace, monospace';
  g.fillText('EMBRYO / CHEST MASS', 252, 76);
  g.fillStyle = '#ff9855';
  g.fillText(hasProboscis ? 'IMPLANT DETECTED' : 'STILL PRESENT', 268, 96);

  // Animated X-ray scan sweep bar
  const scanX = 16 + ((t * 95) % (w - 32));
  g.fillStyle = 'rgba(120, 240, 255, 0.18)';
  g.fillRect(scanX, 32, 8, h - 62);

  // Footer banner
  g.fillStyle = isAlert ? '#ff7a7a' : (hasProboscis ? '#ffd26a' : '#ffaa44');
  g.font = '700 12px ui-monospace, monospace';
  const foot = isAlert
    ? 'ALERT: AIRWAY CONSTRICTED · CHEST MASS'
    : (hasProboscis ? 'TRACHEA OCCLUDED · CHEST MASS DETECTED' : 'AIRWAY CLEAR · CHEST MASS PERSISTS');
  g.fillText(foot, 14, h - 14);
  l1XrayTex.needsUpdate = true;
}

function updateLevel1Infirmary(dt) {
  if (l1InfirmaryDoorOpen && l1InfirmaryDoorMesh) {
    l1InfirmaryDoorLift += (1 - l1InfirmaryDoorLift) * (1 - Math.exp(-dt * 5));
    l1InfirmaryDoorMesh.position.y = 1.17 + l1InfirmaryDoorLift * 2.5;
  }
  const inL1InfNow = !upperActive && !level3Active && !bayActive && !survivorActive && state === 'play' &&
    player.pos.x < -5.0 && player.pos.z > 19.5 && player.pos.z < 28.0;
  if (inL1InfNow) startOminousBass();
  else stopClip(ominousBassSnd);
  const nowT = performance.now() * 0.001;
  if (l1JoeState !== 'idle' && l1JoeState !== 'done' && l1JoeGroup) {
    // Ash & Dallas step back and just watch the Working Joe work
    const jwx = l1JoeGroup.position.x, jwz = l1JoeGroup.position.z;
    if (l1DallasGroup) l1DallasGroup.rotation.y = Math.atan2(-9.4 - jwx, 22.8 - jwz);
    if (l1AshGroup) {
      l1AshGroup.rotation.y = Math.atan2(-9.8 - jwx, 24.8 - jwz);
      if (l1AshGroup.userData.armR) l1AshGroup.userData.armR.rotation.x = 0;
    }
  } else {
    if (l1DallasGroup) l1DallasGroup.rotation.y = Math.PI + Math.sin(nowT * 0.9) * 0.14;
    if (l1AshGroup) {
      l1AshGroup.rotation.y = Math.sin(nowT * 0.7 + 1.0) * 0.12;
      if (l1AshGroup.userData.armR) l1AshGroup.userData.armR.rotation.x = Math.sin(nowT * 2.2) * 0.08;
    }
  }
  if (l1JoeState !== 'idle' && l1JoeState !== 'done' && l1JoeGroup) {
    l1JoeT += dt;
    if (l1JoeState === 'opening') {
      const u = Math.min(1, l1JoeT / 0.85);
      if (l1JoeGlassDoor) l1JoeGlassDoor.position.set(-10.95 + u * 1.1, 1.24, 25.96);
      if (l1JoeHead) l1JoeHead.rotation.x = lerp(0.22, 0, u);
      l1JoeGroup.position.set(-10.95, lerp(0.22, 0, smooth(u, 0.35, 1)), lerp(26.42, 25.85, smooth(u, 0.35, 1)));
      if (u >= 1) { l1JoeState = 'walk_to_box'; l1JoeT = 0; }
    } else if (l1JoeState === 'walk_to_box') {
      const u = Math.min(1, l1JoeT / 1.0);
      const sx = lerp(-10.95, -10.82, u), sz = lerp(25.85, 25.45, u);
      l1JoeGroup.position.set(sx, 0, sz);
      l1JoeGroup.rotation.y = lerpAngle(0, Math.PI / 2, smooth(u, 0, 0.7));
      const sw = Math.sin(l1JoeT * 10) * 0.42;
      if (l1JoeLegL) l1JoeLegL.rotation.x = sw; if (l1JoeLegR) l1JoeLegR.rotation.x = -sw;
      if (l1JoeArmL) l1JoeArmL.rotation.x = -sw * 0.5; if (l1JoeArmR) l1JoeArmR.rotation.x = sw * 0.5;
      if (u >= 1) {
        l1JoeState = 'open_box'; l1JoeT = 0;
        if (l1JoeLegL) l1JoeLegL.rotation.x = 0; if (l1JoeLegR) l1JoeLegR.rotation.x = 0;
        l1JoeGroup.rotation.y = Math.PI / 2;
        blip(620, 0.08, 'triangle', 0.05);
      }
    } else if (l1JoeState === 'open_box') {
      const u = Math.min(1, l1JoeT / 1.35);
      const reach = u < 0.4 ? smooth(u, 0, 0.4) : 1 - smooth(u, 0.75, 1);
      if (l1JoeArmL) l1JoeArmL.rotation.x = 1.05 * reach;
      if (l1JoeArmR) l1JoeArmR.rotation.x = 1.05 * reach;
      if (l1JoeHead) l1JoeHead.rotation.x = 0.25 * reach;
      if (l1MedBoxLid) l1MedBoxLid.rotation.z = 1.85 * smooth(u, 0.05, 0.48);
      if (u >= 0.58 && !l1MedClampHeld && l1MedClamp && l1JoeArmR) {
        l1MedClampHeld = true;
        l1JoeArmR.add(l1MedClamp);
        l1MedClamp.position.set(0, -0.52, -0.06);
        l1MedClamp.rotation.set(Math.PI / 2, 0, 0);
        blip(860, 0.08, 'square', 0.05);
        toast('WORKING JOE: "RETRIEVING SURGICAL EXTRACTOR."');
      }
      if (u >= 1) { l1JoeState = 'walk_to_kane'; l1JoeT = 0; }
    } else if (l1JoeState === 'walk_to_kane') {
      const u = Math.min(1, l1JoeT / 1.3);
      const sx = lerp(-10.82, -10.22, u), sz = lerp(25.45, 24.48, u);
      l1JoeGroup.position.set(sx, 0, sz);
      l1JoeGroup.rotation.y = lerpAngle(Math.PI / 2, Math.atan2(-10.82 - (-10.22), 25.45 - 24.48), Math.min(1, u * 3));
      const sw = Math.sin(l1JoeT * 10) * 0.42;
      if (l1JoeLegL) l1JoeLegL.rotation.x = sw; if (l1JoeLegR) l1JoeLegR.rotation.x = -sw;
      if (l1JoeArmL) l1JoeArmL.rotation.x = -sw * 0.5;
      if (l1JoeArmR) l1JoeArmR.rotation.x = 0.65;
      if (u >= 1) {
        l1JoeState = 'removing'; l1JoeT = 0;
        if (l1JoeLegL) l1JoeLegL.rotation.x = 0; if (l1JoeLegR) l1JoeLegR.rotation.x = 0;
        l1JoeGroup.rotation.y = Math.atan2(-10.22 - (-10.16), 24.48 - 23.8);
        playFacehuggerScreech();
      }
    } else if (l1JoeState === 'removing') {
      const u = Math.min(1, l1JoeT / 2.4);
      const reach = u < 0.35 ? smooth(u, 0, 0.35) : (u < 0.75 ? 1 : 1 - smooth(u, 0.75, 1));
      if (l1JoeArmL) l1JoeArmL.rotation.x = 1.15 * reach;
      if (l1JoeArmR) l1JoeArmR.rotation.x = 1.15 * reach;
      if (l1JoeHead) l1JoeHead.rotation.x = 0.25 * reach;
      const jawOpen = u < 0.3 ? smooth(u, 0.1, 0.3) * 0.42 : (u < 0.75 ? 0.04 : 0.0);
      if (l1MedClampJawL) l1MedClampJawL.rotation.y = jawOpen;
      if (l1MedClampJawR) l1MedClampJawR.rotation.y = -jawOpen;
      if (l1Facehugger && u >= 0.3) {
        const fu = smooth(u, 0.3, 0.85);
        l1Facehugger.position.set(lerp(-10.16, -9.95, fu), lerp(1.18, 0.08, fu * fu) + Math.sin(fu * Math.PI) * 0.22, lerp(23.8, 23.1, fu));
        l1Facehugger.rotation.set(fu * 0.5, fu * 1.2, fu * Math.PI);
      }
      if (u >= 1) {
        l1InfirmaryStage = 'detached';
        l1InfirmaryDone = true;
        l1KaneSitT = 0;
        score += POINTS;
        scoreBlip();
        toast('FACEHUGGER REMOVED BY WORKING JOE — KANE RECOVERED!');
        l1JoeState = 'walk_back_box';
        l1JoeT = 0;
      }
    } else if (l1JoeState === 'walk_back_box') {
      const u = Math.min(1, l1JoeT / 1.1);
      l1JoeGroup.position.set(lerp(-10.22, -10.82, u), 0, lerp(24.48, 25.45, u));
      l1JoeGroup.rotation.y = lerpAngle(Math.atan2(-10.22 - (-10.82), 24.48 - 25.45), Math.PI / 2, smooth(u, 0.65, 1));
      const sw = Math.sin(l1JoeT * 10) * 0.42;
      if (l1JoeLegL) l1JoeLegL.rotation.x = sw; if (l1JoeLegR) l1JoeLegR.rotation.x = -sw;
      if (l1JoeArmL) l1JoeArmL.rotation.x = -sw * 0.5;
      if (l1JoeArmR) l1JoeArmR.rotation.x = 0.65;
      if (u >= 1) {
        l1JoeState = 'close_box'; l1JoeT = 0;
        if (l1JoeLegL) l1JoeLegL.rotation.x = 0; if (l1JoeLegR) l1JoeLegR.rotation.x = 0;
      }
    } else if (l1JoeState === 'close_box') {
      const u = Math.min(1, l1JoeT / 0.9);
      const reach = 1 - smooth(u, 0.45, 1);
      if (l1JoeArmL) l1JoeArmL.rotation.x = 1.05 * reach;
      if (l1JoeArmR) l1JoeArmR.rotation.x = 1.05 * reach;
      if (u >= 0.3 && l1MedClampHeld && l1MedClamp) {
        l1MedClampHeld = false;
        scene.add(l1MedClamp);
        l1MedClamp.position.set(-11.48, 0.91, 25.45);
        l1MedClamp.rotation.set(0, Math.PI / 2, 0);
        blip(540, 0.06, 'triangle', 0.04);
      }
      if (l1MedBoxLid) l1MedBoxLid.rotation.z = 1.85 * (1 - smooth(u, 0.4, 0.95));
      if (u >= 1) { l1JoeState = 'walk_back'; l1JoeT = 0; }
    } else if (l1JoeState === 'walk_back') {
      const u = Math.min(1, l1JoeT / 1.2);
      l1JoeGroup.position.set(lerp(-10.82, -10.95, u), lerp(0, 0.22, smooth(u, 0.65, 1)), lerp(25.45, 26.42, u));
      l1JoeGroup.rotation.y = lerpAngle(Math.PI / 2, 0, smooth(u, 0.4, 1));
      const sw = Math.sin(l1JoeT * 10) * 0.42 * (1 - smooth(u, 0.7, 1));
      if (l1JoeLegL) l1JoeLegL.rotation.x = sw; if (l1JoeLegR) l1JoeLegR.rotation.x = -sw;
      if (l1JoeArmL) l1JoeArmL.rotation.x = -sw * 0.5; if (l1JoeArmR) l1JoeArmR.rotation.x = sw * 0.5;
      if (l1JoeGlassDoor && u > 0.65) l1JoeGlassDoor.position.set(-10.95 + (1 - (u - 0.65) / 0.35) * 1.1, 1.24, 25.96);
      if (u >= 1) {
        l1JoeState = 'done';
        l1JoeGroup.rotation.y = 0;
        if (l1JoeGlassDoor) l1JoeGlassDoor.position.set(-10.95, 1.24, 25.96);
        if (l1JoeCaseLedMat) l1JoeCaseLedMat.emissive.setHex(0xff3b28);
        if (l1JoeLight) l1JoeLight.color.setHex(0xff5238);
        if (l1JoeEyeMat) l1JoeEyeMat.emissiveIntensity = 0.0;
        if (l1JoeHead) l1JoeHead.rotation.x = 0.22;
      }
    }
  }
  if (l1Facehugger && l1InfirmaryStage !== 'detached') {
    const spd = l1InfirmaryStage === 'pulled' ? 14 : 4.5;
    for (const lg of l1FhLegs) lg.mesh.rotation.x = Math.sin(nowT * spd + lg.phase) * 0.22;
    if (l1FhTail) l1FhTail.scale.setScalar(l1InfirmaryStage === 'pulled' ? 0.86 : 1.0);
  }
  if (l1AcidSpot && l1AcidSpot.visible) {
    for (const d of l1AcidDrops) {
      const u = (nowT * 1.4 + d.phase) % 1;
      d.mesh.position.y = lerp(0.88, 0.04, u);
    }
  }
  if (l1InfirmaryStage === 'detaching') {
    l1InfirmaryT += dt;
    if (l1Facehugger) {
      const u = Math.min(1, l1InfirmaryT / 3.8);
      l1Facehugger.position.set(lerp(-10.16, -9.95, u), lerp(1.18, 0.08, u * u), lerp(23.8, 23.1, u));
      l1Facehugger.rotation.set(u * 0.5, u * 1.2, u * Math.PI);
    }
    if (l1InfirmaryT >= 3.8) {
      l1InfirmaryStage = 'detached';
      l1InfirmaryDone = true;
      l1KaneSitT = 0;
      score += POINTS;
      scoreBlip();
      toast('FACEHUGGER DETACHED & DEAD — KANE RECOVERED! HEAD TO MESS HALL');
    }
  }
  if (l1InfirmaryStage === 'detached' && l1KaneUpper) {
    l1KaneSitT = Math.min(1, l1KaneSitT + dt / 1.8);
    const su = smooth(l1KaneSitT, 0, 1);
    l1KaneUpper.rotation.z = -1.22 * su + (l1KaneSitT >= 1 ? Math.sin(nowT * 2.1) * 0.025 : 0);
  }
  if (player.pos.x < -5.0 && player.pos.z > 19.5 && player.pos.z < 28.0) {
    l1InfirmaryCrtAccum += dt;
    if (l1InfirmaryCrtAccum >= 0.08) { l1InfirmaryCrtAccum = 0; drawL1InfirmaryCrt(nowT); }
  }
}

function updateMessHall(dt) {
  updateLevel1Infirmary(dt);
  const nowSecBr = performance.now() * 0.001;
  if (messDoorOpen && messDoorMesh) {
    messDoorLift += (1 - messDoorLift) * (1 - Math.exp(-dt * 5));
    messDoorMesh.position.y = 1.17 + messDoorLift * 2.5;
  }
  if (messSceneState === 'playing') {
    messSceneT += dt;
    const t = messSceneT;
    const lookAtPlayer = (bx, bz) => yawForForward(new THREE.Vector3(player.pos.x - bx, 0, player.pos.z - bz));
    if (t < 5.0) {
      // Calm eating & chatter while player enters and looks around the Mess Hall
      const eatArmL = [messLamArmL, messDallasArmL, messParkerArmL, messBrettArmL, messAshArmL];
      for (let i = 0; i < eatArmL.length; i++) {
        if (eatArmL[i]) eatArmL[i].rotation.x = Math.sin(t * 2.2 + i * 1.3) * 0.14;
      }
    } else if (t < 7.0) {
      if (t >= 5.0 && t - dt < 5.0) {
        toast('KANE IS CHOKING — SOMETHING IS WRONG!');
      }
      if (messKaneSitGroup) {
        messKaneSitGroup.position.set(0.8 + Math.sin(t * 48) * 0.035, 0, 7.6 + Math.cos(t * 40) * 0.02);
        messKaneSitGroup.rotation.set(Math.sin(t * 36) * 0.06, Math.PI, Math.sin(t * 42) * 0.09);
      }
    } else if (t < 8.5) {
      if (t >= 7.0 && t - dt < 7.0) {
        playManScream();
        if (messTableBlood) messTableBlood.visible = true;
        if (messFloorBlood) messFloorBlood.visible = true;
        if (messBaby) messBaby.visible = true;
        for (const bd of messBloodDrops) bd.mesh.visible = true;
      }
      const bt = t - 7.0;
      for (const bd of messBloodDrops) {
        bd.mesh.position.set(bd.x0 + bd.vx * bt, Math.max(0.02, bd.y0 + bd.vy * bt - 4.9 * bt * bt), bd.z0 + bd.vz * bt);
      }
      if (t < 8.0) {
        const fu = smooth(t, 7.0, 7.85);
        if (messKaneSitGroup) {
          messKaneSitGroup.position.set(lerp(0.8, 1.15, fu), lerp(0, 0.20, fu), lerp(7.6, 6.85, fu));
          messKaneSitGroup.rotation.set(-fu * (Math.PI / 2 - 0.1), Math.PI - fu * 0.35, 0);
        }
        if (messKaneChair) {
          messKaneChair.position.set(lerp(0.8, 0.65, fu), lerp(0, 0.24, fu), lerp(7.6, 7.35, fu));
          messKaneChair.rotation.set(-fu * (Math.PI / 2 - 0.08), Math.PI, -fu * 0.25);
        }
      } else {
        if (messKaneSitGroup) messKaneSitGroup.visible = false;
        if (kaneGroup) kaneGroup.visible = true;
      }
      if (messBaby) {
        if (t < 7.8) {
          const pu = smooth(t, 7.0, 7.8);
          messBaby.position.set(0.8, 0.85 + Math.sin(pu * Math.PI) * 0.45, lerp(7.75, 8.35, pu));
          messBaby.rotation.set(0, lookAtPlayer(0.8, 8.35), 0);
        } else {
          const rear = Math.sin((t - 7.8) * 7) * 0.14;
          messBaby.position.set(0.8, 0.80 + Math.abs(Math.sin(t * 8)) * 0.05, 8.35);
          messBaby.rotation.set(rear, lookAtPlayer(0.8, 8.35), 0);
        }
      }
    } else if (t < 13.5) {
      if (t >= 8.5 && t - dt < 8.5) {
        stopClip(crowdChatterSnd);
        playFacehuggerThrill();
        toast('CHESTBURSTER! FOLLOW THE CREW TO THE EXIT!');
        if (messTableBlood) messTableBlood.scale.setScalar(1.65);
        if (messTableBlood2) messTableBlood2.visible = true;
        exitTarget = 1;
        if (messKaneSitGroup) messKaneSitGroup.visible = false;
        if (kaneGroup) kaneGroup.visible = true;
        for (const bd of messBloodDrops) bd.mesh.visible = false;
      }
      if (t >= 11.0 && t - dt < 11.0) {
        playFacehuggerThrill();
      }
      // Baby alien stays on the table hissing & looking at the player while everyone else leaves
      if (messBaby) {
        const rear = Math.sin(t * 8.5) * 0.16;
        messBaby.position.set(0.8, 0.80 + Math.abs(Math.sin(t * 9)) * 0.05, 8.95);
        messBaby.rotation.set(rear, lookAtPlayer(0.8, 8.95), 0);
      }
      const runners = [
        { grp: messLambertGroup, chair: messLambertChair, lL: messLamLegL, lR: messLamLegR, aL: messLamArmL, aR: messLamArmR, x0: 1.3, z0: 9.7, ry0: 0, wx: 1.4, wz: 5.8, t0: 8.5, t1: 11.2, cDx: 0.15, cDz: 0.35 },
        { grp: messDallasGroup, chair: messDallasChair, lL: messDallasLegL, lR: messDallasLegR, aL: messDallasArmL, aR: messDallasArmR, x0: -0.8, z0: 9.7, ry0: 0, wx: -1.5, wz: 5.8, t0: 8.6, t1: 11.4, cDx: -0.15, cDz: 0.35 },
        { grp: messBrettGroup, chair: messBrettChair, lL: messBrettLegL, lR: messBrettLegR, aL: messBrettArmL, aR: messBrettArmR, x0: -1.95, z0: 8.65, ry0: -Math.PI / 2, wx: -1.55, wz: 5.8, t0: 8.7, t1: 11.8, cDx: -0.35, cDz: 0 },
        { grp: messAshGroup, chair: messAshChair, lL: messAshLegL, lR: messAshLegR, aL: messAshArmL, aR: messAshArmR, x0: 1.95, z0: 8.65, ry0: Math.PI / 2, wx: 1.55, wz: 5.8, t0: 8.8, t1: 12.0, cDx: 0.35, cDz: 0 },
        { grp: messParkerGroup, chair: messParkerChair, lL: messParkerLegL, lR: messParkerLegR, aL: messParkerArmL, aR: messParkerArmR, x0: -0.8, z0: 7.6, ry0: Math.PI, wx: -0.25, wz: 3.2, t0: 8.9, t1: 12.6, cDx: -0.15, cDz: -0.35 }
      ];
      for (const r of runners) {
        if (r.chair && t < r.t0 + 0.5) {
          const cu = smooth(t, r.t0, r.t0 + 0.45);
          r.chair.position.set(r.x0 + r.cDx * cu, 0, r.z0 + r.cDz * cu);
        }
        if (!r.grp) continue;
        if (t < r.t0 + 0.35) {
          const su = smooth(t, r.t0, r.t0 + 0.35);
          r.grp.position.set(r.x0, lerp(-0.36, 0, su), r.z0);
          r.grp.rotation.y = r.ry0;
          if (r.lL) r.lL.rotation.x = lerp(Math.PI / 2, 0, su);
          if (r.lR) r.lR.rotation.x = lerp(Math.PI / 2, 0, su);
        } else {
          const ru = smooth(t, r.t0 + 0.35, r.t1);
          let rx, rz, dx, dz;
          if (ru < 0.45) {
            const u1 = ru / 0.45;
            rx = lerp(r.x0, r.wx, u1);
            rz = lerp(r.z0, r.wz, u1);
            dx = r.wx - r.x0; dz = r.wz - r.z0;
          } else {
            const u2 = (ru - 0.45) / 0.55;
            rx = lerp(r.wx, 0, u2);
            rz = lerp(r.wz, -0.8, u2);
            dx = -r.wx; dz = -0.8 - r.wz;
          }
          r.grp.position.set(rx, Math.abs(Math.sin(t * 14)) * 0.035, rz);
          if (Math.hypot(dx, dz) > 0.001) r.grp.rotation.y = yawForForward(new THREE.Vector3(dx, 0, dz));
          const sw = Math.sin(t * 14) * 0.65;
          if (r.lL) r.lL.rotation.x = sw;
          if (r.lR) r.lR.rotation.x = -sw;
          if (r.aL) r.aL.rotation.x = -sw * 0.85;
          if (r.aR) r.aR.rotation.x = sw * 0.85;
          if (ru >= 1) r.grp.visible = false;
        }
      }
    } else if (t < 16.5) {
      for (const g of [messLambertGroup, messDallasGroup, messParkerGroup, messBrettGroup, messAshGroup]) {
        if (g) g.visible = false;
      }
      if (messBaby) {
        if (t < 14.5) {
          const hu = smooth(t, 13.5, 14.5);
          messBaby.position.set(lerp(0.8, 0.4, hu), lerp(0.80, 0.0, hu) + Math.sin(hu * Math.PI) * 0.45, lerp(8.95, 6.8, hu));
          messBaby.rotation.set(0.08, yawForForward(new THREE.Vector3(-0.4, 0, -2.15)), Math.sin(t * 6) * 0.08);
        } else {
          const ru = smooth(t, 14.5, 16.3);
          const bx = lerp(0.4, 0.0, ru);
          const bz = lerp(6.8, -0.6, ru);
          messBaby.position.set(bx, Math.abs(Math.sin(t * 15)) * 0.05, bz);
          messBaby.rotation.set(0, yawForForward(new THREE.Vector3(-0.4, 0, -7.4)), 0);
          if (ru >= 1) messBaby.visible = false;
        }
      }
    } else {
      if (messBaby) messBaby.visible = false;
      for (const g of [messLambertGroup, messDallasGroup, messParkerGroup, messBrettGroup, messAshGroup]) {
        if (g) g.visible = false;
      }
      if (messKaneSitGroup) messKaneSitGroup.visible = false;
      if (kaneGroup) kaneGroup.visible = true;
      if (victimCamWho === 'kane' && victimCamPhase === 'eyes') endVictimEyes();
      hideCharBanner();
      exitTarget = 1;
      messSceneState = 'done';
    }
  }
  const showMessDrips = !!(messTableBlood && messTableBlood.visible);
  for (const d of messDripDrops) {
    d.mesh.visible = showMessDrips;
    if (showMessDrips) {
      const u = (nowSecBr * 0.95 + d.phase) % 1;
      d.mesh.position.y = lerp(d.topY, d.botY, u * u);
    }
  }
}

function drawBridgeTrackerScreen(distM, isRed, label, sweepAngle) {
  if (!bridgeTrackerCtx || !bridgeTrackerTex) return;
  const g = bridgeTrackerCtx;
  const w = bridgeTrackerCanvas.width, h = bridgeTrackerCanvas.height;
  const cx = w / 2, cy = h * 0.72;
  g.fillStyle = '#031209';
  g.fillRect(0, 0, w, h);
  g.strokeStyle = isRed ? 'rgba(255, 86, 68, 0.45)' : 'rgba(57, 255, 136, 0.45)';
  g.lineWidth = 2;
  for (const r of [42, 86, 130]) {
    g.beginPath(); g.arc(cx, cy, r, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
  }
  g.beginPath();
  g.moveTo(cx, cy); g.lineTo(cx - 102, cy - 95);
  g.moveTo(cx, cy); g.lineTo(cx + 102, cy - 95);
  g.stroke();
  // Sweep line
  const sx = cx + Math.sin(sweepAngle) * 130;
  const sy = cy - Math.cos(sweepAngle) * 130;
  g.strokeStyle = isRed ? 'rgba(255, 110, 90, 0.7)' : 'rgba(125, 255, 168, 0.65)';
  g.beginPath(); g.moveTo(cx, cy); g.lineTo(sx, sy); g.stroke();
  if (distM !== null) {
    const pr = clamp(distM / 18.0, 0.04, 1.0) * 124;
    const pulse = 0.55 + 0.45 * Math.sin(performance.now() * 0.018);
    g.fillStyle = isRed ? 'rgba(255, 77, 58, ' + pulse + ')' : 'rgba(125, 255, 168, ' + pulse + ')';
    g.beginPath(); g.arc(cx - 10, cy - pr, 9.5, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = isRed ? '#ff6a56' : '#7dffa8';
  g.font = '700 22px ui-monospace, monospace';
  g.textAlign = 'center';
  g.fillText(label, cx, h - 16);
  bridgeTrackerTex.needsUpdate = true;
}

function updateBridge(dt) {
  const onBridgeNow = !upperActive && !level3Active && !bayActive && !survivorActive && state === 'play' &&
    ((player.pos.x > 6.1 && player.pos.z >= -2.5 && player.pos.z <= 7.6) || (victimCamWho === 'dallas' && victimCamPhase === 'eyes'));
  if (onBridgeNow) startBridgeAmbience();
  else stopClip(bridgeAmbienceSnd);
  const inCryoBayNow = !upperActive && !level3Active && !bayActive && !survivorActive && state === 'play' &&
    player.pos.z > Z_BACK && player.pos.x <= 6.2;
  if (inCryoBayNow) startSpaceWhiteNoise();
  else stopClip(spaceWhiteNoiseSnd);
  const inL1InfNow = !upperActive && !level3Active && !bayActive && !survivorActive && state === 'play' &&
    player.pos.x < -5.0 && player.pos.z > 19.5 && player.pos.z < 28.0;
  const inL1HallNow = !upperActive && !level3Active && !bayActive && !survivorActive && state === 'play' &&
    !onBridgeNow && !inCryoBayNow && !inL1InfNow && ashSceneState !== 'sneaking' && ashSceneState !== 'speaking' && ashSceneState !== 'playing';
  if (inL1HallNow) startAirplaneWhiteNoise();
  else stopClip(airplaneWhiteNoiseSnd);
  if (bridgeDoorOpen && bridgeDoorMesh) {
    bridgeDoorLift += (1 - bridgeDoorLift) * (1 - Math.exp(-dt * 5));
    bridgeDoorMesh.position.y = 1.17 + bridgeDoorLift * 2.5;
  }
  if (!bridgeVisited && bridgeDoorOpen && player.pos.x > 6.2) {
    bridgeVisited = true;
    toast('MU-TH-UR 6000 UNLOCKED — HEAD WEST TO COMPUTER ROOM');
  }
  if (bridgeSceneState === 'idle') {
    if (bridgeTrackerLastDraw < 0 || performance.now() - bridgeTrackerLastDraw > 120) {
      bridgeTrackerLastDraw = performance.now();
      drawBridgeTrackerScreen(null, false, 'STANDBY // --.-m', Math.sin(performance.now() * 0.002) * 0.65);
    }
  }
  if (bridgeSceneState === 'playing') {
    bridgeSceneT += dt;
    const t = bridgeSceneT;
    if (t >= 18.15 && victimCamWho === 'dallas' && victimCamPhase === 'eyes') endVictimEyes();
    if (holdVictimStare('dallas', t, dt, 16.15, () => { bridgeSceneT = 16.15 - 0.0001; })) {
      // Ambush clock stays put until Dallas has seen the teeth.
    } else {
    const y0 = 0;
    // Dallas watches the tracker, stands up and draws his sidearm at 6.2s when it closes in on the vent
    if (t < 12.0) {
      const trackerX = 10.95, trackerZ = 6.72;
      const ventX = 8.4, ventZ = -2.5;
      const lookVent = t < 9.5 ? smooth(t, 5.2, 9.5) * 0.72 : (t < 10.6 ? 1.0 : 1.0 - smooth(t, 10.6, 11.8));
      const swivelIn = smooth(t, 0.0, 0.85);
      const standU = smooth(t, 6.2, 6.75);
      const exitU = smooth(t, 6.2, 7.25);
      const dX = 10.95;
      const dZ = lerp(5.85, 4.25, exitU);
      if (bridgeDallasSitGroup) {
        bridgeDallasSitGroup.visible = true;
        bridgeDallasSitGroup.position.set(dX, lerp(y0 - 0.34, y0, standU), dZ);
        const legAng = lerp(-Math.PI / 2, 0, standU);
        const kneeAng = lerp(Math.PI / 2, 0, standU);
        if (bdLegL) bdLegL.rotation.x = legAng;
        if (bdLegR) bdLegR.rotation.x = legAng;
        if (bdKneeL) bdKneeL.rotation.x = kneeAng;
        if (bdKneeR) bdKneeR.rotation.x = kneeAng;
        const ryTracker = Math.atan2(trackerX - dX, trackerZ - dZ);
        const ryVent = Math.atan2(ventX - dX, ventZ - dZ);
        let diff = ryVent - ryTracker;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        const sway = Math.sin(t * 2.0) * 0.08 * (1 - standU * 0.5);
        const aimRy = ryTracker + diff * lookVent + sway;
        let initDiff = aimRy;
        while (initDiff > Math.PI) initDiff -= Math.PI * 2;
        while (initDiff < -Math.PI) initDiff += Math.PI * 2;
        const finalRy = initDiff * swivelIn;
        bridgeDallasSitGroup.rotation.set(0, finalRy, 0);
        if (bridgeDallasChair && t < 6.4) bridgeDallasChair.rotation.y = finalRy;
        if (bridgeDallasGun) {
          bridgeDallasGun.visible = t >= 6.3;
          const lower = t >= 10.3 ? smooth(t, 10.3, 11.2) : 0;
          const gy = lerp(y0 + 0.85, y0 + 1.24, standU) - lower * 0.16;
          bridgeDallasGun.position.set(dX + Math.sin(finalRy) * 0.42, gy, dZ + Math.cos(finalRy) * 0.42);
          bridgeDallasGun.rotation.set(lower * 0.42, finalRy, 0);
        }
      }
    }

    if (t < 9.5) {
      // Phase 1: Blip closes slowly from 18.0m -> 0.2m with faster, louder beeps and dimming lights
      const u = t / 9.5;
      const distM = lerp(18.0, 0.2, Math.pow(u, 0.92));
      const isRed = distM < 7.0;
      const dim = lerp(1.0, 0.38, smooth(t, 2.5, 9.2));
      const flicker = t > 7.2 ? (0.85 + 0.15 * Math.sin(t * 37)) : 1.0;
      for (const bl of bridgeLights) bl.light.intensity = bl.base * dim * flicker;
      bridgeTrackerPingT -= dt;
      if (bridgeTrackerPingT <= 0) {
        bridgeTrackerPingT = clamp(lerp(1.15, 0.18, u * u), 0.18, 1.18);
        playMotionBlip(isRed, lerp(0.40, 0.95, u));
        if (bridgeTrackerLight) {
          bridgeTrackerLight.color.setHex(isRed ? 0xff4d3a : 0x39ff88);
          bridgeTrackerLight.intensity = isRed ? 1.6 : 1.0;
        }
      } else if (bridgeTrackerLight) {
        bridgeTrackerLight.intensity = Math.max(0.35, bridgeTrackerLight.intensity - dt * 2.4);
      }
      if (performance.now() - bridgeTrackerLastDraw > 50) {
        bridgeTrackerLastDraw = performance.now();
        drawBridgeTrackerScreen(distM, isRed, distM.toFixed(1) + 'm', Math.sin(t * 2.8) * 0.7);
      }
      if (t >= 1.6 && t - dt < 1.6) toast('MOTION TRACKER: SIGNAL APPROACHING');
      if (t >= 6.2 && t - dt < 6.2) toast('IT\'S IN THE WALL VENT — DALLAS DREW HIS SIDEARM!');
    } else if (t < 12.0) {
      // Phase 2: Option B Fake-Out — Left-wall crawl vent pops open and Jonesy runs out
      if (t >= 9.5 && t - dt < 9.5) {
        playMotionBlip(true, 1.0);
        noiseBurst(0.14, 0.28, 320);
        playCatMeow(false);
        drawBridgeTrackerScreen(0.0, true, '0.0m // CONTACT', 0);
      }
      if (bridgeVentDoor) {
        bridgeVentDoor.rotation.y = -2.25 * smooth(t, 9.5, 9.8);
      }
      if (t >= 10.1 && t - dt < 10.1) {
        toast('FALSE ALARM — JUST JONESY!');
        drawBridgeTrackerScreen(null, false, 'CLEAR // --.-m', 0);
      }
      const recover = smooth(t, 10.1, 11.4);
      for (const bl of bridgeLights) bl.light.intensity = bl.base * lerp(0.4, 0.95, recover);
      if (bridgeTrackerLight) {
        bridgeTrackerLight.color.setHex(0x39ff88);
        bridgeTrackerLight.intensity = 0.5;
      }
      if (t >= 10.8 && t - dt < 10.8) playCatMeow(true);
      if (bridgeJonesyGroup) {
        bridgeJonesyGroup.visible = t < 11.98;
        if (bridgeJonesyGroup.visible) {
          let jx, jy, jz, dx, dz;
          if (t < 10.25) {
            const u1 = smooth(t, 9.55, 10.25);
            jx = lerp(8.4, 10.15, u1); jz = lerp(-2.35, 5.15, u1);
            jy = y0 + Math.abs(Math.sin(t * 20)) * 0.04;
            dx = 10.15 - 8.4; dz = 5.15 - (-2.35);
          } else if (t < 10.75) {
            const u2 = smooth(t, 10.25, 10.75);
            jx = lerp(10.15, 10.95, u2); jz = lerp(5.15, 6.72, u2);
            jy = lerp(y0, y0 + 1.24, u2) + Math.sin(u2 * Math.PI) * 0.45;
            dx = 10.95 - 10.15; dz = 6.72 - 5.15;
          } else if (t < 11.45) {
            jx = 10.95; jz = 6.72; jy = y0 + 1.24;
            dx = 10.95 - 10.95; dz = 4.25 - 6.72;
          } else {
            const u3 = smooth(t, 11.45, 11.98);
            jx = lerp(10.95, 12.25, u3); jz = lerp(6.72, 4.65, u3);
            jy = lerp(y0 + 1.24, y0, u3) + Math.sin(u3 * Math.PI) * 0.35;
            dx = 12.25 - 10.95; dz = 4.65 - 6.72;
          }
          bridgeJonesyGroup.position.set(jx, jy, jz);
          bridgeJonesyGroup.rotation.y = yawForForward(new THREE.Vector3(dx, 0, dz));
          if (bridgeJonesyTail) bridgeJonesyTail.rotation.z = Math.sin(t * 14) * 0.35;
        }
      }
      if (performance.now() - bridgeTrackerLastDraw > 80 && t >= 10.2) {
        bridgeTrackerLastDraw = performance.now();
        drawBridgeTrackerScreen(null, false, 'CLEAR // --.-m', Math.sin(t * 2.2) * 0.65);
      }
    } else if (t < 12.6) {
      // Phase 3: Sudden real signal overhead — Dallas whips around and aims at the far-corner vent
      if (t >= 12.0 && t - dt < 12.0) {
        stopClip(crowdChatterSnd);
        playMotionBlip(true, 1.0);
        drawBridgeTrackerScreen(0.4, true, '0.4m // OVERHEAD!', 0);
        if (bridgeTrackerLight) { bridgeTrackerLight.color.setHex(0xff3322); bridgeTrackerLight.intensity = 2.0; }
      }
      if (t >= 12.25 && t - dt < 12.25) playMotionBlip(true, 1.0);
      for (const bl of bridgeLights) bl.light.intensity = bl.base * 0.35;
      const su = smooth(t, 12.0, 12.45);
      const aimVentYaw = Math.atan2(14.85 - 10.95, -1.85 - 4.25);
      const ryTracker = Math.atan2(10.95 - 10.95, 6.72 - 4.25);
      if (bridgeDallasSitGroup) {
        bridgeDallasSitGroup.position.set(10.95, y0, 4.25);
        bridgeDallasSitGroup.rotation.set(0, lerpAngle(ryTracker, aimVentYaw, su), 0);
      }
      if (bridgeDallasGun) {
        bridgeDallasGun.visible = true;
        bridgeDallasGun.position.set(10.95 + Math.sin(aimVentYaw) * 0.42, y0 + 1.24, 4.25 + Math.cos(aimVentYaw) * 0.42);
        bridgeDallasGun.rotation.set(0, aimVentYaw, 0);
      }
    } else {
      // Phase 4: Dallas last stand (shots 1 & 2 trigger fear1 recoil + flank crawl + ambush + return climb)
      if (t < 17.55) {
        document.getElementById('redflash').style.opacity = String(0.24 + 0.18 * Math.sin(t * 18));
      } else if (t - dt < 17.55) {
        document.getElementById('redflash').style.opacity = '0';
      }
      const ventYaw = yawForForward(new THREE.Vector3(11.85 - 14.85, 0, 3.65 - (-1.85)));
      const retYaw = yawForForward(new THREE.Vector3(14.85 - 11.65, 0, (-1.85) - 3.85));

      let ax = 14.85, ay = y0, az = -1.85, ary = ventYaw, arx = 0, aAnim = 'attack3';
      if (t < 13.2) {
        const fu = smooth(t, 12.6, 13.2);
        ay = lerp(y0 + 3.2, y0, fu * fu);
        arx = lerp(0.2, 0.0, fu);
        aAnim = 'attack3';
        if (t >= 13.1 && t - dt < 13.1) { noiseBurst(0.32, 0.45, 90); playAlienHiss(); }
      } else if (t < 14.35) {
        if (t >= 13.35 && t - dt < 13.35) {
          if (bridgeXenoRig) { bridgeXenoRig._animCooldown = 0; bridgeXenoRig._fearT = 0.55; }
          playAlienHiss();
        }
        if (t >= 13.85 && t - dt < 13.85) {
          if (bridgeXenoRig) { bridgeXenoRig._animCooldown = 0; bridgeXenoRig._fearT = 0.55; }
          playAlienHiss();
        }
        const rx = smooth(t, 13.35, 14.35);
        ax = lerp(14.85, 15.1, Math.sin(rx * Math.PI));
        az = lerp(-1.85, -1.45, rx);
        ary = yawForForward(new THREE.Vector3(10.95 - ax, 0, 4.25 - az));
        aAnim = t >= 13.35 ? 'fear1' : 'idle';
      } else if (t < 16.15) {
        if (t >= 14.35 && t - dt < 14.35) {
          if (bridgeXenoRig) { bridgeXenoRig._animCooldown = 0; bridgeXenoRig._fearT = 0; }
          playAlienHiss();
        }
        const cu = smooth(t, 14.35, 16.15);
        const bx = 14.0, bz = 1.45;
        const m = 1 - cu;
        ax = m * m * 14.85 + 2 * m * cu * bx + cu * cu * 11.85;
        az = m * m * (-1.45) + 2 * m * cu * bz + cu * cu * 3.65;
        const dx = 2 * m * (bx - 14.85) + 2 * cu * (11.85 - bx);
        const dz = 2 * m * (bz - (-1.45)) + 2 * cu * (3.65 - bz);
        ary = yawForForward(new THREE.Vector3(dx, 0, dz));
        aAnim = 'run';
      } else if (t < 17.65) {
        if (t >= 16.15 && t - dt < 16.15) {
          if (bridgeXenoRig) bridgeXenoRig._animCooldown = 0;
          playAlienHiss();
          playManScream();
          noiseBurst(0.32, 0.45, 90);
          toast('XENOMORPH AMBUSHED DALLAS!');
        }
        const au = smooth(t, 16.15, 17.65);
        ax = lerp(11.85, 11.65, au);
        az = lerp(3.65, 3.85, au);
        ary = lerpAngle(ventYaw, yawForForward(new THREE.Vector3(10.95 - ax, 0, 4.25 - az)), au);
        aAnim = 'attack1';
      } else if (t < 18.75) {
        if (t >= 17.65 && t - dt < 17.65) {
          if (bridgeXenoRig) bridgeXenoRig._animCooldown = 0;
          playAlienHiss();
        }
        const wu = smooth(t, 17.65, 18.75);
        ax = lerp(11.65, 14.85, wu);
        az = lerp(3.85, -1.85, wu);
        ary = lerpAngle(Math.PI / 2, retYaw, Math.min(1, wu * 4));
        aAnim = 'run';
      } else if (t < 19.45) {
        if (t >= 18.75 && t - dt < 18.75) {
          if (bridgeXenoRig) bridgeXenoRig._animCooldown = 0;
        }
        const uu = smooth(t, 18.75, 19.45);
        ax = 14.85;
        ay = lerp(y0, y0 + 3.2, uu);
        az = -1.85;
        ary = retYaw;
        arx = -0.22 * uu;
        aAnim = 'vent_climb_in';
      }

      if (t < 19.45 && bridgeXenoRig && bridgeXenoRig.root) {
        bridgeXenoRig.root.visible = true;
        if (useGlbXenomorph && (!bridgeXenoRig.glbGroup || !bridgeXenoRig.glbGroup.visible)) {
          syncRigGlbDemo(bridgeXenoRig);
        }
        if (bridgeXenoRig.glbActions && bridgeXenoRig.glbMixer) {
          const nextAct = bridgeXenoRig.glbActions[aAnim] || bridgeXenoRig.glbActions.walk || bridgeXenoRig.glbActions.idle;
          if (nextAct && bridgeXenoRig.glbCurAction !== nextAct) {
            bridgeXenoRig.glbMixer.stopAllAction();
            nextAct.reset();
            nextAct.enabled = true;
            nextAct.paused = false;
            nextAct.setLoop(THREE.LoopRepeat, Infinity);
            nextAct.setEffectiveWeight(1.0);
            nextAct.setEffectiveTimeScale(aAnim === 'run' ? 1.45 : (aAnim === 'walk' ? 1.85 : 1.0));
            nextAct.play();
            bridgeXenoRig.glbCurAction = nextAct;
            bridgeXenoRig._animName = aAnim;
            bridgeXenoRig._customAnim = aAnim;
            bridgeXenoRig._animCooldown = 0;
            bridgeXenoRig._fearT = 0;
          }
        }
        bridgeXenoRig.root.position.set(ax, ay, az);
        bridgeXenoRig.root.rotation.set(arx, ary, 0);
        easeXenoFromStare(bridgeXenoRig, 'dallas', t, 16.15);
        if (bridgeXenoRig.jaw) bridgeXenoRig.jaw.rotation.x = aAnim === 'attack1' ? 0.38 : 0;
        if (bridgeXenoRig.inner) bridgeXenoRig.inner.visible = !useGlbXenomorph && aAnim === 'attack1';
        if (bridgeXenoRig.mawLight) bridgeXenoRig.mawLight.intensity = aAnim === 'vent_climb_in' ? 2.0 * (1 - smooth(t, 18.75, 19.45)) : 1.9;
      }

      // Dallas aiming + 3 sidearm shots + muzzle flash + tracer beam + gun drop
      const aimYaw = Math.atan2(ax - 10.95, az - 4.25);
      const shotTimes = [13.35, 13.85, 15.05];
      let shotFlash = 0;
      for (const st of shotTimes) {
        if (t >= st && t - dt < st) {
          playPistolFire();
          biteShake = Math.max(biteShake, 0.009);
        }
        if (t >= st && t < st + 0.09) {
          shotFlash = Math.max(shotFlash, 1 - (t - st) / 0.09);
        }
      }
      if (t < 16.15) {
        const recoil = shotFlash * 0.14;
        if (bridgeDallasSitGroup) {
          bridgeDallasSitGroup.position.set(10.95 - Math.sin(aimYaw) * recoil * 0.4, y0, 4.25 - Math.cos(aimYaw) * recoil * 0.4);
          bridgeDallasSitGroup.rotation.set(-recoil * 0.45, aimYaw, 0);
        }
        const gx = 10.95 + Math.sin(aimYaw) * (0.42 - recoil * 0.5);
        const gz = 4.25 + Math.cos(aimYaw) * (0.42 - recoil * 0.5);
        const gy = y0 + 1.24 + recoil * 0.15;
        if (bridgeDallasGun) {
          bridgeDallasGun.visible = true;
          bridgeDallasGun.position.set(gx, gy, gz);
          bridgeDallasGun.rotation.set(-recoil * 0.6, aimYaw, 0);
        }
        if (bridgeDallasMuzzleLight) {
          bridgeDallasMuzzleLight.position.set(gx + Math.sin(aimYaw) * 0.34, gy + 0.03, gz + Math.cos(aimYaw) * 0.34);
          bridgeDallasMuzzleLight.intensity = shotFlash * 5.2;
        }
        if (bridgeDallasTracer) {
          if (shotFlash > 0.15) {
            const p0 = new THREE.Vector3(gx + Math.sin(aimYaw) * 0.32, gy + 0.02, gz + Math.cos(aimYaw) * 0.32);
            const p1 = new THREE.Vector3(ax, ay + 1.28, az);
            const dist = p0.distanceTo(p1);
            bridgeDallasTracer.visible = true;
            bridgeDallasTracer.position.copy(p0).lerp(p1, 0.5);
            bridgeDallasTracer.scale.set(1, 1, Math.max(0.1, dist));
            bridgeDallasTracer.lookAt(p1);
          } else {
            bridgeDallasTracer.visible = false;
          }
        }
      } else {
        if (bridgeDallasMuzzleLight) bridgeDallasMuzzleLight.intensity = 0;
        if (bridgeDallasTracer) bridgeDallasTracer.visible = false;
        if (t < 17.65) {
          const au = smooth(t, 16.15, 17.65);
          const thrash = Math.sin(t * 28) * 0.14 * (1 - au);
          const fallYaw = Math.atan2(11.85 - 10.95, 3.65 - 4.25);
          if (bridgeDallasSitGroup) {
            bridgeDallasSitGroup.position.set(
              lerp(10.95, 11.35, au) + Math.sin(t * 32) * 0.03 * (1 - au),
              lerp(y0, y0 + 0.16, au * au),
              lerp(4.25, 3.95, au) + Math.cos(t * 26) * 0.02 * (1 - au)
            );
            bridgeDallasSitGroup.rotation.set(lerp(0, -Math.PI * 0.44, au), lerpAngle(aimYaw, fallYaw, au), lerp(thrash, 0.25, au));
          }
          if (bridgeDallasGun) {
            const du = smooth(t, 16.15, 16.75);
            bridgeDallasGun.visible = true;
            bridgeDallasGun.position.set(
              lerp(11.2, 10.45, du),
              lerp(y0 + 1.15, y0 + 0.04, du * du) + Math.sin(du * Math.PI) * 0.18,
              lerp(4.05, 3.65, du)
            );
            bridgeDallasGun.rotation.set(lerp(0, Math.PI * 0.45, du), lerp(aimYaw, 0.7, du), lerp(0, 1.4, du));
          }
        }
      }
      if (t >= 19.45 && t - dt < 19.45) {
        const fallYaw = Math.atan2(11.85 - 10.95, 3.65 - 4.25);
        if (bridgeDallasSitGroup) bridgeDallasSitGroup.visible = false;
        if (bridgeXenoRig && bridgeXenoRig.root) { bridgeXenoRig._customAnim = null; bridgeXenoRig.root.visible = false; }
        if (dallasGroup) {
          dallasGroup.visible = true;
          dallasGroup.position.set(11.35, y0 + 0.16, 3.95);
          dallasGroup.rotation.set(-Math.PI * 0.44, fallYaw, 0.25);
        }
        playAlienHiss();
      }
      if (t >= 19.6) {
        for (const g of [bridgeParkerGroup, bridgeBrettGroup]) {
          if (g) g.visible = false;
        }
        for (const bl of bridgeLights) bl.light.intensity = bl.base;
        if (bridgeTrackerLight) { bridgeTrackerLight.color.setHex(0x39ff88); bridgeTrackerLight.intensity = 0.6; }
        drawBridgeTrackerScreen(null, false, 'NO SIGNAL // --.-m', 0);
        bridgeSceneState = 'done';
      }
    }
    }
  }

}

function updateScienceLab(dt) {
  if (ashDoorOpen && ashDoorMesh) {
    ashDoorLift += (1 - ashDoorLift) * (1 - Math.exp(-dt * 5));
    ashDoorMesh.position.y = 1.17 + ashDoorLift * 2.5;
  }
  const nowSec = performance.now() * 0.001;
  if (ashSceneState === 'idle') {
    if (ashAliveGroup) ashAliveGroup.visible = false;
  } else if (ashSceneState === 'sneaking') {
    ashSceneT += dt;
    const t = ashSceneT;
    const SCI_OX = 2.79, SCI_OZ = 4.1;
    const pLocalX = ashPlayerStartX - SCI_OX;
    const pLocalZ = ashPlayerStartZ - SCI_OZ;
    const stopX = Math.min(-9.5, pLocalX + 1.05);
    const u = smooth(t, 0, 2.5);
    if (t >= 0.4 && t - dt < 0.4) {
      playAshCanYouHearMe();
      toast('ASH: "YOU SHOULDN\'T HAVE READ THAT, RIPLEY."');
    }
    if (ashAliveGroup) {
      ashAliveGroup.visible = true;
      ashAliveGroup.position.set(lerp(ashSneakStartX, stopX, u), Math.abs(Math.sin(t * 7.5)) * 0.025, lerp(ashSneakStartZ, pLocalZ, u));
      ashAliveGroup.rotation.y = yawForForward(new THREE.Vector3(player.pos.x - (ashAliveGroup.position.x + SCI_OX), 0, player.pos.z - (ashAliveGroup.position.z + SCI_OZ)));
      const sw = Math.sin(t * 7.5) * 0.35;
      if (ashAliveLegL) ashAliveLegL.rotation.x = sw;
      if (ashAliveLegR) ashAliveLegR.rotation.x = -sw;
      if (ashAliveArmL) ashAliveArmL.rotation.x = lerp(0.15, 0.95, u);
      if (ashAliveArmR) ashAliveArmR.rotation.x = lerp(0.15, 0.95, u);
      if (ashAliveBrowL) { ashAliveBrowL.rotation.z = lerp(0, -0.35, u); ashAliveBrowL.position.y = 0.116; }
      if (ashAliveBrowR) { ashAliveBrowR.rotation.z = lerp(0, 0.35, u); ashAliveBrowR.position.y = 0.116; }
    }
    if (t >= 0.55 && t - dt < 0.55) startSuddenPanic();
    if (t >= 1.55) {
      const turnU = smooth(t, 1.55, 2.45);
      const targetYaw = yawForForward(new THREE.Vector3((ashAliveGroup.position.x + SCI_OX) - player.pos.x, 0, (ashAliveGroup.position.z + SCI_OZ) - player.pos.z));
      yaw = lerpAngle(yaw, targetYaw, Math.min(1, turnU * dt * 8 + 0.08));
    }
    if (t >= 2.55) {
      ashSceneState = 'playing';
      ashSceneT = 0;
      ashSneakStartX = ashAliveGroup ? ashAliveGroup.position.x : stopX;
      ashSneakStartZ = ashAliveGroup ? ashAliveGroup.position.z : pLocalZ;
    }
  } else if (ashSceneState === 'speaking') {
    ashSceneT += dt;
    if (ashSceneT >= 0.6 && ashSceneT - dt < 0.6) startSuddenPanic();
    if (ashAliveGroup) {
      ashAliveGroup.position.set(-12.0, 0, -6.3);
      ashAliveGroup.rotation.y = yawForForward(new THREE.Vector3(player.pos.x - (-12.0 + 2.79), 0, player.pos.z - (-6.3 + 4.1)));
    }
    if (ashSceneT >= 2.6) {
      ashSceneState = 'playing';
      ashSceneT = 0;
      ashPlayerStartX = player.pos.x;
      ashPlayerStartZ = player.pos.z;
    }
  } else if (ashSceneState === 'playing') {
    if (ashAliveHead) ashAliveHead.rotation.x = -0.14;
    if (ashAliveBrowL) { ashAliveBrowL.rotation.z = -0.45; ashAliveBrowL.position.y = 0.114; }
    if (ashAliveBrowR) { ashAliveBrowR.rotation.z = 0.45; ashAliveBrowR.position.y = 0.114; }
    if (ashAliveBrowCrease) ashAliveBrowCrease.visible = true;
    if (ashAliveMouth) { ashAliveMouth.scale.set(1.25, 2.8, 1.0); ashAliveMouth.material.color.setHex(0x2e0c0c); }
    if (ashAliveTeeth) ashAliveTeeth.visible = true;
    const SCI_OX = 2.79, SCI_OZ = 4.1;
    const pLocalX = ashPlayerStartX - SCI_OX;
    const pLocalZ = ashPlayerStartZ - SCI_OZ;
    const targetAx = Math.min(-9.4, pLocalX + 0.78);
    const targetAz = pLocalZ;
    const cornerWorldX = -9.05 + SCI_OX;
    const cornerWorldZ = -6.3 + SCI_OZ;
    const fightWorldX = -11.85 + SCI_OX;
    const fightWorldZ = -6.05 + SCI_OZ;
    ashSceneT += dt;
    const t = ashSceneT;
    if (t < 4.5) {
      const u = smooth(t, 0, 0.5);
      if (t - dt <= 0) {
        toast('ASH IS ATTACKING YOU!');
      }
      if (ashAliveGroup) {
        ashAliveGroup.visible = true;
        ashAliveGroup.position.set(lerp(ashSneakStartX, targetAx, u) + Math.sin(t * 24) * 0.03, 0, lerp(ashSneakStartZ, targetAz, u));
        ashAliveGroup.rotation.y = yawForForward(new THREE.Vector3(player.pos.x - (ashAliveGroup.position.x + SCI_OX), 0, player.pos.z - (ashAliveGroup.position.z + SCI_OZ)));
        if (ashAliveArmL) ashAliveArmL.rotation.x = 1.45 + Math.sin(t * 22) * 0.25;
        if (ashAliveArmR) ashAliveArmR.rotation.x = 1.45 - Math.sin(t * 22) * 0.25;
      }
      yaw = yawForForward(new THREE.Vector3((ashAliveGroup.position.x + SCI_OX) - player.pos.x, 0, (ashAliveGroup.position.z + SCI_OZ) - player.pos.z));
      pitch = -0.09;
      roll = Math.sin(t * 28) * 0.055;
      document.getElementById('redflash').style.opacity = String(0.24 + 0.18 * Math.sin(t * 18));
    } else if (t < 6.1) {
      const u = smooth(t, 4.5, 6.1);
      if (t >= 4.5 && t - dt < 4.5) {
        toast('PARKER PULLS ASH OFF YOU!');
      }
      roll = 0;
      document.getElementById('redflash').style.opacity = '0';
      if (ashAliveGroup) {
        ashAliveGroup.position.set(lerp(targetAx, -12.2, u), 0, lerp(targetAz, -6.0, u));
        ashAliveGroup.rotation.y = yawForForward(new THREE.Vector3(1, 0, 0));
        if (ashAliveArmL) ashAliveArmL.rotation.x = 0;
        if (ashAliveArmR) ashAliveArmR.rotation.x = 0;
      }
      if (sciParkerGroup) {
        sciParkerGroup.visible = true;
        sciParkerGroup.position.set(lerp(-8.9, -11.45, u), Math.abs(Math.sin(t * 14)) * 0.04, lerp(-6.3, -6.05, u));
        sciParkerGroup.rotation.y = yawForForward(new THREE.Vector3(-1, 0, 0));
        const sw = Math.sin(t * 14) * 0.65;
        if (sciParkerLegL) sciParkerLegL.rotation.x = sw;
        if (sciParkerLegR) sciParkerLegR.rotation.x = -sw;
      }
      player.pos.set(lerp(ashPlayerStartX, cornerWorldX, u), EYE, lerp(ashPlayerStartZ, cornerWorldZ, u));
      yaw = yawForForward(new THREE.Vector3(fightWorldX - player.pos.x, 0, fightWorldZ - player.pos.z));
      pitch = -0.05;
    } else if (t < 11.6) {
      const hitDur = 1.1;
      const hitIdx = Math.min(4, Math.floor((t - 6.1) / hitDur));
      const localT = (t - 6.1) - hitIdx * hitDur;
      const prevLocalT = localT - dt;
      if (sciParkerGroup) {
        sciParkerGroup.position.set(-11.45, 0, -6.05);
        sciParkerGroup.rotation.y = yawForForward(new THREE.Vector3(-1, 0, 0));
        if (sciParkerLegL) sciParkerLegL.rotation.x = 0;
        if (sciParkerLegR) sciParkerLegR.rotation.x = 0;
        if (sciParkerArmR) {
          if (localT < 0.25) {
            sciParkerArmR.rotation.x = lerp(2.05, 2.75, smooth(localT, 0, 0.25));
          } else if (localT < 0.45) {
            sciParkerArmR.rotation.x = lerp(2.75, 1.65, smooth(localT, 0.25, 0.45));
          } else {
            sciParkerArmR.rotation.x = lerp(1.65, 2.05, smooth(localT, 0.45, 0.85));
          }
        }
      }
      if (localT >= 0.45 && prevLocalT < 0.45) {
        if (hitIdx < 4) {
          if (ashRigLight) { ashRigLight.color.setHex(0x4ef0ff); ashRigLight.intensity = 3.2; }
        } else {
          toast('PARKER: "ASH IS A GODDAMN ROBOT!"');
          if (ashRigLight) { ashRigLight.color.setHex(0x4ef0ff); ashRigLight.intensity = 3.8; }
          if (ashAliveHead) ashAliveHead.visible = false;
          if (ashAliveGroup) ashAliveGroup.visible = false;
          if (ashBodyGroup) ashBodyGroup.visible = true;
          if (ashFloorMilk) ashFloorMilk.visible = true;
        }
      }
      if (hitIdx < 4 && ashAliveGroup) {
        const hitShake = localT >= 0.45 && localT < 0.8 ? Math.sin(t * 36) * 0.08 : 0;
        const stagger = localT >= 0.45 ? 0.16 * (1 - Math.min(1, (localT - 0.45) / 0.55)) : 0;
        ashAliveGroup.position.set(-12.2 + hitShake, 0, -6.0);
        ashAliveGroup.rotation.z = stagger;
      }
      if (hitIdx === 4 && localT >= 0.45 && ashFlyingHead) {
        const fu = smooth(localT, 0.45, hitDur);
        ashFlyingHead.visible = true;
        ashFlyingHead.position.set(lerp(-12.2, -13.6, fu), 1.56 + Math.sin(fu * Math.PI) * 1.2 - fu * 1.35, lerp(-6.0, -6.3, fu));
        ashFlyingHead.rotation.set(fu * 8, fu * 6, fu * 5);
      }
      yaw = yawForForward(new THREE.Vector3(fightWorldX - player.pos.x, 0, fightWorldZ - player.pos.z));
      pitch = -0.05;
    } else if (t < 13.4) {
      const u = smooth(t, 11.6, 13.2);
      if (ashFlyingHead) ashFlyingHead.visible = false;
      if (sciParkerHead) sciParkerHead.visible = t < 13.1;
      if (sciParkerGroup) {
        if (sciParkerArmR) sciParkerArmR.rotation.x = 0.35;
        sciParkerGroup.position.set(lerp(-11.45, -13.6, u), Math.abs(Math.sin(t * 10)) * 0.03, lerp(-6.05, -6.3, u));
        sciParkerGroup.rotation.y = yawForForward(new THREE.Vector3(-1, 0, 0));
        const sw = Math.sin(t * 10) * 0.45;
        if (sciParkerLegL) sciParkerLegL.rotation.x = sw;
        if (sciParkerLegR) sciParkerLegR.rotation.x = -sw;
      }
      if (t >= 13.1 && t - dt < 13.1) {
        if (sciParkerHead) sciParkerHead.visible = false;
        if (sciParkerFe) sciParkerFe.visible = false;
        if (ashHeadGroup) ashHeadGroup.visible = true;
        if (ashCounterPool) ashCounterPool.visible = true;
        if (ashFeGroup) ashFeGroup.visible = true;
      }
      yaw = yawForForward(new THREE.Vector3((-12.8 + SCI_OX) - player.pos.x, 0, (-6.2 + SCI_OZ) - player.pos.z));
    } else if (t < 15.2) {
      const u = smooth(t, 13.4, 15.2);
      if (sciParkerGroup) {
        sciParkerGroup.position.set(lerp(-13.6, -8.2, u), Math.abs(Math.sin(t * 16)) * 0.04, -6.3);
        sciParkerGroup.rotation.y = yawForForward(new THREE.Vector3(1, 0, 0));
        const sw = Math.sin(t * 16) * 0.72;
        if (sciParkerLegL) sciParkerLegL.rotation.x = sw;
        if (sciParkerLegR) sciParkerLegR.rotation.x = -sw;
      }
    } else {
      if (sciParkerGroup) sciParkerGroup.visible = false;
      ashSceneState = 'done';
      ashVisited = true;
      toast('CARGO BAY UNLOCKED — INSPECT ASH OR HEAD TO CARGO BAY');
    }
  }
  for (const d of ashFluidDrops) {
    d.mesh.visible = ashCounterPool ? ashCounterPool.visible : false;
    if (d.mesh.visible) {
      const u = (nowSec * 0.75 + d.phase) % 1;
      d.mesh.position.y = lerp(d.topY, d.botY, u * u);
    }
  }
  if (ashUnplugged) {
    ashEyeGlow = Math.max(0, ashEyeGlow - dt * 0.72);
    for (const em of ashHeadEyeMats) {
      em.emissiveIntensity = 1.25 * ashEyeGlow;
      if (ashEyeGlow <= 0.02) {
        em.color.setHex(0x101418);
        em.emissive.setHex(0x000000);
      }
    }
    if (ashRigLight) ashRigLight.intensity = 0.12 * ashEyeGlow;
    if (ashHeadGroup && ashHeadGroup.visible) {
      ashHeadGroup.rotation.z *= Math.max(0, 1 - dt * 6);
    }
  } else {
    if (ashRigLight) {
      ashRigLight.intensity = 0.8 + 0.8 * Math.abs(Math.sin(nowSec * 2.5));
      ashRigLight.color.setHex(0x4ef0ff);
    }
    if (ashHeadGroup && ashHeadGroup.visible) {
      ashHeadGroup.rotation.z = Math.sin(nowSec * 1.4) * 0.015;
    }
  }
}

function updateUpperDeck(dt) {
  if (!upperActive) return;
  if (elevDoorMesh) {
    elevDoorMesh.position.y += (3.85 - elevDoorMesh.position.y) * (1 - Math.exp(-dt * 8));
  }
  if (opDoorOpen && opDoorMesh) {
    opDoorLift += (1 - opDoorLift) * (1 - Math.exp(-dt * 5));
    opDoorMesh.position.y = ELEV_RISE + 1.17 + opDoorLift * 2.5;
  }
  if (false && messDoorOpen && messDoorMesh) {
    messDoorLift += (1 - messDoorLift) * (1 - Math.exp(-dt * 5));
    messDoorMesh.position.y = ELEV_RISE + 1.17 + messDoorLift * 2.5;
  }
  if (false && messSceneState === 'playing') {
    messSceneT += dt;
    const t = messSceneT;
    const y0 = ELEV_RISE;
    if (t < 1.8) {
      if (messKaneSitGroup) {
        messKaneSitGroup.position.set(13.1 + Math.sin(t * 48) * 0.035, y0, -5.25 + Math.cos(t * 40) * 0.02);
        messKaneSitGroup.rotation.z = Math.sin(t * 42) * 0.09;
        messKaneSitGroup.rotation.x = Math.sin(t * 36) * 0.06;
      }
    } else if (t < 8.8) {
      if (t - dt < 1.8) {
        playManScream();
        playScreamFirst();
        noiseBurst(0.32, 0.45, 90);
        if (messTableBlood) messTableBlood.visible = true;
        if (messFloorBlood) messFloorBlood.visible = true;
        if (messBaby) messBaby.visible = true;
        for (const bd of messBloodDrops) bd.mesh.visible = true;
        toast('KANE\'S CHEST EXPLODED!');
      }
      if (t >= 3.0 && t - dt < 3.0) {
        playAlienMix(true);
        if (messTableBlood) messTableBlood.scale.setScalar(1.65);
        if (messTableBlood2) messTableBlood2.visible = true;
        for (const bd of messBloodDrops) bd.mesh.visible = true;
      }
      const bt = t - 1.8;
      const splashT = bt >= 1.2 ? bt - 1.2 : bt;
      for (const bd of messBloodDrops) {
        const bx = bd.x0 + bd.vx * splashT;
        const by = Math.max(y0 + 0.81, bd.y0 + bd.vy * splashT - 4.9 * splashT * splashT);
        const bz = bd.z0 + bd.vz * splashT;
        bd.mesh.position.set(bx, by, bz);
        if (splashT > 1.0 && bt >= 1.2) bd.mesh.visible = false;
      }
      if (t < 2.65) {
        const fu = smooth(t, 1.8, 2.65);
        if (messKaneSitGroup) {
          messKaneSitGroup.position.set(lerp(13.1, 13.45, fu), y0 + lerp(0, 0.20, fu), lerp(-5.25, -4.45, fu));
          messKaneSitGroup.rotation.set(fu * (Math.PI / 2 - 0.1), -fu * 0.35, 0);
        }
        if (messKaneChair) {
          messKaneChair.position.set(lerp(13.1, 12.92, fu), y0 + lerp(0, 0.24, fu), lerp(-5.25, -5.08, fu));
          messKaneChair.rotation.set(fu * (Math.PI / 2 - 0.08), 0, -fu * 0.25);
        }
        if (messLambertChair) {
          const lfu = smooth(t, 1.8, 2.35);
          messLambertChair.position.set(13.1, y0 + lerp(0, 0.24, lfu), lerp(-7.35, -7.65, lfu));
          messLambertChair.rotation.x = lfu * (Math.PI / 2 - 0.08);
        }
      } else {
        if (messKaneSitGroup) messKaneSitGroup.visible = false;
        if (kaneGroup) kaneGroup.visible = true;
      }
      if (messBaby) {
        const lookAtPlayer = (bx, bz) => {
          const ldx = player.pos.x - bx, ldz = player.pos.z - bz;
          return Math.hypot(ldx, ldz) > 0.05 ? yawForForward(new THREE.Vector3(ldx, 0, ldz)) : yawForForward(new THREE.Vector3(-1, 0, 0));
        };
        if (bt < 0.7) {
          const pu = bt / 0.7;
          messBaby.position.set(13.1, y0 + 0.85 + Math.sin(pu * Math.PI) * 0.45, lerp(-5.35, -6.05, pu));
          messBaby.rotation.set(0, lookAtPlayer(13.1, -6.05), 0);
        } else if (bt < 1.8) {
          const rear = Math.sin((bt - 0.7) * 14) * 0.18;
          messBaby.position.set(12.95, y0 + 0.80 + Math.abs(Math.sin(t * 8)) * 0.05, -6.05);
          messBaby.rotation.set(rear, lookAtPlayer(12.95, -6.05), 0);
        } else if (bt < 4.6) {
          const wu = (bt - 1.8) / 2.8;
          const bx = lerp(12.95, 9.6, wu);
          const bz = lerp(-6.05, -6.25, wu);
          const by = y0 + (wu < 0.55 ? 0.80 : (wu < 0.72 ? lerp(0.80, 0.0, (wu - 0.55) / 0.17) : 0.0)) + Math.abs(Math.sin(t * 7)) * 0.04;
          messBaby.position.set(bx, by, bz);
          messBaby.rotation.set(0.08, lookAtPlayer(bx, bz), Math.sin(t * 6) * 0.08);
        } else if (bt < 5.2) {
          messBaby.position.set(9.6, y0, -6.25);
          messBaby.rotation.set(-0.08, lookAtPlayer(9.6, -6.25), Math.sin(t * 4) * 0.12);
        } else {
          const ru = clamp((bt - 5.2) / 1.8, 0, 1);
          const bx = lerp(9.6, 4.5, ru);
          const bz = lerp(-6.25, -8.5, ru);
          const by = y0 + Math.abs(Math.sin(t * 22)) * 0.08;
          messBaby.position.set(bx, by, bz);
          messBaby.rotation.set(0, yawForForward(new THREE.Vector3(-5.1, 0, -2.25)), 0);
          if (ru >= 1) messBaby.visible = false;
        }
      }
      if (messLambertGroup) {
        const lu = clamp((bt - 0.2) / 2.4, 0, 1);
        const lPath = [[13.1, -7.35], [11.6, -7.6], [9.2, -6.3], [7.2, -6.3], [4.2, -8.8]];
        const cu = lu * (lPath.length - 1);
        const li = Math.min(lPath.length - 2, Math.floor(cu));
        const lf = cu - li;
        const lx = lerp(lPath[li][0], lPath[li + 1][0], lf);
        const lz = lerp(lPath[li][1], lPath[li + 1][1], lf);
        const dx = lPath[li + 1][0] - lPath[li][0], dz = lPath[li + 1][1] - lPath[li][1];
        messLambertGroup.position.set(lx, y0, lz);
        if (Math.hypot(dx, dz) > 0.001) messLambertGroup.rotation.y = yawForForward(new THREE.Vector3(dx, 0, dz));
        const sw = Math.sin(t * 16) * 0.72;
        if (messLamLegL) messLamLegL.rotation.x = sw;
        if (messLamLegR) messLamLegR.rotation.x = -sw;
        if (messLamArmL) messLamArmL.rotation.x = -sw * 0.85;
        if (messLamArmR) messLamArmR.rotation.x = sw * 0.85;
        if (lu >= 1) messLambertGroup.visible = false;
      }
    } else {
      if (messBaby) messBaby.visible = false;
      if (messLambertGroup) messLambertGroup.visible = false;
      if (messKaneSitGroup) messKaneSitGroup.visible = false;
      if (kaneGroup) kaneGroup.visible = true;
      messSceneState = 'done';
    }
  }
  const showMessDrips = false;
  const nowSecMess = performance.now() * 0.001;
  for (const d of messDripDrops) {
    d.mesh.visible = showMessDrips;
    if (showMessDrips) {
      const u = (nowSecMess * 0.85 + d.phase) % 1;
      d.mesh.position.y = lerp(d.topY, d.botY, u * u);
    }
  }

  if ((brettSceneState === 'idle' || brettSceneState === 'inspect') && brettNpcGroup && brettNpcGroup.visible) {
    const bt = performance.now() * 0.001;
    brettNpcGroup.position.set(2.15, ELEV_RISE + Math.sin(bt * 1.9) * 0.012, -6.3);
    brettNpcGroup.rotation.y = yawForForward(new THREE.Vector3(-1, 0, 0)) + Math.sin(bt * 0.9) * 0.09;
    brettNpcGroup.rotation.x = -0.06 + Math.sin(bt * 2.3) * 0.02;
  }
  if (brettSceneState === 'inspect') {
    player.pos.set(brettCamStart.x, ELEV_RISE + EYE, brettCamStart.z);
  }
  if (brettSceneState === 'playing' && doomedRunWho === 'brett') {
    runDoomedBrettStep(dt);
  } else if (brettSceneState === 'playing') {
    brettSceneT += dt;
    const t = brettSceneT;
    const y0 = ELEV_RISE;
    player.pos.set(brettCamStart.x, y0 + EYE, brettCamStart.z);

    const startBrettYaw = yawForForward(new THREE.Vector3(-1, 0, 0));
    const yawToBrett = yawForForward(new THREE.Vector3(2.15 - 2.65, 0, -6.3 - (-7.35)));
    const yawToAlien = yawForForward(new THREE.Vector3(2.65 - 2.15, 0, -7.35 - (-6.3)));

    if (holdVictimStare('brett', t, dt, 5.0, () => { brettSceneT = 5 - 0.0001; })) {
      // Strike clock stays put until Brett has seen the teeth.
    } else if (t < 2.8) {
      // Xenomorph stalks out from behind the dark engine column using crawling
      const cu = smooth(t, 0.4, 2.8);
      if (engAlien) {
        engAlien.root.visible = t >= 0.4;
        engAlien._customAnim = 'crawling';
        const ax = lerp(3.25, 2.65, cu);
        const az = lerp(-10.1, -7.35, cu);
        engAlien.root.position.set(ax, y0, az);
        engAlien.root.rotation.set(0, yawForForward(new THREE.Vector3(2.65 - 3.25, 0, -7.35 - (-10.1))), 0);
        if (engAlien.inner) engAlien.inner.visible = false;
        if (engAlien.jaw) engAlien.jaw.rotation.x = -0.18;
      }
      if (brettNpcGroup) {
        brettNpcGroup.position.set(2.15, y0, -6.3);
        brettNpcGroup.rotation.y = startBrettYaw + Math.sin(t * 1.4) * 0.08;
        brettNpcGroup.rotation.x = -0.06;
      }
      if (t >= 2.2 && t - dt < 2.2) noiseBurst(0.18, 0.2, 130);
    } else if (t < 3.9) {
      // Rises and walks straight toward Brett as he turns around
      if (t - dt < 2.8 && engAlien) engAlien._animCooldown = 0;
      const wu = smooth(t, 2.8, 3.9);
      const tu = smooth(t, 2.9, 3.6);
      if (brettNpcGroup) {
        brettNpcGroup.rotation.y = lerpAngle(startBrettYaw, yawToAlien, tu);
        brettNpcGroup.rotation.x = lerp(-0.06, 0, tu);
      }
      if (engAlien) {
        engAlien.root.visible = true;
        engAlien._customAnim = 'walk';
        engAlien.root.position.set(lerp(2.65, 2.68, wu), y0, lerp(-7.35, -7.25, wu));
        engAlien.root.rotation.set(0, yawToBrett, 0);
        if (engAlien.jaw) engAlien.jaw.rotation.x = -lerp(0.18, 0.45, wu);
        if (engAlien.mawLight) engAlien.mawLight.intensity = lerp(0.3, 1.2, wu);
      }
    } else if (t < 5.0) {
      // Brief tense standoff before strike
      const stU = smooth(t, 3.9, 5.0);
      if (t >= 4.2 && t - dt < 4.2) playCatAngry();
      if (brettNpcGroup) brettNpcGroup.rotation.y = yawToAlien;
      if (engAlien) {
        engAlien._customAnim = 'walk';
        engAlien.root.position.set(2.68, y0, -7.25);
        engAlien.root.rotation.set(0, yawToBrett, 0);
        if (engAlien.jaw) engAlien.jaw.rotation.x = -lerp(0.45, 0.68, stU);
        if (engAlien.mawLight) engAlien.mawLight.intensity = lerp(1.2, 1.6, stU);
      }
    } else if (t < 6.1) {
      if (t - dt < 5.0) {
        if (engAlien) engAlien._animCooldown = 0;
        playManScream();
        playAlienMix(true);
        noiseBurst(0.30, 0.45, 95);
        if (brettFloorBlood) brettFloorBlood.visible = true;
        toast('XENOMORPH STRUCK BRETT!');
      }
      const su = smooth(t, 5.0, 5.6);
      const fu = smooth(t, 5.25, 6.05);
      if (engAlien) {
        engAlien._customAnim = 'attack1';
        engAlien.root.position.set(2.68, y0, -7.25);
        engAlien.root.rotation.set(0, yawToBrett, 0);
        easeXenoFromStare(engAlien, 'brett', t, 5.0);
        if (engAlien.jaw) engAlien.jaw.rotation.x = -0.68;
        if (engAlien.inner) engAlien.inner.visible = false;
        if (engAlien.mawLight) engAlien.mawLight.intensity = 1.6;
      }
      if (brettNpcGroup) {
        brettNpcGroup.position.set(lerp(2.15, 2.22, fu), lerp(y0, y0 + 0.14, fu * fu), lerp(-6.3, -6.42, fu));
        brettNpcGroup.rotation.set(Math.PI * 0.46 * fu, yawToAlien, 0.15 * fu);
      }
    } else if (t < 8.4) {
      // Body is on the floor. Keep Brett's eyes through the impact, then hand the view back.
      if (t >= 6.55 && victimCamWho === 'brett' && victimCamPhase === 'eyes') endVictimEyes();
      if (t - dt < 6.1 && engAlien) engAlien._animCooldown = 0;
      const hu = smooth(t, 6.1, 8.4);
      const dx = lerp(2.68, 3.15, hu);
      const dz = lerp(-7.25, -9.9, hu);
      if (engAlien) {
        engAlien._customAnim = 'walk';
        engAlien.root.position.set(dx, y0, dz);
        engAlien.root.rotation.set(0, yawForForward(new THREE.Vector3(3.15 - 2.68, 0, -9.9 - (-7.25))), 0);
        if (engAlien.inner) engAlien.inner.visible = false;
        if (engAlien.mawLight) engAlien.mawLight.intensity = 1.2 * (1 - hu);
      }
      if (brettNpcGroup) {
        brettNpcGroup.visible = true;
        brettNpcGroup.position.set(2.22, y0 + 0.14, -6.42);
        brettNpcGroup.rotation.set(Math.PI * 0.46, yawToAlien, 0.15);
      }
    } else {
      if (engAlien) { engAlien._customAnim = null; engAlien.root.visible = false; }
      if (brettNpcGroup) {
        brettNpcGroup.visible = true;
        brettNpcGroup.position.set(2.22, y0 + 0.14, -6.42);
        brettNpcGroup.rotation.set(Math.PI * 0.46, yawToAlien, 0.15);
      }
      brettCamStart.set(0, y0 + EYE, -13.6);
      player.pos.set(0, y0 + EYE, -13.6);
      yaw = yawForForward(new THREE.Vector3(0, 0, 1));
      pitch = 0;
      roll = 0;
      brettSceneState = 'done';
      toast('BRETT IS DOWN — HEAD TO THE EXIT!');
    }
  }
  const showBrettDrips = !!(brettFloorBlood && brettFloorBlood.visible);
  const nowSecBr = performance.now() * 0.001;
  for (const d of brettBloodDrips) {
    d.mesh.visible = showBrettDrips;
    if (showBrettDrips) {
      const u = (nowSecBr * 0.85 + d.phase) % 1;
      d.mesh.position.y = lerp(d.topY, d.botY, u * u);
    }
  }

  if (engDoorOpen && engDoorMesh) {
    engDoorLift += (1 - engDoorLift) * (1 - Math.exp(-dt * 5));
    engDoorMesh.position.y = ELEV_RISE + 1.17 + engDoorLift * 2.5;
  } else if (engDoorMesh && engDoorLift > 0.001) {
    engDoorLift += (0 - engDoorLift) * (1 - Math.exp(-dt * 8));
    if (engDoorLift < 0.005) engDoorLift = 0;
    engDoorMesh.position.y = ELEV_RISE + 1.17 + engDoorLift * 2.5;
  }
  const nowSecEng = performance.now() * 0.001;
  for (const d of engDripDrops) {
    const u = (nowSecEng * 0.8 + d.phase) % 1;
    d.mesh.position.y = lerp(d.topY, d.botY, u * u);
  }
  for (const s of engSteamPuffs) {
    const u = (nowSecEng * 0.45 + s.phase) % 1;
    s.mesh.position.y = s.baseY + u * 2.4;
    s.mesh.scale.setScalar(0.6 + u * 1.4);
    s.mesh.material.opacity = (1 - u) * 0.28;
  }

  if (false && dallasRunState === 'idle' && state === 'play' && !level3Active && player.pos.z > BAY_END + 0.5) {
    dallasRunState = 'running';
    dallasRunT = 0;
    if (dallasRunGroup) dallasRunGroup.visible = true;
    if (false && messLamWalkState === 'idle' && messSceneState === 'idle') {
      messLamWalkState = 'walking';
      messLamWalkT = 0;
      if (messLambertGroup) {
        messLambertGroup.visible = true;
        messLambertGroup.position.set(-6.8, ELEV_RISE, -6.8);
      }
    }
    toast('DALLAS & LAMBERT HEADED TO BRIDGE / MESS HALL');
  }
  if (dallasRunState === 'running') {
    dallasRunT += dt;
    const t = dallasRunT;
    const y0 = ELEV_RISE;
    if (t < 7.5) {
      if (dallasRunGroup) {
        dallasRunGroup.visible = true;
        let dx, dz, dirX, dirZ;
        if (t < 5.5) {
          const u = t / 5.5;
          dx = lerp(-6.8, 7.0, u);
          dz = lerp(-6.2, -5.8, u);
          dirX = 1; dirZ = 0.03;
        } else {
          const u = (t - 5.5) / 2.0;
          dx = 7.0;
          dz = lerp(-5.8, -1.8, u);
          dirX = 0; dirZ = 1;
        }
        dallasRunGroup.position.set(dx, y0, dz);
        dallasRunGroup.rotation.y = yawForForward(new THREE.Vector3(dirX, 0, dirZ));
        const sw = Math.sin(t * 7) * 0.42;
        if (dallasLegL) dallasLegL.rotation.x = sw;
        if (dallasLegR) dallasLegR.rotation.x = -sw;
        if (dallasArmL) dallasArmL.rotation.x = -sw * 0.6;
        if (dallasArmR) dallasArmR.rotation.x = sw * 0.6;
      }
      if (!bridgeDoorOpen && bridgeDoorMesh) {
        let doorAmt = 0;
        if (t >= 4.2 && t < 4.8) doorAmt = smooth(t, 4.2, 4.8);
        else if (t >= 4.8 && t < 6.8) doorAmt = 1;
        else if (t >= 6.8) doorAmt = 1 - smooth(t, 6.8, 7.5);
        bridgeDoorMesh.position.y = y0 + 1.17 + doorAmt * 2.5;
      }
    } else {
      if (dallasRunGroup) dallasRunGroup.visible = false;
      if (!bridgeDoorOpen && bridgeDoorMesh) bridgeDoorMesh.position.y = y0 + 1.17;
      dallasRunState = 'done';
    }
  }
  if (false && messLamWalkState === 'walking' && messSceneState === 'idle') {
    messLamWalkT += dt;
    const t = messLamWalkT;
    const y0 = ELEV_RISE;
    if (t < 8.5) {
      if (messLambertGroup) {
        messLambertGroup.visible = true;
        let lx, lz, dirX, dirZ;
        if (t < 6.0) {
          const u = t / 6.0;
          lx = lerp(-6.8, 8.5, u);
          lz = lerp(-6.8, -6.3, u);
          dirX = 1; dirZ = 0.03;
        } else {
          const u = (t - 6.0) / 2.5;
          lx = lerp(8.5, 13.1, u);
          lz = lerp(-6.3, -7.35, u);
          dirX = 4.6; dirZ = -1.05;
        }
        messLambertGroup.position.set(lx, y0, lz);
        messLambertGroup.rotation.y = yawForForward(new THREE.Vector3(dirX, 0, dirZ));
        const sw = Math.sin(t * 7) * 0.42;
        if (messLamLegL) messLamLegL.rotation.x = sw;
        if (messLamLegR) messLamLegR.rotation.x = -sw;
        if (messLamArmL) messLamArmL.rotation.x = -sw * 0.6;
        if (messLamArmR) messLamArmR.rotation.x = sw * 0.6;
      }
      if (!messDoorOpen && messDoorMesh) {
        let doorAmt = 0;
        if (t >= 5.0 && t < 5.6) doorAmt = smooth(t, 5.0, 5.6);
        else if (t >= 5.6 && t < 7.2) doorAmt = 1;
        else if (t >= 7.2 && t < 8.0) doorAmt = 1 - smooth(t, 7.2, 8.0);
        messDoorMesh.position.y = y0 + 1.17 + doorAmt * 2.5;
      }
    } else {
      if (messLambertGroup) {
        messLambertGroup.position.set(13.1, y0 - 0.36, -7.35);
        messLambertGroup.rotation.set(0, Math.PI, 0);
        if (messLamLegL) messLamLegL.rotation.x = Math.PI / 2;
        if (messLamLegR) messLamLegR.rotation.x = Math.PI / 2;
        if (messLamArmL) messLamArmL.rotation.x = 0;
        if (messLamArmR) messLamArmR.rotation.x = 0;
      }
      if (!messDoorOpen && messDoorMesh) messDoorMesh.position.y = y0 + 1.17;
      messLamWalkState = 'done';
    }
  }
  if (bridgeSlobberDrops.length) {
    const nowSec = performance.now() * 0.001;
    const dripping = bridgeBabyState === 'ceiling';
    for (const d of bridgeSlobberDrops) {
      d.mesh.visible = dripping;
      if (dripping) {
        const u = (nowSec * 0.85 + d.phase) % 1;
        d.mesh.position.y = lerp(d.topY, d.botY, u * u);
      }
    }
  }
  if (bridgeBaby && state === 'play') {
    if (bridgeBabyState === 'ceiling' && dallasInspected && !dallasIdOpen) {
      bridgeBabyState = 'dropping';
      bridgeBabyT = 0;
      bridgeBaby.visible = true;
      bridgeBaby.position.set(10.95, ELEV_RISE + 3.8, 2.5);
      screech();
      noiseBurst(0.3, 0.3, 450);
      toast('SOMETHING DROPPED FROM THE CEILING — RUN!');
    } else if (bridgeBabyState === 'dropping') {
      bridgeBabyT += dt;
      const u = clamp(bridgeBabyT / 0.45, 0, 1);
      bridgeBaby.position.y = lerp(ELEV_RISE + 3.8, ELEV_RISE, u);
      if (u >= 1) bridgeBabyState = 'chase';
    } else if (bridgeBabyState === 'chase') {
      const inBridge = player.pos.x > 5.8 && player.pos.z > -3.5;
      const tx = inBridge ? player.pos.x : Math.max(6.4, player.pos.x);
      const tz = inBridge ? player.pos.z : Math.max(-2.2, player.pos.z);
      const dx = tx - bridgeBaby.position.x;
      const dz = tz - bridgeBaby.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.05) {
        bridgeBaby.position.x += (dx / dist) * Math.min(dist, 3.15 * dt);
        bridgeBaby.position.z += (dz / dist) * Math.min(dist, 3.15 * dt);
        bridgeBaby.position.y = ELEV_RISE + Math.abs(Math.sin(performance.now() * 0.018)) * 0.08;
        bridgeBaby.rotation.y = yawForForward(new THREE.Vector3(dx, 0, dz));
      }
      if (inBridge && Math.hypot(player.pos.x - bridgeBaby.position.x, player.pos.z - bridgeBaby.position.z) < 0.90) {
        state = 'bridgeDying';
        bridgeAttachT = 0;
        bridgeFinalScreamPlayed = false;
        document.body.classList.add('dying');
        screech();
        toast('IT LATCHED ONTO YOUR FACE!');
      }
    }
  }
  if (false && !messScarePlayed && state === 'play' && !level3Active && player.pos.x > UPPER_HALF_W + 0.4) {
    messScarePlayed = true;
    if (messSceneState === 'done') return;
    noiseBurst(0.65, 0.34, 620);
    blip(180, 0.18, 'sawtooth', 0.08);
    toast('MESS HALL — SOMETHING BURST OUT HERE');
  }
  if (upperExitOpen && upperExitDoorMesh) {
    upperExitLift += (1 - upperExitLift) * (1 - Math.exp(-dt * 5));
    upperExitDoorMesh.position.y = ELEV_RISE + 1.17 + upperExitLift * 2.5;
  }
  const nowSec = performance.now() * 0.001;
  const inOpRoomNow = state === 'play' && !level3Active && player.pos.z > UPPER_Z_FAR + 0.3 && player.pos.x >= -5.4 && player.pos.x <= 5.4;
  if (inOpRoomNow) {
    if (!facehuggerInOpRoom) {
      facehuggerInOpRoom = true;
      if (!shot && !params.has('selftest') && facehuggerPlayCount < 2) {
        playFacehuggerThrill();
        facehuggerPlayCount += 1;
        facehuggerNextT = 5.5 + Math.random() * 4.0;
      }
    } else if (facehuggerPlayCount < 2) {
      facehuggerNextT -= dt;
      if (facehuggerNextT <= 0 && !shot && !params.has('selftest')) {
        playFacehuggerThrill();
        facehuggerPlayCount += 1;
        facehuggerNextT = 999;
      }
    }
  } else {
    facehuggerInOpRoom = false;
  }
  for (const d of opAcidDrops) {
    const u = (nowSec * 0.85 + d.phase) % 1;
    d.mesh.position.y = lerp(d.topY, d.botY, u * u);
  }
  if (chestburster) {
    chestburster.rotation.z = Math.sin(nowSec * 2.6) * 0.07;
    chestburster.position.y = ELEV_RISE + 1.12 + Math.sin(nowSec * 3.8) * 0.015;
  }
  for (const sc of steamClouds) {
    sc.mesh.position.x = sc.x0 + Math.sin(nowSec * 1.8 + sc.phase) * 0.18;
    sc.mesh.position.y = sc.y0 + Math.cos(nowSec * 1.4 + sc.phase) * 0.16;
  }
  if (upperAlienFree && freeAlien && state === 'play' && !level3Active) {
    const pos = freeAlien.rig.root.position;
    if (upperAlienDropT < 0.80) {
      upperAlienDropT += dt;
      freeAlien.rig.root.visible = false;
    } else if (upperAlienDropT < 1.55) {
      upperAlienDropT += dt;
      freeAlien.rig.root.visible = true;
      if (!upperAlienScreechPlayed) {
        upperAlienScreechPlayed = true;
        screech();
        playAlienHiss();
        playAlienMix(true);
        toast('XENOMORPH DROPPED BEHIND YOU — RUN INTO THE TUNNEL!');
      }
      const u = Math.min(1, (upperAlienDropT - 0.80) / 0.75);
      pos.y = lerp(ELEV_RISE + 5.2, ELEV_RISE, u * u);
      if (u >= 1) blip(70, 0.2, 'sawtooth', 0.14);
    } else if (!steamActive) {
      let targetX = player.pos.x;
      let targetZ = player.pos.z;
      if (pos.z < UPPER_Z_FAR + 0.4 && player.pos.z > UPPER_Z_FAR + 0.4) {
        targetX = UPPER_EXIT_X;
        targetZ = UPPER_Z_FAR + 0.6;
      } else if (pos.z < 21.2 && player.pos.x < -1.6 && player.pos.z > 20.8) {
        targetX = UPPER_EXIT_X;
        targetZ = 22.8;
      }
      // Steer around the central Reactor Tower at (0, -6.3) instead of getting pinned behind it
      if (pos.z < -6.3 && targetZ > -6.3 && Math.abs(pos.x) < 2.25 && Math.abs(targetX) < 2.25) {
        const side = pos.x >= 0 ? 1 : -1;
        targetX = side * 2.55;
        targetZ = -6.3;
      }
      const dx = targetX - pos.x;
      const dz = targetZ - pos.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.05) {
        const nx = dx / dist;
        const nz = dz / dist;
        const stepDist = Math.min(dist, ALIEN_UPPER_SPEED * dt);
        moveNpcWithSlide(pos, nx * stepDist, nz * stepDist, upperNpcCanStand);
        pos.y = ELEV_RISE + Math.abs(Math.sin(nowSec * 8)) * 0.04;
        freeAlien.rig.root.rotation.y = lerpAngle(freeAlien.rig.root.rotation.y, yawForForward(new THREE.Vector3(nx, 0, nz)), 1 - Math.exp(-dt * 8));
        upperAlienStepT -= dt;
        if (upperAlienStepT <= 0) {
          upperAlienStepT = 0.48;
          playGiantFootsteps(freeAlien.rig.root.position);
        }
      }
      if (Math.hypot(player.pos.x - pos.x, player.pos.z - pos.z) < 0.92) {
        startAlienDeath(freeAlien.rig);
      }
    } else {
      pos.y = ELEV_RISE;
    }
    freeAlien.rig.root.updateMatrixWorld(true);
    for (const eye of freeAlien.rig.eyes) {
      eye.getWorldPosition(eyeWorld);
      eyeAway.copy(eyeWorld).multiplyScalar(2).sub(camera.position);
      eye.lookAt(eyeAway);
    }
  }
  if (state === 'play' && !level3Active && player.pos.x < ELEV2_X - 0.1 && Math.abs(player.pos.z - ELEV2_Z) < 1.1) {
    enterElevator2();
  }
  const now = performance.now() * 0.001;
  for (const ua of upperAliens) {
    if (ua.brokenOut) continue;
    if (ua.bangT > 0) {
      ua.bangT = Math.max(0, ua.bangT - dt);
      const u = ua.bangT / 0.65;
      const pulse = Math.sin(u * Math.PI);
      const dirX = -Math.sin(ua.lungeYaw);
      const dirZ = -Math.cos(ua.lungeYaw);
      ua.rig.root.position.x = ua.tx + dirX * 0.24 * pulse;
      ua.rig.root.position.z = ua.tz + dirZ * 0.24 * pulse;
      ua.rig.root.position.y = ua.baseY + 0.08 * pulse;
      ua.rig.root.rotation.y = lerpAngle(ua.rig.root.rotation.y, ua.lungeYaw, 1 - Math.exp(-dt * 12));
      ua.rig.jaw.rotation.x = -0.78 * pulse;
      ua.rig.mawLight.intensity = 0.2 + 1.5 * pulse;
      ua.tubeLight.color.setHex(pulse > 0.35 ? 0xff5238 : 0x4effcc);
      const shake = Math.sin(now * 95) * 0.025 * pulse;
      ua.glass.position.set(ua.tx + shake, ELEV_RISE + 2.1, ua.tz + shake * 0.7);
      if (ua.bangT === 0) {
        ua.glass.position.set(ua.tx, ELEV_RISE + 2.1, ua.tz);
        ua.tubeLight.color.setHex(0x4effcc);
      }
    } else {
      ua.rig.root.position.x = lerp(ua.rig.root.position.x, ua.tx, 1 - Math.exp(-dt * 4));
      ua.rig.root.position.z = lerp(ua.rig.root.position.z, ua.tz, 1 - Math.exp(-dt * 4));
      ua.rig.root.position.y = ua.baseY + Math.sin(now * 1.4 + ua.phase) * 0.055;
      ua.rig.jaw.rotation.x = -0.06 - Math.sin(now * 1.1 + ua.phase) * 0.04;
      ua.rig.mawLight.intensity = 0.15;
      ua.bangIn -= dt;
      if (ua.bangIn <= 0) {
        ua.bangT = 0.65;
        ua.bangIn = 3.2 + Math.random() * 5.0;
        ua.lungeYaw = yawForForward(new THREE.Vector3(player.pos.x - ua.tx, 0, player.pos.z - ua.tz));
        playGlassBreak();
        noiseBurst(0.12, 0.2, 110);
      }
    }
    ua.rig.root.updateMatrixWorld(true);
    for (const eye of ua.rig.eyes) {
      eye.getWorldPosition(eyeWorld);
      eyeAway.copy(eyeWorld).multiplyScalar(2).sub(camera.position);
      eye.lookAt(eyeAway);
    }
  }
  for (const b of upperBubbles) {
    b.mesh.position.y += b.speed * dt;
    if (b.mesh.position.y > b.maxY) b.mesh.position.y = b.minY;
  }
}

const FINAL_REPORT_LINES = [
  { text: 'NARCISSUS LIFEBOAT    ·    REG 180286', cls: 'dim', hold: 0.45, stamp: true },
  { text: '', hold: 0.28, stamp: true },
  { text: 'FINAL REPORT', cls: 'amber', hold: 0.32, stamp: true },
  { text: 'COMMERCIAL STARSHIP NOSTROMO', cls: 'amber', hold: 0.22, stamp: true },
  { text: 'WARRANT OFFICER    RIPLEY, ELLEN', cls: 'amber', hold: 0.95, stamp: true },
  { text: 'Final report of the commercial starship Nostromo,', hold: 0.4 },
  { text: 'third officer reporting.', hold: 0.65 },
  { text: 'The other members of the crew —', hold: 0.35 },
  { text: 'Kane, Lambert, Parker, Brett, Ash, and Captain Dallas —', hold: 0.45 },
  { text: 'are dead.', hold: 0.85 },
  { text: 'Cargo and ship destroyed.', hold: 0.7 },
  { text: 'I should reach the frontier in about six weeks.', hold: 0.55 },
  { text: 'With a little luck, the network will pick me up.', hold: 0.85 },
  { text: 'This is Ripley, last survivor of the Nostromo,', hold: 0.5 },
  { text: 'signing off.', cls: 'amber', hold: 1.05 },
];
const FINAL_REPORT_STATUS = [
  ['HYPERSLEEP', 'ENGAGED'],
  ['BEACON', 'TRANSMITTING'],
  ['JONES', 'ABOARD'],
  ['ETA FRONTIER', '06 WEEKS'],
];
const REPORT_CHAR_RATE = 22;
const REPORT_TYPE_AT = 1.7;

function reportSchedule() {
  if (reportScheduleCache) return reportScheduleCache;
  let t = 0;
  const lines = FINAL_REPORT_LINES.map((line) => {
    const start = t;
    const typeDur = line.stamp || !line.text ? 0 : line.text.length / REPORT_CHAR_RATE;
    t += typeDur + (line.hold || 0);
    return { text: line.text, cls: line.cls || '', stamp: !!line.stamp, start, typeDur };
  });
  const statusStart = t + 0.4;
  const signedAt = statusStart + FINAL_REPORT_STATUS.length * 0.55 + 1.2;
  reportScheduleCache = { lines, statusStart, signedAt };
  return reportScheduleCache;
}

function reportEsc(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
}

function startReportDrone() {
  if (reportDrone || params.has('selftest') || params.has('endingtest') || shot) return;
  const ctx = audioCtx();
  if (!ctx) return;
  const o1 = ctx.createOscillator();
  const o2 = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const g = ctx.createGain();
  o1.type = 'sine';
  o2.type = 'triangle';
  o1.frequency.value = 52;
  o2.frequency.value = 78;
  filter.type = 'lowpass';
  filter.frequency.value = 220;
  g.gain.value = 0.0001;
  o1.connect(filter);
  o2.connect(filter);
  filter.connect(g);
  g.connect(master);
  o1.start();
  o2.start();
  g.gain.linearRampToValueAtTime(0.045, ctx.currentTime + 1.8);
  reportDrone = { o1, o2, g };
}

function stopReportDrone() {
  if (!reportDrone) return;
  const d = reportDrone;
  reportDrone = null;
  try {
    const ctx = audioCtx();
    if (ctx) {
      d.g.gain.cancelScheduledValues(ctx.currentTime);
      d.g.gain.setValueAtTime(Math.max(0.0001, d.g.gain.value), ctx.currentTime);
      d.g.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
    }
  } catch (e) {}
  setTimeout(() => { try { d.o1.stop(); d.o2.stop(); } catch (e) {} }, 420);
}

function reportClick() {
  if (params.has('selftest') || params.has('endingtest') || shot) return;
  blip(1400 + Math.random() * 380, 0.016, 'square', 0.011);
}

function playReportSignOff() {
  if (finalReportTone) return;
  finalReportTone = true;
  if (params.has('selftest') || params.has('endingtest') || shot) return;
  const ctx = audioCtx();
  if (!ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(196, ctx.currentTime);
  o.frequency.exponentialRampToValueAtTime(49, ctx.currentTime + 2.8);
  g.gain.setValueAtTime(0.055, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 3.0);
  o.connect(g);
  g.connect(master);
  o.start();
  o.stop(ctx.currentTime + 3.05);
  if (reportDrone) reportDrone.g.gain.linearRampToValueAtTime(0.012, ctx.currentTime + 2.4);
}

function resetPodLid() {
  if (!l5Carrier) return;
  const lid = l5Carrier.userData.lid;
  if (lid) {
    lid.position.y = l5Carrier.userData.lidOpenY || 0.68;
    lid.rotation.x = l5Carrier.userData.lidOpenRot || 0;
  }
  l5Carrier.userData.lidU = 1;
  if (l5Carrier.userData.glbPod) l5Carrier.userData.glbPod.setOpen(1);
  if (l5Carrier.userData.glow) l5Carrier.userData.glow.intensity = 0;
}

function dismissFinalReport() {
  if (!finalReportOn && !document.getElementById('final-report').classList.contains('show')) {
    stopReportDrone();
    return;
  }
  finalReportOn = false;
  finalReportT = 0;
  finalReportSigned = false;
  finalReportMeow = false;
  finalReportTone = false;
  reportSnapshot = '';
  reportSnapshotChars = 0;
  reportClicks = 0;
  reportStatusHeard = 0;
  stopReportDrone();
  resetPodLid();
  const root = document.getElementById('final-report');
  if (root) {
    root.classList.remove('show', 'recording', 'signed-off');
    root.setAttribute('aria-hidden', 'true');
  }
  const log = document.getElementById('report-log');
  if (log) log.innerHTML = '';
  const status = document.getElementById('report-status');
  if (status) status.innerHTML = '';
  const frost = document.getElementById('report-frost');
  if (frost) frost.style.opacity = '0';
  const blackout = document.getElementById('blackout');
  if (blackout) blackout.style.opacity = '0';
}

function startFinalReport() {
  finalReportOn = true;
  finalReportT = 0;
  finalReportSigned = false;
  finalReportMeow = false;
  finalReportTone = false;
  reportSnapshot = '';
  reportSnapshotChars = 0;
  reportClicks = 0;
  reportStatusHeard = 0;
  reportCamFrom.copy(player.pos);
  reportYaw0 = yaw;
  reportPitch0 = pitch;
  if (l5Carrier && l5Carrier.userData.catGroup) l5Carrier.userData.catGroup.visible = true;
  if (alertLoop) alertLoop.volume = 0;
  startReportDrone();
  const root = document.getElementById('final-report');
  const log = document.getElementById('report-log');
  const status = document.getElementById('report-status');
  if (log) log.innerHTML = '';
  if (status) status.innerHTML = '';
  if (root) {
    root.classList.remove('recording', 'signed-off');
    root.classList.add('show');
    root.setAttribute('aria-hidden', 'false');
  }
  const frost = document.getElementById('report-frost');
  if (frost) frost.style.opacity = '0';
}

function paintFinalReport(elapsed) {
  const sched = reportSchedule();
  let html = '';
  let chars = 0;
  let typing = false;
  for (const line of sched.lines) {
    if (elapsed < line.start) break;
    const shownN = line.stamp || !line.text
      ? line.text.length
      : Math.min(line.text.length, Math.floor((elapsed - line.start) * REPORT_CHAR_RATE));
    const cls = line.cls ? ' class="' + line.cls + '"' : '';
    html += '<span' + cls + '>' + reportEsc(line.text.slice(0, shownN)) + '</span>\n';
    chars += shownN;
    if (shownN < line.text.length) { typing = true; break; }
  }
  let statusN = 0;
  if (!typing && elapsed >= sched.statusStart) {
    statusN = Math.min(FINAL_REPORT_STATUS.length, Math.floor((elapsed - sched.statusStart) / 0.55) + 1);
  }
  const signed = !typing && elapsed >= sched.signedAt;
  const caret = signed ? '' : '<span class="report-caret">█</span>';
  const snap = html + '|' + statusN + '|' + (signed ? '1' : '0');
  if (snap !== reportSnapshot) {
    const prevChars = reportSnapshotChars;
    const prevStatus = reportStatusHeard;
    reportSnapshot = snap;
    reportSnapshotChars = chars;
    reportStatusHeard = statusN;
    const log = document.getElementById('report-log');
    if (log) {
      log.innerHTML = html + caret;
      log.scrollTop = log.scrollHeight;
    }
    const status = document.getElementById('report-status');
    if (status) {
      status.innerHTML = FINAL_REPORT_STATUS.map((row, i) =>
        '<div class="report-stat' + (i < statusN ? ' on' : '') + '"><span>' + row[0] + '</span><b>' + row[1] + '</b></div>'
      ).join('');
    }
    if (chars > prevChars && chars - reportClicks >= 2) {
      reportClicks = chars;
      reportClick();
    }
    if (statusN > prevStatus && !params.has('selftest') && !params.has('endingtest')) blip(620, 0.05, 'sine', 0.035);
  }
  const last = sched.lines[sched.lines.length - 1];
  if (elapsed >= last.start + last.typeDur) playReportSignOff();
  if (signed && !finalReportSigned) {
    finalReportSigned = true;
    const root = document.getElementById('final-report');
    if (root) root.classList.add('signed-off');
  }
}

function skipFinalReport() {
  if (!finalReportOn || finalReportSigned) return;
  const sched = reportSchedule();
  finalReportT = REPORT_TYPE_AT + sched.signedAt;
  paintFinalReport(sched.signedAt);
  const root = document.getElementById('final-report');
  if (root) root.classList.add('recording', 'signed-off');
  const frost = document.getElementById('report-frost');
  if (frost) frost.style.opacity = '1';
  const blackout = document.getElementById('blackout');
  if (blackout) blackout.style.opacity = '0.9';
}

function updateFinalReport(dt) {
  if (!finalReportSigned) finalReportT += dt;
  const sealU = smooth(Math.min(finalReportT, 2.15), 0, 2.15);
  camera.position.set(
    lerp(reportCamFrom.x, l5ShuttleOffsetX - 0.73, sealU),
    lerp(reportCamFrom.y, LEVEL3_Y + 0.95, sealU),
    lerp(reportCamFrom.z, -85.15, sealU)
  );
  pitch = lerp(reportPitch0, 1.05, sealU);
  yaw = reportYaw0;
  applyCameraOrientation();
  if (l5Carrier && l5Carrier.userData.lid) {
    const lid = l5Carrier.userData.lid;
    lid.position.y = lerp(l5Carrier.userData.lidOpenY || 0.68, 1.12, sealU);
    lid.rotation.x = lerp(l5Carrier.userData.lidOpenRot || 0.18, 0, sealU);
  }
  if (l5Carrier) {
    l5Carrier.userData.lidU = 1 - sealU;
    if (l5Carrier.userData.glbPod) l5Carrier.userData.glbPod.setOpen(1 - sealU);
  }
  if (l5Carrier && l5Carrier.userData.glow) l5Carrier.userData.glow.intensity = sealU * 1.5;
  const frost = document.getElementById('report-frost');
  if (frost) frost.style.opacity = String(smooth(finalReportT, 0.25, 1.45));
  const blackout = document.getElementById('blackout');
  if (blackout && !finalReportSigned) blackout.style.opacity = String(smooth(finalReportT, 1.15, 2.35) * 0.88);
  const root = document.getElementById('final-report');
  if (root && finalReportT > 1.35) root.classList.add('recording');
  if (!finalReportMeow && finalReportT > 0.7) {
    finalReportMeow = true;
    playCatMeow(false);
  }
  if (finalReportT > REPORT_TYPE_AT) paintFinalReport(finalReportT - REPORT_TYPE_AT);
}

function finishWin() {
  if (state === 'won' || state === 'dead') return;
  state = 'won';
  if (window.trackGameEvent) window.trackGameEvent('win/shuttle', 'Win — Shuttle Escape');
  stopClip(giantFootstepsSnd);
  stopClip(trainRumbleSnd);
  stopClip(alienSnd);
  stopClip(fireBurningSnd);
  stopClip(klaxonAlarmSnd);
  stopClip(lockerBreathingSnd);
  if (document.exitPointerLock) document.exitPointerLock();
  document.body.classList.remove('playing');
  if (level5Active) {
    startFinalReport();
    return;
  }
  const end = document.getElementById('end');
  document.getElementById('end-kicker').textContent = level4Active ? 'MU-TH-UR 6000 // ESCAPE POD' : (level3Active ? 'SECTOR 4 EXPRESS' : 'UPPER DECK');
  document.getElementById('end-title').textContent = 'YOU ARE OUT';
  document.getElementById('end-body').textContent = level4Active
    ? 'You overrode Special Order 937 in MU-TH-UR 6000 and launched the escape pod.'
    : (level3Active
      ? 'You cleared the brake interlock and rode the space subway out of the station.'
      : 'The elevator carried you clear of the cargo bay to the upper deck.');
  document.getElementById('end-score').textContent = 'Power cells ' + Math.floor(score / POINTS) + '/3    Hatches opened ' + opened;
  const lvlBtn = document.getElementById('end-lvl-btn');
  if (lvlBtn) lvlBtn.style.display = 'none';
  document.getElementById('end-btn').textContent = 'RUN IT AGAIN';
  end.classList.add('show');
}

function audioCtx() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ac) {
      ac = new AC();
      master = ac.createGain();
      master.gain.value = 0.28;
      master.connect(ac.destination);
      const o1 = ac.createOscillator();
      const o2 = ac.createOscillator();
      const g = ac.createGain();
      const f = ac.createBiquadFilter();
      o1.type = 'sine';
      o2.type = 'triangle';
      o1.frequency.value = 42;
      o2.frequency.value = 55;
      g.gain.value = 0.07;
      f.type = 'lowpass';
      f.frequency.value = 140;
      o1.connect(f); o2.connect(f); f.connect(g); g.connect(master);
      o1.start(); o2.start();
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  } catch (e) {
    return null;
  }
}

function blip(freq, dur, type, gain) {
  const ctx = audioCtx();
  if (!ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, ctx.currentTime);
  g.gain.setValueAtTime(gain, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  o.connect(g); g.connect(master);
  o.start();
  o.stop(ctx.currentTime + dur);
}

let _noiseBuf = null;
function noiseBurst(dur, gain, freq) {
  const ctx = audioCtx();
  if (!ctx) return;
  const bufLen = ctx.sampleRate * 2;
  if (!_noiseBuf || _noiseBuf.sampleRate !== ctx.sampleRate) {
    _noiseBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = _noiseBuf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) data[i] = Math.random() * 2 - 1;
  }
  const src = ctx.createBufferSource();
  src.buffer = _noiseBuf;
  src.loop = true;
  const offset = Math.random() * Math.max(0.01, _noiseBuf.duration - dur);
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = 0.7;
  const g = ctx.createGain();
  const now = ctx.currentTime;
  g.gain.setValueAtTime(gain, now);
  g.gain.linearRampToValueAtTime(0.0001, now + dur);
  src.connect(filter); filter.connect(g); g.connect(master);
  src.start(now, offset, dur);
}

function playElectricZap(hitTarget = false) {
  if (params.has('selftest')) return;
  const ctx = audioCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const dur = hitTarget ? 0.95 : 0.32;

  // Route through a compressor straight to destination so the zap punches at full volume
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -10;
  comp.ratio.value = 6;
  const out = ctx.createGain();
  out.gain.value = hitTarget ? 0.95 : 0.65;
  comp.connect(out); out.connect(ctx.destination);

  // 1. Multi-strike high-voltage arc buzz (120Hz + 240Hz sawtooth/square)
  const strikes = hitTarget ? [0, 0.16, 0.36, 0.58] : [0, 0.11];
  for (let s = 0; s < strikes.length; s++) {
    const t0 = now + strikes[s];
    const sDur = hitTarget ? (s === 0 ? 0.22 : 0.18) : 0.14;
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    const og = ctx.createGain();
    o1.type = 'sawtooth';
    o2.type = 'square';
    o1.frequency.setValueAtTime(145 + s * 22, t0);
    o1.frequency.exponentialRampToValueAtTime(75, t0 + sDur);
    o2.frequency.setValueAtTime(2200 - s * 240, t0);
    o2.frequency.exponentialRampToValueAtTime(280, t0 + sDur);
    og.gain.setValueAtTime(s === 0 ? 0.55 : 0.38, t0);
    og.gain.exponentialRampToValueAtTime(0.001, t0 + sDur);
    o1.connect(og); o2.connect(og); og.connect(comp);
    o1.start(t0); o2.start(t0); o1.stop(t0 + sDur); o2.stop(t0 + sDur);
  }

  // 2. Android short-circuit power-down whine when hitting Working Joe
  if (hitTarget) {
    const down = ctx.createOscillator();
    const dg = ctx.createGain();
    down.type = 'sawtooth';
    down.frequency.setValueAtTime(520, now + 0.08);
    down.frequency.exponentialRampToValueAtTime(58, now + 0.92);
    dg.gain.setValueAtTime(0.42, now + 0.08);
    dg.gain.exponentialRampToValueAtTime(0.001, now + 0.94);
    down.connect(dg); dg.connect(comp);
    down.start(now + 0.08); down.stop(now + 0.95);
  }

  // 3. Loud jagged spark crackle burst
  const n = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, n, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < n; i++) {
    const env = Math.pow(1 - i / n, 1.1);
    const crack = (Math.sin(i * 0.035) > 0.1 || Math.random() > 0.65) ? 1.0 : 0.15;
    data[i] = (Math.random() * 2 - 1) * env * crack;
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = hitTarget ? 3200 : 4000;
  bp.Q.value = 0.7;
  const cg = ctx.createGain();
  cg.gain.value = hitTarget ? 0.95 : 0.6;
  src.connect(bp); bp.connect(cg); cg.connect(comp);
  src.start(now);
}

function playFireCrackle(dist = 4) {
  if (shot || params.has('selftest')) return;
  const ctx = audioCtx();
  if (!ctx) return;
  const att = Math.max(0.08, Math.min(1, 1 - (dist - 1.5) / 14));
  const now = ctx.currentTime;
  // Crisp burning hiss
  const hissN = Math.floor(ctx.sampleRate * 0.22);
  const hissBuf = ctx.createBuffer(1, hissN, ctx.sampleRate);
  const hd = hissBuf.getChannelData(0);
  for (let i = 0; i < hissN; i++) hd[i] = (Math.random() * 2 - 1) * Math.sin((i / hissN) * Math.PI);
  const hSrc = ctx.createBufferSource();
  hSrc.buffer = hissBuf;
  const hFilt = ctx.createBiquadFilter();
  hFilt.type = 'bandpass';
  hFilt.frequency.value = 1400 + Math.random() * 400;
  hFilt.Q.value = 0.8;
  const hGain = ctx.createGain();
  hGain.gain.value = 0.14 * att;
  hSrc.connect(hFilt); hFilt.connect(hGain); hGain.connect(master);
  hSrc.start(now);
  // Sharp, crisp fire crackle pops
  const pops = 2 + (Math.random() < 0.55 ? 1 : 0);
  for (let p = 0; p < pops; p++) {
    const dur = 0.018 + Math.random() * 0.022;
    const pn = Math.floor(ctx.sampleRate * dur);
    const pBuf = ctx.createBuffer(1, pn, ctx.sampleRate);
    const pd = pBuf.getChannelData(0);
    for (let i = 0; i < pn; i++) pd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / pn, 2.2);
    const pSrc = ctx.createBufferSource();
    pSrc.buffer = pBuf;
    const pFilt = ctx.createBiquadFilter();
    pFilt.type = 'bandpass';
    pFilt.frequency.value = 2800 + Math.random() * 2400;
    pFilt.Q.value = 2.1;
    const pGain = ctx.createGain();
    pGain.gain.value = (0.22 + Math.random() * 0.14) * att;
    pSrc.connect(pFilt); pFilt.connect(pGain); pGain.connect(master);
    pSrc.start(now + p * (0.04 + Math.random() * 0.045));
  }
}

function hydraulic() { noiseBurst(0.28, 0.18, 420); blip(140, 0.22, 'square', 0.04); }
function footstep() {
  if (shot || params.has('selftest')) return;
  if (!footstepsSnd) {
    footstepsSnd = new Audio('assets/audio/footsteps.mp3');
  }
  footstepsSnd.volume = 0.7;
  footstepsSnd.currentTime = 0;
  const playing = footstepsSnd.play();
  if (playing && playing.catch) playing.catch(() => {});
}
function scoreBlip() { blip(880, 0.08, 'sine', 0.06); setTimeout(() => blip(1320, 0.1, 'sine', 0.05), 70); }
function robotChirp() { blip(620, 0.05, 'triangle', 0.045); setTimeout(() => blip(940, 0.07, 'triangle', 0.04), 60); }
function deny() { blip(90, 0.16, 'square', 0.07); blip(70, 0.22, 'square', 0.05); }
function crunch() { noiseBurst(0.18, 0.4, 140); blip(60, 0.25, 'sine', 0.18); }

function updateJonesy(dt) {
  const nowSecBr = performance.now() * 0.001;
  if (l2JonesyGroup && l2JonesyTail) l2JonesyTail.rotation.z = Math.sin(nowSecBr * 3.5) * 0.25;
  if (l2JonesyGroup) {
    l2JonesyGroup.visible = upperActive && !survivorActive && l2JonesyState !== 'inCrate';
  }
  if (l2JonesyGroup && (state === 'play' || state === 'elevator2') && upperActive && !survivorActive) {
    const jx = l2JonesyGroup.position.x;
    const jz = l2JonesyGroup.position.z;
    const dxP = player.pos.x - jx;
    const dzP = player.pos.z - jz;
    const distP = Math.hypot(dxP, dzP);
    const inL2Main = player.pos.z < -12.5 && Math.abs(player.pos.x) <= 1.5;
    const floorY = state === 'elevator2' ? elev2Y : (level3Active ? LEVEL3_Y : ELEV_RISE);

    if (l2JonesyState === 'idle') {
      l2JonesyGroup.rotation.y = yawForForward(new THREE.Vector3(dxP, 0, dzP));
      if (inL2Main) {
        l2JonesyMeowIn -= dt;
        if (l2JonesyMeowIn <= 0) {
          playCatMeow(l2JonesyAlt);
          l2JonesyAlt = !l2JonesyAlt;
          l2JonesyMeowIn = 3.5;
        }
        if (distP < 5.0) {
          l2JonesyState = 'atDoor';
          l2JonesyMeowIn = 0.25;
        }
      }
      if (engDoorOpen && engDoorLift > 0.35) {
        l2JonesyState = 'enterEng';
        l2JonesyWP = 0;
      }
    } else if (l2JonesyState === 'lead') {
      l2JonesyState = 'atDoor';
    } else if (l2JonesyState === 'atDoor') {
      l2JonesyGroup.position.y = ELEV_RISE;
      const lookX = Math.sin(nowSecBr * 1.4) > 0 ? 0.0 - jx : dxP;
      const lookZ = Math.sin(nowSecBr * 1.4) > 0 ? -12.5 - jz : dzP;
      l2JonesyGroup.rotation.y = yawForForward(new THREE.Vector3(lookX, 0, lookZ));
      if (engDoorOpen && engDoorLift > 0.35) {
        l2JonesyState = 'enterEng';
        l2JonesyWP = 0;
      } else {
        l2JonesyMeowIn -= dt;
        if (l2JonesyMeowIn <= 0) {
          playCatMeow(l2JonesyAlt);
          l2JonesyAlt = !l2JonesyAlt;
          l2JonesyMeowIn = 2.6;
        }
      }
    } else if (l2JonesyState === 'enterEng') {
      const engWps = [[0.0, -12.5], [2.4, -7.8]];
      const wp = engWps[l2JonesyWP] || engWps[engWps.length - 1];
      const wx = wp[0] - jx;
      const wz = wp[1] - jz;
      const wDist = Math.hypot(wx, wz);
      if (wDist > 0.14) {
        const step = Math.min(wDist, 2.55 * dt);
        l2JonesyGroup.position.x += (wx / wDist) * step;
        l2JonesyGroup.position.z += (wz / wDist) * step;
        l2JonesyGroup.position.y = ELEV_RISE + Math.abs(Math.sin(nowSecBr * 11)) * 0.045;
        l2JonesyGroup.rotation.y = yawForForward(new THREE.Vector3(wx, 0, wz));
      } else if (l2JonesyWP < engWps.length - 1) {
        l2JonesyWP++;
      } else {
        l2JonesyGroup.position.set(wp[0], ELEV_RISE, wp[1]);
        l2JonesyGroup.position.y = ELEV_RISE;
        l2JonesyState = 'watchBrett';
      }
    } else if (l2JonesyState === 'watchBrett') {
      l2JonesyGroup.position.y = ELEV_RISE;
      if (brettSceneState === 'done') {
        l2JonesyState = 'follow';
      } else if (brettSceneState === 'playing' && brettSceneT >= 1.0) {
        l2JonesyGroup.rotation.y = yawForForward(new THREE.Vector3(2.05 - jx, 0, -8.45 - jz));
      } else {
        l2JonesyGroup.rotation.y = yawForForward(new THREE.Vector3(1.4 - jx, 0, -7.8 - jz));
      }
    } else if (l2JonesyState === 'follow') {
      if (state === 'elevator2') {
        l2JonesyGroup.position.set(player.pos.x + 0.55, elev2Y, player.pos.z + 0.45);
        l2JonesyGroup.rotation.y = yawForForward(new THREE.Vector3(player.pos.x - l2JonesyGroup.position.x, 0, player.pos.z - l2JonesyGroup.position.z));
      } else if (level5Active && player.pos.x - l5ShuttleOffsetX > -3.4) {
        l2JonesyState = 'enterCrate';
      } else if (distP > 10.0 || Math.abs(l2JonesyGroup.position.y - floorY) > 2.0) {
        l2JonesyGroup.position.set(player.pos.x + Math.sin(yaw) * 1.35, floorY, player.pos.z + Math.cos(yaw) * 1.35);
        l2JonesyGroup.rotation.y = yawForForward(new THREE.Vector3(player.pos.x - l2JonesyGroup.position.x, 0, player.pos.z - l2JonesyGroup.position.z));
      } else if (distP > 1.35) {
        const spd = Math.max(3.6, distP * 2.2);
        const step = Math.min(distP - 1.25, spd * dt);
        l2JonesyGroup.position.x += (dxP / distP) * step;
        l2JonesyGroup.position.z += (dzP / distP) * step;
        l2JonesyGroup.position.y = floorY + Math.abs(Math.sin(nowSecBr * 12)) * 0.045;
        l2JonesyGroup.rotation.y = yawForForward(new THREE.Vector3(dxP, 0, dzP));
      } else {
        l2JonesyGroup.position.y = floorY;
        l2JonesyGroup.rotation.y = yawForForward(new THREE.Vector3(dxP, 0, dzP));
      }
    } else if (l2JonesyState === 'enterCrate') {
      const cx = l5ShuttleOffsetX - 0.45;
      const cz = -85.35;
      const wx = cx - jx;
      const wz = cz - jz;
      const wDist = Math.hypot(wx, wz);
      if (wDist > 0.22) {
        const step = Math.min(wDist, 3.4 * dt);
        l2JonesyGroup.position.x += (wx / wDist) * step;
        l2JonesyGroup.position.z += (wz / wDist) * step;
        l2JonesyGroup.position.y = LEVEL3_Y + Math.abs(Math.sin(nowSecBr * 12)) * 0.045;
        l2JonesyGroup.rotation.y = yawForForward(new THREE.Vector3(wx, 0, wz));
      } else {
        l2JonesyState = 'inCrate';
        l2JonesyGroup.visible = false;
        if (l5Carrier && l5Carrier.userData.catGroup) l5Carrier.userData.catGroup.visible = true;
        playCatMeow(false);
        toast('JONESY IS SAFE IN THE CRYOPOD');
      }
    }

    const alienThreat =
      (upperAlienFree && !steamActive && !level3Active) ||
      (level3Active && !level4Active && l3Alien && l3Alien.root.visible && l3AlienState !== 'escaped') ||
      (level4Active && !level5Active && l4Alien && l4Alien.root.visible && l4AlienState === 'stalking') ||
      (level5Active && l5Step === 'stowaway' && l5Alien && l5Alien.root.visible);
    if (alienThreat && (l2JonesyState === 'follow' || l2JonesyState === 'enterCrate' || l2JonesyState === 'inCrate' || upperAlienFree)) {
      l2JonesyAngryIn -= dt;
      if (l2JonesyAngryIn <= 0) {
        playCatAngry();
        l2JonesyAngryIn = 3.4;
      }
    } else {
      l2JonesyAngryIn = Math.min(l2JonesyAngryIn, 0.3);
    }
  }
}

function screech() {
  const ctx = audioCtx();
  if (!ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  const f = ctx.createBiquadFilter();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(640, ctx.currentTime);
  o.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.85);
  g.gain.setValueAtTime(0.12, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.05);
  f.type = 'bandpass';
  f.frequency.value = 900;
  f.Q.value = 3;
  o.connect(f); f.connect(g); g.connect(master);
  o.start();
  o.stop(ctx.currentTime + 1.1);
  noiseBurst(0.7, 0.22, 1400);
}

function playAlienHiss() {
  if (shot || params.has('selftest')) return;
  if (!alienHissSnd) alienHissSnd = new Audio('assets/audio/xeno%20hiss-growl.mp3');
  alienHissSnd.volume = 0.85;
  try { alienHissSnd.currentTime = 0; } catch (e) {}
  const playing = alienHissSnd.play();
  if (playing && playing.catch) playing.catch(() => {});
}

const aimFlashDir = new THREE.Vector3();
function aimFlash() {
  camera.getWorldDirection(aimFlashDir);
  flash.target.position.copy(camera.position).addScaledVector(aimFlashDir, 6);
  flash.target.updateMatrixWorld();
}

function update(dt) {
  _pickCacheValid = false;
  const fleeing = state === 'fleeing' && updateFleeing(dt);
  if (state === 'elevator') updateElevator(dt);
  if (state === 'elevator2') updateElevator2(dt);
  const scriptedDeath = !fleeing && state !== 'menu' && poseScriptedDeath(dt);
  if (state === 'menu') menuDrift(dt);
  else if (!fleeing && !scriptedDeath && (!victimCamLocked() || (doomedRunWho && doomedRunPhase === 'run')) && !pointerLocked() && (state === 'play' || state === 'elevator' || state === 'elevator2')) keyboardLook(dt);
  applyCameraOrientation();
  const l5FlightCutscene = level5Active && l5Step === 'flight' && l5FlightT < 4.5 && !params.has('selftest');
  const l5PostBoomCutscene = level5Active && l5Step === 'postboom' && l5PostBoomT < 2.8 && !params.has('selftest');
  if (state === 'play' && !fleeing && !scriptedDeath && !tunerOpen && !l4MuthurOpen && !l4RetinaOpen && !l4FhLatchEgg && !l5FlightCutscene && !l5PostBoomCutscene && !lvKaneCamActive && (!victimCamLocked() || (doomedRunWho && doomedRunPhase === 'run')) && brettSceneState !== 'inspect' && (brettSceneState !== 'playing' || (doomedRunWho === 'brett' && doomedRunPhase === 'run')) && ashSceneState !== 'playing' && ashSceneState !== 'sneaking') movePlayer(dt);
  if (l4RetinaOpen && state === 'play') updateRetinaScan(dt);
  updateAllGlbAlienMixers(dt);
  if (survivorActive) {
    if (state === 'joeDying') updateJoeDeath(dt);
    else if (state === 'skelDying') updateSkelDeath(dt);
    else updateSurvivor(dt);
    updateMotionTracker(dt);
  } else if (level3Active) {
    if (elev2DoorMesh) elev2DoorMesh.position.y += (3.85 - elev2DoorMesh.position.y) * (1 - Math.exp(-dt * 8));
    updateLevel3(dt);
    if (!scriptedDeath) {
      const inL5LockerSlits = level5Active && player.pos.z < -89.65 && Math.abs(player.pos.x - l5ShuttleOffsetX) < 0.75;
      const targetEye = inL5LockerSlits ? 1.86 : EYE;
      player.pos.y = lerp(player.pos.y, LEVEL3_Y + targetEye, 1 - Math.exp(-dt * 9));
    }
  } else if (upperActive) {
    updateUpperDeck(dt);
    if (state === 'bridgeDying' && bridgeBaby) {
    bridgeAttachT += dt;
    const camFwd = new THREE.Vector3(0, 0, -1).applyEuler(new THREE.Euler(pitch, yaw, 0, 'YXZ'));
    bridgeBaby.position.copy(player.pos).addScaledVector(camFwd, 0.34);
    bridgeBaby.position.y -= 0.62;
    bridgeBaby.rotation.set(Math.sin(bridgeAttachT * 24) * 0.16, yaw + Math.PI, Math.cos(bridgeAttachT * 20) * 0.18);
    roll = Math.sin(bridgeAttachT * 34) * 0.14;
    document.getElementById('redflash').style.opacity = String(0.32 + 0.32 * Math.sin(bridgeAttachT * 18));
    document.getElementById('blood').style.opacity = String(clamp(bridgeAttachT / 2.2, 0, 0.9));
    if (bridgeAttachT >= 2.1 && !bridgeFinalScreamPlayed) {
      bridgeFinalScreamPlayed = true;
      playFinalScream();
    }
    if (bridgeAttachT >= 3.0) {
      document.getElementById('blackout').style.opacity = String(clamp((bridgeAttachT - 3.0) / 0.85, 0, 1));
    }
    if (bridgeAttachT >= 4.0) {
      roll = 0;
      state = 'dead';
      if (document.exitPointerLock) document.exitPointerLock();
      document.body.classList.remove('playing');
      const end = document.getElementById('end');
      const lvlBtn = document.getElementById('end-lvl-btn');
      if (lvlBtn) { lvlBtn.style.display = 'inline-block'; lvlBtn.textContent = 'RESTART LEVEL 2'; }
      document.getElementById('end-kicker').textContent = 'NOSTROMO BRIDGE';
      document.getElementById('end-title').textContent = 'CONSUMED';
      document.getElementById('end-body').textContent = "Dallas's chestburster dropped from the ceiling and latched onto your face.";
      document.getElementById('end-score').textContent = 'Power cells ' + Math.floor(score / POINTS) + '/3    Hatches opened ' + opened;
      document.getElementById('end-btn').textContent = 'RESTART GAME';
      end.classList.add('show');
    }
  }
    if (!scriptedDeath && state !== 'elevator2') player.pos.y = ELEV_RISE + EYE;
  } else if (!level3Active && !survivorActive) {
    if (!bayActive) {
      updateLv426(dt);
      updateMessHall(dt);
      if (!scriptedDeath && state === 'play' && player.pos.z >= 15.5) {
        player.pos.y = lvGroundY(player.pos.x, player.pos.z) + EYE;
      }
    }
    updateBridge(dt);
    updateScienceLab(dt);
  }
  if (l5FlightCutscene || l5PostBoomCutscene) {
    const cu = l5FlightCutscene ? smooth(l5FlightT, 0, 4.5) : smooth(l5PostBoomT, 0, 2.8);
    // Ahead of the nose, past the bay glass. A side camera at this hull's beam sits in the bay wall.
    camera.position.set(
      l5ShuttleOffsetX + lerp(16.2, 14.8, cu),
      LEVEL3_Y + lerp(3.4, 2.7, cu),
      -87.0 + lerp(3.6, 2.4, cu)
    );
    camera.lookAt(l5ShuttleOffsetX + 3.5, LEVEL3_Y + 1.6, -87.0);
  } else if (wakeTourOn) {
    updateWakeTour(dt);
  } else if (finalReportOn) {
    updateFinalReport(dt);
  } else if (lvKaneCamActive && lvKane) {
    const nowKc = performance.now() * 0.001;
    const isFalling = (lvState === 'egg_scene' && lvT >= 4.4);
    const isLeap = (lvState === 'egg_scene' && lvT >= 3.3 && lvT < 4.4);
    const isCarry = (lvState === 'return_walk');
    // Update matrixWorld right after updateLv426 so the camera is never stale or stuck at origin
    lvKane.grp.updateMatrixWorld(true);
    // Hide Kane's own head/visor while viewing from his helmet so it never clips the lens
    if (lvKane.head) lvKane.head.visible = (isFalling || isCarry);
    const localEye = isCarry
      ? new THREE.Vector3(0, 1.72, -0.58)
      : (isFalling ? new THREE.Vector3(0, 1.66, -0.68) : new THREE.Vector3(0, 1.66, -0.42));
    const lookY = (lvState === 'egg_scene' && lvT < 3.3) ? 0.55 : (isLeap ? 1.05 : 1.48);
    const localLook = new THREE.Vector3(0, lookY, -5.0);
    const worldEye = localEye.clone().applyMatrix4(lvKane.grp.matrixWorld);
    const worldLook = localLook.clone().applyMatrix4(lvKane.grp.matrixWorld);
    if (lvState === 'eva_walk') {
      worldEye.y += Math.sin(nowKc * 6.5) * 0.032;
    } else if (isCarry) {
      worldEye.y += Math.sin(nowKc * 5.0) * 0.04;
    }
    let shakeMag = 0;
    if (isLeap) shakeMag = 0.085;
    else if (isFalling && lvT < 5.6) shakeMag = 0.055;
    else if (isCarry) shakeMag = 0.015;
    if (shakeMag > 0) {
      worldEye.x += (Math.random() - 0.5) * shakeMag;
      worldEye.y += (Math.random() - 0.5) * shakeMag;
      worldEye.z += (Math.random() - 0.5) * shakeMag;
    }
    camera.up.set(0, 1, 0);
    camera.position.copy(worldEye);
    camera.lookAt(worldLook);
    const hudEl = document.getElementById('kane-cam-hud');
    const statusEl = document.getElementById('kane-cam-status');
    const flashEl = document.getElementById('kane-cam-flash');
    if (hudEl) hudEl.classList.toggle('alert', isLeap || isFalling || isCarry);
    if (statusEl) {
      if (isLeap) statusEl.textContent = 'BIO-ALERT: HOSTILE CONTACT!';
      else if (isFalling) statusEl.textContent = 'VITAL SIGNS: CRITICAL — SIGNAL UNSTABLE';
      else if (isCarry) statusEl.textContent = 'SIGNAL: DEGRADING — RETURNING TO AIRLOCK';
      else if (lvState === 'egg_scene') statusEl.textContent = 'SIGNAL: ACTIVE — OVOMORPH DETECTED';
      else if (lvState === 'eva_walk') statusEl.textContent = 'SIGNAL: ACTIVE — LV-426 SURFACE';
      else statusEl.textContent = 'SIGNAL: STANDBY — AIRLOCK INTERIOR';
    }
    if (flashEl) {
      flashEl.style.opacity = isLeap
        ? String(0.28 + Math.random() * 0.35)
        : (isFalling && lvT < 5.1 ? String(Math.max(0, 0.35 * (1 - (lvT - 4.4) / 0.7))) : '0');
    }
  } else {
    camera.position.copy(player.pos);
    const inLockerBob = survivorActive && playerInsideSurvLockerId() > 0;
    if (state === 'play' && !fleeing && !scriptedDeath && !inLockerBob && (keys.KeyW || keys.KeyA || keys.KeyS || keys.KeyD)) {
      bob += dt * (keys.ShiftLeft ? 12 : 8.5);
      camera.position.y += Math.sin(bob) * 0.028;
    }
    if (state === 'dying' && deathT >= DEATH_DRAG_A && deathT <= DEATH_DRAG_B) {
      const mag = 0.006;
      camera.position.x += (Math.random() - 0.5) * mag;
      camera.position.z += (Math.random() - 0.5) * mag;
    }
    if (biteShake > 0) {
      camera.position.x += (Math.random() - 0.5) * biteShake;
      camera.position.y += (Math.random() - 0.5) * biteShake;
      biteShake = Math.max(0, biteShake - dt * 0.045);
    }
    applyCameraOrientation();
  }
  camera.updateMatrixWorld();
  if (scriptedDeath || fleeing) aimAlienEyes();
  aimFlash();
  updateFlamethrower(dt);
  updateVentPuffs(dt);
  updateHarpoon(dt);
  updateStunBaton(dt);
  const birdT = performance.now() * 0.001;
  if (!survivorActive) {
    updateDoors(dt);
    updateRobots(dt);
    updateJonesy(dt);
    updateExit(dt);
    updateLights(birdT);
    for (const b of drinkingBirds) {
      const rock = Math.sin(birdT * 1.4 + b.phase) * 0.14;
      const dip = Math.pow(Math.max(0, Math.sin(birdT * 0.7 + b.phase)), 6) * 0.92;
      b.pivot.rotation.x = rock + dip;
      if (b.glbPivot) b.glbPivot.rotation.z = rock + dip;
    }
  }
  if (!upperActive && !level3Active && !survivorActive && !bayActive) {
    for (const r of tapeReels) r.rotation.y += 1.6 * dt;
    for (const led of recLeds) led.emissiveIntensity = Math.sin(birdT * 4.5) > 0 ? 1.6 : 0.15;
    for (const cb of cryoBlinkButtons) cb.mat.emissiveIntensity = Math.sin(birdT * cb.speed + cb.phase) > cb.thresh ? 1.45 : 0.08;
    for (const nc of newtonsCradles) {
      const s = Math.sin(birdT * 4.2 + nc.phase);
      nc.left.rotation.z = s > 0 ? -s * 0.42 : 0;
      nc.right.rotation.z = s < 0 ? -s * 0.42 : 0;
    }
    for (const lb of lavaBlobs) {
      const u = 0.5 + 0.5 * Math.sin(birdT * lb.speed + lb.phase);
      lb.mesh.position.y = lerp(lb.minY, lb.maxY, u);
    }
    for (const sw of radarSweeps) sw.rotation.z -= 2.4 * dt;
  }
  const nearBridgeCrt = wakeTourOn || (player.pos.x > 4.0 && player.pos.z >= -4.0 && player.pos.z <= 9.0);
  if (bridgeCrtFeeds.length > 0 && nearBridgeCrt && !upperActive && !level3Active && !survivorActive && !bayActive) {
    bridgeCrtAccum += dt;
    if (bridgeCrtAccum >= 0.12) {
      bridgeCrtAccum = 0;
      for (const feed of bridgeCrtFeeds) {
        feed.draw(feed.ctx, feed.w, feed.h, birdT + feed.phase);
        feed.tex.needsUpdate = true;
      }
    }
  }
  if (!survivorActive && jonesyTail) jonesyTail.rotation.y = Math.sin(birdT * 2.2) * 0.35;
  updateHud();
  updateToast();
  if (state === 'play') {
    creakIn -= dt;
    if (creakIn < 0) { creakIn = 9 + Math.random() * 10; noiseBurst(0.4, 0.03, 300); }
    maybePlayXenoBackstage(dt);
    if (!upperActive && !level3Active && !survivorActive && airlockDoorMesh && !bayActive && !doomedRunWho) {
      const goalY = cargoDoorOpen ? 3.6 : 1.1;
      airlockDoorMesh.position.y += (goalY - airlockDoorMesh.position.y) * (1 - Math.exp(-dt * 10));
    }
    if (!upperActive && !level3Active && !survivorActive && !bayActive) {
      bayCraftGateLift += ((bayCraftGateOpen ? 1 : 0) - bayCraftGateLift) * (1 - Math.exp(-dt * 6));
      if (bayCraftGateMesh) bayCraftGateMesh.position.y = bayCraftGateLift * 2.45;
      if (bayGateLedMat) {
        bayGateLedMat.emissive.setHex(bayCraftGateOpen ? 0x39ff88 : (parkerInspected ? 0xffa82a : 0xff3020));
        bayGateLedMat.emissiveIntensity = bayCraftGateOpen ? 1.2 : (parkerInspected ? 1.4 + 0.8 * Math.sin(performance.now() * 0.008) : 0.8);
      }
      if (bayBenchLed1Mat) bayBenchLed1Mat.emissive.setHex((bayTorchGot || bayFlameBuilt) ? 0x39ff88 : 0xff3020);
      if (bayBenchLed2Mat) bayBenchLed2Mat.emissive.setHex((bayFuelGot || bayFlameBuilt) ? 0x39ff88 : 0xff3020);
    }
    if (victimIdWho) {
      victimIdT -= dt;
      if (victimIdT <= 0) releaseVictimIdCard();
    }
    if (parkerChaseState === 'working') updateCargoWorking(dt);
    if (parkerChaseState === 'chasing') updateParkerChase(dt);
    if (lambertChaseState === 'inspect' || lambertChaseState === 'running') updateLambertChase(dt);
    if (doomedRunWho && airlockDoorMesh) {
      const gY = baySealed ? 1.1 : 3.6;
      airlockDoorMesh.position.y += (gY - airlockDoorMesh.position.y) * (1 - Math.exp(-dt * 12));
    }
    if (victimCamPhase === 'eyes' && !(doomedRunWho && doomedRunPhase === 'run')) applyVictimCam();
    else if (victimReturnShake > 0) {
      camera.position.x += (Math.random() - 0.5) * victimReturnShake;
      camera.position.y += (Math.random() - 0.5) * victimReturnShake;
      camera.position.z += (Math.random() - 0.5) * victimReturnShake;
      victimReturnShake = Math.max(0, victimReturnShake - dt * 0.55);
    }
    if (bridgeVisited && ashVisited && cargoDoorOpen && lambertChaseState === 'done' && exitLift > 0.92 && player.pos.z < AIR_END + 0.5 && !bayActive) enterCargoBay();
    if (bayActive) updateCargoBay(dt);
  }
  holdWakeDoors();
}

const LIGHT_POOL_SIZE = 4;
const virtualPointLights = [];
const pointLightPool = [];
const _vLightWorldPos = new THREE.Vector3();
const _vLightPoolBuf = [];

function holdHiddenLevelMatrices(group) {
  const orig = group.updateMatrixWorld.bind(group);
  let vis = group.visible;
  group.updateMatrixWorld = function (force) {
    if (!vis && !force) return;
    if (group.userData._matrixWake) {
      group.userData._matrixWake = false;
      force = true;
    }
    orig(force);
  };
  Object.defineProperty(group, 'visible', {
    configurable: true,
    enumerable: true,
    get() { return vis; },
    set(v) {
      v = !!v;
      if (v && !vis) group.userData._matrixWake = true;
      vis = v;
    }
  });
}

function initVirtualPointLights() {
  scene.traverse((obj) => {
    if (!obj.isPointLight || obj.userData._isPoolLight || obj.userData._keepRealLight) return;
    obj.userData._virtVisible = obj.visible;
    Object.defineProperty(obj, 'visible', {
      get() { return false; },
      set(v) { obj.userData._virtVisible = !!v; },
      configurable: true
    });
    if (obj.parent === survivorGroup) {
      obj.userData._isStaticSurvLight = true;
    }
    virtualPointLights.push(obj);
  });
  for (let i = 0; i < LIGHT_POOL_SIZE; i++) {
    const pl = new THREE.PointLight(0xffffff, 0, 10, 2);
    pl.userData._isPoolLight = true;
    scene.add(pl);
    pointLightPool.push(pl);
  }
}

function updatePointLightPool() {
  if (!pointLightPool.length) return;
  let n = 0;
  const cx = camera.position.x;
  const cy = camera.position.y;
  const cz = camera.position.z;
  for (let i = 0; i < virtualPointLights.length; i++) {
    const vl = virtualPointLights[i];
    if (!vl.userData._virtVisible || vl.intensity <= 0.001) continue;
    let lx, ly, lz;
    if (vl.userData._isStaticSurvLight && survivorGroup.visible) {
      lx = vl.position.x;
      ly = vl.position.y;
      lz = vl.position.z;
    } else {
      if (vl.parent && !isObjTreeVisible(vl.parent)) continue;
      vl.getWorldPosition(_vLightWorldPos);
      lx = _vLightWorldPos.x;
      ly = _vLightWorldPos.y;
      lz = _vLightWorldPos.z;
    }
    const dx = lx - cx;
    const dy = ly - cy;
    const dz = lz - cz;
    const d2 = dx * dx + dy * dy + dz * dz;
    const range = vl.distance > 0 ? vl.distance + 26 : 120;
    if (vl.distance > 0 && vl.distance < 80 && d2 > range * range) continue;
    const score = d2 / Math.max(0.25, Math.min(4.0, vl.intensity));
    let slot = _vLightPoolBuf[n];
    if (!slot) {
      slot = { vl: null, x: 0, y: 0, z: 0, score: 0 };
      _vLightPoolBuf[n] = slot;
    }
    slot.vl = vl;
    slot.x = lx;
    slot.y = ly;
    slot.z = lz;
    slot.score = score;
    n++;
  }
  if (n > LIGHT_POOL_SIZE) {
    // Partial selection sort for top LIGHT_POOL_SIZE smallest scores (zero allocation)
    for (let i = 0; i < LIGHT_POOL_SIZE; i++) {
      let minIdx = i;
      let minScore = _vLightPoolBuf[i].score;
      for (let j = i + 1; j < n; j++) {
        if (_vLightPoolBuf[j].score < minScore) {
          minScore = _vLightPoolBuf[j].score;
          minIdx = j;
        }
      }
      if (minIdx !== i) {
        const tmp = _vLightPoolBuf[i];
        _vLightPoolBuf[i] = _vLightPoolBuf[minIdx];
        _vLightPoolBuf[minIdx] = tmp;
      }
    }
  }
  const count = Math.min(LIGHT_POOL_SIZE, n);
  for (let i = 0; i < count; i++) {
    const c = _vLightPoolBuf[i];
    const pl = pointLightPool[i];
    const vl = c.vl;
    pl.position.set(c.x, c.y, c.z);
    pl.color.copy(vl.color);
    pl.intensity = vl.intensity;
    pl.distance = vl.distance;
    pl.decay = vl.decay;
  }
  for (let i = count; i < LIGHT_POOL_SIZE; i++) {
    pointLightPool[i].intensity = 0;
  }
}

function setEmissiveMap(mat, tex) {
  if (!mat || mat.emissiveMap === tex) return;
  const had = !!mat.emissiveMap;
  mat.emissiveMap = tex;
  if (had !== !!tex) mat.needsUpdate = true;
}

let _fpsMeterEl = null;
let _fpsMeterOn = false;
let _fpsFrames = 0;
let _fpsLastT = 0;
let _shadowFrame = 0;
let _shadowCamX = 1e9, _shadowCamY = 1e9, _shadowCamZ = 1e9;
let _shadowCamQx = 0, _shadowCamQy = 0, _shadowCamQz = 0, _shadowCamQw = 1;

function toggleFpsMeter() {
  _fpsMeterOn = !_fpsMeterOn;
  if (!_fpsMeterEl) _fpsMeterEl = document.getElementById('fps-meter');
  if (_fpsMeterEl) _fpsMeterEl.classList.toggle('show', _fpsMeterOn);
  if (_fpsMeterOn) { _fpsFrames = 0; _fpsLastT = performance.now(); }
}

function render() {
  const desiredFar = level5Active ? 260 : 95;
  if (camera.far !== desiredFar) {
    camera.far = desiredFar;
    camera.updateProjectionMatrix();
  }
  updatePointLightPool();
  if (renderer.shadowMap.enabled) {
    _shadowFrame++;
    const p = camera.position, q = camera.quaternion;
    const dx = p.x - _shadowCamX, dy = p.y - _shadowCamY, dz = p.z - _shadowCamZ;
    const moved = (dx * dx + dy * dy + dz * dz) > 0.0025 ||
      Math.abs(q.x - _shadowCamQx) + Math.abs(q.y - _shadowCamQy) + Math.abs(q.z - _shadowCamQz) + Math.abs(q.w - _shadowCamQw) > 0.006;
    const needIdle = state === 'menu' ? (_shadowFrame === 1) : ((_shadowFrame % 8) === 0);
    if (moved || needIdle) {
      renderer.shadowMap.needsUpdate = true;
      _shadowCamX = p.x; _shadowCamY = p.y; _shadowCamZ = p.z;
      _shadowCamQx = q.x; _shadowCamQy = q.y; _shadowCamQz = q.z; _shadowCamQw = q.w;
    }
  }
  renderer.render(scene, camera);
  if (_fpsMeterOn) {
    _fpsFrames++;
    const now = performance.now();
    const elapsed = now - _fpsLastT;
    if (elapsed >= 250) {
      if (!_fpsMeterEl) _fpsMeterEl = document.getElementById('fps-meter');
      if (_fpsMeterEl) {
        const fps = Math.round((_fpsFrames * 1000) / elapsed);
        const info = renderer.info && renderer.info.render;
        const calls = info ? info.calls : 0;
        const tris = info ? info.triangles : 0;
        const sh = renderer.shadowMap.enabled ? 'ON' : 'OFF';
        _fpsMeterEl.textContent = `FPS ${fps}  ·  ${renderer._resMode || 'balanced'}\nCALLS ${calls}  ·  TRIS ${(tris / 1000).toFixed(1)}k  ·  SH ${sh}`;
      }
      _fpsFrames = 0;
      _fpsLastT = now;
    }
  }
}

function step(dt) {
  update(dt);
  render();
}

function resize() {
  const w = window.innerWidth;
  const h = Math.max(1, window.innerHeight);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
}

let alertLoop = null;
let screamFirstSnd = null;
let finalScreamSnd = null;
let manScreamSnd = null;
let catMeowSnd = null;
let catMeow1Snd = null;
let crowdChatterSnd = null;
let finalScreamPlayed = false;
let zombieSnd = null;
let zombiePlayed = false;
let alienSnd = null;
let alienMixPlayed = false;
let doorSnd = null;
let robotMiniSnd = null;
let wailGirlSnd = null;
let footstepsSnd = null;
let giantFootstepsSnd = null;
let glassBreakSnd = null;
let elevatorSnd = null;
let wakeAmbienceSnd = null;
let distantTrainHornSnd = null;
let trainRumbleSnd = null;
let trainHornSnd = null;
let alienTrainSmushSnd = null;
let trainIronLeverSnd = null;
let sharpButtonSnd = null;
let ashCanYouHearMeSnd = null;
let fireBurningSnd = null;
let klaxonAlarmSnd = null;
let motionBlipSnd = null;
let massiveExplosionSnd = null;
let alienHissSnd = null;
let distantScreechesSnd = null;
let distantScreechIn = 10;
let closeGrowlSnd = null;
let closeGrowlIn = 4;
let survGenPowerSnd = null;
let flameFireupSnd = null;
let weaponPickupSnd = null;
let facehuggerScreech2Snd = null;
let facehuggerScreechSnd = null;
let flameWasFiring = false;
let lockerBreathingSnd = null;
let spaceSuitSnd = null;
let bridgeAmbienceSnd = null;
let spookyDiscoverySnd = null;
let spaceWhiteNoiseSnd = null;
let airplaneWhiteNoiseSnd = null;
let suddenPanicSnd = null;
let ominousBassSnd = null;
let ventMoveSnd = null;
let ventClimbIdx = -1;
const VENT_CLIMB_CLIPS = [
  'assets/audio/climbing%20into%20vent.mp3',
  'assets/audio/climbing%20into%20vent%202.mp3',
  'assets/audio/climbing%20into%20vent%203.mp3'
];
let xenoBackstageSnd = null;
let xenoBackstageIn = 3.5 + Math.random() * 5;
let facehuggerThrillSnd = null;
let facehuggerPlayCount = 0;
let facehuggerInOpRoom = false;
let facehuggerNextT = 0;

let ashDie1Snd = null;
let ashDie2Snd = null;

function playAshDie1() {
  if (shot || params.has('selftest')) return;
  if (!ashDie1Snd) ashDie1Snd = new Audio('assets/audio/ash-die-1.mp3');
  ashDie1Snd.volume = 0.95;
  ashDie1Snd.currentTime = 0;
  const playing = ashDie1Snd.play();
  if (playing && playing.catch) playing.catch(() => {});
}

function playAshDie2() {
  if (shot || params.has('selftest')) return;
  if (!ashDie2Snd) ashDie2Snd = new Audio('assets/audio/ash-die-2.mp3');
  ashDie2Snd.volume = 0.95;
  ashDie2Snd.currentTime = 0;
  const playing = ashDie2Snd.play();
  if (playing && playing.catch) playing.catch(() => {});
}

function playAshCanYouHearMe() {
  if (shot || params.has('selftest')) return;
  if (!ashCanYouHearMeSnd) ashCanYouHearMeSnd = new Audio('assets/audio/ash-can-you-hear-me.mp3');
  ashCanYouHearMeSnd.volume = 0.95;
  ashCanYouHearMeSnd.currentTime = 0;
  const playing = ashCanYouHearMeSnd.play();
  if (playing && playing.catch) playing.catch(() => {});
}

function playTrainIronLever() {
  if (shot || params.has('selftest')) return;
  if (!trainIronLeverSnd) trainIronLeverSnd = new Audio('assets/audio/train-iron-lever.mp3');
  trainIronLeverSnd.volume = 0.95;
  trainIronLeverSnd.currentTime = 0;
  const playing = trainIronLeverSnd.play();
  if (playing && playing.catch) playing.catch(() => {});
}

function playSharpButton() {
  if (shot || params.has('selftest')) return;
  if (!sharpButtonSnd) sharpButtonSnd = new Audio('assets/audio/sharp-button.mp3');
  sharpButtonSnd.volume = 0.9;
  sharpButtonSnd.currentTime = 0;
  const playing = sharpButtonSnd.play();
  if (playing && playing.catch) playing.catch(() => {});
}

function playAlienTrainSmush() {
  if (shot || params.has('selftest')) return;
  if (!alienTrainSmushSnd) alienTrainSmushSnd = new Audio('assets/audio/alien-train-smush.mp3');
  alienTrainSmushSnd.volume = 1;
  alienTrainSmushSnd.currentTime = 0;
  const playing = alienTrainSmushSnd.play();
  if (playing && playing.catch) playing.catch(() => {});
}

function playDistantTrainHorn() {
  if (shot || params.has('selftest')) return;
  if (!distantTrainHornSnd) distantTrainHornSnd = new Audio('assets/audio/distant-night-train-horn.mp3');
  distantTrainHornSnd.volume = 0.85;
  distantTrainHornSnd.currentTime = 0;
  const playing = distantTrainHornSnd.play();
  if (playing && playing.catch) playing.catch(() => {});
}

function startTrainRumble() {
  if (shot || params.has('selftest')) return;
  if (!trainRumbleSnd) {
    trainRumbleSnd = new Audio('assets/audio/train-rumble.mp3');
    trainRumbleSnd.loop = true;
  }
  trainRumbleSnd.volume = 0.25;
  trainRumbleSnd.currentTime = 0;
  const playing = trainRumbleSnd.play();
  if (playing && playing.catch) playing.catch(() => {});
}

function playTrainHorn() {
  if (shot || params.has('selftest')) return;
  if (!trainHornSnd) trainHornSnd = new Audio('assets/audio/train-horn.mp3');
  trainHornSnd.volume = 0.95;
  trainHornSnd.currentTime = 0;
  const playing = trainHornSnd.play();
  if (playing && playing.catch) playing.catch(() => {});
}

function playElevatorMusic() {
  if (shot || params.has('selftest')) return;
  if (!elevatorSnd) {
    elevatorSnd = new Audio('assets/audio/elevator-door-closing.mp3');
    elevatorSnd.loop = true;
  }
  // Bump past any in-flight primeClip so its delayed pause cannot cut this off.
  elevatorSnd._primeGen = (elevatorSnd._primeGen || 0) + 1;
  elevatorSnd.volume = 0.85;
  try { elevatorSnd.currentTime = 0; } catch (e) { /* not seekable until the file has loaded */ }
  if (alertLoop) alertLoop.volume = 0.08;
  const playing = elevatorSnd.play();
  if (playing && playing.catch) playing.catch(() => {});
}

function playWakeAmbience() {
  if (shot || params.has('selftest')) return;
  if (!wakeAmbienceSnd) {
    wakeAmbienceSnd = new Audio('assets/audio/calm-mystery%20intro-menu.mp3');
    wakeAmbienceSnd.loop = true;
  }
  wakeAmbienceSnd._primeGen = (wakeAmbienceSnd._primeGen || 0) + 1;
  wakeAmbienceSnd.volume = 0.85;
  try { wakeAmbienceSnd.currentTime = 0; } catch (e) { /* not seekable until the file has loaded */ }
  if (alertLoop) alertLoop.volume = 0.08;
  const playing = wakeAmbienceSnd.play();
  if (playing && playing.catch) playing.catch(() => {});
}

function playMotherDestruct(sec) {
  if (shot || params.has('selftest') || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  const lines = {
    60: 'Attention. The ship will automatically destruct in T minus sixty seconds.',
    30: 'Attention. The ship will automatically destruct in T minus thirty seconds.',
    10: 'You now have ten seconds to reach minimum safe distance.'
  };
  const text = lines[sec];
  if (!text) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    u.voice = voices.find((v) => /Karen|Samantha|Victoria|Serena|Kate|Female/i.test(v.name)) || null;
    u.rate = 0.92;
    u.pitch = 0.95;
    u.volume = 0.95;
    window.speechSynthesis.speak(u);
  } catch (e) {}
}


function startFireBurning() {
  if (shot || params.has('selftest')) return;
  if (!fireBurningSnd) {
    fireBurningSnd = new Audio('assets/audio/fire-burning.mp3');
    fireBurningSnd.loop = true;
  }
  fireBurningSnd.volume = 1.0;
  if (!fireBurningSnd.paused) return;
  fireBurningSnd.currentTime = 0;
  const playing = fireBurningSnd.play();
  if (playing && playing.catch) playing.catch(() => {});
}

function startKlaxonAlarm() {
  if (shot || params.has('selftest')) return;
  if (!klaxonAlarmSnd) {
    klaxonAlarmSnd = new Audio('assets/audio/2%20alarms,%20very%20long.mp3');
    klaxonAlarmSnd.loop = true;
  }
  klaxonAlarmSnd.volume = 0.72;
  if (!klaxonAlarmSnd.paused) return;
  klaxonAlarmSnd.currentTime = 0;
  const playing = klaxonAlarmSnd.play();
  if (playing && playing.catch) playing.catch(() => {});
}

let motionBlipPool = null;
let motionBlipIdx = 0;
function playMotionBlip(isRed, volOverride) {
  if (shot || params.has('selftest')) return;
  if (!motionBlipPool) {
    motionBlipPool = [0, 1, 2, 3].map(() => {
      const a = new Audio('assets/audio/motion%20tracker%20blip.mp3');
      a.preload = 'auto';
      return a;
    });
    motionBlipSnd = motionBlipPool[0];
  }
  const snd = motionBlipPool[motionBlipIdx];
  motionBlipIdx = (motionBlipIdx + 1) % motionBlipPool.length;
  snd.volume = volOverride != null ? clamp(volOverride, 0.1, 1.0) : (isRed ? 0.85 : 0.55);
  snd.playbackRate = isRed ? 1.18 : 1.0;
  try { snd.currentTime = 0; } catch (e) {}
  const playing = snd.play();
  if (playing && playing.catch) playing.catch(() => {
    blip(isRed ? 1480 : 1080, 0.045, 'sine', isRed ? 0.11 : 0.07);
  });
}

function playMassiveExplosion() {
  if (shot || params.has('selftest')) return;
  if (!massiveExplosionSnd) massiveExplosionSnd = new Audio('assets/audio/massive%20explosion,%20distant-outside.mp3');
  massiveExplosionSnd.volume = 0.95;
  try { massiveExplosionSnd.currentTime = 0; } catch (e) {}
  const playing = massiveExplosionSnd.play();
  if (playing && playing.catch) playing.catch(() => {});
}

function playGenPowerUp() {
  if (shot || params.has('selftest')) return;
  if (!survGenPowerSnd) survGenPowerSnd = new Audio('assets/audio/loud%20generator%20powering%20up.mp3');
  survGenPowerSnd.volume = 0.88;
  try { survGenPowerSnd.currentTime = 0; } catch (e) {}
  const playing = survGenPowerSnd.play();
  if (playing && playing.catch) playing.catch(() => {});
}

let ventClimbSnds = [];
function playVentClimb() {
  if (shot || params.has('selftest')) return;
  if (!ventClimbSnds.length) ventClimbSnds = VENT_CLIMB_CLIPS.map(u => { const a = new Audio(u); a.preload = 'auto'; return a; });
  let idx = Math.floor(Math.random() * ventClimbSnds.length);
  if (idx === ventClimbIdx) idx = (idx + 1) % ventClimbSnds.length;
  ventClimbIdx = idx;
  const snd = ventClimbSnds[idx];
  snd.volume = 0.95;
  try { snd.currentTime = 0; } catch (e) {}
  const playing = snd.play();
  if (playing && playing.catch) playing.catch(() => {});
}

function ensureVentMoveSnd() {
  if (ventMoveSnd) return ventMoveSnd;
  ventMoveSnd = new Audio(encodeURI('assets/audio/slow movement in vents, muffled hiss.mp3'));
  ventMoveSnd.loop = true;
  ventMoveSnd.preload = 'auto';
  ventMoveSnd.volume = 1;
  return ventMoveSnd;
}

// The recording is silent for the first half-second and again after ~7.4s.
// Unlock it on a click or the vent key, then play that middle for any crawl.
function primeVentMoveAudio() {
  if (shot || params.has('selftest')) return;
  const a = ensureVentMoveSnd();
  if (a._ventPrimed) return;
  a._ventPrimed = true;
  a.volume = 0;
  const playing = a.play();
  const done = () => {
    if (a._ventPlaying) return;
    a.pause();
    try { a.currentTime = 0.72; } catch (e) {}
    a.volume = 1;
  };
  if (playing && playing.then) playing.then(done).catch(done);
  else done();
}

function updateVentMoveAudio(moving) {
  if (shot || params.has('selftest')) return;
  if (!survivorActive || !survInVent || !moving || state !== 'play') {
    if (ventMoveSnd) {
      ventMoveSnd._ventPlaying = false;
      if (!ventMoveSnd.paused) ventMoveSnd.pause();
    }
    return;
  }
  const a = ensureVentMoveSnd();
  const sprint = !!(keys.ShiftLeft || keys.ShiftRight);
  a._ventPlaying = true;
  a.volume = 1;
  a.playbackRate = sprint ? 1.25 : 1;
  if (a.currentTime < 0.7 || a.currentTime > 7.4) {
    try { a.currentTime = 0.72; } catch (e) {}
  }
  if (a.paused) {
    const playing = a.play();
    if (playing && playing.catch) playing.catch(() => {});
  }
}

function playFlameFireup() {
  if (shot || params.has('selftest')) return;
  if (!flameFireupSnd) flameFireupSnd = new Audio('assets/audio/flamethrower-start.mp3');
  flameFireupSnd.volume = 0.9;
  try { flameFireupSnd.currentTime = 0; } catch (e) {}
  const playing = flameFireupSnd.play();
  if (playing && playing.catch) playing.catch(() => {});
}

function playWeaponPickup() {
  if (shot || params.has('selftest')) return;
  if (!weaponPickupSnd) weaponPickupSnd = new Audio('assets/audio/weapon-pickup.mp3');
  weaponPickupSnd.volume = 0.9;
  try { weaponPickupSnd.currentTime = 0; } catch (e) {}
  const playing = weaponPickupSnd.play();
  if (playing && playing.catch) playing.catch(() => {});
}

let pistolFireSnd = null;
function playPistolFire() {
  if (shot || params.has('selftest')) return;
  if (!pistolFireSnd) pistolFireSnd = new Audio('assets/audio/pistol-fire.mp3');
  pistolFireSnd.volume = 0.95;
  try { pistolFireSnd.currentTime = 0; } catch (e) {}
  const playing = pistolFireSnd.play();
  if (playing && playing.catch) playing.catch(() => {});
}

function playFacehuggerScreech2() {
  if (shot || params.has('selftest')) return;
  if (!facehuggerScreech2Snd) facehuggerScreech2Snd = new Audio('assets/audio/facehugger%20screech%202.mp3');
  facehuggerScreech2Snd.volume = 0.92;
  try { facehuggerScreech2Snd.currentTime = 0; } catch (e) {}
  const playing = facehuggerScreech2Snd.play();
  if (playing && playing.catch) playing.catch(() => {});
}

function playFacehuggerScreech() {
  if (shot || params.has('selftest')) return;
  if (!facehuggerScreechSnd) facehuggerScreechSnd = new Audio('assets/audio/facehugger%20screech.mp3');
  facehuggerScreechSnd.volume = 0.90;
  try { facehuggerScreechSnd.currentTime = 0; } catch (e) {}
  const playing = facehuggerScreechSnd.play();
  if (playing && playing.catch) playing.catch(() => {});
}

function startOminousBass() {
  if (shot || params.has('selftest')) return;
  if (!ominousBassSnd) {
    ominousBassSnd = new Audio('assets/audio/ominous%20bass-groans.mp3');
    ominousBassSnd.loop = true;
  }
  if (!ominousBassSnd.paused && !ominousBassSnd.ended) return;
  ominousBassSnd.volume = 0.72;
  ominousBassSnd.currentTime = 0;
  const playing = ominousBassSnd.play();
  if (playing && playing.catch) playing.catch(() => {});
}

function startSuddenPanic() {
  if (shot || params.has('selftest')) return;
  if (!suddenPanicSnd) {
    suddenPanicSnd = new Audio('assets/audio/sudden%20panic,%20medium.mp3');
    suddenPanicSnd.loop = false;
  }
  if (!suddenPanicSnd.paused && !suddenPanicSnd.ended) return;
  suddenPanicSnd.volume = 0.85;
  suddenPanicSnd.currentTime = 0;
  const playing = suddenPanicSnd.play();
  if (playing && playing.catch) playing.catch(() => {});
}

function playSpookyDiscovery() {
  if (shot || params.has('selftest')) return;
  if (!spookyDiscoverySnd) spookyDiscoverySnd = new Audio('assets/audio/spooky%20discovery.mp3');
  spookyDiscoverySnd.volume = 0.85;
  spookyDiscoverySnd.currentTime = 0;
  const playing = spookyDiscoverySnd.play();
  if (playing && playing.catch) playing.catch(() => {});
}

function startSpaceWhiteNoise() {
  if (shot || params.has('selftest')) return;
  if (!spaceWhiteNoiseSnd) {
    spaceWhiteNoiseSnd = new Audio('assets/audio/space%20white%20noise.mp3');
    spaceWhiteNoiseSnd.loop = true;
  }
  if (!spaceWhiteNoiseSnd.paused && !spaceWhiteNoiseSnd.ended) return;
  spaceWhiteNoiseSnd.volume = 0.55;
  spaceWhiteNoiseSnd.currentTime = 0;
  const playing = spaceWhiteNoiseSnd.play();
  if (playing && playing.catch) playing.catch(() => {});
}

function startAirplaneWhiteNoise() {
  if (shot || params.has('selftest')) return;
  if (!airplaneWhiteNoiseSnd) {
    airplaneWhiteNoiseSnd = new Audio('assets/audio/airplane%20white%20noise.mp3');
    airplaneWhiteNoiseSnd.loop = true;
  }
  if (!airplaneWhiteNoiseSnd.paused && !airplaneWhiteNoiseSnd.ended) return;
  airplaneWhiteNoiseSnd.volume = 0.5;
  airplaneWhiteNoiseSnd.currentTime = 0;
  const playing = airplaneWhiteNoiseSnd.play();
  if (playing && playing.catch) playing.catch(() => {});
}

function startBridgeAmbience() {
  if (shot || params.has('selftest')) return;
  if (!bridgeAmbienceSnd) {
    bridgeAmbienceSnd = new Audio('assets/audio/command%20bridge%20ambience.mp3');
    bridgeAmbienceSnd.loop = true;
  }
  if (!bridgeAmbienceSnd.paused && !bridgeAmbienceSnd.ended) return;
  bridgeAmbienceSnd.volume = 0.65;
  bridgeAmbienceSnd.currentTime = 0;
  const playing = bridgeAmbienceSnd.play();
  if (playing && playing.catch) playing.catch(() => {});
}

function startSpaceSuitAudio() {
  if (shot || params.has('selftest')) return;
  if (!spaceSuitSnd) {
    spaceSuitSnd = new Audio('assets/audio/inside%20space%20suit.mp3');
    spaceSuitSnd.loop = true;
  }
  if (!spaceSuitSnd.paused && !spaceSuitSnd.ended) return;
  spaceSuitSnd.volume = 0.75;
  spaceSuitSnd.currentTime = 0;
  const playing = spaceSuitSnd.play();
  if (playing && playing.catch) playing.catch(() => {});
}

function startLockerBreathing() {
  if (shot || params.has('selftest')) return;
  if (!lockerBreathingSnd) {
    lockerBreathingSnd = new Audio('assets/audio/female-heavy-breathing-0.mp3');
    lockerBreathingSnd.loop = true;
  }
  if (!lockerBreathingSnd.paused && !lockerBreathingSnd.ended) return;
  lockerBreathingSnd.volume = 0.85;
  lockerBreathingSnd.currentTime = 0;
  const playing = lockerBreathingSnd.play();
  if (playing && playing.catch) playing.catch(() => {});
}

function playFacehuggerThrill() {
  if (shot || params.has('selftest')) return;
  if (!facehuggerThrillSnd) {
    facehuggerThrillSnd = new Audio('assets/audio/facehugger-trill.mp3');
  }
  facehuggerThrillSnd.volume = 0.95;
  facehuggerThrillSnd.currentTime = 0;
  const playing = facehuggerThrillSnd.play();
  if (playing && playing.catch) playing.catch(() => {});
}

function playGlassBreak() {
  if (shot || params.has('selftest')) return;
  if (!glassBreakSnd) {
    glassBreakSnd = new Audio('assets/audio/sharp-glass-break.mp3');
  }
  glassBreakSnd.volume = 0.95;
  glassBreakSnd.currentTime = 0;
  const playing = glassBreakSnd.play();
  if (playing && playing.catch) playing.catch(() => {});
}

function playGiantFootsteps(sourcePos) {
  let vol = 0.95;
  if (sourcePos) {
    const d = player.pos.distanceTo(sourcePos);
    const att = clamp(1 - (d - 2.5) / 23.5, 0, 1);
    vol = 0.95 * att * att;
    if (vol < 0.02) return;
  }
  if (shot || params.has('selftest')) return;
  if (!giantFootstepsSnd) {
    giantFootstepsSnd = new Audio('assets/audio/alien-footsteps.mp3');
  }
  giantFootstepsSnd.volume = vol;
  if (giantFootstepsSnd.paused || giantFootstepsSnd.ended) {
    giantFootstepsSnd.currentTime = 0;
    const playing = giantFootstepsSnd.play();
    if (playing && playing.catch) playing.catch(() => {});
  }
}

function playWailGirl() {
  return; // disabled
  if (!wailGirlSnd) {
    wailGirlSnd = new Audio('assets/audio/wail-girl.mp3');
  }
  wailGirlSnd.volume = 1;
  wailGirlSnd.currentTime = 0;
  const playing = wailGirlSnd.play();
  if (playing && playing.catch) playing.catch(() => {});
}

function playDoorSound() {
  if (!doorSnd) {
    doorSnd = new Audio('assets/audio/loud%20door%20opening%202.mp3');
    doorSnd.volume = 0.9;
  }
  doorSnd.currentTime = 0;
  const playing = doorSnd.play();
  if (playing && playing.catch) playing.catch(() => {});
}

function playRobotMiniSound() {
  if (!robotMiniSnd) {
    robotMiniSnd = new Audio('assets/audio/robot-mini.mp3');
    robotMiniSnd.volume = 0.9;
  }
  robotMiniSnd.currentTime = 0;
  const playing = robotMiniSnd.play();
  if (playing && playing.catch) playing.catch(() => {});
}

function playXenoBackstage() {
  if (params.has('selftest') || shot) return;
  if (!xenoBackstageSnd) {
    xenoBackstageSnd = new Audio('assets/audio/xeno-moving-backstage-01.mp3');
    xenoBackstageSnd.volume = 0.9;
  }
  xenoBackstageSnd.currentTime = 0;
  const playing = xenoBackstageSnd.play();
  if (playing && playing.catch) playing.catch(() => {});
}

function playDistantScreech(vol = 0.55) {
  if (shot || params.has('selftest')) return;
  if (!distantScreechesSnd) distantScreechesSnd = new Audio('assets/audio/distant%20creatures%20screeching%202.mp3');
  const busy = !distantScreechesSnd.paused && distantScreechesSnd.currentTime > 0 && !distantScreechesSnd.ended;
  if (busy) return;
  distantScreechesSnd.volume = vol;
  try { distantScreechesSnd.currentTime = 0; } catch (e) {}
  const playing = distantScreechesSnd.play();
  if (playing && playing.catch) playing.catch(() => {});
}

function playCloseXenoGrowl(vol = 0.85) {
  if (shot || params.has('selftest')) return;
  if (!closeGrowlSnd) closeGrowlSnd = new Audio('assets/audio/close%20xeno%20hiss-growl.mp3');
  const busy = !closeGrowlSnd.paused && closeGrowlSnd.currentTime > 0 && !closeGrowlSnd.ended;
  if (busy) return;
  closeGrowlSnd.volume = vol;
  try { closeGrowlSnd.currentTime = 0; } catch (e) {}
  const playing = closeGrowlSnd.play();
  if (playing && playing.catch) playing.catch(() => {});
}

function maybePlayXenoBackstage(dt) {
  if (shot || params.has('selftest') || state !== 'play') return;
  // Upper Deck, Level 4 Reactor, and Survival Mode: distant screeches when far, close growl when near
  if (upperActive || level4Active || survivorActive) {
    let alienPos = null;
    if (survivorActive && survStarted && survAlien && survAlien.root.visible) alienPos = survAlien.root.position;
    else if (level4Active && !level5Active && l4Alien && l4Alien.root.visible) alienPos = l4Alien.root.position;
    else if (upperActive && !level3Active && upperAlienFree && freeAlien && freeAlien.rig && freeAlien.rig.root.visible) alienPos = freeAlien.rig.root.position;
    if (alienPos) {
      const d = Math.hypot(alienPos.x - player.pos.x, alienPos.z - player.pos.z);
      const diffFloor = Math.abs((player.pos.y - EYE) - alienPos.y) >= 1.8;
      if (d >= 12 || diffFloor) {
        distantScreechIn -= dt;
        if (distantScreechIn <= 0) {
          playDistantScreech(diffFloor ? 0.45 : clamp(0.68 - (d - 12) * 0.015, 0.35, 0.65));
          distantScreechIn = 12 + Math.random() * 12;
        }
      } else {
        closeGrowlIn -= dt;
        if (closeGrowlIn <= 0) {
          playCloseXenoGrowl(clamp(0.95 - d * 0.035, 0.52, 0.95));
          closeGrowlIn = 4.5 + Math.random() * 4.0;
        }
      }
    }
    return;
  }
  if (bayActive || level3Active) return;
  xenoBackstageIn -= dt;
  if (xenoBackstageIn > 0) return;
  if (Math.random() < 0.5) {
    playDistantScreech(0.55);
    xenoBackstageIn = 9 + Math.random() * 12;
    return;
  }
  if (!xenoBackstageSnd) {
    xenoBackstageSnd = new Audio('assets/audio/xeno-moving-backstage-01.mp3');
    xenoBackstageSnd.volume = 0.9;
  }
  const busy = !xenoBackstageSnd.paused && xenoBackstageSnd.currentTime > 0 && !xenoBackstageSnd.ended;
  if (busy) {
    xenoBackstageIn = 1;
    return;
  }
  xenoBackstageSnd.currentTime = 0;
  const playing = xenoBackstageSnd.play();
  if (playing && playing.catch) playing.catch(() => {});
  xenoBackstageIn = 8 + Math.random() * 12;
}

function startAlertLoop() {}

function stopClip(clip) {
  if (!clip) return;
  clip.pause();
  clip.currentTime = 0;
}

function playScreamFirst() {
  return; // disabled
  if (!screamFirstSnd) {
    screamFirstSnd = new Audio('assets/audio/scream-first.mp3');
    screamFirstSnd.volume = 1;
  }
  screamFirstSnd.currentTime = 0;
  const playing = screamFirstSnd.play();
  if (playing && playing.catch) playing.catch(() => {});
  if (alertLoop) alertLoop.volume = 0.12;
}

function playZombieDrag() {
  if (zombiePlayed) return;
  zombiePlayed = true;
  stopClip(screamFirstSnd);
  if (!zombieSnd) {
    zombieSnd = new Audio('assets/audio/zombie.mp3');
    zombieSnd.volume = 1;
  }
  zombieSnd.currentTime = 0;
  const playing = zombieSnd.play();
  if (playing && playing.catch) playing.catch(() => {});
}

function playAlienMix(force = false) {
  if (!force) {
    if (alienMixPlayed) return;
    alienMixPlayed = true;
  }
  if (!alienSnd) {
    alienSnd = new Audio('assets/audio/xenomorph-screech.mp3');
  }
  alienSnd.volume = 1;
  alienSnd.currentTime = 0;
  const playing = alienSnd.play();
  if (playing && playing.catch) playing.catch(() => {});
}

function playFinalScream() {
  finalScreamPlayed = true;
  stopClip(screamFirstSnd);
  stopClip(zombieSnd);
  return; // disabled
  if (!finalScreamSnd) {
    finalScreamSnd = new Audio('assets/audio/final-scream.mp3');
    finalScreamSnd.volume = 1;
  }
  finalScreamSnd.currentTime = 0;
  const playing = finalScreamSnd.play();
  if (playing && playing.catch) playing.catch(() => {});
}

function playCatMeow(alt) {
  if (params.has('selftest') || shot) return;
  if (!catMeowSnd) { catMeowSnd = new Audio('assets/audio/cat-meow.mp3'); catMeowSnd.volume = 0.9; }
  if (!catMeow1Snd) { catMeow1Snd = new Audio('assets/audio/cat-meow-1.mp3'); catMeow1Snd.volume = 0.9; }
  const snd = alt ? catMeow1Snd : catMeowSnd;
  snd.currentTime = 0;
  const p = snd.play();
  if (p && p.catch) p.catch(() => {});
}

function playCrowdChatter() {
  if (!crowdChatterSnd) { crowdChatterSnd = new Audio('assets/audio/crowd-background-chatter.mp3'); crowdChatterSnd.loop = true; crowdChatterSnd.volume = 0.85; }
  if (!crowdChatterSnd.paused) return;
  crowdChatterSnd.currentTime = 0;
  const p = crowdChatterSnd.play();
  if (p) p.catch(() => {});
}
function playCatAngry() {}

const WORKING_JOE_FILES = [
  'assets/audio/working-joe-hysterical-made-with-Voicemod.mp3',
  'assets/audio/working-joe-pleasure-made-with-Voicemod.mp3',
  'assets/audio/working-joe-to-laugh-is-made-with-Voicemod.mp3',
  'assets/audio/working-joe-tut-tut-made-with-Voicemod.mp3'
];
function playWorkingJoeLine() {
  if (params.has('selftest') || shot) return;
  if (!workingJoeClips.length) {
    for (const f of WORKING_JOE_FILES) {
      const a = new Audio(f);
      a.volume = 0.85;
      workingJoeClips.push(a);
    }
  }
  let idx = Math.floor(Math.random() * workingJoeClips.length);
  if (workingJoeClips.length > 1 && idx === survJoeLastClip) idx = (idx + 1) % workingJoeClips.length;
  survJoeLastClip = idx;
  const clip = workingJoeClips[idx];
  clip.currentTime = 0;
  const p = clip.play();
  if (p && p.catch) p.catch(() => {});
}

function playManScream() {
  return; // disabled
  if (params.has('selftest') || shot) return;
  if (!manScreamSnd) {
    manScreamSnd = new Audio('assets/audio/man-scream.mp3');
    manScreamSnd.volume = 1;
  }
  manScreamSnd.currentTime = 0;
  const playing = manScreamSnd.play();
  if (playing && playing.catch) playing.catch(() => {});
}

function primeClip(audio) {
  const volume = audio.volume;
  audio.volume = 0;
  const gen = (audio._primeGen = (audio._primeGen || 0) + 1);
  const playing = audio.play();
  const restore = () => {
    if (audio._primeGen !== gen) return;
    audio.pause();
    try { audio.currentTime = 0; } catch (e) {}
    audio.volume = volume;
  };
  if (playing && playing.then) playing.then(restore).catch(restore);
  else restore();
}

// Hypersleep thaw. Bodies lie in the pods through the glide, then rise in
// the film's order. Walkers use the same -Z front as the rest of the crew:
// rotation.y = yawForForward(move). The nose marker sits on local -Z.
const WAKE_MOUTH_Z = 1.2;
function makeWakeWalker(look) {
  const grp = new THREE.Group();
  grp.visible = false;
  addObj(grp);
  const suit = new THREE.MeshStandardMaterial({ color: look.suit, roughness: 0.72, metalness: 0.08 });
  const torsoMat = new THREE.MeshStandardMaterial({ color: look.torso, roughness: 0.68, metalness: 0.08 });
  const skin = new THREE.MeshStandardMaterial({ color: look.skin, roughness: 0.56 });
  const hairMat = new THREE.MeshStandardMaterial({ color: look.hair, roughness: 0.78 });
  const boot = new THREE.MeshStandardMaterial({ color: 0x1a1d22, roughness: 0.58 });
  const legL = new THREE.Group();
  legL.position.set(-0.09, 0.86, 0);
  legL.add(capsuleMesh(v3(0, 0, 0), v3(0, -0.44, 0), 0.068, suit));
  legL.add(capsuleMesh(v3(0, -0.44, 0), v3(0, -0.82, -0.02), 0.056, boot));
  grp.add(legL);
  const legR = new THREE.Group();
  legR.position.set(0.09, 0.86, 0);
  legR.add(capsuleMesh(v3(0, 0, 0), v3(0, -0.44, 0), 0.068, suit));
  legR.add(capsuleMesh(v3(0, -0.44, 0), v3(0, -0.82, -0.02), 0.056, boot));
  grp.add(legR);
  const torso = capsuleMesh(v3(0, 0.90, 0), v3(0, 1.38, 0), 0.14, torsoMat);
  torso.scale.set(1.15, 1, 0.82);
  grp.add(torso);
  const armL = new THREE.Group();
  armL.position.set(-0.19, 1.36, 0);
  armL.add(capsuleMesh(v3(0, 0, 0), v3(-0.04, -0.28, -0.16), 0.05, torsoMat));
  grp.add(armL);
  const armR = new THREE.Group();
  armR.position.set(0.19, 1.36, 0);
  armR.add(capsuleMesh(v3(0, 0, 0), v3(0.04, -0.28, -0.16), 0.05, torsoMat));
  grp.add(armR);
  const headMark = new THREE.Object3D();
  headMark.position.set(0, 1.56, 0);
  grp.add(headMark);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.112, 14, 12), skin);
  headMark.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.116, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat);
  hair.position.set(0, 0.02, 0.01);
  headMark.add(hair);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 4), skin);
  nose.position.set(0, -0.02, -0.16);
  headMark.add(nose);
  return { grp, legL, legR, armL, armR, head: headMark, nose };
}

function markCrewNose(grp) {
  const headMark = new THREE.Object3D();
  headMark.position.set(0, 1.56, 0);
  grp.add(headMark);
  const nose = new THREE.Mesh(
    new THREE.SphereGeometry(0.018, 6, 4),
    new THREE.MeshStandardMaterial({ color: 0xd8b8a4, roughness: 0.6 })
  );
  nose.position.set(0, -0.02, -0.16);
  headMark.add(nose);
  return { head: headMark, nose };
}

function podByName(name) {
  return cryoPods.find((p) => p.name === name);
}

function podMouth(pod) {
  const v = new THREE.Vector3(0, 0, WAKE_MOUTH_Z);
  pod.group.localToWorld(v);
  return [v.x, v.z];
}

function initWakeCrew() {
  wakeKaneWalker = makeWakeWalker(CRYO_LOOK.KANE);
  coffeeSteam = new THREE.Group();
  coffeeSteam.position.set(4.22, 1.22, 9.40);
  coffeeSteam.visible = false;
  addObj(coffeeSteam);
  const puffMat = new THREE.MeshBasicMaterial({ color: 0xf7f4ee, transparent: true, opacity: 0.4 });
  for (let i = 0; i < 4; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 4), puffMat.clone());
    puff.position.set((i - 1.5) * 0.025, 0.04 + i * 0.05, 0);
    coffeeSteam.add(puff);
  }
  const lamN = markCrewNose(messLambertGroup);
  const dalN = markCrewNose(messDallasGroup);
  const parN = markCrewNose(messParkerGroup);
  const breN = markCrewNose(messBrettGroup);
  const ashN = markCrewNose(messAshGroup);
  const kaneN = { head: wakeKaneWalker.head, nose: wakeKaneWalker.nose };
  const seatY = -0.36;
  const legSit = Math.PI / 2;
  function actor(name, caption, openAt, role, parts, path, seat, coffeeAt) {
    return {
      name, caption, openAt, role,
      pod: podByName(name),
      grp: parts.grp,
      sit: parts.sit || null,
      legL: parts.legL || null,
      legR: parts.legR || null,
      armL: parts.armL || null,
      armR: parts.armR || null,
      head: parts.head,
      nose: parts.nose,
      path, coffeeAt: coffeeAt == null ? -1 : coffeeAt,
      wp: 0, walk: 0, phase: 'asleep', brewed: false, coffeeT: 0,
      seat
    };
  }
  if (level1Group) level1Group.updateMatrixWorld(true);
  const kaneMouth = podMouth(podByName('KANE'));
  const lamMouth = podMouth(podByName('LAMBERT'));
  const dalMouth = podMouth(podByName('DALLAS'));
  const parMouth = podMouth(podByName('PARKER'));
  const breMouth = podMouth(podByName('BRETT'));
  wakeActors = [
    actor('KANE', 'KANE  —  EXECUTIVE OFFICER', 0.6, 'coffee', {
      grp: wakeKaneWalker.grp, sit: messKaneSitGroup,
      legL: wakeKaneWalker.legL, legR: wakeKaneWalker.legR,
      armL: wakeKaneWalker.armL, armR: wakeKaneWalker.armR,
      head: kaneN.head, nose: kaneN.nose
    }, [
      kaneMouth, [4.05, 27.55], [4.05, 20.40], [0.28, 18.15], [0.28, 16.88],
      [2.15, 13.2], [3.15, 10.6], [3.42, 9.25],
      [2.55, 7.15], [0.8, 6.95]
    ], { x: 0.8, y: 0, z: 7.6, ry: Math.PI, leg: legSit }, 7),
    actor('LAMBERT', 'LAMBERT  —  NAVIGATOR', 3.2, 'seat', {
      grp: messLambertGroup, legL: messLamLegL, legR: messLamLegR,
      armL: messLamArmL, armR: messLamArmR, head: lamN.head, nose: lamN.nose
    }, [
      lamMouth, [-3.15, 21.4], [-0.30, 18.25], [-0.30, 16.88],
      [0.7, 12.6], [1.3, 10.45]
    ], { x: 1.3, y: seatY, z: 9.7, ry: 0, leg: legSit }),
    actor('DALLAS', 'DALLAS & ASH', 5.8, 'seat', {
      grp: messDallasGroup, legL: messDallasLegL, legR: messDallasLegR,
      armL: messDallasArmL, armR: messDallasArmR, head: dalN.head, nose: dalN.nose
    }, [
      dalMouth, [2.55, 21.15], [0.20, 18.25], [0.20, 16.88],
      [-0.55, 12.4], [-0.8, 10.45]
    ], { x: -0.8, y: seatY, z: 9.7, ry: 0, leg: legSit }),
    actor('ASH', 'DALLAS & ASH', 5.8, 'seat', {
      grp: messAshGroup, legL: messAshLegL, legR: messAshLegR,
      armL: messAshArmL, armR: messAshArmR, head: ashN.head, nose: ashN.nose
    }, [
      // Science lab, where the android already stands. World position of ashAlive.
      [-9.21, -2.20], [-6.55, -2.20], [-6.04, -2.20], [-3.20, -2.20],
      [-0.45, -2.20], [0.00, -0.55], [0.00, 0.12], [0.00, 1.40],
      [2.55, 4.20], [2.55, 8.65]
    ], { x: 1.95, y: seatY, z: 8.65, ry: Math.PI / 2, leg: legSit }),
    actor('RIPLEY', 'RIPLEY  —  WARRANT OFFICER', 8.4, 'player', {
      grp: null, head: null, nose: null
    }, [], null),
    actor('PARKER', 'PARKER  —  ENGINEER', 10.6, 'seat', {
      grp: messParkerGroup, legL: messParkerLegL, legR: messParkerLegR,
      armL: messParkerArmL, armR: messParkerArmR, head: parN.head, nose: parN.nose
    }, [
      parMouth, [-1.2, 18.90], [-0.22, 18.22], [-0.22, 16.88], [-2.45, 12.6], [-2.55, 7.15], [-0.8, 6.95]
    ], { x: -0.8, y: seatY, z: 7.6, ry: Math.PI, leg: legSit }),
    actor('BRETT', 'BRETT  —  ENGINEERING TECHNICIAN', 12.6, 'seat', {
      grp: messBrettGroup, legL: messBrettLegL, legR: messBrettLegR,
      armL: messBrettArmL, armR: messBrettArmR, head: breN.head, nose: breN.nose
    }, [
      breMouth, [1.15, 18.90], [0.18, 18.22], [0.18, 16.88], [-1.55, 13.1], [-2.6, 8.65]
    ], { x: -1.95, y: seatY, z: 8.65, ry: -Math.PI / 2, leg: legSit })
  ];
}

function wakeBackgroundCrew() {
  return [bridgeDallasSitGroup, ashAliveGroup];
}

function parkWakeCrewAsleep() {
  for (const a of wakeActors) {
    a.phase = 'asleep';
    a.wp = 0;
    a.walk = 0;
    a.brewed = false;
    a.coffeeT = 0;
    if (a.pod) {
      a.pod.sleeper.visible = true;
      a.pod.torso.rotation.x = 0;
      setPodLid(a.pod, 0);
    }
    if (a.grp) a.grp.visible = false;
    if (a.sit) a.sit.visible = false;
  }
  for (const g of wakeBackgroundCrew()) if (g) g.visible = false;
  if (coffeeSteam) coffeeSteam.visible = false;
}

function plantWakeCrew(a) {
  if (!a || a.role === 'player') return;
  const s = a.seat;
  if (a.sit) {
    a.grp.visible = false;
    a.sit.visible = true;
    a.sit.position.set(s.x, s.y, s.z);
    a.sit.rotation.set(0, s.ry, 0);
    return;
  }
  a.grp.visible = true;
  a.grp.position.set(s.x, s.y, s.z);
  a.grp.rotation.set(0, s.ry, 0);
  if (a.legL) a.legL.rotation.set(s.leg, 0, 0);
  if (a.legR) a.legR.rotation.set(s.leg, 0, 0);
  if (a.armL) a.armL.rotation.set(0, 0, 0);
  if (a.armR) a.armR.rotation.set(0, 0, 0);
}

function finishWakeCrew() {
  for (const a of wakeActors) {
    if (a.pod) {
      setPodLid(a.pod, 1);
      a.pod.sleeper.visible = false;
      a.pod.torso.rotation.x = 0;
    }
    plantWakeCrew(a);
    a.phase = 'done';
  }
  for (const g of wakeBackgroundCrew()) if (g) g.visible = true;
  if (coffeeSteam) coffeeSteam.visible = false;
  wakeCrewOn = false;
}

function riseWakeCrew(a) {
  if (a.pod) a.pod.sleeper.visible = false;
  a.grp.visible = true;
  if (a.sit) a.sit.visible = false;
  a.grp.position.set(a.path[0][0], 0, a.path[0][1]);
  a.grp.rotation.set(0, 0, 0);
  if (a.legL) a.legL.rotation.set(0, 0, 0);
  if (a.legR) a.legR.rotation.set(0, 0, 0);
  if (a.armL) a.armL.rotation.set(0, 0, 0);
  if (a.armR) a.armR.rotation.set(0, 0, 0);
  a.wp = 1;
  a.walk = 0;
  a.phase = 'walk';
}

function stepWakeWalker(a, dt) {
  const last = (a.role === 'coffee' && !a.brewed) ? a.coffeeAt : a.path.length - 1;
  if (a.wp > last) return true;
  const wp = a.path[a.wp];
  const dx = wp[0] - a.grp.position.x;
  const dz = wp[1] - a.grp.position.z;
  const dist = Math.hypot(dx, dz);
  if (dist < 0.14) {
    a.grp.position.x = wp[0];
    a.grp.position.z = wp[1];
    a.wp++;
    return a.wp > last;
  }
  const step = Math.min(dist, 1.9 * dt);
  a.grp.position.x += (dx / dist) * step;
  a.grp.position.z += (dz / dist) * step;
  a.walk += step;
  wakeMoveScratch.set(dx, 0, dz);
  a.grp.rotation.y = yawForForward(wakeMoveScratch);
  const sw = Math.sin(a.walk * 6.2) * 0.5;
  if (a.legL) a.legL.rotation.x = sw;
  if (a.legR) a.legR.rotation.x = -sw;
  if (a.armL) a.armL.rotation.x = -sw * 0.65;
  if (a.armR) a.armR.rotation.x = sw * 0.65;
  return false;
}

function puffCoffee(t) {
  if (!coffeeSteam) return;
  for (let i = 0; i < coffeeSteam.children.length; i++) {
    const puff = coffeeSteam.children[i];
    const u = (t * 0.45 + i * 0.25) % 1;
    puff.position.y = 0.02 + u * 0.34;
    puff.material.opacity = 0.45 * (1 - u);
  }
}

function updateCrewWake(dt) {
  wakeCrewT += dt;
  let caption = 'HYPERSLEEP';
  let allDone = true;
  for (const a of wakeActors) {
    if (wakeCrewT < a.openAt) { allDone = false; continue; }
    caption = a.caption;
    const t = wakeCrewT - a.openAt;
    if (a.pod) {
      setPodLid(a.pod, Math.min(1, t / 1.15));
      a.pod.torso.rotation.x = clamp((t - 0.5) / 1.2, 0, 1) * 1.2;
      if (t < 2.15) { allDone = false; continue; }
      if (a.role === 'player') {
        a.pod.sleeper.visible = false;
        a.phase = 'done';
        continue;
      }
    }
    if (a.phase === 'asleep') riseWakeCrew(a);
    if (a.phase === 'walk') {
      if (!stepWakeWalker(a, dt)) allDone = false;
      else if (a.role === 'coffee' && !a.brewed) {
        a.phase = 'coffee';
        a.coffeeT = 0;
        allDone = false;
      } else plantWakeCrew(a);
    } else if (a.phase === 'coffee') {
      allDone = false;
      a.coffeeT += dt;
      if (a.armL) a.armL.rotation.x = 0.8;
      if (a.armR) a.armR.rotation.x = 0.8;
      if (coffeeSteam) coffeeSteam.visible = true;
      puffCoffee(a.coffeeT);
      if (a.coffeeT >= 2.2) {
        a.brewed = true;
        a.phase = 'walk';
      }
    }
  }
  const where = document.getElementById('wake-where');
  if (where && !wakeTourSkipping) where.textContent = caption;
  if (allDone) endWakeTour();
}

function beginCrewWake() {
  wakeCrewOn = true;
  wakeCrewT = 0;
  if (!params.has('waketest') && !params.has('selftest')) {
    try { hydraulic(); } catch (e) { /* thaw hiss is best-effort */ }
  }
}

// Slow interior glide for WAKE UP. Times come from distance so the dolly
// holds one speed. The first and last legs are slower. lookAt is the only
// camera frame; the handoff copies that pose into yaw and pitch.
const WAKE_SPEED = 1.85;
const WAKE_PATH = [
  { p: [10.95, 1.86, 0.12], look: [10.95, 1.70, 8.2], tag: 'BRIDGE', slow: 0.42 },
  { p: [10.95, 1.70, 4.05], look: [10.95, 2.15, 9.0], tag: 'BRIDGE' },
  { p: [8.15, 1.62, 0.55], look: [6.30, 1.50, -1.5], tag: 'BRIDGE' },
  { p: [6.40, 1.52, -1.50], look: [1.20, 1.48, -1.5], tag: 'DECK C' },
  { p: [1.40, 1.50, -1.50], look: [0.00, 1.46, 2.0], tag: 'DECK C' },
  { p: [0.00, 1.48, -1.50], look: [0.00, 1.42, 6.0], tag: 'DECK C' },
  { p: [0.00, 1.50, 3.40], look: [1.40, 1.10, 8.6], tag: 'MESS HALL' },
  { p: [3.05, 1.52, 6.20], look: [0.60, 1.05, 8.7], tag: 'MESS HALL' },
  { p: [3.05, 1.50, 12.40], look: [0.20, 1.20, 16.5], tag: 'MESS HALL' },
  { p: [0.15, 1.50, 16.20], look: [0.00, 1.30, 20.0], tag: 'HYPERSLEEP' },
  { p: [0.00, 1.52, 19.30], look: [0.00, 1.15, 23.8], tag: 'HYPERSLEEP' },
  { p: [0.00, 1.54, 19.90], look: [3.20, 1.10, 22.4], tag: 'HYPERSLEEP' },
  { p: [4.70, 1.55, 20.05], look: [0.40, 1.10, 23.8], tag: 'HYPERSLEEP' },
  { p: [4.70, 1.56, 25.60], look: [0.00, 1.15, 23.8], tag: 'HYPERSLEEP' },
  { p: [2.20, 1.58, 28.15], look: [0.00, 1.25, 23.8], tag: 'WAKE UP' },
  { p: [0.00, EYE, 29.15], look: [0.00, 1.35, 23.8], tag: 'WAKE UP', slow: 0.48 }
];

function buildWakePath() {
  const keys = [];
  let t = 0;
  for (let i = 0; i < WAKE_PATH.length; i++) {
    const k = WAKE_PATH[i];
    if (i > 0) {
      const a = WAKE_PATH[i - 1].p;
      const d = Math.hypot(k.p[0] - a[0], k.p[1] - a[1], k.p[2] - a[2]);
      const slow = WAKE_PATH[i - 1].slow || k.slow || 1;
      t += d / (WAKE_SPEED * slow);
    }
    keys.push({ t: t, x: k.p[0], y: k.p[1], z: k.p[2], lx: k.look[0], ly: k.look[1], lz: k.look[2], tag: k.tag });
  }
  return keys;
}

function wakePose(t) {
  if (!wakeKeys) wakeKeys = buildWakePath();
  const keys = wakeKeys;
  const dur = keys[keys.length - 1].t;
  const clamped = Math.max(0, Math.min(dur, t));
  let i = 1;
  while (i < keys.length - 1 && keys[i].t < clamped) i++;
  const a = keys[i - 1];
  const b = keys[i];
  const u = (clamped - a.t) / Math.max(1e-4, b.t - a.t);
  return {
    x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z: lerp(a.z, b.z, u),
    lx: lerp(a.lx, b.lx, u), ly: lerp(a.ly, b.ly, u), lz: lerp(a.lz, b.lz, u),
    tag: a.tag
  };
}

function placeWakeCamera(t) {
  const pose = wakePose(t);
  camera.position.set(pose.x, pose.y, pose.z);
  camera.lookAt(pose.lx, pose.ly, pose.lz);
  const where = document.getElementById('wake-where');
  if (where) where.textContent = wakeTourSkipping ? 'WAKE UP' : pose.tag;
}

function beginWakeTour() {
  if (!wakeKeys) wakeKeys = buildWakePath();
  wakeTourOn = true;
  wakeTourT = 0;
  wakeTourSkipping = false;
  wakeSkipT = 0;
  wakeCrewOn = false;
  wakeCrewT = 0;
  parkWakeCrewAsleep();
  state = 'waking';
  player.pos.set(0, EYE, 29.15);
  yaw = 0;
  pitch = -0.05;
  roll = 0;
  const card = document.getElementById('wake-tour');
  if (card) card.classList.add('show');
  if (alertLoop) alertLoop.volume = 0.08;
  if (flash) flash.intensity = 0.32;
  placeWakeCamera(0);
  camera.updateMatrixWorld();
  if (!params.has('waketest') && !params.has('selftest')) {
    try { hydraulic(); playWakeAmbience(); } catch (e) { /* door hiss is best-effort */ }
  }
  if (renderer) render();
}

function requestWakeSkip() {
  if (!wakeTourOn || wakeTourSkipping) return;
  if (!wakeKeys) wakeKeys = buildWakePath();
  const dur = wakeKeys[wakeKeys.length - 1].t;
  if (wakeTourT > dur - 0.45) {
    endWakeTour();
    return;
  }
  wakeTourSkipping = true;
  wakeSkipT = 0;
  wakeSkipFrom.copy(camera.position);
  camera.getWorldDirection(wakeSkipDir);
  const where = document.getElementById('wake-where');
  if (where) where.textContent = 'WAKE UP';
}

function endWakeTour() {
  if (!wakeTourOn) return;
  wakeTourOn = false;
  wakeTourSkipping = false;
  finishWakeCrew();
  state = 'play';
  player.pos.set(0, EYE, 29.15);
  yaw = 0;
  pitch = -0.05;
  roll = 0;
  if (bridgeDoorMesh) bridgeDoorMesh.position.y = 1.17;
  if (messDoorMesh) messDoorMesh.position.y = 1.17;
  if (exitDoorMesh) exitDoorMesh.position.y = 0.02 + 1.09;
  if (ashDoorMesh) ashDoorMesh.position.y = 1.17;
  stopClip(wakeAmbienceSnd);
  if (flash) flash.intensity = 2.5;
  if (alertLoop) alertLoop.volume = 0.55;
  const card = document.getElementById('wake-tour');
  if (card) card.classList.remove('show');
  applyCameraOrientation();
  camera.position.copy(player.pos);
  camera.updateMatrixWorld();
  if (!params.has('waketest') && !params.has('selftest') && !params.has('endingtest')) {
    const lock = canvas.requestPointerLock && canvas.requestPointerLock();
    if (lock && lock.catch) lock.catch(() => {});
  }
}

function updateWakeTour(dt) {
  if (!wakeKeys) wakeKeys = buildWakePath();
  const dur = wakeKeys[wakeKeys.length - 1].t;
  const end = wakeKeys[wakeKeys.length - 1];
  if (wakeTourSkipping) {
    wakeSkipT += dt;
    const u = smooth(wakeSkipT, 0, 0.55);
    camera.position.set(
      lerp(wakeSkipFrom.x, end.x, u),
      lerp(wakeSkipFrom.y, end.y, u),
      lerp(wakeSkipFrom.z, end.z, u)
    );
    wakeDirScratch.set(end.lx - end.x, end.ly - end.y, end.lz - end.z);
    if (wakeDirScratch.lengthSq() < 1e-6) wakeDirScratch.set(0, 0, -1);
    else wakeDirScratch.normalize();
    wakeDirScratch.lerp(wakeSkipDir, 1 - u);
    if (wakeDirScratch.lengthSq() < 1e-6) wakeDirScratch.set(0, 0, -1);
    else wakeDirScratch.normalize();
    camera.lookAt(
      camera.position.x + wakeDirScratch.x,
      camera.position.y + wakeDirScratch.y,
      camera.position.z + wakeDirScratch.z
    );
    if (wakeSkipT >= 0.55) endWakeTour();
    return;
  }
  if (wakeCrewOn) {
    updateCrewWake(dt);
    return;
  }
  wakeTourT += dt;
  placeWakeCamera(Math.min(wakeTourT, dur));
  if (wakeTourT >= dur) beginCrewWake();
}

function holdWakeDoors() {
  if (!wakeTourOn) return;
  if (bridgeDoorMesh) bridgeDoorMesh.position.y = 1.17 + 2.5;
  if (messDoorMesh) messDoorMesh.position.y = 1.17 + 2.5;
  if (exitDoorMesh) exitDoorMesh.position.y = 0.02 + 1.09 + 2.55;
  if (wakeCrewOn && ashDoorMesh) ashDoorMesh.position.y = 1.17 + 2.5;
  if (flash) flash.intensity = 0.32;
  if (alertLoop) alertLoop.volume = 0.08;
}

function startGame(opts) {
  clearVictimCam();
  const debugMuthur = (opts && opts.debugMuthur) || params.get('debug') === 'muthur';
  const debugCargo = (opts && opts.debugCargo) || params.get('debug') === 'cargo';
  const debugMess = (opts && opts.debugMess) || params.get('debug') === 'mess';
  const skipTour = (opts && opts.skipTour) || params.has('selftest') || params.has('endingtest') || debugMuthur || debugCargo || debugMess || !!shot;
  state = skipTour ? 'play' : 'waking';
  document.getElementById('menu').classList.add('hidden');
  if (skipTour && !params.has('selftest') && !params.has('endingtest') && !params.has('waketest')) {
    const lock = canvas.requestPointerLock && canvas.requestPointerLock();
    if (lock && lock.catch) lock.catch(() => {});
  }
  try {
    audioCtx();
    if (!survivorActive) startAlertLoop();
    if (!screamFirstSnd) screamFirstSnd = new Audio('assets/audio/scream-first.mp3');
    if (!zombieSnd) zombieSnd = new Audio('assets/audio/zombie.mp3');
    if (!finalScreamSnd) finalScreamSnd = new Audio('assets/audio/final-scream.mp3');
    if (!manScreamSnd) manScreamSnd = new Audio('assets/audio/man-scream.mp3');
    if (!alienSnd) alienSnd = new Audio('assets/audio/xenomorph-screech.mp3');
    if (!footstepsSnd) footstepsSnd = new Audio('assets/audio/footsteps.mp3');
    if (!giantFootstepsSnd) giantFootstepsSnd = new Audio('assets/audio/alien-footsteps.mp3');
    if (!sharpButtonSnd) sharpButtonSnd = new Audio('assets/audio/sharp-button.mp3');
    if (!xenoBackstageSnd) xenoBackstageSnd = new Audio('assets/audio/xeno-moving-backstage-01.mp3');
    if (!fireBurningSnd) {
      fireBurningSnd = new Audio('assets/audio/fire-burning.mp3');
      fireBurningSnd.loop = true;
    }
    if (!lockerBreathingSnd) {
      lockerBreathingSnd = new Audio('assets/audio/female-heavy-breathing-0.mp3');
      lockerBreathingSnd.loop = true;
    }
    screamFirstSnd.volume = 1;
    zombieSnd.volume = 1;
    finalScreamSnd.volume = 1;
    manScreamSnd.volume = 1;
    alienSnd.volume = 0.8;
    footstepsSnd.volume = 0.7;
    giantFootstepsSnd.volume = 0.95;
    sharpButtonSnd.volume = 0.9;
    xenoBackstageSnd.volume = 0.9;
    fireBurningSnd.volume = 0.95;
    lockerBreathingSnd.volume = 0.85;
    primeClip(screamFirstSnd);
    primeClip(zombieSnd);
    primeClip(finalScreamSnd);
    primeClip(manScreamSnd);
    primeClip(alienSnd);
    primeClip(footstepsSnd);
    primeClip(giantFootstepsSnd);
    primeClip(sharpButtonSnd);
    primeClip(xenoBackstageSnd);
    primeClip(fireBurningSnd);
    primeClip(lockerBreathingSnd);
    primeVentMoveAudio();
    if (!survivorActive) {
      if (!catMeowSnd) catMeowSnd = new Audio('assets/audio/cat-meow.mp3');
      if (!catMeow1Snd) catMeow1Snd = new Audio('assets/audio/cat-meow-1.mp3');
      if (!crowdChatterSnd) crowdChatterSnd = new Audio('assets/audio/crowd-background-chatter.mp3');
      if (!robotMiniSnd) robotMiniSnd = new Audio('assets/audio/robot-mini.mp3');
      if (!wailGirlSnd) wailGirlSnd = new Audio('assets/audio/wail-girl.mp3');
      if (!glassBreakSnd) glassBreakSnd = new Audio('assets/audio/sharp-glass-break.mp3');
      if (!elevatorSnd) {
        elevatorSnd = new Audio('assets/audio/elevator-door-closing.mp3');
        elevatorSnd.loop = true;
      }
      if (!wakeAmbienceSnd) {
        wakeAmbienceSnd = new Audio('assets/audio/calm-mystery%20intro-menu.mp3');
        wakeAmbienceSnd.loop = true;
      }
      if (!distantTrainHornSnd) distantTrainHornSnd = new Audio('assets/audio/distant-night-train-horn.mp3');
      if (!trainRumbleSnd) {
        trainRumbleSnd = new Audio('assets/audio/train-rumble.mp3');
        trainRumbleSnd.loop = true;
      }
      if (!trainHornSnd) trainHornSnd = new Audio('assets/audio/train-horn.mp3');
      if (!alienTrainSmushSnd) alienTrainSmushSnd = new Audio('assets/audio/alien-train-smush.mp3');
      if (!trainIronLeverSnd) trainIronLeverSnd = new Audio('assets/audio/train-iron-lever.mp3');
      if (!ashCanYouHearMeSnd) ashCanYouHearMeSnd = new Audio('assets/audio/ash-can-you-hear-me.mp3');
      if (!facehuggerThrillSnd) facehuggerThrillSnd = new Audio('assets/audio/facehugger-trill.mp3');
      catMeowSnd.volume = 0.9;
      catMeow1Snd.volume = 0.9;
      crowdChatterSnd.loop = true;
      crowdChatterSnd.volume = 0.85;
      robotMiniSnd.volume = 0.9;
      wailGirlSnd.volume = 1;
      glassBreakSnd.volume = 0.95;
      elevatorSnd.volume = 0.85;
      wakeAmbienceSnd.volume = 0.85;
      distantTrainHornSnd.volume = 0.85;
      trainRumbleSnd.volume = 0.6;
      trainHornSnd.volume = 0.95;
      alienTrainSmushSnd.volume = 1;
      trainIronLeverSnd.volume = 0.95;
      ashCanYouHearMeSnd.volume = 0.95;
      facehuggerThrillSnd.volume = 0.95;
      primeClip(catMeowSnd);
      primeClip(catMeow1Snd);
      primeClip(crowdChatterSnd);
      primeClip(robotMiniSnd);
      primeClip(wailGirlSnd);
      primeClip(glassBreakSnd);
      primeClip(elevatorSnd);
      primeClip(wakeAmbienceSnd);
      primeClip(distantTrainHornSnd);
      primeClip(trainRumbleSnd);
      primeClip(trainHornSnd);
      primeClip(alienTrainSmushSnd);
      primeClip(trainIronLeverSnd);
      primeClip(ashCanYouHearMeSnd);
      primeClip(facehuggerThrillSnd);
    }
  } catch (e) { /* audio priming is best-effort */ }
  if (debugMuthur) {
    cryoComputerInspected = true;
    l1InfirmaryDone = true;
    lvEvaDone = true;
    bridgeVisited = true;
    dallasInspected = true;
    exitLift = 1;
    player.pos.set(-4.3, EYE, -2.2);
    yaw = yawForForward(new THREE.Vector3(-1, 0, 0));
    pitch = 0;
    updateHud();
    toast('DEBUG: OUTSIDE MU-TH-UR 6000');
  } else if (debugCargo) {
    cryoComputerInspected = true;
    l1InfirmaryDone = true;
    lvEvaDone = true;
    bridgeVisited = true;
    dallasInspected = true;
    ashVisited = true;
    ashInterrogated = true;
    ashUnplugged = true;
    messSceneState = 'done';
    exitLift = 1;
    player.pos.set(0, EYE, -2.5);
    yaw = yawForForward(new THREE.Vector3(0, 0, -1));
    pitch = 0;
    updateHud();
    toast('DEBUG: OUTSIDE CARGO BAY');
  } else if (debugMess) {
    cryoComputerInspected = true;
    lvEvaDone = true;
    l1InfirmaryDone = true;
    messDoorOpen = true;
    messDoorLift = 1;
    if (messDoorMesh) messDoorMesh.position.y = 1.17 + 2.5;
    messLamWalkState = 'done';
    const seatCrew = [
      [messLambertGroup, 1.3, -0.36, 9.7, 0, messLamLegL, messLamLegR, messLamArmL, messLamArmR],
      [messDallasGroup, -0.8, -0.36, 9.7, 0, messDallasLegL, messDallasLegR, messDallasArmL, messDallasArmR],
      [messParkerGroup, -0.8, -0.36, 7.6, Math.PI, messParkerLegL, messParkerLegR, messParkerArmL, messParkerArmR],
      [messBrettGroup, -1.95, -0.36, 8.65, -Math.PI / 2, messBrettLegL, messBrettLegR, messBrettArmL, messBrettArmR],
      [messAshGroup, 1.95, -0.36, 8.65, Math.PI / 2, messAshLegL, messAshLegR, messAshArmL, messAshArmR]
    ];
    for (const [grp, sx, sy, sz, sry, lL, lR, aL, aR] of seatCrew) {
      if (grp) {
        grp.visible = true;
        grp.position.set(sx, sy, sz);
        grp.rotation.set(0, sry, 0);
        if (lL) lL.rotation.x = Math.PI / 2;
        if (lR) lR.rotation.x = Math.PI / 2;
        if (aL) aL.rotation.x = 0;
        if (aR) aR.rotation.x = 0;
      }
    }
    if (messKaneSitGroup) {
      messKaneSitGroup.visible = true;
      messKaneSitGroup.position.set(0.8, 0, 7.6);
      messKaneSitGroup.rotation.set(0, Math.PI, 0);
    }
    messSceneState = 'idle';
    messSceneT = 0;
    player.pos.set(0.8, EYE, 4.6);
    yaw = yawForForward(new THREE.Vector3(0, 0, 1));
    pitch = 0;
    updateHud();
    toast('MESS HALL — CHECK ON KANE AT THE TABLE');
  } else if (!skipTour) beginWakeTour();
}

function boot() {
  installGrain();
  buildBlood();
  buildDrool();
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const savedRes = (() => { try { return localStorage.getItem('nostromo_res_mode') || 'balanced'; } catch { return 'balanced'; } })();
  const getTargetDpr = (mode) => {
    const dev = window.devicePixelRatio || 1;
    if (mode === 'sharp') return Math.min(dev, 2.0);
    if (mode === 'fast') return 0.70;
    return Math.min(dev, 1.25);
  };
  const applyResMode = (mode) => {
    const m = (mode === 'sharp' || mode === 'fast') ? mode : 'balanced';
    try { localStorage.setItem('nostromo_res_mode', m); } catch {}
    const dprVal = getTargetDpr(m);
    renderer._curDpr = dprVal;
    renderer._maxDpr = dprVal;
    renderer._resMode = m;
    renderer.setPixelRatio(dprVal);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    const wantShadows = m !== 'fast';
    renderer.shadowMap.enabled = wantShadows;
    if (typeof flash !== 'undefined' && flash && flash.shadow) {
      const targetSize = m === 'sharp' ? 1024 : 512;
      if (flash.shadow.mapSize.x !== targetSize) {
        flash.shadow.mapSize.set(targetSize, targetSize);
        if (flash.shadow.map) { flash.shadow.map.dispose(); flash.shadow.map = null; }
      }
      flash.castShadow = wantShadows;
    }
    renderer.shadowMap.needsUpdate = true;
    const lbl = document.querySelector('.res-label');
    if (lbl) {
      const bw = Math.round(window.innerWidth * dprVal);
      const bh = Math.round(window.innerHeight * dprVal);
      lbl.textContent = `RESOLUTION · ${bw}×${bh}`;
    }
    document.querySelectorAll('#res-toggle .res-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.res === m);
    });
  };
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  if ('useLegacyLights' in renderer) renderer.useLegacyLights = true;
  window._applyResMode = applyResMode;
  applyResMode(savedRes);
  document.querySelectorAll('#res-toggle .res-btn').forEach(b => {
    b.addEventListener('click', () => applyResMode(b.dataset.res));
  });

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x07080b);
  scene.fog = new THREE.FogExp2(0x07080b, 0.03);
  try { scene.environment = buildEnvironment(); } catch (e) { /* glossy shell still renders */ }

  camera = new THREE.PerspectiveCamera(68, window.innerWidth / Math.max(1, window.innerHeight), 0.08, 260);
  scene.add(camera);
  flash = new THREE.SpotLight(0xfff1d6, 2.5, 22, 0.52, 0.42, 1.2);
  const initShadowSize = renderer._resMode === 'sharp' ? 1024 : 512;
  flash.castShadow = renderer._resMode !== 'fast';
  flash.shadow.mapSize.set(initShadowSize, initShadowSize);
  flash.shadow.camera.near = 0.2;
  flash.shadow.camera.far = 18;
  flash.shadow.bias = -0.0006;
  camera.add(flash);
  scene.add(flash.target);
  buildFlamethrowerViewmodel();
  buildHarpoonViewmodel();
  buildStunBatonViewmodel();
  buildSurvTrackerViewmodel();
  const fill = new THREE.PointLight(0xffe2c4, 0.28, 3.4, 2);
  fill.userData._keepRealLight = true;
  camera.add(fill);
  globalHemiLight = new THREE.HemisphereLight(0xb7c4ce, 0x1a120c, 0.22);
  scene.add(globalHemiLight);

  sharedWallTex = wallPaint();
  sharedIndWallTex = indWallPaint();
  sharedWallBumpTex = wallBumpPaint();
  sharedFloorTex = floorPaint();
  sharedCeilTex = ceilPaint();
  sharedClosetTex = closetPaint();
  level1Group = new THREE.Group();
  level2Group = new THREE.Group();
  level3Group = new THREE.Group();
  scene.add(level1Group);
  scene.add(level2Group);
  scene.add(level3Group);
  level2Group.visible = false;
  level3Group.visible = false;
  doors = [];
  // Basement-only branch: main campaign builders removed
  survivorGroup = new THREE.Group();
  survivorGroup.visible = true;
  scene.add(survivorGroup);
  buildTarget = survivorGroup;
  buildSurvivorBasement();
  buildTarget = null;
  buildTarget = scene;
  if (elev2Group) elev2Group.visible = false;
  initVirtualPointLights();
  holdHiddenLevelMatrices(level1Group);
  holdHiddenLevelMatrices(level2Group);
  holdHiddenLevelMatrices(level3Group);
  holdHiddenLevelMatrices(survivorGroup);

  if (params.has('selftest')) runSelfTest();
  else if (params.has('endingtest')) runEndingTest();
  else if (params.has('waketest')) runWakeTest();
  else applyShot();

  window.addEventListener('resize', resize);
  requestAnimationFrame(loop);
}

function applyShot() {
  if (!shot) return;
  state = 'play';
  document.getElementById('menu').classList.add('hidden');
  document.getElementById('look-hint').style.display = 'none';
  if (shot === 'hall') {
    player.pos.set(0, EYE, 8);
    yaw = 0;
    pitch = -0.12;
  } else if (shot === 'sign') {
    player.pos.set(0, EYE, Z_BACK - 2.4);
    yaw = yawForForward(new THREE.Vector3(0, 0, 1));
    pitch = 0;
  } else if (shot === 'alien' || shot === 'death' || shot === 'leak' || shot === 'door') {
    const d = shot === 'door' ? doors[0] : alienDoor;
    if (d) {
      player.pos.set(d.side * 0.15, EYE, d.z);
      yaw = yawForForward(new THREE.Vector3(d.side, 0, 0));
      pitch = -0.04;
      if (shot !== 'leak') {
        d.opened = true;
        d.target = d.side < 0 ? LEFT_OPEN : RIGHT_OPEN;
        d.angle = d.target;
        d.pivot.rotation.y = d.angle;
      }
    } else if (shot === 'alien' && alien) {
      player.pos.set(0, EYE, 8.2);
      yaw = 0;
      pitch = -0.04;
      alien.root.visible = true;
      alien.root.position.set(0, 0, 5.4);
      alien.root.rotation.y = Math.PI;
      alien._customAnim = params.get('anim') || 'attack2';
    }
  }
}

function loop(now) {
  if (!loop.last) loop.last = now;
  const rawDt = (now - loop.last) / 1000;
  const dt = Math.min(0.05, rawDt);
  loop.last = now;
  // Resolution is controlled by the main menu Sharp / Balanced / Fast toggle.
  step(dt);
  requestAnimationFrame(loop);
}

function runEndingTest() {
  document.body.classList.add('selftest');
  const results = [];
  const assert = (cond, msg) => results.push((cond ? 'PASS ' : 'FAIL ') + msg);
  try {
    level5Active = true;
    level3Active = true;
    upperActive = true;
    l5Step = 'hypersleep';
    l5ShuttleOffsetX = 40;
    if (narcissusGroup) narcissusGroup.position.x = l5ShuttleOffsetX;
    player.pos.set(l5ShuttleOffsetX - 0.45, LEVEL3_Y + EYE, -86.6);
    yaw = yawForForward(new THREE.Vector3(0, 0, 1));
    pitch = -0.15;
    state = 'play';
    const y0 = player.pos.y;
    finishWin();
    assert(state === 'won', 'entering hypersleep wins the game');
    assert(document.getElementById('final-report').classList.contains('show'), 'hypersleep opens the final report');
    for (let i = 0; i < 180; i++) update(1 / 60);
    const look = new THREE.Vector3();
    camera.getWorldDirection(look);
    assert(camera.position.y < y0 - 0.35, 'hypersleep lowers the camera into the pod (' + camera.position.y.toFixed(2) + ' from ' + y0.toFixed(2) + ')');
    assert(look.y > 0.45, 'hypersleep camera looks up through the lid (' + look.y.toFixed(2) + ')');
    const lid = l5Carrier && l5Carrier.userData.lid;
    assert(lid && lid.rotation.x < 0.04 && lid.position.y > 1.0, 'hypersleep lid closes and lifts over the camera');
    assert(document.getElementById('report-log').textContent.indexOf('FINAL REPORT') !== -1, 'final report has started typing');
    skipFinalReport();
    const logText = document.getElementById('report-log').textContent;
    assert(logText.indexOf('Signing off') !== -1, 'final report reaches the sign-off');
    assert(logText.indexOf('Dallas') !== -1 && logText.indexOf('Jones') !== -1, 'final report names the crew and Jones');
    assert(document.getElementById('final-report').classList.contains('signed-off'), 'skipping the report shows the ending card');
    assert(document.getElementById('report-status').textContent.indexOf('06 WEEKS') !== -1, 'ending status shows the frontier ETA');
    dismissFinalReport();
    assert(!document.getElementById('final-report').classList.contains('show'), 'dismissing the report clears it');
    assert(lid.rotation.x > 0.1, 'dismissing the report reopens the pod lid');
    state = 'menu';
  } catch (e) {
    results.push('ERROR ' + (e && e.stack ? e.stack : e));
  }
  const ok = results.length > 0 && results.every((r) => r.startsWith('PASS'));
  document.title = ok ? 'PASS' : 'FAIL';
  document.getElementById('test-out').textContent = results.join('\n');
}

function runWakeTest() {
  document.body.classList.add('selftest');
  const results = [];
  const assert = (cond, msg) => results.push((cond ? 'PASS ' : 'FAIL ') + msg);
  const look = new THREE.Vector3();
  try {
    startGame({ skipTour: true });
    assert(state === 'play' && !wakeTourOn, 'level jump skips the wake tour');
    assert(messLambertGroup.visible && cryoPods.length === 6 && !cryoPods.some((p) => p.name === 'ASH') && cryoPods.every((p) => !p.sleeper.visible && p.lid.rotation.z > 0.4), 'level jump leaves six open pods and Ash has none');
    state = 'menu';
    startGame();
    assert(state === 'waking' && wakeTourOn, 'wake up starts the glide');
    assert(document.getElementById('wake-tour').classList.contains('show'), 'wake caption is up');
    assert(camera.position.x > 9 && camera.position.z < 1, 'glide opens on the bridge (' + camera.position.x.toFixed(2) + ',' + camera.position.z.toFixed(2) + ')');
    const kanePod = cryoPods.find((p) => p.name === 'KANE');
    assert(cryoPods.length === 6 && !cryoPods.some((p) => p.name === 'ASH'), 'six pods, and Ash is not in one');
    assert(kanePod && kanePod.sleeper.visible && kanePod.lid.rotation.z < 0.05, 'Kane starts sealed in his pod');
    assert(messLambertGroup && !messLambertGroup.visible && messKaneSitGroup && !messKaneSitGroup.visible && messAshGroup && !messAshGroup.visible, 'mess crew are still in their pods');
    assert(bridgeDallasSitGroup && !bridgeDallasSitGroup.visible, 'bridge crew are still asleep');
    const origin = camera.position.clone();
    let moved = 0;
    let sawBridgeLook = false;
    let sawHall = false;
    let sawMess = false;
    let sawCryoArc = false;
    let doorUp = false;
    let blocked = '';
    const lidAt = {};
    let kaneLie = null;
    let kaneSit = 0;
    let kaneTravel = 0;
    let kaneFace = 1;
    let kaneFaceN = 0;
    let kanePrev = null;
    let ashRose = null;
    let ashFromLab = false;
    let dallasOpen = null;
    let ashDoorUp = false;
    let ashTravel = 0;
    let ashFace = 1;
    let ashFaceN = 0;
    let ashPrev = null;
    const dur = wakeKeys[wakeKeys.length - 1].t;
    function cryoPodHit(x, z) {
      for (const pod of cryoPods) {
        const local = pod.group.worldToLocal(new THREE.Vector3(x, 1.5, z));
        if (Math.abs(local.x) < 0.62 && Math.abs(local.z) < 1.12) return true;
      }
      return false;
    }
    const savedLifts = [exitLift, bridgeDoorLift, messDoorLift, ashDoorLift];
    exitLift = 1; bridgeDoorLift = 1; messDoorLift = 1; ashDoorLift = 1;
    let pathBlocked = '';
    for (const a of wakeActors) {
      if (!a.path || !a.path.length) continue;
      for (let i = 0; i < a.path.length && !pathBlocked; i++) {
        const samples = [a.path[i]];
        if (i > 0) {
          const p = a.path[i - 1];
          const q = a.path[i];
          samples.push([p[0] * 0.75 + q[0] * 0.25, p[1] * 0.75 + q[1] * 0.25]);
          samples.push([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]);
          samples.push([p[0] * 0.25 + q[0] * 0.75, p[1] * 0.25 + q[1] * 0.75]);
        }
        for (const s of samples) {
          if (!inside(s[0], s[1])) { pathBlocked = a.name + ' @ ' + s[0].toFixed(2) + ',' + s[1].toFixed(2); break; }
        }
      }
    }
    exitLift = savedLifts[0]; bridgeDoorLift = savedLifts[1]; messDoorLift = savedLifts[2]; ashDoorLift = savedLifts[3];
    assert(!pathBlocked, pathBlocked ? ('crew walk in open floor (' + pathBlocked + ')') : 'crew walk in open floor');
    function bridgeVolume(x, y, z) {
      if (x < 6.30 || x > 15.55 || z < -2.25 || z > 6.35 || y < 1.35 || y > 2.45) return false;
      if (x < 7.05 && z > 0.05 && z < 5.75) return false;
      if (x > 15.10 && z > 0.05 && z < 5.75) return false;
      if (z > 6.40 && x > 7.15 && x < 14.75) return false;
      if (y < 1.45 && x > 9.55 && x < 12.35 && z > 1.25 && z < 3.75) return false;
      const chairs = [[10.95, 5.15], [8.4, 5.4], [13.5, 5.4], [9.15, 2.5], [12.75, 2.5], [10.95, 0.7]];
      if (y < 1.55 && chairs.some((c) => Math.hypot(x - c[0], z - c[1]) < 0.45)) return false;
      return true;
    }
    function wakeClear(x, y, z) {
      if (y < 1.30 || y > 2.40) return 'height';
      if (bridgeVolume(x, y, z)) return '';
      if (z > 18 && Math.hypot(x, z - 23.8) < 1.15) return 'hub';
      if (z > 18 && cryoPodHit(x, z)) return 'pod';
      const savedE = exitLift;
      const savedB = bridgeDoorLift;
      const savedM = messDoorLift;
      exitLift = 1;
      bridgeDoorLift = 1;
      messDoorLift = 1;
      const walk = inside(x, z);
      exitLift = savedE;
      bridgeDoorLift = savedB;
      messDoorLift = savedM;
      if (walk) return '';
      if (z > 17.8 && z < 29.4 && Math.abs(x) < 5.7 && Math.abs(x) + Math.abs(z - 23.57) < 9.3 && !cryoPodHit(x, z) && Math.hypot(x, z - 23.8) > 1.15 && x > -4.3) return '';
      const inBridge = x > 6.25 && x < 15.55 && z > -2.30 && z < 6.40;
      const inMess = Math.abs(x) < 4.55 && z > 0.35 && z < 16.95;
      const overTable = inBridge && y >= 1.55 && x > 9.50 && x < 12.40 && z > 1.05 && z < 3.95;
      const chairs = [[10.95, 5.15], [8.4, 5.4], [13.5, 5.4], [9.15, 2.5], [12.75, 2.5], [10.95, 0.7]];
      const overChair = inBridge && y >= 1.60 && chairs.some((c) => Math.hypot(x - c[0], z - c[1]) < 0.78);
      const overMess = inMess && y >= 1.40 && Math.abs(x) < 1.90 && z > 7.45 && z < 9.85;
      if (overTable || overChair || overMess) return '';
      return 'blocked';
    }
    for (let t = 0; t <= dur; t += 0.025) {
      const p = wakePose(t);
      const why = wakeClear(p.x, p.y, p.z);
      if (why && !blocked) blocked = why + ' @ ' + p.x.toFixed(2) + ',' + p.y.toFixed(2) + ',' + p.z.toFixed(2) + ' t=' + t.toFixed(2);
    }
    assert(!blocked, blocked ? ('camera stays in open ship volume (' + blocked + ')') : 'camera stays in open ship volume');
    const steps = Math.ceil((dur + 48) * 20) + 8;
    for (let i = 0; i < steps && (wakeTourOn || i < 2); i++) {
      update(1 / 20);
      moved = Math.max(moved, camera.position.distanceTo(origin));
      camera.getWorldDirection(look);
      if (camera.position.x > 9 && camera.position.z > -0.2 && camera.position.z < 3.2 && look.z > 0.5) sawBridgeLook = true;
      if (camera.position.x > 1.8 && camera.position.x < 5.8 && camera.position.z < -1.05 && camera.position.z > -1.95) sawHall = true;
      if (camera.position.x > 2.4 && camera.position.z > 7 && camera.position.z < 12) sawMess = true;
      if (camera.position.x > 3.2 && camera.position.z > 23 && camera.position.z < 26.2) sawCryoArc = true;
      if (exitDoorMesh && exitDoorMesh.position.y > 3 && bridgeDoorMesh && bridgeDoorMesh.position.y > 3 && messDoorMesh && messDoorMesh.position.y > 3) doorUp = true;
      if (wakeCrewOn) {
        if (ashDoorMesh && ashDoorMesh.position.y > 3) ashDoorUp = true;
        for (const a of wakeActors) {
          if (a.pod && a.pod.lidU >= 0.5 && lidAt[a.name] == null) lidAt[a.name] = wakeCrewT;
          if (a.name === 'DALLAS' && a.pod && a.pod.lidU > 0.02 && dallasOpen == null) dallasOpen = wakeCrewT;
          if (a.name === 'ASH' && a.grp && a.grp.visible && ashRose == null) {
            ashRose = wakeCrewT;
            ashFromLab = Math.hypot(a.grp.position.x + 9.21, a.grp.position.z + 2.20) < 0.45;
          }
        }
        const kane = wakeActors.find((a) => a.name === 'KANE');
        if (kane && kane.pod && kane.pod.head) {
          const hp = new THREE.Vector3();
          kane.pod.head.getWorldPosition(hp);
          if (kane.pod.torso.rotation.x < 0.08) kaneLie = hp.y;
          if (kane.pod.torso.rotation.x > 1.0) kaneSit = Math.max(kaneSit, hp.y);
        }
        if (kane && kane.phase === 'walk' && kane.grp && kane.grp.visible && kane.nose && kane.head) {
          if (kanePrev) {
            const delta = new THREE.Vector3().subVectors(kane.grp.position, kanePrev);
            delta.y = 0;
            if (delta.length() > 0.03) {
              kaneTravel += delta.length();
              const nose = new THREE.Vector3();
              const head = new THREE.Vector3();
              kane.nose.getWorldPosition(nose);
              kane.head.getWorldPosition(head);
              const front = nose.sub(head);
              front.y = 0;
              if (front.length() > 0.01) {
                kaneFace = Math.min(kaneFace, front.normalize().dot(delta.normalize()));
                kaneFaceN++;
              }
            }
          }
          kanePrev = kane.grp.position.clone();
        }
        const ash = wakeActors.find((a) => a.name === 'ASH');
        if (ash && ash.phase === 'walk' && ash.grp && ash.grp.visible && ash.nose && ash.head) {
          if (ashPrev) {
            const delta = new THREE.Vector3().subVectors(ash.grp.position, ashPrev);
            delta.y = 0;
            if (delta.length() > 0.03) {
              ashTravel += delta.length();
              const nose = new THREE.Vector3();
              const head = new THREE.Vector3();
              ash.nose.getWorldPosition(nose);
              ash.head.getWorldPosition(head);
              const front = nose.sub(head);
              front.y = 0;
              if (front.length() > 0.01) {
                ashFace = Math.min(ashFace, front.normalize().dot(delta.normalize()));
                ashFaceN++;
              }
            }
          }
          ashPrev = ash.grp.position.clone();
        }
      }
      if (!wakeTourOn) break;
    }
    assert(moved > 8, 'glide actually travels (' + moved.toFixed(1) + 'm)');
    assert(sawBridgeLook, 'bridge shot looks toward the windows');
    assert(sawHall, 'glide passes the bridge hallway');
    assert(sawMess, 'glide passes the mess hall');
    assert(sawCryoArc, 'glide circles the hypersleep pods');
    assert(doorUp, 'bulkhead doors lift out of the shot');
    assert(!wakeTourOn && state === 'play', 'glide hands control back');
    update(1 / 20);
    camera.getWorldDirection(look);
    const endX = camera.position.x;
    const endY = camera.position.y;
    const endZ = camera.position.z;
    assert(Math.hypot(endX, endY - EYE, endZ - 29.15) < 0.08, 'handoff is the hypersleep eyes (' + endX.toFixed(2) + ',' + endY.toFixed(2) + ',' + endZ.toFixed(2) + ')');
    assert(look.z < -0.95 && Math.abs(look.x) < 0.08 && look.y < -0.02 && look.y > -0.12, 'handoff looks down the bay toward Mother (' + look.x.toFixed(2) + ',' + look.y.toFixed(2) + ',' + look.z.toFixed(2) + ')');
    assert(exitDoorMesh.position.y < 1.4 && bridgeDoorMesh.position.y < 1.4 && messDoorMesh.position.y < 1.4 && ashDoorMesh.position.y < 1.4, 'doors close again when the tour ends');
    assert(flash.intensity > 2, 'flashlight returns for play');
    assert(!document.getElementById('wake-tour').classList.contains('show'), 'wake caption hides when play starts');
    assert(Math.hypot(player.pos.x, player.pos.y - EYE, player.pos.z - 29.15) < 0.02, 'player is still standing in the bay');
    assert(lidAt.KANE < lidAt.LAMBERT && lidAt.LAMBERT < lidAt.DALLAS, 'Kane, then Lambert, then Dallas (' + (lidAt.KANE || 0).toFixed(1) + 's / ' + (lidAt.LAMBERT || 0).toFixed(1) + 's / ' + (lidAt.DALLAS || 0).toFixed(1) + 's)');
    assert(lidAt.ASH == null && ashFromLab && ashRose != null && dallasOpen != null && Math.abs(ashRose - dallasOpen) < 0.3, 'Ash leaves the science lab with Dallas, no pod (' + (ashRose == null ? 'na' : ashRose.toFixed(1)) + 's / ' + (dallasOpen == null ? 'na' : dallasOpen.toFixed(1)) + 's)');
    assert(lidAt.DALLAS < lidAt.RIPLEY && lidAt.RIPLEY < lidAt.PARKER && lidAt.PARKER < lidAt.BRETT, 'then Ripley, Parker, Brett');
    assert(ashDoorUp, 'science lab door lifts when Ash leaves');
    assert(ashTravel > 12, 'Ash walks from the lab to the mess (' + ashTravel.toFixed(1) + 'm)');
    assert(ashFaceN > 4 && ashFace > 0.8, 'Ash faces the way he walks (' + ashFace.toFixed(2) + ')');
    assert(Math.hypot(messAshGroup.position.x - 1.95, messAshGroup.position.z - 8.65) < 0.25, 'Ash sits at the table');
    assert(kaneSit > (kaneLie == null ? 99 : kaneLie) + 0.25, 'Kane sits up in the pod (' + (kaneLie == null ? 'na' : kaneLie.toFixed(2)) + ' to ' + kaneSit.toFixed(2) + ')');
    assert(kaneTravel > 8, 'Kane walks out to the coffee (' + kaneTravel.toFixed(1) + 'm)');
    assert(kaneFaceN > 4 && kaneFace > 0.8, 'Kane faces the way he walks (' + kaneFace.toFixed(2) + ')');
    assert(messKaneSitGroup.visible && !wakeKaneWalker.grp.visible && Math.hypot(messKaneSitGroup.position.x - 0.8, messKaneSitGroup.position.z - 7.6) < 0.25, 'Kane sits at the table after the coffee');
    assert(messLambertGroup.visible && messDallasGroup.visible && messAshGroup.visible && messParkerGroup.visible && messBrettGroup.visible, 'the rest of the crew sits down in the mess');
    assert(cryoPods.every((p) => !p.sleeper.visible && p.lid.rotation.z > 0.5), 'every pod is open and empty');
    assert(bridgeDallasSitGroup.visible && ashAliveGroup.visible, 'ship stations are crewed again after the thaw');
    state = 'menu';
    startGame();
    for (let i = 0; i < 8; i++) update(1 / 20);
    const skipFrom = camera.position.clone();
    requestWakeSkip();
    update(1 / 20);
    const skipMid = camera.position.clone();
    assert(skipMid.distanceTo(skipFrom) > 0.02 && skipMid.distanceTo(skipFrom) < 3 && skipMid.x > 6, 'skip eases off the bridge (' + skipMid.x.toFixed(2) + ',' + skipMid.z.toFixed(2) + ')');
    for (let i = 0; i < 24 && wakeTourOn; i++) update(1 / 20);
    update(1 / 20);
    camera.getWorldDirection(look);
    assert(!wakeTourOn && state === 'play', 'E skips the glide');
    assert(Math.hypot(camera.position.x, camera.position.y - EYE, camera.position.z - 29.15) < 0.08, 'skip lands in the hypersleep bay');
    assert(look.z < -0.9, 'skip faces Mother');
    assert(messLambertGroup.visible && messKaneSitGroup.visible && cryoPods.every((p) => !p.sleeper.visible && p.lid.rotation.z > 0.5), 'skip seats the crew and opens the pods');
    state = 'menu';
  } catch (e) {
    results.push('ERROR ' + (e && e.stack ? e.stack : e));
  }
  const ok = results.length > 0 && results.every((r) => r.startsWith('PASS'));
  document.title = ok ? 'PASS' : 'FAIL';
  document.getElementById('test-out').textContent = results.join('\n');
}

function runSelfTest() {
  document.body.classList.add('selftest');
  const results = [];
  const assert = (cond, msg) => results.push((cond ? 'PASS ' : 'FAIL ') + msg);
  state = 'play';
  document.getElementById('menu').classList.add('hidden');
  try {
    assert(doors.length === 6, '6 hatches');
    assert(doors.filter((d) => d.side < 0).length === 3, '3 left');
    assert(doors.filter((d) => d.side > 0).length === 3, '3 right');
    assert(doors.filter((d) => d.alien).length === 1, 'one alien');
    assert(doors.filter((d) => d.blank).length === BLANKS, 'no blanks');
    assert(doors.filter((d) => !d.alien && !d.blank).length === 5, 'five paying hatches');
    assert(doors.every((d) => d.z > FIRST_Z - 0.01 && d.z < Z_BACK - 2), 'hatches fit the hall');
    const odds = (function winRate() {
      const kinds = ['kill', 'pay', 'pay', 'pay', 'pay', 'pay'];
      function fact(n) { let f = 1; for (let i = 2; i <= n; i++) f *= i; return f; }
      let wins = 0;
      let total = 0;
      (function walk(pool, have) {
        if (have >= NEED_SCORE) {
          const rest = fact(pool.length);
          wins += rest;
          total += rest;
          return;
        }
        if (!pool.length) { total++; return; }
        for (let i = 0; i < pool.length; i++) {
          const next = pool.slice();
          const kind = next.splice(i, 1)[0];
          if (kind === 'kill') { total += fact(next.length); continue; }
          walk(next, have + (kind === 'pay' ? POINTS : 0));
        }
      })(kinds, 0);
      return { wins, total };
    })();
    assert(odds.total === 720 && odds.wins === 360, 'random clear rate ' + odds.wins + '/' + odds.total);

    yaw = yawForForward(new THREE.Vector3(1, 0, 0));
    pitch = 0;
    applyCameraOrientation();
    camera.updateMatrixWorld(true);
    const look = new THREE.Vector3();
    camera.getWorldDirection(look);
    assert(look.x > 0.95 && Math.abs(look.z) < 0.08, 'yawForForward(+x) looks +x (' + look.x.toFixed(2) + ',' + look.z.toFixed(2) + ')');

    yaw = 0;
    pitch = 0;
    applyLook(0, -120);
    applyCameraOrientation();
    camera.updateMatrixWorld(true);
    camera.getWorldDirection(look);
    assert(look.y > 0.05, 'mouse up looks up y=' + look.y.toFixed(2));

    yaw = 0;
    pitch = 0;
    player.pos.set(0, EYE, 8);
    applyCameraOrientation();
    camera.position.copy(player.pos);
    camera.updateMatrixWorld(true);
    readBasis();
    assert(tmpFwd.z < -0.9 && Math.abs(tmpFwd.x) < 0.08, 'forward is -z');
    assert(tmpRight.x > 0.9 && Math.abs(tmpRight.z) < 0.08, 'right is +x');
    const indep = new THREE.Vector3(-tmpFwd.z, 0, tmpFwd.x);
    assert(tmpRight.distanceTo(indep) < 1e-4, 'right matches (-fwd.z, 0, fwd.x)');

    function pulse(code, frames) {
      const origin = player.pos.clone();
      keys[code] = true;
      for (let i = 0; i < frames; i++) update(1 / 60);
      keys[code] = false;
      return player.pos.clone().sub(origin);
    }
    let dlt = pulse('KeyW', 20);
    assert(dlt.z < -0.4 && Math.abs(dlt.x) < 0.08, 'W moves toward -z ' + dlt.z.toFixed(2));
    player.pos.set(0, EYE, 8);
    dlt = pulse('KeyD', 18);
    assert(dlt.x > 0.3 && Math.abs(dlt.z) < 0.08, 'D moves toward +x ' + dlt.x.toFixed(2));
    player.pos.set(0, EYE, 8);
    dlt = pulse('KeyS', 16);
    assert(dlt.z > 0.3, 'S moves toward +z');

    player.pos.set(0, EYE, 8);
    yaw = 0;
    pitch = 0;
    keys.KeyD = true;
    for (let i = 0; i < 180; i++) update(1 / 60);
    keys.KeyD = false;
    assert(player.pos.x <= HALL_HALF_W - R + 0.02, 'side wall holds x=' + player.pos.x.toFixed(2));

    player.pos.set(0, EYE, 1.2);
    yaw = 0;
    pitch = 0;
    keys.KeyW = true;
    for (let i = 0; i < 120; i++) update(1 / 60);
    keys.KeyW = false;
    assert(player.pos.z >= Z_FACE + R - 0.04, 'closed exit blocks z=' + player.pos.z.toFixed(2));

    const right = doors.find((d) => d.side > 0);
    right.pivot.updateWorldMatrix(true, true);
    const beforeR = new THREE.Vector3();
    right.panel.getWorldPosition(beforeR);
    right.pivot.rotation.y = RIGHT_OPEN;
    right.pivot.updateWorldMatrix(true, true);
    const afterR = new THREE.Vector3();
    right.panel.getWorldPosition(afterR);
    assert(afterR.x > beforeR.x + 0.25, 'right door swings into +x');
    right.pivot.rotation.y = 0;

    const left = doors.find((d) => d.side < 0);
    left.pivot.updateWorldMatrix(true, true);
    const beforeL = new THREE.Vector3();
    left.panel.getWorldPosition(beforeL);
    left.pivot.rotation.y = LEFT_OPEN;
    left.pivot.updateWorldMatrix(true, true);
    const afterL = new THREE.Vector3();
    left.panel.getWorldPosition(afterL);
    assert(afterL.x < beforeL.x - 0.25, 'left door swings into -x');
    left.pivot.rotation.y = 0;

    const hatch = doors.find((d) => !d.alien && !d.blank && !d.opened);
    player.pos.set(0, EYE, hatch.z);
    yaw = yawForForward(new THREE.Vector3(hatch.side, 0, 0));
    pitch = 0;
    applyCameraOrientation();
    camera.position.copy(player.pos);
    camera.updateMatrixWorld(true);
    const picked = pickTarget();
    tryInteract();
    assert(hatch.opened, 'looking at hatch ' + hatch.label + ' opens it, pick=' + (picked ? picked.type + (picked.door ? picked.door.label : '') : 'none'));
    if (!hatch.opened) beginOpen(hatch);
    assert(score === POINTS, 'one clear hatch scores 10, score=' + score);
    assert(!canExit(), 'exit still sealed');
    const second = doors.find((d) => !d.alien && !d.opened);
    beginOpen(second);
    assert(second.opened && score === POINTS * 2, 'second clear hatch scores 20, score=' + score);
    assert(Boolean(second.robot && second.robot.state !== 'idle'), 'robot rolls out of non-alien hatch');
    for (let i = 0; i < 600; i++) updateRobots(1 / 60);
    assert(second.robot.state === 'waiting' && second.robot.root.position.z < 1.5, 'robot waits at exit z=' + second.robot.root.position.z.toFixed(2));
    const targetBefore = exitTarget;
    requestExit();
    assert(exitTarget === targetBefore, 'sealed exit does not open');

    let guard = 0;
    while (!canExit() && guard++ < doors.length) {
      const next = doors.find((d) => !d.alien && !d.opened);
      if (!next) break;
      beginOpen(next);
    }
    assert(score === NEED_SCORE, 'score reaches ' + NEED_SCORE + ', got ' + score);
    assert(canExit(), 'exit unlocks at ' + NEED_SCORE);
    requestExit();
    assert(exitTarget === 1, 'ready exit starts opening');
    for (let i = 0; i < 100; i++) update(1 / 60);
    assert(exitLift > 0.85, 'exit door lifts ' + exitLift.toFixed(2));

    const scoreBefore = score;
    player.pos.set(alienDoor.side * 0.35, EYE, alienDoor.z);
    yaw = yawForForward(new THREE.Vector3(alienDoor.side, 0, 0));
    pitch = 0;
    beginOpen(alienDoor);
    assert(state === 'dying', 'alien hatch starts the kill');
    assert(score === scoreBefore, 'alien hatch pays nothing');
    const zAtGrab = player.pos.z;
    let hauled = false;
    let onBack = false;
    let atExit = false;
    let mouthSeen = false;
    let jawHi = 0;
    let jawLo = 2;
    let teethClose = false;
    let bloodOn = false;
    let secondBack = true;
    let diedEarly = false;
    let eyesOnYou = false;
    let eyesInView = false;
    let mouthShut = false;
    let lookY = 0;
    let mouthDot = 0;
    let mouthDist = 0;
    let eyeAim = 0;
    let eyeSee = 0;
    for (let i = 0; i < 1100 && state !== 'dead'; i++) {
      update(1 / 60);
      if (state === 'dead' && deathT < DEATH_CHOMP_B) diedEarly = true;
      const dragMid = (DEATH_DRAG_A + DEATH_DRAG_B) * 0.5;
      if (deathT > dragMid && deathT < dragMid + 0.08) {
        camera.getWorldDirection(look);
        lookY = look.y;
        hauled = player.pos.y < 0.55
          && look.y > 0.72
          && Math.abs(player.pos.x) < 0.45
          && player.pos.z < zAtGrab - 1.2
          && player.pos.z > DEATH_EXIT_Z + 0.4;
        onBack = hauled;
      }
      if (deathT > DEATH_STARE_A + 0.25 && deathT < DEATH_STARE_B) {
        camera.getWorldDirection(look);
        alien.root.updateMatrixWorld(true);
        let aimOk = true;
        let seeOk = true;
        eyeAim = 1;
        eyeSee = 1;
        const toCam = new THREE.Vector3();
        const fwd = new THREE.Vector3();
        const eyeW = new THREE.Vector3();
        const pupilW = new THREE.Vector3();
        for (const eye of alien.eyes) {
          eye.getWorldPosition(eyeW);
          eye.userData.pupil.getWorldPosition(pupilW);
          toCam.copy(camera.position).sub(eyeW);
          const dist = toCam.length();
          toCam.multiplyScalar(1 / Math.max(dist, 1e-6));
          // Object3D.getWorldDirection is the +Z axis. The pupil sits on -Z.
          eye.getWorldDirection(fwd);
          const pupilSide = -fwd.dot(toCam);
          const pupilCloser = pupilW.distanceTo(camera.position) < eyeW.distanceTo(camera.position) - 0.008;
          eyeAim = Math.min(eyeAim, pupilSide);
          if (pupilSide < 0.85 || !pupilCloser) aimOk = false;
          const toEye = eyeW.clone().sub(camera.position);
          const see = look.dot(toEye.normalize());
          eyeSee = Math.min(eyeSee, see);
          if (see < 0.72 || dist > 2.4 || eyeW.y < camera.position.y + 0.35) seeOk = false;
        }
        eyesOnYou = aimOk;
        eyesInView = seeOk;
        mouthShut = Math.abs(alien.jaw.rotation.x) < 0.12;
      }
      if (deathT > DEATH_CHOMP_A + 0.15 && deathT < DEATH_CHOMP_A + 0.3) {
        atExit = Math.abs(player.pos.z - DEATH_EXIT_Z) < 0.2
          && player.pos.y < 0.5
          && Math.abs(player.pos.x) < 0.15;
      }
      const mid = (DEATH_CHOMP_A + DEATH_CHOMP_B) * 0.5;
      if (deathT > mid && deathT < mid + 0.08) {
        camera.getWorldDirection(look);
        alien.root.updateMatrixWorld(true);
        const mouthW = alien.mouth.clone().applyMatrix4(alien.root.matrixWorld);
        const to = mouthW.clone().sub(camera.position);
        mouthDist = to.length();
        mouthDot = look.dot(to.normalize());
        mouthSeen = mouthDot > 0.45 && mouthDist > 0.2 && mouthDist < 1.7 && mouthW.y > camera.position.y;
      }
      if (deathT > DEATH_CHOMP_A + 0.5 && deathT < DEATH_CHOMP_B - 0.4) {
        const jaw = Math.abs(alien.jaw.rotation.x);
        jawHi = Math.max(jawHi, jaw);
        jawLo = Math.min(jawLo, jaw);
        if (jaw > 0.45) teethClose = true;
        if (Number(document.getElementById('blood').style.opacity) > 0.2) bloodOn = true;
        if (alien.inner.visible) secondBack = false;
      }
    }
    render();
    assert(!diedEarly, 'chomp does not finish early, t=' + deathT.toFixed(2));
    assert(hauled, 'dragged down the hall on your back y=' + lookY.toFixed(2) + ' z=' + player.pos.z.toFixed(2));
    assert(onBack, 'ceiling view during the drag y=' + lookY.toFixed(2));
    assert(atExit, 'chomp starts at the exit z=' + player.pos.z.toFixed(2));
    assert(eyesOnYou, 'eyes look at you before the chomp aim=' + eyeAim.toFixed(2));
    assert(eyesInView, 'eyes are in view before the chomp see=' + eyeSee.toFixed(2));
    assert(mouthShut, 'mouth stays shut while the eyes watch');
    assert(mouthSeen, 'mouth looms during the chomp dot=' + mouthDot.toFixed(2) + ' dist=' + mouthDist.toFixed(2));
    assert(jawHi - jawLo > 0.35, 'teeth open and close during the chomp hi=' + jawHi.toFixed(2) + ' lo=' + jawLo.toFixed(2));
    assert(teethClose, 'teeth come in close');
    assert(bloodOn, 'blood shows during the bites');
    assert(secondBack, 'the second mouth stays back');
    assert(state === 'dead', 'slow chomp resolves, state=' + state + ' t=' + deathT.toFixed(2));
    assert(deathT >= DEATH_CHOMP_B, 'death waits out the chomp t=' + deathT.toFixed(2));
    assert(document.getElementById('end').classList.contains('show'), 'death card is up');

    // Flee once during drag -> corridor start -> turn around -> alien stalks & recaptures -> same death
    document.getElementById('end').classList.remove('show');
    document.body.classList.remove('dying', 'can-flee');
    alienDoor.opened = false;
    state = 'play';
    player.pos.set(alienDoor.side * 0.35, EYE, alienDoor.z);
    yaw = yawForForward(new THREE.Vector3(alienDoor.side, 0, 0));
    pitch = 0;
    beginOpen(alienDoor);
    for (let i = 0; i < 90 && !canFlee(); i++) update(1 / 60);
    assert(canFlee(), 'flee available during first drag t=' + deathT.toFixed(2));
    const fledOk = tryFlee();
    assert(fledOk && state === 'fleeing' && !canFlee(), 'tryFlee enters fleeing once');
    let reachedStart = false;
    let turnedAround = false;
    for (let i = 0; i < 900 && state === 'fleeing'; i++) {
      update(1 / 60);
      if (player.pos.z >= Z_BACK - 2.8) reachedStart = true;
      camera.getWorldDirection(look);
      if (fleeT >= FLEE_TURN_B && look.z < -0.9) turnedAround = true;
    }
    assert(reachedStart, 'flee runs back to corridor start');
    assert(turnedAround, 'flee turns around to face down the corridor');
    assert(state === 'dying' && recaptureMode, 'alien stalks and recaptures player');
    for (let i = 0; i < 90; i++) update(1 / 60);
    assert(!canFlee(), 'cannot flee a second time during recapture drag');
    for (let i = 0; i < 1100 && state !== 'dead'; i++) update(1 / 60);
    assert(state === 'dead' && document.getElementById('end').classList.contains('show'), 'recapture ends in same death');

    // Cargo bay escape test
    document.getElementById('end').classList.remove('show');
    document.body.classList.remove('dying', 'can-flee');
    state = 'play';
    bayActive = false;
    baySealed = false;
    bayAlienDropped = false;
    exitLift = 1;
    player.pos.set(0, EYE, WIN_Z - 0.3);
    update(1 / 60);
    assert(bayActive, 'walking through exit enters cargo bay');
    player.pos.set(0, EYE, AIR_END - 0.8);
    update(1 / 60);
    assert(baySealed && bayAlienDropped, 'crossing into bay seals airlock and drops alien');
    player.pos.set(0, EYE, POD_Z - 0.2);
    update(1 / 60);
    assert(state === 'elevator', 'reaching elevator starts ascent');
    for (let i = 0; i < 1200 && state === 'elevator'; i++) update(1 / 60);
    assert(elevY > 10 && upperActive && state === 'play', 'elevator arrives at upper deck');
    assert(inside(0, -14.2) && !inside(3.0, -14.2), 'short hallway at end of elevator is walkable without main room');
    yaw = yawForForward(new THREE.Vector3(0, 0, 1));
    keys.KeyW = true;
    for (let i = 0; i < 60; i++) update(1 / 60);
    keys.KeyW = false;
    assert(state === 'play' && player.pos.z > BAY_END + 0.5, 'player can walk off elevator onto upper deck');
    engDoorOpen = true;
    for (let i = 0; i < 60; i++) update(1 / 60);
    assert(engDoorLift > 0.85 && inside(0, -12.5) && inside(0, -10.0), 'engine room door opens directly from hallway');
    assert(!upperExitOpen, 'upper exit starts locked');
    brettSceneState = 'done';
    upperExitOpen = true;
    releaseUpperAlien();
    for (let i = 0; i < 60; i++) update(1 / 60);
    assert(upperExitLift > 0.85 && upperAlienFree && freeAlien.brokenOut, 'upper exit hatch opens from engine room and alien drops');
    assert(inside(UPPER_EXIT_X, 10.0), 'escape tunnel is walkable');
    triggerSteamEmergency();
    assert(steamActive && steamClouds.length > 0, 'steam emergency fills hallway with steam');
    assert(inside(-12.0, ELEV2_Z), 'right turn path to level 3 elevator is walkable');
    player.pos.set(ELEV2_X - 0.3, ELEV_RISE + EYE, ELEV2_Z);
    update(1 / 60);
    assert(state === 'elevator2', 'level 3 elevator starts ascent');
    for (let i = 0; i < 700 && state === 'elevator2'; i++) update(1 / 60);
    assert(level3Active && state === 'play' && inside(-25.0, 22.8), 'level 3 elevator arrives at space subway station');
    assert(trainState === 'waiting' && !l3GenDone && l3Lights[0].intensity === 0 && l3JoeState === 'inactive' && !inside(-32.2, 22.8), 'level 3 starts dark until generator is started');
    assert(l3Alien && l3AlienState === 'ledge' && !l3AlienTalked, 'level 3 alien starts on far ledge across tracks');
    player.pos.set(-21.6, LEVEL3_Y + EYE, 19.1);
    interactL3Generator(); interactL3Generator(); interactL3Generator();
    assert(l3GenDone && l3Lights[0].intensity > 0.5, 'starting generator restores station lights');
    player.pos.set(-24.0, LEVEL3_Y + EYE, 22.8);
    yaw = yawForForward(new THREE.Vector3(-1, 0, 0));
    pitch = 0;
    update(1 / 60);
    assert(l3AlienTalked, 'noticing level 3 alien triggers xenomorph-screech.mp3');
    for (let i = 0; i < 800 && !(trainState === 'arrived' && subwayDoorOpen > 0.85); i++) update(1 / 60);
    assert(trainState === 'arrived' && subwayDoorOpen > 0.85, 'subway train pulls up and opens doors');
    assert(l3AlienState === 'escaped' && (!l3SmushSplat || !l3SmushSplat.visible), 'alien leaps away before arriving train and is not smushed');
    assert(l3TrainStep === 'locked', 'train starts collision-locked until Working Joe fixes it');
    interactL3WorkingJoe();
    assert(l3JoeState === 'waking', 'activating Working Joe wakes synthetic unit');
    for (let i = 0; i < 750 && l3JoeState !== 'done'; i++) update(1 / 60);
    assert(l3JoeState === 'done' && l3TrainStep === 'fuse_blown', 'Working Joe clears brake lock but trips main traction fuse');
    interactL3MaintLocker();
    interactL3FusePickup();
    interactL3FuseBox();
    assert(l3HasFuse && l3FuseReplaced && l3TrainStep === 'released', 'replacing spare fuse restores train traction power');
    assert(inside(-32.2, 22.8) && inside(-34.0, 22.8) && inside(-34.0, 19.5), 'player can board space subway car and walk inside');
    player.pos.set(-34.0, LEVEL3_Y + EYE, 18.8);
    interactL3Console();
    assert(l3TrainStep === 'departing', 'overriding cab monitor starts train departure');
    for (let i = 0; i < 180; i++) update(1 / 60);
    assert(trainOffsetZ < -5 && inside(player.pos.x, player.pos.z), 'departing train moves down tunnel with player inside');
    for (let i = 0; i < 360 && l3TrainStep === 'departing'; i++) update(1 / 60);
    assert(l3TrainStep === 'arrived4' && level4Active, 'train arrives at Level 4 MU-TH-UR 6000 station');
    for (let i = 0; i < 60; i++) update(1 / 60);
    assert(inside(-28.0, -87.0) && inside(-20.0, -87.0), 'Level 4 vestibule and MU-TH-UR 6000 room are walkable');
    player.pos.set(-19.5, LEVEL3_Y + EYE, -87.0);
    interactL4Muthur();
    for (let mi = 0; mi < 4; mi++) advanceMuthurTerminal();
    closeMuthurTerminal();
    assert(l4MuthurOverridden, 'interacting with MU-TH-UR 6000 overrides Special Order 937');
    for (let i = 0; i < 90; i++) update(1 / 60);
    for (let ci = 0; ci < 4; ci++) interactL4Canister(ci);
    interactL4SelfDestruct();
    l4ExitDoorOpen = true;
    l4BayDoorOpen = true;
    for (let i = 0; i < 40; i++) step(0.05);
    assert(l4EvaLift > 0.85 && inside(-19.4, -72.0) && l4SelfDestructArmed && l4ExitLift > 0.85 && inside(-12.5, -87.0), 'EVA spacewalk and self-destruct open containment bay');
    player.pos.set(-1.0, LEVEL3_Y + EYE, -87.0);
    update(1 / 60);
    assert(level5Active && inside(6.0, -93.2) && inside(L5_DOCK_X - 3.55, -87.0) && inside(L5_DOCK_X - 2.5, -87.0) && inside(L5_DOCK_X - 1.6, -87.0), 'Narcissus shuttle bay, doorway, and interior are walkable');
    player.pos.set(L5_DOCK_X + 1.2, LEVEL3_Y + EYE, -87.0);
    interactL5Console();
    assert(l5Step === 'flight' && l5Alien && !l5Alien.root.visible, 'initiating launch enters deep space flight before stowaway appears');
    for (let i = 0; i < 1050; i++) update(1 / 60);
    assert(l5ShuttleOffsetX > 30 && l5Step === 'stowaway' && l5Alien.root.visible, 'shuttle blasts into deep space, Nostromo detonates, and stowaway reveals itself');
    interactL5Locker();
    assert(l5LockerOpen && inside(l5ShuttleOffsetX, -89.35) && inside(l5ShuttleOffsetX, -90.2), 'opening spacesuit locker makes doorway and alcove seamlessly walkable');
    player.pos.set(l5ShuttleOffsetX, LEVEL3_Y + EYE, -90.2);
    interactL5Locker();
    for (let i = 0; i < 220; i++) update(1 / 60);
    assert(state === 'play' && !l5LockerOpen, 'hiding in closed locker keeps player safe from stowaway');
    interactL5Locker();
    player.pos.set(l5ShuttleOffsetX - 2.2, LEVEL3_Y + EYE, -85.8);
    interactL5AirlockLever();
    assert(l5Step === 'blown', 'pulling airlock blowout ejects stowaway');
    for (let i = 0; i < 60; i++) update(1 / 60);
    assert(l5Alien.root.visible && l5Alien.root.position.x < -4.0, 'stowaway clings outside rear window');
    player.pos.set(l5ShuttleOffsetX + 1.2, LEVEL3_Y + EYE, -87.0);
    interactL5Console();
    assert(l5Step === 'launching' && l5ThrusterGroup && l5ThrusterGroup.visible, 'firing engines lights thrusters to fry alien');
    for (let i = 0; i < 260 && l5Step === 'launching'; i++) update(1 / 60);
    assert(!l5Alien.root.visible && l5Step === 'hypersleep', 'engines fry stowaway and return player inside pod for hypersleep');
    finishWin();
    assert(state === 'won', 'entering hypersleep wins the game');
    assert(document.getElementById('final-report').classList.contains('show'), 'hypersleep opens the final report');
    const podEyeY = camera.position.y;
    for (let i = 0; i < 180; i++) update(1 / 60);
    const podLook = new THREE.Vector3();
    camera.getWorldDirection(podLook);
    assert(camera.position.y < podEyeY - 0.35, 'hypersleep lowers the camera into the pod');
    assert(podLook.y > 0.45, 'hypersleep camera looks up through the lid (' + podLook.y.toFixed(2) + ')');
    const podLid = l5Carrier && l5Carrier.userData.lid;
    assert(podLid && podLid.rotation.x < 0.04, 'hypersleep lid closes over the pod');
    skipFinalReport();
    assert(document.getElementById('report-log').textContent.indexOf('Signing off') !== -1, 'final report reaches the sign-off');
    assert(document.getElementById('final-report').classList.contains('signed-off'), 'skipping the report shows the ending card');
    finishDeath();
    assert(!document.getElementById('final-report').classList.contains('show'), 'death screen clears the final report');
    assert(document.getElementById('end-lvl-btn').textContent === 'RESTART POD ESCAPE', 'death on level 5 offers restart pod escape');
    restartLevel();
    assert(state === 'play' && level5Active && l5Step === 'bay' && player.pos.x > L5_DOCK_X - 3.5, 'restartLevel resumes pod escape');
    level5Active = false;
    finishDeath();
    assert(document.getElementById('end-lvl-btn').textContent === 'RESTART LEVEL 3', 'death on level 3 offers restart level');
    restartLevel();
    assert(state === 'play' && level3Active && player.pos.y > LEVEL3_Y, 'restartLevel resumes level 3');
  } catch (e) {
    results.push('ERROR ' + (e && e.stack ? e.stack : e));
  }
  const ok = results.length > 0 && results.every((r) => r.startsWith('PASS'));
  document.title = ok ? 'PASS' : 'FAIL';
  document.getElementById('test-out').textContent = results.join('\n');
  console.log(document.getElementById('test-out').textContent);
}

function startMessHallTemp() {
  startGame({ skipTour: true });
  cryoComputerInspected = true;
  l1InfirmaryDone = true;
  messDoorOpen = true;
  messDoorLift = 1;
  if (messDoorMesh) messDoorMesh.position.y = 1.17 + 2.5;
  player.pos.set(0.0, EYE, 5.2);
  yaw = yawForForward(new THREE.Vector3(0, 0, -1));
  pitch = 0;
  toast('MESS HALL — EXIT DOOR PORTRAITS');
}

function startLevel1Bridge() {
  startGame({ skipTour: true });
  score = NEED_SCORE;
  exitTarget = 1;
  exitLift = 1;
  if (exitDoorMesh) exitDoorMesh.position.y = 0.02 + 1.09 + 2.55;
  cryoComputerInspected = true;
  player.pos.set(4.6, EYE, -1.5);
  yaw = yawForForward(new THREE.Vector3(1, 0, 0));
  toast('NOSTROMO BRIDGE — PRESS E ON DOOR');
}

function startLevel1Maint() {
  startGame({ skipTour: true });
  score = NEED_SCORE;
  exitTarget = 1;
  exitLift = 1;
  if (exitDoorMesh) exitDoorMesh.position.y = 0.02 + 1.09 + 2.55;
  bridgeVisited = true;
  ashVisited = true;
  ashInterrogated = true;
  cargoDoorOpen = true;
  parkerChaseState = 'done';
  lambertChaseState = 'done';
  clearVictimCam();
  if (parkerGroup) parkerGroup.visible = true;
  if (cargoLambertDeadGroup) cargoLambertDeadGroup.visible = true;
  bayActive = true;
  baySealed = false;
  bayAlienDropped = false;
  inPowerLoader = false;
  loaderObstacle = { x0: -0.72, x1: 0.72, z0: -11.92, z1: -10.48 };
  if (loaderGroup) { loaderGroup.position.set(0.0, 0, -11.2); loaderGroup.rotation.y = Math.PI; }
  player.pos.set(0, EYE, -3.2);
  yaw = yawForForward(new THREE.Vector3(0, 0, -1));
  toast('L1-1 CARGO BAY — INSPECT PARKER');
}

function startLevel2() {
  startGame({ skipTour: true });
  if (level1Group) level1Group.visible = false;
  if (level2Group) level2Group.visible = true;
  if (elev2Group) elev2Group.visible = true;
  if (level3Group) level3Group.visible = false;
  upperActive = true;
  bayActive = false;
  survivorActive = false;
  if (survivorGroup) survivorGroup.visible = false;
  if (nostromoStars) nostromoStars.visible = true;

  bayAlienDropped = false;
  messDoorOpen = false;
  messDoorLift = 0;
  if (messDoorMesh) messDoorMesh.position.y = 1.17;
  cryoComputerInspected = false;
  cryoLogOpen = false;
  const cLog2 = document.getElementById('cryo-log-card');
  if (cLog2) cLog2.classList.remove('show');
  if (cryoCrtStandbyTex) for (const m of cryoCrtMats) { setEmissiveMap(m, cryoCrtStandbyTex); }
  if (messKaneChair) { messKaneChair.position.set(0.8, 0, 7.6); messKaneChair.rotation.set(0, Math.PI, 0); }
  if (messLambertChair) { messLambertChair.position.set(1.3, 0, 9.7); messLambertChair.rotation.set(0, 0, 0); }
  if (messDallasChair) { messDallasChair.position.set(-0.8, 0, 9.7); messDallasChair.rotation.set(0, 0, 0); }
  if (messParkerChair) { messParkerChair.position.set(-0.8, 0, 7.6); messParkerChair.rotation.set(0, Math.PI, 0); }
  if (messBrettChair) { messBrettChair.position.set(-1.95, 0, 8.65); messBrettChair.rotation.set(0, -Math.PI / 2, 0); }
  if (messAshChair) { messAshChair.position.set(1.95, 0, 8.65); messAshChair.rotation.set(0, Math.PI / 2, 0); }
  const resetCrew = [
    [messLambertGroup, 1.3, -0.36, 9.7, 0, messLamLegL, messLamLegR, messLamArmL, messLamArmR],
    [messDallasGroup, -0.8, -0.36, 9.7, 0, messDallasLegL, messDallasLegR, messDallasArmL, messDallasArmR],
    [messParkerGroup, -0.8, -0.36, 7.6, Math.PI, messParkerLegL, messParkerLegR, messParkerArmL, messParkerArmR],
    [messBrettGroup, -1.95, -0.36, 8.65, -Math.PI / 2, messBrettLegL, messBrettLegR, messBrettArmL, messBrettArmR],
    [messAshGroup, 1.95, -0.36, 8.65, Math.PI / 2, messAshLegL, messAshLegR, messAshArmL, messAshArmR]
  ];
  for (const [grp, sx, sy, sz, sry, lL, lR, aL, aR] of resetCrew) {
    if (grp) {
      grp.visible = true;
      grp.position.set(sx, sy, sz);
      grp.rotation.set(0, sry, 0);
      if (lL) lL.rotation.x = Math.PI / 2;
      if (lR) lR.rotation.x = Math.PI / 2;
      if (aL) aL.rotation.x = 0;
      if (aR) aR.rotation.x = 0;
    }
  }
  if (messKaneSitGroup) { messKaneSitGroup.visible = true; messKaneSitGroup.position.set(0.8, 0, 7.6); messKaneSitGroup.rotation.set(0, Math.PI, 0); }
  bridgeDoorOpen = false;
  bridgeDoorLift = 0;
  bridgeVisited = false;
  cargoDoorOpen = false;
  parkerChaseState = 'idle';
  parkerChaseT = 0;
  parkerTalked = false;
  parkerAmbushTriggered = false;
  parkerAmbushDelay = 0;
  lambertChaseState = 'idle';
  lambertChaseT = 0;
  lambertInspectT = 0;
  clearVictimCam();
  if (parkerWeldTorch) parkerWeldTorch.visible = false;
  if (cargoWeldLight) cargoWeldLight.intensity = 0;
  for (const sp of cargoWeldSparks) sp.mesh.visible = false;
  if (airlockDoorMesh) airlockDoorMesh.position.y = 1.1;
  if (bridgeDoorMesh) bridgeDoorMesh.position.y = 1.17;
  bridgeBabyState = 'ceiling';
  bridgeBabyT = 0;
  bridgeAttachT = 0;
  bridgeFinalScreamPlayed = false;
  dallasIdOpen = false;
  dallasInspected = false;
  const dCard2 = document.getElementById('dallas-id-card');
  if (dCard2) dCard2.classList.remove('show');
  if (bridgeBaby) { bridgeBaby.visible = false; bridgeBaby.position.set(10.95, 4.1, 2.5); bridgeBaby.rotation.set(0, 0, 0); }
  hasMessKeycard = false;
  if (messKeycardGroup) messKeycardGroup.visible = true;
  messScarePlayed = false;
  ashDoorOpen = false;
  ashDoorLift = 0;
  ashVisited = false;
  ashSceneState = 'idle';
  ashSceneT = 0;
  ashHitCount = 0;
  if (ashDoorMesh) ashDoorMesh.position.y = 1.17;
  if (ashAliveGroup) { ashAliveGroup.visible = true; ashAliveGroup.position.set(-12.0, 0, -6.3); ashAliveGroup.rotation.set(0, yawForForward(new THREE.Vector3(1, 0, 0)), 0); }
  if (ashAliveLegL) ashAliveLegL.rotation.x = 0;
  if (ashAliveLegR) ashAliveLegR.rotation.x = 0;
  if (ashAliveArmL) ashAliveArmL.rotation.x = 0;
  if (ashAliveArmR) ashAliveArmR.rotation.x = 0;
  if (ashAliveHead) ashAliveHead.visible = true;
  if (ashFlyingHead) ashFlyingHead.visible = false;
  if (sciParkerGroup) sciParkerGroup.visible = false;
  if (sciParkerHead) sciParkerHead.visible = false;
  if (sciParkerFe) sciParkerFe.visible = true;
  if (ashBodyGroup) ashBodyGroup.visible = false;
  if (ashHeadGroup) ashHeadGroup.visible = false;
  if (ashFeGroup) ashFeGroup.visible = false;
  if (ashCounterPool) ashCounterPool.visible = false;
  if (ashFloorMilk) ashFloorMilk.visible = false;
  ashInterrogated = false;
  if (ashCrtScreen && ashCrtStandbyTex) {
    setEmissiveMap(ashCrtScreen.material, ashCrtStandbyTex);
  }
  player.pos.set(0, ELEV_RISE + EYE, BAY_END + 1.4);
  yaw = yawForForward(new THREE.Vector3(0, 0, 1));
  pitch = 0;
  roll = 0;
  if (alertLoop) alertLoop.volume = 0.55;
  hydraulic();
  toast('LEVEL 2 — UPPER DECK');
}

function startLevel3() {
  startGame({ skipTour: true });
  if (level1Group) level1Group.visible = false;
  if (level2Group) level2Group.visible = false;
  if (elevGroup) elevGroup.visible = false;
  if (level3Group) level3Group.visible = true;
  upperActive = true;
  level3Active = true;
  l2JonesyState = 'follow';
  if (l2JonesyGroup) { l2JonesyGroup.visible = true; l2JonesyGroup.position.set(-17.9, LEVEL3_Y, ELEV2_Z); }
  player.pos.set(-19.15, LEVEL3_Y + EYE, ELEV2_Z);
  yaw = yawForForward(new THREE.Vector3(-1, 0, 0));
  pitch = 0;
  roll = 0;
  if (alertLoop) alertLoop.volume = 0.45;
  resetLevel3Train();
  l3AdPlayed = false;
  playL3IntercomAdOnce();
  hydraulic();
  toast('LEVEL 3 — SPACE SUBWAY STATION');
}

function startLevel4() {
  ashInterrogated = false;
  startGame({ skipTour: true });
  if (level1Group) level1Group.visible = false;
  if (level2Group) level2Group.visible = false;
  if (elevGroup) elevGroup.visible = false;
  if (level3Group) level3Group.visible = true;
  upperActive = true;
  level3Active = true;
  resetLevel3Train();
  trainState = 'arrived';
  l3TrainStep = 'arrived4';
  level4Active = true;
  l2JonesyState = 'follow';
  if (l2JonesyGroup) { l2JonesyGroup.visible = true; l2JonesyGroup.position.set(-29.8, LEVEL3_Y, -87.0); }
  trainOffsetZ = TRAIN_DEST_Z;
  if (subwayGroup) subwayGroup.position.z = TRAIN_DEST_Z;
  player.pos.set(-28.5, LEVEL3_Y + EYE, -87.0);
  yaw = yawForForward(new THREE.Vector3(1, 0, 0));
  pitch = 0;
  roll = 0;
  if (alertLoop) alertLoop.volume = 0.45;
  hydraulic();
  toast('LEVEL 4 — MU-TH-UR 6000');
}

function startLevel5() {
  startGame({ skipTour: true });
  if (level1Group) level1Group.visible = false;
  if (level2Group) level2Group.visible = false;
  if (elevGroup) elevGroup.visible = false;
  if (level3Group) level3Group.visible = true;
  upperActive = true;
  level3Active = true;
  resetLevel3Train();
  trainState = 'arrived';
  l3TrainStep = 'arrived4';
  level4Active = true;
  l4MuthurOverridden = true;
  l4SelfDestructArmed = true;
  l4SelfDestructTimer = 90.0;
  l4SelfDestructBeep = 0;
  l4SelfDestructWarnMask = 0;
  l4ExitDoorOpen = true;
  l4ExitLift = 1;
  l4BayDoorOpen = true;
  l4BayDoorLift = 1;
  hasFlamethrower = false;
  if (flamethrowerGroup) flamethrowerGroup.visible = false;
  if (flameLight) flameLight.intensity = 0;
  level5Active = true;
  l2JonesyState = 'follow';
  if (l2JonesyGroup) { l2JonesyGroup.visible = true; l2JonesyGroup.position.set(L5_DOCK_X - 2.0, LEVEL3_Y, -87.0); }
  l4MuthurDoorUnlocked = true;
  l4MuthurDoorLift = 1;
  if (l4MuthurDoorMesh) l4MuthurDoorMesh.position.y = LEVEL3_Y + 1.30 + 2.6;
  if (l4ExitDoorMesh) l4ExitDoorMesh.position.y = LEVEL3_Y + 1.18 + 2.5;
  if (l4BayDoorMesh) l4BayDoorMesh.position.y = LEVEL3_Y + 1.18 + 2.5;
  l5ShuttleOffsetX = L5_DOCK_X;
  if (narcissusGroup) { narcissusGroup.position.set(L5_DOCK_X, 0, 0); narcissusGroup.rotation.y = 0; }
  if (l4MuthurScreen && l4MuthurOverrideTex) {
    setEmissiveMap(l4MuthurScreen.material, l4MuthurOverrideTex);
  }
  player.pos.set(L5_DOCK_X - 2.5, LEVEL3_Y + EYE, -87.0);
  yaw = yawForForward(new THREE.Vector3(1, 0, 0));
  pitch = 0;
  roll = 0;
  syncShuttleShell();
  if (alertLoop) alertLoop.volume = 0.45;
  hydraulic();
  toast('LEVEL 5 — ESCAPE POD');
}

const _playBtn = document.getElementById('play'); if (_playBtn) _playBtn.addEventListener('click', startGame);
const playL1Btn = document.getElementById('play-l1');
if (playL1Btn) playL1Btn.addEventListener('click', startGame);
const playL1BridgeBtn = document.getElementById('play-l1-bridge');
if (playL1BridgeBtn) playL1BridgeBtn.addEventListener('click', startLevel1Bridge);
const playL1MaintBtn = document.getElementById('play-l1-maint');
if (playL1MaintBtn) playL1MaintBtn.addEventListener('click', startLevel1Maint);
const playMessTempBtn = document.getElementById('play-mess-temp');
if (playMessTempBtn) playMessTempBtn.addEventListener('click', startMessHallTemp);
const playL2Btn = document.getElementById('play-l2');
if (playL2Btn) playL2Btn.addEventListener('click', startLevel2);
const playL3Btn = document.getElementById('play-l3');
if (playL3Btn) playL3Btn.addEventListener('click', startLevel3);
const playL4Btn = document.getElementById('play-l4');
if (playL4Btn) playL4Btn.addEventListener('click', startLevel4);
document.getElementById('end-btn').addEventListener('click', () => location.reload());
const reportAgainBtn = document.getElementById('report-again');
if (reportAgainBtn) reportAgainBtn.addEventListener('click', () => location.reload());
const finalReportEl = document.getElementById('final-report');
if (finalReportEl) finalReportEl.addEventListener('click', (e) => {
  if (e.target.closest('#report-again')) return;
  if (finalReportOn && !finalReportSigned) skipFinalReport();
});
const endLvlBtn = document.getElementById('end-lvl-btn');
function formatSurvTime(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  const cs = Math.floor((sec * 100) % 100);
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0') + '.' + String(cs).padStart(2, '0');
}

function survVentGroundY(x, z) {
  return SURV_Y + 0.15;
}

function survVentInside(x, z) {
  const wing = survInWing(x);
  const dx = x - (wing ? survWingOrigin() : SURV_X);
  const inWestSpine = wing
    ? (dx >= -18.25 + R && dx <= -16.95 - R && z >= -11.45 + R && z <= 6.65 - R)
    : (dx >= -18.25 + R && dx <= -16.95 - R && z >= -11.45 + R && z <= -1.35 - R);
  const inEastSpine = wing
    ? (dx >= 16.95 + R && dx <= 18.25 - R && z >= -11.45 + R && z <= -7.35 - R)
    : (dx >= 16.95 + R && dx <= 18.25 - R && z >= -11.45 + R && z <= -1.35 - R);
  const inWestCross = dx >= -18.25 + R && dx <= -9.85 - R && z >= -11.45 + R && z <= -10.15 - R;
  const inEastCross = dx >= 9.85 + R && dx <= 18.25 - R && z >= -11.45 + R && z <= -10.15 - R;
  const inStub1 = !wing && dx >= -18.25 + R && dx <= -16.46 - R && z >= -2.65 + R && z <= -1.35 - R;
  const inStub2 = wing && dx >= -18.25 + R && dx <= -16.46 - R && z >= 5.35 + R && z <= 6.65 - R;
  const inStub3 = !wing && dx >= 16.46 + R && dx <= 18.25 - R && z >= -2.65 + R && z <= -1.35 - R;
  const inStub4 = wing && dx >= 16.46 + R && dx <= 18.25 - R && z >= -8.65 + R && z <= -7.35 - R;
  const inHallStubW = dx >= -11.15 + R && dx <= -9.85 - R && z >= -11.45 + R && z <= -9.95 - R;
  const inHallStubE = dx >= 9.85 + R && dx <= 11.15 - R && z >= -11.45 + R && z <= -9.95 - R;
  return inWestSpine || inEastSpine || inWestCross || inEastCross || inStub1 || inStub2 || inStub3 || inStub4 || inHallStubW || inHallStubE;
}

function survGroundY(x, z) {
  if (survInVent) return survVentGroundY(x, z);
  return SURV_Y;
}

// The corridor rectangle. Collision and door steering both use this.
function survInLink(x, z) {
  if (z < SURV_LINK_Z0 + R || z > SURV_LINK_Z1 - R) return false;
  const x0 = SURV_X + 12.0 - R;
  const x1 = survWingOrigin() - 12.0 + R;
  return x >= x0 && x <= x1;
}

// The door slab stays blocked until the shutter has risen.
function survLinkOk(x, z) {
  if (!survInLink(x, z)) return false;
  if (survStairDoorDrop > 0.72) return true;
  return x <= survLinkDoorX() - (R + 0.08);
}

function isPlayerHiddenInSurvLocker() {
  if (survInVent) return false;
  const wing = survInWing(player.pos.x);
  const dx = player.pos.x - (wing ? survWingOrigin() : SURV_X);
  if (!wing && !survLocker1Open && dx < -15.1 && player.pos.z >= 1.0 && player.pos.z <= 2.8) return true;
  if (!wing && !survLocker3Open && dx > 15.1 && player.pos.z >= 1.0 && player.pos.z <= 2.8) return true;
  if (wing && !survLocker2Open && dx > 15.1 && player.pos.z >= -4.6 && player.pos.z <= -2.8) return true;
  if (wing && !survLocker4Open && dx < -15.1 && player.pos.z >= 1.0 && player.pos.z <= 2.8) return true;
  return false;
}

function ripOpenPlayerSurvLocker() {
  const wing = survInWing(player.pos.x);
  const dx = player.pos.x - (wing ? survWingOrigin() : SURV_X);
  let rippedIdx = 0;
  if (!wing && dx < -15.1 && player.pos.z >= 1.0 && player.pos.z <= 2.8) {
    survLocker1Open = true;
    rippedIdx = 1;
  } else if (!wing && dx > 15.1 && player.pos.z >= 1.0 && player.pos.z <= 2.8) {
    survLocker3Open = true;
    rippedIdx = 3;
  } else if (wing && dx > 15.1 && player.pos.z >= -4.6 && player.pos.z <= -2.8) {
    survLocker2Open = true;
    rippedIdx = 2;
  } else if (wing && dx < -15.1 && player.pos.z >= 1.0 && player.pos.z <= 2.8) {
    survLocker4Open = true;
    rippedIdx = 4;
  }
  if (rippedIdx) {
    for (const e of survGlbLockers) {
      if (e.idx === rippedIdx) {
        e.openT = 1;
        e.ripped = true;
        e.ripT = 0;
        if (e.xenoAction && e.mixer) {
          if (e.action) e.action.stop();
          e.xenoAction.reset();
          e.xenoAction.paused = false;
          e.xenoAction.enabled = true;
          e.xenoAction.setEffectiveWeight(1);
          e.xenoAction.play();
          e.mixer.update(0.016);
        } else if (e.action && e.mixer) {
          e.action.time = e.dur;
          e.mixer.update(0);
        }
      }
    }
    survTrackerOut = false;
    document.body.classList.remove('tracker-out');
    hydraulic();
    playDoorSound();
    noiseBurst(0.36, 0.55, 180);
    blip(95, 0.24, 'sawtooth', 0.22);
    biteShake = Math.max(biteShake, 0.025);
  }
  return rippedIdx;
}

function isPlayerHiddenInSurvVent() {
  return survivorActive && survInVent;
}

function survInside(x, z) {
  if (survInVent) return survVentInside(x, z);
  if (survLinkOk(x, z)) return true;
  const inWing = survInWing(x);
  const dx = x - (inWing ? survWingOrigin() : SURV_X);
  if (!inWing) {
    const inReady = dx >= -2.2 + R && dx <= 2.2 - R && z >= 10.0 + R && z <= 14.2 - R;
    const inReadyGap = survReadyDoorLift > 0.75 && Math.abs(dx) <= 0.85 - R && z >= 7.8 && z <= 10.8;
    const onEmptyJoeCase = dx > -12.05 - R && dx < -10.92 + R && z > 6.32 - R && z < 7.68 + R;
    const inSouth = dx >= -12.0 + R && dx <= 12.0 - R && z >= 5.5 + R && z <= 8.5 - R && !onEmptyJoeCase;
    const inWest = dx >= -12.0 + R && dx <= -9.0 - R && z >= -10.0 + R && z <= 8.5 - R && !onEmptyJoeCase;
    const inEast = dx >= 9.0 + R && dx <= 12.0 - R && z >= -10.0 + R && z <= 8.5 - R;
    const inNorth = dx >= -12.0 + R && dx <= 12.0 - R && z >= -10.0 + R && z <= -7.0 - R;
    const inStoreGap = dx >= -12.6 && dx <= -11.4 && z >= -1.0 + R && z <= 1.0 - R;
    const onDesk1 = dx > -15.8 - R && dx < -14.2 + R && z > -1.3 - R && z < 0.2 + R;
    const onLocker1Box = dx > -16.5 - R && dx < -15.22 + R && z > 1.15 - R && z < 2.65 + R;
    const inStore = dx >= -16.5 + R && dx <= -12.0 - R && z >= -3.0 + R && z <= 3.0 - R && !onDesk1 && !onLocker1Box;
    const inLocker1 = ((survLocker1Open && dx <= -14.9) || (!survLocker1Open && dx < -15.1 && dx <= -15.35)) && dx >= -16.35 + R && z >= 1.3 + R && z <= 2.5 - R;
    const inSupplyGap = dx >= 11.4 && dx <= 12.6 && z >= -1.0 + R && z <= 1.0 - R;
    const onLocker3Box = dx > 15.22 - R && dx < 16.5 + R && z > 1.15 - R && z < 2.65 + R;
    const inSupply = dx >= 12.0 + R && dx <= 16.5 - R && z >= -3.0 + R && z <= 3.0 - R && !onLocker3Box;
    const inLocker3 = ((survLocker3Open && dx >= 14.9) || (!survLocker3Open && dx > 15.1 && dx >= 15.35)) && dx <= 16.35 - R && z >= 1.3 + R && z <= 2.5 - R;
    return inReady || inReadyGap || inSouth || inWest || inEast || inNorth || inStoreGap || inStore || inLocker1 || inSupplyGap || inSupply || inLocker3;
  }
  const inNorth2 = dx >= -12.0 + R && dx <= 12.0 - R && z >= -10.0 + R && z <= -7.0 - R;
  const inWest2 = dx >= -12.0 + R && dx <= -9.0 - R && z >= -10.0 + R && z <= 9.5 - R;
  const onEmptyJoeCase2 = dx > 10.92 - R && dx < 12.05 + R && z > 7.12 - R && z < 8.48 + R;
  const inEast2 = dx >= 9.0 + R && dx <= 12.0 - R && z >= -10.0 + R && z <= 9.5 - R && !onEmptyJoeCase2;
  const inSouth2 = dx >= -12.0 + R && dx <= 12.0 - R && z >= 6.5 + R && z <= 9.5 - R && !onEmptyJoeCase2;
  const inDataGap = dx >= 11.4 && dx <= 12.6 && z >= -7.0 + R && z <= -3.0 - R;
  const onDataTerm = dx > 14.45 - R && dx < 15.55 + R && z > -7.05 - R && z < -5.95 + R;
  const onLocker2Box = dx > 15.22 - R && dx < 16.5 + R && z > -4.45 - R && z < -2.95 + R;
  const inData = dx >= 12.0 + R && dx <= 16.5 - R && z >= -9.0 + R && z <= -3.0 - R && !onDataTerm && !onLocker2Box;
  const inLocker2 = ((survLocker2Open && dx >= 14.9) || (!survLocker2Open && dx > 15.1 && dx >= 15.35)) && dx <= 16.35 - R && z >= -4.3 + R && z <= -3.1 - R;
  const inGenGap = dx >= -12.6 && dx <= -11.4 && z >= 3.0 + R && z <= 5.0 - R;
  const onGen = dx > -16.1 - R && dx < -14.2 + R && z > 3.1 - R && z < 4.9 + R;
  const onDesk2 = dx > -14.0 - R && dx < -12.6 + R && z > 1.2 - R && z < 2.4 + R;
  const onLocker4Box = dx > -16.5 - R && dx < -15.22 + R && z > 1.15 - R && z < 2.65 + R;
  const inGen = dx >= -16.5 + R && dx <= -12.0 - R && z >= 1.0 + R && z <= 7.0 - R && !onGen && !onDesk2 && !onLocker4Box;
  const inLocker4 = ((survLocker4Open && dx <= -14.9) || (!survLocker4Open && dx < -15.1 && dx <= -15.35)) && dx >= -16.35 + R && z >= 1.3 + R && z <= 2.5 - R;
  const inElevGap = survElevDoorOpen > 0.75 && Math.abs(dx) <= 1.0 - R && z >= 8.8 && z <= 10.2;
  const inElev = survElevDoorOpen > 0.75 && Math.abs(dx) <= 1.4 - R && z >= 9.6 + R && z <= 12.6 - R;
  const inFlashGap = survFlashGateOpen > 0.75 && dx >= 5.0 + R && dx <= 7.0 - R && z >= 8.8 && z <= 10.1;
  const inFlashNiche = survFlashGateOpen > 0.75 && dx >= 4.8 + R && dx <= 7.2 - R && z >= 9.5 + R && z <= 11.4 - R;
  return inNorth2 || inWest2 || inEast2 || inSouth2 || inDataGap || inData || inLocker2 || inGenGap || inGen || inLocker4 || inElevGap || inElev || inFlashGap || inFlashNiche;
}

function buildSurvivorBasement() {
  const sx = SURV_X;
  const y1 = SURV_Y;
  const y2 = SURV_Y2;
  const h = 3.2;
  const flMat = repeatedMat(sharedFloorTex, 6, 6, 0.84, 0.18);
  const wlMat = repeatedMat(sharedIndWallTex, 5, 2, 0.76, 0.34);
  const clMat = repeatedMat(sharedCeilTex, 6, 6, 0.88, 0.08);
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x1e242b, metalness: 0.7, roughness: 0.35 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd0d8e0, metalness: 0.88, roughness: 0.2 });
  const cardMat = new THREE.MeshStandardMaterial({ color: 0x4ef0ff, emissive: 0x20a8cc, emissiveIntensity: 1.0, roughness: 0.25 });

  // Ready Room (z in [10.0, 14.2], dx in [-2.2, 2.2])
  box(4.4, 0.2, 4.2, sx, y1 - 0.1, 12.1, flMat, false);
  box(4.4, 0.16, 4.2, sx, y1 + h + 0.08, 12.1, clMat, false);
  box(4.4, h, 0.18, sx, y1 + h / 2, 14.2 + 0.09, wlMat, false);
  box(0.18, h, 4.2, sx - 2.2 - 0.09, y1 + h / 2, 12.1, wlMat, false);
  box(0.18, h, 4.2, sx + 2.2 + 0.09, y1 + h / 2, 12.1, wlMat, false);
  box(1.35, h, 0.18, sx - 1.525, y1 + h / 2, 10.0, wlMat, false);
  box(1.35, h, 0.18, sx + 1.525, y1 + h / 2, 10.0, wlMat, false);
  box(1.7, h - 2.4, 0.18, sx, y1 + 2.4 + (h - 2.4) / 2, 10.0, wlMat, false);
  const survIndDoorMat = new THREE.MeshStandardMaterial({ color: 0x262925, metalness: 0.62, roughness: 0.44 });
  survReadyDoorMesh = box(1.66, 2.38, 0.1, sx, y1 + 1.19, 9.96, survIndDoorMat, true);
  survReadyDoorMesh.userData.kind = 'survReadyDoor';
  interactables.push(survReadyDoorMesh);
  dressNostromoDoor(survReadyDoorMesh, 1.66, 2.38, 0.1, { axis: 'z', icons: ['bulkhead', 'lifeSupport', 'hazard'], led: 'amber' });
  const rLight = new THREE.PointLight(0x9effc8, 1.3, 8, 1.6);
  rLight.position.set(sx, y1 + 2.6, 12.1);
  addObj(rLight);
  addFramedPoster(sx, y1 + 1.85, 14.12, Math.PI, 'SURVIVOR MODE', 'THE BASEMENT // RESTART POWER', '#ff4d3a');

  // West Storage Room Flamethrower pickup (floating, 100% fuel — guarded by security grid)
  survFlamePickup = new THREE.Group();
  survFlamePickup.position.set(sx - 13.6, y1 + 0.85, -2.15);
  survFlamePickup.rotation.y = Math.PI * 0.35;
  addObj(survFlamePickup);
  const ftBody = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.62), new THREE.MeshStandardMaterial({ color: 0x3b4432, metalness: 0.55, roughness: 0.42 }));
  const ftTank = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.34, 12), new THREE.MeshStandardMaterial({ color: 0xd99220, emissive: 0xff9a20, emissiveIntensity: 0.45, metalness: 0.45, roughness: 0.35 }));
  ftTank.rotation.x = Math.PI / 2;
  ftTank.position.set(0, -0.1, -0.05);
  const sftBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffb84d, emissive: 0xffa020, emissiveIntensity: 1.5 }));
  sftBeacon.position.set(0, 0.24, 0);
  const sftRing = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.36, 24), new THREE.MeshBasicMaterial({ color: 0xffa82a, transparent: true, opacity: 0.75, side: THREE.DoubleSide }));
  sftRing.rotation.x = -Math.PI / 2;
  sftRing.position.set(0, -0.04, 0);
  const sftLight = new THREE.PointLight(0xffa838, 1.5, 4.5, 1.8);
  sftLight.position.set(0, 0.28, 0);
  for (const part of [ftBody, ftTank]) part.userData.isProcFlame = true;
  survFlamePickup.userData.halo = { ring: sftRing, beacon: sftBeacon, light: sftLight, baseY: y1 + 0.85, phase: 0 };
  survFlamePickup.add(ftBody, ftTank, sftBeacon, sftRing, sftLight);
  attachGlbFlamethrower(survFlamePickup, { targetLength: 1.05 });
  const sftHit = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
  sftHit.layers.set(1);
  sftHit.userData.kind = 'survFlame';
  survFlamePickup.add(sftHit);
  interactables.push(sftHit);

  // Ready Room Motion Tracker pickup (floating)
  survTrackerPickup = new THREE.Group();
  survTrackerPickup.position.set(sx + 1.2, y1 + 0.85, 12.4);
  survTrackerPickup.rotation.y = -0.4;
  addObj(survTrackerPickup);
  const mtBody = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.26, 0.08), new THREE.MeshStandardMaterial({ color: 0x383e36, metalness: 0.45, roughness: 0.55 }));
  const mtBezel = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.19, 0.02), new THREE.MeshStandardMaterial({ color: 0x16191c, metalness: 0.65, roughness: 0.4 }));
  mtBezel.position.set(0, 0.02, -0.038);
  const mtScr = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.16), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x39ff88, emissiveIntensity: 1.35, side: THREE.DoubleSide }));
  mtScr.position.set(0, 0.02, -0.05);
  const mtGrip = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.06), new THREE.MeshStandardMaterial({ color: 0x141618, roughness: 0.85 }));
  mtGrip.position.set(0, -0.18, 0.01);
  const mtAnt = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.08, 8), trimMat);
  mtAnt.position.set(0.07, 0.17, 0);
  const smtBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshStandardMaterial({ color: 0x39ff88, emissive: 0x39ff88, emissiveIntensity: 1.5 }));
  smtBeacon.position.set(0, 0.28, 0);
  const smtRing = new THREE.Mesh(new THREE.RingGeometry(0.24, 0.32, 24), new THREE.MeshBasicMaterial({ color: 0x39ff88, transparent: true, opacity: 0.75, side: THREE.DoubleSide }));
  smtRing.rotation.x = -Math.PI / 2;
  smtRing.position.set(0, -0.06, 0);
  const smtLight = new THREE.PointLight(0x39ff88, 1.5, 4.5, 1.8);
  smtLight.position.set(0, 0.28, 0);
  for (const part of [mtBody, mtBezel, mtScr, mtGrip, mtAnt]) part.userData.isProcTracker = true;
  survTrackerPickup.userData.halo = { ring: smtRing, beacon: smtBeacon, light: smtLight, baseY: y1 + 0.85, phase: 2.1 };
  survTrackerPickup.add(mtBody, mtBezel, mtScr, mtGrip, mtAnt, smtBeacon, smtRing, smtLight);
  attachGlbTracker(survTrackerPickup, {
    targetHeight: 0.44,
    yaw: Math.PI,
    screenMat: new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x39ff88, emissiveIntensity: 1.35, roughness: 0.25, side: THREE.DoubleSide })
  });
  const smtHit = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
  smtHit.layers.set(1);
  smtHit.userData.kind = 'survTracker';
  survTrackerPickup.add(smtHit);
  interactables.push(smtHit);

  // Lower Floor Loop Corridors
  box(24.0, 0.2, 3.0, sx, y1 - 0.1, 7.0, flMat, false);
  box(24.0, 0.2, 3.0, sx, y1 - 0.1, -8.5, flMat, false);
  box(3.0, 0.2, 18.5, sx - 10.5, y1 - 0.1, -0.75, flMat, false);
  box(3.0, 0.2, 18.5, sx + 10.5, y1 - 0.1, -0.75, flMat, false);
  box(24.0, 0.16, 3.0, sx, y1 + h + 0.08, 7.0, clMat, false);
  box(24.0, 0.16, 3.0, sx, y1 + h + 0.08, -8.5, clMat, false);
  box(10.0, 0.16, 12.5, sx - 7.0, y1 + h + 0.08, -0.75, clMat, false);
  box(10.0, 0.16, 12.5, sx + 7.0, y1 + h + 0.08, -0.75, clMat, false);
  // Outer & inner walls of Lower Floor
  function addNorthVentWall(yBase) {
    const wz = -10.0 - 0.09;
    // Segments between sx - 12.0, vent W (sx - 10.5 ± 0.6), vent E (sx + 10.5 ± 0.6), sx + 12.0
    box(0.9, h, 0.18, sx - 11.55, yBase + h / 2, wz, wlMat, false);
    box(19.8, h, 0.18, sx, yBase + h / 2, wz, wlMat, false);
    box(0.9, h, 0.18, sx + 11.55, yBase + h / 2, wz, wlMat, false);
    for (const vx of [sx - 10.5, sx + 10.5]) {
      box(1.2, 0.10, 0.18, vx, yBase + 0.05, wz, wlMat, false);
      box(1.2, h - 1.26, 0.18, vx, yBase + 1.26 + (h - 1.26) / 2, wz, wlMat, false);
    }
  }
  addNorthVentWall(y1);
  box(10.2, h, 0.18, sx - 6.9, y1 + h / 2, 8.5 + 0.09, wlMat, false);
  box(10.2, h, 0.18, sx + 6.9, y1 + h / 2, 8.5 + 0.09, wlMat, false);
  // East hall wall, split so the wing corridor can leave at z 7.22–8.50.
  box(0.18, h, 6.22, sx + 12.0 + 0.09, y1 + h / 2, 4.11, wlMat, false);
  box(0.18, h, 9.0, sx + 12.0 + 0.09, y1 + h / 2, -5.5, wlMat, false);
  box(0.18, h - 2.4, 2.0, sx + 12.0 + 0.09, y1 + 2.4 + (h - 2.4) / 2, 0, wlMat, false);
  box(0.18, h, 7.5, sx - 12.0 - 0.09, y1 + h / 2, 4.75, wlMat, false);
  box(0.18, h, 7.0, sx - 12.0 - 0.09, y1 + h / 2, -4.5, wlMat, false);
  // Inner core walls
  box(18.0, h, 0.18, sx, y1 + h / 2, -7.0, wlMat, false);
  box(7.0, h, 0.18, sx - 5.5, y1 + h / 2, 5.5, wlMat, false);
  box(7.0, h, 0.18, sx + 5.5, y1 + h / 2, 5.5, wlMat, false);
  box(0.18, h, 12.5, sx - 9.0, y1 + h / 2, -0.75, wlMat, false);
  box(0.18, h, 12.5, sx + 9.0, y1 + h / 2, -0.75, wlMat, false);
  // Seal the old stair mouth. The core stays empty.
  box(4.0, h, 0.18, sx, y1 + h / 2, 5.5, wlMat, false);

  // West Storage Room (Lower Floor: dx in [-16.5, -12.0], z in [-3.0, 3.0]) -> Crew Card #1 + Locker #1
  box(4.5, 0.2, 6.0, sx - 14.25, y1 - 0.1, 0, flMat, false);
  box(4.5, 0.16, 6.0, sx - 14.25, y1 + h + 0.08, 0, clMat, false);
  function addVentWallZ(wx, yBase, zCenter, zVent) {
    const zMin = zCenter - 3.0, zMax = zCenter + 3.0;
    const vMin = zVent - 0.6, vMax = zVent + 0.6;
    if (vMin > zMin + 0.01) box(0.18, h, vMin - zMin, wx, yBase + h / 2, (zMin + vMin) / 2, wlMat, false);
    if (vMax < zMax - 0.01) box(0.18, h, zMax - vMax, wx, yBase + h / 2, (vMax + zMax) / 2, wlMat, false);
    box(0.18, 0.10, 1.2, wx, yBase + 0.05, zVent, wlMat, false);
    box(0.18, h - 1.26, 1.2, wx, yBase + 1.26 + (h - 1.26) / 2, zVent, wlMat, false);
  }
  addVentWallZ(sx - 16.5 - 0.09, y1, 0, -2.0);
  box(4.5, h, 0.18, sx - 14.25, y1 + h / 2, -3.0 - 0.09, wlMat, false);
  box(4.5, h, 0.18, sx - 14.25, y1 + h / 2, 3.0 + 0.09, wlMat, false);
  box(1.4, 0.76, 1.1, sx - 15.0, y1 + 0.38, -0.55, trimMat, true);
  survCard1Group = new THREE.Group();
  survCard1Group.position.set(sx - 14.8, y1 + 0.76, -0.55);
  addObj(survCard1Group);
  const c1Bird = createDrinkingBird(sx - 14.8, y1 + 0.76, -0.55, Math.PI / 2);
  c1Bird.parent.remove(c1Bird);
  c1Bird.position.set(0, 0, 0);
  c1Bird.scale.setScalar(2.4);
  survCard1Group.add(c1Bird);
  const c1Hit = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.95), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
  c1Hit.position.set(0, 0.42, 0);
  c1Hit.layers.set(1);
  c1Hit.userData.kind = 'survCard1';
  survCard1Group.add(c1Hit);
  interactables.push(c1Hit);
  // Alien: Isolation GLB Hiding Locker helper
  function makeSurvGlbLocker(x, y, z, rotY, kind, idx) {
    const root = new THREE.Group();
    root.position.set(x, y, z);
    root.rotation.y = rotY;
    addObj(root);
    const frontSign = rotY > 0 ? 1 : -1;
    const hit = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.2, 1.2), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
    hit.position.set(x + frontSign * 0.56, y + 1.1, z);
    hit.layers.set(1);
    hit.userData.kind = kind;
    addObj(hit);
    interactables.push(hit);
    const entry = { root, mixer: null, action: null, xenoAction: null, xenoDur: 1.25, ripped: false, ripT: 0, dur: 1.25, openT: 0, idx };
    survGlbLockers.push(entry);
    function attachLocker(buf) {
      if (!glbLockerShared) glbLockerShared = {};
      const lockerScene = parseGLBToGroup(buf, glbLockerShared);
      lockerScene.traverse((ch) => {
        if (ch.isMesh) {
          ch.castShadow = false;
          if (ch.material) {
            const mats = Array.isArray(ch.material) ? ch.material : [ch.material];
            for (const m of mats) {
              if (m.metalness > 0.45) m.metalness = 0.45;
            }
          }
        }
      });
      lockerScene.scale.set(1.32, 1.06, 1.32);
      root.add(lockerScene);
      const clips = lockerScene.userData.animations || [];
      const getIn = clips.find((c) => c.name.toLowerCase().includes('getin')) || clips[0];
      const xenoClip = clips.find((c) => c.name.toLowerCase().includes('xenoopen'));
      if (getIn) {
        entry.mixer = new THREE.AnimationMixer(lockerScene);
        entry.action = entry.mixer.clipAction(getIn);
        entry.action.setLoop(THREE.LoopOnce);
        entry.action.clampWhenFinished = true;
        entry.action.play();
        entry.action.paused = true;
        entry.dur = 0.625;
        entry.action.time = 0;
        entry.mixer.update(0);
      }
      if (xenoClip) {
        if (!entry.mixer) entry.mixer = new THREE.AnimationMixer(lockerScene);
        entry.xenoAction = entry.mixer.clipAction(xenoClip);
        entry.xenoAction.setLoop(THREE.LoopOnce);
        entry.xenoAction.clampWhenFinished = true;
        entry.xenoDur = xenoClip.duration || 1.0;
      }
    }
    if (glbLockerBuffer) {
      attachLocker(glbLockerBuffer);
    } else {
      if (!glbLockerLoading) {
        glbLockerLoading = true;
        loadGlbLockerBuffer()
          .then((buf) => {
            glbLockerLoading = false;
            for (const e of survGlbLockers) {
              if (!e.mixer && e.attach) e.attach(buf);
            }
          })
          .catch((err) => {
            glbLockerLoading = false;
            console.warn('Could not load alien_isolation_locker.glb:', err);
          });
      }
      entry.attach = attachLocker;
    }
    return null;
  }
  survLocker1Door = makeSurvGlbLocker(sx - 15.88, y1, 1.9, Math.PI / 2, 'survLocker1', 1);
  const lk1Btn = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.08), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x4ef0ff, emissiveIntensity: 1.3 }));
  lk1Btn.position.set(sx - 15.55, y1 + 1.35, 2.52);
  addObj(lk1Btn);
  const lk1InHit = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 0.4), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
  lk1InHit.position.set(sx - 15.55, y1 + 1.35, 2.45);
  lk1InHit.layers.set(1);
  lk1InHit.userData.kind = 'survLocker1';
  addObj(lk1InHit);
  interactables.push(lk1InHit);

  // East Supply Room (Lower Floor: dx in [12.0, 16.5], z in [-3.0, 3.0]) -> Stun Baton + Vented Locker #3
  box(4.5, 0.2, 6.0, sx + 14.25, y1 - 0.1, 0, flMat, false);
  box(4.5, 0.16, 6.0, sx + 14.25, y1 + h + 0.08, 0, clMat, false);
  addVentWallZ(sx + 16.5 + 0.09, y1, 0, -2.0);
  box(4.5, h, 0.18, sx + 14.25, y1 + h / 2, -3.0 - 0.09, wlMat, false);
  box(4.5, h, 0.18, sx + 14.25, y1 + h / 2, 3.0 + 0.09, wlMat, false);
  survStunPickup = new THREE.Group();
  survStunPickup.position.set(sx + 14.8, y1 + 0.80, -0.55);
  survStunPickup.rotation.y = -0.35;
  addObj(survStunPickup);
  const sbGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.18, 10), new THREE.MeshStandardMaterial({ color: 0x181b1f, roughness: 0.78 }));
  sbGrip.rotation.z = Math.PI / 2;
  const sbCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.05, 10), new THREE.MeshStandardMaterial({ color: 0xd95a1e, roughness: 0.42 }));
  sbCollar.rotation.z = Math.PI / 2; sbCollar.position.set(-0.11, 0, 0);
  const sbShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.28, 10), chromeMat);
  sbShaft.rotation.z = Math.PI / 2; sbShaft.position.set(-0.27, 0, 0);
  const sbTip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.024, 0.04), new THREE.MeshStandardMaterial({ color: 0x4ef0ff, emissive: 0x4ef0ff, emissiveIntensity: 1.5 }));
  sbTip.position.set(-0.43, 0, 0);
  const sstBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshStandardMaterial({ color: 0x4ef0ff, emissive: 0x4ef0ff, emissiveIntensity: 1.5 }));
  sstBeacon.position.set(-0.18, 0.24, 0);
  const sstRing = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.36, 24), new THREE.MeshBasicMaterial({ color: 0x4ef0ff, transparent: true, opacity: 0.75, side: THREE.DoubleSide }));
  sstRing.rotation.x = -Math.PI / 2;
  sstRing.position.set(-0.18, -0.02, 0);
  const sstLight = new THREE.PointLight(0x4ef0ff, 1.5, 4.5, 1.8);
  sstLight.position.set(-0.18, 0.28, 0);
  survStunPickup.userData.halo = { ring: sstRing, beacon: sstBeacon, light: sstLight, baseY: y1 + 0.80, phase: 1.2 };
  survStunPickup.add(sbGrip, sbCollar, sbShaft, sbTip, sstBeacon, sstRing, sstLight);
  const sbHit = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.6, 0.8), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
  sbHit.layers.set(1); sbHit.userData.kind = 'survStun';
  survStunPickup.add(sbHit); interactables.push(sbHit);
  const supLight = new THREE.PointLight(0x9eeeff, 1.15, 8, 1.6);
  supLight.position.set(sx + 14.2, y1 + 2.6, 0);
  addObj(supLight);
  box(0.68, 0.76, 0.52, sx + 13.3, y1 + 0.38, -2.45, trimMat, true);
  survCard3Group = new THREE.Group();
  survCard3Group.position.set(sx + 13.3, y1 + 0.76, -2.45);
  addObj(survCard3Group);
  const c3Lamp = createLavaLamp(sx + 13.3, y1 + 0.76, -2.45);
  c3Lamp.parent.remove(c3Lamp);
  c3Lamp.position.set(0, 0, 0);
  c3Lamp.scale.setScalar(2.0);
  survCard3Group.add(c3Lamp);
  const c3Hit = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.05, 0.85), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
  c3Hit.position.set(0, 0.48, 0);
  c3Hit.layers.set(1);
  c3Hit.userData.kind = 'survCard3';
  survCard3Group.add(c3Hit);
  interactables.push(c3Hit);
  // Hiding Locker #3 (Supply Room)
  survLocker3Door = makeSurvGlbLocker(sx + 15.88, y1, 1.9, -Math.PI / 2, 'survLocker3', 3);
  const lk3Btn = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.08), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x4ef0ff, emissiveIntensity: 1.3 }));
  lk3Btn.position.set(sx + 15.55, y1 + 1.35, 2.52);
  addObj(lk3Btn);
  const lk3InHit = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 0.4), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
  lk3InHit.position.set(sx + 15.55, y1 + 1.35, 2.45);
  lk3InHit.layers.set(1); lk3InHit.userData.kind = 'survLocker3';
  addObj(lk3InHit); interactables.push(lk3InHit);

  // Seegson Working Joe (Lower Floor patrol — articulated procedural android)
  const survJoeBuilt = buildWorkingJoeUnit();
  survJoeGroup = survJoeBuilt.root;
  survJoeGroup.position.set(sx + 10.5, y1, -8.5);
  survJoeGroup.visible = false;
  addObj(survJoeGroup);
  survJoeLeftLeg = survJoeBuilt.leftLeg;
  survJoeRightLeg = survJoeBuilt.rightLeg;
  survJoeLeftArm = survJoeBuilt.leftArm;
  survJoeRightArm = survJoeBuilt.rightArm;
  survJoeLeftEye = survJoeBuilt.leftEye;
  survJoeRightEye = survJoeBuilt.rightEye;

  // Second Working Joe patrolling the Upper Floor (y2)
  survJoe2Group = survJoeGroup.clone(true);
  survJoe2Group.position.set(sx + SURV_WING_X + 10.5, y1, 8.0);
  survJoe2Group.visible = false;
  survJoe2Group.traverse((o) => {
    if (o.name === 'joeLL') survJoe2LeftLeg = o;
    else if (o.name === 'joeRL') survJoe2RightLeg = o;
    else if (o.name === 'joeLA') survJoe2LeftArm = o;
    else if (o.name === 'joeRA') survJoe2RightArm = o;
    else if (o.name === 'joeLE') { o.material = o.material.clone(); survJoe2LeftEye = o; }
    else if (o.name === 'joeRE') { o.material = o.material.clone(); survJoe2RightEye = o; }
  });
  addObj(survJoe2Group);

  // Duplicate test enemy disabled (survAlien now uses alien_isolation_xenomorph_rig.glb)
  survSkelGroup = null;

  // Empty open Working Joe glass case at the end of the left hall facing the Ready Room exit
  const ejx = sx - 11.48, ejz = 7.0;
  const ejCaseMat = new THREE.MeshStandardMaterial({ color: 0x1c232b, metalness: 0.72, roughness: 0.34 });
  const ejGlassMat = new THREE.MeshStandardMaterial({
    color: 0x8be4ff, transparent: true, opacity: 0.24, roughness: 0.08, metalness: 0.2, side: THREE.DoubleSide, depthWrite: false
  });
  box(1.04, 0.22, 1.24, ejx, y1 + 0.11, ejz, ejCaseMat, true);
  box(1.04, 0.24, 1.24, ejx, y1 + 2.38, ejz, ejCaseMat, true);
  box(0.08, 2.04, 1.16, ejx - 0.46, y1 + 1.24, ejz, ejCaseMat, true);
  for (const ex of [-0.46, 0.46]) {
    for (const ez of [-0.56, 0.56]) box(0.08, 2.04, 0.08, ejx + ex, y1 + 1.24, ejz + ez, ejCaseMat, true);
  }
  for (const ez of [-0.56, 0.56]) {
    const sideG = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 2.02), ejGlassMat);
    sideG.position.set(ejx, y1 + 1.24, ejz + ez);
    addObj(sideG);
  }
  // Front glass door slid open (unit escaped/missing)
  const ejOpenDoor = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.48), ejGlassMat);
  ejOpenDoor.rotation.y = Math.PI / 2;
  ejOpenDoor.position.set(ejx + 0.46, y1 + 2.04, ejz);
  addObj(ejOpenDoor);
  const ejLed = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.18), new THREE.MeshStandardMaterial({ color: 0x1a0808, emissive: 0xff3b28, emissiveIntensity: 1.6 }));
  ejLed.position.set(ejx + 0.53, y1 + 2.38, ejz);
  addObj(ejLed);
  const ejPlaqueTex = makeCanvas(256, 96, (g, w, ph) => {
    g.fillStyle = '#0c141c'; g.fillRect(0, 0, w, ph);
    g.strokeStyle = '#ff5248'; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, ph - 12);
    g.fillStyle = '#ffd27a'; g.font = '700 20px ui-monospace, monospace'; g.fillText('WORKING JOE: EMPTY', 14, 36);
    g.fillStyle = '#ff7b6b'; g.font = '600 18px ui-monospace, monospace'; g.fillText('[E] INSPECT CASE', 14, 70);
  });
  const ejPlaque = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.17),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: ejPlaqueTex, emissiveIntensity: 1.05 })
  );
  ejPlaque.position.set(ejx + 0.525, y1 + 1.15, ejz + 0.32);
  ejPlaque.rotation.y = Math.PI / 2;
  addObj(ejPlaque);
  const ejLight = new THREE.PointLight(0xff4a2a, 0.85, 5.5, 1.8);
  ejLight.position.set(ejx + 0.15, y1 + 2.1, ejz);
  addObj(ejLight);
  const ejHit = new THREE.Mesh(new THREE.BoxGeometry(1.25, 2.3, 1.35), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
  ejHit.position.set(ejx, y1 + 1.15, ejz);
  ejHit.layers.set(1);
  ejHit.userData.kind = 'survEmptyJoeCase';
  addObj(ejHit);
  interactables.push(ejHit);

  // Empty Working Joe case in the generator wing (authored at y2, dropped onto this floor).
  survBeginWingBuild();
  const ej2x = sx + 11.48, ej2z = 7.8;
  box(1.04, 0.22, 1.24, ej2x, y2 + 0.11, ej2z, ejCaseMat, true);
  box(1.04, 0.24, 1.24, ej2x, y2 + 2.38, ej2z, ejCaseMat, true);
  box(0.08, 2.04, 1.16, ej2x + 0.46, y2 + 1.24, ej2z, ejCaseMat, true);
  for (const ex of [-0.46, 0.46]) {
    for (const ez of [-0.56, 0.56]) box(0.08, 2.04, 0.08, ej2x + ex, y2 + 1.24, ej2z + ez, ejCaseMat, true);
  }
  for (const ez of [-0.56, 0.56]) {
    const sideG2 = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 2.02), ejGlassMat);
    sideG2.position.set(ej2x, y2 + 1.24, ej2z + ez);
    addObj(sideG2);
  }
  const ej2OpenDoor = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.48), ejGlassMat);
  ej2OpenDoor.rotation.y = -Math.PI / 2;
  ej2OpenDoor.position.set(ej2x - 0.46, y2 + 2.04, ej2z);
  addObj(ej2OpenDoor);
  const ej2Led = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.18), new THREE.MeshStandardMaterial({ color: 0x1a0808, emissive: 0xff3b28, emissiveIntensity: 1.6 }));
  ej2Led.position.set(ej2x - 0.53, y2 + 2.38, ej2z);
  addObj(ej2Led);
  const ej2Plaque = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.17),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: ejPlaqueTex, emissiveIntensity: 1.05 })
  );
  ej2Plaque.position.set(ej2x - 0.525, y2 + 1.15, ej2z - 0.32);
  ej2Plaque.rotation.y = -Math.PI / 2;
  addObj(ej2Plaque);
  const ej2Light = new THREE.PointLight(0xff4a2a, 0.85, 5.5, 1.8);
  ej2Light.position.set(ej2x - 0.15, y2 + 2.1, ej2z);
  addObj(ej2Light);
  const ej2Hit = new THREE.Mesh(new THREE.BoxGeometry(1.25, 2.3, 1.35), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
  ej2Hit.position.set(ej2x, y2 + 1.15, ej2z);
  ej2Hit.layers.set(1);
  ej2Hit.userData.kind = 'survEmptyJoeCase';
  addObj(ej2Hit);
  interactables.push(ej2Hit);
  survEndWingBuild();

  // Faint amber glow clue leaking through the wing locker where the second Working Joe is hiding
  survJoe2AmbushLight = new THREE.PointLight(0xff9922, 0.65, 3.4, 1.8);
  survJoe2AmbushLight.visible = false;
  addObj(survJoe2AmbushLight);

  // The old stair slot is walled off. The generator wing is reached through the east corridor.

  // tomorrow-together.png on the hall wall the ready room faces. The wall's south
  // face is z=5.59; the frame sits flush on it and the plane faces +Z toward the door.
  const survTTTex = new THREE.TextureLoader().load('assets/art/tomorrow-together.jpg');
  survTTTex.colorSpace = THREE.SRGBColorSpace;
  survTTTex.anisotropy = 2;
  const survTTFrame = new THREE.Mesh(
    new THREE.BoxGeometry(1.43, 1.79, 0.04),
    new THREE.MeshStandardMaterial({ color: 0x1a1e22, metalness: 0.6, roughness: 0.4 })
  );
  survTTFrame.position.set(sx, y1 + 1.85, 5.61);
  addObj(survTTFrame);
  const survTTPoster = new THREE.Mesh(
    new THREE.PlaneGeometry(1.35, 1.71),
    new THREE.MeshStandardMaterial({
      map: survTTTex,
      emissive: 0xffffff,
      emissiveMap: survTTTex,
      emissiveIntensity: 0.28,
      roughness: 0.6
    })
  );
  survTTPoster.position.set(sx, y1 + 1.85, 5.635);
  addObj(survTTPoster);

  // Framed Seegson/hazard posters on solid hall walls. The corridor mouths
  // (z 7.22–8.50) used to be the ends of these halls, so those two frames moved north of the opening.
  const survHallFrameMat = new THREE.MeshStandardMaterial({ color: 0x1a1e22, metalness: 0.6, roughness: 0.4 });
  const survHallPosters = [
    { file: 'assets/art/keep-vigilant.jpg', x: sx + 11.98, y: y1 + 1.85, z: 4.7,   rotY: -Math.PI / 2, w: 1.05, h: 1.50, ox: -0.025, oz: 0 },
    { file: 'assets/art/seegson-man.jpg',   x: sx - 11.98, y: y2 + 1.85, z: 6.11,  rotY:  Math.PI / 2, w: 1.02, h: 1.50, ox:  0.025, oz: 0 },
    { file: 'assets/art/stay-focused.jpg',  x: sx,         y: y1 + 1.85, z: -9.98, rotY:  0,           w: 1.05, h: 1.50, ox:  0,     oz: 0.025 },
    { file: 'assets/art/you-always-know-a-working-joe.jpg', x: sx + 11.98, y: y1 + 1.85, z: -4.5, rotY: -Math.PI / 2, w: 1.17, h: 1.50, ox: -0.025, oz: 0 },
    { file: 'assets/art/joe-looking-for-a-part.jpg',        x: sx - 11.98, y: y1 + 1.85, z: -4.5, rotY:  Math.PI / 2, w: 1.17, h: 1.50, ox:  0.025, oz: 0 },
    { file: 'assets/art/joes-built-not-created.jpg',        x: sx + 11.98, y: y2 + 1.85, z:  2.0, rotY: -Math.PI / 2, w: 1.10, h: 1.50, ox: -0.025, oz: 0 }
  ];
  for (const hp of survHallPosters) {
    const tex = new THREE.TextureLoader().load(hp.file);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 2;
    const isXWall = Math.abs(hp.rotY) > 1.0 && Math.abs(hp.rotY) < 2.0;
    const frGeo = isXWall ? new THREE.BoxGeometry(0.04, hp.h + 0.08, hp.w + 0.08) : new THREE.BoxGeometry(hp.w + 0.08, hp.h + 0.08, 0.04);
    const fr = new THREE.Mesh(frGeo, survHallFrameMat);
    fr.position.set(hp.x, hp.y, hp.z);
    const wingPoster = hp.y > y1 + 3;
    if (wingPoster) survBeginWingBuild();
    addObj(fr);
    const pl = new THREE.Mesh(
      new THREE.PlaneGeometry(hp.w, hp.h),
      new THREE.MeshStandardMaterial({
        map: tex,
        emissive: 0xffffff,
        emissiveMap: tex,
        emissiveIntensity: 0.28,
        roughness: 0.6
      })
    );
    pl.position.set(hp.x + hp.ox, hp.y, hp.z + hp.oz);
    pl.rotation.y = hp.rotY;
    addObj(pl);
    if (wingPoster) survEndWingBuild();
  }
  // Corridor from the east hall into the generator wing. Door starts shut.
  const linkZ = (SURV_LINK_Z0 + SURV_LINK_Z1) * 0.5;
  const linkD = SURV_LINK_Z1 - SURV_LINK_Z0;
  const linkX0 = sx + 12.18;
  const linkX1 = sx + SURV_WING_X - 12.18;
  const linkLen = linkX1 - linkX0;
  box(linkLen + 1.2, 0.2, linkD, sx + SURV_WING_X * 0.5, y1 - 0.1, linkZ, flMat, false);
  box(linkLen + 1.2, 0.16, linkD, sx + SURV_WING_X * 0.5, y1 + h + 0.08, linkZ, clMat, false);
  const northLen = (sx + SURV_WING_X - 16.55) - linkX0;
  box(northLen, h, 0.18, linkX0 + northLen / 2, y1 + h / 2, SURV_LINK_Z0 - 0.09, wlMat, false);
  box(linkLen, h, 0.18, sx + SURV_WING_X * 0.5, y1 + h / 2, 8.59, wlMat, false);
  const doorX = survLinkDoorX();
  survStairDoorMesh = box(linkD + 0.12, h, 0.12, doorX, y1 + h / 2, linkZ, survIndDoorMat, true);
  survStairDoorMesh.rotation.y = Math.PI / 2;
  dressNostromoDoor(survStairDoorMesh, linkD + 0.12, h, 0.12, { axis: 'z', icons: ['bulkhead', 'hazard', 'nonPressurized'], led: 'red' });
  const padX = doorX - 1.35;
  box(0.28, 1.15, 0.22, padX, y1 + 0.58, SURV_LINK_Z0 + 0.16, trimMat, true);
  survLockdownLight = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshStandardMaterial({ color: 0x220000, emissive: 0xff2a20, emissiveIntensity: 1.5 }));
  survLockdownLight.position.set(padX, y1 + 1.22, SURV_LINK_Z0 + 0.28);
  addObj(survLockdownLight);
  const lkHit = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.3, 0.7), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
  lkHit.position.set(padX, y1 + 1.0, SURV_LINK_Z0 + 0.42);
  lkHit.layers.set(1);
  lkHit.userData.kind = 'survLockdown';
  addObj(lkHit);
  interactables.push(lkHit);

  // Generator wing, authored at y2 and shifted onto this floor by survBuildOff*.
  survBeginWingBuild();
  box(24.0, 0.2, 3.0, sx, y2 - 0.1, -8.5, flMat, false);
  box(24.0, 0.2, 3.0, sx, y2 - 0.1, 8.0, flMat, false);
  box(7.0, h, 0.18, sx - 5.5, y2 + h / 2, -7.0, wlMat, false);
  box(7.0, h, 0.18, sx + 5.5, y2 + h / 2, -7.0, wlMat, false);
  box(4.0, h, 0.18, sx, y2 + h / 2, -7.0, wlMat, false);
  box(18.0, h, 0.18, sx, y2 + h / 2, 6.5, wlMat, false);
  box(0.18, h, 13.5, sx - 9.0, y2 + h / 2, -0.25, wlMat, false);
  box(0.18, h, 13.5, sx + 9.0, y2 + h / 2, -0.25, wlMat, false);
  box(3.0, 0.2, 19.5, sx - 10.5, y2 - 0.1, -0.25, flMat, false);
  box(3.0, 0.2, 19.5, sx + 10.5, y2 - 0.1, -0.25, flMat, false);
  box(24.0, 0.16, 19.5, sx, y2 + h + 0.08, -0.25, clMat, false);
  addNorthVentWall(y2);
  box(11.0, h, 0.18, sx - 6.5, y2 + h / 2, 9.5 + 0.09, wlMat, false);
  box(4.0, h, 0.18, sx + 3.0, y2 + h / 2, 9.5 + 0.09, wlMat, false);
  box(5.0, h, 0.18, sx + 9.5, y2 + h / 2, 9.5 + 0.09, wlMat, false);
  box(2.0, h - 2.4, 0.18, sx + 6.0, y2 + 2.4 + (h - 2.4) / 2, 9.5 + 0.09, wlMat, false);
  // Upper South Corridor Flashbang Niche (dx in [4.8, 7.2], z in [9.59, 11.4])
  box(2.4, 0.2, 1.85, sx + 6.0, y2 - 0.1, 10.48, flMat, false);
  box(2.4, 0.16, 1.85, sx + 6.0, y2 + h + 0.08, 10.48, clMat, false);
  box(2.4, h, 0.18, sx + 6.0, y2 + h / 2, 11.4 + 0.09, wlMat, false);
  box(0.18, h, 1.85, sx + 4.8 - 0.09, y2 + h / 2, 10.48, wlMat, false);
  box(0.18, h, 1.85, sx + 7.2 + 0.09, y2 + h / 2, 10.48, wlMat, false);
  // Security Gate (vertical steel bars, slides up when tuner solved)
  survFlashGateMesh = new THREE.Group();
  survFlashGateMesh.position.set(sx + 6.0, y2, 9.59);
  const fgBarMat = new THREE.MeshStandardMaterial({ color: 0x5c6670, metalness: 0.85, roughness: 0.28 });
  for (let bx = -0.84; bx <= 0.841; bx += 0.28) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.38, 8), fgBarMat);
    bar.position.set(bx, 1.19, 0);
    survFlashGateMesh.add(bar);
  }
  const fgTop = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.09, 0.08), fgBarMat);
  fgTop.position.set(0, 2.34, 0);
  const fgMid = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.07, 0.08), fgBarMat);
  fgMid.position.set(0, 1.15, 0);
  const fgBot = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.09, 0.08), fgBarMat);
  fgBot.position.set(0, 0.05, 0);
  survFlashGateMesh.add(fgTop, fgMid, fgBot);
  addObj(survFlashGateMesh);
  // Tuner Keypad beside the gate
  box(0.24, 0.34, 0.08, sx + 4.48, y2 + 1.35, 9.48, trimMat, false);
  const fgLedMat = new THREE.MeshStandardMaterial({ color: 0xffaa33, emissive: 0xff6611, emissiveIntensity: 1.8 });
  const fgLed = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.04), fgLedMat);
  fgLed.position.set(sx + 4.48, y2 + 1.38, 9.43);
  addObj(fgLed);
  survFlashPadLight = new THREE.PointLight(0xff8822, 0.9, 3.8, 1.8);
  survFlashPadLight.position.set(sx + 4.48, y2 + 1.38, 9.2);
  survFlashPadLight.userData.ledMat = fgLedMat;
  addObj(survFlashPadLight);
  const fgHit = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.5, 0.7), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
  fgHit.position.set(sx + 4.48, y2 + 1.3, 9.35);
  fgHit.layers.set(1);
  fgHit.userData.kind = 'survFlashGate';
  addObj(fgHit);
  interactables.push(fgHit);
  // Flashbang Cache inside niche
  box(0.62, 0.58, 0.52, sx + 6.0, y2 + 0.29, 10.65, trimMat, true);
  survFlashPickup = new THREE.Group();
  survFlashPickup.position.set(sx + 6.0, y2 + 0.68, 10.65);
  addObj(survFlashPickup);
  const fbBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, 0.21, 12),
    new THREE.MeshStandardMaterial({ color: 0xd8e4ee, metalness: 0.72, roughness: 0.28 })
  );
  fbBody.rotation.z = Math.PI / 2;
  const fbBand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.062, 0.062, 0.05, 12),
    new THREE.MeshStandardMaterial({ color: 0x8be9ff, emissive: 0x4fd2ff, emissiveIntensity: 1.7, roughness: 0.2 })
  );
  fbBand.rotation.z = Math.PI / 2;
  const fbRing = new THREE.Mesh(
    new THREE.RingGeometry(0.22, 0.28, 24),
    new THREE.MeshBasicMaterial({ color: 0x8be9ff, side: THREE.DoubleSide, transparent: true, opacity: 0.7 })
  );
  fbRing.rotation.x = -Math.PI / 2;
  fbRing.position.y = -0.07;
  const fbBeacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.05, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xd8f8ff, transparent: true, opacity: 0.9 })
  );
  fbBeacon.position.y = 0.16;
  const fbLight = new THREE.PointLight(0x8be9ff, 1.35, 5.2, 1.7);
  fbLight.position.y = 0.24;
  survFlashPickup.userData.halo = { ring: fbRing, beacon: fbBeacon, light: fbLight, baseY: SURV_Y + 0.68, phase: 1.7 };
  survFlashPickup.add(fbBody, fbBand, fbRing, fbBeacon, fbLight);
  const fbHit = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 0.85), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
  fbHit.layers.set(1);
  fbHit.userData.kind = 'survFlashPickup';
  survFlashPickup.add(fbHit);
  interactables.push(fbHit);
  box(2.0, h - 2.4, 0.18, sx, y2 + 2.4 + (h - 2.4) / 2, 9.5 + 0.09, wlMat, false);
  box(0.18, h, 7.0, sx + 12.0 + 0.09, y2 + h / 2, 6.0, wlMat, false);
  box(0.18, h, 3.0, sx + 12.0 + 0.09, y2 + h / 2, -8.5, wlMat, false);
  box(0.18, h, 6.0, sx + 12.0 + 0.09, y2 + h / 2, 0.0, wlMat, false);
  box(0.18, h, 6.0, sx - 12.0 - 0.09, y2 + h / 2, -7.0, wlMat, false);
  box(0.18, h, 7.0, sx - 12.0 - 0.09, y2 + h / 2, -0.5, wlMat, false);
  box(0.18, h, 2.22, sx - 12.0 - 0.09, y2 + h / 2, 6.11, wlMat, false);
  box(0.18, h, 1.00, sx - 12.0 - 0.09, y2 + h / 2, 9.00, wlMat, false);
  box(0.18, h - 2.35, 2.0, sx - 12.0 - 0.09, y2 + 2.35 + (h - 2.35) / 2, 4.0, wlMat, false);
  function addSurvSign(x, y, z, rotY, label, colorHex) {
    const stex = makeDoorSignTex(label, colorHex, {
      w: 512, h: 128,
      text: '#efe8d8',
      sub: 'USCSS NOSTROMO // BASEMENT DECK'
    });
    const grp = new THREE.Group();
    grp.position.set(x, y, z);
    grp.rotation.y = rotY;
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(1.58, 0.44, 0.045),
      new THREE.MeshStandardMaterial({ color: 0x161918, roughness: 0.62, metalness: 0.68 })
    );
    frame.position.z = -0.02;
    grp.add(frame);
    const sm = new THREE.Mesh(
      new THREE.PlaneGeometry(1.5, 0.36),
      new THREE.MeshStandardMaterial({ map: stex, emissive: 0xffffff, emissiveMap: stex, emissiveIntensity: 0.92, roughness: 0.45, metalness: 0.12 })
    );
    sm.position.z = 0.005;
    grp.add(sm);
    addObj(grp);
  }
  survEndWingBuild();
  addSurvSign(sx + 11.88, y1 + 2.55, 6.4, -Math.PI / 2, 'WING DOOR', '#4ef0ff');
  addSurvSign(sx - 11.88, y1 + 2.65, 0, Math.PI / 2, 'STORAGE', '#e6b15a');
  addSurvSign(sx + 11.88, y1 + 2.65, 0, -Math.PI / 2, 'SUPPLY ROOM', '#4ef0ff');
  buildSurvSecGrids(sx, y1, h);
  survBeginWingBuild();
  addSurvSign(sx - 11.88, y2 + 2.65, 4.0, Math.PI / 2, 'GENERATOR', '#ff9a3a');
  addSurvSign(sx + 11.88, y2 + 2.65, -6.0, -Math.PI / 2, 'DATA ROOM', '#4ef0ff');
  addSurvSign(sx, y2 + 2.65, 9.48, Math.PI, 'ELEVATOR', '#39ff88');

  // Upper-level Basement Noisemaker pickup (north corridor wall crate, clear of alien patrol path)
  box(0.85, 0.62, 0.65, sx + 3.2, y2 + 0.31, -9.25, trimMat, true);
  survNoisemakerPickup = new THREE.Group();
  survNoisemakerPickup.position.set(sx + 3.2, y2 + 0.72, -9.25);
  addObj(survNoisemakerPickup);
  const nmBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.065, 0.24, 14),
    new THREE.MeshStandardMaterial({ color: 0x3b444b, metalness: 0.75, roughness: 0.32 })
  );
  nmBody.rotation.z = Math.PI / 2;
  const nmBand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.072, 0.072, 0.06, 14),
    new THREE.MeshStandardMaterial({ color: 0xffb347, emissive: 0xff8c1a, emissiveIntensity: 1.5, roughness: 0.25 })
  );
  nmBand.rotation.z = Math.PI / 2;
  const nmSpkr = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.07, 0.04, 12),
    new THREE.MeshStandardMaterial({ color: 0x161a1d, metalness: 0.6, roughness: 0.5 })
  );
  nmSpkr.rotation.z = Math.PI / 2;
  nmSpkr.position.x = 0.11;
  const nmRing = new THREE.Mesh(
    new THREE.RingGeometry(0.24, 0.30, 24),
    new THREE.MeshBasicMaterial({ color: 0xffb347, side: THREE.DoubleSide, transparent: true, opacity: 0.65 })
  );
  nmRing.rotation.x = -Math.PI / 2;
  nmRing.position.y = -0.08;
  const nmBeacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xffcc55, transparent: true, opacity: 0.85 })
  );
  nmBeacon.position.y = 0.18;
  const nmLight = new THREE.PointLight(0xffaa33, 1.1, 4.2, 1.8);
  nmLight.position.y = 0.25;
  survNoisemakerPickup.userData.halo = { ring: nmRing, beacon: nmBeacon, light: nmLight, baseY: SURV_Y + 0.72, phase: 0.9 };
  survNoisemakerPickup.add(nmBody, nmBand, nmSpkr, nmRing, nmBeacon, nmLight);
  const nmHit = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.75, 0.75), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
  nmHit.layers.set(1);
  nmHit.userData.kind = 'survNoisemaker';
  survNoisemakerPickup.add(nmHit);
  interactables.push(nmHit);

  // East Data Room (y2, dx in [12.0, 16.5], z in [-9.0, -3.0]) -> System Data Terminal + Locker #2
  box(4.5, 0.2, 6.0, sx + 14.25, y2 - 0.1, -6.0, flMat, false);
  box(4.5, 0.16, 6.0, sx + 14.25, y2 + h + 0.08, -6.0, clMat, false);
  addVentWallZ(sx + 16.5 + 0.09, y2, -6.0, -8.0);
  box(4.5, h, 0.18, sx + 14.25, y2 + h / 2, -9.0 - 0.09, wlMat, false);
  box(4.5, h, 0.18, sx + 14.25, y2 + h / 2, -3.0 + 0.09, wlMat, false);
  box(1.1, 1.0, 1.1, sx + 15.0, y2 + 0.5, -6.5, trimMat, true);
  survDataReadyTex = makeCanvas(256, 128, (g, w, h2) => {
    g.fillStyle = '#04120c'; g.fillRect(0, 0, w, h2);
    g.strokeStyle = '#ff9a3a'; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h2 - 12);
    g.fillStyle = '#ffd26a'; g.font = '700 22px ui-monospace, monospace'; g.fillText('SEVASTOPOL DB', 16, 46);
    g.fillStyle = '#7dffa8'; g.fillText('[E] DELETE DATA', 16, 92);
  });
  survDataDoneTex = makeCanvas(256, 128, (g, w, h2) => {
    g.fillStyle = '#041218'; g.fillRect(0, 0, w, h2);
    g.strokeStyle = '#39ff88'; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h2 - 12);
    g.fillStyle = '#7dffa8'; g.font = '700 24px ui-monospace, monospace'; g.fillText('DATA WIPED', 16, 56);
    g.fillText('+7000 PTS', 16, 94);
  });
  survDataScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.45), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: survDataReadyTex, emissiveIntensity: 1.15 }));
  survDataScreen.position.set(sx + 14.42, y2 + 1.25, -6.5);
  survDataScreen.rotation.y = -Math.PI / 2;
  addObj(survDataScreen);
  const dataHit = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.5, 1.4), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
  dataHit.position.set(sx + 15.0, y2 + 0.9, -6.5);
  dataHit.layers.set(1);
  dataHit.userData.kind = 'survData';
  addObj(dataHit);
  interactables.push(dataHit);
  // Distraction Radio on a side stand inside the Delete System Data room
  box(0.86, 0.84, 0.56, sx + 14.9, y2 + 0.42, -8.35, trimMat, true);
  createTapeDeck(sx + 14.9, y2 + 0.84, -8.35, 0, false);
  survRadioLedMat = null;
  survRadioLight = null;
  const radioHit = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.75, 0.75), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
  radioHit.position.set(sx + 14.9, y2 + 1.02, -8.35);
  radioHit.layers.set(1);
  radioHit.userData.kind = 'survRadio';
  addObj(radioHit);
  interactables.push(radioHit);
  box(0.68, 0.76, 0.52, sx + 13.1, y2 + 0.38, -8.45, trimMat, true);
  survCard4Group = new THREE.Group();
  survCard4Group.position.set(sx + 13.1, y2 + 0.76, -8.45);
  addObj(survCard4Group);
  const c4Bird = createDrinkingBird(sx + 13.1, y2 + 0.76, -8.45, 0.35);
  c4Bird.parent.remove(c4Bird);
  c4Bird.position.set(0, 0, 0);
  c4Bird.scale.setScalar(2.4);
  survCard4Group.add(c4Bird);
  const c4Hit = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.95), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
  c4Hit.position.set(0, 0.42, 0);
  c4Hit.layers.set(1);
  c4Hit.userData.kind = 'survCard4';
  survCard4Group.add(c4Hit);
  interactables.push(c4Hit);
  // Hiding Locker #2 (Data Room)
  survLocker2Door = makeSurvGlbLocker(sx + 15.88, y2, -3.7, -Math.PI / 2, 'survLocker2', 2);
  const lk2Btn = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.08), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x4ef0ff, emissiveIntensity: 1.3 }));
  lk2Btn.position.set(sx + 15.55, y2 + 1.35, -3.08);
  addObj(lk2Btn);
  const lk2InHit = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 0.4), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
  lk2InHit.position.set(sx + 15.55, y2 + 1.35, -3.15);
  lk2InHit.layers.set(1);
  lk2InHit.userData.kind = 'survLocker2';
  addObj(lk2InHit);
  interactables.push(lk2InHit);

  // West Generator Room (y2, dx in [-16.5, -12.0], z in [1.0, 7.0]) -> Crew Card #2 + Main Generator
  box(4.5, 0.2, 6.0, sx - 14.25, y2 - 0.1, 4.0, flMat, false);
  box(4.5, 0.16, 6.0, sx - 14.25, y2 + h + 0.08, 4.0, clMat, false);
  addVentWallZ(sx - 16.5 - 0.09, y2, 4.0, 6.0);
  box(4.5, h, 0.18, sx - 14.25, y2 + h / 2, 1.0 - 0.09, wlMat, false);
  box(4.5, h, 0.18, sx - 14.25, y2 + h / 2, 7.0 + 0.09, wlMat, false);
  box(1.1, 0.76, 0.9, sx - 13.3, y2 + 0.38, 1.8, trimMat, true);
  survCard2Group = new THREE.Group();
  survCard2Group.position.set(sx - 13.3, y2 + 0.76, 1.8);
  addObj(survCard2Group);
  const c2Lamp = createLavaLamp(sx - 13.3, y2 + 0.76, 1.8);
  c2Lamp.parent.remove(c2Lamp);
  c2Lamp.position.set(0, 0, 0);
  c2Lamp.scale.setScalar(2.0);
  survCard2Group.add(c2Lamp);
  const c2Hit = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.05, 0.85), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
  c2Hit.position.set(0, 0.48, 0);
  c2Hit.layers.set(1);
  c2Hit.userData.kind = 'survCard2';
  survCard2Group.add(c2Hit);
  interactables.push(c2Hit);
  box(1.4, 1.4, 1.4, sx - 15.2, y2 + 0.7, 4.0, trimMat, true);
  const genTex = makeCanvas(256, 128, (g, w, h2) => {
    g.fillStyle = '#180804'; g.fillRect(0, 0, w, h2);
    g.strokeStyle = '#ff9a3a'; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h2 - 12);
    g.fillStyle = '#ffd26a'; g.font = '700 24px ui-monospace, monospace'; g.fillText('POWER GEN', 16, 48);
    g.fillStyle = '#ff5248'; g.fillText('[E] START POWER', 16, 94);
  });
  const genPanel = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.48), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: genTex, emissiveIntensity: 1.2 }));
  genPanel.position.set(sx - 14.48, y2 + 1.0, 4.0);
  genPanel.rotation.y = Math.PI / 2;
  addObj(genPanel);
  survGenLight = new THREE.PointLight(0xff6a28, 2.2, 8, 1.6);
  survGenLight.position.set(sx - 13.8, y2 + 2.0, 4.0);
  addObj(survGenLight);
  survGenLever = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.55, 8), new THREE.MeshStandardMaterial({ color: 0xb82820 }));
  survGenLever.position.set(sx - 14.4, y2 + 1.15, 4.0);
  survGenLever.rotation.z = -0.55;
  addObj(survGenLever);
  const genHit = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.6, 1.8), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
  genHit.position.set(sx - 15.0, y2 + 0.85, 4.0);
  genHit.layers.set(1);
  genHit.userData.kind = 'survGen';
  addObj(genHit);
  interactables.push(genHit);
  // Locker 4 inside West Generator Room (y2, west wall at z=1.9, facing +X)
  survLocker4Door = makeSurvGlbLocker(sx - 15.88, y2, 1.9, Math.PI / 2, 'survLocker4', 4);
  const lk4Btn = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.08), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x4ef0ff, emissiveIntensity: 1.3 }));
  lk4Btn.position.set(sx - 15.55, y2 + 1.35, 1.28);
  addObj(lk4Btn);
  const lk4InHit = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 0.4), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
  lk4InHit.position.set(sx - 15.55, y2 + 1.35, 1.35);
  lk4InHit.layers.set(1);
  lk4InHit.userData.kind = 'survLocker4';
  addObj(lk4InHit);
  interactables.push(lk4InHit);

  // Articulated Alien: Isolation style Basement Scavenger (with Watchful / Guard Aim / Alert moods)
  const makeScavFabric = (baseHex, accentHex, seedBase) => {
    const tex = makeCanvas(256, 256, (g, w, h) => {
      let seed = seedBase;
      const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
      g.fillStyle = baseHex; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(0,0,0,0.09)'; g.lineWidth = 1;
      for (let i = 0; i < w; i += 4) { g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); }
      g.strokeStyle = accentHex; g.lineWidth = 2; g.setLineDash([6, 4]); g.strokeRect(10, 10, w - 20, h - 20); g.setLineDash([]);
      for (let i = 0; i < 600; i++) { g.fillStyle = rnd() < 0.7 ? 'rgba(0,0,0,0.14)' : 'rgba(210,200,180,0.05)'; g.fillRect(Math.floor(rnd() * w), Math.floor(rnd() * h), 2, 2); }
    });
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };
  const scavJacketMat = new THREE.MeshStandardMaterial({ map: makeScavFabric('#4a4e3d', 'rgba(30,32,26,0.6)', 197910), roughness: 0.86, metalness: 0.06 });
  const scavJacketDarkMat = new THREE.MeshStandardMaterial({ color: 0x35392d, roughness: 0.88, metalness: 0.05 });
  const scavPantsMat = new THREE.MeshStandardMaterial({ map: makeScavFabric('#2a2e31', 'rgba(18,20,22,0.7)', 197920), roughness: 0.88, metalness: 0.05 });
  const scavLeatherMat = new THREE.MeshStandardMaterial({ color: 0x3b2c22, roughness: 0.70, metalness: 0.14 });
  const scavStrapMat = new THREE.MeshStandardMaterial({ color: 0x1d1f1e, roughness: 0.78, metalness: 0.18 });
  const scavBootMat = new THREE.MeshStandardMaterial({ color: 0x171819, roughness: 0.66, metalness: 0.22 });
  const scavSkinMat = new THREE.MeshStandardMaterial({ color: 0xc99c7a, roughness: 0.64, metalness: 0.02 });
  const scavStubbleMat = new THREE.MeshStandardMaterial({ color: 0x4d3d30, roughness: 0.90, metalness: 0.02 });
  const scavCapMat = new THREE.MeshStandardMaterial({ map: makeScavFabric('#2b2520', 'rgba(60,50,42,0.5)', 197930), roughness: 0.94, metalness: 0.02 });
  const scavHairMat = new THREE.MeshStandardMaterial({ color: 0x2a2018, roughness: 0.88, metalness: 0.02 });
  const scavEyeMat = new THREE.MeshStandardMaterial({ color: 0x1c2124, roughness: 0.20, metalness: 0.1 });
  const scavScleraMat = new THREE.MeshStandardMaterial({ color: 0xe6e0d4, roughness: 0.35 });
  const scavAmberMat = new THREE.MeshStandardMaterial({ color: 0xd98a32, roughness: 0.50, metalness: 0.22 });
  const scavBrassMat = new THREE.MeshStandardMaterial({ color: 0x9b7e48, roughness: 0.34, metalness: 0.82 });
  const scavGloveMat = new THREE.MeshStandardMaterial({ color: 0x1f2122, roughness: 0.82, metalness: 0.08 });
  const scavGunMat = new THREE.MeshStandardMaterial({ color: 0x22262b, roughness: 0.35, metalness: 0.8 });

  survScavGroup = new THREE.Group();
  survScavGroup.position.set(sx - 12.6, y2, 4.6);
  survScavGroup.rotation.y = yawForForward(new THREE.Vector3(1, 0, 0));
  addObj(survScavGroup);

  const scBody = new THREE.Group();
  scBody.rotation.y = Math.PI; // viewer rig faces +Z; game NPC forward is -Z
  survScavGroup.add(scBody);

  const scPart = (geo, mat, parent, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
    parent.add(m); return m;
  };
  const scHips = new THREE.Group(); scHips.position.set(0, 0.94, 0); scBody.add(scHips);
  scPart(new THREE.BoxGeometry(0.32, 0.16, 0.21), scavPantsMat, scHips);
  scPart(new THREE.BoxGeometry(0.35, 0.055, 0.24), scavLeatherMat, scHips, 0, 0.06, 0);
  scPart(new THREE.BoxGeometry(0.065, 0.06, 0.03), scavBrassMat, scHips, 0, 0.06, 0.125);
  scPart(new THREE.BoxGeometry(0.085, 0.10, 0.055), scavLeatherMat, scHips, -0.14, 0.02, 0.115);
  scPart(new THREE.BoxGeometry(0.085, 0.10, 0.055), scavLeatherMat, scHips,  0.14, 0.02, 0.115);
  scPart(new THREE.BoxGeometry(0.06, 0.14, 0.10), scavLeatherMat, scHips, 0.19, -0.14, 0.01);

  const scSpine = new THREE.Group(); scSpine.position.set(0, 0.08, 0); scHips.add(scSpine);
  scPart(new THREE.BoxGeometry(0.30, 0.20, 0.195), scavJacketDarkMat, scSpine, 0, 0.10, 0);

  const scChest = new THREE.Group(); scChest.position.set(0, 0.20, 0); scSpine.add(scChest);
  scPart(new THREE.BoxGeometry(0.37, 0.34, 0.225), scavJacketMat, scChest, 0, 0.17, 0);
  scPart(new THREE.BoxGeometry(0.055, 0.34, 0.025), scavJacketDarkMat, scChest, 0, 0.17, 0.118);
  for (const px of [-0.105, 0.105]) {
    scPart(new THREE.BoxGeometry(0.11, 0.10, 0.025), scavJacketDarkMat, scChest, px, 0.22, 0.118);
    scPart(new THREE.BoxGeometry(0.112, 0.026, 0.03), scavJacketMat, scChest, px, 0.26, 0.120);
  }
  scPart(new THREE.BoxGeometry(0.055, 0.44, 0.24), scavStrapMat, scChest, -0.01, 0.16, 0, 0, 0, -0.68);
  scPart(new THREE.BoxGeometry(0.075, 0.045, 0.015), scavAmberMat, scChest, -0.13, 0.29, 0.116);
  scPart(new THREE.CylinderGeometry(0.095, 0.115, 0.085, 12), scavJacketDarkMat, scChest, 0, 0.37, -0.005);
  // Backpack & rolled tarp
  scPart(new THREE.BoxGeometry(0.28, 0.34, 0.14), scavJacketDarkMat, scChest, 0, 0.16, -0.185);
  scPart(new THREE.BoxGeometry(0.24, 0.10, 0.05), scavLeatherMat, scChest, 0, 0.24, -0.26);
  scPart(new THREE.CylinderGeometry(0.055, 0.055, 0.31, 10), scavLeatherMat, scChest, 0, 0.37, -0.185, 0, 0, Math.PI / 2);

  const scNeck = new THREE.Group(); scNeck.position.set(0, 0.37, 0); scChest.add(scNeck);
  scPart(new THREE.CylinderGeometry(0.056, 0.064, 0.095, 10), scavSkinMat, scNeck, 0, 0.04, 0);
  const scHead = new THREE.Group(); scHead.position.set(0, 0.095, 0.005); scNeck.add(scHead);
  scPart(new THREE.SphereGeometry(0.106, 14, 12), scavSkinMat, scHead, 0, 0.10, 0);
  scPart(new THREE.BoxGeometry(0.145, 0.09, 0.125), scavStubbleMat, scHead, 0, 0.045, 0.025);
  scPart(new THREE.BoxGeometry(0.026, 0.048, 0.042), scavSkinMat, scHead, 0, 0.092, 0.104, 0.18, 0, 0);
  scPart(new THREE.BoxGeometry(0.125, 0.022, 0.032), scavStubbleMat, scHead, 0, 0.132, 0.090);
  for (const side of [-1, 1]) {
    scPart(new THREE.SphereGeometry(0.016, 8, 8), scavScleraMat, scHead, side * 0.036, 0.112, 0.088);
    scPart(new THREE.SphereGeometry(0.009, 8, 8), scavEyeMat, scHead, side * 0.036, 0.112, 0.100);
  }
  scPart(new THREE.SphereGeometry(0.110, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), scavHairMat, scHead, 0, 0.108, -0.01);
  scPart(new THREE.SphereGeometry(0.116, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), scavCapMat, scHead, 0, 0.114, -0.006, -0.08, 0, 0);
  scPart(new THREE.TorusGeometry(0.110, 0.020, 8, 16), scavCapMat, scHead, 0, 0.138, -0.002, Math.PI / 2 - 0.08, 0, 0);

  const makeScavArm = (side) => {
    const sh = new THREE.Group(); sh.position.set(side * 0.225, 0.295, 0); scChest.add(sh);
    scPart(new THREE.SphereGeometry(0.070, 10, 8), scavJacketDarkMat, sh);
    scPart(new THREE.CapsuleGeometry(0.056, 0.22, 5, 8), scavJacketMat, sh, side * 0.012, -0.15, 0);
    const el = new THREE.Group(); el.position.set(side * 0.018, -0.285, 0); sh.add(el);
    scPart(new THREE.SphereGeometry(0.050, 8, 8), scavJacketDarkMat, el);
    scPart(new THREE.CapsuleGeometry(0.048, 0.20, 5, 8), scavJacketMat, el, 0, -0.135, 0);
    scPart(new THREE.CylinderGeometry(0.046, 0.042, 0.036, 8), scavStrapMat, el, 0, -0.25, 0);
    scPart(new THREE.BoxGeometry(0.068, 0.078, 0.055), scavGloveMat, el, 0, -0.305, 0);
    scPart(new THREE.BoxGeometry(0.062, 0.034, 0.042), scavSkinMat, el, 0, -0.347, 0.004);
    return { sh, el };
  };
  const scArmL = makeScavArm(-1);
  const scArmR = makeScavArm(1);
  survScavArmL = scArmL.sh;
  survScavArmR = scArmR.sh;

  for (const side of [-1, 1]) {
    const hip = new THREE.Group(); hip.position.set(side * 0.105, -0.04, 0); scHips.add(hip);
    scPart(new THREE.CapsuleGeometry(0.078, 0.29, 5, 8), scavPantsMat, hip, 0, -0.21, 0);
    scPart(new THREE.BoxGeometry(0.035, 0.13, 0.10), scavStrapMat, hip, side * 0.075, -0.22, 0.01);
    const knee = new THREE.Group(); knee.position.set(0, -0.43, 0); hip.add(knee);
    scPart(new THREE.BoxGeometry(0.095, 0.105, 0.055), scavStrapMat, knee, 0, 0, 0.062);
    scPart(new THREE.CapsuleGeometry(0.064, 0.28, 5, 8), scavPantsMat, knee, 0, -0.20, 0);
    const ankle = new THREE.Group(); ankle.position.set(0, -0.40, 0); knee.add(ankle);
    scPart(new THREE.CylinderGeometry(0.062, 0.066, 0.11, 8), scavBootMat, ankle, 0, 0.005, 0);
    scPart(new THREE.BoxGeometry(0.112, 0.078, 0.235), scavBootMat, ankle, 0, -0.031, 0.058);
    scPart(new THREE.BoxGeometry(0.116, 0.022, 0.242), scavStrapMat, ankle, 0, -0.060, 0.058);
    hip.rotation.set(side < 0 ? -0.04 : 0.05, side < 0 ? 0.10 : -0.08, side < 0 ? -0.04 : 0.04);
  }
  survScavGroup.userData.rig = { hips: scHips, spine: scSpine, chest: scChest, head: scHead, armL: scArmL, armR: scArmR };
  survScavGun = new THREE.Group();
  const scGrip = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.13, 0.055), scavGunMat);
  scGrip.position.set(0, -0.05, 0.02);
  scGrip.rotation.x = 0.2;
  const scBarrel = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.055, 0.24), scavGunMat);
  scBarrel.position.set(0, 0.02, -0.09);
  survScavGun.add(scGrip, scBarrel);
  survScavGun.position.set(sx - 12.2, y2 + 1.24, 4.6);
  addObj(survScavGun);
  survScavMuzzleLight = new THREE.PointLight(0xffb85c, 0, 9.0, 1.8);
  survScavMuzzleLight.position.set(sx - 12.0, y2 + 1.28, 4.6);
  addObj(survScavMuzzleLight);
  survScavTracer = new THREE.Mesh(
    new THREE.BoxGeometry(0.028, 0.028, 1.0),
    new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.9 })
  );
  survScavTracer.visible = false;
  addObj(survScavTracer);
  survScavBlood = new THREE.Mesh(
    new THREE.CircleGeometry(0.62, 18),
    new THREE.MeshStandardMaterial({ color: 0x4c0505, roughness: 0.28, metalness: 0.12 })
  );
  survScavBlood.rotation.x = -Math.PI / 2;
  survScavBlood.position.set(sx - 12.55, y2 + 0.015, 4.65);
  survScavBlood.visible = false;
  addObj(survScavBlood);


  // Central Elevator Exit (y2, dx in [-1.4, 1.4], z in [9.59, 12.6])
  box(2.8, 0.2, 3.01, sx, y2 - 0.1, 11.095, flMat, false);
  box(2.8, 0.16, 3.01, sx, y2 + h + 0.08, 11.095, clMat, false);
  box(2.8, h, 0.18, sx, y2 + h / 2, 12.6 + 0.09, wlMat, false);
  box(0.18, h, 3.01, sx - 1.4 - 0.09, y2 + h / 2, 11.095, wlMat, false);
  box(0.18, h, 3.01, sx + 1.4 + 0.09, y2 + h / 2, 11.095, wlMat, false);
  survElevDoorMesh = box(2.0, 2.4, 0.1, sx, y2 + 1.2, 9.59, survIndDoorMat, true);
  survElevDoorMesh.userData.kind = 'survElev';
  interactables.push(survElevDoorMesh);
  dressNostromoDoor(survElevDoorMesh, 2.0, 2.4, 0.1, { axis: 'z', iris: true, icons: ['airlock', 'lifeSupport', 'hazard'], led: 'red' });
  survElevLight = new THREE.PointLight(0xff2a20, 1.6, 8, 1.6);
  survElevLight.position.set(sx, y2 + 2.6, 9.2);
  addObj(survElevLight);
  survEndWingBuild();

  // Atmospheric basement lighting. Wing lights are placed in world space; the build offset is off.
  const wingX = sx + SURV_WING_X;
  for (const [lx, ly, lz] of [[sx - 10.5, y1 + 2.8, 0], [sx + 10.5, y1 + 2.8, 0], [sx, y1 + 2.8, -8.5], [wingX - 10.5, y1 + 2.8, 0], [wingX + 10.5, y1 + 2.8, 0], [wingX, y1 + 2.8, -8.5], [wingX, y1 + 2.8, 8.0]]) {
    const bl = new THREE.PointLight(0xd9e8ff, 0.9, 14, 1.7);
    bl.position.set(lx, ly, lz);
    addObj(bl);
    survLights.push(bl);
  }

  // Cross-Floor Air Vent Loop (Lower West Storage <-> Upper West Generator <-> South Cross <-> Lower East Supply <-> Upper East Data <-> North Cross)
  const ductMat = new THREE.MeshStandardMaterial({ color: 0x3a434c, metalness: 0.72, roughness: 0.42, side: THREE.DoubleSide });
  const ribMat = new THREE.MeshStandardMaterial({ color: 0x20262c, metalness: 0.8, roughness: 0.35 });
  const grateMat = new THREE.MeshStandardMaterial({ color: 0x6c7782, metalness: 0.82, roughness: 0.28 });
  const ventLedMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x4ef0ff, emissiveIntensity: 1.3 });
  const vy1 = y1 + 0.15, vy2 = y2 + 0.15, dh = 1.25, dw = 1.3;

  function addVentZSeg(cx, ya, za, yb, zb, withLight, holeSide, holeZs) {
    const len = Math.hypot(zb - za, yb - ya);
    const midZ = (za + zb) / 2;
    const holes = (holeZs || []).slice().sort((a, b) => a - b);
    const grp = new THREE.Group();
    grp.position.set(cx, (ya + yb) / 2, midZ);
    grp.rotation.x = -Math.atan2(yb - ya, zb - za);
    addObj(grp);
    const addPart = (w, ph, d, px, py, pz, mat) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, ph, d), mat);
      m.position.set(px, py, pz);
      grp.add(m);
    };
    addPart(dw + 0.16, 0.08, len, 0, -0.04, 0, ductMat);
    addPart(dw + 0.16, 0.08, len, 0, dh + 0.04, 0, ductMat);
    for (const side of [-1, 1]) {
      const wx = side * (dw / 2 + 0.04);
      if (holeSide === side && holes.length) {
        let cur = -len / 2;
        for (const hz of holes) {
          const hMin = (hz - midZ) - 0.65, hMax = (hz - midZ) + 0.65;
          if (hMin > cur + 0.02) addPart(0.08, dh, hMin - cur, wx, dh / 2, (cur + hMin) / 2, ductMat);
          cur = Math.max(cur, hMax);
        }
        if (len / 2 > cur + 0.02) addPart(0.08, dh, len / 2 - cur, wx, dh / 2, (cur + len / 2) / 2, ductMat);
      } else {
        addPart(0.08, dh, len, wx, dh / 2, 0, ductMat);
      }
    }
    const ribs = Math.max(2, Math.floor(len / 2.2));
    for (let i = 0; i <= ribs; i++) {
      const rz = -len / 2 + (i / ribs) * len;
      addPart(dw + 0.04, 0.06, 0.08, 0, dh - 0.02, rz, ribMat);
      const nearHole = holes.some(hz => Math.abs(rz - (hz - midZ)) < 0.75);
      if (!(holeSide === -1 && nearHole)) addPart(0.06, dh, 0.08, -dw / 2 + 0.02, dh / 2, rz, ribMat);
      if (!(holeSide === 1 && nearHole)) addPart(0.06, dh, 0.08, dw / 2 - 0.02, dh / 2, rz, ribMat);
    }
    if (withLight) {
      const vl = new THREE.PointLight(0x7be0ff, 0.65, 9.0, 1.6);
      vl.position.set(0, dh - 0.15, 0);
      vl.intensity = 0;
      grp.add(vl);
      survVentLights.push(vl);
    }
  }

  function addVentXSeg(xa, xb, cy, cz, withLight, holeSide, holeXs) {
    const len = Math.abs(xb - xa);
    const cx = (xa + xb) / 2;
    const holes = (holeXs || []).slice().sort((a, b) => a - b);
    const grp = new THREE.Group();
    grp.position.set(cx, cy, cz);
    addObj(grp);
    const addPart = (w, ph, d, px, py, pz, mat) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, ph, d), mat);
      m.position.set(px, py, pz);
      grp.add(m);
    };
    addPart(len, 0.08, dw + 0.16, 0, -0.04, 0, ductMat);
    addPart(len, 0.08, dw + 0.16, 0, dh + 0.04, 0, ductMat);
    for (const side of [-1, 1]) {
      const wz = side * (dw / 2 + 0.04);
      if (holeSide === side && holes.length) {
        let cur = -len / 2;
        for (const hx of holes) {
          const hMin = (hx - cx) - 0.65, hMax = (hx - cx) + 0.65;
          if (hMin > cur + 0.02) addPart(hMin - cur, dh, 0.08, (cur + hMin) / 2, dh / 2, wz, ductMat);
          cur = Math.max(cur, hMax);
        }
        if (len / 2 > cur + 0.02) addPart(len / 2 - cur, dh, 0.08, (cur + len / 2) / 2, dh / 2, wz, ductMat);
      } else {
        addPart(len, dh, 0.08, 0, dh / 2, wz, ductMat);
      }
    }
    const ribs = Math.max(2, Math.floor(len / 3.0));
    for (let i = 0; i <= ribs; i++) {
      const rx = -len / 2 + (i / ribs) * len;
      addPart(0.08, 0.06, dw + 0.04, rx, dh - 0.02, 0, ribMat);
    }
    if (withLight) {
      const vl = new THREE.PointLight(0xffb86a, 0.65, 14.0, 1.5);
      vl.position.set(0, dh - 0.15, 0);
      vl.intensity = 0;
      grp.add(vl);
      survVentLights.push(vl);
    }
  }

  // Shared Sevastopol / Alien: Isolation vent textures & materials (zero extra PointLights)
  const ventHazTex = (() => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 64;
    const g = c.getContext('2d');
    g.fillStyle = '#181b19'; g.fillRect(0, 0, 256, 64);
    g.fillStyle = '#d98a32';
    for (let x = -32; x < 300; x += 32) {
      g.beginPath(); g.moveTo(x, 64); g.lineTo(x + 16, 64); g.lineTo(x + 36, 0); g.lineTo(x + 20, 0); g.closePath(); g.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
  })();
  const ventMetalTex = (() => {
    const c = document.createElement('canvas'); c.width = 128; c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = '#31393f'; g.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 3) {
      g.fillStyle = y % 6 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.07)';
      g.fillRect(0, y, 128, 1);
    }
    // Dark grime edge & panel seam
    g.strokeStyle = 'rgba(0,0,0,0.55)'; g.lineWidth = 5; g.strokeRect(2, 2, 124, 124);
    g.fillStyle = 'rgba(20,16,12,0.28)'; g.fillRect(0, 96, 128, 32);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  })();
  const ventFrameMat = new THREE.MeshStandardMaterial({ map: ventMetalTex, color: 0xffffff, metalness: 0.72, roughness: 0.42 });
  const ventRibMat = new THREE.MeshStandardMaterial({ color: 0x1b2024, metalness: 0.80, roughness: 0.40 });
  const ventHazMat = new THREE.MeshStandardMaterial({ map: ventHazTex, roughness: 0.54, metalness: 0.24 });
  const ventDarkMat = new THREE.MeshBasicMaterial({ color: 0x030507 });
  const ventBladeMat = new THREE.MeshStandardMaterial({ map: ventMetalTex, color: 0x9aa6b0, metalness: 0.78, roughness: 0.34, side: THREE.DoubleSide });
  const ventBoltGeo = new THREE.CylinderGeometry(0.020, 0.020, 0.028, 6);
  ventBoltGeo.rotateX(Math.PI / 2);

  // Shared 12-blade beveled industrial shutter geometry
  const ventBladeCount = 12;
  const ventROut = 0.50;
  const ventBladeShape = new THREE.Shape();
  ventBladeShape.moveTo(0, 0);
  ventBladeShape.lineTo(-ventROut, -0.17);
  ventBladeShape.lineTo(-ventROut, 0.22);
  ventBladeShape.closePath();
  const ventBladeGeo = new THREE.ShapeGeometry(ventBladeShape);

  function makeVentGrate(n, gx, gy, gz, facingDir, axis = 'x') {
    const gg = new THREE.Group();
    gg.position.set(gx, gy + 0.68, gz);
    if (axis === 'x') gg.rotation.y = facingDir > 0 ? Math.PI / 2 : -Math.PI / 2;
    else gg.rotation.y = facingDir > 0 ? 0 : Math.PI;
    addObj(gg);

    // Heavy recessed Sevastopol bulkhead housing
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.16, 0.20), ventFrameMat); topBar.position.set(0, 0.62, 0);
    const botBar = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.16, 0.20), ventFrameMat); botBar.position.set(0, -0.62, 0);
    const lBar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.18, 0.20), ventFrameMat); lBar.position.set(-0.63, 0, 0);
    const rBar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.18, 0.20), ventFrameMat); rBar.position.set(0.63, 0, 0);

    // Hazard chevron strips along top & bottom hatch lips
    const hazTop = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.068, 0.032), ventHazMat); hazTop.position.set(0, 0.535, 0.095);
    const hazBot = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.068, 0.032), ventHazMat); hazBot.position.set(0, -0.535, 0.095);

    // Corner gusset plates & steel rivets
    const gusGeo = new THREE.BoxGeometry(0.18, 0.18, 0.04);
    for (const [cx, cy] of [[-0.60, 0.59], [0.60, 0.59], [-0.60, -0.59], [0.60, -0.59]]) {
      const gus = new THREE.Mesh(gusGeo, ventRibMat);
      gus.position.set(cx, cy, 0.095);
      gg.add(gus);
      const bolt = new THREE.Mesh(ventBoltGeo, ventFrameMat);
      bolt.position.set(cx, cy, 0.118);
      gg.add(bolt);
    }

    // Inner recessed collar & deep octagonal ring
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.505, 0.046, 8, 12), ventRibMat);
    ring.position.z = 0.04;
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.51, 0.51, 0.18, 12, 1, true), ventRibMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.z = -0.05;
    const backing = new THREE.Mesh(new THREE.CircleGeometry(0.51, 12), ventDarkMat);
    backing.position.z = -0.14;

    // Industrial side grab-handle / latch bar
    const handleBar = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.34, 0.05), ventRibMat);
    handleBar.position.set(0.64, -0.04, 0.115);

    gg.add(topBar, botBar, lBar, rBar, hazTop, hazBot, ring, collar, backing, handleBar);

    // 12 overlapping weathered steel shutter blades
    const blades = [];
    for (let i = 0; i < ventBladeCount; i++) {
      const ang = (i / ventBladeCount) * Math.PI * 2;
      const piv = new THREE.Group();
      piv.position.set(Math.cos(ang) * ventROut, Math.sin(ang) * ventROut, 0.025 + (i % 3) * 0.005);
      piv.rotation.z = ang;
      const bm = new THREE.Mesh(ventBladeGeo, ventBladeMat);
      // Thin dark rib on each blade edge so petals read sharply
      const rib = new THREE.Mesh(new THREE.BoxGeometry(ventROut * 0.88, 0.022, 0.012), ventRibMat);
      rib.position.set(-ventROut * 0.44, 0, 0.004);
      piv.add(bm, rib);
      gg.add(piv);
      blades.push({ piv, baseAng: ang });
    }

    // Framed amber/cyan status LED panel
    const ledFrame = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, 0.04), ventRibMat);
    ledFrame.position.set(0.45, 0.62, 0.098);
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 0.048), ventLedMat);
    led.position.set(0.45, 0.62, 0.105);
    const ledIn = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.07, 0.10), ventLedMat);
    ledIn.position.set(0, 0.56, -0.14);
    gg.add(ledFrame, led, ledIn);

    const hit = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.3, 0.9), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, side: THREE.DoubleSide }));
    hit.layers.set(1);
    hit.userData.kind = 'survVent' + n;
    gg.add(hit);
    interactables.push(hit);
    survIrisVents.push({ id: n, blades, openT: 0, holdT: 0 });
  }

  // Same-floor ducts. Wing ducts are shifted with the generator wing; there is no vertical shaft between them.
  addVentZSeg(sx - 17.6, vy1, -11.45, vy1, -1.35, true, 1, [-10.8, -2.0]);
  addVentZSeg(sx + 17.6, vy1, -11.45, vy1, -1.35, true, -1, [-10.8, -2.0]);
  addVentXSeg(sx - 16.95, sx - 9.85, vy1, -10.8, true, 1, [sx - 10.5]);
  addVentXSeg(sx + 9.85, sx + 16.95, vy1, -10.8, true, 1, [sx + 10.5]);
  addVentZSeg(sx - 10.5, vy1, -10.15, vy1, -9.95, false, 0, []);
  addVentZSeg(sx + 10.5, vy1, -10.15, vy1, -9.95, false, 0, []);
  const capGeo = new THREE.BoxGeometry(0.08, dh, dw + 0.16);
  const capW = new THREE.Mesh(capGeo, ductMat); capW.position.set(sx - 9.85, vy1 + dh / 2, -10.8); addObj(capW);
  const capE = new THREE.Mesh(capGeo, ductMat); capE.position.set(sx + 9.85, vy1 + dh / 2, -10.8); addObj(capE);
  addVentXSeg(sx - 16.95, sx - 16.5, vy1, -2.0, false);
  addVentXSeg(sx + 16.5, sx + 16.95, vy1, -2.0, false);
  makeVentGrate(1, sx - 16.46, vy1, -2.0, 1, 'x');
  makeVentGrate(3, sx + 16.46, vy1, -2.0, -1, 'x');
  makeVentGrate(5, sx - 10.5, vy1, -9.95, 1, 'z');
  makeVentGrate(6, sx + 10.5, vy1, -9.95, 1, 'z');
  survBeginWingBuild();
  addVentZSeg(sx - 17.6, vy2, -11.45, vy2, 6.65, true, 1, [-10.8, 6.0]);
  addVentZSeg(sx + 17.6, vy2, -11.45, vy2, -7.35, true, -1, [-10.8, -8.0]);
  addVentXSeg(sx - 16.95, sx - 9.85, vy2, -10.8, true, 1, [sx - 10.5]);
  addVentXSeg(sx + 9.85, sx + 16.95, vy2, -10.8, true, 1, [sx + 10.5]);
  addVentZSeg(sx - 10.5, vy2, -10.15, vy2, -9.95, false, 0, []);
  addVentZSeg(sx + 10.5, vy2, -10.15, vy2, -9.95, false, 0, []);
  const capW2 = new THREE.Mesh(capGeo, ductMat); capW2.position.set(sx - 9.85, vy2 + dh / 2, -10.8); addObj(capW2);
  const capE2 = new THREE.Mesh(capGeo, ductMat); capE2.position.set(sx + 9.85, vy2 + dh / 2, -10.8); addObj(capE2);
  addVentXSeg(sx - 16.95, sx - 16.5, vy2, 6.0, false);
  addVentXSeg(sx + 16.5, sx + 16.95, vy2, -8.0, false);
  makeVentGrate(2, sx - 16.46, vy2, 6.0, 1, 'x');
  makeVentGrate(4, sx + 16.46, vy2, -8.0, -1, 'x');
  makeVentGrate(7, sx - 10.5, vy2, -9.95, 1, 'z');
  makeVentGrate(8, sx + 10.5, vy2, -9.95, 1, 'z');
  survEndWingBuild();

  // 4 Alien: Isolation ceiling vents per floor (placeholder for future ceiling drop-ins)
  const ceilingVentSpots = [
    [sx - 5.5, y1 + h, 7.0, 1],
    [sx, y1 + h, -8.5, 1],
    [sx - 10.5, y1 + h, -1.0, 1],
    [sx + 10.5, y1 + h, -1.0, 1],
    [sx + SURV_WING_X + 6.0, y1 + h, 8.0, 2],
    [sx + SURV_WING_X, y1 + h, -8.5, 2],
    [sx + SURV_WING_X - 10.5, y1 + h, -1.0, 2],
    [sx + SURV_WING_X + 10.5, y1 + h, -1.0, 2],
  ];
  fetch('assets/models/alien_isolation_ceiling_vent.glb')
    .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
    .then((buf) => {
      const shared = {};
      survCeilingVents.length = 0;
      const droolGeo = new THREE.CylinderGeometry(0.012, 0.022, 0.24, 6);
      const droolMat = new THREE.MeshBasicMaterial({ color: 0xb8ffe0, transparent: true, opacity: 0.72 });
      for (const [vx, vy, vz, vFloor] of ceilingVentSpots) {
        const model = parseGLBToGroup(buf, shared);
        const blades = [];
        model.traverse((o) => {
          if (o.isMesh) {
            o.frustumCulled = true;
            o.castShadow = false;
            if (o.material) o.material.side = THREE.DoubleSide;
          }
          if (o.name && /^Cylinder00[1-6]_0[2-7]$/.test(o.name)) {
            blades.push({ bone: o, restRotZ: o.rotation.z, restRotX: o.rotation.x });
          }
        });
        const holder = new THREE.Group();
        model.rotation.x = 0;
        holder.add(model);
        // Dark shaft backing disc so you see a pitch-black duct opening instead of the ceiling slab
        const shaftCap = new THREE.Mesh(
          new THREE.CircleGeometry(0.66, 24),
          new THREE.MeshBasicMaterial({ color: 0x020305, side: THREE.DoubleSide })
        );
        shaftCap.rotation.x = Math.PI / 2;
        shaftCap.position.y = 0.03;
        holder.add(shaftCap);
        holder.scale.setScalar(0.86); // native span is 1.693m -> ~1.45m wide
        holder.position.set(vx, vy - 0.05, vz);
        addObj(holder);
        const dropGrp = new THREE.Group();
        dropGrp.position.set(vx, vy - 0.14, vz);
        dropGrp.visible = false;
        const drops = [];
        for (let di = 0; di < 4; di++) {
          const dm = new THREE.Mesh(droolGeo, droolMat);
          const ox = (Math.random() - 0.5) * 0.6;
          const oz = (Math.random() - 0.5) * 0.6;
          dm.position.set(ox, -Math.random() * 2.8, oz);
          dropGrp.add(dm);
          drops.push({ mesh: dm, speed: 1.8 + Math.random() * 1.4, phase: Math.random() * 2.9 });
        }
        addObj(dropGrp);
        survCeilingVents.push({ x: vx, y: vy, z: vz, floor: vFloor, blades, dropGrp, drops, openT: 0, wantOpen: 0 });
      }
    })
    .catch((err) => console.warn('Could not load alien_isolation_ceiling_vent.glb:', err));

  survAlien = createAlienRig();
  survAlien.root.position.set(sx + 10.5, y1, -8.5);
  survAlien.root.visible = false;
  survAlien.inner.visible = false;
  survAlien.throat.visible = false;
}



// -------------------------------------------------------------------------
// Ceiling-Mounted Supply Room Security Grids (Alien: Isolation style)
// -------------------------------------------------------------------------
let survSecGrids = [];
let survSecGridAlarmT = 0;
let survSecGridAlarmActive = false;
let survSecGridTex = null;

function makeSurvSecGridTex() {
  if (survSecGridTex) return survSecGridTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 256, 256);

  // Soft white-blue wash inside the projected zone
  const bg = g.createRadialGradient(128, 128, 14, 128, 128, 145);
  bg.addColorStop(0, 'rgba(235, 248, 255, 0.30)');
  bg.addColorStop(0.75, 'rgba(220, 240, 255, 0.16)');
  bg.addColorStop(1, 'rgba(210, 235, 255, 0.0)');
  g.fillStyle = bg;
  g.fillRect(0, 0, 256, 256);

  // Crisp laser grid lines
  g.strokeStyle = 'rgba(255, 255, 255, 0.88)';
  g.lineWidth = 2;
  const step = 32;
  for (let i = 16; i <= 240; i += step) {
    g.beginPath(); g.moveTo(i, 12); g.lineTo(i, 244); g.stroke();
    g.beginPath(); g.moveTo(12, i); g.lineTo(244, i); g.stroke();
  }

  // Outer perimeter border
  g.strokeStyle = 'rgba(255, 255, 255, 0.96)';
  g.lineWidth = 4;
  g.strokeRect(12, 12, 232, 232);

  // Corner L-brackets
  g.lineWidth = 7;
  const br = 28;
  const corners = [[12, 12, 1, 1], [244, 12, -1, 1], [12, 244, 1, -1], [244, 244, -1, -1]];
  for (const [cx, cy, dx, dy] of corners) {
    g.beginPath();
    g.moveTo(cx, cy + dy * br);
    g.lineTo(cx, cy);
    g.lineTo(cx + dx * br, cy);
    g.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  survSecGridTex = tex;
  return tex;
}

function buildSurvSecGrids(sx, y1, h) {
  survSecGrids = [];
  const tex = makeSurvSecGridTex();
  const housingMat = new THREE.MeshStandardMaterial({ color: 0x20252a, roughness: 0.52, metalness: 0.58 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x434c54, roughness: 0.40, metalness: 0.65 });

  // Lower-floor supply rooms: East Supply Room & West Storage Room
  const configs = [
    { name: 'SUPPLY ROOM', x: sx + 14.1, zCenter: 0, zRange: 1.75, gridW: 2.35, gridD: 1.55, phase: 0.0, speed: 0.85 },
    { name: 'STORAGE',     x: sx - 14.1, zCenter: 0, zRange: 1.75, gridW: 2.35, gridD: 1.55, phase: 2.1, speed: 0.78 }
  ];

  for (const cfg of configs) {
    const mountY = y1 + h - 0.06;
    const mount = new THREE.Group();
    mount.position.set(cfg.x, mountY, cfg.zCenter);
    addObj(mount);

    // Ceiling plate & collar
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.22, 0.07, 16), housingMat);
    plate.position.y = -0.02;
    mount.add(plate);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.14, 12), trimMat);
    stem.position.y = -0.10;
    mount.add(stem);

    // Panning camera gimbal head
    const head = new THREE.Group();
    head.position.set(0, -0.18, 0);
    mount.add(head);

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.26), housingMat);
    head.add(body);
    const hood = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.03, 0.12), trimMat);
    hood.position.set(0, 0.06, 0.11);
    head.add(hood);
    const lensMat = new THREE.MeshStandardMaterial({
      color: 0xffffff, emissive: 0xdff6ff, emissiveIntensity: 2.2, roughness: 0.2
    });
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.044, 0.05, 12), lensMat);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(0, -0.01, 0.13);
    head.add(lens);

    // Projected visible white light grid on the floor
    const gridMat = new THREE.MeshBasicMaterial({
      map: tex,
      color: 0xf4fbff,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const gridMesh = new THREE.Mesh(new THREE.PlaneGeometry(cfg.gridW, cfg.gridD), gridMat);
    gridMesh.rotation.x = -Math.PI / 2;
    gridMesh.position.set(cfg.x, y1 + 0.025, cfg.zCenter);
    addObj(gridMesh);

    // Translucent volumetric scan cone connecting camera head to projected grid
    const dropH = mountY - 0.18 - (y1 + 0.025);
    const coneMat = new THREE.MeshBasicMaterial({
      color: 0xe8f6ff,
      transparent: true,
      opacity: 0.085,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const coneGeo = new THREE.CylinderGeometry(0.05, cfg.gridW * 0.44, dropH, 4, 1, true);
    coneGeo.rotateY(Math.PI / 4);
    coneGeo.translate(0, -dropH * 0.5, 0);
    const cone = new THREE.Mesh(coneGeo, coneMat);
    cone.scale.set(1, 1, cfg.gridD / cfg.gridW);
    cone.position.set(cfg.x, mountY - 0.18, cfg.zCenter);
    addObj(cone);

    // Ceiling strobe PointLight (quiet white tint normally, bright flashing red in alarm)
    const light = new THREE.PointLight(0xeef8ff, 0.55, 8.5, 1.7);
    light.position.set(cfg.x, y1 + h - 0.35, cfg.zCenter);
    addObj(light);

    survSecGrids.push({
      name: cfg.name,
      x: cfg.x,
      yFloor: y1,
      camY: mountY - 0.18,
      dropH,
      zCenter: cfg.zCenter,
      zRange: cfg.zRange,
      gridW: cfg.gridW,
      gridD: cfg.gridD,
      phase: cfg.phase,
      speed: cfg.speed,
      curZ: cfg.zCenter,
      cooldown: 0,
      head,
      lensMat,
      gridMesh,
      gridMat,
      cone,
      coneMat,
      light
    });
  }
}

function stopSurvSecGridAlarm() {
  survSecGridAlarmT = 0;
  survSecGridAlarmActive = false;
  stopClip(klaxonAlarmSnd);
  for (const g of survSecGrids) {
    g.lensMat.color.setHex(0xffffff);
    g.lensMat.emissive.setHex(0xdff6ff);
    g.lensMat.emissiveIntensity = 2.2;
    g.gridMat.color.setHex(0xf4fbff);
    g.gridMat.opacity = 0.78;
    g.coneMat.color.setHex(0xe8f6ff);
    g.coneMat.opacity = 0.085;
    g.light.color.setHex(0xeef8ff);
    g.light.intensity = 0.55;
  }
}

function triggerSurvSecGridAlarm(grid, px, pz) {
  survSecGridAlarmActive = true;
  survSecGridAlarmT = 8.5;
  grid.cooldown = 3.2;
  startKlaxonAlarm();
  toast('SECURITY GRID TRIPPED — ' + grid.name + ' ALARM!');

  // Immediately draw Xenomorph & Working Joes straight to your location
  if (survAlien && survAlien.root.visible && survAlienStunT <= 0 && survAlienState !== 'fleeing' && survAlienState !== 'chase') {
    survAlienState = 'search';
    survAlienSearchT = 9.0;
    survAlienSearchX = px;
    survAlienSearchY = SURV_Y;
    survAlienSearchZ = pz;
    survAlienSearchHissed = false;
  }
  if (survJoeGroup && survJoeGroup.visible && survJoeState !== 'stunned' && survJoeState !== 'chase') {
    survJoeState = 'search';
    survJoeSearchT = 8.5;
    survJoeSearchX = px;
    survJoeSearchZ = pz;
    survJoeSearchLooked = false;
  }
  if (survJoe2Group && survJoe2Group.visible && survJoe2State !== 'stunned' && survJoe2State !== 'chase') {
    survJoe2State = 'search';
    survJoe2SearchT = 8.5;
    survJoe2SearchX = px;
    survJoe2SearchZ = pz;
    survJoe2SearchLooked = false;
  }
}

function updateSurvSecGrids(dt) {
  if (!survSecGrids.length) return;
  if (survSecGridAlarmActive) {
    survSecGridAlarmT -= dt;
    if (survSecGridAlarmT <= 0) {
      stopSurvSecGridAlarm();
    }
  }
  const now = performance.now();
  const flashOn = survSecGridAlarmActive && (Math.floor(now / 160) % 2 === 0);
  const canDetect = survivorActive && state === 'play' && !survInVent && !isPlayerHiddenInSurvLocker();
  const px = player.pos.x, pz = player.pos.z, py = player.pos.y;
  const visState = survSecGridAlarmActive ? (flashOn ? 2 : 1) : 0;

  for (const g of survSecGrids) {
    if (g.cooldown > 0) g.cooldown -= dt;
    // Slow down slightly during active alarm while tracking sweep continues
    g.phase += dt * g.speed * (survSecGridAlarmActive ? 0.55 : 1.0);
    const targetZ = g.zCenter + Math.sin(g.phase) * g.zRange;
    g.curZ = targetZ;

    // Move floor grid projection & tilt camera head + volumetric cone toward it
    g.gridMesh.position.z = targetZ;
    const dz = targetZ - g.zCenter;
    const tiltX = Math.atan2(dz, g.dropH);
    g.head.rotation.x = tiltX;
    g.cone.rotation.x = -tiltX;
    const stretch = Math.hypot(g.dropH, dz) / g.dropH;
    g.cone.scale.set(1, stretch, g.gridD / g.gridW);

    // Visual state: white scan vs flashing red alarm (only mutate colors when state changes)
    if (g._visState !== visState) {
      g._visState = visState;
      if (visState === 2) {
        g.lensMat.color.setHex(0xff2a2a);
        g.lensMat.emissive.setHex(0xff1111);
        g.lensMat.emissiveIntensity = 3.8;
        g.gridMat.color.setHex(0xff2222);
        g.gridMat.opacity = 0.94;
        g.coneMat.color.setHex(0xff2222);
        g.coneMat.opacity = 0.20;
        g.light.color.setHex(0xff1818);
        g.light.intensity = 3.0;
      } else if (visState === 1) {
        g.lensMat.color.setHex(0x550000);
        g.lensMat.emissive.setHex(0x220000);
        g.lensMat.emissiveIntensity = 0.6;
        g.gridMat.color.setHex(0xaa1111);
        g.gridMat.opacity = 0.32;
        g.coneMat.color.setHex(0x660000);
        g.coneMat.opacity = 0.04;
        g.light.color.setHex(0xff1818);
        g.light.intensity = 0.25;
      } else {
        g.lensMat.color.setHex(0xffffff);
        g.lensMat.emissive.setHex(0xdff6ff);
        g.lensMat.emissiveIntensity = 2.2;
        g.gridMat.color.setHex(0xf4fbff);
        g.coneMat.color.setHex(0xe8f6ff);
        g.coneMat.opacity = 0.08;
        g.light.color.setHex(0xeef8ff);
        g.light.intensity = 0.55;
      }
    }
    if (visState === 0) {
      g.gridMat.opacity = 0.72 + Math.sin(now * 0.004 + g.phase) * 0.08;
    }

    // Detection check: player steps into the projected light grid on the lower floor
    if (canDetect && g.cooldown <= 0 && !survInWing(px) && Math.abs(py - EYE - g.yFloor) < 0.85) {
      const halfW = g.gridW * 0.5 + 0.10;
      const halfD = g.gridD * 0.5 + 0.10;
      if (Math.abs(px - g.x) <= halfW && Math.abs(pz - g.curZ) <= halfD) {
        triggerSurvSecGridAlarm(g, px, pz);
      }
    }
  }
}

function resetSurvivor() {
  stopSurvSecGridAlarm();
  survStarted = false;
  survInVent = false;
  survVentId = 0;
  survVentFloor = 1;
  survCeilVentIdx = -1;
  survCeilVentTimer = 0;
  survCeilVentCooldown = 6.0;
  survCeilVentShifts = 0;
  survCeilDropT = 0;
  survCeilThudT = 0;
  for (const cv of survCeilingVents) { cv.wantOpen = 0; cv.openT = 0; if (cv.dropGrp) cv.dropGrp.visible = false; }
  survEyeCur = EYE;
  hasSurvTracker = false;
  if (survTrackerPickup) survTrackerPickup.visible = true;
  survTrackerOut = false;
  survTrackerLift = 0;
  survTrackerAlertT = 0;
  if (survTrackerGroup) survTrackerGroup.visible = false;
  survNoisemakerCount = 0;
  survAlienNoiseT = 0;
  survAlienNoiseHissed = false;
  if (survNoisemakerPickup) survNoisemakerPickup.visible = true;
  survFlashGateDone = false;
  survFlashGateOpen = 0;
  survFlashCount = 0;
  if (survFlashGateMesh) survFlashGateMesh.position.y = SURV_Y;
  if (survFlashPadLight) {
    survFlashPadLight.color.setHex(0xff8822);
    if (survFlashPadLight.userData.ledMat) {
      survFlashPadLight.userData.ledMat.color.setHex(0xffaa33);
      survFlashPadLight.userData.ledMat.emissive.setHex(0xff6611);
    }
  }
  if (survFlashPickup) survFlashPickup.visible = true;
  if (survFlashActive) {
    if (survFlashActive.mesh) scene.remove(survFlashActive.mesh);
    if (survFlashActive.light) scene.remove(survFlashActive.light);
    if (survFlashActive.ring) scene.remove(survFlashActive.ring);
    survFlashActive = null;
  }
  if (survNoisemakerActive) {
    if (survNoisemakerActive.mesh) scene.remove(survNoisemakerActive.mesh);
    if (survNoisemakerActive.light) scene.remove(survNoisemakerActive.light);
    if (survNoisemakerActive.ring) scene.remove(survNoisemakerActive.ring);
    survNoisemakerActive = null;
  }
  document.body.classList.remove('tracker-out');
  stopClip(ventMoveSnd);
  survTime = 0;
  survReadyDoorOpen = false;
  survReadyDoorLift = 0;
  if (survReadyDoorMesh) survReadyDoorMesh.position.y = SURV_Y + 1.19;
  hasFlamethrower = false;
  flameFuel = 100;
  survTookPrep = false;
  survUsedLocker = false;
  if (survFlamePickup) survFlamePickup.visible = true;
  if (flamethrowerGroup) flamethrowerGroup.visible = false;
  survCards = 0;
  survCard1Got = false;
  survCard2Got = false;
  survCard3Got = false;
  survCard4Got = false;
  if (survCard1Group) survCard1Group.visible = true;
  if (survCard2Group) survCard2Group.visible = true;
  if (survCard3Group) survCard3Group.visible = true;
  if (survCard4Group) survCard4Group.visible = true;
  survDataDeleted = false;
  survRadioOn = false;
  survRadioT = 0;
  survRadioBeepT = 0;
  stopClip(survRadioSnd);
  stopClip(survAdSnd);
  survAdCooldown = 22 + Math.random() * 14;
  if (survRadioLedMat) { survRadioLedMat.emissive.setHex(0xff3020); survRadioLedMat.emissiveIntensity = 0.7; }
  if (survRadioLight) survRadioLight.intensity = 0;
  if (survDataScreen && survDataReadyTex) {
    setEmissiveMap(survDataScreen.material, survDataReadyTex);
  }
  survJoeBurnT = 0;
  survStairLocked = false;
  survStairCountdown = 0;
  survStairDoorDrop = 0;
  closeSecurityTuner();
  if (survStairDoorMesh) survStairDoorMesh.position.y = SURV_Y + 1.6;
  if (survLockdownLight) survLockdownLight.material.emissive.setHex(0xff2a20);
  survGenProgress = 0;
  survGenDone = false;
  if (survGenLever) survGenLever.rotation.z = -0.55;
  if (survGenLight) survGenLight.color.setHex(0xff3828);
  survElevDoorOpen = 0;
  if (survElevDoorMesh) survElevDoorMesh.position.y = SURV_Y + 1.2;
  if (survElevLight) survElevLight.color.setHex(0xff2a20);
  survLocker1Open = false;
  survLocker2Open = false;
  survLocker3Open = false;
  survLocker4Open = false;
  hasStunBaton = false;
  stunCharges = 0;
  stunCooldown = 0;
  stunSwingT = 0;
  if (survStunPickup) survStunPickup.visible = true;
  for (const e of survGlbLockers) {
    e.openT = 0;
    e.ripped = false;
    e.ripT = 0;
    if (e.xenoAction) e.xenoAction.stop();
    if (e.action && e.mixer) {
      e.action.reset();
      e.action.play();
      e.action.paused = true;
      e.action.time = 0;
      e.mixer.update(0);
    }
  }
  const joeStarts = [[SURV_X + 10.5, -8.5], [SURV_X - 10.5, -8.5], [SURV_X - 10.5, 7.0], [SURV_X + 10.5, 7.0]];
  const joeIdx = Math.floor(Math.random() * joeStarts.length);
  survJoeState = 'patrol';
  survJoeSearchT = 0; survJoeSearchLooked = false;
  survJoeWP = (joeIdx + 1) % joeStarts.length;
  survJoeStunT = 0;
  survJoeVoiceCooldown = 0;
  survJoeStepT = 0;
  if (survJoeGroup) {
    survJoeGroup.visible = false;
    survJoeGroup.position.set(joeStarts[joeIdx][0], SURV_Y, joeStarts[joeIdx][1]);
    survJoeGroup.rotation.set(0, 0, 0);
  }
  if (survJoeLeftEye) { survJoeLeftEye.material.color.setHex(0xf2f6ff); survJoeLeftEye.material.emissive.setHex(0xdbe6ff); }
  if (survJoeRightEye) { survJoeRightEye.material.color.setHex(0xf2f6ff); survJoeRightEye.material.emissive.setHex(0xdbe6ff); }
  survJoe2State = 'patrol';
  survJoe2EmergeT = 0;
  survJoe2SearchT = 0; survJoe2SearchLooked = false;
  survJoe2WP = 0; survJoe2StunT = 0; survJoe2VoiceCooldown = 0; survJoe2StepT = 0; survJoe2BurnT = 0;
  if (survJoe2Group) {
    survJoe2Group.visible = false;
    survJoe2Group.position.set(survWingOrigin() + 10.5, SURV_Y, 8.0);
    survJoe2Group.rotation.set(0, 0, 0);
  }
  if (survJoe2AmbushLight) survJoe2AmbushLight.visible = false;
  if (survJoe2LeftEye) { survJoe2LeftEye.material.color.setHex(0xf2f6ff); survJoe2LeftEye.material.emissive.setHex(0xdbe6ff); survJoe2LeftEye.material.emissiveIntensity = 2.0; }
  if (survJoe2RightEye) { survJoe2RightEye.material.color.setHex(0xf2f6ff); survJoe2RightEye.material.emissive.setHex(0xdbe6ff); survJoe2RightEye.material.emissiveIntensity = 2.0; }
  survSkelState = 'patrol';
  survSkelSearchT = 0;
  survSkelWP = 0;
  survSkelStunT = 0;
  survSkelBurnT = 0;
  survSkelWalkT = 0;
  survSkelAnimT = 0;
  if (survSkelGroup) {
    survSkelGroup.visible = false;
    survSkelGroup.position.set(SURV_X + 9.5, SURV_Y, 7.0);
    survSkelGroup.rotation.set(0, yawForXZ(-1, 0), 0);
  }
  const alienStarts = [[SURV_X + 10.5, SURV_Y, -8.5], [SURV_X - 10.5, SURV_Y, -8.5], [SURV_X - 10.5, SURV_Y, 7.0], [SURV_X + 10.5, SURV_Y, 7.0]];
  const alienIdx = Math.floor(Math.random() * alienStarts.length);
  survAlienState = 'patrol';
  if (survAlien) {
    survAlien._ventKill = false;
    survAlien._ceilRising = false;
    survAlien.root.scale.setScalar(1.0);
    survAlien.root.rotation.x = 0;
  }
  survAlienSearchT = 0; survAlienSearchHissed = false;
  survAlienVentId = 1; survAlienVentT = 0; survAlienVentDur = 0;
  survAlienVentFromX = survAlienVentFromY = survAlienVentFromZ = 0;
  survAlienVentToX = survAlienVentToY = survAlienVentToZ = 0;
  survAlienFloor = 1;
  survAlienStepT = 0;
  survAlienStunT = 0;
  survAlienFleeT = 0;
  survAlienWP = (alienIdx + 1) % alienStarts.length;
  survAlienHealth = 1.0;
  survPingT = 0;
  if (survAlien) {
    survAlien._customAnim = null;
    survAlien._fearT = 0;
    survAlien.root.visible = false;
    survAlien.root.position.set(alienStarts[alienIdx][0], alienStarts[alienIdx][1], alienStarts[alienIdx][2]);
  }
  survScavState = 'guard';
  survScavShotCd = 0.45;
  survScavFlash = 0;
  survScavAttackT = 0;
  survScavShots = 0;
  if (survScavGroup) {
    survScavGroup.visible = true;
    survScavGroup.position.set(survWingOrigin() - 12.6, SURV_Y, 4.6);
    survScavGroup.rotation.set(0, yawForXZ(1, 0), 0);
  }
  if (survScavArmL) survScavArmL.rotation.x = 0.25;
  if (survScavArmR) survScavArmR.rotation.x = 0.45;
  if (survScavGun) { survScavGun.visible = true; survScavGun.position.set(survWingOrigin() - 12.2, SURV_Y + 1.24, 4.6); survScavGun.rotation.set(0, yawForXZ(1, 0), 0); }
  if (survScavMuzzleLight) survScavMuzzleLight.intensity = 0;
  if (survScavTracer) survScavTracer.visible = false;
  if (survScavBlood) survScavBlood.visible = false;
}

function startSurvivor() {
  try { ensureAudio(); } catch (e) {}
  document.getElementById('menu').classList.add('hidden');
  document.getElementById('end').classList.remove('show');
  document.body.classList.remove('dying', 'can-flee');
  if (level1Group) level1Group.visible = false;
  if (level2Group) level2Group.visible = false;
  if (level3Group) level3Group.visible = false;
  if (elevGroup) elevGroup.visible = false;
  if (elev2Group) elev2Group.visible = false;
  if (survivorGroup) survivorGroup.visible = true;
  if (nostromoStars) nostromoStars.visible = false;
  bayActive = false;
  upperActive = false;
  level3Active = false;
  level4Active = false;
  level5Active = false;
  survivorActive = true;

  resetSurvivor();
  player.pos.set(SURV_X, SURV_Y + EYE, 13.8);
  yaw = 0;
  pitch = 0;
  roll = 0;
  state = 'play';
  toast('SURVIVOR MODE: THE BASEMENT — LEAVE READY ROOM TO START CLOCK');
  const lock = canvas.requestPointerLock && canvas.requestPointerLock();
  if (lock && lock.catch) lock.catch(() => {});
}

function interactSurvReadyDoor() {
  if (!survivorActive || survReadyDoorOpen) return;
  survReadyDoorOpen = true;
  if (survSkelGroup) {
    survSkelGroup.visible = true;
    if (survSkelGroup.children.length === 0) {
      toast('alien_isolation_xenomorph_rig.glb NOT LOADED — OPEN VIA http://localhost:8000');
    }
  }
  hydraulic();
  playDoorSound();
  if (!survSkelGroup || survSkelGroup.children.length > 0) {
    toast('CLOCK STARTED — FIND UPPER FLOOR GENERATOR!');
  }
}

function pickupSurvStun() {
  if (!survivorActive || hasStunBaton) return;
  hasStunBaton = true;
  activeWeapon = 'stun';
  stunCharges = 4;
  survTookPrep = true;
  if (survStunPickup) survStunPickup.visible = false;
  playWeaponPickup();
  scoreBlip();
  toast('STUN BATON (4 CHARGES) — CLICK / [G] TO SHOCK · [1-2 / Q / SCROLL] TO SWITCH');
}

function pickupSurvFlame() {
  if (!survivorActive || hasFlamethrower) return;
  hasFlamethrower = true;
  activeWeapon = 'flame';
  flameFuel = 100;
  survTookPrep = true;
  if (survFlamePickup) survFlamePickup.visible = false;
  playWeaponPickup();
  scoreBlip();
  toast('FLAMETHROWER (100% FUEL) — CLICK / [F] TO FIRE · [1-2 / Q / SCROLL] TO SWITCH');
}

function pickupSurvTracker() {
  if (!survivorActive || hasSurvTracker) return;
  hasSurvTracker = true;
  if (survTrackerPickup) survTrackerPickup.visible = false;
  playWeaponPickup();
  scoreBlip();
  toast('MOTION TRACKER — PRESS [M / TAB] TO TOGGLE (ATTRACTS ENEMIES!)');
}

function pickupSurvNoisemaker() {
  if (!survivorActive || !survNoisemakerPickup || !survNoisemakerPickup.visible) return;
  survNoisemakerCount += 2;
  survNoisemakerPickup.visible = false;
  playWeaponPickup();
  scoreBlip();
  toast('NOISEMAKER x2 — PRESS [N] TO THROW & DISTRACT THE XENOMORPH');
}

function throwSurvNoisemaker() {
  if (!survivorActive || state !== 'play' || survNoisemakerCount <= 0) return;
  if (isPlayerHiddenInSurvLocker() || isPlayerHiddenInSurvVent()) {
    toast('STEP OUT TO THROW A NOISEMAKER');
    return;
  }
  survNoisemakerCount -= 1;
  if (survNoisemakerActive) {
    if (survNoisemakerActive.mesh) scene.remove(survNoisemakerActive.mesh);
    if (survNoisemakerActive.light) scene.remove(survNoisemakerActive.light);
    if (survNoisemakerActive.ring) scene.remove(survNoisemakerActive.ring);
    survNoisemakerActive = null;
  }
  const grp = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 0.22, 12),
    new THREE.MeshStandardMaterial({ color: 0x3b444b, metalness: 0.75, roughness: 0.3 })
  );
  body.rotation.z = Math.PI / 2;
  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(0.066, 0.066, 0.055, 12),
    new THREE.MeshStandardMaterial({ color: 0xffb347, emissive: 0xff8c1a, emissiveIntensity: 2.0, roughness: 0.2 })
  );
  band.rotation.z = Math.PI / 2;
  grp.add(body, band);
  const startPos = player.pos.clone();
  startPos.y -= 0.18;
  const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).normalize();
  startPos.addScaledVector(fwd, 0.45);
  grp.position.copy(startPos);
  scene.add(grp);

  const nmLt = new THREE.PointLight(0xffaa33, 2.2, 7.5, 1.8);
  nmLt.position.copy(startPos);
  scene.add(nmLt);

  const nmRg = new THREE.Mesh(
    new THREE.RingGeometry(0.18, 0.24, 24),
    new THREE.MeshBasicMaterial({ color: 0xffaa33, side: THREE.DoubleSide, transparent: true, opacity: 0.0 })
  );
  nmRg.rotation.x = -Math.PI / 2;
  nmRg.visible = false;
  scene.add(nmRg);

  const floorY = SURV_Y;
  survNoisemakerActive = {
    mesh: grp,
    light: nmLt,
    ring: nmRg,
    pos: startPos,
    vel: fwd.multiplyScalar(9.0).add(new THREE.Vector3(0, 2.8, 0)),
    floorY,
    landed: false,
    bounced: false,
    t: 0,
    beepT: 0.15
  };
  noiseBurst(0.10, 0.22, 680);
  toast('NOISEMAKER THROWN (' + survNoisemakerCount + ' LEFT)');
}

function interactSurvFlashGate() {
  if (!survivorActive || survFlashGateDone || tunerOpen) return;
  openSecurityTuner('survFlashGate');
}

function pickupSurvFlash() {
  if (!survivorActive || !survFlashPickup || !survFlashPickup.visible) return;
  if (!survFlashGateDone || survFlashGateOpen <= 0.5) {
    deny();
    toast('SECURITY GATE LOCKED — HACK THE KEYPAD FIRST');
    return;
  }
  survFlashCount += 2;
  survFlashPickup.visible = false;
  playWeaponPickup();
  scoreBlip();
  toast('FLASHBANG x2 — PRESS [B] TO THROW & STUN ENEMIES');
}

function triggerFlashbangScreen() {
  let el = document.getElementById('flashbang-overlay');
  if (!el) {
    el = document.createElement('div');
    el.id = 'flashbang-overlay';
    el.style.cssText = 'position:fixed;inset:0;background:#f4fbff;pointer-events:none;z-index:999;opacity:0;transition:opacity 0.55s ease-out;';
    document.body.appendChild(el);
  }
  el.style.transition = 'none';
  el.style.opacity = '0.82';
  requestAnimationFrame(() => {
    el.style.transition = 'opacity 0.55s ease-out';
    el.style.opacity = '0';
  });
}

function throwSurvFlashbang() {
  if (!survivorActive || state !== 'play' || survFlashCount <= 0) return;
  if (isPlayerHiddenInSurvLocker() || isPlayerHiddenInSurvVent()) {
    toast('STEP OUT TO THROW A FLASHBANG');
    return;
  }
  survFlashCount -= 1;
  if (survFlashActive) {
    if (survFlashActive.mesh) scene.remove(survFlashActive.mesh);
    if (survFlashActive.light) scene.remove(survFlashActive.light);
    if (survFlashActive.ring) scene.remove(survFlashActive.ring);
    survFlashActive = null;
  }
  const grp = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.052, 0.052, 0.2, 12),
    new THREE.MeshStandardMaterial({ color: 0xd8e4ee, metalness: 0.72, roughness: 0.25 })
  );
  body.rotation.z = Math.PI / 2;
  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(0.058, 0.058, 0.048, 12),
    new THREE.MeshStandardMaterial({ color: 0x8be9ff, emissive: 0x4fd2ff, emissiveIntensity: 2.2, roughness: 0.2 })
  );
  band.rotation.z = Math.PI / 2;
  grp.add(body, band);
  const startPos = player.pos.clone();
  startPos.y -= 0.18;
  const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).normalize();
  startPos.addScaledVector(fwd, 0.45);
  grp.position.copy(startPos);
  scene.add(grp);

  const fbLt = new THREE.PointLight(0xd8f6ff, 1.5, 16, 1.3);
  fbLt.position.copy(startPos);
  scene.add(fbLt);

  const fbRg = new THREE.Mesh(
    new THREE.RingGeometry(0.2, 0.32, 24),
    new THREE.MeshBasicMaterial({ color: 0xe6faff, side: THREE.DoubleSide, transparent: true, opacity: 0 })
  );
  fbRg.rotation.x = -Math.PI / 2;
  fbRg.visible = false;
  scene.add(fbRg);

  const floorY = SURV_Y;
  survFlashActive = {
    mesh: grp,
    light: fbLt,
    ring: fbRg,
    pos: startPos,
    vel: fwd.multiplyScalar(9.5).add(new THREE.Vector3(0, 2.9, 0)),
    floorY,
    bounced: false,
    detonated: false,
    fuse: 1.05,
    blastT: 0
  };
  noiseBurst(0.09, 0.2, 760);
  toast('FLASHBANG OUT (' + survFlashCount + ' LEFT)');
}

function pickupSurvCard(n) {
  if (!survivorActive) return;
  if (n === 1 && !survCard1Got) {
    survCard1Got = true;
    survCards += 1;
    if (survCard1Group) survCard1Group.visible = false;
    scoreBlip();
    toast('DIPPING BIRD (' + survCards + '/4) — +2000 PTS');
  } else if (n === 2 && !survCard2Got) {
    survCard2Got = true;
    survCards += 1;
    if (survCard2Group) survCard2Group.visible = false;
    scoreBlip();
    toast('LAVA LAMP (' + survCards + '/4) — +2000 PTS');
  } else if (n === 3 && !survCard3Got) {
    survCard3Got = true;
    survCards += 1;
    if (survCard3Group) survCard3Group.visible = false;
    scoreBlip();
    toast('LAVA LAMP (' + survCards + '/4) — +2000 PTS');
  } else if (n === 4 && !survCard4Got) {
    survCard4Got = true;
    survCards += 1;
    if (survCard4Group) survCard4Group.visible = false;
    scoreBlip();
    toast('DIPPING BIRD (' + survCards + '/4) — +2000 PTS');
  }
}

function interactSurvData() {
  if (!survivorActive || survDataDeleted) return;
  survDataDeleted = true;
  playSharpButton();
  if (survDataScreen && survDataDoneTex) {
    setEmissiveMap(survDataScreen.material, survDataDoneTex);
  }
  scoreBlip();
  toast('SYSTEM DATA DELETED (+7000 PTS)');
}

function lureThreatsToSurvRadio() {
  const rx = survWingOrigin() + 14.9, ry = SURV_Y, rz = -8.35;
  if (survAlien && survAlien.root.visible && survAlienStunT <= 0 && survAlienState !== 'fleeing' && survAlienState !== 'chase') {
    survAlienState = 'search';
    survAlienSearchT = 7.5;
    survAlienSearchX = rx;
    survAlienSearchY = ry;
    survAlienSearchZ = rz;
    survAlienSearchHissed = false;
  }
  if (survJoeGroup && survJoeGroup.visible && survJoeState !== 'stunned' && survJoeState !== 'chase') {
    survJoeState = 'search';
    survJoeSearchT = 7.0;
    survJoeSearchX = rx;
    survJoeSearchZ = rz;
    survJoeSearchLooked = false;
  }
  if (survJoe2Group && survJoe2Group.visible && survJoe2State !== 'stunned' && survJoe2State !== 'chase') {
    survJoe2State = 'search';
    survJoe2SearchT = 7.0;
    survJoe2SearchX = rx;
    survJoe2SearchZ = rz;
    survJoe2SearchLooked = false;
  }
}

function interactSurvRadio() {
  if (!survivorActive) return;
  survRadioOn = !survRadioOn;
  playSharpButton();
  if (survRadioOn) {
    survRadioT = 12.0;
    survRadioBeepT = 0.05;
    if (!survRadioSnd) {
      survRadioSnd = new Audio('assets/audio/badly%20distorted%20voice%20transmission.mp3');
      survRadioSnd.loop = true;
      survRadioSnd.volume = 0.72;
    }
    survRadioSnd.currentTime = 0;
    survRadioSnd.play().catch(() => {});
    lureThreatsToSurvRadio();
    toast('RADIO ON — LURING NEARBY THREATS!');
  } else {
    survRadioT = 0;
    stopClip(survRadioSnd);
    if (survRadioLedMat) { survRadioLedMat.emissive.setHex(0xff3020); survRadioLedMat.emissiveIntensity = 0.7; }
    if (survRadioLight) survRadioLight.intensity = 0;
    toast('RADIO OFF');
  }
}

function ensureSecurityTunerDom() {
  const codeEl = document.getElementById('tuner-code');
  const gridEl = document.getElementById('tuner-grid');
  if (!codeEl || !gridEl) return false;
  if (tunerSlotEls.length !== 3 || codeEl.children.length !== 3) {
    codeEl.textContent = '';
    tunerSlotEls = [];
    for (let i = 0; i < 3; i++) {
      const slot = document.createElement('div');
      slot.className = 'tuner-slot';
      codeEl.appendChild(slot);
      tunerSlotEls.push(slot);
    }
  }
  if (tunerCellEls.length !== TUNER_SYMBOLS.length || gridEl.children.length !== TUNER_SYMBOLS.length) {
    gridEl.textContent = '';
    tunerCellEls = [];
    for (let i = 0; i < TUNER_SYMBOLS.length; i++) {
      const cell = document.createElement('div');
      cell.className = 'tuner-cell';
      cell.textContent = TUNER_SYMBOLS[i];
      gridEl.appendChild(cell);
      tunerCellEls.push(cell);
    }
  }
  return true;
}

function renderSecurityTuner(updateSymbols = false) {
  if (!ensureSecurityTunerDom()) return;
  for (let i = 0; i < tunerSlotEls.length; i++) {
    const slot = tunerSlotEls[i];
    if (updateSymbols && tunerCode[i] !== undefined) slot.textContent = tunerCode[i];
    slot.classList.toggle('locked', i < tunerStep);
    slot.classList.toggle('active', i === tunerStep);
  }
  for (let i = 0; i < tunerCellEls.length; i++) {
    tunerCellEls[i].classList.toggle('cursor', i === tunerIdx);
  }
}

function openSecurityTuner(target = 'survLockdown') {
  if (tunerTimer) { clearInterval(tunerTimer); tunerTimer = null; }
  tunerTarget = target;
  tunerOpen = true;
  tunerStep = 0;
  tunerIdx = 0;
  tunerTick = 0;
  tunerCode = [];
  const pool = [...TUNER_SYMBOLS];
  for (let i = 0; i < 3; i++) {
    const pick = Math.floor(Math.random() * pool.length);
    tunerCode.push(pool.splice(pick, 1)[0]);
  }
  renderSecurityTuner(true);
  const el = document.getElementById('security-tuner');
  if (el) { el.classList.add('show'); el.setAttribute('aria-hidden', 'false'); }
  if (document.pointerLockElement === canvas) document.exitPointerLock();
  blip(680, 0.08, 'square', 0.06);
  tunerTimer = setInterval(() => {
    if (!tunerOpen || state !== 'play') return;
    tunerIdx = (tunerIdx + 1) % TUNER_SYMBOLS.length;
    blip(420, 0.025, 'triangle', 0.025);
    renderSecurityTuner();
  }, 420);
}

function closeSecurityTuner() {
  tunerOpen = false;
  if (tunerTimer) { clearInterval(tunerTimer); tunerTimer = null; }
  const el = document.getElementById('security-tuner');
  if (el) { el.classList.remove('show'); el.setAttribute('aria-hidden', 'true'); }
}

function pressSecurityTunerF() {
  if (!tunerOpen) return;
  if (TUNER_SYMBOLS[tunerIdx] === tunerCode[tunerStep]) {
    blip(860 + tunerStep * 150, 0.10, 'sine', 0.08);
    tunerStep++;
    if (tunerStep >= 3) {
      scoreBlip();
      closeSecurityTuner();
      playSharpButton();
      if (tunerTarget === 'bayGate') {
        bayCraftGateOpen = true;
        hydraulic();
        toast('ACCESS GRANTED — WORKBENCH GATE OPEN!');
      } else if (tunerTarget === 'survFlashGate') {
        survFlashGateDone = true;
        hydraulic();
        if (survFlashPadLight) {
          survFlashPadLight.color.setHex(0x39ff88);
          if (survFlashPadLight.userData.ledMat) {
            survFlashPadLight.userData.ledMat.color.setHex(0x39ff88);
            survFlashPadLight.userData.ledMat.emissive.setHex(0x20cc66);
          }
        }
        toast('ACCESS GRANTED — FLASHBANG GATE OPEN!');
      } else {
        survStairLocked = true;
        if (survLockdownLight) survLockdownLight.material.emissive.setHex(0x39ff88);
        hydraulic();
        noiseBurst(0.35, 0.35, 220);
        toast('WING DOOR OPEN (+5000 PTS)');
      }
    } else {
      renderSecurityTuner();
    }
  } else {
    deny();
    closeSecurityTuner();
    toast('ACCESS DENIED — MISSED SYMBOL!');
  }
}

function interactSurvLockdown() {
  if (!survivorActive || survStairLocked || survStairCountdown > 0 || tunerOpen) return;
  openSecurityTuner('survLockdown');
}

function interactSurvGenerator() {
  if (!survivorActive || survGenDone) return;
  survGenProgress = Math.min(1.0, survGenProgress + 0.34);
  noiseBurst(0.28, 0.32, 420);
  blip(240 + survGenProgress * 220, 0.14, 'sawtooth', 0.09);
  if (survAlien && survAlien.root.visible && survAlienState === 'patrol') {
    survAlienState = 'chase';
    screech();
    playAlienHiss();
  }
  if (survGenProgress >= 1.0) {
    survGenDone = true;
    if (survGenLever) survGenLever.rotation.z = 0.55;
    if (survGenLight) survGenLight.color.setHex(0x39ff88);
    if (survElevLight) survElevLight.color.setHex(0x39ff88);
    playGenPowerUp();
    scoreBlip();
    hydraulic();
    toast('POWER RESTORED — GET TO THE CENTRAL ELEVATOR!');
  } else {
    toast('CRANKING GENERATOR ' + Math.round(survGenProgress * 100) + '% — PRESS E AGAIN!');
  }
}

function playerInsideSurvLockerId() {
  if (!survivorActive) return 0;
  const wing = survInWing(player.pos.x);
  const dx = player.pos.x - (wing ? survWingOrigin() : SURV_X);
  const pz = player.pos.z;
  if (!wing) {
    if (dx <= -14.95 && dx >= -16.4 && pz >= 1.0 && pz <= 2.8) return 1;
    if (dx >= 14.95 && dx <= 16.4 && pz >= 1.0 && pz <= 2.8) return 3;
  } else {
    if (dx <= -14.95 && dx >= -16.4 && pz >= 1.0 && pz <= 2.8) return 4;
    if (dx >= 14.95 && dx <= 16.4 && pz >= -4.6 && pz <= -2.8) return 2;
  }
  return 0;
}

function triggerSurvJoe2Ambush(byPlayerOpen) {
  if (survJoe2State !== 'locker_dormant') return;
  survJoe2State = 'locker_emerge';
  survJoe2EmergeT = byPlayerOpen ? 1.25 : 0.95;
  if (survJoe2LockerId === 2) survLocker2Open = true;
  else survLocker4Open = true;
  if (survJoe2AmbushLight) survJoe2AmbushLight.visible = false;
  for (const eye of [survJoe2LeftEye, survJoe2RightEye]) {
    if (!eye) continue;
    eye.material.color.setHex(0xff0000);
    eye.material.emissive.setHex(0xff0000);
    eye.material.emissiveIntensity = 2.2;
  }
  playWorkingJoeLine();
  noiseBurst(0.18, 0.24, 130);
  playDoorSound();
  survJoe2VoiceCooldown = 6.5;
  toast(byPlayerOpen ? 'WORKING JOE WAS HIDING IN THE LOCKER!' : 'LOCKER BURST OPEN — WORKING JOE!');
}

function interactSurvLocker(n) {
  if (!survivorActive) return;
  survUsedLocker = true;
  let nowClosed = false;
  if (n === 1) { survLocker1Open = !survLocker1Open; nowClosed = !survLocker1Open; }
  else if (n === 2) { survLocker2Open = !survLocker2Open; nowClosed = !survLocker2Open; }
  else if (n === 3) { survLocker3Open = !survLocker3Open; nowClosed = !survLocker3Open; }
  else { survLocker4Open = !survLocker4Open; nowClosed = !survLocker4Open; }
  if (nowClosed) {
    // Prevent player from getting trapped in the closed locker door dead zone
    const origin = (n === 2 || n === 4) ? survWingOrigin() : SURV_X;
    const dx = player.pos.x - origin;
    const pz = player.pos.z;
    if ((n === 1 || n === 4) && pz >= 1.1 && pz <= 2.7) {
      if (dx <= -15.1 && dx > -15.72) player.pos.x = origin - 15.72;
      else if (dx > -15.1 && dx <= -14.72) player.pos.x = origin - 14.72;
    } else if (n === 3 && pz >= 1.1 && pz <= 2.7) {
      if (dx >= 15.1 && dx < 15.72) player.pos.x = origin + 15.72;
      else if (dx < 15.1 && dx >= 14.72) player.pos.x = origin + 14.72;
    } else if (n === 2 && pz >= -4.5 && pz <= -2.9) {
      if (dx >= 15.1 && dx < 15.72) player.pos.x = origin + 15.72;
      else if (dx < 15.1 && dx >= 14.72) player.pos.x = origin + 14.72;
    }
  }
  hydraulic();
  playDoorSound();
}

function survVentRoomAnchor(n) {
  const w = survWingOrigin();
  if (n === 1) return [SURV_X - 15.5, SURV_Y, -2.0, -Math.PI / 2];
  if (n === 2) return [w - 15.5, SURV_Y, 6.0, -Math.PI / 2];
  if (n === 3) return [SURV_X + 15.5, SURV_Y, -2.0, Math.PI / 2];
  if (n === 4) return [w + 15.5, SURV_Y, -8.0, Math.PI / 2];
  if (n === 5) return [SURV_X - 10.5, SURV_Y, -8.8, Math.PI];
  if (n === 6) return [SURV_X + 10.5, SURV_Y, -8.8, Math.PI];
  if (n === 7) return [w - 10.5, SURV_Y, -8.8, Math.PI];
  return [w + 10.5, SURV_Y, -8.8, Math.PI];
}

function survVentDuctPoint(n) {
  const [rx, ry, rz] = survVentRoomAnchor(n);
  if (n >= 5) return [rx, ry + 0.15, -10.8];
  const home = survOriginX(rx);
  const inX = rx < home ? home - 17.6 : home + 17.6;
  return [inX, ry + 0.15, rz];
}

// One wing side. West and east ducts do not meet. Segments are the duct centerlines.
function survVentNet(home, west, wing) {
  const s = west ? -1 : 1;
  const spineX = home + s * 17.6;
  const northZ = -10.8;
  const grateZ = wing ? (west ? 6.0 : -8.0) : -2.0;
  const spineHi = wing ? (west ? 6.65 : -7.35) : -1.35;
  const seg = (x0, z0, x1, z1) => ({ a: { x: x0, z: z0 }, b: { x: x1, z: z1 } });
  return {
    spineX: spineX,
    northZ: northZ,
    grateZ: grateZ,
    hallX: home + s * 10.5,
    segs: {
      spine: seg(spineX, -11.45, spineX, spineHi),
      north: seg(spineX, northZ, home + s * 9.85, northZ),
      grate: seg(spineX, grateZ, home + s * 16.46, grateZ),
      hall: seg(home + s * 10.5, northZ, home + s * 10.5, -9.95)
    }
  };
}

function survVentClamp(seg, x, z) {
  const abx = seg.b.x - seg.a.x;
  const abz = seg.b.z - seg.a.z;
  const len2 = abx * abx + abz * abz;
  let t = 0;
  if (len2 > 1e-8) t = ((x - seg.a.x) * abx + (z - seg.a.z) * abz) / len2;
  if (t < 0) t = 0;
  else if (t > 1) t = 1;
  const px = seg.a.x + abx * t;
  const pz = seg.a.z + abz * t;
  return { x: px, z: pz, d: Math.hypot(x - px, z - pz) };
}

function survVentNearest(net, x, z, prefer) {
  let best = null;
  let prefHit = null;
  for (const id of ['spine', 'north', 'grate', 'hall']) {
    const hit = survVentClamp(net.segs[id], x, z);
    hit.id = id;
    if (!best || hit.d < best.d) best = hit;
    if (id === prefer) prefHit = hit;
  }
  if (prefHit && prefHit.d <= best.d + 0.2) return prefHit;
  return best;
}

function survVentNext(from, to) {
  if (from === to) return from;
  if (from === 'hall') return 'north';
  if (from === 'grate') return 'spine';
  if (from === 'north') return to === 'hall' ? 'hall' : 'spine';
  return to === 'grate' ? 'grate' : 'north';
}

function survVentJoint(net, a, b) {
  if ((a === 'spine' && b === 'north') || (a === 'north' && b === 'spine')) return { x: net.spineX, z: net.northZ };
  if ((a === 'spine' && b === 'grate') || (a === 'grate' && b === 'spine')) return { x: net.spineX, z: net.grateZ };
  return { x: net.hallX, z: net.northZ };
}

function survVentStepOn(seg, joint, toward, dist) {
  let dirx = toward.x - joint.x;
  let dirz = toward.z - joint.z;
  if (Math.hypot(dirx, dirz) < 0.05) {
    const da = Math.hypot(seg.a.x - joint.x, seg.a.z - joint.z);
    const db = Math.hypot(seg.b.x - joint.x, seg.b.z - joint.z);
    if (da >= db) { dirx = seg.a.x - joint.x; dirz = seg.a.z - joint.z; }
    else { dirx = seg.b.x - joint.x; dirz = seg.b.z - joint.z; }
  }
  const len = Math.hypot(dirx, dirz) || 1;
  return survVentClamp(seg, joint.x + (dirx / len) * dist, joint.z + (dirz / len) * dist);
}

// At a corner, step onto the next run. Aiming at the joint itself stalls him there.
function survVentWaypoint(net, ax, az, gx, gz, prefer) {
  const here = survVentNearest(net, ax, az, prefer);
  const goal = survVentNearest(net, gx, gz, null);
  if (here.id === goal.id) return { x: goal.x, z: goal.z, seg: here.id };
  const nxt = survVentNext(here.id, goal.id);
  const joint = survVentJoint(net, here.id, nxt);
  if (Math.hypot(ax - joint.x, az - joint.z) < 0.45) {
    const toward = nxt === goal.id ? goal : survVentJoint(net, nxt, survVentNext(nxt, goal.id));
    const step = survVentStepOn(net.segs[nxt], joint, toward, 0.75);
    return { x: step.x, z: step.z, seg: nxt };
  }
  return { x: joint.x, z: joint.z, seg: here.id };
}

function survVentDuctGoal(n) {
  const [erx, ery, erz] = survVentRoomAnchor(n);
  const eHome = survOriginX(erx);
  const eInX = n >= 5 ? erx : (erx < eHome ? eHome - 17.6 : eHome + 17.6);
  const eInZ = n >= 5 ? -10.8 : erz;
  return { erx: erx, ery: ery, erz: erz, eInX: eInX, eInZ: eInZ };
}

function survVentSideExits(wing, west) {
  if (wing) return west ? [2, 7] : [4, 8];
  return west ? [1, 5] : [3, 6];
}

function survVentChaseGoal(net, wing, west, inVent, px, pz, exitId) {
  let id = exitId || 1;
  let goal = survVentDuctGoal(id);
  if (!inVent && survVentNearest(net, goal.eInX, goal.eInZ, null).d > 1.5) {
    let bestD = Infinity;
    for (const cand of survVentSideExits(wing, west)) {
      const g = survVentDuctGoal(cand);
      const d = Math.hypot(g.eInX - px, g.eInZ - pz);
      if (d < bestD) { bestD = d; id = cand; goal = g; }
    }
  }
  if (inVent) return { gx: px, gz: pz, exitId: id, erx: goal.erx, ery: goal.ery, erz: goal.erz, eInX: goal.eInX, eInZ: goal.eInZ };
  return { gx: goal.eInX, gz: goal.eInZ, exitId: id, erx: goal.erx, ery: goal.ery, erz: goal.erz, eInX: goal.eInX, eInZ: goal.eInZ };
}

function survPosInDuct(x, z) {
  if (z >= SURV_LINK_Z0 - 0.3 && z <= SURV_LINK_Z1 + 0.3 && x > SURV_X + 12.2 && x < survWingOrigin() - 12.2) return false;
  const home = survOriginX(x);
  return Math.abs(x - home) > 16.15 || z < -10.05;
}

// Pull a climb or a duct crawl back onto a floor. Wall ducts sit past the room
// (|x - wing origin| > 16.15) or north of z=-10.05. The ceiling shaft is anything above the floor.
function survAlienStandInRoom() {
  if (!survAlien) return;
  const root = survAlien.root;
  const p = root.position;
  const inDuct = survPosInDuct(p.x, p.z);
  if (inDuct) {
    let bestN = survAlienVentId || 1, bestD = Infinity;
    for (let n = 1; n <= 8; n++) {
      const [rx, ry, rz] = survVentRoomAnchor(n);
      const d = Math.hypot(rx - p.x, rz - p.z) + Math.abs(ry - p.y) * 0.25;
      if (d < bestD) { bestD = d; bestN = n; }
    }
    const [rx, ry, rz] = survVentRoomAnchor(bestN);
    p.set(rx, ry, rz);
    survAlienVentId = bestN;
  } else if (survAlien._ceilRising || p.y > SURV_Y + 0.45) {
    p.y = SURV_Y;
  }
  root.scale.setScalar(1);
  root.rotation.x = 0;
  survAlien._ceilRising = false;
}

function triggerSurvIrisVent(id, hold = 8.0) {
  const v = survIrisVents.find(e => e.id === id);
  if (v) v.holdT = Math.max(v.holdT, hold);
}

function playIrisVentAudio() {
  playDoorSound();
}

function interactSurvVent(n) {
  if (!survivorActive || state !== 'play') return;
  primeVentMoveAudio();
  if (!survInVent) {
    triggerSurvIrisVent(n, 2.5);
    playIrisVentAudio();
    playVentClimb();
    survInVent = true;
    survVentId = n;
    survVentFloor = (n === 2 || n === 4 || n === 7 || n === 8) ? 2 : 1;
    survEyeCur = VENT_EYE;
    if (n <= 4) {
      const [rx, ry, rz] = survVentRoomAnchor(n);
      const home = survOriginX(rx);
      const inX = rx < home ? home - 17.6 : home + 17.6;
      player.pos.set(inX, ry + 0.15 + VENT_EYE, rz);
      yaw = 0;
    } else {
      const [hx, hy] = survVentRoomAnchor(n);
      const home = survOriginX(hx);
      player.pos.set(hx, hy + 0.15 + VENT_EYE, -10.8);
      yaw = hx < home ? Math.PI / 2 : -Math.PI / 2;
    }
    toast('IN AIR VENTS — CRAWL OR PRESS [E] TO EXIT');
  } else {
    triggerSurvIrisVent(n, 2.5);
    playIrisVentAudio();
    playVentClimb();
    survInVent = false;
    survEyeCur = EYE;
    stopClip(ventMoveSnd);
    const [rx, ry, rz, outYaw] = survVentRoomAnchor(n);
    player.pos.set(rx, ry + EYE, rz);
    yaw = outYaw;
    toast(n >= 5 ? 'EXITED INTO FAR HALLWAY' : 'EXITED INTO SIDE ROOM');
  }
}

function interactSurvEmptyJoeCase() {
  if (!survivorActive) return;
  blip(320, 0.08, 'triangle', 0.06);
  toast('SEEGSON WORKING JOE CASE — EMPTY! UNIT IS ACTIVE IN THE BASEMENT!');
}

function interactSurvElevator() {
  if (!survivorActive) return;
  if (!survGenDone) {
    deny();
    toast('ELEVATOR UNPOWERED — START GENERATOR FIRST');
    return;
  }
  finishSurvivorWin();
}

function pulsePickupHalo(grp, nowSec) {
  if (!grp || !grp.visible || !grp.userData.halo) return;
  const h = grp.userData.halo;
  const b = 0.5 + 0.5 * Math.sin(nowSec * 7.0 + h.phase);
  if (h.light) h.light.intensity = 0.4 + b * 2.4;
  if (h.beacon) h.beacon.material.emissiveIntensity = 0.3 + b * 2.2;
  if (h.ring) h.ring.material.opacity = 0.25 + b * 0.65;
  grp.position.y = h.baseY + 0.03 * Math.sin(nowSec * 3.5 + h.phase);
}

function updateSurvivor(dt) {
  if (!survivorActive || state !== 'play') {
    if (ventMoveSnd && !ventMoveSnd.paused) ventMoveSnd.pause();
    return;
  }
  const nowSec = performance.now() * 0.001;
  pulsePickupHalo(survFlamePickup, nowSec);
  if (survRadioOn) {
    survRadioT -= dt;
    survRadioBeepT -= dt;
    const rp = 0.5 + 0.5 * Math.sin(nowSec * 12.0);
    if (survRadioLedMat) {
      survRadioLedMat.emissive.setHex(0x39ff88);
      survRadioLedMat.emissiveIntensity = 0.9 + rp * 1.8;
    }
    if (survRadioLight) survRadioLight.intensity = 0.6 + rp * 1.1;
    if (survRadioBeepT <= 0) {
      survRadioBeepT = 1.3;
      lureThreatsToSurvRadio();
    }
    if (survRadioT <= 0) {
      survRadioOn = false;
      stopClip(survRadioSnd);
      if (survRadioLedMat) { survRadioLedMat.emissive.setHex(0xff3020); survRadioLedMat.emissiveIntensity = 0.7; }
      if (survRadioLight) survRadioLight.intensity = 0;
    }
  }
  // Ambient Seegson PA intercom advertisement during calm moments in The Basement
  if (survivorActive && survStarted && state === 'play') {
    const inDanger =
      survAlienState === 'chase' ||
      survJoeState === 'chase' ||
      survJoe2State === 'chase' ||
      isPlayerHiddenInSurvLocker() ||
      isPlayerHiddenInSurvVent();
    const sprinting = !!(keys.ShiftLeft || keys.ShiftRight);
    const adPlaying = survAdSnd && !survAdSnd.paused;
    if (inDanger && adPlaying) {
      stopClip(survAdSnd);
    } else if (!inDanger && !sprinting && !survRadioOn && !adPlaying) {
      survAdCooldown -= dt;
      if (survAdCooldown <= 0) {
        const aDist = (survAlien && survAlien.root.visible)
          ? Math.hypot(survAlien.root.position.x - player.pos.x, survAlien.root.position.z - player.pos.z)
          : 999;
        const j1Dist = (survJoeGroup && survJoeGroup.visible)
          ? Math.hypot(survJoeGroup.position.x - player.pos.x, survJoeGroup.position.z - player.pos.z)
          : 999;
        const j2Dist = (survJoe2Group && survJoe2Group.visible)
          ? Math.hypot(survJoe2Group.position.x - player.pos.x, survJoe2Group.position.z - player.pos.z)
          : 999;
        if (aDist > 8 && j1Dist > 8 && j2Dist > 8) {
          if (!survAdSnd) {
            survAdSnd = new Audio('assets/audio/intercom%20seegson%20advertisement.mp3');
            survAdSnd.volume = 0.42;
          }
          survAdSnd.currentTime = 0;
          survAdSnd.play().catch(() => {});
          survAdCooldown = 48 + Math.random() * 32;
        } else {
          survAdCooldown = 6;
        }
      }
    }
  }
  pulsePickupHalo(survStunPickup, nowSec);
  pulsePickupHalo(survTrackerPickup, nowSec);
  survFlashGateOpen += ((survFlashGateDone ? 1 : 0) - survFlashGateOpen) * (1 - Math.exp(-dt * 4));
  if (survFlashGateMesh) survFlashGateMesh.position.y = SURV_Y + survFlashGateOpen * 2.45;
  pulsePickupHalo(survNoisemakerPickup, nowSec);
  pulsePickupHalo(survFlashPickup, nowSec);
  if (survFlashActive) {
    const fb = survFlashActive;
    if (!fb.detonated) {
      fb.fuse -= dt;
      fb.vel.y -= 15.0 * dt;
      const nx = fb.pos.x + fb.vel.x * dt;
      const nz = fb.pos.z + fb.vel.z * dt;
      if (survNpcCanStand(nx, nz, fb.floorY)) {
        fb.pos.x = nx; fb.pos.z = nz;
      } else {
        fb.vel.x *= -0.35; fb.vel.z *= -0.35;
      }
      fb.pos.y += fb.vel.y * dt;
      fb.mesh.rotation.x += dt * 12;
      fb.mesh.rotation.y += dt * 8;
      if (fb.pos.y <= fb.floorY + 0.08) {
        fb.pos.y = fb.floorY + 0.08;
        if (!fb.bounced && Math.abs(fb.vel.y) > 1.8) {
          fb.bounced = true;
          fb.vel.y = -fb.vel.y * 0.35;
          fb.vel.x *= 0.48; fb.vel.z *= 0.48;
          noiseBurst(0.12, 0.34, 520);
        } else {
          fb.vel.set(0, 0, 0);
        }
      }
      fb.mesh.position.copy(fb.pos);
      fb.light.position.set(fb.pos.x, fb.pos.y + 0.14, fb.pos.z);
      if (fb.fuse <= 0) {
        fb.detonated = true;
        fb.blastT = 0;
        fb.mesh.visible = false;
        fb.ring.visible = true;
        fb.ring.position.set(fb.pos.x, fb.floorY + 0.04, fb.pos.z);
        noiseBurst(0.45, 0.72, 1600);
        blip(3400, 0.35, 'sine', 0.18);
        biteShake = Math.max(biteShake, 0.032);
        const dp = player.pos.distanceTo(fb.pos);
        if (dp < 11.0) triggerFlashbangScreen();
        if (survJoeGroup && survJoeGroup.visible && survJoeGroup.position.distanceTo(fb.pos) < 9.0) {
          survJoeState = 'stunned';
          survJoeStunT = 6.5;
          toast('FLASHBANG STUNNED THE WORKING JOE!');
        }
        if (survJoe2Group && survJoe2Group.visible && survJoe2Group.position.distanceTo(fb.pos) < 9.0) {
          survJoe2State = 'stunned';
          survJoe2StunT = 6.5;
          toast('FLASHBANG STUNNED THE WORKING JOE!');
        }
        if (survAlien && survAlien.root.visible && survAlien.root.position.distanceTo(fb.pos) < 8.5 && survAlienState !== 'kill_scav') {
          survAlien._fearT = 2.8;
          survAlien._animCooldown = 0;
          survAlienState = 'fleeing';
          screech();
          toast('FLASHBANG BLINDED THE XENOMORPH!');
        }
      }
    } else {
      fb.blastT += dt;
      const u = Math.min(1, fb.blastT / 0.55);
      fb.light.intensity = 14.0 * Math.pow(1 - u, 2);
      fb.ring.scale.setScalar(1 + u * 22);
      fb.ring.material.opacity = (1 - u) * 0.85;
      if (fb.blastT >= 0.55) {
        scene.remove(fb.mesh);
        scene.remove(fb.light);
        scene.remove(fb.ring);
        survFlashActive = null;
      }
    }
  }
  if (survNoisemakerActive) {
    const nm = survNoisemakerActive;
    nm.t += dt;
    if (!nm.landed) {
      nm.vel.y -= 15.0 * dt;
      const nx = nm.pos.x + nm.vel.x * dt;
      const nz = nm.pos.z + nm.vel.z * dt;
      if (survNpcCanStand(nx, nz, nm.floorY)) {
        nm.pos.x = nx;
        nm.pos.z = nz;
      } else {
        nm.vel.x *= -0.35;
        nm.vel.z *= -0.35;
      }
      nm.pos.y += nm.vel.y * dt;
      nm.mesh.rotation.x += dt * 11;
      nm.mesh.rotation.y += dt * 7;
      if (nm.pos.y <= nm.floorY + 0.08) {
        nm.pos.y = nm.floorY + 0.08;
        if (!nm.bounced && Math.abs(nm.vel.y) > 1.8) {
          nm.bounced = true;
          nm.vel.y = -nm.vel.y * 0.34;
          nm.vel.x *= 0.48;
          nm.vel.z *= 0.48;
          noiseBurst(0.14, 0.36, 480);
        } else {
          nm.landed = true;
          nm.vel.set(0, 0, 0);
          nm.mesh.rotation.set(0, nm.mesh.rotation.y, 0);
          noiseBurst(0.18, 0.42, 420);
          nm.ring.visible = true;
          nm.ring.position.set(nm.pos.x, nm.floorY + 0.03, nm.pos.z);
          if (survAlien && survAlienState !== 'fleeing' && survAlienState !== 'kill_scav') {
            survAlien.root.visible = true;
            survAlienState = 'noise';
            survAlienNoiseT = 7.5;
            survAlienNoiseHissed = false;
            toast('NOISEMAKER LURING THE XENOMORPH!');
          }
        }
      }
      nm.mesh.position.copy(nm.pos);
      nm.light.position.set(nm.pos.x, nm.pos.y + 0.16, nm.pos.z);
    } else {
      nm.beepT -= dt;
      if (nm.beepT <= 0 && nm.t < 9.5) {
        nm.beepT = 0.65;
        blip(1480, 0.075, 'square', 0.16);
        setTimeout(() => blip(1960, 0.06, 'sine', 0.13), 85);
      }
      const p = (nm.t * 1.55) % 1;
      nm.ring.scale.setScalar(1 + p * 8.5);
      nm.ring.material.opacity = (1 - p) * 0.65;
      nm.light.intensity = 1.1 + Math.max(0, Math.sin(nm.t * 9.5)) * 2.4;
      if (nm.t >= 9.5) {
        scene.remove(nm.mesh);
        scene.remove(nm.light);
        scene.remove(nm.ring);
        survNoisemakerActive = null;
      }
    }
  }
  for (const vl of survVentLights) { const wantI = survInVent ? 0.65 : 0; if (vl.intensity !== wantI) vl.intensity = wantI; }
  for (const v of survIrisVents) {
    if (v.holdT > 0) v.holdT = Math.max(0, v.holdT - dt);
    const want = v.holdT > 0 ? 1 : 0;
    v.openT += (want - v.openT) * (1 - Math.exp(-dt * 5.2));
    for (const b of v.blades) {
      b.piv.rotation.z = b.baseAng + v.openT * 1.42;
    }
  }
  if (survCeilVentCooldown > 0) survCeilVentCooldown -= dt;
  for (let i = 0; i < survCeilingVents.length; i++) {
    const cv = survCeilingVents[i];
    cv.openT += (cv.wantOpen - cv.openT) * (1 - Math.exp(-dt * 6.5));
    for (const b of cv.blades) {
      b.bone.rotation.z = b.restRotZ + cv.openT * 0.95;
      b.bone.rotation.x = b.restRotX + cv.openT * 0.45;
    }
    const showDrool = (i === survCeilVentIdx && survAlienState === 'ceil_camp');
    if (cv.dropGrp) {
      cv.dropGrp.visible = showDrool;
      if (showDrool) {
        for (const d of cv.drops) {
          d.phase = (d.phase + dt * d.speed) % 2.95;
          d.mesh.position.y = -d.phase;
        }
      }
    }
  }
  const slitHome = survInWing(player.pos.x) ? survWingOrigin() : SURV_X;
  const dxL = player.pos.x - slitHome;
  const inLockerSlits = !survInVent && ((dxL < -15.3 && player.pos.z >= 1.1 && player.pos.z <= 2.7) || (dxL > 15.3 && player.pos.z >= 1.1 && player.pos.z <= 2.7) || (survInWing(player.pos.x) && dxL > 15.3 && player.pos.z >= -4.5 && player.pos.z <= -2.9));
  survEyeCur = lerp(survEyeCur, survInVent ? VENT_EYE : (inLockerSlits ? 1.86 : EYE), 1 - Math.exp(-dt * 7));
  player.pos.y = survGroundY(player.pos.x, player.pos.z) + survEyeCur;
  if (survVentMoveT > 0) survVentMoveT = Math.max(0, survVentMoveT - dt);
  updateVentMoveAudio(survVentMoveT > 0);
  survReadyDoorLift += ((survReadyDoorOpen ? 1 : 0) - survReadyDoorLift) * (1 - Math.exp(-dt * 6));
  if (survReadyDoorMesh) survReadyDoorMesh.position.y = SURV_Y + 1.19 + survReadyDoorLift * 2.5;
  survElevDoorOpen += ((survGenDone ? 1 : 0) - survElevDoorOpen) * (1 - Math.exp(-dt * 4));
  if (survElevDoorMesh) survElevDoorMesh.position.y = SURV_Y + 1.2 + survElevDoorOpen * 2.5;
  for (const e of survGlbLockers) {
    if (e.ripped && e.xenoAction && e.mixer) {
      e.ripT += dt;
      e.mixer.update(dt);
      continue;
    }
    const want = (e.idx === 1 ? survLocker1Open : (e.idx === 2 ? survLocker2Open : (e.idx === 3 ? survLocker3Open : survLocker4Open))) ? 1 : 0;
    e.openT += (want - e.openT) * (1 - Math.exp(-dt * 7.5));
    if (e.action && e.mixer) {
      e.action.time = clamp(e.openT, 0, 1) * e.dur;
      e.mixer.update(0);
    }
  }

  if (survStairCountdown > 0 && !survStairLocked) {
    survStairCountdown -= dt;
    if (survStairCountdown <= 0) {
      survStairCountdown = 0;
      survStairLocked = true;
      if (survLockdownLight) survLockdownLight.material.emissive.setHex(0x39ff88);
      hydraulic();
      noiseBurst(0.35, 0.35, 220);
      toast('WING DOOR OPEN (+5000 PTS)');
    }
  }
  survStairDoorDrop += ((survStairLocked ? 1 : 0) - survStairDoorDrop) * (1 - Math.exp(-dt * 8));
  if (survStairDoorMesh) survStairDoorMesh.position.y = SURV_Y + 1.6 + survStairDoorDrop * 3.4;

  if (!survStarted && player.pos.z < 9.6) {
    survStarted = true;
    if (survAlien) survAlien.root.visible = true;
    if (survJoeGroup) survJoeGroup.visible = true;
    if (survJoe2Group) survJoe2Group.visible = true;
    if (survSkelGroup) survSkelGroup.visible = true;
  }
  if (survStarted) survTime += dt;
  updateSurvSecGrids(dt);
  if (survGenDone && Math.abs(player.pos.x - survWingOrigin()) < 1.2 && player.pos.z > 10.6) {
    finishSurvivorWin();
    return;
  }
  if (survStarted && survJoeGroup && survJoeGroup.visible) {
    updateWorkingJoe(dt);
    if (state !== 'play') return;
  }
  if (survStarted && survJoe2Group && survJoe2Group.visible) {
    if (survJoe2AmbushLight && survJoe2State !== 'locker_dormant') survJoe2AmbushLight.visible = false;
    updateWorkingJoe2(dt);
    if (state !== 'play') return;
  }
  if (survStarted && survSkelGroup && survSkelGroup.visible) {
    updateSurvSkeleton(dt);
    if (state !== 'play') return;
  }

  if (!survStarted || !survAlien || (!survAlien.root.visible && survAlienState !== 'ceil_camp')) return;

  if (survAlienStunT > 0) {
    survAlienStunT -= dt;
    return;
  }
  const hidden = isPlayerHiddenInSurvLocker() || isPlayerHiddenInSurvVent();
  const pFootY = player.pos.y - survEyeCur;
  const pWing = survInWing(player.pos.x);
  const running = !!(keys.ShiftLeft || keys.ShiftRight);
  const distToPlayer = Math.hypot(player.pos.x - survAlien.root.position.x, player.pos.z - survAlien.root.position.z);
  const sameFloor = Math.abs(pFootY - survAlien.root.position.y) < 1.8;

  // --- Generator Scavenger AI (shoots at player -> draws Xenomorph) ---
  const scavX = survWingOrigin() - 12.6, scavZ = 4.6, scavY = SURV_Y;
  if (survScavGroup && survScavState !== 'dead') {
    const tNow = performance.now() * 0.001;
    const distPScav = Math.hypot(player.pos.x - scavX, player.pos.z - scavZ);
    const distAScav = Math.hypot(survAlien.root.position.x - scavX, survAlien.root.position.z - scavZ);
    const alienSameScav = Math.abs(survAlien.root.position.y - scavY) < 1.8;

    if (survScavFlash > 0) {
      survScavFlash = Math.max(0, survScavFlash - dt * 10);
      if (survScavMuzzleLight) survScavMuzzleLight.intensity = survScavFlash * 6.0;
      if (survScavTracer) survScavTracer.visible = survScavFlash > 0.25;
    } else {
      if (survScavMuzzleLight) survScavMuzzleLight.intensity = 0;
      if (survScavTracer) survScavTracer.visible = false;
    }

    const pDxScav = player.pos.x - survWingOrigin();
    let scavHasLOS = false;
    if (!hidden && pWing) {
      if (pDxScav <= -12.0 && player.pos.z >= 1.0 && player.pos.z <= 7.0) {
        scavHasLOS = true;
      } else if (pDxScav > -12.0 && pDxScav <= -9.0 && player.pos.z >= -10.0 && player.pos.z <= 9.5) {
        const tDoor = ((survWingOrigin() - 12.0) - scavX) / (player.pos.x - scavX);
        if (tDoor >= 0 && tDoor <= 1) {
          const zDoor = scavZ + (player.pos.z - scavZ) * tDoor;
          if (zDoor >= 3.08 && zDoor <= 4.92) scavHasLOS = true;
        }
      }
    }

    const scavRig = survScavGroup.userData.rig;
    const scavBreathe = Math.sin(tNow * 2.1);
    if (scavRig) {
      scavRig.chest.scale.set(1 + scavBreathe * 0.01, 1 + scavBreathe * 0.012, 1 + scavBreathe * 0.016);
      scavRig.hips.position.y = 0.94 + Math.sin(tNow * 1.05) * 0.004;
    }
    if (survScavState === 'guard') {
      // WATCHFUL mood: relaxed stance, head scanning the doorway
      survScavGroup.position.set(scavX, scavY + Math.sin(tNow * 1.4) * 0.005, scavZ);
      survScavGroup.rotation.y = yawForXZ(1, 0) + Math.sin(tNow * 0.55) * 0.22;
      if (scavRig) {
        scavRig.spine.rotation.set(0.02, 0, 0);
        scavRig.head.rotation.set(0, Math.sin(tNow * 0.65) * 0.22, 0);
        scavRig.armR.sh.rotation.set(-0.18, 0, -0.10);
        scavRig.armR.el.rotation.set(-0.32, 0, 0);
        scavRig.armL.sh.rotation.set(0.08, 0, 0.12);
        scavRig.armL.el.rotation.set(-0.24, 0, 0);
      } else {
        if (survScavArmR) survScavArmR.rotation.x = 0.45;
        if (survScavArmL) survScavArmL.rotation.x = 0.22;
      }
      if (survStarted && scavHasLOS && distPScav < 11.5) {
        survScavState = 'shooting';
        survScavShotCd = 0.55;
        toast('SCAVENGER: "Back off! That generator\'s mine!"');
      }
    } else if (survScavState === 'shooting') {
      const aimX = player.pos.x - scavX;
      const aimZ = player.pos.z - scavZ;
      const aimYaw = yawForXZ(aimX, aimZ);
      if (scavHasLOS) {
        // GUARD AIM mood: two-handed aim with recoil kick
        survScavGroup.rotation.y = lerpAngle(survScavGroup.rotation.y, aimYaw, Math.min(1, dt * 7));
        if (scavRig) {
          scavRig.spine.rotation.set(0.05, -0.18, 0);
          scavRig.head.rotation.set(0.02, 0.16 + Math.sin(tNow * 0.9) * 0.05, 0);
          scavRig.armR.sh.rotation.set(-1.38 + survScavFlash * 0.22 + scavBreathe * 0.02, -0.12, -0.06);
          scavRig.armR.el.rotation.set(-0.22, 0, 0);
          scavRig.armL.sh.rotation.set(-1.12 + scavBreathe * 0.02, 0.34, 0.18);
          scavRig.armL.el.rotation.set(-0.78, 0, 0);
        } else {
          if (survScavArmR) survScavArmR.rotation.x = 1.38 - survScavFlash * 0.28;
          if (survScavArmL) survScavArmL.rotation.x = 0.65;
        }
      } else {
        // WATCHFUL / searching while player breaks LOS
        survScavGroup.rotation.y = lerpAngle(survScavGroup.rotation.y, yawForXZ(1, 0), Math.min(1, dt * 4));
        if (scavRig) {
          scavRig.spine.rotation.set(0.02, 0, 0);
          scavRig.head.rotation.set(0, Math.sin(tNow * 1.4) * 0.26, 0);
          scavRig.armR.sh.rotation.set(-0.85, -0.06, -0.08);
          scavRig.armR.el.rotation.set(-0.42, 0, 0);
          scavRig.armL.sh.rotation.set(-0.52, 0.20, 0.14);
          scavRig.armL.el.rotation.set(-0.58, 0, 0);
        } else {
          if (survScavArmR) survScavArmR.rotation.x = 0.65;
          if (survScavArmL) survScavArmL.rotation.x = 0.35;
        }
      }
      const dirX = Math.sin(Math.atan2(aimX, aimZ));
      const dirZ = Math.cos(Math.atan2(aimX, aimZ));
      const gx = scavX + dirX * 0.46;
      const gz = scavZ + dirZ * 0.46;
      const gy = scavY + 1.24 + survScavFlash * 0.06;
      if (survScavGun) {
        survScavGun.visible = true;
        survScavGun.position.set(gx, gy, gz);
        survScavGun.rotation.set(-survScavFlash * 0.4, aimYaw, 0);
      }
      if (survScavMuzzleLight) survScavMuzzleLight.position.set(gx + dirX * 0.22, gy + 0.03, gz + dirZ * 0.22);

      survScavShotCd -= dt;
      if (survScavShotCd <= 0 && scavHasLOS && distPScav < 13.0) {
        survScavShotCd = 1.25 + Math.random() * 0.45;
        survScavShots++;
        survScavFlash = 1.0;
        playPistolFire();
        biteShake = Math.max(biteShake, 0.012);
        if (survScavTracer) {
          _scavP0.set(gx + dirX * 0.22, gy + 0.02, gz + dirZ * 0.22);
          _scavP1.set(player.pos.x, player.pos.y - 0.15, player.pos.z);
          const d = _scavP0.distanceTo(_scavP1);
          survScavTracer.visible = true;
          survScavTracer.position.copy(_scavP0).lerp(_scavP1, 0.5);
          survScavTracer.scale.set(1, 1, Math.max(0.1, d));
          survScavTracer.lookAt(_scavP1);
        }
        // Gunshots loudly attract the Xenomorph to the Scavenger!
        if (survAlienState !== 'chase_scav' && survAlienState !== 'kill_scav' && survAlienState !== 'fleeing') {
          if (survCeilVentIdx >= 0 && survCeilingVents[survCeilVentIdx]) {
            survCeilingVents[survCeilVentIdx].wantOpen = 0;
            survCeilVentIdx = -1;
            survCeilVentCooldown = 16.0;
          }
          survAlien._customAnim = null;
          survAlienStandInRoom();
          survAlien.root.visible = true;
          survAlienState = 'chase_scav';
          playAlienHiss();
          if (survScavShots === 1) toast('GUNSHOTS ECHOED THROUGH THE BASEMENT!');
        }
      }
    } else if (survScavState === 'attacked') {
      survScavAttackT += dt;
      const fu = smooth(survScavAttackT, 0.15, 0.85);
      // ALERT / flinch mood before collapsing
      if (scavRig) {
        scavRig.spine.rotation.set(-0.08, 0.20, 0);
        scavRig.head.rotation.set(-0.04, -0.24 + Math.sin(tNow * 1.8) * 0.08, 0);
        scavRig.armR.sh.rotation.set(-1.52 + Math.sin(tNow * 6) * 0.015, 0.08, -0.14);
        scavRig.armR.el.rotation.set(-0.35, 0, 0);
        scavRig.armL.sh.rotation.set(-0.92, 0.45, 0.34);
        scavRig.armL.el.rotation.set(-1.05, 0, 0);
      }
      survScavGroup.position.set(lerp(scavX, scavX + 0.1, fu), lerp(scavY, scavY + 0.12, fu * fu), lerp(scavZ, scavZ + 0.05, fu));
      survScavGroup.rotation.x = -Math.PI * 0.46 * fu;
      if (survScavGun) {
        const du = smooth(survScavAttackT, 0, 0.45);
        survScavGun.position.set(lerp(scavX + 0.4, scavX + 0.65, du), lerp(scavY + 1.2, scavY + 0.04, du * du), lerp(scavZ, scavZ + 0.55, du));
        survScavGun.rotation.set(Math.PI * 0.45 * du, 0.5, 1.3 * du);
      }
      if (survAlien) {
        survAlien._customAnim = 'attack1';
        survAlien.root.rotation.y = yawForXZ(scavX - survAlien.root.position.x, scavZ - survAlien.root.position.z);
      }
      if (survScavAttackT >= 1.25) {
        survScavState = 'dead';
        if (survAlien) { survAlien._customAnim = null; }
        survAlienState = 'patrol';
      }
      return;
    }

    if (survAlienState === 'chase_scav' && alienSameScav && distAScav < 1.85 && survScavState !== 'attacked') {
      survScavState = 'attacked';
      survScavAttackT = 0;
      survAlienState = 'kill_scav';
      survAlien._animCooldown = 0;
      if (survScavBlood) survScavBlood.visible = true;
      if (survScavMuzzleLight) survScavMuzzleLight.intensity = 0;
      if (survScavTracer) survScavTracer.visible = false;
      playAlienMix(true);
      playManScream();
      noiseBurst(0.32, 0.45, 90);
      toast('THE GUNSHOTS DREW THE XENOMORPH — SCAVENGER IS DOWN!');
      return;
    }
  }
  if (survAlienState === 'kill_scav') return;

  if (survAlienState === 'fleeing') {
    survAlien.root.visible = true;
    if (survCeilVentIdx >= 0) {
      const fleeCv = survCeilingVents[survCeilVentIdx];
      if (fleeCv) fleeCv.wantOpen = 0;
      survCeilVentIdx = -1;
      if (survCeilVentCooldown < 8) survCeilVentCooldown = 8;
    }
    const fleePos = survAlien.root.position;
    const fleeMessy = survAlien.root.scale.x < 0.98 || Math.abs(survAlien.root.rotation.x) > 0.02 || survAlien._ceilRising || survPosInDuct(fleePos.x, fleePos.z) || fleePos.y > SURV_Y + 0.45;
    if (fleeMessy) {
      survAlien._customAnim = null;
      survAlienStandInRoom();
    }
    survAlienFleeT -= dt;
    const aPosF = survAlien.root.position;
    if ((survAlien._fearT || 0) > 0) {
      const toPX = player.pos.x - aPosF.x;
      const toPZ = player.pos.z - aPosF.z;
      if (Math.hypot(toPX, toPZ) > 0.45) {
        survAlien.root.rotation.y = lerpAngle(survAlien.root.rotation.y, yawForXZ(toPX, toPZ), 1 - Math.exp(-dt * 8));
      }
    } else {
      const [ftx, ftz] = survDoorSteer(aPosF.x, aPosF.z, aPosF.y, survAlienFleeTX, survAlienFleeTZ);
      const dxF = ftx - aPosF.x, dzF = ftz - aPosF.z;
      const len = Math.hypot(dxF, dzF);
      if (len > 0.85) {
        survMoveNpc(aPosF, (dxF / len) * 3.2 * dt, (dzF / len) * 3.2 * dt, aPosF.y);
        survAlien.root.rotation.y = lerpAngle(survAlien.root.rotation.y, yawForXZ(dxF / len, dzF / len), 1 - Math.exp(-dt * 9));
      } else {
        survAlienState = 'patrol';
      }
      aPosF.y = lerp(aPosF.y, SURV_Y, 1 - Math.exp(-dt * 6));
    }
    if (survAlienFleeT <= 0) survAlienState = 'patrol';
    return;
  }

  if (survAlienState === 'ceil_climb') {
    const cv = survCeilingVents[survCeilVentIdx];
    if (!cv) {
      survAlien.root.visible = true;
      survAlien.root.scale.setScalar(1);
      survAlien.root.rotation.x = 0;
      survAlien._ceilRising = false;
      survAlien._customAnim = null;
      survAlienState = 'patrol';
      survCeilVentIdx = -1;
      return;
    }
    survAlien.root.visible = true;
    const aPosC = survAlien.root.position;
    if (!survAlien._ceilRising) {
      survAlien._customAnim = null;
      survAlien.root.rotation.x = 0;
      survAlien.root.scale.setScalar(1);
      survAlienVentT += dt;
      const [txc, tzc] = survDoorSteer(aPosC.x, aPosC.z, aPosC.y, cv.x, cv.z);
      const dxc = txc - aPosC.x, dzc = tzc - aPosC.z;
      const dc = Math.hypot(dxc, dzc);
      const grateDist = Math.hypot(cv.x - aPosC.x, cv.z - aPosC.z);
      aPosC.y = lerp(aPosC.y, SURV_Y, 1 - Math.exp(-dt * 6));
      const atGrate = grateDist <= 0.9 && Math.abs(aPosC.y - SURV_Y) < 0.45;
      if (!atGrate && survAlienVentT < 8) {
        if (dc > 0.08) {
          const st = Math.min(dc, 2.8 * dt);
          survMoveNpc(aPosC, (dxc / dc) * st, (dzc / dc) * st, aPosC.y);
          survAlien.root.rotation.y = lerpAngle(survAlien.root.rotation.y, yawForForward(survAlienAim.set(dxc / dc, 0, dzc / dc)), 1 - Math.exp(-dt * 8));
          survAlienStepT -= dt;
          if (survAlienStepT <= 0) { survAlienStepT = 0.42; playGiantFootsteps(aPosC); }
        }
        if (grateDist < 2.4) cv.wantOpen = 1;
      } else if (atGrate) {
        survAlien._ceilRising = true;
        survAlienVentDur = 1.15;
        survAlienVentT = 1.15;
        survAlienVentFromX = aPosC.x;
        survAlienVentFromY = aPosC.y;
        survAlienVentFromZ = aPosC.z;
        survAlien._customAnim = 'vent_climb_in';
        survAlien._animCooldown = 0;
        cv.wantOpen = 1;
        playVentClimb();
        screech();
        toast("IT'S CLIMBING INTO THE CEILING!");
      } else {
        cv.wantOpen = 0;
        survAlien._ceilRising = false;
        survAlien._customAnim = null;
        survCeilVentIdx = -1;
        survCeilVentCooldown = 8;
        survAlienState = 'patrol';
        return;
      }
    } else {
      survAlien._customAnim = 'vent_climb_in';
      survAlienVentT -= dt;
      const dur = survAlienVentDur || 1.15;
      const u = clamp(1 - survAlienVentT / dur, 0, 1);
      const s = u * u * (3 - 2 * u);
      aPosC.x = lerp(survAlienVentFromX, cv.x, s);
      aPosC.z = lerp(survAlienVentFromZ, cv.z, s);
      aPosC.y = lerp(survAlienVentFromY, cv.y + 0.35, s);
      // YXZ: +rotation.x raises local -Z, same sign as camera pitch. Look up the shaft.
      survAlien.root.rotation.x = 0.35 * s;
      survAlien.root.scale.setScalar(lerp(1, 0.86, s));
      survAlienAim.set(player.pos.x - cv.x, 0, player.pos.z - cv.z);
      if (survAlienAim.lengthSq() > 0.04) {
        survAlien.root.rotation.y = lerpAngle(survAlien.root.rotation.y, yawForForward(survAlienAim), 1 - Math.exp(-dt * 6));
      }
      if (survAlienVentT <= 0) {
        aPosC.set(cv.x, cv.y + 0.5, cv.z);
        survAlien.root.visible = false;
        survAlien.root.rotation.x = 0;
        survAlien.root.scale.setScalar(1);
        survAlien._ceilRising = false;
        survAlien._customAnim = null;
        survCeilVentTimer = 14.0;
        survCeilThudT = 1.2;
        cv.wantOpen = 0.24;
        survAlienState = 'ceil_camp';
        noiseBurst(0.12, 0.18, 135);
        toast('HEAVY MOVEMENT IN THE CEILING VENTS...');
      }
    }
    return;
  }

  if (survAlienState === 'ceil_camp' || survAlienState === 'ceil_drop') {
    const cv = survCeilingVents[survCeilVentIdx];
    if (!cv) {
      survAlien.root.visible = true;
      survAlien.root.scale.setScalar(1);
      survAlien.root.rotation.x = 0;
      survAlien._ceilRising = false;
      survAlienState = 'patrol';
      survCeilVentIdx = -1;
      return;
    }
    if (survAlienState === 'ceil_camp') {
      survAlien.root.visible = false;
      survAlien.root.position.set(cv.x, cv.y + 0.5, cv.z);
      cv.wantOpen = 0.24;
      survCeilVentTimer -= dt;
      survCeilThudT -= dt;
      if (survCeilThudT <= 0) {
        survCeilThudT = 2.6 + Math.random() * 1.4;
        noiseBurst(0.08, 0.14, 120);
      }
      const dUnder = Math.hypot(player.pos.x - cv.x, player.pos.z - cv.z);
      const triggerDrop = (!hidden && survInWing(player.pos.x) === (cv.floor === 2) && dUnder < (running ? 3.4 : 2.6)) || (survCeilVentTimer <= 0 && survCeilVentShifts >= 2);
      if (triggerDrop) {
        survAlienState = 'ceil_drop';
        survCeilDropT = 0.42;
        cv.wantOpen = 1.0;
        survAlien.root.visible = true;
        survAlien.root.rotation.x = 0;
        survAlien.root.scale.setScalar(1);
        survAlien._ceilRising = false;
        survAlien.root.position.set(cv.x, cv.y - 0.6, cv.z);
        survAlien._customAnim = 'vent_climb_out';
        survAlien._animCooldown = 0;
        screech();
        playVentClimb();
        noiseBurst(0.28, 0.42, 110);
        biteShake = Math.max(biteShake, 0.022);
        toast('IT DROPPED FROM THE CEILING!');
      } else if (survCeilVentTimer <= 0) {
        cv.wantOpen = 0;
        const uppers = [];
        for (let i = 0; i < survCeilingVents.length; i++) {
          if (survCeilingVents[i].floor === cv.floor && i !== survCeilVentIdx) uppers.push(i);
        }
        if (uppers.length) {
          survCeilVentIdx = uppers[Math.floor(Math.random() * uppers.length)];
          survCeilVentTimer = 14.0;
          survCeilVentShifts++;
          noiseBurst(0.11, 0.18, 130);
        }
      }
    } else {
      survCeilDropT -= dt;
      const u = clamp(1 - survCeilDropT / 0.42, 0, 1);
      survAlien.root.position.set(cv.x, lerp(cv.y - 0.6, SURV_Y, u * u), cv.z);
      if (survCeilDropT <= 0) {
        cv.wantOpen = 0;
        survAlien.root.position.y = SURV_Y;
        survAlien.root.rotation.x = 0;
        survAlien.root.scale.setScalar(1);
        survAlien._customAnim = null;
        const dP = Math.hypot(player.pos.x - cv.x, player.pos.z - cv.z);
        survCeilVentIdx = -1;
        survCeilVentCooldown = 18.0;
        survAlienState = (!hidden && dP < 12.0) ? 'chase' : 'patrol';
      }
    }
    return;
  }

  if (survAlienState === 'patrol' && survCeilVentCooldown <= 0 && !hidden && distToPlayer > 5.5) {
    const hereFloor = survInWing(survAlien.root.position.x) ? 2 : 1;
    const uppers = [];
    for (let i = 0; i < survCeilingVents.length; i++) {
      const c = survCeilingVents[i];
      if (c.floor === hereFloor && Math.hypot(player.pos.x - c.x, player.pos.z - c.z) > 3.5) uppers.push(i);
    }
    if (uppers.length) {
      survCeilVentIdx = uppers[Math.floor(Math.random() * uppers.length)];
      survCeilVentTimer = 14.0;
      survCeilVentShifts = 0;
      survCeilThudT = 1.2;
      survAlien._ceilRising = false;
      survAlienVentT = 0;
      survAlien.root.rotation.x = 0;
      survAlien.root.scale.setScalar(1);
      survAlienState = 'ceil_climb';
      noiseBurst(0.12, 0.18, 135);
      return;
    }
  }

  if (survAlienState === 'vent_approach' || survAlienState === 'vent_enter' || survAlienState === 'vent_chase' || survAlienState === 'vent_exit') {
    const aPosV = survAlien.root.position;
    const [vrx, vry, vrz] = survVentRoomAnchor(survAlienVentId || 1);
    if (survAlienState === 'vent_approach') {
      survAlien._customAnim = null;
      survAlien.root.rotation.x = 0;
      survAlien.root.scale.setScalar(1);
      survAlienVentT += dt;
      let [txv, tzv] = survDoorSteer(aPosV.x, aPosV.z, aPosV.y, vrx, vrz);
      if (survAlienVentId === 2 && (aPosV.x - survWingOrigin()) < -12.0 && aPosV.z < 5.4 && txv < survWingOrigin() - 13.0) {
        txv = survWingOrigin() - 13.3;
        tzv = 5.8;
      }
      const dxv = txv - aPosV.x, dzv = tzv - aPosV.z;
      const dv = Math.hypot(dxv, dzv);
      const horiz = Math.hypot(vrx - aPosV.x, vrz - aPosV.z);
      const atMouth = horiz <= 0.9 && Math.abs(aPosV.y - vry) < 0.55;
      if (horiz < 2.6) triggerSurvIrisVent(survAlienVentId || 1, 1.2);
      if (!atMouth && survAlienVentT < 8) {
        aPosV.y = lerp(aPosV.y, vry, 1 - Math.exp(-dt * 6));
        if (dv > 0.08) {
          const st = Math.min(dv, 2.8 * dt);
          survMoveNpc(aPosV, (dxv / dv) * st, (dzv / dv) * st, aPosV.y);
          survAlien.root.rotation.y = lerpAngle(survAlien.root.rotation.y, yawForForward(survAlienAim.set(dxv / dv, 0, dzv / dv)), 1 - Math.exp(-dt * 8));
          survAlienStepT -= dt;
          if (survAlienStepT <= 0) { survAlienStepT = 0.42; playGiantFootsteps(aPosV); }
        }
      } else if (atMouth) {
        const inId = survAlienVentId || 1;
        const [dx, dy, dz] = survVentDuctPoint(inId);
        survAlienVentFromX = aPosV.x;
        survAlienVentFromY = aPosV.y;
        survAlienVentFromZ = aPosV.z;
        survAlienVentToX = dx;
        survAlienVentToY = dy;
        survAlienVentToZ = dz;
        survAlienVentDur = 1.2;
        survAlienVentT = 1.2;
        survAlienState = 'vent_enter';
        survAlien._customAnim = 'vent_climb_in';
        survAlien._animCooldown = 0;
        triggerSurvIrisVent(inId, 2.4);
        playVentClimb();
        screech();
        toast("IT'S CLIMBING INTO THE VENTS!");
      } else {
        survAlien._customAnim = null;
        survAlienVentT = 0;
        survAlienState = 'patrol';
      }
    } else if (survAlienState === 'vent_enter') {
      survAlien._customAnim = 'vent_climb_in';
      const inId = survAlienVentId || 1;
      if (inId >= 5) survAlienAim.set(0, 0, -1);
      else survAlienAim.set(vrx < survOriginX(vrx) ? -1 : 1, 0, 0);
      survAlien.root.rotation.y = lerpAngle(survAlien.root.rotation.y, yawForForward(survAlienAim), 1 - Math.exp(-dt * 10));
      survAlienVentT -= dt;
      const dur = survAlienVentDur || 1.2;
      const u = clamp(1 - survAlienVentT / dur, 0, 1);
      const s = u * u * (3 - 2 * u);
      aPosV.set(
        lerp(survAlienVentFromX, survAlienVentToX, s),
        lerp(survAlienVentFromY, survAlienVentToY, s),
        lerp(survAlienVentFromZ, survAlienVentToZ, s)
      );
      survAlien.root.scale.setScalar(lerp(1, 0.82, s));
      // Iris center sits ~0.83m up. -rotation.x lowers local -Z into that mouth, then levels.
      survAlien.root.rotation.x = -Math.sin(s * Math.PI) * 0.55;
      if (survAlienVentT <= 0) {
        aPosV.set(survAlienVentToX, survAlienVentToY, survAlienVentToZ);
        survAlien.root.scale.setScalar(0.82);
        survAlien.root.rotation.x = 0;
        survAlienState = 'vent_chase';
        survAlien._ventSeg = null;
        survAlien._customAnim = 'crawling';
        survAlien._animCooldown = 0;
      }
    } else if (survAlienState === 'vent_chase') {
      survAlien._customAnim = 'crawling';
      const home = survOriginX(aPosV.x);
      const west = (aPosV.x - home) < 0;
      const wing = survInWing(aPosV.x);
      const net = survVentNet(home, west, wing);
      const goal = survVentChaseGoal(net, wing, west, survInVent, player.pos.x, player.pos.z, survVentId || survAlienVentId || 1);
      const gy = survInVent ? (SURV_Y + 0.15) : (goal.ery + 0.15);
      const wp = survVentWaypoint(net, aPosV.x, aPosV.z, goal.gx, goal.gz, survAlien._ventSeg);
      survAlien._ventSeg = wp.seg;
      const dxv = wp.x - aPosV.x, dzv = wp.z - aPosV.z;
      const dv = Math.hypot(dxv, dzv);
      if (dv > 0.05) {
        const st = Math.min(dv, 2.15 * dt);
        aPosV.x += (dxv / dv) * st;
        aPosV.z += (dzv / dv) * st;
        survAlien.root.rotation.y = lerpAngle(survAlien.root.rotation.y, yawForForward(survAlienAim.set(dxv / dv, 0, dzv / dv)), 1 - Math.exp(-dt * 10));
        survAlienStepT -= dt;
        if (survAlienStepT <= 0) { survAlienStepT = 0.34; noiseBurst(0.09, 0.14, 145); }
      }
      aPosV.y = lerp(aPosV.y, gy, 1 - Math.exp(-dt * 6));
      if (survInVent) {
        if (Math.hypot(player.pos.x - aPosV.x, player.pos.z - aPosV.z) < 1.05 && Math.abs((player.pos.y - survEyeCur) - aPosV.y) < 1.2) {
          survAlien.root.scale.setScalar(0.80);
          survAlien._customAnim = 'crawling';
          survAlien._ventKill = true;
          biteShake = Math.max(biteShake, 0.045);
          screech();
          startAlienDeath(survAlien);
        }
      } else {
        const exitDist = Math.hypot(goal.eInX - aPosV.x, goal.eInZ - aPosV.z);
        if (exitDist < 2.2) triggerSurvIrisVent(goal.exitId, 1.4);
        if (exitDist < 0.85) {
          survAlienVentId = goal.exitId;
          survAlienVentFromX = aPosV.x;
          survAlienVentFromY = aPosV.y;
          survAlienVentFromZ = aPosV.z;
          survAlienVentToX = goal.erx;
          survAlienVentToY = goal.ery;
          survAlienVentToZ = goal.erz;
          survAlienVentDur = 1.15;
          survAlienVentT = 1.15;
          survAlienState = 'vent_exit';
          survAlien._customAnim = 'vent_climb_out';
          survAlien._animCooldown = 0;
          survAlien._ventSeg = null;
          triggerSurvIrisVent(goal.exitId, 2.6);
          playVentClimb();
        }
      }
    } else if (survAlienState === 'vent_exit') {
      survAlien._customAnim = 'vent_climb_out';
      const outId = survAlienVentId || 1;
      if (outId >= 5) survAlienAim.set(0, 0, 1);
      else survAlienAim.set(vrx < survOriginX(vrx) ? 1 : -1, 0, 0);
      survAlien.root.rotation.y = lerpAngle(survAlien.root.rotation.y, yawForForward(survAlienAim), 1 - Math.exp(-dt * 10));
      survAlienVentT -= dt;
      const dur = survAlienVentDur || 1.15;
      const u = clamp(1 - survAlienVentT / dur, 0, 1);
      const s = u * u * (3 - 2 * u);
      aPosV.set(
        lerp(survAlienVentFromX, survAlienVentToX, s),
        lerp(survAlienVentFromY, survAlienVentToY, s),
        lerp(survAlienVentFromZ, survAlienVentToZ, s)
      );
      survAlien.root.scale.setScalar(lerp(0.82, 1, s));
      survAlien.root.rotation.x = -(1 - s) * 0.45;
      if (survAlienVentT <= 0) {
        survAlien.root.scale.setScalar(1);
        survAlien.root.rotation.x = 0;
        aPosV.set(survAlienVentToX, survAlienVentToY, survAlienVentToZ);
        survAlien._customAnim = null;
        survAlienState = (!hidden && Math.abs(pFootY - survAlienVentToY) < 1.8 && Math.hypot(player.pos.x - survAlienVentToX, player.pos.z - survAlienVentToZ) < 12.0) ? 'chase' : 'patrol';
      }
    }
    return;
  }


  const detectDist = hidden ? 0 : (running ? 11.5 : 6.2);
  if (!hidden && ((sameFloor && distToPlayer < (survAlienState === 'noise' ? 2.6 : detectDist)) || survAlienState === 'search') && survAlienState !== 'chase' && survAlienState !== 'chase_scav') {
    survAlienState = 'chase';
    screech();
    playAlienHiss();
    if (!shot && !params.has('selftest')) playAlienMix(true);
  }
  if (hidden && survAlienState === 'chase') {
    if (isPlayerHiddenInSurvVent() && sameFloor && distToPlayer < 12.5) {
      survAlienState = 'vent_approach';
      survAlienVentId = survVentId || 1;
      survAlienVentT = 0;
      survAlien.root.rotation.x = 0;
      survAlien.root.scale.setScalar(1);
      toast('IT SAW YOU CLIMB INTO THE VENT!');
      return;
    }
    survAlienState = 'search';
    survAlienSearchT = 6.5;
    survAlienSearchHissed = false;
    if (isPlayerHiddenInSurvVent()) {
      const [vx, vy, vz] = survVentRoomAnchor(survVentId || 1);
      survAlienSearchX = vx; survAlienSearchY = vy; survAlienSearchZ = vz;
    } else {
      const home = pWing ? survWingOrigin() : SURV_X;
      const dxL = player.pos.x - home;
      if (pWing) {
        if (dxL < 0) { survAlienSearchX = home - 14.18; survAlienSearchY = SURV_Y; survAlienSearchZ = 1.9; }
        else { survAlienSearchX = home + 14.18; survAlienSearchY = SURV_Y; survAlienSearchZ = -3.7; }
      }
      else if (dxL < 0) { survAlienSearchX = home - 14.18; survAlienSearchY = SURV_Y; survAlienSearchZ = 1.9; }
      else { survAlienSearchX = home + 14.18; survAlienSearchY = SURV_Y; survAlienSearchZ = 1.9; }
    }
  }
  const ventHearDist = survAlienState === 'search' ? 10.5 : (survAlienState === 'patrol' ? 8.5 : 0);
  if (ventHearDist > 0 && isPlayerHiddenInSurvVent() && sameFloor && distToPlayer < ventHearDist && (survTrackerOut || running)) {
    survAlienState = 'vent_approach';
    survAlienVentId = survVentId || 1;
    survAlienVentT = 0;
    survAlien.root.rotation.x = 0;
    survAlien.root.scale.setScalar(1);
    toast('IT HEARD YOU IN THE VENTS!');
    return;
  }

  const aPos = survAlien.root.position;
  let tx, ty, tz, spd;
  if (survAlienState !== 'search' && survAlienState !== 'noise' && survAlien._customAnim) survAlien._customAnim = null;
  if (survAlienState === 'search') {
    survAlienSearchT -= dt;
    tx = survAlienSearchX; ty = survAlienSearchY; tz = survAlienSearchZ; spd = 2.65;
    const dLock = Math.hypot(tx - aPos.x, tz - aPos.z);
    if (dLock < 0.75) {
      spd = 0;
      const inVent = isPlayerHiddenInSurvVent();
      const lookDir = tx < survOriginX(tx) ? -1 : 1;
      const scanZ = inVent ? Math.sin(performance.now() * 0.0028) * 0.45 : Math.sin(performance.now() * 0.0022) * 0.16;
      survAlien.root.rotation.y = yawForXZ(lookDir, scanZ);
      if (survAlien.jaw) survAlien.jaw.rotation.x = 0.25 + Math.abs(Math.sin(performance.now() * 0.006)) * 0.2;
      if (!inVent) survAlien._customAnim = 'inspect';
      if (!survAlienSearchHissed) {
        survAlienSearchHissed = true;
        playAlienHiss();
        if (!inVent) {
          screech();
          noiseBurst(0.24, 0.3, 110);
          biteShake = Math.max(biteShake, 0.015);
          toast("IT'S PEEKING THROUGH THE LOCKER SLITS — STAY STILL!");
        } else {
          noiseBurst(0.18, 0.22, 130);
          toast('XENOMORPH IS PROWLING OUTSIDE THE VENT...');
        }
      }
      if (!inVent && isPlayerHiddenInSurvLocker() && survTrackerOut) {
        ripOpenPlayerSurvLocker();
        survAlien._customAnim = null;
        survAlien._animCooldown = 0;
        survAlienState = 'chase';
        toast('THE TRACKER GAVE YOU AWAY — IT RIPPED THE LOCKER OPEN!');
        startAlienDeath(survAlien);
        return;
      }
    }
    if (survAlienSearchT <= 0) {
      survAlien._customAnim = null;
      survAlienState = 'patrol';
      if (survAlien.jaw) survAlien.jaw.rotation.x = 0;
      toast('THE XENOMORPH MOVED ON');
    }
  } else if (survAlienState === 'noise' && survNoisemakerActive) {
    const nmPos = survNoisemakerActive.pos;
    spd = 3.15;
    tx = nmPos.x; ty = SURV_Y; tz = nmPos.z;
    const dNm = Math.hypot(tx - aPos.x, tz - aPos.z);
    if (dNm < 1.15 && survInWing(aPos.x) === survInWing(nmPos.x)) {
      spd = 0;
      survAlienNoiseT -= dt;
      survAlien.root.rotation.y = lerpAngle(survAlien.root.rotation.y, yawForXZ(tx - aPos.x, tz - aPos.z), 1 - Math.exp(-dt * 8));
      if (survAlien.jaw) survAlien.jaw.rotation.x = 0.22;
      survAlien._customAnim = 'inspect';
      if (!survAlienNoiseHissed) {
        survAlienNoiseHissed = true;
        playAlienHiss();
      }
      if (survAlienNoiseT <= 0) {
        survAlien._customAnim = null;
        if (survAlien.jaw) survAlien.jaw.rotation.x = 0;
        survAlienState = 'patrol';
      }
    }
  } else if (survAlienState === 'noise' && !survNoisemakerActive) {
    survAlien._customAnim = null;
    if (survAlien.jaw) survAlien.jaw.rotation.x = 0;
    survAlienState = 'patrol';
    spd = 2.05; tx = aPos.x; ty = aPos.y; tz = aPos.z;
  } else if (survAlienState === 'chase_scav' && survScavState !== 'dead') {
    spd = 3.25;
    tx = survWingOrigin() - 12.6; ty = SURV_Y; tz = 4.6;
  } else if (survAlienState === 'chase' && !hidden) {
    spd = 2.95;
    tx = player.pos.x;
    tz = player.pos.z;
    ty = SURV_Y;
  } else {
    spd = 2.05;
    const b = survInWing(aPos.x) ? survWingOrigin() : SURV_X;
    const zSouth = survInWing(aPos.x) ? 8.0 : 7.0;
    const list = [[b + 10.5, SURV_Y, -8.5], [b - 10.5, SURV_Y, -8.5], [b - 10.5, SURV_Y, zSouth], [b + 10.5, SURV_Y, zSouth]];
    const wp = list[survAlienWP % list.length];
    tx = wp[0]; ty = wp[1]; tz = wp[2];
    if (Math.hypot(tx - aPos.x, tz - aPos.z) < 0.8) survAlienWP += 1;
  }
  if (spd > 0) [tx, tz] = survDoorSteer(aPos.x, aPos.z, aPos.y, tx, tz);
  const adx = tx - aPos.x;
  const adz = tz - aPos.z;
  const adist = Math.hypot(adx, adz);
  if (adist > 0.05) {
    const nx = adx / adist;
    const nz = adz / adist;
    const aStep = Math.min(adist, spd * dt);
    survMoveNpc(aPos, nx * aStep, nz * aStep, aPos.y);
    aPos.y = lerp(aPos.y, SURV_Y, 1 - Math.exp(-dt * 6));
    survAlien.root.rotation.y = lerpAngle(survAlien.root.rotation.y, yawForXZ(nx, nz), 1 - Math.exp(-dt * 8));
    survAlienStepT -= dt;
    if (survAlienStepT <= 0) { survAlienStepT = survAlienState === 'chase' ? 0.38 : 0.58; playGiantFootsteps(aPos); }
  }
  if (!hidden && sameFloor && distToPlayer < 0.95) {
    fledUsed = true;
    recaptureMode = true;
    recaptureAlienPos.copy(survAlien.root.position);
    deathFrom.copy(player.pos);
    deathYaw0 = yaw;
    deathPitch0 = pitch;
    deathArmed = true;
    draggedSnd = false;
    fellSnd = false;
    state = 'dying';
    deathT = 0;
    crunched = false;
    finalScreamPlayed = false;
    zombiePlayed = false;
    alienMixPlayed = false;
    roll = 0;
    stopClip(giantFootstepsSnd);
    stopClip(fireBurningSnd);
    document.body.classList.add('dying');
    screech();
    playAlienMix(true);
    toast('IT CAUGHT YOU');
  }
}

function moveNpcWithSlide(pos, stepX, stepZ, canStandFn) {
  if (canStandFn(pos.x + stepX, pos.z + stepZ)) {
    pos.x += stepX;
    pos.z += stepZ;
  } else if (Math.abs(stepX) > 1e-4 && canStandFn(pos.x + stepX, pos.z)) {
    pos.x += stepX;
  } else if (Math.abs(stepZ) > 1e-4 && canStandFn(pos.x, pos.z + stepZ)) {
    pos.z += stepZ;
  } else {
    const stepLen = Math.hypot(stepX, stepZ);
    if (stepLen > 1e-5) {
      const baseAng = Math.atan2(stepZ, stepX);
      for (const delta of [0.65, -0.65, 1.15, -1.15, 1.5, -1.5]) {
        const tx = Math.cos(baseAng + delta) * stepLen;
        const tz = Math.sin(baseAng + delta) * stepLen;
        if (canStandFn(pos.x + tx, pos.z + tz)) {
          pos.x += tx;
          pos.z += tz;
          break;
        }
      }
    }
  }
}

function bayNpcCanStand(x, z) {
  const r = 0.42;
  if (Math.abs(x) > BAY_HALF_W - r || z < BAY_END + r || z > AIR_END - r) return false;
  for (const ob of bayObstacles) {
    if (x > ob.x0 - r && x < ob.x1 + r && z > ob.z0 - r && z < ob.z1 + r) return false;
  }
  if (loaderObstacle && x > loaderObstacle.x0 - r && x < loaderObstacle.x1 + r && z > loaderObstacle.z0 - r && z < loaderObstacle.z1 + r) return false;
  return true;
}

function upperNpcCanStand(x, z) {
  const r = 0.42;
  if (z <= UPPER_Z_FAR - r) {
    if (x < -7.5 + r || x > 5.7 - r || z < -12.5 + r) return false;
    if (Math.hypot(x, z + 6.3) < 1.55 + r) return false;
    for (const [cx, cz] of [[2.3, -9.2], [2.3, -3.4], [-2.3, -9.2], [-2.3, -3.4]]) {
      if (Math.hypot(x - cx, z - cz) < 0.68 + r) return false;
    }
    if (x > -6.9 - r && x < -4.3 + r && z > -10.2 - r && z < -7.8 + r) return false;
    if (x > -6.9 - r && x < -4.3 + r && z > -4.8 - r && z < -2.4 + r) return false;
    return true;
  }
  if (z <= UPPER_Z_FAR + r + 0.12) {
    return upperExitLift > 0.85 && Math.abs(x - UPPER_EXIT_X) <= 0.76 - r;
  }
  const inTunnel = x >= UPPER_EXIT_X - 1.2 + r && x <= UPPER_EXIT_X + 1.2 - r && z <= TUNNEL_END_Z - r;
  const inRightPath = z >= 21.6 + r && z <= TUNNEL_END_Z - r && x >= -20.3 + r && x <= UPPER_EXIT_X + 1.2 - r;
  return inTunnel || inRightPath;
}

function l4NpcCanStand(x, z) {
  const r = 0.42;
  const inVestibule = x >= -32.0 + r && x <= -25.0 && z >= -92.0 + r && z <= -82.0 - r;
  const inArch = x >= -25.2 && x <= -24.5 && z >= -88.2 + r && z <= -85.8 - r;
  const onDesk = x > -19.15 - r && x < -17.85 + r && z > -87.75 - r && z < -86.25 + r;
  const inMainframe = x >= -24.8 + r && x <= -14.0 - r && z >= -92.5 + r && z <= -81.5 - r && !onDesk;
  const inEvaAirlock = l4EvaLift > 0.5 && x >= -20.4 + r && x <= -18.4 - r && z >= -82.2 && z <= -78.5;
  const inSpacewalk = l4EvaLift > 0.5 && x >= -20.4 + r && x <= -18.4 - r && z >= -79.2 && z <= -65.6;
  const onCanister = [[-21.4, -64.8], [-21.4, -63.2], [-17.4, -64.8], [-17.4, -63.2]].some(([cx, cz]) => Math.hypot(x - cx, z - cz) < 0.28 + r);
  const onSdPedestal = Math.hypot(x + 19.4, z + 62.4) < 0.28 + r;
  const inReactorPlat = l4EvaLift > 0.5 && x >= -22.3 + r && x <= -16.5 - r && z >= -66.4 && z <= -61.9 - r && !onCanister && !onSdPedestal;
  return inVestibule || inArch || inMainframe || inEvaAirlock || inSpacewalk || inReactorPlat;
}

function survNpcCanStand(x, z, y) {
  if (survLinkOk(x, z)) return true;
  const inWing = survInWing(x);
  const dx = x - (inWing ? survWingOrigin() : SURV_X);
  if (!inWing) {
    const onEmptyJoeCase = dx > -12.05 - R && dx < -10.92 + R && z > 6.32 - R && z < 7.68 + R;
    const inSouth = dx >= -12.0 + R && dx <= 12.0 - R && z >= 5.5 + R && z <= 8.5 - R && !onEmptyJoeCase;
    const inWest = dx >= -12.0 + R && dx <= -9.0 - R && z >= -10.0 + R && z <= 8.5 - R && !onEmptyJoeCase;
    const inEast = dx >= 9.0 + R && dx <= 12.0 - R && z >= -10.0 + R && z <= 8.5 - R;
    const inNorth = dx >= -12.0 + R && dx <= 12.0 - R && z >= -10.0 + R && z <= -7.0 - R;
    const lockR = 0.58;
    const inStoreGap = dx >= -12.6 && dx <= -11.4 && z >= -1.0 + R && z <= 1.0 - R;
    const onLocker1Box = dx > -16.5 - lockR && dx < -15.22 + lockR && z > 1.15 - lockR && z < 2.65 + lockR;
    const inStore = dx >= -16.5 + R && dx <= -12.0 - R && z >= -3.0 + R && z <= 3.0 - R && !onLocker1Box;
    const inSupplyGap = dx >= 11.4 && dx <= 12.6 && z >= -1.0 + R && z <= 1.0 - R;
    const onLocker3Box = dx > 15.22 - lockR && dx < 16.5 + lockR && z > 1.15 - lockR && z < 2.65 + lockR;
    const inSupply = dx >= 12.0 + R && dx <= 16.5 - R && z >= -3.0 + R && z <= 3.0 - R && !onLocker3Box;
    return inSouth || inWest || inEast || inNorth || inStoreGap || inStore || inSupplyGap || inSupply;
  }
  const lockR = 0.58;
  const inNorth2 = dx >= -12.0 + R && dx <= 12.0 - R && z >= -10.0 + R && z <= -7.0 - R;
  const inWest2 = dx >= -12.0 + R && dx <= -9.0 - R && z >= -10.0 + R && z <= 9.5 - R;
  const onEmptyJoeCase2 = dx > 10.92 - R && dx < 12.05 + R && z > 7.12 - R && z < 8.48 + R;
  const inEast2 = dx >= 9.0 + R && dx <= 12.0 - R && z >= -10.0 + R && z <= 9.5 - R && !onEmptyJoeCase2;
  const inSouth2 = dx >= -12.0 + R && dx <= 12.0 - R && z >= 6.5 + R && z <= 9.5 - R && !onEmptyJoeCase2;
  const inDataGap = dx >= 11.4 && dx <= 12.6 && z >= -7.0 + R && z <= -5.0 - R;
  const onLocker2Box = dx > 15.22 - lockR && dx < 16.5 + lockR && z > -4.45 - lockR && z < -2.95 + lockR;
  const inData = dx >= 12.0 + R && dx <= 16.5 - R && z >= -9.0 + R && z <= -3.0 - R && !onLocker2Box;
  const inGenGap = dx >= -12.6 && dx <= -11.4 && z >= 3.0 + R && z <= 5.0 - R;
  const inGen = dx >= -16.5 + R && dx <= -12.0 - R && z >= 1.0 + R && z <= 7.0 - R;
  return inNorth2 || inWest2 || inEast2 || inSouth2 || inDataGap || inData || inGenGap || inGen;
}

// Hall rules for the start loop. Coordinates are world x/z; the wing has its own copy.
// The old stair mouth is a wall, so a target on the far side of the core goes around.
function survSteerStartLoop(cx, cz, tx, tz) {
  const home = SURV_X;
  const cdx = cx - home;
  const tdx = tx - home;
  const zCross = (SURV_LINK_Z0 + SURV_LINK_Z1) * 0.5;
  if (tdx > 12.15 && tz >= SURV_LINK_Z0 && tz <= SURV_LINK_Z1) {
    if (cdx >= 9.3 && cz >= SURV_LINK_Z0 && cz <= SURV_LINK_Z1) return [tx, tz];
    return [home + 10.5, zCross];
  }
  if (cdx < -11.7 && tdx >= -11.7) return (cdx < -12.2 && Math.abs(cz) > 0.35) ? [home - 12.6, 0.0] : [home - 10.6, 0.0];
  if (cdx > 11.7 && tdx <= 11.7) return (cdx > 12.2 && Math.abs(cz) > 0.35) ? [home + 12.6, 0.0] : [home + 10.6, 0.0];
  if (cz >= 5.5 && Math.abs(cdx) < 9.0 && tdx < -11.9) return [home - 10.5, 7.4];
  if (cz >= 5.5 && Math.abs(cdx) < 9.0 && tdx > 11.9) return [home + 10.5, 7.4];
  if (cz >= 5.5 && Math.abs(cdx) < 9.4 && tz < 5.5) return [home + (tdx >= 0 ? 10.5 : -10.5), 7.4];
  if (cdx > -12.45 && cdx <= 11.7 && tdx < -11.9) return [home - 12.6, 0.0];
  if (cdx < 12.45 && cdx >= -11.7 && tdx > 11.9) return [home + 12.6, 0.0];
  if (cdx >= 9.4 && cz >= 5.5 && tz < 5.5 && tdx < 9.0) return [home + 10.5, -8.5];
  if (cdx <= -9.4 && cz >= 5.5 && tz < 5.5 && tdx > -9.0) return [home - 10.5, -8.5];
  if (cz > -7.0 && cz < 5.5) {
    if (cdx < -9.0 && tdx > -9.0) return [home - 10.5, tz < 0 ? -8.5 : 7.0];
    if (cdx > 9.0 && tdx < 9.0) return [home + 10.5, tz < 0 ? -8.5 : 7.0];
  }
  if (Math.abs(cdx) < 9.0 && ((cz <= -7.0 && tz >= 5.5) || (cz >= 5.5 && tz <= -7.0))) {
    return [home + (cdx >= 0 ? 10.5 : -10.5), cz <= -7.0 ? -8.5 : 7.0];
  }
  return [tx, tz];
}

function survSteerWingLoop(cx, cz, tx, tz) {
  const home = survWingOrigin();
  const cdx = cx - home;
  const tdx = tx - home;
  const zCross = (SURV_LINK_Z0 + SURV_LINK_Z1) * 0.5;
  if (tdx < -12.15 && tz >= SURV_LINK_Z0 && tz <= SURV_LINK_Z1) {
    if (cdx <= -9.3 && cz >= SURV_LINK_Z0 && cz <= SURV_LINK_Z1) return [tx, tz];
    return [home - 10.5, zCross];
  }
  if (cdx > 11.7 && tdx <= 11.7) return (cdx > 12.2 && Math.abs(cz + 6.0) > 0.35) ? [home + 12.6, -6.0] : [home + 10.6, -6.0];
  if (cdx < -11.7 && tdx >= -11.7) return (cdx < -12.2 && Math.abs(cz - 4.0) > 0.35) ? [home - 12.6, 4.0] : [home - 10.6, 4.0];
  if (Math.abs(cdx) < 9.5) {
    if (cz <= -7.0 && (tz > -7.0 || tdx < -11.9)) {
      const goWest = (tdx < -11.9) || (tdx <= 11.9 && tdx < 0) || (tdx <= 11.9 && tdx === 0 && cdx < 0);
      return [home + (goWest ? -10.5 : 10.5), -8.5];
    }
    if (cz >= 6.5 && (tz < 6.5 || tdx > 11.9)) {
      const goEast = (tdx > 11.9) || (tdx >= -11.9 && tdx >= 0);
      return [home + (goEast ? 10.5 : -10.5), 8.0];
    }
  }
  if (Math.abs(cdx) <= 11.7 && tdx > 11.9) {
    if (cdx < 9.0) return [home + 10.5, cz >= 6.5 ? 8.0 : -8.5];
    return Math.abs(cz + 6.0) > 0.45 ? [home + 10.5, -6.0] : [home + 12.6, -6.0];
  }
  if (Math.abs(cdx) <= 11.7 && tdx < -11.9) {
    if (cdx > -9.0) return [home - 10.5, cz <= -7.0 ? -8.5 : 8.0];
    return Math.abs(cz - 4.0) > 0.45 ? [home - 10.5, 4.0] : [home - 12.6, 4.0];
  }
  if (cz > -7.0 && cz < 6.5) {
    if (cdx < -9.0 && tdx > -9.0) return [home - 10.5, tz < 0 ? -8.5 : 8.0];
    if (cdx > 9.0 && tdx < 9.0) return [home + 10.5, tz < 0 ? -8.5 : 8.0];
  }
  return [tx, tz];
}

// cy is unused. The floor is which side of the wing door he is on, not his height.
function survDoorSteer(cx, cz, cy, tx, tz) {
  const wing0 = survWingOrigin();
  const zCross = (SURV_LINK_Z0 + SURV_LINK_Z1) * 0.5;
  const inCorridor = survInLink;
  const open = survStairDoorDrop > 0.72;
  const hereWing = survInWing(cx);
  const thereWing = survInWing(tx);
  const startPark = [SURV_X + 10.5, 7.4];
  const wingPark = [wing0 - 10.5, 8.0];
  if (!open && hereWing !== thereWing) {
    if (inCorridor(cx, cz)) return hereWing ? wingPark : startPark;
    return hereWing
      ? survSteerWingLoop(cx, cz, wingPark[0], wingPark[1])
      : survSteerStartLoop(cx, cz, startPark[0], startPark[1]);
  }
  if (inCorridor(cx, cz)) {
    // A room on the same side of the door is still outside the corridor.
    // Handing that point over here walks him into the generator wall.
    if (inCorridor(tx, tz)) return [tx, tz];
    return thereWing ? [wing0 - 10.5, zCross] : [SURV_X + 10.5, zCross];
  }
  if (hereWing !== thereWing) {
    if (hereWing) {
      const atMouth = cx <= wing0 - 9.3 && cz >= SURV_LINK_Z0 && cz <= SURV_LINK_Z1;
      if (atMouth) return [SURV_X + 10.5, zCross];
      return survSteerWingLoop(cx, cz, wing0 - 10.5, zCross);
    }
    const atMouth = cx >= SURV_X + 9.3 && cz >= SURV_LINK_Z0 && cz <= SURV_LINK_Z1;
    if (atMouth) return [wing0 - 10.5, zCross];
    return survSteerStartLoop(cx, cz, SURV_X + 10.5, zCross);
  }
  if (hereWing) return survSteerWingLoop(cx, cz, tx, tz);
  return survSteerStartLoop(cx, cz, tx, tz);
}

function survMoveNpc(pos, stepX, stepZ, y) {
  if (survNpcCanStand(pos.x + stepX, pos.z + stepZ, y)) {
    pos.x += stepX;
    pos.z += stepZ;
  } else {
    if (survNpcCanStand(pos.x + stepX, pos.z, y)) pos.x += stepX;
    if (survNpcCanStand(pos.x, pos.z + stepZ, y)) pos.z += stepZ;
  }
}

function emitJoeFireAndSmoke(pos, dt, bodyGroup = null) {
  joeBurnSndT -= dt;
  if (joeBurnSndT <= 0) {
    joeBurnSndT = 0.16 + Math.random() * 0.08;
    playFireCrackle(player.pos.distanceTo(pos));
  }
  joeBurnEmitT -= dt;
  if (joeBurnEmitT > 0) return;
  joeBurnEmitT = 0.045;
  if (bodyGroup) bodyGroup.updateMatrixWorld(true);
  const sampleBody = (yMin, yMax) => {
    _joeSampleVec.set((Math.random() - 0.5) * 0.34, yMin + Math.random() * (yMax - yMin), (Math.random() - 0.5) * 0.18);
    if (bodyGroup) return bodyGroup.localToWorld(_joeSampleVec);
    _joeSampleVec.x += pos.x;
    _joeSampleVec.y += pos.y;
    _joeSampleVec.z += pos.z;
    return _joeSampleVec;
  };
  for (let i = 0; i < (bodyGroup ? 2 : 1); i++) {
    const fPos = sampleBody(0.68, 1.55);
    spawnFlameParticle(
      fPos.x, fPos.y, fPos.z,
      Math.random() < 0.5 ? 0xff6a1a : 0xffd24a,
      bodyGroup ? 0.09 + Math.random() * 0.05 : 0.13, 0.88, 0.42,
      (Math.random() - 0.5) * 0.35, 1.25 + Math.random() * 0.65, (Math.random() - 0.5) * 0.35
    );
  }
  const sPos = sampleBody(1.05, 1.58);
  spawnFlameParticle(
    sPos.x, sPos.y + 0.22, sPos.z,
    Math.random() < 0.5 ? 0x262626 : 0x444444, 0.18, 0.62, 0.95,
    (Math.random() - 0.5) * 0.45, 1.55 + Math.random() * 0.65, (Math.random() - 0.5) * 0.45
  );
}

function updateWorkingJoe(dt) {
  if (!survJoeGroup || !survJoeGroup.visible) return;
  if (survJoeBurnT > 0) {
    survJoeBurnT = Math.max(0, survJoeBurnT - dt);
    emitJoeFireAndSmoke(survJoeGroup.position, dt);
  }
  if (survJoeVoiceCooldown > 0) survJoeVoiceCooldown -= dt;
  const setJoeEyes = (hex, emHex, emInt) => {
    for (const eye of [survJoeLeftEye, survJoeRightEye]) {
      if (!eye) continue;
      eye.material.color.setHex(hex);
      eye.material.emissive.setHex(emHex);
      eye.material.emissiveIntensity = emInt;
    }
  };
  if (survJoeState === 'stunned') {
    survJoeStunT -= dt;
    const flk = Math.sin(performance.now() * 0.04) > 0;
    setJoeEyes(flk ? 0x4ef0ff : 0x111111, flk ? 0x4ef0ff : 0x000000, flk ? 1.4 : 0.0);
    survJoeGroup.rotation.x = 0.28 + Math.sin(performance.now() * 0.05) * 0.06;
    joeBurnEmitT -= dt;
    if (joeBurnEmitT <= 0) {
      joeBurnEmitT = 0.07;
      const jp = survJoeGroup.position;
      spawnFlameParticle(
        jp.x + (Math.random() - 0.5) * 0.36, jp.y + 1.15 + Math.random() * 0.45, jp.z + (Math.random() - 0.5) * 0.36,
        Math.random() < 0.55 ? 0x383e44 : 0x565e66, 0.14 + Math.random() * 0.07, 0.62, 0.95,
        (Math.random() - 0.5) * 0.4, 1.15 + Math.random() * 0.55, (Math.random() - 0.5) * 0.4
      );
      if (survJoeStunT > 5.5 && Math.random() < 0.75) {
        spawnFlameParticle(
          jp.x + (Math.random() - 0.5) * 0.32, jp.y + 1.05 + Math.random() * 0.45, jp.z + (Math.random() - 0.5) * 0.32,
          Math.random() < 0.5 ? 0x7ef6ff : 0xffffff, 0.035, 0.95, 0.25,
          (Math.random() - 0.5) * 2.4, 0.8 + Math.random() * 1.4, (Math.random() - 0.5) * 2.4
        );
      }
    }
    if (survJoeStunT <= 0) {
      survJoeState = 'patrol';
      survJoeGroup.rotation.x = 0;
      setJoeEyes(0xf2f6ff, 0xdbe6ff, 2.0);
      toast('WORKING JOE REBOOTED');
    }
    return;
  }
  survJoeGroup.rotation.x = 0;
  const hidden = isPlayerHiddenInSurvLocker() || isPlayerHiddenInSurvVent();
  const sameFloor = Math.abs((player.pos.y - survEyeCur) - survJoeGroup.position.y) < 1.8;
  const distP = Math.hypot(player.pos.x - survJoeGroup.position.x, player.pos.z - survJoeGroup.position.z);
  const running = !!(keys.ShiftLeft || keys.ShiftRight);
  const detectR = hidden ? 0 : (running ? 11.0 : 8.2);
  if (!hidden && ((sameFloor && distP < detectR) || survJoeState === 'search')) {
    if (survJoeState !== 'chase') {
      survJoeState = 'chase';
      if (survJoeVoiceCooldown <= 0) {
        playWorkingJoeLine();
        survJoeVoiceCooldown = 6.5;
      }
    }
  } else if (hidden && survJoeState === 'chase' && sameFloor) {
    survJoeState = 'search';
    survJoeSearchT = 5.5;
    survJoeSearchLooked = false;
    if (isPlayerHiddenInSurvVent()) {
      const [vx, , vz] = survVentRoomAnchor(survVentId || 1);
      survJoeSearchX = vx; survJoeSearchZ = vz;
    } else {
      const home = survOriginX(player.pos.x);
      const dxL = player.pos.x - home;
      survJoeSearchX = dxL < 0 ? home - 14.2 : home + 14.2;
      survJoeSearchZ = survInWing(player.pos.x) && dxL >= 0 ? -3.7 : 1.9;
    }
  } else if (survJoeState !== 'search' && (hidden || !sameFloor || distP > 13.0)) {
    survJoeState = 'patrol';
  }
  if (survJoeState === 'chase') setJoeEyes(0xff0000, 0xff0000, 1.5);
  else if (survJoeState === 'search') setJoeEyes(0xffaa22, 0xff8800, 1.8);
  else setJoeEyes(0xffffff, 0xffffff, 2.2);

  let tx, tz, spd;
  if (survJoeState === 'chase') {
    tx = player.pos.x; tz = player.pos.z; spd = 2.15;
  } else if (survJoeState === 'search') {
    survJoeSearchT -= dt;
    tx = survJoeSearchX; tz = survJoeSearchZ; spd = 1.85;
    if (Math.hypot(tx - survJoeGroup.position.x, tz - survJoeGroup.position.z) < 0.65) {
      spd = 0;
      const lookDir = tx < survOriginX(tx) ? -1 : 1;
      survJoeGroup.rotation.y = yawForXZ(lookDir, Math.sin(performance.now() * 0.0024) * 0.5);
      if (!survJoeSearchLooked) {
        survJoeSearchLooked = true;
        playWorkingJoeLine();
        noiseBurst(0.14, 0.16, 160);
        const radioNear = survRadioOn && Math.hypot(tx - (survWingOrigin() + 14.9), tz + 8.35) < 1.2;
        toast(isPlayerHiddenInSurvLocker() ? 'WORKING JOE IS CHECKING THE LOCKER...' : (radioNear ? 'WORKING JOE IS CHECKING THE RADIO...' : 'WORKING JOE IS SEARCHING THE AREA...'));
      }
      if (isPlayerHiddenInSurvLocker() && survTrackerOut) {
        ripOpenPlayerSurvLocker();
        state = 'joeDying';
        survJoeKiller = 1; survJoeDeathLinePlayed = false; survJoeDeathBaseY = player.pos.y;
        survJoeDeathT = 0;
        survJoeScreamPlayed = false;
        closeSecurityTuner();
        document.body.classList.add('dying');
        setJoeEyes(0xff0000, 0xff0000, 1.6);
        playWorkingJoeLine();
        toast('THE TRACKER GAVE YOU AWAY — WORKING JOE RIPPED THE LOCKER OPEN!');
        return;
      }
    }
    if (survJoeSearchT <= 0) {
      survJoeState = 'patrol';
      survJoeWP = (survJoeGroup.position.x - SURV_X) < 0 ? 1 : 0;
      toast('WORKING JOE LOST INTEREST');
    }
  } else {
    const jWps = [[SURV_X + 10.5, -8.5], [SURV_X - 10.5, -8.5], [SURV_X - 10.5, 7.0], [SURV_X + 10.5, 7.0]];
    const wp = jWps[survJoeWP % jWps.length];
    tx = wp[0]; tz = wp[1]; spd = 1.50;
    if (Math.hypot(tx - survJoeGroup.position.x, tz - survJoeGroup.position.z) < 0.7) survJoeWP += 1;
  }
  if (spd > 0) [tx, tz] = survDoorSteer(survJoeGroup.position.x, survJoeGroup.position.z, survJoeGroup.position.y, tx, tz);
  const jdx = tx - survJoeGroup.position.x;
  const jdz = tz - survJoeGroup.position.z;
  const jdist = Math.hypot(jdx, jdz);
  if (jdist > 0.05) {
    const nx = jdx / jdist, nz = jdz / jdist;
    const jStep = Math.min(jdist, spd * dt);
    survMoveNpc(survJoeGroup.position, nx * jStep, nz * jStep, survJoeGroup.position.y);
    survJoeGroup.rotation.y = lerpAngle(survJoeGroup.rotation.y, yawForXZ(nx, nz), 1 - Math.exp(-dt * 7));
    survJoeStepT += dt * (survJoeState === 'chase' ? 9 : 6);
    const sw = Math.sin(survJoeStepT) * 0.42;
    if (survJoeLeftLeg) survJoeLeftLeg.rotation.x = sw;
    if (survJoeRightLeg) survJoeRightLeg.rotation.x = -sw;
    const jPos = survJoeGroup.position;
    const armClear = survNpcCanStand(jPos.x + nx * 0.72, jPos.z + nz * 0.72, jPos.y)
      && survNpcCanStand(jPos.x - nz * 0.36, jPos.z + nx * 0.36, jPos.y)
      && survNpcCanStand(jPos.x + nz * 0.36, jPos.z - nx * 0.36, jPos.y);
    const jReach = (survJoeState === 'chase' && armClear);
    const jSwing = armClear ? sw : sw * 0.25;
    if (survJoeLeftArm) survJoeLeftArm.rotation.set(jReach ? 1.15 + jSwing * 0.2 : jSwing * 0.45, 0, jReach ? 0.14 : 0);
    if (survJoeRightArm) survJoeRightArm.rotation.set(jReach ? 1.15 - jSwing * 0.2 : -jSwing * 0.45, 0, jReach ? -0.14 : 0);
  } else {
    if (survJoeLeftArm) survJoeLeftArm.rotation.set(0.05, 0, 0);
    if (survJoeRightArm) survJoeRightArm.rotation.set(0.05, 0, 0);
  }
  if (!hidden && sameFloor && distP < 0.95) {
    state = 'joeDying';
    survJoeKiller = 1; survJoeDeathLinePlayed = false; survJoeDeathBaseY = player.pos.y;
    survJoeDeathT = 0;
    survJoeScreamPlayed = false;
    closeSecurityTuner();
    document.body.classList.add('dying');
    setJoeEyes(0xff0000, 0xff0000, 1.6);
    playWorkingJoeLine();
    toast('WORKING JOE IS CHOKING YOU!');
  }
}


function updateWorkingJoe2(dt) {
  if (!survJoe2Group || !survJoe2Group.visible) return;
  if (survJoe2BurnT > 0) {
    survJoe2BurnT = Math.max(0, survJoe2BurnT - dt);
    emitJoeFireAndSmoke(survJoe2Group.position, dt);
  }
  if (survJoe2VoiceCooldown > 0) survJoe2VoiceCooldown -= dt;
  const setEyes = (hex, emHex, emInt) => {
    for (const eye of [survJoe2LeftEye, survJoe2RightEye]) {
      if (!eye) continue;
      eye.material.color.setHex(hex);
      eye.material.emissive.setHex(emHex);
      eye.material.emissiveIntensity = emInt;
    }
  };
  if (survJoe2State === 'stunned') {
    survJoe2StunT -= dt;
    const flk = Math.sin(performance.now() * 0.04) > 0;
    setEyes(flk ? 0x4ef0ff : 0x111111, flk ? 0x4ef0ff : 0x000000, flk ? 1.4 : 0.0);
    survJoe2Group.rotation.x = 0.28 + Math.sin(performance.now() * 0.05) * 0.06;
    if (survJoe2StunT <= 0) {
      survJoe2State = 'patrol';
      survJoe2Group.rotation.x = 0;
      setEyes(0xf2f6ff, 0xdbe6ff, 2.0);
      toast('WORKING JOE REBOOTED');
    }
    return;
  }
  survJoe2Group.rotation.x = 0;
  const hidden = isPlayerHiddenInSurvLocker() || isPlayerHiddenInSurvVent();
  const sameFloor = Math.abs((player.pos.y - survEyeCur) - survJoe2Group.position.y) < 1.8;
  const distP = Math.hypot(player.pos.x - survJoe2Group.position.x, player.pos.z - survJoe2Group.position.z);
  const running = !!(keys.ShiftLeft || keys.ShiftRight);
  if (survJoe2State === 'locker_dormant') {
    const home = survWingOrigin();
    const lkX = survJoe2LockerId === 2 ? home + 15.82 : home - 15.82;
    const lkZ = survJoe2LockerId === 2 ? -3.7 : 1.9;
    const lkYaw = survJoe2LockerId === 2 ? Math.PI / 2 : -Math.PI / 2;
    survJoe2Group.position.set(lkX, SURV_Y, lkZ);
    survJoe2Group.rotation.set(0, lkYaw, 0);
    if (survJoe2LeftArm) survJoe2LeftArm.rotation.set(0.08, 0, 0);
    if (survJoe2RightArm) survJoe2RightArm.rotation.set(0.08, 0, 0);
    if (survJoe2LeftLeg) survJoe2LeftLeg.rotation.x = 0;
    if (survJoe2RightLeg) survJoe2RightLeg.rotation.x = 0;
    if (survJoe2AmbushLight) {
      survJoe2AmbushLight.visible = true;
      survJoe2AmbushLight.position.set(lkX, SURV_Y + 1.35, lkZ);
      survJoe2AmbushLight.intensity = 0.50 + Math.sin(performance.now() * 0.004) * 0.22;
    }
    const pulse = 0.45 + Math.sin(performance.now() * 0.005) * 0.2;
    setEyes(0xff9933, 0xff7700, pulse);
    const trigR = running ? 4.0 : 3.2;
    if (!hidden && sameFloor && distP < trigR) {
      triggerSurvJoe2Ambush(false);
    }
    return;
  }
  if (survJoe2State === 'locker_emerge') {
    survJoe2EmergeT -= dt;
    const outX = survJoe2LockerId === 2 ? survWingOrigin() + 14.3 : survWingOrigin() - 14.3;
    const outZ = survJoe2LockerId === 2 ? -3.7 : 1.9;
    const dirX = survJoe2LockerId === 2 ? -1 : 1;
    const dOut = Math.abs(survJoe2Group.position.x - outX);
    if (dOut > 0.06) {
      const step = Math.min(dOut, 1.8 * dt);
      survJoe2Group.position.x += dirX * step;
      survJoe2StepT += dt * 6;
      const sw = Math.sin(survJoe2StepT) * 0.35;
      if (survJoe2LeftLeg) survJoe2LeftLeg.rotation.x = sw;
      if (survJoe2RightLeg) survJoe2RightLeg.rotation.x = -sw;
    }
    survJoe2Group.position.z += (outZ - survJoe2Group.position.z) * Math.min(1, dt * 6);
    survJoe2Group.rotation.y = survJoe2LockerId === 2 ? Math.PI / 2 : -Math.PI / 2;
    if (survJoe2LeftArm) survJoe2LeftArm.rotation.set(0.95, 0, 0.14);
    if (survJoe2RightArm) survJoe2RightArm.rotation.set(0.95, 0, -0.14);
    setEyes(0xff0000, 0xff0000, 2.0);
    if (survJoe2EmergeT <= 0) {
      survJoe2State = 'chase';
    }
    return;
  }
  const detectR = hidden ? 0 : (running ? 11.0 : 8.2);
  if (!hidden && ((sameFloor && distP < detectR) || survJoe2State === 'search')) {
    if (survJoe2State !== 'chase') {
      survJoe2State = 'chase';
      if (survJoe2VoiceCooldown <= 0) {
        playWorkingJoeLine();
        survJoe2VoiceCooldown = 6.5;
      }
    }
  } else if (hidden && survJoe2State === 'chase' && sameFloor) {
    survJoe2State = 'search';
    survJoe2SearchT = 5.5;
    survJoe2SearchLooked = false;
    if (isPlayerHiddenInSurvVent()) {
      const [vx, , vz] = survVentRoomAnchor(survVentId || 2);
      survJoe2SearchX = vx; survJoe2SearchZ = vz;
    } else {
      const home = survOriginX(player.pos.x);
      const dxL = player.pos.x - home;
      survJoe2SearchX = dxL < 0 ? home - 14.2 : home + 14.2;
      survJoe2SearchZ = survInWing(player.pos.x) && dxL >= 0 ? -3.7 : 1.9;
    }
  } else if (survJoe2State !== 'search' && (hidden || !sameFloor || distP > 13.0)) {
    survJoe2State = 'patrol';
  }
  if (survJoe2State === 'chase') setEyes(0xff0000, 0xff0000, 1.5);
  else if (survJoe2State === 'search') setEyes(0xffaa22, 0xff8800, 1.8);
  else setEyes(0xffffff, 0xffffff, 2.2);

  let tx, tz, spd;
  if (survJoe2State === 'chase') {
    tx = player.pos.x; tz = player.pos.z; spd = 2.15;
  } else if (survJoe2State === 'search') {
    survJoe2SearchT -= dt;
    tx = survJoe2SearchX; tz = survJoe2SearchZ; spd = 1.85;
    if (Math.hypot(tx - survJoe2Group.position.x, tz - survJoe2Group.position.z) < 0.65) {
      spd = 0;
      const lookDir = tx < survOriginX(tx) ? -1 : 1;
      survJoe2Group.rotation.y = yawForXZ(lookDir, Math.sin(performance.now() * 0.0024) * 0.5);
      if (!survJoe2SearchLooked) {
        survJoe2SearchLooked = true;
        playWorkingJoeLine();
        noiseBurst(0.14, 0.16, 160);
        const radioNear = survRadioOn && Math.hypot(tx - (survWingOrigin() + 14.9), tz + 8.35) < 1.2;
        toast(isPlayerHiddenInSurvLocker() ? 'WORKING JOE IS CHECKING THE LOCKER...' : (radioNear ? 'WORKING JOE IS CHECKING THE RADIO...' : 'WORKING JOE IS SEARCHING THE AREA...'));
      }
      if (isPlayerHiddenInSurvLocker() && survTrackerOut) {
        ripOpenPlayerSurvLocker();
        state = 'joeDying';
        survJoeKiller = 2; survJoeDeathLinePlayed = false; survJoeDeathBaseY = player.pos.y;
        survJoeDeathT = 0;
        survJoeScreamPlayed = false;
        closeSecurityTuner();
        document.body.classList.add('dying');
        setEyes(0xff0000, 0xff0000, 1.6);
        playWorkingJoeLine();
        toast('THE TRACKER GAVE YOU AWAY — WORKING JOE RIPPED THE LOCKER OPEN!');
        return;
      }
    }
    if (survJoe2SearchT <= 0) {
      survJoe2State = 'patrol';
      survJoe2WP = (survJoe2Group.position.x - survWingOrigin()) < 0 ? 1 : 0;
      toast('WORKING JOE LOST INTEREST');
    }
  } else {
    const b2 = survWingOrigin();
    const jWps = [[b2 + 10.5, -8.5], [b2 - 10.5, -8.5], [b2 - 10.5, 8.0], [b2 + 10.5, 8.0]];
    const wp = jWps[survJoe2WP % jWps.length];
    tx = wp[0]; tz = wp[1]; spd = 1.50;
    if (Math.hypot(tx - survJoe2Group.position.x, tz - survJoe2Group.position.z) < 0.7) survJoe2WP += 1;
  }
  if (spd > 0) [tx, tz] = survDoorSteer(survJoe2Group.position.x, survJoe2Group.position.z, survJoe2Group.position.y, tx, tz);
  const jdx = tx - survJoe2Group.position.x;
  const jdz = tz - survJoe2Group.position.z;
  const jdist = Math.hypot(jdx, jdz);
  if (jdist > 0.05) {
    const nx = jdx / jdist, nz = jdz / jdist;
    const jStep = Math.min(jdist, spd * dt);
    survMoveNpc(survJoe2Group.position, nx * jStep, nz * jStep, survJoe2Group.position.y);
    survJoe2Group.rotation.y = lerpAngle(survJoe2Group.rotation.y, yawForXZ(nx, nz), 1 - Math.exp(-dt * 7));
    survJoe2StepT += dt * (survJoe2State === 'chase' ? 9 : 6);
    const sw = Math.sin(survJoe2StepT) * 0.42;
    if (survJoe2LeftLeg) survJoe2LeftLeg.rotation.x = sw;
    if (survJoe2RightLeg) survJoe2RightLeg.rotation.x = -sw;
    const jPos = survJoe2Group.position;
    const armClear = survNpcCanStand(jPos.x + nx * 0.72, jPos.z + nz * 0.72, jPos.y)
      && survNpcCanStand(jPos.x - nz * 0.36, jPos.z + nx * 0.36, jPos.y)
      && survNpcCanStand(jPos.x + nz * 0.36, jPos.z - nx * 0.36, jPos.y);
    const jReach = (survJoe2State === 'chase' && armClear);
    const jSwing = armClear ? sw : sw * 0.25;
    if (survJoe2LeftArm) survJoe2LeftArm.rotation.set(jReach ? 1.15 + jSwing * 0.2 : jSwing * 0.45, 0, jReach ? 0.14 : 0);
    if (survJoe2RightArm) survJoe2RightArm.rotation.set(jReach ? 1.15 - jSwing * 0.2 : -jSwing * 0.45, 0, jReach ? -0.14 : 0);
  } else {
    if (survJoe2LeftArm) survJoe2LeftArm.rotation.set(0.05, 0, 0);
    if (survJoe2RightArm) survJoe2RightArm.rotation.set(0.05, 0, 0);
  }
  if (!hidden && sameFloor && distP < 0.95) {
    state = 'joeDying';
    survJoeKiller = 2; survJoeDeathLinePlayed = false; survJoeDeathBaseY = player.pos.y;
    survJoeDeathT = 0;
    survJoeScreamPlayed = false;
    closeSecurityTuner();
    document.body.classList.add('dying');
    setEyes(0xff0000, 0xff0000, 1.6);
    playWorkingJoeLine();
    toast('WORKING JOE IS CHOKING YOU!');
  }
}

const _skelEuler = new THREE.Euler();
const _skelQuat = new THREE.Quaternion();
function poseSkelBone(name, rx, ry, rz) {
  const b = survSkelBones && survSkelBones[name];
  if (!b || !b.userData.restQ) return;
  _skelEuler.set(rx, ry, rz, 'XYZ');
  _skelQuat.setFromEuler(_skelEuler);
  b.quaternion.copy(b.userData.restQ).multiply(_skelQuat);
}

function playSurvSkelAnim(name, fade = 0.18, loopOnce = false) {
  if (!survSkelActions) return;
  const next = survSkelActions[name] || survSkelActions.idle;
  if (!next || next === survSkelCurAction) return;
  next.reset();
  next.setLoop(loopOnce ? THREE.LoopOnce : THREE.LoopRepeat);
  next.clampWhenFinished = loopOnce;
  next.enabled = true;
  next.play();
  if (survSkelCurAction) {
    survSkelCurAction.crossFadeTo(next, fade, true);
  }
  survSkelCurAction = next;
}

function animateSurvSkeleton(dt, mode, moving) {
  survSkelAnimT += dt;
  if (survSkelMixer && survSkelActions) {
    if (mode === 'kill') playSurvSkelAnim('kill1', 0.1, true);
    else if (mode === 'stunned') playSurvSkelAnim('die', 0.15, true);
    else if (mode === 'chase' && moving) playSurvSkelAnim('run1', 0.15, false);
    else if (moving) playSurvSkelAnim('walk', 0.18, false);
    else playSurvSkelAnim('idle', 0.2, false);
    survSkelMixer.update(dt);
    return;
  }
  const hasMixamo = survSkelBones && survSkelBones['mixamorig:Spine'];
  if (!hasMixamo) {
    const pivot = survSkelGroup && survSkelGroup.userData.pivot;
    if (!pivot) return;
    if (mode === 'stunned') {
      pivot.position.y = 0;
      pivot.rotation.set(
        -0.14 + Math.sin(survSkelAnimT * 28) * 0.08,
        Math.PI + Math.sin(survSkelAnimT * 34) * 0.16,
        Math.cos(survSkelAnimT * 31) * 0.12
      );
      return;
    }
    if (moving) {
      const bob = Math.abs(Math.sin(survSkelWalkT)) * (mode === 'chase' ? 0.075 : 0.045);
      const sway = Math.sin(survSkelWalkT) * (mode === 'chase' ? 0.07 : 0.045);
      const lean = mode === 'chase' ? -0.14 : -0.06;
      pivot.position.y = bob;
      pivot.rotation.set(lean, Math.PI + sway * 0.9, sway);
    } else {
      const scan = mode === 'search' ? Math.sin(survSkelAnimT * 2.8) * 0.28 : Math.sin(survSkelAnimT * 1.6) * 0.06;
      pivot.position.y = Math.sin(survSkelAnimT * 2.1) * 0.02;
      pivot.rotation.set(mode === 'chase' ? -0.1 : 0, Math.PI + scan, 0);
    }
    return;
  }
  if (mode === 'stunned') {
    const j = Math.sin(survSkelAnimT * 38) * 0.22;
    poseSkelBone('mixamorig:Spine', 0, j * 0.6, -0.26 + Math.cos(survSkelAnimT * 29) * 0.14);
    poseSkelBone('mixamorig:Head', j, Math.cos(survSkelAnimT * 31) * 0.35, -0.25);
    poseSkelBone('mixamorig:LeftArm', 0, 0, -0.45 + j);
    poseSkelBone('mixamorig:RightArm', 0, 0, -0.45 - j);
    poseSkelBone('mixamorig:LeftUpLeg', 0, 0, 0.08);
    poseSkelBone('mixamorig:RightUpLeg', 0, 0, -0.08);
    poseSkelBone('mixamorig:LeftLeg', 0, 0, 0.25);
    poseSkelBone('mixamorig:RightLeg', 0, 0, 0.25);
    return;
  }
  const stride = moving ? Math.sin(survSkelWalkT) * (mode === 'chase' ? 0.62 : 0.44) : 0;
  const kneeL = moving ? Math.max(0.06, -Math.cos(survSkelWalkT) * 0.68) : 0.08;
  const kneeR = moving ? Math.max(0.06, Math.cos(survSkelWalkT) * 0.68) : 0.08;
  poseSkelBone('mixamorig:LeftUpLeg', 0, 0, -stride);
  poseSkelBone('mixamorig:RightUpLeg', 0, 0, stride);
  poseSkelBone('mixamorig:LeftLeg', 0, 0, kneeL);
  poseSkelBone('mixamorig:RightLeg', 0, 0, kneeR);

  const hips = survSkelBones['mixamorig:Hips'];
  if (hips && hips.userData.restP) {
    hips.position.y = hips.userData.restP.y + (moving ? Math.abs(Math.sin(survSkelWalkT)) * 0.022 : Math.sin(survSkelAnimT * 2.2) * 0.006);
  }
  const torsoTwist = moving ? Math.sin(survSkelWalkT) * 0.08 : 0;
  const hunch = mode === 'chase' ? -0.22 : (mode === 'search' ? -0.1 : -0.05);
  poseSkelBone('mixamorig:Spine', 0, torsoTwist, hunch);
  poseSkelBone('mixamorig:Spine1', 0, torsoTwist * 0.6, hunch * 0.5);

  if (mode === 'chase') {
    const reach = -1.05 + Math.sin(survSkelWalkT) * 0.16;
    poseSkelBone('mixamorig:LeftArm', -0.22, -0.14, reach);
    poseSkelBone('mixamorig:RightArm', 0.22, 0.14, reach - Math.sin(survSkelWalkT) * 0.32);
    poseSkelBone('mixamorig:LeftForeArm', 0, 0, -0.38);
    poseSkelBone('mixamorig:RightForeArm', 0, 0, -0.38);
  } else {
    poseSkelBone('mixamorig:LeftArm', 0, 0, stride * 0.55 - 0.1);
    poseSkelBone('mixamorig:RightArm', 0, 0, -stride * 0.55 - 0.1);
    poseSkelBone('mixamorig:LeftForeArm', 0, 0, -0.28);
    poseSkelBone('mixamorig:RightForeArm', 0, 0, -0.28);
  }
  const headScan = mode === 'search' ? Math.sin(survSkelAnimT * 3.1) * 0.36 : Math.sin(survSkelAnimT * 1.7) * 0.08;
  poseSkelBone('mixamorig:Head', 0, headScan, mode === 'chase' ? 0.12 : 0);
}

function updateSurvSkeleton(dt) {
  if (!survSkelGroup || !survSkelGroup.visible || survSkelGroup.children.length === 0) return;
  if (survSkelBurnT > 0) {
    survSkelBurnT = Math.max(0, survSkelBurnT - dt);
    emitJoeFireAndSmoke(survSkelGroup.position, dt);
  }
  if (survSkelState === 'stunned') {
    survSkelStunT -= dt;
    animateSurvSkeleton(dt, 'stunned', false);
    if (survSkelStunT <= 0) {
      survSkelState = 'patrol';
      toast('XENOMORPH RECOVERED');
    }
    return;
  }
  const hidden = isPlayerHiddenInSurvLocker() || isPlayerHiddenInSurvVent();
  const sameFloor = Math.abs((player.pos.y - survEyeCur) - survSkelGroup.position.y) < 1.8;
  const distP = Math.hypot(player.pos.x - survSkelGroup.position.x, player.pos.z - survSkelGroup.position.z);
  const running = !!(keys.ShiftLeft || keys.ShiftRight);
  const detectR = hidden ? 0 : (running ? 11.0 : 8.0);
  if (!hidden && ((sameFloor && distP < detectR) || survSkelState === 'search')) {
    if (survSkelState !== 'chase') survSkelState = 'chase';
  } else if (hidden && survSkelState === 'chase' && sameFloor) {
    survSkelState = 'search';
    survSkelSearchT = 5.0;
    if (isPlayerHiddenInSurvVent()) {
      const [vx, , vz] = survVentRoomAnchor(survVentId || 1);
      survSkelSearchX = vx; survSkelSearchZ = vz;
    } else {
      const home = survOriginX(player.pos.x);
      const dxL = player.pos.x - home;
      survSkelSearchX = dxL < 0 ? home - 14.2 : home + 14.2;
      survSkelSearchZ = survInWing(player.pos.x) && dxL >= 0 ? -3.7 : 1.9;
    }
  } else if (survSkelState !== 'search' && (hidden || !sameFloor || distP > 13.0)) {
    survSkelState = 'patrol';
  }

  let tx, tz, spd;
  if (survSkelState === 'chase') {
    tx = player.pos.x; tz = player.pos.z; spd = survSkelBurnT > 0 ? 1.55 : 2.25;
  } else if (survSkelState === 'search') {
    survSkelSearchT -= dt;
    tx = survSkelSearchX; tz = survSkelSearchZ; spd = 1.85;
    if (Math.hypot(tx - survSkelGroup.position.x, tz - survSkelGroup.position.z) < 0.65) {
      spd = 0;
      const lookDir = tx < survOriginX(tx) ? -1 : 1;
      survSkelGroup.rotation.y = yawForXZ(lookDir, Math.sin(performance.now() * 0.0024) * 0.5);
    }
    if (survSkelSearchT <= 0) {
      survSkelState = 'patrol';
      survSkelWP = (survSkelGroup.position.x - SURV_X) < 0 ? 1 : 0;
    }
  } else {
    const sWps = [[SURV_X + 10.5, 7.0], [SURV_X + 10.5, -8.5], [SURV_X - 10.5, -8.5], [SURV_X - 10.5, 7.0]];
    const wp = sWps[survSkelWP % sWps.length];
    tx = wp[0]; tz = wp[1]; spd = 1.55;
    if (Math.hypot(tx - survSkelGroup.position.x, tz - survSkelGroup.position.z) < 0.7) survSkelWP += 1;
  }
  if (spd > 0) [tx, tz] = survDoorSteer(survSkelGroup.position.x, survSkelGroup.position.z, survSkelGroup.position.y, tx, tz);
  const sdx = tx - survSkelGroup.position.x;
  const sdz = tz - survSkelGroup.position.z;
  const sdist = Math.hypot(sdx, sdz);
  const moving = spd > 0 && sdist > 0.05;
  if (moving) {
    const nx = sdx / sdist, nz = sdz / sdist;
    const step = Math.min(sdist, spd * dt);
    survMoveNpc(survSkelGroup.position, nx * step, nz * step, survSkelGroup.position.y);
    survSkelGroup.rotation.y = lerpAngle(survSkelGroup.rotation.y, yawForXZ(nx, nz), 1 - Math.exp(-dt * 7));
    survSkelWalkT += dt * (survSkelState === 'chase' ? 9.5 : 6.2);
  }
  animateSurvSkeleton(dt, survSkelState, moving);
  if (!hidden && sameFloor && distP < 0.95) {
    state = 'skelDying';
    survJoeDeathT = 0;
    survJoeScreamPlayed = false;
    closeSecurityTuner();
    document.body.classList.add('dying');
    toast('THE XENOMORPH CAUGHT YOU!');
  }
}

function updateSkelDeath(dt) {
  survJoeDeathT += dt;
  const t = survJoeDeathT;
  if (survSkelGroup) {
    const dx = survSkelGroup.position.x - player.pos.x;
    const dz = survSkelGroup.position.z - player.pos.z;
    const len = Math.max(0.01, Math.hypot(dx, dz));
    const tx = player.pos.x + (dx / len) * 0.72 + Math.sin(t * 22) * 0.02;
    const tz = player.pos.z + (dz / len) * 0.72;
    survSkelGroup.position.x = lerp(survSkelGroup.position.x, tx, 1 - Math.exp(-dt * 12));
    survSkelGroup.position.z = lerp(survSkelGroup.position.z, tz, 1 - Math.exp(-dt * 12));
    survSkelGroup.rotation.y = yawForXZ(player.pos.x - survSkelGroup.position.x, player.pos.z - survSkelGroup.position.z);
    animateSurvSkeleton(dt, 'kill', false);
    const goalYaw = yawForXZ(survSkelGroup.position.x - player.pos.x, survSkelGroup.position.z - player.pos.z);
    yaw = lerpAngle(yaw, goalYaw, 1 - Math.exp(-dt * 14));
  }
  pitch = lerp(pitch, -0.04 + Math.sin(t * 18) * 0.03, 1 - Math.exp(-dt * 10));
  roll = Math.sin(t * 26) * 0.06;
  if (t >= 0.25 && !survJoeScreamPlayed) {
    survJoeScreamPlayed = true;
    // Player scream removed
  }
  document.getElementById('redflash').style.opacity = String(0.24 + 0.22 * Math.sin(t * 18));
  if (t > 1.4) document.getElementById('blackout').style.opacity = String(clamp((t - 1.4) / 0.8, 0, 1));
  if (t >= 2.3) {
    roll = 0;
    document.getElementById('redflash').style.opacity = '0';
    document.getElementById('blackout').style.opacity = '0';
    finishSurvivorDeath('skeleton');
  }
}

function updateJoeDeath(dt) {
  survJoeDeathT += dt;
  const t = survJoeDeathT;
  for (const e of survGlbLockers) {
    if (e.ripped && e.xenoAction && e.mixer) { e.ripT += dt; e.mixer.update(dt); }
  }
  const jGrp = survJoeKiller === 2 ? survJoe2Group : survJoeGroup;
  const jLA = survJoeKiller === 2 ? survJoe2LeftArm : survJoeLeftArm;
  const jRA = survJoeKiller === 2 ? survJoe2RightArm : survJoeRightArm;
  const jLL = survJoeKiller === 2 ? survJoe2LeftLeg : survJoeLeftLeg;
  const jRL = survJoeKiller === 2 ? survJoe2RightLeg : survJoeRightLeg;
  const floorY = survJoeDeathBaseY - EYE;
  if (jGrp) {
    const dx = jGrp.position.x - player.pos.x;
    const dz = jGrp.position.z - player.pos.z;
    const len = Math.max(0.01, Math.hypot(dx, dz));
    if (t < 2.0) {
      // Phase 1: Choking hold at eye level
      survJoeDeathAwayX = dx / len;
      survJoeDeathAwayZ = dz / len;
      const tx = player.pos.x + survJoeDeathAwayX * 0.56 + Math.sin(t * 24) * 0.025;
      const tz = player.pos.z + survJoeDeathAwayZ * 0.56;
      jGrp.position.x = lerp(jGrp.position.x, tx, 1 - Math.exp(-dt * 12));
      jGrp.position.z = lerp(jGrp.position.z, tz, 1 - Math.exp(-dt * 12));
      jGrp.rotation.y = yawForXZ(-survJoeDeathAwayX, -survJoeDeathAwayZ);
      if (jLA) jLA.rotation.set(1.62 + Math.sin(t * 22) * 0.14, 0, 0.26);
      if (jRA) jRA.rotation.set(1.62 - Math.sin(t * 22) * 0.14, 0, -0.26);
      if (jLL) jLL.rotation.x = 0;
      if (jRL) jRL.rotation.x = 0;
      yaw = yawForXZ(survJoeDeathAwayX, survJoeDeathAwayZ);
      pitch = 0.02 + Math.sin(t * 16) * 0.03;
      roll = Math.sin(t * 28) * 0.065;
      document.getElementById('redflash').style.opacity = String(0.24 + 0.22 * Math.sin(t * 18));
    } else {
      // Phase 2: Dropped onto the floor sideways; Joe calmly speaks, turns, and walks away
      if (t - dt < 2.0) {
        noiseBurst(0.28, 0.42, 85);
        survJoeStepT = 0.35;
      }
      const dropU = smooth(t, 2.0, 2.85);
      player.pos.y = lerp(survJoeDeathBaseY, floorY + 0.24, dropU * dropU);
      const lookYaw = yawForXZ(jGrp.position.x - player.pos.x, jGrp.position.z - player.pos.z);
      yaw = lerpAngle(yaw, lookYaw, 1 - Math.exp(-dt * 6));
      pitch = lerp(0.02, 0.22, dropU);
      roll = lerp(0, 0.56, dropU);
      document.getElementById('redflash').style.opacity = String(Math.max(0, 0.32 * (1 - dropU)));

      const armRelax = smooth(t, 2.0, 2.65);
      if (t >= 2.65 && !survJoeDeathLinePlayed) {
        survJoeDeathLinePlayed = true;
        playWorkingJoeLine();
      }
      if (t < 3.1) {
        if (jLA) jLA.rotation.set(lerp(1.62, 0.06, armRelax), 0, lerp(0.26, 0, armRelax));
        if (jRA) jRA.rotation.set(lerp(1.62, 0.06, armRelax), 0, lerp(-0.26, 0, armRelax));
        if (jLL) jLL.rotation.x = 0;
        if (jRL) jRL.rotation.x = 0;
      } else {
        const turnYaw = yawForXZ(survJoeDeathAwayX, survJoeDeathAwayZ);
        jGrp.rotation.y = lerpAngle(jGrp.rotation.y, turnYaw, 1 - Math.exp(-dt * 5.0));
        const walkSpeed = 1.05;
        jGrp.position.x += survJoeDeathAwayX * walkSpeed * dt;
        jGrp.position.z += survJoeDeathAwayZ * walkSpeed * dt;
        const sw = Math.sin((t - 3.1) * 5.4) * 0.42;
        if (jLL) jLL.rotation.x = sw;
        if (jRL) jRL.rotation.x = -sw;
        if (jLA) jLA.rotation.set(-sw * 0.45, 0, 0);
        if (jRA) jRA.rotation.set(sw * 0.45, 0, 0);
        survJoeStepT -= dt;
        if (survJoeStepT <= 0) {
          survJoeStepT = 0.58;
          noiseBurst(0.08, Math.max(0.03, 0.16 * (1 - (t - 3.1) / 4.2)), 115);
        }
      }
    }
  }
  if (t > 4.6) document.getElementById('blackout').style.opacity = String(clamp((t - 4.6) / 2.2, 0, 1));
  if (t >= 6.9) {
    roll = 0;
    pitch = 0;
    document.getElementById('redflash').style.opacity = '0';
    document.getElementById('blackout').style.opacity = '0';
    finishSurvivorDeath('joe');
  }
}

function toggleSurvTracker() {
  if (!survivorActive || state !== 'play' || tunerOpen) return;
  if (!hasSurvTracker) { deny(); toast('PICK UP MOTION TRACKER IN READY ROOM FIRST'); return; }
  survTrackerOut = !survTrackerOut;
  document.body.classList.toggle('tracker-out', survTrackerOut);
  blip(survTrackerOut ? 720 : 420, 0.05, 'sine', 0.06);
  if (survTrackerOut) survPingT = 0.08;
}

let _survTrackerCanvas = null;
let _survTrackerCtx = null;
function updateMotionTracker(dt) {
  if (survTrackerAlertT > 0) survTrackerAlertT = Math.max(0, survTrackerAlertT - dt);
  const active = survivorActive && state === 'play' && survTrackerOut;
  survTrackerLift += ((active ? 1 : 0) - survTrackerLift) * (1 - Math.exp(-dt * 12));
  if (survTrackerGroup) {
    survTrackerGroup.visible = survivorActive && state === 'play' && survTrackerLift > 0.02;
    if (survTrackerGroup.visible) {
      survTrackerGroup.position.set(-0.20, -0.45 + survTrackerLift * 0.31, -0.36);
      survTrackerGroup.rotation.set(-0.18 + (1 - survTrackerLift) * 0.45, 0.28, 0.04);
    }
  }
  if (!active) return;
  if (!_survTrackerCanvas) _survTrackerCanvas = document.getElementById('motion-tracker');
  const c = _survTrackerCanvas;
  if (!c) return;
  if (!_survTrackerCtx) _survTrackerCtx = c.getContext('2d');
  survTrackerDrawAccum += dt;
  const drawNow = survTrackerDrawAccum >= 0.05;
  if (drawNow) survTrackerDrawAccum = 0;
  const g = _survTrackerCtx;
  const w = c.width, h = c.height, cx = w / 2, cy = h / 2;
  if (drawNow) {
    g.fillStyle = '#031209';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(57, 255, 136, 0.42)';
    g.lineWidth = 1.5;
    for (const r of [24, 48, 70]) { g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke(); }
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx - 52, cy - 52); g.moveTo(cx, cy); g.lineTo(cx + 52, cy - 52); g.stroke();
  }

  const aRig = survAlien;
  const pFootY = player.pos.y - survEyeCur;
  const floorTol = survInVent ? 3.2 : 1.8;
  const j1Ok = survStarted && survJoeGroup && survJoeGroup.visible && survJoeState !== 'stunned' && Math.abs(pFootY - survJoeGroup.position.y) < floorTol;
  const j2Ok = survStarted && survJoe2Group && survJoe2Group.visible && survJoe2State !== 'stunned' && Math.abs(pFootY - survJoe2Group.position.y) < floorTol;
  const hasAlien = survStarted && aRig && aRig.root.visible && Math.abs(pFootY - aRig.root.position.y) < floorTol;
  const hasJoe = j1Ok || j2Ok;
  const hasSkel = survStarted && survSkelGroup && survSkelGroup.visible && survSkelGroup.children.length > 0 && survSkelState !== 'stunned' && Math.abs(pFootY - survSkelGroup.position.y) < floorTol;
  if (!hasAlien && !hasJoe && !hasSkel) {
    if (drawNow) {
      g.fillStyle = '#7dffa8'; g.font = '700 13px ui-monospace, monospace'; g.textAlign = 'center';
      g.fillText('--.-m', cx, h - 12);
      if (survTrackerTex) survTrackerTex.needsUpdate = true;
    }
    return;
  }
  const maxR = 24.0;
  const pulse = 0.55 + 0.45 * Math.sin(performance.now() * 0.012);
  let nearestDist = 999;
  let alienDist = 999;
  let joe1Dist = 999;
  let joe2Dist = 999;
  let skelDist = 999;
  if (hasAlien) {
    const dx = aRig.root.position.x - player.pos.x;
    const dz = aRig.root.position.z - player.pos.z;
    alienDist = Math.hypot(dx, dz);
    nearestDist = Math.min(nearestDist, alienDist);
    if (drawNow) {
      const relAngle = Math.atan2(dx, -dz) + yaw;
      const pr = Math.min(68, (alienDist / maxR) * 68);
      const bx = cx + Math.sin(relAngle) * pr;
      const by = cy - Math.cos(relAngle) * pr;
      g.fillStyle = alienDist < 8 ? 'rgba(255, 77, 58, ' + pulse + ')' : 'rgba(125, 255, 168, ' + pulse + ')';
      g.beginPath(); g.arc(bx, by, 5.5, 0, Math.PI * 2); g.fill();
    }
  }
  if (j1Ok) {
    const jdx = survJoeGroup.position.x - player.pos.x;
    const jdz = survJoeGroup.position.z - player.pos.z;
    joe1Dist = Math.hypot(jdx, jdz);
    nearestDist = Math.min(nearestDist, joe1Dist);
    if (drawNow) {
      const relAngle = Math.atan2(jdx, -jdz) + yaw;
      const pr = Math.min(68, (joe1Dist / maxR) * 68);
      const jx = cx + Math.sin(relAngle) * pr;
      const jy = cy - Math.cos(relAngle) * pr;
      g.fillStyle = survJoeState === 'chase' ? 'rgba(255, 77, 58, ' + pulse + ')' : 'rgba(255, 174, 66, ' + pulse + ')';
      g.beginPath(); g.arc(jx, jy, 4.8, 0, Math.PI * 2); g.fill();
    }
  }
  if (j2Ok) {
    const jdx = survJoe2Group.position.x - player.pos.x;
    const jdz = survJoe2Group.position.z - player.pos.z;
    joe2Dist = Math.hypot(jdx, jdz);
    nearestDist = Math.min(nearestDist, joe2Dist);
    if (drawNow) {
      const relAngle = Math.atan2(jdx, -jdz) + yaw;
      const pr = Math.min(68, (joe2Dist / maxR) * 68);
      const jx = cx + Math.sin(relAngle) * pr;
      const jy = cy - Math.cos(relAngle) * pr;
      g.fillStyle = survJoe2State === 'chase' ? 'rgba(255, 77, 58, ' + pulse + ')' : 'rgba(255, 174, 66, ' + pulse + ')';
      g.beginPath(); g.arc(jx, jy, 4.8, 0, Math.PI * 2); g.fill();
    }
  }
  if (hasSkel) {
    const sdx = survSkelGroup.position.x - player.pos.x;
    const sdz = survSkelGroup.position.z - player.pos.z;
    skelDist = Math.hypot(sdx, sdz);
    nearestDist = Math.min(nearestDist, skelDist);
    if (drawNow) {
      const relAngle = Math.atan2(sdx, -sdz) + yaw;
      const pr = Math.min(68, (skelDist / maxR) * 68);
      const sxp = cx + Math.sin(relAngle) * pr;
      const syp = cy - Math.cos(relAngle) * pr;
      g.fillStyle = survSkelState === 'chase' ? 'rgba(255, 77, 58, ' + pulse + ')' : 'rgba(220, 245, 255, ' + pulse + ')';
      g.beginPath(); g.arc(sxp, syp, 4.6, 0, Math.PI * 2); g.fill();
    }
  }
  if (drawNow) {
    g.fillStyle = nearestDist < 8 ? '#ff6a56' : '#7dffa8';
    g.font = '700 13px ui-monospace, monospace';
    g.textAlign = 'center';
    g.fillText(nearestDist.toFixed(1) + 'm', cx, h - 10);
    if (survTrackerTex) survTrackerTex.needsUpdate = true;
  }

  survPingT -= dt;
  if (survPingT <= 0 && nearestDist < maxR) {
    const isRed = nearestDist < 8;
    survPingT = isRed ? clamp(nearestDist / 24, 0.14, 0.36) : clamp(nearestDist / 14, 0.45, 1.35);
    playMotionBlip(isRed);
    if (!isPlayerHiddenInSurvVent()) {
      const inLocker = isPlayerHiddenInSurvLocker();
      const home = survOriginX(player.pos.x);
      const dxL = player.pos.x - home;
      const inWing = survInWing(player.pos.x);
      if (hasAlien && survAlienState === 'patrol' && survAlienStunT <= 0 && Math.abs(pFootY - aRig.root.position.y) < 1.8 && alienDist < 12.0) {
        survAlienState = 'search';
        survAlienSearchT = 5.5;
        survAlienSearchHissed = false;
        if (inLocker) {
          if (inWing && dxL >= 0) { survAlienSearchX = home + 14.18; survAlienSearchY = SURV_Y; survAlienSearchZ = -3.7; }
          else if (dxL < 0) { survAlienSearchX = home - 14.18; survAlienSearchY = SURV_Y; survAlienSearchZ = 1.9; }
          else { survAlienSearchX = home + 14.18; survAlienSearchY = SURV_Y; survAlienSearchZ = 1.9; }
        } else {
          survAlienSearchX = player.pos.x; survAlienSearchY = SURV_Y; survAlienSearchZ = player.pos.z;
        }
        if (survTrackerAlertT <= 0) { survTrackerAlertT = 5.0; toast('XENOMORPH HEARD YOUR MOTION TRACKER!'); }
      }
      if (j1Ok && survJoeState === 'patrol' && Math.abs(pFootY - survJoeGroup.position.y) < 1.8 && joe1Dist < 10.5) {
        survJoeState = 'search';
        survJoeSearchT = 5.0;
        survJoeSearchLooked = false;
        if (inLocker) {
          survJoeSearchX = dxL < 0 ? home - 14.2 : home + 14.2;
          survJoeSearchZ = inWing && dxL >= 0 ? -3.7 : 1.9;
        }
        else { survJoeSearchX = player.pos.x; survJoeSearchZ = player.pos.z; }
        if (survTrackerAlertT <= 0) { survTrackerAlertT = 5.0; toast('WORKING JOE HEARD YOUR MOTION TRACKER!'); }
      }
      if (j2Ok && survJoe2State === 'patrol' && Math.abs(pFootY - survJoe2Group.position.y) < 1.8 && joe2Dist < 10.5) {
        survJoe2State = 'search';
        survJoe2SearchT = 5.0;
        survJoe2SearchLooked = false;
        if (inLocker) {
          survJoe2SearchX = dxL < 0 ? home - 14.2 : home + 14.2;
          survJoe2SearchZ = inWing && dxL >= 0 ? -3.7 : 1.9;
        }
        else { survJoe2SearchX = player.pos.x; survJoe2SearchZ = player.pos.z; }
        if (survTrackerAlertT <= 0) { survTrackerAlertT = 5.0; toast('WORKING JOE HEARD YOUR MOTION TRACKER!'); }
      }
    }
  }
}

function finishSurvivorWin() {
  if (state === 'won') return;
  state = 'won';
  if (window.trackGameEvent) window.trackGameEvent('win/basement', 'Win — Basement Elevator');
  survInVent = false;
  survTrackerOut = false;
  survTrackerLift = 0;
  if (survTrackerGroup) survTrackerGroup.visible = false;
  document.body.classList.remove('tracker-out');
  closeSecurityTuner();
  stopClip(ventMoveSnd);
  stopClip(fireBurningSnd);
  stopSurvSecGridAlarm();
  stopClip(giantFootstepsSnd);
  if (document.exitPointerLock) document.exitPointerLock();
  document.body.classList.remove('playing');
  const objPts = survCards * 2000 + (survDataDeleted ? 7000 : 0) + (survStairLocked ? 5000 : 0);
  const bonusPts = (!survTookPrep ? 4000 : 0) + (!survUsedLocker ? 2000 : 0);
  const mult = survTime < 90 ? 3.0 : (survTime < 150 ? 2.0 : 1.5);
  const totalScore = Math.round(mult * (objPts + bonusPts + 5000));
  const end = document.getElementById('end');
  const lvlBtn = document.getElementById('end-lvl-btn');
  if (lvlBtn) { lvlBtn.style.display = 'inline-block'; lvlBtn.textContent = 'REPLAY THE BASEMENT'; }
  document.getElementById('end-kicker').textContent = 'SURVIVOR MODE // THE BASEMENT';
  document.getElementById('end-title').textContent = 'ESCAPED';
  document.getElementById('end-body').textContent = 'Time: ' + formatSurvTime(survTime) + ' · Finds ' + survCards + '/4 · Data ' + (survDataDeleted ? 'WIPED' : 'NO') + ' · Wing ' + (survStairLocked ? 'OPEN' : 'SHUT') + (!survTookPrep ? ' · NO PREP +4000' : '') + (!survUsedLocker ? ' · NO HIDING +2000' : '');
  document.getElementById('end-score').textContent = 'FINAL SCORE: ' + totalScore.toLocaleString() + ' (' + mult.toFixed(1) + 'x)';
  document.getElementById('end-btn').textContent = 'MAIN MENU';
  end.classList.add('show');
}

function finishSurvivorDeath(killer = 'alien') {
  if (state === 'dead') return;
  survLastKiller = killer;
  state = 'dead';
  if (window.trackGameEvent) {
    const k = killer === 'joe' ? 'joe' : 'alien';
    const lbl = k === 'joe' ? 'Death — Working Joe' : 'Death — Basement Alien';
    window.trackGameEvent('death/basement/' + k, lbl);
  }
  survInVent = false;
  survTrackerOut = false;
  survTrackerLift = 0;
  if (survTrackerGroup) survTrackerGroup.visible = false;
  document.body.classList.remove('tracker-out');
  closeSecurityTuner();
  stopClip(ventMoveSnd);
  stopClip(fireBurningSnd);
  stopSurvSecGridAlarm();
  stopClip(giantFootstepsSnd);
  if (killer === 'alien') screech();
  if (document.exitPointerLock) document.exitPointerLock();
  document.body.classList.remove('playing');
  const end = document.getElementById('end');
  const lvlBtn = document.getElementById('end-lvl-btn');
  if (lvlBtn) { lvlBtn.style.display = 'inline-block'; lvlBtn.textContent = 'RESTART THE BASEMENT'; }
  document.getElementById('end-kicker').textContent = 'SURVIVOR MODE // THE BASEMENT';
  document.getElementById('end-title').textContent = killer === 'joe' ? 'TERMINATED' : 'CONSUMED';
  const killerName = killer === 'joe' ? 'A Working Joe' : 'The Xenomorph';
  document.getElementById('end-body').textContent = killerName + ' caught you in The Basement after ' + formatSurvTime(survTime) + '.';
  document.getElementById('end-score').textContent = 'Finds ' + survCards + '/4 · Generator ' + (survGenDone ? 'ON' : Math.round(survGenProgress * 100) + '%');
  document.getElementById('end-btn').textContent = 'MAIN MENU';
  end.classList.add('show');
}

const playBasementBtn = document.getElementById('play-basement');
function drawCrewPortrait(who) {
  const c = document.getElementById('dallas-portrait');
  if (!c) return;
  const g = c.getContext('2d');
  const w = c.width, h = c.height;
  const cx = w * 0.5;

  // Cohesive Nostromo CRT photo backdrop
  const bg = g.createRadialGradient(cx * 0.9, h * 0.34, 8, cx, h * 0.48, Math.max(w, h) * 0.72);
  bg.addColorStop(0, '#36444c');
  bg.addColorStop(0.62, '#182228');
  bg.addColorStop(1, '#0b1014');
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);

  if (who === 'jonesy') {
    g.fillStyle = '#d47c2e';
    g.beginPath(); g.ellipse(cx, h * 0.88, 30, 22, 0, Math.PI, 0, false); g.lineTo(cx + 30, h); g.lineTo(cx - 30, h); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(cx - 28, h * 0.42); g.lineTo(cx - 19, h * 0.16); g.lineTo(cx - 5, h * 0.34); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(cx + 28, h * 0.42); g.lineTo(cx + 19, h * 0.16); g.lineTo(cx + 5, h * 0.34); g.closePath(); g.fill();
    g.beginPath(); g.ellipse(cx, h * 0.50, 27, 24, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#8f4714'; g.fillRect(cx - 4, h * 0.30, 8, 12);
    g.fillStyle = '#f2b880'; g.beginPath(); g.ellipse(cx, h * 0.58, 14, 10, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#7dff88';
    g.beginPath(); g.ellipse(cx - 11, h * 0.46, 4.5, 3.6, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(cx + 11, h * 0.46, 4.5, 3.6, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#111'; g.fillRect(cx - 12, h * 0.43, 2, 6); g.fillRect(cx + 10, h * 0.43, 2, 6);
    g.fillStyle = '#e89ca0'; g.beginPath(); g.moveTo(cx - 4, h * 0.54); g.lineTo(cx + 4, h * 0.54); g.lineTo(cx, h * 0.58); g.closePath(); g.fill();
    g.strokeStyle = '#e7e1d6'; g.lineWidth = 1.2;
    for (const wy of [-3, 1, 5]) {
      g.beginPath(); g.moveTo(cx - 32, h * 0.56 + wy); g.lineTo(cx - 12, h * 0.57); g.moveTo(cx + 32, h * 0.56 + wy); g.lineTo(cx + 12, h * 0.57); g.stroke();
    }
  } else {
    const specs = {
      dallas:  { suit: '#4a5046', collar: '#685842', skin: '#c9a68c', hair: '#3a281d', iris: '#4a5a4e', beard: true, messyHair: true },
      kane:    { suit: '#cfc8b6', collar: '#8a8270', skin: '#d2bea9', hair: '#432e21', iris: '#4e6268', wavyHair: true, straps: true },
      ripley:  { suit: '#7f857b', collar: '#5e645b', skin: '#d4b49c', hair: '#261d18', iris: '#4b3b2c', longHair: true },
      lambert: { suit: '#5a635b', collar: '#454e49', skin: '#dec0a8', hair: '#62442c', hairHi: '#7c5c3e', iris: '#465864', featheredHair: true, straps: true },
      parker:  { suit: '#625d49', collar: '#484434', skin: '#5c3b28', hair: '#161210', iris: '#2a1c14', headband: '#35523b', mustache: true, broad: true },
      brett:   { suit: '#255c8a', collar: '#a8342e', skin: '#c8a68b', hair: '#2f2824', iris: '#483b32', truckerCap: true, hawaii: true, kerchief: true, stubble: true },
      ash:     { suit: '#bfd5e4', collar: '#f4f7fa', skin: '#d8c4b4', hair: '#4b382c', iris: '#3b4d5a', sidePart: true, wyPin: true },
    };
    const ps = specs[who] || specs.dallas;
    const shPad = ps.broad ? 6 : 12;
    const neckY = h * 0.62;
    const headY = h * 0.43;

    // Shoulders & outfit
    g.fillStyle = ps.suit;
    g.beginPath();
    g.moveTo(shPad, h);
    g.quadraticCurveTo(shPad + 6, h * 0.68, cx, h * 0.66);
    g.quadraticCurveTo(w - shPad - 6, h * 0.68, w - shPad, h);
    g.closePath();
    g.fill();

    if (ps.hawaii) {
      g.fillStyle = '#e8f0f6';
      for (const [fx, fy] of [[24, h * 0.80], [38, h * 0.88], [w - 28, h * 0.78], [w - 38, h * 0.90]]) {
        g.beginPath(); g.arc(fx, fy, 3.5, 0, Math.PI * 2); g.fill();
      }
      g.fillStyle = '#dad7ce';
      g.beginPath(); g.moveTo(cx - 12, h * 0.67); g.lineTo(cx + 12, h * 0.67); g.lineTo(cx + 10, h); g.lineTo(cx - 10, h); g.closePath(); g.fill();
    }
    if (ps.straps) {
      g.fillStyle = '#242622';
      g.fillRect(cx - 24, h * 0.69, 7, h * 0.31);
      g.fillRect(cx + 17, h * 0.69, 7, h * 0.31);
    }
    if (ps.collar) {
      g.fillStyle = ps.collar;
      g.beginPath(); g.moveTo(cx - 20, h * 0.67); g.lineTo(cx + 20, h * 0.67); g.lineTo(cx + 14, h * 0.78); g.lineTo(cx - 14, h * 0.78); g.closePath(); g.fill();
    }
    if (ps.wyPin) {
      g.fillStyle = '#d4a82a'; g.fillRect(cx - 28, h * 0.81, 14, 5);
      g.fillStyle = '#1a2c4e'; g.fillRect(cx - 23, h * 0.81, 5, 5);
    }

    // Neck + shadow
    g.fillStyle = ps.skin;
    g.fillRect(cx - 10, neckY - 8, 20, 24);
    g.fillStyle = 'rgba(20,14,10,0.24)';
    g.fillRect(cx - 10, neckY - 4, 20, 8);
    if (ps.kerchief) {
      g.fillStyle = '#a8342e';
      g.fillRect(cx - 17, h * 0.66, 34, 9);
      g.fillRect(cx - 5, h * 0.72, 11, 15);
    }

    // Back hair
    if (ps.longHair) {
      g.fillStyle = ps.hair;
      g.beginPath(); g.roundRect(cx - 31, headY - 30, 62, 74, 20); g.fill();
    } else if (ps.featheredHair) {
      g.fillStyle = ps.hair;
      g.beginPath(); g.roundRect(cx - 30, headY - 30, 60, 58, 18); g.fill();
      g.fillStyle = ps.hairHi || ps.hair;
      g.beginPath(); g.ellipse(cx - 26, headY + 2, 9, 20, 0.25, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(cx + 26, headY + 2, 9, 20, -0.25, 0, Math.PI * 2); g.fill();
    } else if (ps.wavyHair) {
      g.fillStyle = ps.hair;
      g.beginPath(); g.roundRect(cx - 28, headY - 30, 56, 48, 16); g.fill();
    }

    // Head
    g.fillStyle = ps.skin;
    g.beginPath(); g.ellipse(cx, headY, ps.broad ? 25 : 22, 27, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(20,14,10,0.12)';
    g.beginPath(); g.ellipse(cx + 12, headY + 4, 11, 19, 0, -Math.PI * 0.5, Math.PI * 0.5); g.fill();

    // Hair / Cap / Headband
    if (ps.truckerCap) {
      g.fillStyle = ps.hair;
      g.fillRect(cx - 24, headY - 12, 6, 15);
      g.fillRect(cx + 18, headY - 12, 6, 15);
      g.fillStyle = '#a82820';
      g.beginPath(); g.arc(cx, headY - 16, 25, Math.PI, 0, false); g.fill();
      g.fillStyle = '#eae6de';
      g.fillRect(cx - 15, headY - 34, 30, 15);
      g.fillStyle = '#d4882a';
      g.fillRect(cx - 12, headY - 28, 24, 3);
      g.fillStyle = '#a82820';
      g.fillRect(cx - 26, headY - 19, 52, 6);
    } else {
      g.fillStyle = ps.hair;
      g.beginPath(); g.arc(cx, headY - 11, 24, Math.PI, 0, false); g.fill();
      if (ps.sidePart) {
        g.fillStyle = '#3a2a20';
        g.beginPath(); g.ellipse(cx + 6, headY - 24, 18, 7, -0.15, 0, Math.PI * 2); g.fill();
      } else if (ps.messyHair) {
        g.beginPath(); g.ellipse(cx - 8, headY - 25, 14, 7, -0.2, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.ellipse(cx + 9, headY - 23, 12, 6, 0.25, 0, Math.PI * 2); g.fill();
      } else if (ps.featheredHair) {
        g.fillStyle = ps.hairHi || ps.hair;
        g.fillRect(cx - 20, headY - 27, 40, 9);
      }
      if (ps.headband) {
        g.fillStyle = ps.headband;
        g.fillRect(cx - 25, headY - 23, 50, 8);
      }
    }

    // Facial hair
    if (ps.beard) {
      g.fillStyle = 'rgba(42,30,22,0.52)';
      g.beginPath(); g.arc(cx, headY + 6, 20, 0.14 * Math.PI, 0.86 * Math.PI, false); g.fill();
    } else if (ps.stubble) {
      g.fillStyle = 'rgba(48,38,32,0.32)';
      g.beginPath(); g.arc(cx, headY + 7, 19, 0.18 * Math.PI, 0.82 * Math.PI, false); g.fill();
    }
    if (ps.mustache) {
      g.fillStyle = ps.hair;
      g.fillRect(cx - 11, headY + 10, 22, 5);
    }

    // Brows
    g.fillStyle = ps.hair;
    g.fillRect(cx - 13, headY - 7, 9, 2.5);
    g.fillRect(cx + 4, headY - 7, 9, 2.5);

    // Eyes with sclera, iris & catchlight
    for (const sx of [-1, 1]) {
      const ex = cx + sx * 8;
      g.fillStyle = '#f2f0ec';
      g.beginPath(); g.ellipse(ex, headY, 4.1, 2.7, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = ps.iris || '#2a2a2a';
      g.beginPath(); g.arc(ex, headY, 2.3, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#111418';
      g.beginPath(); g.arc(ex, headY, 1.2, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ffffff';
      g.fillRect(ex - 1, headY - 1.5, 1.2, 1.2);
    }

    // Nose & mouth
    g.fillStyle = 'rgba(40,26,18,0.28)';
    g.fillRect(cx - 1.5, headY, 3, 9);
    g.strokeStyle = 'rgba(65,34,30,0.72)';
    g.lineWidth = 2;
    g.beginPath(); g.moveTo(cx - 7, headY + 16); g.lineTo(cx + 7, headY + 16); g.stroke();
  }

  // Subtle CRT scanlines
  g.fillStyle = 'rgba(78, 240, 255, 0.10)';
  for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1);
}

function showCrewIdCard(who, opts = {}) {
  if (state !== 'play' || dallasIdOpen || cryoLogOpen) return;
  dallasIdOpen = true;
  const closeHint = document.querySelector('#dallas-id-card .id-close');
  if (closeHint) closeHint.textContent = 'PRESS E, ESC, OR CLICK TO CLOSE';
  drawCrewPortrait(who);
  const nEl = document.getElementById('id-name');
  const rEl = document.getElementById('id-rank');
  const iEl = document.getElementById('id-no');
  const dEl = document.getElementById('id-deck');
  const sEl = document.getElementById('id-status');
  if (sEl) sEl.style.color = '#ff5248';
  if (who === 'jonesy') {
    if (nEl) nEl.innerHTML = '<b>NAME:</b> JONESY (SHIP\'S CAT)';
    if (rEl) rEl.innerHTML = '<b>RANK:</b> MOUSER // CREW MASCOT';
    if (iEl) iEl.innerHTML = '<b>ID NO:</b> WY-CAT-007';
    if (dEl) dEl.innerHTML = '<b>DECK:</b> HYPERSLEEP // POD 03';
    if (sEl) { sEl.style.color = '#7dffa8'; sEl.textContent = 'STATUS: ALIVE // STASIS COMPLETE'; }
  } else if (who === 'ash') {
    if (nEl) nEl.innerHTML = '<b>NAME:</b> ASH (HYPERDYNE 120-A/2)';
    if (rEl) rEl.innerHTML = '<b>RANK:</b> SYNTHETIC // SCIENCE OFFICER';
    if (iEl) iEl.innerHTML = '<b>ID NO:</b> WY-180924614';
    if (dEl) dEl.innerHTML = '<b>DECK:</b> MU-TH-UR 6000 // INTERFACE 2037';
    if (sEl) sEl.textContent = 'STATUS: ANDROID — SEVERED / ACTIVE';
  } else if (who === 'kane') {
    if (nEl) nEl.innerHTML = '<b>NAME:</b> KANE, GILBERT W.';
    if (rEl) rEl.innerHTML = '<b>RANK:</b> EXECUTIVE OFFICER';
    if (iEl) iEl.innerHTML = '<b>ID NO:</b> WY-180924610';
    if (dEl) dEl.innerHTML = '<b>DECK:</b> MESS HALL // GALLEY';
    if (sEl) sEl.textContent = 'STATUS: DECEASED (CHEST TRAUMA)';
  } else if (who === 'parker') {
    if (nEl) nEl.innerHTML = '<b>NAME:</b> PARKER, DENNIS T.';
    if (rEl) rEl.innerHTML = '<b>RANK:</b> CHIEF ENGINEER';
    if (iEl) iEl.innerHTML = '<b>ID NO:</b> WY-180924612';
    if (dEl) dEl.innerHTML = '<b>DECK:</b> MAINTENANCE // CARGO BAY';
    if (sEl) sEl.textContent = 'STATUS: DECEASED (CHEST TRAUMA)';
  } else if (who === 'lambert') {
    if (nEl) nEl.innerHTML = '<b>NAME:</b> LAMBERT, JOAN M.';
    if (rEl) rEl.innerHTML = '<b>RANK:</b> NAVIGATOR';
    if (iEl) iEl.innerHTML = '<b>ID NO:</b> WY-180924611';
    if (dEl) dEl.innerHTML = '<b>DECK:</b> NARCISSUS // ESCAPE POD';
    if (sEl) sEl.textContent = 'STATUS: DECEASED (XENOMORPH ATTACK)';
  } else if (who === 'ripley') {
    if (nEl) nEl.innerHTML = '<b>NAME:</b> RIPLEY, ELLEN L.';
    if (rEl) rEl.innerHTML = '<b>RANK:</b> WARRANT OFFICER';
    if (iEl) iEl.innerHTML = '<b>ID NO:</b> WY-180924609-R';
    if (dEl) dEl.innerHTML = '<b>DECK:</b> DECK C // FLIGHT OPS';
    if (sEl) { sEl.style.color = '#7dffa8'; sEl.textContent = 'STATUS: ACTIVE // ONBOARD'; }
  } else if (who === 'brett') {
    if (nEl) nEl.innerHTML = '<b>NAME:</b> BRETT, SAMUEL E.';
    if (rEl) rEl.innerHTML = '<b>RANK:</b> ENGINEERING TECHNICIAN';
    if (iEl) iEl.innerHTML = '<b>ID NO:</b> WY-180924613';
    if (dEl) dEl.innerHTML = '<b>DECK:</b> ENGINEERING // C-DECK';
    if (sEl) sEl.textContent = 'STATUS: DECEASED (XENOMORPH ATTACK)';
  } else {
    if (nEl) nEl.innerHTML = '<b>NAME:</b> DALLAS, ARTHUR';
    if (rEl) rEl.innerHTML = '<b>RANK:</b> CAPTAIN // COMMANDER';
    if (iEl) iEl.innerHTML = '<b>ID NO:</b> WY-180924609';
    if (dEl) dEl.innerHTML = '<b>DECK:</b> BRIDGE // FLIGHT OPS';
    if (sEl) sEl.textContent = 'STATUS: DECEASED (CHEST TRAUMA)';
  }
  if (sEl) sEl.style.display = opts.hideStatus ? 'none' : '';
  playSharpButton();
  if (document.exitPointerLock) document.exitPointerLock();
  const el = document.getElementById('dallas-id-card');
  if (el) el.classList.add('show');
}

function inspectDallas() {
  dallasInspected = true;
  showCrewIdCard('dallas');
}

function inspectAshBody() {
  showCrewIdCard('ash');
}

function inspectKaneBody() {
  showCrewIdCard('kane');
}

function inspectParkerBody() {
  parkerInspected = true;
  showCrewIdCard('parker');
  if (!bayFlameBuilt) toast('CRAFT FLAMETHROWER AT WORKBENCH ->');
}

function inspectLambertBody() {
  showCrewIdCard('lambert');
}
function inspectJonesyCarrier() {
  showCrewIdCard('jonesy');
}

function collectBayTorch() {
  if (!parkerInspected) { deny(); toast('INSPECT PARKER FIRST'); return; }
  if (bayTorchGot) return;
  bayTorchGot = true;
  if (bayTorchGroup) bayTorchGroup.visible = false;
  blip(640, 0.08, 'sine', 0.08);
  toast(bayFuelGot ? 'GOT WELDING TORCH — BUILD FLAMETHROWER ON DESK!' : 'GOT WELDING TORCH (1/2)');
}

function collectBayFuel() {
  if (!parkerInspected) { deny(); toast('INSPECT PARKER FIRST'); return; }
  if (bayFuelGot) return;
  bayFuelGot = true;
  if (bayFuelGroup) bayFuelGroup.visible = false;
  blip(640, 0.08, 'sine', 0.08);
  toast(bayTorchGot ? 'GOT FUEL CANISTER — BUILD FLAMETHROWER ON DESK!' : 'GOT FUEL CANISTER (1/2)');
}

function interactBayGateKeypad() {
  if (!parkerInspected) { deny(); toast('INSPECT PARKER FIRST'); return; }
  if (bayCraftGateOpen || tunerOpen) return;
  openSecurityTuner('bayGate');
}

function buildBayFlamethrower() {
  if (!parkerInspected) { deny(); toast('INSPECT PARKER FIRST'); return; }
  if (bayFlameBuilt) return;
  bayTorchGot = true;
  bayFuelGot = true;
  bayCraftT = 0;
  bayFlameBuilt = true;
  hasFlamethrower = true;
  flameFuel = 100;
  if (bayFlamePickup) bayFlamePickup.visible = false;
  if (bayBenchArcLight) bayBenchArcLight.intensity = 0;
  for (const sp of bayBenchSparks) sp.mesh.visible = false;
  playWeaponPickup();
  scoreBlip();
  toast('GOT FLAMETHROWER! [F / R-CLICK]');
}

function enterPowerLoader() {
  if (inPowerLoader || !loaderGroup) return;
  inPowerLoader = true;
  player.pos.set(loaderGroup.position.x, EYE + 0.50, loaderGroup.position.z);
  hydraulic();
  blip(140, 0.16, 'sawtooth', 0.08);
  toast('P-5000 POWER LOADER — ALIEN CANNOT HURT YOU! [E TO EXIT]');
}

function exitPowerLoader(silent) {
  if (!inPowerLoader || !loaderGroup) return;
  inPowerLoader = false;
  const lx = loaderGroup.position.x;
  const lz = loaderGroup.position.z;
  loaderObstacle = { x0: lx - 0.72, x1: lx + 0.72, z0: lz - 0.72, z1: lz + 0.72 };
  player.pos.y = EYE;
  if (!silent) {
    for (const [ox, oz] of [[0, 1.15], [1.15, 0], [-1.15, 0], [0, -1.15]]) {
      if (inside(lx + ox, lz + oz)) { player.pos.x = lx + ox; player.pos.z = lz + oz; break; }
    }
  }
  const spots = [
    [lx - 1.15, lz], [lx + 1.15, lz], [lx, lz + 1.15], [lx, lz - 1.15]
  ];
  for (const [sx, sz] of spots) {
    if (inside(sx, sz)) { player.pos.x = sx; player.pos.z = sz; break; }
  }
  if (!silent) {
    hydraulic();
    toast('EXITED P-5000 POWER LOADER');
  }
}

function closeDallasId() {
  if (!dallasIdOpen) return;
  if (victimIdWho) {
    releaseVictimIdCard();
    return;
  }
  dallasIdOpen = false;
  const el = document.getElementById('dallas-id-card');
  if (el) el.classList.remove('show');
  const lock = canvas.requestPointerLock && canvas.requestPointerLock();
  if (lock && lock.catch) lock.catch(() => {});
}

const dallasCardEl = document.getElementById('dallas-id-card');
if (dallasCardEl) dallasCardEl.addEventListener('click', closeDallasId);
function inspectCryoComputer() {
  if (state !== 'play' || cryoLogOpen || dallasIdOpen) return;
  cryoLogOpen = true;
  cryoComputerInspected = true;
  if (cryoCrtLogTex) {
    for (const mat of cryoCrtMats) {
      setEmissiveMap(mat, cryoCrtLogTex);
    }
  }
  playSharpButton();
  if (document.pointerLockElement === canvas) document.exitPointerLock();
  const el = document.getElementById('cryo-log-card');
  if (el) el.classList.add('show');
  updateHud();
}
function closeCryoLog() {
  if (!cryoLogOpen) return;
  cryoLogOpen = false;
  const el = document.getElementById('cryo-log-card');
  if (el) el.classList.remove('show');
  if (state === 'play' && canvas.requestPointerLock) canvas.requestPointerLock();
  updateHud();
}
const cryoLogEl = document.getElementById('cryo-log-card');
if (cryoLogEl) cryoLogEl.addEventListener('click', closeCryoLog);

const muthurCmdBtnEl = document.getElementById('muthur-cmd-btn');
if (muthurCmdBtnEl) muthurCmdBtnEl.addEventListener('click', advanceMuthurTerminal);
if (playBasementBtn) playBasementBtn.addEventListener('click', startSurvivor);
if (endLvlBtn) endLvlBtn.addEventListener('click', restartLevel);
window.addEventListener('keydown', (e) => {
  if (e.code === 'F3') { e.preventDefault(); toggleFpsMeter(); return; }
  if (e.repeat) { keys[e.code] = true; return; }
  keys[e.code] = true;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  if (finalReportOn && !finalReportSigned && (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Escape')) {
    e.preventDefault();
    skipFinalReport();
    return;
  }
  if (wakeTourOn && (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Escape')) {
    e.preventDefault();
    requestWakeSkip();
    return;
  }
  if (tunerOpen) {
    if (e.code === 'KeyF') { e.preventDefault(); pressSecurityTunerF(); }
    else if (e.code === 'Escape') { e.preventDefault(); closeSecurityTuner(); }
    return;
  }
  if (l4RetinaOpen) {
    if (e.code === 'Space' || e.code === 'KeyE' || e.code === 'KeyF' || e.code === 'Enter') {
      e.preventDefault();
      l4RetinaHolding = true;
    } else if (e.code === 'Escape') {
      e.preventDefault();
      closeRetinaScanner();
    }
    return;
  }
  if (l4MuthurOpen) {
    const mDone = muthurContext === 'ash_head' ? ashHeadDone : (muthurContext === 'ash' ? ashOrder937Read : l4MuthurOverridden);
    if (muthurContext === 'ash_head' && mDone && (e.code === 'KeyE' || e.code === 'Enter' || e.code === 'Space')) {
      e.preventDefault();
      advanceMuthurTerminal();
    } else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyF' || (e.code === 'KeyE' && !mDone)) {
      e.preventDefault();
      advanceMuthurTerminal();
    } else if (e.code === 'Escape' || (e.code === 'KeyE' && mDone)) {
      e.preventDefault();
      closeMuthurTerminal();
    }
    return;
  }
  if (e.code === 'Enter' && state === 'menu') startSurvivor();
  if (state === 'play' && !cryoLogOpen) {
    if (e.code === 'Digit1') switchWeapon(0);
    else if (e.code === 'Digit2') switchWeapon(1);
    else if (e.code === 'Digit3') switchWeapon(2);
    else if (e.code === 'KeyQ') switchWeapon('next');
    else if (e.code === 'KeyF') {
      if (!victimCamLocked()) {
        const w = ensureActiveWeapon();
        if (w === 'stun') useStunBaton();
        else if (w === 'harpoon') fireHarpoon();
      }
    }
  }
  if ((e.code === 'KeyM' || e.code === 'Tab') && survivorActive && state === 'play' && !tunerOpen) {
    e.preventDefault();
    toggleSurvTracker();
    return;
  }
  if (e.code === 'KeyG' && survivorActive && hasStunBaton) { activeWeapon = 'stun'; useStunBaton(); }
  if (e.code === 'KeyN' && survivorActive && state === 'play' && !tunerOpen) { throwSurvNoisemaker(); }
  if (e.code === 'KeyB' && survivorActive && state === 'play' && !tunerOpen) { throwSurvFlashbang(); }
  if (cryoLogOpen && (e.code === 'KeyE' || e.code === 'Escape' || e.code === 'Space')) {
    e.preventDefault();
    closeCryoLog();
    return;
  }
  if (dallasIdOpen && (e.code === 'KeyE' || e.code === 'Escape' || e.code === 'Space')) {
    e.preventDefault();
    closeDallasId();
    return;
  }
  if (lvKaneCamActive && (e.code === 'KeyE' || e.code === 'Escape')) {
    e.preventDefault();
    exitKaneCam();
    return;
  }
  if (e.code === 'KeyE' || e.code === 'Space') {
    if (canFlee()) tryFlee();
    else if (e.code === 'KeyE') tryInteract();
  }
  if (e.code === 'KeyR' && (state === 'dead' || state === 'won')) location.reload();
});
window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
  if (l4RetinaOpen && (e.code === 'Space' || e.code === 'KeyE' || e.code === 'KeyF' || e.code === 'Enter')) {
    l4RetinaHolding = false;
  }
});
window.addEventListener('blur', () => { for (const k of Object.keys(keys)) keys[k] = false; rightMouseDown = false; l4RetinaHolding = false; });
const retinaHoldBtn = document.getElementById('retina-hold-btn');
if (retinaHoldBtn) {
  retinaHoldBtn.addEventListener('mousedown', (e) => { e.preventDefault(); l4RetinaHolding = true; });
  retinaHoldBtn.addEventListener('mouseup', () => { l4RetinaHolding = false; });
  retinaHoldBtn.addEventListener('mouseleave', () => { l4RetinaHolding = false; });
  retinaHoldBtn.addEventListener('touchstart', (e) => { e.preventDefault(); l4RetinaHolding = true; }, { passive: false });
  retinaHoldBtn.addEventListener('touchend', () => { l4RetinaHolding = false; });
}
window.addEventListener('mousemove', (e) => {
  if (state === 'menu' || state === 'fleeing') return;
  if (!pointerLocked() && !dragging) return;
  applyLook(e.movementX, e.movementY);
});
canvas.addEventListener('mousedown', (e) => {
  if (state === 'menu') return;
  if (state === 'waking') { requestWakeSkip(); return; }
  if (e.button === 2) {
    rightMouseDown = true;
    if (victimCamLocked()) return;
    const w = ensureActiveWeapon();
    if (w === 'harpoon') fireHarpoon();
    else if (w === 'stun') useStunBaton();
    return;
  }
  if (e.button === 0 && canFlee()) { tryFlee(); return; }
  if (!pointerLocked()) {
    dragging = true;
    if (state === 'play') {
      const lock = canvas.requestPointerLock && canvas.requestPointerLock();
      if (lock && lock.catch) lock.catch(() => {});
    }
    return;
  }
  if (e.button === 0) {
    leftMouseDown = true;
    if (victimCamLocked()) return;
    if (pickTarget()) tryInteract();
    else {
      const w = ensureActiveWeapon();
      if (w === 'stun') useStunBaton();
      else if (w === 'harpoon') fireHarpoon();
    }
  }
});
window.addEventListener('mouseup', (e) => { dragging = false; if (e.button === 0) leftMouseDown = false; if (e.button === 2) rightMouseDown = false; });
window.addEventListener('wheel', (e) => {
  if (state === 'play' && !tunerOpen && !l4MuthurOpen && !l4RetinaOpen && !cryoLogOpen && !finalReportOn && !wakeTourOn && Math.abs(e.deltaY) > 4) {
    switchWeapon(e.deltaY > 0 ? 'next' : 'prev');
  }
}, { passive: true });
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

boot();
