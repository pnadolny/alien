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
let lambertChaseState = 'idle';
let lambertChaseT = 0;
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
let loaderObstacle = { x0: -0.72, x1: 0.72, z0: -11.92, z1: -10.48 };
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
const SURV_Y2 = 3.6;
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
let survCard1Got = false;
let survCard2Got = false;
let survDataDeleted = false;
let survDataScreen = null;
let survDataReadyTex = null;
let survDataDoneTex = null;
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
const survGlbLockers = [];
let glbLockerBuffer = null;
let glbLockerLoading = false;
let glbLockerShared = null;
const VENT_EYE = 0.82;
let survInVent = false;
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
const survVentLights = [];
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
const workingJoeClips = [];
let survAlien = null;
let survAlienState = 'patrol';
let survAlienSearchT = 0, survAlienSearchX = 0, survAlienSearchY = 0, survAlienSearchZ = 0, survAlienSearchHissed = false;
let survAlienVentId = 1, survAlienVentT = 0;
let survAlienFloor = 1;
let survAlienStepT = 0;
let survAlienStunT = 0;
let survAlienFleeT = 0;
let survAlienWP = 0;
let survAlienHealth = 1.0;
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
let l1InfirmaryDoorOpen = false, l1InfirmaryDoorLift = 0, l1InfirmaryDoorMesh = null;
let l1InfirmaryStage = 'ready', l1InfirmaryDone = false, l1InfirmaryT = 0;
let l1InfirmaryCrtScreen = null, l1InfirmaryCrtTex = null, l1InfirmaryCrtCtx = null, l1InfirmaryCrtAccum = 0;
let l1XrayScreen = null, l1XrayTex = null, l1XrayCtx = null;
let l1KaneBody = null, l1KaneUpper = null, l1KaneSitT = 0, l1Facehugger = null, l1FhTail = null, l1FhLegs = [];
let l1AcidSpot = null, l1AcidDrops = [], l1AcidLight = null;
let l1DallasGroup = null, l1AshGroup = null;
let lvInnerDoorOpen = false, lvInnerDoorLift = 0, lvInnerDoorMesh = null;
let lvOuterDoorOpen = false, lvOuterDoorLift = 0, lvOuterDoorMesh = null;
let lvRampOpen = 0, lvRampGroup = null;
let lvStrobeLight = null;
let lvDallas = null, lvKane = null, lvLambert = null, lvAsh = null;
let lvHeroEgg = null, lvEggPetals = [], lvEggGlow = null;
let lvFacehugger = null, lvFhLegs = [];
const lvDust = [];
function lvGroundY(x, z) {
  if (x <= 12.2) return 0;
  if (x < 16.5) return -1.2 * ((x - 12.2) / 4.3);
  return -1.2;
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
let bridgeDallasSitGroup = null, bridgeDallasChair = null;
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
raycaster.layers.enable(1);

let renderer, scene, camera, flash, alien, alienDoor, doors, exitSignMat, exitGlow;
let level1Group = null, level2Group = null, level3Group = null, buildTarget = null;
function addObj(o) { (buildTarget || scene).add(o); return o; }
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

function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function lerp(a, b, t) { return a + (b - a) * t; }

function makeCanvas(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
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
  g.fillStyle = '#3c444c';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#323a42';
  for (let y = 0; y < h; y += 128) {
    for (let x = 0; x < w; x += 128) {
      g.fillStyle = ((x + y) / 128) % 2 === 0 ? '#343c44' : '#3a434b';
      g.fillRect(x + 6, y + 6, 116, 116);
      g.strokeStyle = '#22282e';
      g.lineWidth = 4;
      g.strokeRect(x + 8, y + 8, 112, 112);
    }
  }
  g.fillStyle = '#2a2118';
  g.fillRect(0, h - 70, w, 70);
  g.fillStyle = '#6a5030';
  for (let x = 0; x < w; x += 28) g.fillRect(x, h - 18, 14, 10);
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

let sharedWallTex, sharedFloorTex, sharedCeilTex, sharedClosetTex;

function repeatedMat(src, rx, ry, rough, metal) {
  const map = src.clone();
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(rx, ry);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return new THREE.MeshStandardMaterial({ map, roughness: rough, metalness: metal });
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
  return true;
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
    const inL4BayDoor = level4Active && l4BayDoorLift > 0.85 && x >= -1.9 && x <= -1.0 && z >= -88.0 + R && z <= -86.0 - R;
    const inL5Bay = level4Active && l4BayDoorLift > 0.85 && x >= -1.5 + R && x <= L5_BAY_SHIFT_X - 3.6 - R && z >= -94.5 + R && z <= -79.5 - R;
    const lx = x - l5ShuttleOffsetX;
    const inL5ShuttleDoor = level5Active && l5ShuttleDoorOpen > 0.75 && lx >= -4.1 && lx <= -3.0 && z >= -88.2 + R && z <= -85.8 - R;
    const onL5Console = lx > 1.65 - R && lx < 2.65 + R && z > -88.0 - R && z < -86.0 + R;
    const onL5Cryo = lx > -1.2 - R && lx < 0.3 + R && z > -85.4 - R && z < -84.4;
    const onL5Cryo2 = lx > 0.75 - R && lx < 2.15 + R && z > -89.6 && z < -88.65 + R;
    const onL5Lever = lx > -3.1 - R && lx < -2.3 + R && z > -85.4 - R && z < -84.4;
    const inL5Shuttle = level5Active && lx >= -3.5 + R && lx <= 2.8 - R && z >= -89.6 + R && z <= -84.4 - R && !onL5Console && !onL5Cryo && !onL5Cryo2 && !onL5Lever;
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
  if ((parkerChaseState === 'chasing' || lambertChaseState === 'running') && z < AIR_END + R) return false;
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
    if (x <= 16.5) return lvOuterDoorLift > 0.85 && lvRampOpen > 0.85 && z >= 22.8 + R && z <= 24.8 - R;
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
      if (Math.hypot(x - Math.cos(a) * 2.65, z - (23.8 + Math.sin(a) * 2.65)) < 0.65 + R) return false;
    }
    return true;
  }
  if (x >= 6.1 + R && x <= 15.8 - R && z >= -2.5 + R && z <= 7.6 - R) {
    if (x > 9.85 - R && x < 12.05 + R && z > 1.4 - R && z < 3.6 + R) return false;
    if (z > 6.55 - R && x > 7.2 - R && x < 14.7 + R) return false;
    if (x < 6.85 + R && z > 0.0 - R && z < 5.8 + R) return false;
    if (x > 15.05 - R && z > 0.0 - R && z < 5.8 + R) return false;
    for (const [cx, cz] of [[10.95, 5.15], [8.4, 5.4], [13.5, 5.4], [9.15, 2.5], [12.75, 2.5], [10.95, 0.7]]) {
      if (Math.hypot(x - cx, z - cz) < 0.40 + R) return false;
    }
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
        if (x > 9.85 - R && x < 12.05 + R && z > 1.4 - R && z < 3.6 + R) return false;
        if (z > 6.55 - R && x > 7.2 - R && x < 14.7 + R) return false;
        if (x < 6.85 + R && z > 0.0 - R && z < 5.8 + R) return false;
        if (x > 15.05 - R && z > 0.0 - R && z < 5.8 + R) return false;
        for (const [cx, cz] of [[10.95, 5.15], [8.4, 5.4], [13.5, 5.4], [9.15, 2.5], [12.75, 2.5], [10.95, 0.7]]) {
          if (Math.hypot(x - cx, z - cz) < 0.40 + R) return false;
        }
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

  const tex = makeCanvas(512, 256, (g, w, h) => {
    g.fillStyle = '#050505';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#fff';
    g.lineWidth = 8;
    g.strokeRect(18, 18, w - 36, h - 36);
    g.fillStyle = '#fff';
    g.font = '700 120px ui-monospace, monospace';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('EXIT', w / 2, h / 2 + 8);
  });
  exitSignMat = new THREE.MeshStandardMaterial({
    color: 0x000000,
    emissive: 0xff2a2a,
    emissiveMap: tex,
    emissiveIntensity: 1.35,
    roughness: 0.35
  });
  const edge = new THREE.MeshStandardMaterial({ color: 0x241c18, metalness: 0.5, roughness: 0.45 });
  const exitDoor = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.18, 0.08), [edge, edge, edge, edge, exitSignMat, edge]);
  exitDoor.position.set(0, 0.02 + 1.09, 0.12);
  exitDoor.castShadow = true;
  exitDoor.receiveShadow = true;
  exitDoor.userData.kind = 'exit';
  addObj(exitDoor);
  interactables.push(exitDoor);
  exitDoorMesh = exitDoor;
  dressNostromoDoor(exitDoorMesh, 1.2, 2.18, 0.08, { axis: 'z', keepCenterClear: true, icons: ['bulkhead', 'hazard'], led: 'red' });

  const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.28), exitSignMat);
  sign.position.set(0, 2.48, 0.2);
  addObj(sign);

  exitGlow = new THREE.PointLight(0xff2218, 0.7, 8, 2);
  exitGlow.position.set(0, 2.35, 0.55);
  addObj(exitGlow);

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
  const cargoDoorTex = makeCanvas(512, 128, (g, w, h) => {
    g.fillStyle = '#07140d';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ff9a3a';
    g.lineWidth = 6;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#ffd27a';
    g.font = '700 54px ui-monospace, monospace';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('CARGO BAY', w / 2, h / 2);
  });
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
  const sciCorrTex = makeCanvas(512, 128, (g, w, h) => {
    g.fillStyle = '#041218'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#39ff88'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#7dffa8'; g.font = '700 38px ui-monospace, monospace';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('<- SCIENCE LAB', w / 2, h / 2);
  });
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
  const sciDoorMat = new THREE.MeshStandardMaterial({ color: 0x262d34, metalness: 0.55, roughness: 0.4 });
  ashDoorMesh = box(0.1, 2.34, 1.56, -6.1 + 0.05, 1.17, -2.2, sciDoorMat, true);
  ashDoorMesh.userData.kind = 'ashDoor';
  interactables.push(ashDoorMesh);
  dressNostromoDoor(ashDoorMesh, 1.56, 2.34, 0.1, { axis: 'x', icons: ['lifeSupport', 'astronic', 'hazard'], led: 'cyan' });
  const sciDoorTex = makeCanvas(512, 128, (g, w, h) => {
    g.fillStyle = '#041218'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#4ef0ff'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#8ef5ff'; g.font = '700 44px ui-monospace, monospace';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('SCIENCE LAB', w / 2, h / 2);
  });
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

  const brTex = makeCanvas(512, 128, (g, w, h) => {
    g.fillStyle = '#041218';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#4ef0ff';
    g.lineWidth = 6;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#8ef5ff';
    g.font = '700 40px ui-monospace, monospace';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('BRIDGE  ->', w / 2, h / 2);
  });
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
  const brDoorMat = new THREE.MeshStandardMaterial({ color: 0x262d34, metalness: 0.55, roughness: 0.4 });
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
  const brDoorTex = makeCanvas(512, 128, (g, w, h) => {
    g.fillStyle = '#041218';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#4ef0ff';
    g.lineWidth = 6;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#8ef5ff';
    g.font = '700 42px ui-monospace, monospace';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('NOSTROMO BRIDGE', w / 2, h / 2);
  });
  const brSign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.42, 0.30),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x4ef0ff, emissiveMap: brDoorTex, emissiveIntensity: 1.25 })
  );
  brSign.position.set(6.02, 2.50, -1.5);
  brSign.rotation.y = -Math.PI / 2;
  addObj(brSign);
}

function buildCargoBay() {
  const bayLen = AIR_END - BAY_END;
  const midZ = (AIR_END + BAY_END) / 2;
  const floorMat = repeatedMat(sharedFloorTex, 8, 14, 0.88, 0.15);
  const wallMat = repeatedMat(sharedWallTex, 6, 3, 0.82, 0.18);
  const ceilMat = repeatedMat(sharedCeilTex, 8, 14, 0.9, 0.08);

  box(BAY_HALF_W * 2, 0.2, bayLen, 0, -0.1, midZ, floorMat, false);
  box(BAY_HALF_W * 2, 0.14, bayLen, 0, BAY_H + 0.07, midZ, ceilMat, false);
  box(0.16, BAY_H, bayLen, -BAY_HALF_W - 0.08, BAY_H / 2, midZ, wallMat, false);
  box(0.16, BAY_H, bayLen, BAY_HALF_W + 0.08, BAY_H / 2, midZ, wallMat, false);

  const frontWing = (BAY_HALF_W * 2 - HALL_HALF_W * 2) / 2;
  const bayGlassMat = new THREE.MeshStandardMaterial({
    color: 0x0e222e, transparent: true, opacity: 0.24, roughness: 0.06, metalness: 0.65, side: THREE.DoubleSide, depthWrite: false
  });
  const bayFrameMat = new THREE.MeshStandardMaterial({ color: 0x1b2026, metalness: 0.65, roughness: 0.38 });
  for (const sx of [-1, 1]) {
    const wx = sx * (HALL_HALF_W + frontWing / 2);
    box(frontWing, 0.95, 0.16, wx, 0.475, AIR_END, wallMat, false);
    box(frontWing, BAY_H - 2.65, 0.16, wx, 2.65 + (BAY_H - 2.65) / 2, AIR_END, wallMat, false);
    box(frontWing - 0.28, 1.70, 0.04, wx, 1.80, AIR_END, bayGlassMat, false);
    for (const mx of [sx * 1.14, sx * 3.4, sx * 5.7]) {
      box(0.14, 1.70, 0.18, mx, 1.80, AIR_END, bayFrameMat, false);
    }
  }
  box(HALL_HALF_W * 2, BAY_H - HALL_H, 0.16, 0, HALL_H + (BAY_H - HALL_H) / 2, AIR_END, wallMat, false);

  const podGap = 2.2;
  const backWing = (BAY_HALF_W * 2 - podGap) / 2;
  box(backWing, BAY_H, 0.16, -(podGap / 2 + backWing / 2), BAY_H / 2, BAY_END, wallMat, false);
  box(backWing, BAY_H, 0.16, (podGap / 2 + backWing / 2), BAY_H / 2, BAY_END, wallMat, false);
  box(podGap, BAY_H - 2.6, 0.16, 0, 2.6 + (BAY_H - 2.6) / 2, BAY_END, wallMat, false);

  // Elevator shaft rising above the cargo bay
  const shaftH = 82;
  const shaftMat = repeatedMat(sharedClosetTex, 3, 28, 0.85, 0.2);
  box(5.4, 5.2, 0.16, 0, 2.6, BAY_END - 2.8, shaftMat, false);
  box(0.16, shaftH, 3.0, -2.7, shaftH / 2, BAY_END - 1.3, shaftMat, false);
  box(0.16, shaftH, 3.0, 2.7, shaftH / 2, BAY_END - 1.3, shaftMat, false);
  const railMat = new THREE.MeshStandardMaterial({ color: 0x3a4046, metalness: 0.75, roughness: 0.35 });
  const deckStripMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xff9a3a, emissiveIntensity: 1.25 });
  for (const rx of [-1.45, 1.45]) {
    box(0.1, shaftH, 0.1, rx, shaftH / 2, BAY_END - 2.55, railMat, false);
  }
  for (let sy = 3.2; sy < shaftH - 1; sy += 3.2) {
    box(5.1, 0.18, 0.16, 0, sy, BAY_END - 2.62, railMat, false);
    box(0.16, 0.18, 2.6, -2.52, sy, BAY_END - 1.3, railMat, false);
    box(0.16, 0.18, 2.6, 2.52, sy, BAY_END - 1.3, railMat, false);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 0.06), deckStripMat);
    strip.position.set(0, sy + 0.15, BAY_END - 2.58);
    addObj(strip);
  }

  // Elevator cabin with glass windows
  elevGroup = new THREE.Group();
  elevGroup.position.set(0, 0, BAY_END - 1.2);
  scene.add(elevGroup);
  const cabMat = new THREE.MeshStandardMaterial({ color: 0x22272e, metalness: 0.6, roughness: 0.42 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x1a2c34, transparent: true, opacity: 0.24, roughness: 0.08, metalness: 0.65, side: THREE.DoubleSide
  });
  function cabPart(w, h, d, x, y, z, mat) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    elevGroup.add(m);
    return m;
  }
  cabPart(2.2, 0.12, 2.3, 0, 0.06, 0, cabMat);
  cabPart(2.2, 0.12, 2.3, 0, 2.6, 0, cabMat);
  for (const cx of [-1.04, 1.04]) {
    for (const cz of [-1.08, 1.08]) cabPart(0.1, 2.55, 0.1, cx, 1.3, cz, cabMat);
  }
  cabPart(0.08, 0.85, 2.1, -1.04, 0.48, 0, cabMat);
  cabPart(0.08, 0.85, 2.1, 1.04, 0.48, 0, cabMat);
  cabPart(2.1, 0.85, 0.08, 0, 0.48, -1.08, cabMat);
  cabPart(0.03, 1.6, 2.05, -1.04, 1.72, 0, glassMat);
  cabPart(0.03, 1.6, 2.05, 1.04, 1.72, 0, glassMat);
  cabPart(2.05, 1.6, 0.03, 0, 1.72, -1.08, glassMat);
  elevDoorMesh = cabPart(2.06, 2.5, 0.08, 0, 3.85, 1.08, cabMat);
  const cabLamp = new THREE.PointLight(0x9effc8, 1.2, 5, 2);
  cabLamp.position.set(0, 2.38, 0);
  elevGroup.add(cabLamp);

  const podTex = makeCanvas(512, 160, (g, w, h) => {
    g.fillStyle = '#05120a';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#39ff88';
    g.lineWidth = 6;
    g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = '#7dffa8';
    g.font = '700 58px ui-monospace, monospace';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('ELEVATOR', w / 2, h / 2);
  });
  const podSignMat = new THREE.MeshStandardMaterial({
    color: 0x000000, emissive: 0x39ff88, emissiveMap: podTex, emissiveIntensity: 1.4, roughness: 0.3
  });
  const podSign = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.52), podSignMat);
  podSign.position.set(0, 3.05, BAY_END + 0.15);
  addObj(podSign);

  podGlow = new THREE.PointLight(0x39ff88, 2.2, 11, 1.8);
  podGlow.position.set(0, 2.4, BAY_END + 1.4);
  addObj(podGlow);

  const crateMat = new THREE.MeshStandardMaterial({ color: 0x3c342a, roughness: 0.78, metalness: 0.18 });
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0x262c32, roughness: 0.55, metalness: 0.45 });
  const crates = [
    { x: -2.4, z: -8.6, w: 1.5, h: 1.6, d: 1.5, m: crateMat },
    { x: 2.4, z: -8.8, w: 1.5, h: 1.6, d: 1.5, m: crateMat },
    { x: -3.2, z: -13.8, w: 1.1, h: BAY_H, d: 1.1, m: pillarMat },
    { x: 3.2, z: -13.8, w: 1.1, h: BAY_H, d: 1.1, m: pillarMat },
    { x: 0.0, z: -15.4, w: 1.8, h: 1.4, d: 1.4, m: crateMat },
    { x: -2.1, z: -19.2, w: 1.4, h: 1.8, d: 1.4, m: crateMat },
    { x: 2.1, z: -19.2, w: 1.4, h: 1.8, d: 1.4, m: crateMat }
  ];
  for (const c of crates) {
    box(c.w, c.h, c.d, c.x, c.h / 2, c.z, c.m, true);
    bayObstacles.push({ x0: c.x - c.w / 2, x1: c.x + c.w / 2, z0: c.z - c.d / 2, z1: c.z + c.d / 2 });
  }

  const ventMat = new THREE.MeshStandardMaterial({ color: 0x101316, metalness: 0.6, roughness: 0.4 });
  box(1.5, 0.12, 1.5, 0, BAY_H - 0.06, -11.5, ventMat, false);

  for (const bz of [-8, -14, -20]) {
    const bLight = new THREE.PointLight(0xff5238, 0.75, 11, 1.8);
    bLight.position.set(0, BAY_H - 0.4, bz);
    addObj(bLight);
  }

  // Alien: Isolation Maintenance Area at the L1 Elevator Room entry (z in [-8.4, -4.5])
  const maintTrimMat = new THREE.MeshStandardMaterial({ color: 0x222830, metalness: 0.68, roughness: 0.36 });
  const maintRedMat = new THREE.MeshStandardMaterial({ color: 0x8f2e1e, roughness: 0.45, metalness: 0.35 });
  const maintYellowMat = new THREE.MeshStandardMaterial({ color: 0xd99a26, roughness: 0.42, metalness: 0.3 });
  const maintSteelMat = new THREE.MeshStandardMaterial({ color: 0x9aa4ae, metalness: 0.85, roughness: 0.25 });
  const maintTankMat = new THREE.MeshStandardMaterial({ color: 0x24483a, metalness: 0.48, roughness: 0.36 });

  // Maintenance Bay bulkhead signage & overhead conduit pipes
  const maintSignTex = makeCanvas(512, 112, (g, w, h) => {
    g.fillStyle = '#140c04';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ff9a3a';
    g.lineWidth = 6;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#ffd27a';
    g.font = '700 34px ui-monospace, monospace';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('CARGO BAY // DECK C', w / 2, h / 2);
  });
  const maintSign = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 0.48),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xff9a3a, emissiveMap: maintSignTex, emissiveIntensity: 1.25 })
  );
  maintSign.position.set(0, 2.95, AIR_END - 0.10);
  maintSign.rotation.y = Math.PI;
  addObj(maintSign);
  for (const px of [-3.6, -1.65, 1.65, 3.6]) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 4.2, 8), maintTrimMat);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(px, BAY_H - 0.22, -6.5);
    addObj(pipe);
  }

  // Left wall: rolling red-orange tool cart / workbench with drawers, plasma torch & wrench
  box(0.82, 0.88, 1.65, -4.6, 0.44, -6.2, maintRedMat, true);
  box(0.86, 0.05, 1.70, -4.6, 0.90, -6.2, maintSteelMat, true);
  for (let dr = 0; dr < 3; dr++) {
    box(0.04, 0.18, 0.65, -4.18, 0.24 + dr * 0.22, -6.2, maintTrimMat, false);
  }
  box(0.32, 0.12, 0.14, -4.55, 0.98, -6.45, maintYellowMat, true);
  box(0.04, 0.04, 0.34, -4.38, 0.96, -5.85, maintSteelMat, false);
  // Pressurized gas cylinders in rack along left wall
  for (const gz of [-7.6, -8.1]) {
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.48, 14), maintTankMat);
    cyl.position.set(-5.2, 0.74, gz);
    cyl.castShadow = true;
    addObj(cyl);
    const domeC = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), maintTankMat);
    domeC.position.set(-5.2, 1.48, gz);
    addObj(domeC);
    const vlv = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.12, 8), maintYellowMat);
    vlv.position.set(-5.2, 1.64, gz);
    addObj(vlv);
  }
  bayObstacles.push({ x0: -5.8, x1: -4.1, z0: -8.4, z1: -5.6 });

  // Right wall: Seegson-style power/rewire junction cabinet with CRT & conduit pipes
  box(0.75, 1.75, 1.25, 4.9, 0.875, -6.0, maintTrimMat, true);
  const maintCrtTex = makeCanvas(256, 160, (g, w, h) => {
    g.fillStyle = '#04140a'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#39ff88'; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = '#7dffa8'; g.font = '700 20px ui-monospace, monospace';
    g.fillText('MAINT-04', 16, 40);
    g.fillStyle = '#ffd26a'; g.fillText('POWER ROUTING', 16, 84);
    g.fillStyle = '#ff5248'; g.fillText('BREAKER TRIPPED', 16, 128);
  });
  const maintCrt = new THREE.Mesh(
    new THREE.PlaneGeometry(0.48, 0.32),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: maintCrtTex, emissiveIntensity: 1.1 })
  );
  maintCrt.position.set(4.52, 1.32, -6.0);
  maintCrt.rotation.y = -Math.PI / 2;
  addObj(maintCrt);
  for (const cz of [-6.35, -5.65]) {
    const cPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.8, 8), maintSteelMat);
    cPipe.position.set(4.9, 3.15, cz);
    addObj(cPipe);
  }
  bayObstacles.push({ x0: 4.3, x1: 5.8, z0: -7.0, z1: -5.0 });

  // Pipe wrench & welding mask on floor near Parker
  box(0.05, 0.03, 0.36, -1.92, 0.015, -5.35, maintSteelMat, false);
  const weldMask = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.20), maintTrimMat);
  weldMask.position.set(-2.25, 0.07, -5.75);
  weldMask.rotation.y = 0.4;
  addObj(weldMask);

  // Parker's Workbench / Desk next to him with Welding Torch & Fuel Canister to build a Flamethrower
  box(0.95, 0.06, 1.55, -2.95, 0.84, -6.15, maintTrimMat, true);
  box(0.88, 0.80, 1.45, -2.95, 0.40, -6.15, maintRedMat, true);
  bayObstacles.push({ x0: -3.45, x1: -2.45, z0: -6.95, z1: -5.35 });
  bayBenchLight = new THREE.PointLight(0xffdfb0, 1.0, 5.5, 1.8);
  bayBenchLight.position.set(-2.75, 1.55, -6.15);
  addObj(bayBenchLight);
  // Crafting station backboard, glowing blueprint mat, beacon & welding sparks
  box(0.06, 0.92, 1.52, -3.38, 1.32, -6.15, maintTrimMat, true);
  const craftSignTex = makeCanvas(512, 192, (g, w, h) => {
    g.fillStyle = '#041218'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#4ef0ff'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#4ef0ff'; g.font = '700 32px ui-monospace, monospace';
    g.fillText('WORKBENCH // CRAFT', 22, 54);
    g.fillStyle = '#ffd27a'; g.font = '600 24px ui-monospace, monospace';
    g.fillText('FLAMETHROWER: TORCH + FUEL', 22, 108);
    g.fillStyle = '#7dffa8'; g.fillText('[E] ASSEMBLE', 22, 156);
  });
  const craftBoard = new THREE.Mesh(
    new THREE.PlaneGeometry(1.36, 0.52),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: craftSignTex, emissiveIntensity: 1.15 })
  );
  craftBoard.position.set(-3.34, 1.34, -6.15);
  craftBoard.rotation.y = Math.PI / 2;
  addObj(craftBoard);
  const bpMat = new THREE.MeshStandardMaterial({ color: 0x061b26, emissive: 0x1e88a8, emissiveIntensity: 0.75, roughness: 0.4 });
  const bpPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.36), bpMat);
  bpPlane.rotation.x = -Math.PI / 2;
  bpPlane.rotation.z = Math.PI / 2;
  bpPlane.position.set(-2.85, 0.875, -6.15);
  addObj(bpPlane);
  bayBenchBeaconMat = new THREE.MeshStandardMaterial({ color: 0x1a1000, emissive: 0xffa82a, emissiveIntensity: 0.4 });
  const benchBeacon = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.12, 10), bayBenchBeaconMat);
  benchBeacon.position.set(-3.36, 1.84, -6.15);
  addObj(benchBeacon);
  bayBenchLed1Mat = new THREE.MeshStandardMaterial({ color: 0x1a0000, emissive: 0xff3020, emissiveIntensity: 1.2 });
  bayBenchLed2Mat = new THREE.MeshStandardMaterial({ color: 0x1a0000, emissive: 0xff3020, emissiveIntensity: 1.2 });
  const led1 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.08), bayBenchLed1Mat);
  led1.position.set(-2.50, 0.85, -6.32);
  addObj(led1);
  const led2 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.08), bayBenchLed2Mat);
  led2.position.set(-2.50, 0.85, -5.98);
  addObj(led2);
  bayBenchArcLight = new THREE.PointLight(0x88f4ff, 0, 5.0, 2);
  bayBenchArcLight.position.set(-2.85, 1.05, -6.15);
  addObj(bayBenchArcLight);
  const sparkMat = new THREE.MeshBasicMaterial({ color: 0xffe47a });
  for (let i = 0; i < 6; i++) {
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.03), sparkMat);
    sp.visible = false;
    addObj(sp);
    bayBenchSparks.push({ mesh: sp, phase: i * 1.05 });
  }

  bayTorchGroup = new THREE.Group();
  bayTorchGroup.position.set(-2.88, 0.90, -6.48);
  bayTorchGroup.rotation.y = 0.35;
  addObj(bayTorchGroup);
  const torchHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 0.26, 8), maintSteelMat);
  torchHandle.rotation.x = Math.PI / 2;
  const torchNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.02, 0.18, 8), maintYellowMat);
  torchNozzle.rotation.x = Math.PI / 2;
  torchNozzle.position.set(0, 0.01, -0.20);
  const torchTip = new THREE.Mesh(
    new THREE.SphereGeometry(0.018, 8, 6),
    new THREE.MeshStandardMaterial({ color: 0x052028, emissive: 0x4ef0ff, emissiveIntensity: 1.5 })
  );
  torchTip.position.set(0, 0.01, -0.29);
  bayTorchGroup.add(torchHandle, torchNozzle, torchTip);
  const torchHit = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.62, 0.62), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
  torchHit.position.set(0, 0.14, -0.06);
  torchHit.layers.set(1);
  torchHit.userData.kind = 'bayTorch';
  bayTorchGroup.add(torchHit);
  interactables.push(torchHit);

  bayFuelGroup = new THREE.Group();
  bayFuelGroup.position.set(-2.88, 0.98, -5.82);
  addObj(bayFuelGroup);
  const fuelCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.24, 12), maintYellowMat);
  const fuelCap = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.05, 8), maintSteelMat);
  fuelCap.position.set(0, 0.14, 0);
  bayFuelGroup.add(fuelCyl, fuelCap);
  const fuelHit = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.62, 0.62), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
  fuelHit.position.set(0, 0.10, 0);
  fuelHit.layers.set(1);
  fuelHit.userData.kind = 'bayFuel';
  bayFuelGroup.add(fuelHit);
  interactables.push(fuelHit);

  const bayBenchHit = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.72, 1.65), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
  bayBenchHit.position.set(-2.95, 0.44, -6.15);
  bayBenchHit.layers.set(1);
  bayBenchHit.userData.kind = 'bayBench';
  addObj(bayBenchHit);
  interactables.push(bayBenchHit);

  // See-through security cage & barred sliding gate around the crafting alcove (x in [-5.8, -2.1], z in [-7.8, -4.6])
  const cageBarMat = new THREE.MeshStandardMaterial({ color: 0x3b444e, metalness: 0.78, roughness: 0.30 });
  const cageTrimMat = new THREE.MeshStandardMaterial({ color: 0x1b2026, metalness: 0.70, roughness: 0.38 });
  function addSeeThroughFence(x0, z0, x1, z1) {
    const len = Math.hypot(x1 - x0, z1 - z0);
    const ang = Math.atan2(x1 - x0, z1 - z0);
    const fg = new THREE.Group();
    fg.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2);
    fg.rotation.y = ang;
    addObj(fg);
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, len), cageTrimMat);
    curb.position.set(0, 0.09, 0); fg.add(curb);
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, len), cageTrimMat);
    topRail.position.set(0, 2.45, 0); fg.add(topRail);
    const midRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, len), cageBarMat);
    midRail.position.set(0, 1.25, 0); fg.add(midRail);
    const count = Math.max(2, Math.floor(len / 0.22));
    for (let i = 0; i <= count; i++) {
      const bz = -len / 2 + (i / count) * len;
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 2.36, 8), cageBarMat);
      bar.position.set(0, 1.26, bz); fg.add(bar);
    }
  }
  addSeeThroughFence(-5.8, -4.6, -2.1, -4.6);
  addSeeThroughFence(-5.8, -7.8, -2.1, -7.8);
  addSeeThroughFence(-2.1, -7.8, -2.1, -6.90);
  addSeeThroughFence(-2.1, -5.50, -2.1, -4.6);
  box(0.18, 0.85, 1.50, -2.1, 2.82, -6.20, cageTrimMat, false);
  bayObstacles.push({ x0: -5.8, x1: -2.02, z0: -4.72, z1: -4.48 });
  bayObstacles.push({ x0: -5.8, x1: -2.02, z0: -7.92, z1: -7.68 });
  bayObstacles.push({ x0: -2.20, x1: -2.00, z0: -7.85, z1: -6.88 });
  bayObstacles.push({ x0: -2.20, x1: -2.00, z0: -5.52, z1: -4.55 });

  // Sliding see-through barred gate at x = -2.1, z in [-6.90, -5.50]
  bayCraftGateMesh = new THREE.Group();
  bayCraftGateMesh.position.set(-2.1, 0, -6.20);
  addObj(bayCraftGateMesh);
  const gTop = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.12, 1.38), cageTrimMat);
  gTop.position.set(0, 2.34, 0); bayCraftGateMesh.add(gTop);
  const gBot = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.12, 1.38), cageTrimMat);
  gBot.position.set(0, 0.08, 0); bayCraftGateMesh.add(gBot);
  const gMid = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 1.38), cageBarMat);
  gMid.position.set(0, 1.20, 0); bayCraftGateMesh.add(gMid);
  for (let i = -3; i <= 3; i++) {
    const gb = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 2.26, 8), cageBarMat);
    gb.position.set(0, 1.21, i * 0.19); bayCraftGateMesh.add(gb);
  }
  // Security Tuner Keypad outside the gate post (-1.96, 1.15, -5.25)
  box(0.18, 0.42, 0.28, -1.96, 1.15, -5.25, cageTrimMat, true);
  bayGateLedMat = new THREE.MeshStandardMaterial({ color: 0x001820, emissive: 0x4ef0ff, emissiveIntensity: 1.5 });
  const gLed = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.14, 0.18), bayGateLedMat);
  gLed.position.set(-1.86, 1.20, -5.25);
  addObj(gLed);
  const gHit = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.85, 0.55), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
  gHit.position.set(-1.90, 1.15, -5.25);
  gHit.layers.set(1);
  gHit.userData.kind = 'bayGateKeypad';
  addObj(gHit);
  interactables.push(gHit);

  // Parker's body slumped near the L1 elevator room entry with chest-burst hole
  parkerGroup = new THREE.Group();
  parkerGroup.position.set(0.0, 0, -5.85);
  parkerGroup.rotation.y = 0.25;
  parkerGroup.visible = false;
  addObj(parkerGroup);
  const pSuitMat = new THREE.MeshStandardMaterial({ color: 0x6b6652, roughness: 0.72, metalness: 0.08 });
  const pSkinMat = new THREE.MeshStandardMaterial({ color: 0x5a3825, roughness: 0.58 });
  const pHairMat = new THREE.MeshStandardMaterial({ color: 0x181412, roughness: 0.88 });
  const pBandMat = new THREE.MeshStandardMaterial({ color: 0x2e4a38, roughness: 0.75 });
  const pBootMat = new THREE.MeshStandardMaterial({ color: 0x181a1e, roughness: 0.58 });
  const pBloodMat = new THREE.MeshStandardMaterial({ color: 0x6e0606, emissive: 0x2a0202, roughness: 0.22 });
  const pTorso = capsuleMesh(v3(0, 0.13, -0.26), v3(0, 0.12, 0.24), 0.155, pSuitMat);
  pTorso.scale.set(1.25, 0.72, 1.0);
  parkerGroup.add(pTorso);
  const pHead = new THREE.Mesh(new THREE.SphereGeometry(0.118, 14, 12), pSkinMat);
  pHead.position.set(0, 0.14, -0.44);
  parkerGroup.add(pHead);
  const pHair = new THREE.Mesh(new THREE.SphereGeometry(0.124, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), pHairMat);
  pHair.position.set(0, 0.155, -0.45);
  pHair.rotation.x = -0.35;
  parkerGroup.add(pHair);
  const pBand = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.016, 8, 16), pBandMat);
  pBand.position.set(0, 0.165, -0.44);
  pBand.rotation.x = Math.PI / 2 - 0.35;
  parkerGroup.add(pBand);
  parkerGroup.add(capsuleMesh(v3(-0.22, 0.11, -0.24), v3(-0.46, 0.07, 0.02), 0.055, pSuitMat));
  parkerGroup.add(capsuleMesh(v3(0.22, 0.11, -0.24), v3(0.42, 0.07, 0.08), 0.055, pSuitMat));
  parkerGroup.add(capsuleMesh(v3(-0.11, 0.10, 0.28), v3(-0.18, 0.08, 0.76), 0.075, pSuitMat));
  parkerGroup.add(capsuleMesh(v3(-0.18, 0.08, 0.76), v3(-0.22, 0.07, 1.12), 0.06, pBootMat));
  parkerGroup.add(capsuleMesh(v3(0.11, 0.10, 0.28), v3(0.18, 0.08, 0.74), 0.075, pSuitMat));
  parkerGroup.add(capsuleMesh(v3(0.18, 0.08, 0.74), v3(0.24, 0.07, 1.10), 0.06, pBootMat));
  const pHole = new THREE.Mesh(new THREE.CircleGeometry(0.105, 14), new THREE.MeshBasicMaterial({ color: 0x090101 }));
  pHole.rotation.x = -Math.PI / 2;
  pHole.position.set(0, 0.24, -0.04);
  parkerGroup.add(pHole);
  const pGoreRim = new THREE.Mesh(new THREE.RingGeometry(0.095, 0.165, 16), pBloodMat);
  pGoreRim.rotation.x = -Math.PI / 2;
  pGoreRim.position.set(0, 0.242, -0.04);
  parkerGroup.add(pGoreRim);
  const pPool = new THREE.Mesh(new THREE.CircleGeometry(0.55, 18), pBloodMat);
  pPool.rotation.x = -Math.PI / 2;
  pPool.position.set(0, 0.015, -0.02);
  parkerGroup.add(pPool);
  const parkerHit = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.9, 1.8), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
  parkerHit.position.set(0, 0.4, 0.1);
  parkerHit.layers.set(1);
  parkerHit.userData.kind = 'parkerBody';
  parkerGroup.add(parkerHit);
  interactables.push(parkerHit);

  // Living articulated Parker for the Cargo Bay chase cutscene
  parkerAliveGroup = new THREE.Group();
  parkerAliveGroup.position.set(1.6, 0, -7.8);
  parkerAliveGroup.visible = false;
  addObj(parkerAliveGroup);
  parkerLegL = new THREE.Group();
  parkerLegL.position.set(-0.09, 0.86, 0);
  parkerLegL.add(capsuleMesh(v3(0, 0, 0), v3(0, -0.44, 0), 0.072, pSuitMat));
  parkerLegL.add(capsuleMesh(v3(0, -0.44, 0), v3(0, -0.82, -0.02), 0.058, pBootMat));
  parkerAliveGroup.add(parkerLegL);
  parkerLegR = new THREE.Group();
  parkerLegR.position.set(0.09, 0.86, 0);
  parkerLegR.add(capsuleMesh(v3(0, 0, 0), v3(0, -0.44, 0), 0.072, pSuitMat));
  parkerLegR.add(capsuleMesh(v3(0, -0.44, 0), v3(0, -0.82, -0.02), 0.058, pBootMat));
  parkerAliveGroup.add(parkerLegR);
  const paTorso = capsuleMesh(v3(0, 0.90, 0), v3(0, 1.38, 0), 0.145, pSuitMat);
  paTorso.scale.set(1.22, 1.0, 0.82);
  parkerAliveGroup.add(paTorso);
  parkerArmL = new THREE.Group();
  parkerArmL.position.set(-0.21, 1.36, 0);
  parkerArmL.add(capsuleMesh(v3(0, 0, 0), v3(-0.04, -0.42, -0.08), 0.052, pSuitMat));
  parkerAliveGroup.add(parkerArmL);
  parkerArmR = new THREE.Group();
  parkerArmR.position.set(0.21, 1.36, 0);
  parkerArmR.add(capsuleMesh(v3(0, 0, 0), v3(0.04, -0.42, -0.08), 0.052, pSuitMat));
  parkerAliveGroup.add(parkerArmR);
  const paHead = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), pSkinMat);
  paHead.position.set(0, 1.56, 0);
  parkerAliveGroup.add(paHead);
  const paHair = new THREE.Mesh(new THREE.SphereGeometry(0.122, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), pHairMat);
  paHair.position.set(0, 1.575, 0.01);
  paHair.rotation.x = 0.2;
  parkerAliveGroup.add(paHair);
  const paBand = new THREE.Mesh(new THREE.TorusGeometry(0.116, 0.016, 8, 16), pBandMat);
  paBand.position.set(0, 1.59, 0);
  paBand.rotation.x = Math.PI / 2;
  parkerAliveGroup.add(paBand);

  // Living articulated Lambert for the post-Parker Cargo Bay chase
  const lSuitMat = new THREE.MeshStandardMaterial({ color: 0x3b4d54, roughness: 0.72, metalness: 0.08 });
  const lJacketMat = new THREE.MeshStandardMaterial({ color: 0x566466, roughness: 0.65, metalness: 0.1 });
  const lSkinMat = new THREE.MeshStandardMaterial({ color: 0xddb69a, roughness: 0.55 });
  const lHairMat = new THREE.MeshStandardMaterial({ color: 0x3d281c, roughness: 0.85 });
  cargoLambertGroup = new THREE.Group();
  cargoLambertGroup.position.set(0.55, 0, -3.5);
  cargoLambertGroup.visible = false;
  addObj(cargoLambertGroup);
  cargoLambertLegL = new THREE.Group(); cargoLambertLegL.position.set(-0.08, 0.84, 0);
  cargoLambertLegL.add(capsuleMesh(v3(0, 0, 0), v3(0, -0.43, 0), 0.064, lSuitMat));
  cargoLambertLegL.add(capsuleMesh(v3(0, -0.43, 0), v3(0, -0.80, -0.02), 0.052, pBootMat));
  cargoLambertGroup.add(cargoLambertLegL);
  cargoLambertLegR = new THREE.Group(); cargoLambertLegR.position.set(0.08, 0.84, 0);
  cargoLambertLegR.add(capsuleMesh(v3(0, 0, 0), v3(0, -0.43, 0), 0.064, lSuitMat));
  cargoLambertLegR.add(capsuleMesh(v3(0, -0.43, 0), v3(0, -0.80, -0.02), 0.052, pBootMat));
  cargoLambertGroup.add(cargoLambertLegR);
  const clTorso = capsuleMesh(v3(0, 0.88, 0), v3(0, 1.34, 0), 0.13, lJacketMat);
  clTorso.scale.set(1.12, 1.0, 0.78);
  cargoLambertGroup.add(clTorso);
  cargoLambertArmL = new THREE.Group(); cargoLambertArmL.position.set(-0.18, 1.32, 0);
  cargoLambertArmL.add(capsuleMesh(v3(0, 0, 0), v3(-0.04, -0.40, -0.06), 0.046, lJacketMat));
  cargoLambertGroup.add(cargoLambertArmL);
  cargoLambertArmR = new THREE.Group(); cargoLambertArmR.position.set(0.18, 1.32, 0);
  cargoLambertArmR.add(capsuleMesh(v3(0, 0, 0), v3(0.04, -0.40, -0.06), 0.046, lJacketMat));
  cargoLambertGroup.add(cargoLambertArmR);
  const clHead = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 12), lSkinMat);
  clHead.position.set(0, 1.50, 0);
  cargoLambertGroup.add(clHead);
  const clHair = new THREE.Mesh(new THREE.SphereGeometry(0.118, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), lHairMat);
  clHair.position.set(0, 1.515, 0.01);
  clHair.rotation.x = 0.22;
  cargoLambertGroup.add(clHair);

  // Dead Lambert on the Cargo Bay floor
  cargoLambertDeadGroup = new THREE.Group();
  cargoLambertDeadGroup.position.set(0.0, 0, -14.2);
  cargoLambertDeadGroup.rotation.y = -0.4;
  cargoLambertDeadGroup.visible = false;
  addObj(cargoLambertDeadGroup);
  const cldTorso = capsuleMesh(v3(0, 0.12, -0.26), v3(0, 0.12, 0.22), 0.13, lJacketMat);
  cldTorso.scale.set(1.12, 0.72, 1.0);
  cargoLambertDeadGroup.add(cldTorso);
  const cldHead = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 10), lSkinMat);
  cldHead.position.set(0, 0.13, -0.42);
  cargoLambertDeadGroup.add(cldHead);
  const cldHair = new THREE.Mesh(new THREE.SphereGeometry(0.118, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.62), lHairMat);
  cldHair.position.set(0, 0.14, -0.44);
  cargoLambertDeadGroup.add(cldHair);
  cargoLambertDeadGroup.add(capsuleMesh(v3(-0.18, 0.10, -0.22), v3(-0.42, 0.06, 0.04), 0.048, lJacketMat));
  cargoLambertDeadGroup.add(capsuleMesh(v3(0.18, 0.10, -0.22), v3(0.40, 0.06, 0.08), 0.048, lJacketMat));
  cargoLambertDeadGroup.add(capsuleMesh(v3(-0.09, 0.09, 0.24), v3(-0.16, 0.07, 0.72), 0.064, lSuitMat));
  cargoLambertDeadGroup.add(capsuleMesh(v3(0.09, 0.09, 0.24), v3(0.16, 0.07, 0.70), 0.064, lSuitMat));
  const cldPool = new THREE.Mesh(new THREE.CircleGeometry(0.65, 20), pBloodMat);
  cldPool.rotation.x = -Math.PI / 2;
  cldPool.position.set(0, 0.008, -0.05);
  cargoLambertDeadGroup.add(cldPool);

  // Extra maintenance lighting on Parker (overhead spotlight + portable yellow worklight)
  const pSpot = new THREE.PointLight(0xffe8c2, 2.8, 7.5, 1.5);
  pSpot.position.set(0.0, 2.6, -5.85);
  addObj(pSpot);
  const pLampHousing = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.06, 0.45),
    new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0xffe8c2, emissiveIntensity: 1.4 })
  );
  pLampHousing.position.set(0.0, BAY_H - 0.03, -5.85);
  addObj(pLampHousing);
  box(0.18, 0.52, 0.18, -0.95, 0.26, -5.7, maintYellowMat, true);
  const workLens = new THREE.Mesh(
    new THREE.BoxGeometry(0.20, 0.16, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffb84d, emissiveIntensity: 1.8 })
  );
  workLens.position.set(-0.95, 0.55, -5.7);
  workLens.rotation.y = 0.7;
  addObj(workLens);
  const pWorkLight = new THREE.PointLight(0xffb84d, 1.8, 4.5, 1.8);
  pWorkLight.position.set(-0.95, 0.55, -5.7);
  addObj(pWorkLight);

  // P-5000 Powered Work Loader (yellow Caterpillar-style exoskeleton mech, middle of room facing player)
  loaderGroup = new THREE.Group();
  loaderGroup.position.set(0.0, 0, -11.2);
  loaderGroup.rotation.y = Math.PI;
  addObj(loaderGroup);
  const plYellow = new THREE.MeshStandardMaterial({ color: 0xe2a824, roughness: 0.42, metalness: 0.28 });
  const plDark = new THREE.MeshStandardMaterial({ color: 0x1b2026, metalness: 0.72, roughness: 0.36 });
  const plSteel = new THREE.MeshStandardMaterial({ color: 0x9aa4ae, metalness: 0.88, roughness: 0.22 });
  const plAmber = new THREE.MeshStandardMaterial({ color: 0x1a0c00, emissive: 0xff8c1a, emissiveIntensity: 1.8 });
  function plPart(geo, mat, x, y, z, rx, ry, rz) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    if (rx) m.rotation.x = rx;
    if (ry) m.rotation.y = ry;
    if (rz) m.rotation.z = rz;
    m.castShadow = true;
    loaderGroup.add(m);
    return m;
  }
  // Heavy feet & articulated hydraulic legs
  for (const sx of [-0.42, 0.42]) {
    plPart(new THREE.BoxGeometry(0.32, 0.14, 0.58), plDark, sx, 0.07, 0.04);
    plPart(new THREE.BoxGeometry(0.20, 0.62, 0.22), plYellow, sx, 0.44, 0.08, -0.15);
    plPart(new THREE.CylinderGeometry(0.035, 0.035, 0.55, 8), plSteel, sx, 0.44, -0.06, -0.15);
    plPart(new THREE.BoxGeometry(0.24, 0.62, 0.26), plYellow, sx, 1.00, 0.0, 0.18);
  }
  // Pelvis, rear power-pack & operator roll cage
  plPart(new THREE.BoxGeometry(1.06, 0.24, 0.62), plDark, 0, 1.32, 0.02);
  plPart(new THREE.BoxGeometry(0.86, 0.92, 0.46), plYellow, 0, 1.84, 0.30);
  plPart(new THREE.BoxGeometry(0.76, 0.44, 0.12), plDark, 0, 1.86, 0.54);
  for (const cx of [-0.42, 0.42]) {
    plPart(new THREE.CylinderGeometry(0.032, 0.032, 1.15, 8), plYellow, cx, 1.98, -0.26);
    plPart(new THREE.CylinderGeometry(0.032, 0.032, 1.15, 8), plYellow, cx, 1.98, 0.18);
    plPart(new THREE.BoxGeometry(0.06, 0.06, 0.52), plYellow, cx, 2.54, -0.04);
  }
  plPart(new THREE.BoxGeometry(0.92, 0.06, 0.52), plYellow, 0, 2.54, -0.04);
  // Seat & flashing amber beacon on top of roll cage
  plPart(new THREE.BoxGeometry(0.46, 0.52, 0.12), plDark, 0, 1.72, 0.04);
  plPart(new THREE.BoxGeometry(0.46, 0.12, 0.44), plDark, 0, 1.48, -0.12);
  plPart(new THREE.CylinderGeometry(0.075, 0.085, 0.14, 12), plAmber, 0, 2.64, -0.04);
  const plLight = new THREE.PointLight(0xff9a2a, 1.5, 7.5, 1.8);
  plLight.position.set(0, 2.85, -0.04);
  loaderGroup.add(plLight);
  // Hydraulic shoulder booms, forearms & twin pincer claws
  for (const sx of [-0.62, 0.62]) {
    plPart(new THREE.BoxGeometry(0.22, 0.24, 0.56), plYellow, sx, 2.12, -0.16, 0.25);
    plPart(new THREE.CylinderGeometry(0.032, 0.032, 0.52, 8), plSteel, sx, 1.95, -0.22, 0.55);
    plPart(new THREE.BoxGeometry(0.18, 0.18, 0.64), plYellow, sx, 1.76, -0.62, -0.15);
    // Twin hydraulic pincer jaws
    plPart(new THREE.BoxGeometry(0.06, 0.22, 0.34), plDark, sx - 0.08, 1.72, -1.04, 0.12, 0.18);
    plPart(new THREE.BoxGeometry(0.06, 0.22, 0.34), plDark, sx + 0.08, 1.72, -1.04, 0.12, -0.18);
  }
  const loaderHit = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 2.6, 1.5),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })
  );
  loaderHit.position.set(0, 1.3, 0);
  loaderHit.layers.set(1);
  loaderHit.userData.kind = 'powerLoader';
  loaderGroup.add(loaderHit);
  interactables.push(loaderHit);
  loaderObstacle = { x0: -0.72, x1: 0.72, z0: -11.92, z1: -10.48 };

  // Industrial Rigging: Overhead I-Beam Gantries, Chain Winch Hoists & Thick Cables
  const chainMat = new THREE.MeshStandardMaterial({ color: 0x626b74, metalness: 0.85, roughness: 0.32 });
  const cableMat = new THREE.MeshStandardMaterial({ color: 0x16191d, roughness: 0.65, metalness: 0.25 });
  function addChain(x0, y0, z0, x1, y1, z1) {
    const a = v3(x0, y0, z0), b = v3(x1, y1, z1);
    const len = a.distanceTo(b);
    const links = Math.max(4, Math.floor(len / 0.11));
    const dir = new THREE.Vector3().subVectors(b, a).normalize();
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    for (let i = 0; i <= links; i++) {
      const link = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.014, 6, 12), chainMat);
      link.position.lerpVectors(a, b, i / links);
      link.quaternion.copy(quat);
      link.rotateY(i % 2 === 0 ? 0 : Math.PI / 2);
      addObj(link);
    }
  }
  function addGantryHoist(gz, hoistX, loadY, loadW, loadH, loadD, loadMat) {
    // Overhead steel I-beam & vertical stanchions
    box(11.4, 0.22, 0.24, 0, BAY_H - 0.32, gz, maintTrimMat, true);
    box(0.22, BAY_H - 0.2, 0.24, -5.55, (BAY_H - 0.2) / 2, gz, maintTrimMat, false);
    box(0.22, BAY_H - 0.2, 0.24, 5.55, (BAY_H - 0.2) / 2, gz, maintTrimMat, false);
    // Winch trolley & motor drum
    box(0.68, 0.30, 0.44, hoistX, BAY_H - 0.56, gz, maintYellowMat, true);
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.38, 12), chainMat);
    drum.rotation.z = Math.PI / 2;
    drum.position.set(hoistX, BAY_H - 0.72, gz);
    addObj(drum);
    // Hanging hoist chains & steel spreader hook
    const topHookY = loadY + loadH / 2 + 0.42;
    addChain(hoistX - 0.12, BAY_H - 0.75, gz, hoistX - 0.12, topHookY, gz);
    addChain(hoistX + 0.12, BAY_H - 0.75, gz, hoistX + 0.12, topHookY, gz);
    box(0.46, 0.12, 0.18, hoistX, topHookY, gz, maintYellowMat, true);
    addChain(hoistX - 0.18, topHookY - 0.06, gz, hoistX - loadW * 0.36, loadY + loadH / 2, gz);
    addChain(hoistX + 0.18, topHookY - 0.06, gz, hoistX + loadW * 0.36, loadY + loadH / 2, gz);
    // Suspended machinery / freight crate
    box(loadW, loadH, loadD, hoistX, loadY, gz, loadMat, true);
    bayObstacles.push({
      x0: hoistX - loadW / 2 - 0.08, x1: hoistX + loadW / 2 + 0.08,
      z0: gz - loadD / 2 - 0.08, z1: gz + loadD / 2 + 0.08
    });
  }
  addGantryHoist(-10.8, -4.35, 1.55, 1.05, 0.92, 0.95, maintRedMat);
  addGantryHoist(-17.2, 4.35, 1.50, 1.10, 0.96, 1.05, crateMat);

  // Tie-down chains securing front cargo crates to deck anchor rings
  addChain(-1.65, 1.55, -7.85, -1.25, 0.04, -7.45);
  addChain(1.65, 1.55, -8.05, 1.25, 0.04, -7.65);

  // Thick draped power & winch cables overhead and down to junction cabinet
  const cableCurves = [
    [v3(-5.5, 4.2, -6.0), v3(-2.5, 3.65, -7.4), v3(1.5, 3.8, -8.8), v3(5.5, 4.2, -10.8)],
    [v3(4.9, 1.75, -6.0), v3(5.2, 2.9, -7.8), v3(4.6, 3.85, -9.6), v3(3.9, 4.15, -10.8)],
    [v3(-5.5, 4.2, -10.8), v3(-3.8, 3.55, -13.8), v3(-4.2, 3.7, -17.2), v3(-5.5, 4.1, -20.5)]
  ];
  for (const pts of cableCurves) {
    const curve = new THREE.CatmullRomCurve3(pts);
    addObj(new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.042, 8, false), cableMat));
  }
}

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

function buildHall() {
  const floorMat = repeatedMat(sharedFloorTex, 6, 10, 0.9, 0.12);
  box(9.6, 0.2, -AIR_END, 0, -0.1, AIR_END / 2, floorMat, false);

  // Brief poster on Hypersleep Chamber back wall
  const brief = makeCanvas(1024, 512, (g, w, h) => {
    g.fillStyle = '#101418';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#d7a15a';
    g.lineWidth = 6;
    g.strokeRect(24, 24, w - 48, h - 48);
    g.fillStyle = '#e6b15a';
    g.font = '600 44px ui-monospace, monospace';
    g.textAlign = 'left';
    g.fillText('USCSS NOSTROMO  //  DECK C', 56, 110);
    g.fillStyle = '#e7e1d6';
    g.font = '500 34px ui-monospace, monospace';
    const lines = [
      'HYPERSLEEP TERMINATED EARLY',
      'INSPECT CENTRAL MU-TH-UR TERMINAL',
      'INVESTIGATE LV-426 VIA MAIN AIRLOCK',
      'CHECK INFIRMARY BEFORE MESS HALL'
    ];
    lines.forEach((line, i) => g.fillText(line, 56, 190 + i * 62));
  });
  const briefMat = new THREE.MeshStandardMaterial({ map: brief, roughness: 0.6, metalness: 0.15 });
  const briefMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 1.05), briefMat);
  briefMesh.position.set(0, 1.62, 29.74);
  briefMesh.rotation.y = Math.PI;
  addObj(briefMesh);

  // Bulkhead at Z_BACK separating Hypersleep Chamber from Level 1 Mess Hall
  const archWallMat = repeatedMat(sharedWallTex, 3, 2, 0.84, 0.14);
  const mhWallH = 4.2;
  const archGap = 1.5;
  const archWing = (9.6 - archGap) / 2;
  box(archWing, mhWallH, WALL_T, -(archGap / 2 + archWing / 2), mhWallH / 2, Z_BACK + WALL_T / 2, archWallMat, false);
  box(archWing, mhWallH, WALL_T, (archGap / 2 + archWing / 2), mhWallH / 2, Z_BACK + WALL_T / 2, archWallMat, false);
  box(archGap, mhWallH - 2.34, WALL_T, 0, 2.34 + (mhWallH - 2.34) / 2, Z_BACK + WALL_T / 2, archWallMat, false);

  const messDoorMat = new THREE.MeshStandardMaterial({ color: 0x262d34, metalness: 0.55, roughness: 0.4 });
  messDoorMesh = box(1.48, 2.34, 0.1, 0, 1.17, Z_BACK + WALL_T / 2, messDoorMat, true);
  messDoorMesh.userData.kind = 'messDoor';
  interactables.push(messDoorMesh);
  dressNostromoDoor(messDoorMesh, 1.48, 2.34, 0.1, { axis: 'z', icons: ['pressurized', 'lifeSupport', 'bulkhead'], led: 'amber' });

  const messSignTex = makeCanvas(512, 128, (g, w, h) => {
    g.fillStyle = '#0a1214';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ff9a3a';
    g.lineWidth = 6;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#ffd69a';
    g.font = '700 46px ui-monospace, monospace';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('MESS HALL', w / 2, h / 2);
  });
  const messSign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.4, 0.34),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xff9a3a, emissiveMap: messSignTex, emissiveIntensity: 1.3 })
  );
  messSign.position.set(0, 2.58, Z_BACK + WALL_T + 0.02);
  addObj(messSign);

  buildCryoBay();
  buildLv426();
  buildMessHall(0);
  buildExit();
  buildBridge(0);
  buildScienceLab(0);
  buildCargoBay();
}

function buildCryoBay() {
  const z0 = Z_BACK + WALL_T;
  const z1 = 29.8;
  const len = z1 - z0;
  const midZ = (z0 + z1) / 2;
  const bayW = 12.4;
  const bayH = 3.6;

  // Quilted cream & gray octagonal padded wall texture
  const quiltTex = makeCanvas(512, 512, (g, w, h) => {
    g.fillStyle = '#e6e0d2';
    g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 64) {
      for (let x = 0; x < w; x += 64) {
        g.fillStyle = ((x + y) / 64) % 2 === 0 ? '#ebe6da' : '#d2d6da';
        g.fillRect(x + 3, y + 3, 58, 58);
        g.strokeStyle = '#b4b8bc';
        g.lineWidth = 2;
        g.strokeRect(x + 3, y + 3, 58, 58);
      }
    }
    g.fillStyle = '#c2c7cc';
    g.fillRect(0, h - 56, w, 56);
  });
  const cryoWall = repeatedMat(quiltTex, 4, 2, 0.62, 0.05);
  const cryoFloor = repeatedMat(sharedFloorTex, 6, 6, 0.72, 0.15);
  const cryoCeil = new THREE.MeshStandardMaterial({ color: 0xdedbd2, roughness: 0.55, metalness: 0.08 });
  const podWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.32, metalness: 0.12 });
  const podPadMat = new THREE.MeshStandardMaterial({ color: 0xe6dfd0, roughness: 0.78, metalness: 0.02 });
  const podTrimMat = new THREE.MeshStandardMaterial({ color: 0x2a3038, metalness: 0.62, roughness: 0.36 });
  const podGlassMat = new THREE.MeshStandardMaterial({
    color: 0xb6f4ff, transparent: true, opacity: 0.28, roughness: 0.06, metalness: 0.55, side: THREE.DoubleSide, depthWrite: false
  });
  const cryoGlowMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x4ef0ff, emissiveIntensity: 1.25 });
  const whiteGlowMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xeef8ff, emissiveIntensity: 1.35 });

  // Main enclosure + 4 octagonal 45-degree padded corner walls
  box(bayW, 0.2, len, 0, -0.1, midZ, cryoFloor, false);
  box(bayW, 0.14, len, 0, bayH + 0.07, midZ, cryoCeil, false);
  box(bayW, bayH, 0.16, 0, bayH / 2, z1 + 0.08, cryoWall, false);
  box(0.16, bayH, 5.56, -bayW / 2 - 0.08, bayH / 2, 20.12, cryoWall, false);
  box(0.16, bayH, 5.10, -bayW / 2 - 0.08, bayH / 2, 27.25, cryoWall, false);
  box(0.16, bayH - 2.34, 1.8, -bayW / 2 - 0.08, 2.34 + (bayH - 2.34) / 2, 23.8, cryoWall, false);
  l1InfirmaryDoorMesh = box(0.12, 2.34, 1.8, -6.28, 1.17, 23.8, new THREE.MeshStandardMaterial({ color: 0x262d34, metalness: 0.55, roughness: 0.4 }), true);
  l1InfirmaryDoorMesh.userData.kind = 'l1InfirmaryDoor';
  interactables.push(l1InfirmaryDoorMesh);
  dressNostromoDoor(l1InfirmaryDoorMesh, 1.8, 2.34, 0.12, { axis: 'x', icons: ['lifeSupport', 'hazard', 'pressurized'], led: 'cyan' });
  const infSignTex = makeCanvas(256, 64, (g, w, h) => {
    g.fillStyle = '#071214'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#4ef0ff'; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8);
    g.fillStyle = '#e8fffb'; g.font = '700 28px ui-monospace, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('INFIRMARY', w / 2, h / 2);
  });
  const infSign = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.28), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: infSignTex, emissiveIntensity: 1.25 }));
  infSign.position.set(-6.19, 2.55, 23.8);
  infSign.rotation.y = Math.PI / 2;
  addObj(infSign);
  box(0.16, bayH, 5.56, bayW / 2 + 0.08, bayH / 2, 20.12, cryoWall, false);
  box(0.16, bayH, 5.10, bayW / 2 + 0.08, bayH / 2, 27.25, cryoWall, false);
  box(0.16, bayH - 2.34, 1.8, bayW / 2 + 0.08, 2.34 + (bayH - 2.34) / 2, 23.8, cryoWall, false);
  const sideWing = (bayW - HALL_HALF_W * 2) / 2;
  box(sideWing, bayH, 0.16, -(HALL_HALF_W + sideWing / 2), bayH / 2, z0 - 0.04, cryoWall, false);
  box(sideWing, bayH, 0.16, (HALL_HALF_W + sideWing / 2), bayH / 2, z0 - 0.04, cryoWall, false);
  for (const [cx, cz, ry] of [[-4.85, 18.65, Math.PI / 4], [4.85, 18.65, -Math.PI / 4], [-4.85, 28.45, -Math.PI / 4], [4.85, 28.45, Math.PI / 4]]) {
    const cw = new THREE.Mesh(new THREE.BoxGeometry(3.4, bayH, 0.18), cryoWall);
    cw.position.set(cx, bayH / 2, cz);
    cw.rotation.y = ry;
    addObj(cw);
  }

  // Overhead geometric octagonal light fixture & sterile womb-like lighting
  const cryoLight = new THREE.PointLight(0xeef8ff, 1.85, 16, 1.4);
  cryoLight.position.set(0, bayH - 0.35, 23.8);
  addObj(cryoLight);
  const ringLight = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.35, 0.06, 8, 1, true), whiteGlowMat);
  ringLight.position.set(0, bayH - 0.04, 23.8);
  addObj(ringLight);
  const centerHalo = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.08, 8), whiteGlowMat);
  centerHalo.position.set(0, bayH - 0.04, 23.8);
  addObj(centerHalo);

  // Bulkhead posters
  addFramedPoster(-2.35, 2.05, z0 + 0.06, 0, 'HYPERSLEEP CHAMBER', 'USCSS NOSTROMO // DECK C', '#4ef0ff');
  addFramedPoster(2.35, 2.05, z0 + 0.06, 0, 'DECONTAMINATION', 'SHOWER BEFORE STASIS', '#7dffa8');
  addFramedPoster(6.14, 2.05, 26.2, -Math.PI / 2, 'WEYLAND-YUTANI', 'STASIS PROTOCOL 109-A', '#e6b15a');

  // MU-TH-UR Computer Station along the South-East Wall (x=2.35, z=18.15) facing the player (+Z)
  const muthStn = new THREE.Group();
  muthStn.position.set(2.35, 0, 18.15);
  muthStn.rotation.y = Math.PI;
  addObj(muthStn);
  const stnBase = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.86, 0.88), podWhiteMat);
  stnBase.position.set(0, 0.43, 0.08);
  stnBase.castShadow = true;
  muthStn.add(stnBase);
  const stnDeck = new THREE.Mesh(new THREE.BoxGeometry(2.52, 0.08, 0.96), podTrimMat);
  stnDeck.position.set(0, 0.90, 0.04);
  muthStn.add(stnDeck);
  const stnHood = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.62, 0.46), podWhiteMat);
  stnHood.position.set(0, 1.25, 0.24);
  muthStn.add(stnHood);
  const stnBezel = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.52, 0.06), podTrimMat);
  stnBezel.position.set(0, 1.25, 0.01);
  muthStn.add(stnBezel);
  const btnColors = [0x4ef0ff, 0x39ff88, 0xffb03a, 0xff3b30];
  cryoCrtStandbyTex = makeCanvas(256, 160, (g, w, h) => {
    g.fillStyle = '#04120c'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#39ff88'; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = '#7dffa8'; g.font = '700 18px ui-monospace, monospace';
    g.fillText('MU-TH-UR // STASIS', 14, 34);
    g.fillStyle = '#ff9a3a'; g.fillText('EARLY THAW ANOMALY', 14, 78);
    g.fillStyle = '#ffd26a'; g.fillText('[E] INSPECT WAKE LOG', 14, 122);
  });
  cryoCrtLogTex = makeCanvas(256, 160, (g, w, h) => {
    g.fillStyle = '#04120c'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#4ef0ff'; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = '#7dffa8'; g.font = '700 18px ui-monospace, monospace';
    g.fillText('DIVERTED: LV-426', 14, 34);
    g.fillStyle = '#4ef0ff'; g.fillText('SIGNAL INTERCEPTED', 14, 78);
    g.fillStyle = '#ffd26a'; g.fillText('GO TO MAIN AIRLOCK', 14, 122);
  });
  for (const [mx, my, mz, ry] of [
    [-0.68, 1.25, -0.04, Math.PI + 0.22],
    [0.0, 1.25, -0.025, Math.PI],
    [0.68, 1.25, -0.04, Math.PI - 0.22]
  ]) {
    const crtMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: cryoCrtStandbyTex, emissiveIntensity: 1.15 });
    cryoCrtMats.push(crtMat);
    const mon = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.36), crtMat);
    mon.position.set(mx, my, mz);
    mon.rotation.y = ry;
    muthStn.add(mon);
  }
  const stnSignTex = makeCanvas(256, 48, (g, w, h) => {
    g.fillStyle = '#071214'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#39ff88'; g.lineWidth = 3; g.strokeRect(3, 3, w - 6, h - 6);
    g.fillStyle = '#7dffa8'; g.font = '700 22px ui-monospace, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('MU-TH-UR // STASIS', w / 2, h / 2);
  });
  const stnSign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.1, 0.20),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: stnSignTex, emissiveIntensity: 1.1 })
  );
  stnSign.position.set(0, 1.68, 0.0);
  stnSign.rotation.y = Math.PI;
  muthStn.add(stnSign);
  const cryoHubHit = new THREE.Mesh(
    new THREE.BoxGeometry(2.5, 1.8, 1.25),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })
  );
  cryoHubHit.position.set(2.35, 0.95, 18.18);
  cryoHubHit.layers.set(1);
  cryoHubHit.userData.kind = 'cryoComputer';
  addObj(cryoHubHit);
  interactables.push(cryoHubHit);
  for (let b = 0; b < 16; b++) {
    const bx = -0.95 + b * (1.9 / 15);
    const bMat = new THREE.MeshStandardMaterial({ color: 0x111518, emissive: btnColors[b % btnColors.length], emissiveIntensity: 1.3 });
    const btn = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.06), bMat);
    btn.position.set(bx, 0.96, -0.26);
    muthStn.add(btn);
    cryoBlinkButtons.push({ mat: bMat, phase: Math.random() * Math.PI * 2, speed: 2.0 + Math.random() * 4.5, thresh: 0.0 });
  }

  // Central cylindrical MU-TH-UR stasis tower at (0, 0, 23.8)
  const hubX = 0, hubZ = 23.8;
  const hubBase = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.96, 1.12, 24), podWhiteMat);
  hubBase.position.set(hubX, 0.56, hubZ);
  hubBase.castShadow = true;
  addObj(hubBase);
  const hubTrim = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.14, 24), podTrimMat);
  hubTrim.position.set(hubX, 1.15, hubZ);
  addObj(hubTrim);
  const hubPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, bayH - 1.2, 16), podWhiteMat);
  hubPillar.position.set(hubX, 1.2 + (bayH - 1.2) / 2, hubZ);
  addObj(hubPillar);
  for (let m = 0; m < 4; m++) {
    const ang = (m / 4) * Math.PI * 2 + Math.PI / 4;
    const crtMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: cryoCrtStandbyTex, emissiveIntensity: 1.15 });
    cryoCrtMats.push(crtMat);
    const mon = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.30), crtMat);
    mon.position.set(hubX + Math.sin(ang) * 0.42, 1.56, hubZ + Math.cos(ang) * 0.42);
    mon.rotation.y = ang;
    addObj(mon);
  }
  for (let b = 0; b < 16; b++) {
    const a = (b / 16) * Math.PI * 2;
    const bMat = new THREE.MeshStandardMaterial({ color: 0x111518, emissive: btnColors[b % btnColors.length], emissiveIntensity: 1.3 });
    const btn = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.06), bMat);
    btn.position.set(hubX + Math.sin(a) * 0.84, 1.23, hubZ + Math.cos(a) * 0.84);
    btn.rotation.y = a;
    addObj(btn);
    cryoBlinkButtons.push({ mat: bMat, phase: Math.random() * Math.PI * 2, speed: 2.0 + Math.random() * 4.5, thresh: 0.0 });
  }

  // Six radial tubes. Ash is a robot and has no pod. Heads point in toward Mother.
  // Local +Z is the foot end. Lids are built open; WAKE UP closes them until each crew member rises.
  const crewNames = ['DALLAS', 'KANE', 'RIPLEY', 'LAMBERT', 'PARKER', 'BRETT'];
  function addCryoPod(name, px, pz, rotY, label) {
    const pg = new THREE.Group();
    pg.position.set(px, 0, pz);
    pg.rotation.y = rotY;
    addObj(pg);

    const base = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.48, 1.85), podWhiteMat);
    base.position.set(0, 0.24, 0);
    base.castShadow = true;
    pg.add(base);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.08, 1.66), podPadMat);
    pad.position.set(0, 0.51, 0);
    pg.add(pad);
    const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.10, 0.28), podWhiteMat);
    pillow.position.set(0, 0.56, -0.58);
    pg.add(pillow);
    const glowStrip = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.02, 1.54), cryoGlowMat);
    glowStrip.position.set(0, 0.485, 0);
    pg.add(glowStrip);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(0.80, 0.04, 1.76), podGlassMat);
    pg.add(lid);

    const podLabelTex = makeCanvas(256, 96, (g, w, h) => {
      g.fillStyle = '#071218'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#4ef0ff'; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8);
      g.fillStyle = '#8ef5ff'; g.font = '700 32px ui-monospace, monospace'; g.textAlign = 'center';
      g.fillText(label, w / 2, 38);
      g.fillStyle = '#7dffa8'; g.font = '600 20px ui-monospace, monospace';
      g.fillText(name, w / 2, 74);
    });
    const plate = new THREE.Mesh(
      new THREE.PlaneGeometry(0.54, 0.20),
      new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: podLabelTex, emissiveIntensity: 1.05 })
    );
    plate.position.set(0, 0.26, 0.935);
    pg.add(plate);

    const sleeper = makeCryoSleeper(pg, name);
    const rec = { name, group: pg, lid, sleeper: sleeper.group, torso: sleeper.torso, head: sleeper.head };
    setPodLid(rec, 1);
    cryoPods.push(rec);
    return rec;
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    addCryoPod(
      crewNames[i],
      Math.cos(a) * 2.65,
      23.8 + Math.sin(a) * 2.65,
      Math.atan2(Math.cos(a), Math.sin(a)),
      'POD 0' + (i + 1)
    );
  }

  // Jonesy's pet carrier next to Ripley's pod (Pod 03) with ID card inspection
  const jonesyCarrierGroup = createJonesyCarrier(0.28, 0, 26.45, -0.38);
  const jonesyHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.56, 0.72),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })
  );
  jonesyHit.position.set(0, 0.25, 0);
  jonesyHit.layers.set(1);
  jonesyHit.userData.kind = 'jonesyCarrier';
  jonesyCarrierGroup.add(jonesyHit);
  interactables.push(jonesyHit);
  buildLevel1Infirmary();
}

function buildLevel1Infirmary() {
  const x0 = -12.6, x1 = -6.2, z0 = 20.5, z1 = 27.1;
  const w = x1 - x0, d = z1 - z0, h = 3.4;
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xe6eae4, roughness: 0.45, metalness: 0.08 });
  const floorMat = repeatedMat(sharedFloorTex, 5, 5, 0.72, 0.22);
  const ceilMat = new THREE.MeshStandardMaterial({ color: 0xf2f4f0, roughness: 0.45 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x262e34, metalness: 0.55, roughness: 0.42 });
  const bedMat = new THREE.MeshStandardMaterial({ color: 0xf5f3ed, roughness: 0.35, metalness: 0.08 });
  const padMat = new THREE.MeshStandardMaterial({ color: 0xdce4e0, roughness: 0.72 });
  box(w, 0.2, d, cx, -0.1, cz, floorMat, false);
  box(w, 0.14, d, cx, h + 0.07, cz, ceilMat, false);
  box(0.16, h, d, x0 - 0.08, h / 2, cz, wallMat, false);
  box(w, h, 0.16, cx, h / 2, z0 - 0.08, wallMat, false);
  box(w, h, 0.16, cx, h / 2, z1 + 0.08, wallMat, false);
  const pnl = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.06, 1.1), new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0xf2fffc, emissiveIntensity: 1.35 }));
  pnl.position.set(-9.6, h - 0.02, 23.8);
  addObj(pnl);
  const infLight = new THREE.PointLight(0xeefeff, 2.2, 12, 1.4);
  infLight.position.set(-9.6, h - 0.35, 23.8);
  addObj(infLight);
  // Med-bay examination bed
  box(1.1, 0.52, 0.56, -9.6, 0.26, 23.8, bedMat, true);
  box(2.2, 0.12, 0.92, -9.6, 0.84, 23.8, bedMat, true);
  box(2.08, 0.06, 0.82, -9.6, 0.93, 23.8, padMat, true);
  // Kane lying on the med-bed
  const kSuit = new THREE.MeshStandardMaterial({ color: 0xd8d2c5, roughness: 0.78 });
  const kSkin = new THREE.MeshStandardMaterial({ color: 0xc8b9aa, roughness: 0.6 });
  l1KaneBody = new THREE.Group();
  l1KaneBody.position.set(-9.6, 0.96, 23.8);
  addObj(l1KaneBody);
  // Lower body & boots remain flat on the medical bed
  l1KaneBody.add(capsuleMesh(v3(0.45, 0.09, -0.10), v3(0.92, 0.07, -0.10), 0.075, kSuit));
  l1KaneBody.add(capsuleMesh(v3(0.45, 0.09, 0.10), v3(0.92, 0.07, 0.10), 0.075, kSuit));
  const kBootMat = new THREE.MeshStandardMaterial({ color: 0x1e2226, roughness: 0.6 });
  for (const bz of [-0.10, 0.10]) {
    const bt = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.10), kBootMat);
    bt.position.set(0.96, 0.08, bz); l1KaneBody.add(bt);
  }
  // Hinged upper torso & head pivoted at waist (x=0.35, y=0.09) so Kane can sit up
  l1KaneUpper = new THREE.Group();
  l1KaneUpper.position.set(0.35, 0.09, 0);
  l1KaneBody.add(l1KaneUpper);
  l1KaneUpper.add(capsuleMesh(v3(-0.70, 0, 0), v3(0.10, 0.01, 0), 0.14, kSuit));
  l1KaneUpper.add(capsuleMesh(v3(-0.65, 0, -0.17), v3(-0.17, -0.02, -0.21), 0.048, kSuit));
  l1KaneUpper.add(capsuleMesh(v3(-0.65, 0, 0.17), v3(-0.17, -0.02, 0.21), 0.048, kSuit));
  const kHead = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), kSkin);
  kHead.position.set(-0.91, 0.03, 0);
  l1KaneUpper.add(kHead);
  const kHair = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.54), new THREE.MeshStandardMaterial({ color: 0x3b2d22, roughness: 0.82 }));
  kHair.position.set(-0.92, 0.03, 0);
  kHair.rotation.z = Math.PI * 0.55;
  l1KaneUpper.add(kHair);
  for (const ez of [-0.038, 0.038]) {
    const kEye = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), new THREE.MeshBasicMaterial({ color: 0x161a1e }));
    kEye.position.set(-0.88, 0.135, ez);
    l1KaneUpper.add(kEye);
  }
  // Facehugger latched onto Kane's face
  const fhMat = new THREE.MeshStandardMaterial({ color: 0xc2aa86, roughness: 0.48, metalness: 0.06 });
  l1Facehugger = new THREE.Group();
  l1Facehugger.position.set(-10.16, 1.18, 23.8);
  addObj(l1Facehugger);
  const fhBody = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), fhMat);
  fhBody.scale.set(1.25, 0.55, 0.95);
  l1Facehugger.add(fhBody);
  l1FhLegs = [];
  for (let i = 0; i < 4; i++) {
    for (const s of [-1, 1]) {
      const leg = new THREE.Group();
      leg.position.set((i - 1.5) * 0.055, 0, s * 0.07);
      leg.add(capsuleMesh(v3(0, 0, 0), v3(0, -0.09, s * 0.11), 0.014, fhMat));
      l1Facehugger.add(leg);
      l1FhLegs.push({ mesh: leg, phase: i * 0.7 + (s > 0 ? 0 : 1.5) });
    }
  }
  l1FhTail = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.018, 8, 16, Math.PI * 1.45), fhMat);
  l1FhTail.position.set(0.14, -0.05, 0);
  l1FhTail.rotation.y = Math.PI / 2;
  l1Facehugger.add(l1FhTail);
  const fhHit = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.45, 0.55), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
  fhHit.layers.set(1); fhHit.userData.kind = 'l1InfirmaryFacehugger';
  l1Facehugger.add(fhHit); interactables.push(fhHit);
  // Medical Scanner CRT Console at head of bed
  box(0.75, 1.05, 0.95, -11.4, 0.525, 23.8, trimMat, true);
  box(0.55, 0.65, 0.85, -11.5, 1.375, 23.8, bedMat, true);
  const crtC = document.createElement('canvas'); crtC.width = 256; crtC.height = 160;
  l1InfirmaryCrtCtx = crtC.getContext('2d');
  l1InfirmaryCrtTex = new THREE.CanvasTexture(crtC);
  l1InfirmaryCrtTex.colorSpace = THREE.SRGBColorSpace;
  l1InfirmaryCrtScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.68, 0.44),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: l1InfirmaryCrtTex, emissiveIntensity: 1.25 })
  );
  l1InfirmaryCrtScreen.position.set(-11.21, 1.38, 23.8);
  l1InfirmaryCrtScreen.rotation.y = Math.PI / 2;
  addObj(l1InfirmaryCrtScreen);
  const scanHit = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.75, 1.1), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
  scanHit.position.set(-11.4, 0.9, 23.8); scanHit.layers.set(1); scanHit.userData.kind = 'l1InfirmaryScanner';
  addObj(scanHit); interactables.push(scanHit);
  // Backlit Wall X-Ray Lightbox on West wall behind the scanner
  box(0.06, 0.96, 1.48, -12.56, 2.15, 23.8, trimMat, true);
  const xrayC = document.createElement('canvas'); xrayC.width = 384; xrayC.height = 240;
  l1XrayCtx = xrayC.getContext('2d');
  l1XrayTex = new THREE.CanvasTexture(xrayC);
  l1XrayTex.colorSpace = THREE.SRGBColorSpace;
  l1XrayScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.38, 0.86),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: l1XrayTex, emissiveIntensity: 1.25 })
  );
  l1XrayScreen.position.set(-12.50, 2.15, 23.8);
  l1XrayScreen.rotation.y = Math.PI / 2;
  addObj(l1XrayScreen);
  // Acid burn spot & dripping acid (revealed if player tries to pull facehugger off)
  const acidMat = new THREE.MeshStandardMaterial({ color: 0x39ff4a, emissive: 0x28d638, emissiveIntensity: 1.45, transparent: true, opacity: 0.9 });
  l1AcidSpot = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.34, 20), acidMat);
  l1AcidSpot.rotation.x = -Math.PI / 2;
  l1AcidSpot.position.set(-10.1, 0.018, 23.35);
  l1AcidSpot.visible = false;
  addObj(l1AcidSpot);
  l1AcidLight = new THREE.PointLight(0x39ff4a, 0, 3.5, 2);
  l1AcidLight.position.set(-10.1, 0.25, 23.35);
  addObj(l1AcidLight);
  l1AcidDrops = [];
  for (let i = 0; i < 3; i++) {
    const dr = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), acidMat);
    dr.scale.set(0.8, 1.6, 0.8);
    dr.position.set(-10.1, 0.85 - i * 0.25, 23.35);
    dr.visible = false;
    addObj(dr);
    l1AcidDrops.push({ mesh: dr, phase: i * 0.33 });
  }
  // Dallas & Ash standing beside Kane's med-bed
  function makeMedCrew(x, z, ry, look, isAsh) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; addObj(g);
    const sMat = new THREE.MeshStandardMaterial({ color: look.suit, roughness: isAsh ? 0.48 : 0.72, metalness: isAsh ? 0.06 : 0 });
    const tMat = new THREE.MeshStandardMaterial({ color: isAsh ? 0xbcd6e8 : look.torso, roughness: isAsh ? 0.48 : 0.62, metalness: isAsh ? 0.06 : 0 });
    const skMat = new THREE.MeshStandardMaterial({ color: look.skin, roughness: 0.55 });
    const hrMat = new THREE.MeshStandardMaterial({ color: look.hair, roughness: 0.82 });
    const bootMat = new THREE.MeshStandardMaterial({ color: isAsh ? 0xf4f6f8 : 0x1a1e22, roughness: isAsh ? 0.42 : 0.55 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x161a1e });
    g.add(capsuleMesh(v3(-0.10, 0.10, 0), v3(-0.10, 0.82, 0), 0.068, sMat));
    g.add(capsuleMesh(v3(0.10, 0.10, 0), v3(0.10, 0.82, 0), 0.068, sMat));
    for (const sx of [-0.10, 0.10]) {
      const bt = new THREE.Mesh(new THREE.BoxGeometry(0.11, isAsh ? 0.075 : 0.10, 0.22), bootMat);
      bt.position.set(sx, isAsh ? 0.058 : 0.05, -0.03); g.add(bt);
      if (isAsh) {
        const sole = new THREE.Mesh(new THREE.BoxGeometry(0.116, 0.022, 0.226), new THREE.MeshStandardMaterial({ color: 0xd6dce2, roughness: 0.65 }));
        sole.position.set(sx, 0.011, -0.03); g.add(sole);
      }
    }
    const torsoMesh = capsuleMesh(v3(0, 0.88, 0), v3(0, 1.38, 0), 0.145, tMat);
    if (isAsh) torsoMesh.scale.set(1.22, 1.0, 0.82);
    g.add(torsoMesh);
    if (isAsh) {
      const whiteShirtMat = new THREE.MeshStandardMaterial({ color: 0xf4f7fa, roughness: 0.42, metalness: 0.04 });
      const pocketTrimMat = new THREE.MeshStandardMaterial({ color: 0xa6c2d6, roughness: 0.52, metalness: 0.05 });
      const beltMat = new THREE.MeshStandardMaterial({ color: 0x1c2024, roughness: 0.72 });
      const buckleMat = new THREE.MeshStandardMaterial({ color: 0xa6b0b8, metalness: 0.8, roughness: 0.28 });
      const wyGoldMat = new THREE.MeshStandardMaterial({ color: 0xd4a82a, metalness: 0.45, roughness: 0.35 });
      const wyNavyMat = new THREE.MeshStandardMaterial({ color: 0x1a2c4e, roughness: 0.5 });
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.108, 0.06, 12), whiteShirtMat);
      col.position.set(0, 1.42, 0); g.add(col);
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.048, 16), beltMat);
      belt.scale.set(1.22, 1.0, 0.84); belt.position.set(0, 0.89, 0); g.add(belt);
      const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.052, 0.024), buckleMat);
      buckle.position.set(0, 0.89, -0.132); g.add(buckle);
      const placket = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.44, 0.016), pocketTrimMat);
      placket.position.set(0, 1.15, -0.122); g.add(placket);
      for (let b = 0; b < 4; b++) {
        const btn = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 6), whiteShirtMat);
        btn.position.set(0, 1.02 + b * 0.095, -0.132); g.add(btn);
      }
      for (const sx of [-1, 1]) {
        const legPkt = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.14, 0.11), pocketTrimMat);
        legPkt.position.set(sx * 0.165, 0.62, 0); g.add(legPkt);
        const ep = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.018, 0.048), pocketTrimMat);
        ep.position.set(sx * 0.145, 1.40, 0); ep.rotation.z = -sx * 0.18; g.add(ep);
        const pkt = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.085, 0.020), pocketTrimMat);
        pkt.position.set(sx * 0.082, 1.18, -0.122); g.add(pkt);
        const flap = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.024, 0.024), tMat);
        flap.position.set(sx * 0.082, 1.215, -0.124); g.add(flap);
        const pBtn = new THREE.Mesh(new THREE.SphereGeometry(0.006, 6, 6), whiteShirtMat);
        pBtn.position.set(sx * 0.082, 1.212, -0.137); g.add(pBtn);
      }
      const wyWings = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.022, 0.016), wyGoldMat);
      wyWings.position.set(-0.082, 1.255, -0.124); g.add(wyWings);
      const wyCenter = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.024, 0.018), wyNavyMat);
      wyCenter.position.set(-0.082, 1.255, -0.126); g.add(wyCenter);
      const patchRim = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.010, 3), wyNavyMat);
      patchRim.rotation.z = -Math.PI / 2; patchRim.position.set(0.205, 1.27, -0.04); g.add(patchRim);
      const patch = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.012, 3), new THREE.MeshStandardMaterial({ color: 0xd04028, roughness: 0.52 }));
      patch.rotation.z = -Math.PI / 2; patch.position.set(0.206, 1.27, -0.04); g.add(patch);
      // Left arm: short ice-blue sleeve over white long sleeve + hand
      g.add(capsuleMesh(v3(-0.20, 1.34, 0), v3(-0.18, 1.16, -0.11), 0.054, tMat));
      g.add(capsuleMesh(v3(-0.18, 1.16, -0.11), v3(-0.15, 0.98, -0.22), 0.044, whiteShirtMat));
      g.add(capsuleMesh(v3(-0.15, 0.98, -0.22), v3(-0.15, 0.94, -0.25), 0.038, skMat));
      // Right arm: short ice-blue sleeve over white long sleeve + hand + probe
      const armR = new THREE.Group(); armR.position.set(0.20, 1.34, 0);
      armR.add(capsuleMesh(v3(0, 0, 0), v3(-0.02, -0.16, -0.12), 0.054, tMat));
      armR.add(capsuleMesh(v3(-0.02, -0.16, -0.12), v3(-0.04, -0.32, -0.24), 0.044, whiteShirtMat));
      armR.add(capsuleMesh(v3(-0.04, -0.32, -0.24), v3(-0.04, -0.34, -0.27), 0.038, skMat));
      const probe = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.24, 8), new THREE.MeshStandardMaterial({ color: 0x9aa4ae, metalness: 0.85, roughness: 0.22 }));
      probe.rotation.x = Math.PI / 2; probe.position.set(-0.04, -0.34, -0.38); armR.add(probe);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), new THREE.MeshBasicMaterial({ color: 0x4ef0ff }));
      tip.position.set(-0.04, -0.34, -0.50); armR.add(tip);
      g.add(armR); g.userData.armR = armR;
    } else {
      const patch = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.07, 0.07), new THREE.MeshStandardMaterial({ color: 0xd4882a }));
      patch.position.set(-0.155, 1.30, 0); g.add(patch);
      g.add(capsuleMesh(v3(-0.20, 1.34, 0), v3(-0.15, 0.96, -0.24), 0.048, tMat));
      const armR = new THREE.Group(); armR.position.set(0.20, 1.34, 0);
      armR.add(capsuleMesh(v3(0, 0, 0), v3(-0.04, -0.34, -0.26), 0.048, tMat));
      g.add(armR); g.userData.armR = armR;
    }
    const hd = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), skMat);
    hd.position.set(0, 1.54, 0); g.add(hd);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.121, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), hrMat);
    hair.position.set(0, 1.555, 0.01); hair.rotation.x = 0.22; g.add(hair);
    for (const ex of [-0.04, 0.04]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.013, 8, 6), eyeMat);
      eye.position.set(ex, 1.55, -0.105); g.add(eye);
    }
    if (!isAsh) {
      const beard = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 10, 0, Math.PI * 2, Math.PI * 0.52, Math.PI * 0.45), hrMat);
      beard.position.set(0, 1.51, -0.02); g.add(beard);
    }
    const hit = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.75, 0.55), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
    hit.position.set(0, 0.9, 0); hit.layers.set(1); hit.userData.kind = isAsh ? 'l1InfirmaryAsh' : 'l1InfirmaryDallas';
    g.add(hit); interactables.push(hit);
    return g;
  }
  l1DallasGroup = makeMedCrew(-9.4, 22.8, Math.PI, CRYO_LOOK.DALLAS, false);
  l1AshGroup = makeMedCrew(-9.8, 24.8, 0, CRYO_LOOK.ASH, true);
  drawL1InfirmaryCrt(0);
}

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
}

function makeCryoSleeper(podGroup, name) {
  const look = CRYO_LOOK[name] || CRYO_LOOK.KANE;
  const suit = new THREE.MeshStandardMaterial({ color: look.suit, roughness: 0.72, metalness: 0.08 });
  const torsoMat = new THREE.MeshStandardMaterial({ color: look.torso, roughness: 0.68, metalness: 0.08 });
  const skin = new THREE.MeshStandardMaterial({ color: look.skin, roughness: 0.56 });
  const hairMat = new THREE.MeshStandardMaterial({ color: look.hair, roughness: 0.78 });
  const boot = new THREE.MeshStandardMaterial({ color: 0x1a1d22, roughness: 0.55 });
  const sleeper = new THREE.Group();
  sleeper.position.set(0, 0.66, 0.02);
  sleeper.visible = false;
  podGroup.add(sleeper);
  const hip = new THREE.Group();
  hip.position.set(0, 0, 0.18);
  sleeper.add(hip);
  hip.add(capsuleMesh(v3(0, 0.02, 0.02), v3(0, 0.02, 0.42), 0.07, suit));
  hip.add(capsuleMesh(v3(0, 0.02, 0.42), v3(0, 0.015, 0.72), 0.055, boot));
  const torso = new THREE.Group();
  hip.add(torso);
  torso.add(capsuleMesh(v3(0, 0.03, -0.02), v3(0, 0.04, -0.40), 0.11, torsoMat));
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

  drinkingBirds.push({ pivot, phase: Math.random() * Math.PI * 2 });
}

function createTapeDeck(x, y, z, rotY) {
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

function addFramedPoster(x, y, z, rotY, title, sub, accent) {
  const tex = makeCanvas(512, 320, (c, w, h) => {
    c.fillStyle = '#12161c';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = accent;
    c.lineWidth = 10;
    c.strokeRect(14, 14, w - 28, h - 28);
    c.fillStyle = accent;
    c.font = '700 38px ui-monospace, monospace';
    c.textAlign = 'center';
    c.fillText(title, w / 2, 125);
    c.fillStyle = '#e7e1d6';
    c.font = '600 26px ui-monospace, monospace';
    c.fillText(sub, w / 2, 205);
  });
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(1.4, 0.88),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5, metalness: 0.1 })
  );
  m.position.set(x, y, z);
  m.rotation.y = rotY;
  addObj(m);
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
    if (rig._animCooldown > 0) rig._animCooldown = Math.max(0, rig._animCooldown - dt);
    if (rig.isDead) {
      if (rig.glbActions && rig.glbActions.die && rig.glbCurAction !== rig.glbActions.die) {
        playGlbRigAnim(rig, 'die', 0.01, true);
        rig.glbCurAction.time = rig.glbCurAction.getClip().duration;
        rig.glbCurAction.paused = true;
      }
      rig.glbMixer.update(0);
      continue;
    }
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
      if (state === 'dying' && deathT < 2.25) {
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
    playGlbRigAnim(rig, target, (nearKill || target === 'fear1') ? 0.1 : 0.22, false);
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

function buildUpperDeck() {
  const y0 = ELEV_RISE;
  const erNorthZ = -12.5;
  const corrLen = erNorthZ - BAY_END;
  const corrMidZ = (erNorthZ + BAY_END) / 2;
  const floorMat = repeatedMat(sharedFloorTex, 3, 6, 0.85, 0.18);
  const wallMat = repeatedMat(sharedWallTex, 6, 3, 0.8, 0.18);
  const ceilMat = repeatedMat(sharedCeilTex, 3, 6, 0.88, 0.08);

  // Short elevator entry hallway (x in [-1.5, 1.5], z in [BAY_END, -12.5]) leading directly to Engine Room
  box(3.0, 0.24, corrLen, 0, y0 - 0.12, corrMidZ, floorMat, false);
  box(3.0, 0.18, corrLen, 0, y0 + UPPER_H + 0.09, corrMidZ, ceilMat, false);
  box(0.18, UPPER_H, corrLen, -1.5 - 0.09, y0 + UPPER_H / 2, corrMidZ, wallMat, false);
  box(0.18, UPPER_H, corrLen, 1.5 + 0.09, y0 + UPPER_H / 2, corrMidZ, wallMat, false);

  // Starfield & distant planet visible through elevator glass
  const starCount = 700;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const a = ((i * 73) % 360) * Math.PI / 180;
    const rad = 26 + ((i * 37) % 55);
    let sxPos = Math.cos(a) * rad;
    let syPos = -10 + ((i * 19) % 130);
    let szPos = -24 + Math.sin(a) * rad;
    if (sxPos > 48 && sxPos < 92 && syPos > -4 && syPos < 12 && szPos > -16 && szPos < 20) sxPos = -Math.abs(sxPos);
    starPos[i * 3] = sxPos;
    starPos[i * 3 + 1] = syPos;
    starPos[i * 3 + 2] = szPos;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xdff2ff, size: 0.32, sizeAttenuation: true }));
  nostromoStars = stars;
  scene.add(stars);

  const planet = new THREE.Mesh(
    new THREE.SphereGeometry(9.5, 28, 20),
    new THREE.MeshStandardMaterial({ color: 0x2a4566, emissive: 0x102238, emissiveIntensity: 0.85, roughness: 0.7 })
  );
  planet.position.set(-34, y0 + 7, -36);
  addObj(planet);
  const planetLight = new THREE.DirectionalLight(0x88c4ff, 0.45);
  planetLight.position.set(-30, y0 + 14, -30);
  addObj(planetLight);

  // Front wall at BAY_END with 2.2m doorway opening for the elevator
  const doorGap = 2.2;
  const wingW = (3.0 - doorGap) / 2;
  box(wingW, UPPER_H, 0.18, -(doorGap / 2 + wingW / 2), y0 + UPPER_H / 2, BAY_END - 0.09, wallMat, false);
  box(wingW, UPPER_H, 0.18, (doorGap / 2 + wingW / 2), y0 + UPPER_H / 2, BAY_END - 0.09, wallMat, false);
  box(doorGap, UPPER_H - 2.6, 0.18, 0, y0 + 2.6 + (UPPER_H - 2.6) / 2, BAY_END - 0.09, wallMat, false);

  for (const [lx, lz] of [[0, -15.5], [0, -21.0]]) {
    const light = new THREE.PointLight(0xd9f2ff, 1.05, 16, 1.7);
    light.position.set(lx, y0 + UPPER_H - 0.5, lz);
    addObj(light);
  }
  buildEngineRoom(y0);

  // Alien that drops into the north end of the Engine Room when the exit tunnel door opens
  upperDropAlien = { rig: createAlienRig(), brokenOut: false, tx: 0.0, baseY: y0, tz: -10.8 };
  upperDropAlien.rig.root.position.set(0.0, y0 + 5.2, -10.8);
  upperDropAlien.rig.root.visible = false;
  addObj(upperDropAlien.rig.root);

  // Jonesy the cat waiting at the end of the short Level 2 hallway (persists across L2-L5)
  l2JonesyGroup = new THREE.Group();
  l2JonesyGroup.position.set(0.0, y0, -14.2);
  l2JonesyGroup.rotation.y = yawForForward(new THREE.Vector3(0, 0, -1));
  l2JonesyGroup.visible = false;
  scene.add(l2JonesyGroup);
  const jCatMat = new THREE.MeshStandardMaterial({ color: 0xd96b27, roughness: 0.72 });
  const jEyeMat = new THREE.MeshBasicMaterial({ color: 0x8eff4a });
  const jBody = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), jCatMat);
  jBody.scale.set(0.85, 0.75, 1.45); jBody.position.set(0, 0.14, 0.02); l2JonesyGroup.add(jBody);
  const jHead = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), jCatMat);
  jHead.position.set(0, 0.24, -0.14); l2JonesyGroup.add(jHead);
  for (const ex of [-0.042, 0.042]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.05, 4), jCatMat);
    ear.position.set(ex, 0.31, -0.13); l2JonesyGroup.add(ear);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 6), jEyeMat);
    eye.position.set(ex * 0.65, 0.25, -0.205); l2JonesyGroup.add(eye);
  }
  for (const [lx, lz] of [[-0.05, -0.09], [0.05, -0.09], [-0.05, 0.11], [0.05, 0.11]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.015, 0.12, 6), jCatMat);
    leg.position.set(lx, 0.06, lz); l2JonesyGroup.add(leg);
  }
  l2JonesyTail = new THREE.Group();
  l2JonesyTail.position.set(0, 0.16, 0.16);
  const jTailMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.16, 4, 6), jCatMat);
  jTailMesh.rotation.x = -Math.PI / 4; jTailMesh.position.set(0, 0.08, 0.06);
  l2JonesyTail.add(jTailMesh);
  l2JonesyGroup.add(l2JonesyTail);

  buildEscapeTunnel(y0);
}

function buildBridge(y0) {
  const brH = 4.6;
  const brFloor = repeatedMat(sharedFloorTex, 6, 7, 0.78, 0.22);
  const brWall = new THREE.MeshStandardMaterial({ color: 0x262b32, roughness: 0.55, metalness: 0.35 });
  const brCeil = repeatedMat(sharedCeilTex, 6, 7, 0.85, 0.12);
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x1a1f26, metalness: 0.72, roughness: 0.36 });
  const padMat = new THREE.MeshStandardMaterial({ color: 0x4a5058, roughness: 0.68, metalness: 0.1 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xc8d0d8, metalness: 0.88, roughness: 0.18 });
  const spaceGlassMat = new THREE.MeshStandardMaterial({
    color: 0x0c1a24, transparent: true, opacity: 0.20, roughness: 0.06, metalness: 0.65, side: THREE.DoubleSide, depthWrite: false
  });
  const btnColors = [0x4ef0ff, 0x39ff88, 0xffb03a, 0xff3b30];

  // Main Bridge chamber: x in [6.1, 15.8] (9.7m wide), z in [-2.5, 7.6] (10.1m deep)
  box(9.7, 0.24, 10.1, 10.95, y0 - 0.12, 2.55, brFloor, false);
  box(9.7, 0.18, 10.1, 10.95, y0 + brH + 0.09, 2.55, brCeil, false);
  // Back wall at z = -2.5 (left wall when looking from the Bridge doorway)
  box(9.7, brH, 0.18, 10.95, y0 + brH / 2, -2.5 - 0.09, brWall, false);
  // Basement-style crawl vent on the left wall (z = -2.5, x = 8.4) where Jonesy darts out
  const brVentGrp = new THREE.Group();
  brVentGrp.position.set(8.4, y0 + 0.62, -2.44);
  addObj(brVentGrp);
  const brVentBack = new THREE.Mesh(new THREE.BoxGeometry(1.14, 1.06, 0.08), new THREE.MeshStandardMaterial({ color: 0x050709, roughness: 0.9 }));
  brVentBack.position.set(0, 0, -0.04);
  brVentGrp.add(brVentBack);
  const brVfTop = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.1, 0.14), trimMat); brVfTop.position.set(0, 0.56, 0);
  const brVfBot = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.1, 0.14), trimMat); brVfBot.position.set(0, -0.56, 0);
  const brVfL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.12, 0.14), trimMat); brVfL.position.set(-0.59, 0, 0);
  const brVfR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.12, 0.14), trimMat); brVfR.position.set(0.59, 0, 0);
  brVentGrp.add(brVfTop, brVfBot, brVfL, brVfR);
  const brVentLed = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.16), new THREE.MeshBasicMaterial({ color: 0x39ff88 }));
  brVentLed.position.set(0.42, 0.56, 0);
  brVentGrp.add(brVentLed);
  bridgeVentDoor = new THREE.Group();
  bridgeVentDoor.position.set(-0.54, 0, 0.03);
  const brGrateMat = new THREE.MeshStandardMaterial({ color: 0x5c6670, metalness: 0.8, roughness: 0.35 });
  const brDoorTop = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.04, 0.03), brGrateMat); brDoorTop.position.set(0.54, 0.49, 0);
  const brDoorBot = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.04, 0.03), brGrateMat); brDoorBot.position.set(0.54, -0.49, 0);
  const brDoorL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.02, 0.03), brGrateMat); brDoorL.position.set(0.02, 0, 0);
  const brDoorR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.02, 0.03), brGrateMat); brDoorR.position.set(1.06, 0, 0);
  bridgeVentDoor.add(brDoorTop, brDoorBot, brDoorL, brDoorR);
  for (let sx = 0.14; sx <= 0.94; sx += 0.16) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.96, 0.024), brGrateMat);
    bar.position.set(sx, 0, 0);
    bridgeVentDoor.add(bar);
  }
  brVentGrp.add(bridgeVentDoor);
  // Left wall (x = 6.1) split around Bridge Hallway doorway at z in [-2.3, -0.7]
  box(0.18, brH, 0.2, 6.1 - 0.09, y0 + brH / 2, -2.4, brWall, false);
  box(0.18, brH, 8.3, 6.1 - 0.09, y0 + brH / 2, 3.45, brWall, false);
  box(0.18, brH - 2.34, 1.6, 6.1 - 0.09, y0 + 2.34 + (brH - 2.34) / 2, -1.5, brWall, false);
  // Right wall (x = 15.8)
  box(0.18, brH, 3.2, 15.8 + 0.09, y0 + brH / 2, -0.9, brWall, false);
  box(0.18, brH, 2.0, 15.8 + 0.09, y0 + brH / 2, 6.6, brWall, false);
  box(0.18, 1.1, 4.9, 15.8 + 0.09, y0 + 0.55, 3.15, brWall, false);
  box(0.18, 1.1, 4.9, 15.8 + 0.09, y0 + brH - 0.55, 3.15, brWall, false);
  box(0.04, 2.4, 4.9, 15.8 + 0.09, y0 + 2.3, 3.15, spaceGlassMat, false);

  // Large slanted forward viewport windows (z = 7.6) looking out into space
  box(9.7, 1.05, 0.22, 10.95, y0 + 0.525, 7.6 + 0.11, brWall, false);
  box(9.7, 0.85, 0.22, 10.95, y0 + brH - 0.425, 7.6 + 0.11, brWall, false);
  for (const rx of [6.2, 8.6, 10.95, 13.3, 15.7]) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.9, 0.28), trimMat);
    rib.position.set(rx, y0 + 2.4, 7.68);
    rib.rotation.x = 0.14;
    addObj(rib);
  }
  const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(9.4, 2.8, 0.04), spaceGlassMat);
  frontGlass.position.set(10.95, y0 + 2.4, 7.68);
  frontGlass.rotation.x = 0.14;
  addObj(frontGlass);

  // Ringed gas giant (Calpamos) + moon LV-426 visible outside the bridge windows
  const brStarPos = new Float32Array(320 * 3);
  for (let i = 0; i < 320; i++) {
    brStarPos[i * 3] = -8 + ((i * 61) % 65);
    brStarPos[i * 3 + 1] = y0 - 12 + ((i * 23) % 38);
    brStarPos[i * 3 + 2] = 24 + ((i * 37) % 45);
  }
  const brStarGeo = new THREE.BufferGeometry();
  brStarGeo.setAttribute('position', new THREE.BufferAttribute(brStarPos, 3));
  addObj(new THREE.Points(brStarGeo, new THREE.PointsMaterial({ color: 0xe6f6ff, size: 0.3, sizeAttenuation: true })));
  const calpamos = new THREE.Mesh(
    new THREE.SphereGeometry(8.5, 24, 18),
    new THREE.MeshStandardMaterial({ color: 0x8c6848, emissive: 0x26160c, emissiveIntensity: 0.7, roughness: 0.75 })
  );
  calpamos.position.set(24, y0 + 8.5, 58);
  addObj(calpamos);
  const calpRing = new THREE.Mesh(
    new THREE.RingGeometry(11.0, 15.5, 36),
    new THREE.MeshStandardMaterial({ color: 0xd4b28a, emissive: 0x3a2a18, emissiveIntensity: 0.5, side: THREE.DoubleSide, transparent: true, opacity: 0.6 })
  );
  calpRing.position.copy(calpamos.position);
  calpRing.rotation.set(1.2, 0.3, 0.25);
  addObj(calpRing);
  const lv426 = new THREE.Mesh(
    new THREE.SphereGeometry(1.8, 16, 12),
    new THREE.MeshStandardMaterial({ color: 0x5c6670, emissive: 0x182028, emissiveIntensity: 0.6, roughness: 0.85 })
  );
  lv426.position.set(10.5, y0 + 4.5, 48);
  addObj(lv426);

  // Moody industrial bridge lighting
  bridgeLights.length = 0;
  for (const [lx, lz] of [[8.5, 1.5], [13.4, 1.5], [10.95, 5.2]]) {
    const bl = new THREE.PointLight(0xffe6c4, 1.1, 12, 1.7);
    bl.position.set(lx, y0 + brH - 0.5, lz);
    addObj(bl);
    bridgeLights.push({ light: bl, base: 1.1 });
  }
  const drumGlow = new THREE.PointLight(0x4ef0ff, 1.3, 9, 1.8);
  drumGlow.position.set(10.95, y0 + 2.9, 2.5);
  addObj(drumGlow);

  // Central Square Navigation Table with illuminated planet map + 3D planetary display
  const tx = 10.95, tz = 2.5;
  box(2.2, 0.82, 2.2, tx, y0 + 0.41, tz, trimMat, true);
  box(2.3, 0.08, 2.3, tx, y0 + 0.85, tz, chromeMat, true);
  const planetMapTex = makeCanvas(512, 512, (g, w, h) => {
    g.fillStyle = '#031214';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#185e4c';
    g.lineWidth = 2;
    for (let i = 32; i < w; i += 48) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke();
    }
    g.strokeStyle = '#39ff88';
    g.lineWidth = 3;
    for (const r of [75, 140, 205]) { g.beginPath(); g.arc(w / 2, h / 2, r, 0, Math.PI * 2); g.stroke(); }
    g.fillStyle = '#e6b15a';
    g.beginPath(); g.arc(w / 2, h / 2, 26, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#4ef0ff';
    g.beginPath(); g.arc(w / 2 + 120, h / 2 - 70, 12, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#7dffa8';
    g.font = '700 22px ui-monospace, monospace';
    g.fillText('ZETA RETICULI // CALPAMOS', 24, 38);
    g.fillStyle = '#ffd26a';
    g.fillText('LV-426: SIGNAL ORIGIN', 24, h - 24);
  });
  // Large 3-sided triangular Motion Tracker centered on the clean table so everyone sees the blips & distance
  bridgeTrackerGroup = new THREE.Group();
  bridgeTrackerGroup.position.set(tx, y0 + 0.895, tz);
  bridgeTrackerGroup.rotation.y = 0.12;
  addObj(bridgeTrackerGroup);
  const btBodyMat = new THREE.MeshStandardMaterial({ color: 0x26322b, metalness: 0.52, roughness: 0.46 });
  const btBase = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.08, 3), btBodyMat);
  btBase.position.set(0, 0.04, 0);
  bridgeTrackerGroup.add(btBase);
  const btPrism = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.44, 3), btBodyMat);
  btPrism.position.set(0, 0.30, 0);
  bridgeTrackerGroup.add(btPrism);
  const btCap = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.04, 3), chromeMat);
  btCap.position.set(0, 0.54, 0);
  bridgeTrackerGroup.add(btCap);
  bridgeTrackerCanvas = document.createElement('canvas');
  bridgeTrackerCanvas.width = 256;
  bridgeTrackerCanvas.height = 256;
  bridgeTrackerCtx = bridgeTrackerCanvas.getContext('2d');
  bridgeTrackerTex = new THREE.CanvasTexture(bridgeTrackerCanvas);
  const btScrMat = new THREE.MeshBasicMaterial({ map: bridgeTrackerTex });
  for (const ang of [Math.PI / 3, Math.PI, (5 * Math.PI) / 3]) {
    const faceGrp = new THREE.Group();
    faceGrp.rotation.y = ang;
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.35), btScrMat);
    scr.position.set(0, 0.30, 0.192);
    scr.rotation.x = -0.113;
    faceGrp.add(scr);
    bridgeTrackerGroup.add(faceGrp);
  }
  bridgeTrackerLight = new THREE.PointLight(0x39ff88, 0.95, 4.5, 1.8);
  bridgeTrackerLight.position.set(0, 0.62, 0);
  bridgeTrackerGroup.add(bridgeTrackerLight);

  // Overhead circular CRT monitor drum hanging above the center table
  const drumGroup = new THREE.Group();
  drumGroup.position.set(tx, y0 + 3.45, tz);
  addObj(drumGroup);
  const drumBody = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.35, 1.35, 24), trimMat);
  drumBody.position.set(0, 0.45, 0);
  drumGroup.add(drumBody);
  const fanRim = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.08, 20), chromeMat);
  fanRim.position.set(0, -0.22, 0);
  drumGroup.add(fanRim);
  for (let d = 0; d < 6; d++) {
    const ang = (d / 6) * Math.PI * 2;
    const crt = new THREE.Mesh(
      new THREE.PlaneGeometry(0.74, 0.52),
      new THREE.MeshStandardMaterial({ color: 0x000000, emissive: d % 2 === 0 ? 0x4ef0ff : 0x39ff88, emissiveMap: planetMapTex, emissiveIntensity: 0.95 })
    );
    crt.position.set(Math.sin(ang) * 1.41, 0.35, Math.cos(ang) * 1.41);
    crt.rotation.y = ang;
    drumGroup.add(crt);
  }

  // Captain & Crew padded high-back flight chairs
  const ejShellMat = new THREE.MeshStandardMaterial({ color: 0x2e3632, metalness: 0.55, roughness: 0.45 });
  const ejStrapMat = new THREE.MeshStandardMaterial({ color: 0xb8a888, roughness: 0.78 });
  const ejPullMat = new THREE.MeshStandardMaterial({ color: 0xebb41c, emissive: 0x3a2800, roughness: 0.4 });
  function addFlightChair(cx, cz, rotY) {
    const ch = new THREE.Group();
    ch.position.set(cx, y0, cz);
    ch.rotation.y = rotY;
    addObj(ch);
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 0.42, 12), trimMat);
    ped.position.set(0, 0.21, 0); ch.add(ped);
    const bucket = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.16, 0.58), ejShellMat);
    bucket.position.set(0, 0.45, 0); ch.add(bucket);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.08, 0.50), padMat);
    seat.position.set(0, 0.51, 0.02); seat.castShadow = true; ch.add(seat);
    const backShell = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.82, 0.14), ejShellMat);
    backShell.position.set(0, 0.90, -0.24); backShell.rotation.x = -0.1; ch.add(backShell);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.68, 0.08), padMat);
    back.position.set(0, 0.88, -0.19); back.rotation.x = -0.1; back.castShadow = true; ch.add(back);
    const headrest = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.14), padMat);
    headrest.position.set(0, 1.34, -0.28); ch.add(headrest);
    const ejectLoop = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.012, 6, 12, Math.PI), ejPullMat);
    ejectLoop.position.set(0, 1.48, -0.25); ch.add(ejectLoop);
    for (const sx of [-1, 1]) {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.62, 0.03), ejStrapMat);
      strap.position.set(sx * 0.11, 0.92, -0.14); strap.rotation.z = sx * 0.22; ch.add(strap);
      const armPanel = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 0.48), trimMat);
      armPanel.position.set(sx * 0.32, 0.61, 0.02); ch.add(armPanel);
      const armLed = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.18), new THREE.MeshBasicMaterial({ color: sx > 0 ? 0x4ef0ff : 0xffb03a }));
      armLed.position.set(sx * 0.32, 0.685, 0.08); ch.add(armLed);
    }
    return ch;
  }
  addFlightChair(10.95, 5.15, 0);                           // Captain chair facing forward viewports
  bridgeBrettChair = addFlightChair(8.4, 5.4, 0.22);        // Pilot chair (Brett)
  addFlightChair(13.5, 5.4, -0.22);                         // Co-pilot chair
  bridgeLambertChair = addFlightChair(9.15, 2.5, Math.PI / 2); // Nav station chair (Lambert)
  bridgeDallasChair = addFlightChair(12.75, 2.5, -Math.PI / 2); // Science/Comm chair (Dallas)
  bridgeParkerChair = addFlightChair(10.95, 0.7, 0);        // Aft table chair (Parker)

  // 1979 CRT post-FX (scanlines, rolling refresh bar, curved-tube corner vignette, glass glint)
  function drawCrtPostFx(g, cw, ch, t) {
    g.fillStyle = 'rgba(0, 0, 0, 0.28)';
    for (let y = 0; y < ch; y += 3) g.fillRect(0, y, cw, 1);
    const rollY = ((t * 42) % (ch + 28)) - 28;
    const rollGrad = g.createLinearGradient(0, rollY, 0, rollY + 24);
    rollGrad.addColorStop(0, 'rgba(180, 255, 220, 0)');
    rollGrad.addColorStop(0.5, 'rgba(180, 255, 220, 0.07)');
    rollGrad.addColorStop(1, 'rgba(180, 255, 220, 0)');
    g.fillStyle = rollGrad;
    g.fillRect(0, rollY, cw, 24);
    const vig = g.createRadialGradient(cw * 0.5, ch * 0.5, cw * 0.24, cw * 0.5, ch * 0.5, cw * 0.64);
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(0.72, 'rgba(0, 0, 0, 0.22)');
    vig.addColorStop(1, 'rgba(0, 0, 0, 0.72)');
    g.fillStyle = vig;
    g.fillRect(0, 0, cw, ch);
    g.fillStyle = 'rgba(255, 255, 255, 0.045)';
    g.beginPath();
    g.ellipse(cw * 0.24, ch * 0.22, cw * 0.16, ch * 0.08, -0.35, 0, Math.PI * 2);
    g.fill();
  }
  bridgeCrtFeeds.length = 0;
  function makeBridgeCrtFeed(drawFn, phase) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext('2d');
    drawFn(ctx, 256, 128, phase);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    bridgeCrtFeeds.push({ tex, ctx, w: 256, h: 128, draw: drawFn, phase });
    return tex;
  }
  // Animated 1979 CRT feeds for the Forward Helm
  const helmFeeds = [
    // 0: Attitude / Artificial Horizon
    makeBridgeCrtFeed((g, w, h, t) => {
      g.fillStyle = '#03140d'; g.fillRect(0, 0, w, h);
      g.save(); g.translate(w * 0.5, h * 0.54);
      const roll = Math.sin(t * 1.25) * 0.32;
      const pitch = Math.sin(t * 0.95) * 16;
      g.rotate(roll);
      g.strokeStyle = '#46ff96'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(-94, pitch); g.lineTo(94, pitch); g.stroke();
      g.strokeStyle = '#9effc4'; g.lineWidth = 2;
      for (const p of [-24, -12, 12, 24]) {
        const pw = Math.abs(p) === 24 ? 30 : 46;
        g.beginPath(); g.moveTo(-pw, pitch + p); g.lineTo(-10, pitch + p); g.moveTo(10, pitch + p); g.lineTo(pw, pitch + p); g.stroke();
      }
      g.restore();
      g.strokeStyle = '#ffc04a'; g.lineWidth = 2.5;
      g.beginPath(); g.moveTo(w * 0.5 - 18, h * 0.54); g.lineTo(w * 0.5 - 6, h * 0.54); g.lineTo(w * 0.5, h * 0.54 + 7); g.lineTo(w * 0.5 + 6, h * 0.54); g.lineTo(w * 0.5 + 18, h * 0.54); g.stroke();
      g.fillStyle = '#9effc4'; g.font = '700 13px ui-monospace, monospace';
      g.fillText('ATTITUDE // GYRO', 10, 18);
      g.fillStyle = '#ffc04a'; g.fillText('PIT ' + (Math.sin(t * 0.95) * 6.8).toFixed(1), 10, h - 10);
      g.fillText('ROL ' + (Math.sin(t * 1.25) * 18.4).toFixed(1), w - 76, h - 10);
      drawCrtPostFx(g, w, h, t);
    }, 0.2),
    // 1: LV-426 Approach Vector
    makeBridgeCrtFeed((g, w, h, t) => {
      g.fillStyle = '#031218'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#15505e'; g.lineWidth = 1;
      for (let gx = 24; gx < w; gx += 32) { g.beginPath(); g.moveTo(gx, 20); g.lineTo(gx, h - 12); g.stroke(); }
      for (let gy = 28; gy < h; gy += 24) { g.beginPath(); g.moveTo(10, gy); g.lineTo(w - 10, gy); g.stroke(); }
      g.strokeStyle = '#5cf4ff'; g.lineWidth = 2.5; g.setLineDash([7, 6]); g.lineDashOffset = -t * 36;
      g.beginPath(); g.moveTo(22, h - 22); g.quadraticCurveTo(w * 0.48, h * 0.22, w - 42, 42); g.stroke();
      g.setLineDash([]);
      const u = (t * 0.45) % 1;
      const bx = (1 - u) * (1 - u) * 22 + 2 * (1 - u) * u * (w * 0.48) + u * u * (w - 42);
      const by = (1 - u) * (1 - u) * (h - 22) + 2 * (1 - u) * u * (h * 0.22) + u * u * 42;
      g.fillStyle = '#46ff96'; g.beginPath(); g.arc(bx, by, 4.5, 0, Math.PI * 2); g.fill();
      const pulse = 7 + Math.sin(t * 5.5) * 4;
      g.strokeStyle = '#ffc04a'; g.lineWidth = 2.5;
      g.beginPath(); g.arc(w - 42, 42, pulse, 0, Math.PI * 2); g.stroke();
      g.fillStyle = '#ffc04a'; g.beginPath(); g.arc(w - 42, 42, 3.5, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#5cf4ff'; g.font = '700 13px ui-monospace, monospace';
      g.fillText('NAV // LV-426 VECTOR', 10, 18);
      const rng = (14.2 - u * 1.8).toFixed(2);
      g.fillStyle = '#9effc4'; g.fillText('RNG ' + rng + ' KM   VEL 0.84', 10, h - 10);
      drawCrtPostFx(g, w, h, t);
    }, 1.1),
    // 2: Main Thrusters M1-M4
    makeBridgeCrtFeed((g, w, h, t) => {
      g.fillStyle = '#04140c'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#9effc4'; g.font = '700 13px ui-monospace, monospace';
      g.fillText('PROPULSION // M1-M4', 10, 18);
      for (let i = 0; i < 4; i++) {
        const bx = 24 + i * 54;
        const val = 0.52 + 0.40 * Math.sin(t * (2.6 + i * 0.7) + i * 1.4);
        const bh = Math.round(val * 72);
        g.strokeStyle = '#2d724a'; g.lineWidth = 2; g.strokeRect(bx, 28, 30, 74);
        g.fillStyle = val > 0.78 ? '#ffc04a' : '#46ff96';
        g.fillRect(bx + 3, 100 - bh, 24, bh);
        g.fillStyle = '#ffffff'; g.fillRect(bx + 3, 98 - bh, 24, 2);
        g.fillStyle = '#b4f8d2'; g.font = '700 11px ui-monospace, monospace';
        g.fillText('M' + (i + 1), bx + 8, h - 10);
      }
      drawCrtPostFx(g, w, h, t);
    }, 2.4),
    // 3: Coolant & Atmos Bars
    makeBridgeCrtFeed((g, w, h, t) => {
      g.fillStyle = '#051412'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#5cf4ff'; g.font = '700 13px ui-monospace, monospace';
      g.fillText('ATMOS // COOLANT', 10, 18);
      const items = [
        ['O2  20.9%', 0.72 + Math.sin(t * 2.2) * 0.12, '#46ff96'],
        ['N2  78.1%', 0.80 + Math.cos(t * 1.8) * 0.10, '#5cf4ff'],
        ['COOL 412K', 0.56 + Math.sin(t * 3.1) * 0.28, '#ffc04a']
      ];
      items.forEach(([lbl, v, col], idx) => {
        const y = 38 + idx * 28;
        g.fillStyle = '#c8f8e6'; g.font = '700 12px ui-monospace, monospace'; g.fillText(lbl, 10, y);
        g.strokeStyle = '#285a52'; g.lineWidth = 2; g.strokeRect(92, y - 11, 148, 13);
        g.fillStyle = col; g.fillRect(94, y - 9, Math.round(144 * v), 9);
      });
      drawCrtPostFx(g, w, h, t);
    }, 3.7),
    // 4: Heading / Gyro Compass Tape
    makeBridgeCrtFeed((g, w, h, t) => {
      g.fillStyle = '#03140e'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#9effc4'; g.font = '700 13px ui-monospace, monospace';
      g.fillText('HDG // GYRO COMPASS', 10, 18);
      const hdg = 326 + Math.sin(t * 0.9) * 28;
      const pxPerDeg = 6;
      g.strokeStyle = '#46ff96'; g.lineWidth = 2.5;
      g.beginPath(); g.moveTo(10, 62); g.lineTo(w - 10, 62); g.stroke();
      for (let deg = Math.floor(hdg - 24); deg <= Math.ceil(hdg + 24); deg += 2) {
        const sx = w * 0.5 + (deg - hdg) * pxPerDeg;
        if (sx < 12 || sx > w - 12) continue;
        const major = deg % 10 === 0;
        g.beginPath(); g.moveTo(sx, 62); g.lineTo(sx, major ? 78 : 70); g.stroke();
        if (major) {
          g.fillStyle = '#9effc4'; g.font = '700 12px ui-monospace, monospace';
          g.fillText(String((deg + 360) % 360), sx - 11, 94);
        }
      }
      g.fillStyle = '#ffc04a';
      g.beginPath(); g.moveTo(w * 0.5, 58); g.lineTo(w * 0.5 - 7, 45); g.lineTo(w * 0.5 + 7, 45); g.closePath(); g.fill();
      g.font = '700 14px ui-monospace, monospace';
      g.fillText('TRK ' + ((Math.round(hdg) + 360) % 360) + ' DEG  LOCKED', 10, h - 10);
      drawCrtPostFx(g, w, h, t);
    }, 4.5),
    // 5: Rolling Helm Teletype Log
    makeBridgeCrtFeed((g, w, h, t) => {
      g.fillStyle = '#02120a'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#46ff96'; g.font = '700 13px ui-monospace, monospace';
      g.fillText('MU-TH-UR // HELM LOG', 10, 18);
      const lines = [
        '> NAV SYNC ......... OK',
        '> ORBIT CALPAMOS ... 1.02',
        '> BEACON ZETA-2 .... LOCK',
        '> FUEL RESERVE ..... 84.2%',
        '> AUTO-PILOT ....... STBY',
        '> HULL SEAL ........ 100%'
      ];
      const shift = Math.floor(t * 1.4);
      g.font = '600 12px ui-monospace, monospace';
      for (let i = 0; i < 4; i++) {
        const txt = lines[(shift + i) % lines.length];
        g.fillStyle = txt.includes('BEACON') ? '#ffc04a' : '#9effc4';
        g.fillText(txt, 10, 42 + i * 20);
      }
      if (Math.floor(t * 3.0) % 2 === 0) {
        g.fillStyle = '#46ff96'; g.fillRect(10, 108, 10, 12);
      }
      drawCrtPostFx(g, w, h, t);
    }, 5.3),
    // 6: Dual-Trace Gyro Waveform
    makeBridgeCrtFeed((g, w, h, t) => {
      g.fillStyle = '#03121a'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#144454'; g.lineWidth = 1;
      for (let gx = 16; gx < w; gx += 32) { g.beginPath(); g.moveTo(gx, 24); g.lineTo(gx, h - 12); g.stroke(); }
      g.strokeStyle = '#46ff96'; g.lineWidth = 2.6; g.beginPath();
      for (let px = 12; px < w - 12; px += 4) {
        const py = 68 + Math.sin(px * 0.08 - t * 6.5) * 24 + Math.sin(px * 0.19 + t * 3.0) * 9;
        if (px === 12) g.moveTo(px, py); else g.lineTo(px, py);
      }
      g.stroke();
      g.strokeStyle = '#5cf4ff'; g.lineWidth = 2; g.beginPath();
      for (let px = 12; px < w - 12; px += 4) {
        const py = 68 + Math.cos(px * 0.06 + t * 4.5) * 18;
        if (px === 12) g.moveTo(px, py); else g.lineTo(px, py);
      }
      g.stroke();
      g.fillStyle = '#5cf4ff'; g.font = '700 13px ui-monospace, monospace';
      g.fillText('GYRO // HARMONIC', 10, 18);
      drawCrtPostFx(g, w, h, t);
    }, 6.1),
    // 7: Aux / CRT Static Snow & Sync Tear
    makeBridgeCrtFeed((g, w, h, t) => {
      g.fillStyle = '#080c0d'; g.fillRect(0, 0, w, h);
      const seed = Math.floor(t * 14);
      for (let i = 0; i < 160; i++) {
        const nx = ((i * 73 + seed * 37) % 244) + 6;
        const ny = ((i * 41 + seed * 19) % 116) + 6;
        const br = 40 + ((i * 29 + seed * 13) % 140);
        g.fillStyle = `rgb(${br},${br + 12},${br + 8})`;
        g.fillRect(nx, ny, 4 + (i % 6), 2);
      }
      if (Math.floor(t * 2) % 2 === 0) {
        g.fillStyle = '#ffb03a'; g.font = '700 13px ui-monospace, monospace';
        g.fillText('AUX-07 // NO CARRIER', 12, 22);
      }
      drawCrtPostFx(g, w, h, t);
    }, 7.0)
  ];

  // Station-specific animated feeds for COMM // SENSOR and ENG // TELEMETRY
  const radarSweepFeed = makeBridgeCrtFeed((g, w, h, t) => {
    g.fillStyle = '#02120a'; g.fillRect(0, 0, w, h);
    const cx = w * 0.32, cy = h * 0.54, rad = 44;
    g.strokeStyle = '#1b5e3c'; g.lineWidth = 1.5;
    for (const r of [16, 30, 44]) { g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke(); }
    const ang = t * 2.6;
    g.strokeStyle = '#46ff96'; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad); g.stroke();
    g.fillStyle = 'rgba(70, 255, 150, 0.16)';
    g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, rad, ang - 0.55, ang); g.closePath(); g.fill();
    const blipA = 0.5 + 0.5 * Math.sin(t * 4.2);
    g.fillStyle = `rgba(255, 192, 74, ${blipA.toFixed(2)})`;
    g.beginPath(); g.arc(cx + 22, cy - 14, 4, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#9effc4'; g.font = '700 13px ui-monospace, monospace';
    g.fillText('COMM // PROXIMITY', 10, 18);
    g.fillStyle = '#5cf4ff'; g.font = '600 12px ui-monospace, monospace';
    g.fillText('BAND: ZETA-2', 146, 52);
    g.fillStyle = '#ffc04a'; g.fillText('SIG: ' + (68 + Math.round(Math.sin(t * 3) * 14)) + ' dB', 146, 74);
    drawCrtPostFx(g, w, h, t);
  }, 0.8);
  const reactorFlowFeed = makeBridgeCrtFeed((g, w, h, t) => {
    g.fillStyle = '#041216'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#5cf4ff'; g.font = '700 13px ui-monospace, monospace';
    g.fillText('ENG // REACTOR GRID', 10, 18);
    g.strokeStyle = '#256070'; g.lineWidth = 3;
    g.strokeRect(22, 36, 62, 62); g.strokeRect(172, 36, 62, 62);
    g.beginPath(); g.moveTo(84, 54); g.lineTo(172, 54); g.moveTo(84, 80); g.lineTo(172, 80); g.stroke();
    const px1 = 84 + ((t * 68) % 88);
    const px2 = 172 - ((t * 54) % 88);
    g.fillStyle = '#46ff96'; g.beginPath(); g.arc(px1, 54, 4.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffc04a'; g.beginPath(); g.arc(px2, 80, 4.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#9effc4'; g.font = '700 11px ui-monospace, monospace';
    g.fillText('CORE', 36, 71); g.fillText('DIST', 186, 71);
    g.fillStyle = '#ffc04a'; g.fillText('LOAD ' + (74 + Math.round(Math.sin(t * 2.4) * 11)) + '%', 10, h - 10);
    drawCrtPostFx(g, w, h, t);
  }, 1.9);
  const commFeeds = [radarSweepFeed, helmFeeds[5], helmFeeds[6], helmFeeds[1], helmFeeds[3], helmFeeds[7], radarSweepFeed, helmFeeds[6]];
  const engFeeds = [reactorFlowFeed, helmFeeds[2], helmFeeds[3], helmFeeds[6], helmFeeds[5], helmFeeds[7], reactorFlowFeed, helmFeeds[2]];

  // Forward & side CRT console banks with 1979 CRT bezels, hoods & blinking button grids
  const crtBezelMat = new THREE.MeshStandardMaterial({ color: 0x14181c, roughness: 0.48, metalness: 0.35 });
  const crtHoodMat = new THREE.MeshStandardMaterial({ color: 0x1e2429, roughness: 0.52, metalness: 0.32 });
  function addBridgeConsole(cx, cz, w, d, rotY, label, customFeeds) {
    const bg = new THREE.Group();
    bg.position.set(cx, y0, cz);
    bg.rotation.y = rotY;
    addObj(bg);
    const base = new THREE.Mesh(new THREE.BoxGeometry(w, 0.92, d), trimMat);
    base.position.set(0, 0.46, 0); base.castShadow = true; bg.add(base);
    const upper = new THREE.Mesh(new THREE.BoxGeometry(w, 0.72, d * 0.7), brWall);
    upper.position.set(0, 1.28, -d * 0.14); bg.add(upper);
    const scrTexA = makeCanvas(256, 128, (g, cw, ch) => {
      g.fillStyle = '#04120c'; g.fillRect(0, 0, cw, ch);
      g.strokeStyle = '#ffb03a'; g.lineWidth = 4; g.strokeRect(5, 5, cw - 10, ch - 10);
      g.fillStyle = '#7dffa8'; g.font = '700 22px ui-monospace, monospace'; g.fillText(label, 14, 40);
      g.fillStyle = '#4ef0ff'; g.font = '600 18px ui-monospace, monospace'; g.fillText('TELEMETRY ACTIVE', 14, 88);
      drawCrtPostFx(g, cw, ch, 0);
    });
    const scrTexB = makeCanvas(256, 128, (g, cw, ch) => {
      g.fillStyle = '#041018'; g.fillRect(0, 0, cw, ch);
      g.strokeStyle = '#4ef0ff'; g.lineWidth = 4; g.strokeRect(5, 5, cw - 10, ch - 10);
      g.strokeStyle = '#39ff88'; g.lineWidth = 3; g.beginPath();
      for (let px = 16; px < cw - 16; px += 10) {
        const py = 64 + Math.sin(px * 0.14) * 28;
        if (px === 16) g.moveTo(px, py); else g.lineTo(px, py);
      }
      g.stroke();
      drawCrtPostFx(g, cw, ch, 1.2);
    });
    const colsPerRow = Math.max(4, Math.floor(w / 0.82));
    const helmMap = [
      0, 2, 1, 4, 3, 5, 6, 1,
      5, 6, 3, 0, 2, 7, 4, 5
    ];
    for (let row = 0; row < 2; row++) {
      for (let s = 0; s < colsPerRow; s++) {
        const ox = (s - (colsPerRow - 1) / 2) * (w / colsPerRow);
        const sy = 1.12 + row * 0.34;
        const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.33, 0.045), crtBezelMat);
        bezel.position.set(ox, sy, d * 0.21);
        bg.add(bezel);
        const hood = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.022, 0.08), crtHoodMat);
        hood.position.set(ox, sy + 0.16, d * 0.21 + 0.04);
        hood.rotation.x = 0.12;
        bg.add(hood);
        let mapTex = (s + row) % 2 === 0 ? scrTexA : scrTexB;
        let emitInt = 1.15;
        if (customFeeds) {
          const feedIdx = helmMap[(row * colsPerRow + s) % helmMap.length];
          mapTex = customFeeds[feedIdx];
          emitInt = feedIdx === 7 ? 0.95 : 1.25;
        }
        const scr = new THREE.Mesh(
          new THREE.PlaneGeometry(0.45, 0.27),
          new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: mapTex, emissiveIntensity: emitInt, roughness: 0.22, metalness: 0.08 })
        );
        scr.position.set(ox, sy, d * 0.21 + 0.026);
        bg.add(scr);
      }
    }
    const cols = Math.max(4, Math.floor(w * 2.5));
    for (let c = 0; c < cols; c++) {
      const bMat = new THREE.MeshStandardMaterial({ color: 0x111518, emissive: btnColors[(c + Math.floor(Math.random() * 4)) % btnColors.length], emissiveIntensity: 1.2 });
      const btn = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, 0.06), bMat);
      btn.position.set((c - (cols - 1) / 2) * 0.24, 0.94, d * 0.26);
      bg.add(btn);
      cryoBlinkButtons.push({ mat: bMat, phase: Math.random() * Math.PI * 2, speed: 2.0 + Math.random() * 5.0, thresh: -0.15 + Math.random() * 0.45 });
    }
  }
  addBridgeConsole(10.95, 7.05, 7.2, 0.85, Math.PI, 'NOSTROMO HELM', helmFeeds);
  addBridgeConsole(6.52, 2.9, 5.2, 0.68, Math.PI / 2, 'COMM // SENSOR', commFeeds);
  addBridgeConsole(15.38, 2.9, 5.2, 0.68, -Math.PI / 2, 'ENG // TELEMETRY', engFeeds);
  createDrinkingBird(10.95, y0 + 0.92, 6.95, Math.PI);

  // Ron Cobb Semiotic Symbol Panels mounted on the Bridge bulkheads
  const semioticDefs = [ ['LIFE SUPPORT', '#39ff88', 6.22, 2.15, 0.2, Math.PI / 2], ['COMMS // NAV', '#4ef0ff', 15.68, 2.15, 0.2, -Math.PI / 2], ['AIRLOCK // BIO', '#ffb03a', 8.2, 2.15, -2.38, 0] ];
  for (const [sTitle, sCol, sx, sy, sz, sry] of semioticDefs) {
    const semTex = makeCanvas(128, 128, (g, w, h) => {
      g.fillStyle = '#0e1418'; g.fillRect(0, 0, w, h);
      g.strokeStyle = sCol; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16);
      g.fillStyle = sCol; g.fillRect(28, 28, w - 56, h - 68);
      g.fillStyle = '#0e1418'; g.fillRect(46, 42, w - 92, h - 96);
      g.fillStyle = '#ffffff'; g.font = '700 16px ui-monospace, monospace'; g.textAlign = 'center';
      g.fillText(sTitle, w / 2, h - 16);
    });
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: semTex, emissiveIntensity: 1.15 }));
    panel.position.set(sx, y0 + sy, sz); panel.rotation.y = sry; addObj(panel);
  }

  // Everyday industrial materials: plastic drainpipes, chrome shower hoses & duct tape strips
  const pipeGreyMat = new THREE.MeshStandardMaterial({ color: 0x6c7278, roughness: 0.55, metalness: 0.25 });
  const tapeMat = new THREE.MeshStandardMaterial({ color: 0x9aa0a4, roughness: 0.35, metalness: 0.45 });
  for (const px of [6.35, 15.55]) {
    const drain = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 5.4, 10), pipeGreyMat);
    drain.rotation.x = Math.PI / 2; drain.position.set(px, y0 + 2.45, 2.9); addObj(drain);
    const hoseCurve = new THREE.CatmullRomCurve3([v3(px, y0 + 2.4, 1.5), v3(px + (px < 10 ? 0.25 : -0.25), y0 + 1.8, 1.9), v3(px, y0 + 1.1, 2.2)]);
    addObj(new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 12, 0.022, 8, false), chromeMat));
  }
  box(0.45, 0.04, 0.12, 10.2, y0 + 0.93, 6.85, tapeMat, false);
  box(0.12, 0.04, 0.42, 11.7, y0 + 0.93, 6.82, tapeMat, false);

  // Emergency gear, flight log clipboards, binders & oxygen tanks
  const clipMat = new THREE.MeshStandardMaterial({ color: 0x7c5230, roughness: 0.72 });
  const paperMat = new THREE.MeshStandardMaterial({ color: 0xf2eee4, roughness: 0.8 });
  const binderMat = new THREE.MeshStandardMaterial({ color: 0x24487a, roughness: 0.6 });
  const oxyMat = new THREE.MeshStandardMaterial({ color: 0xe68a1e, roughness: 0.42, metalness: 0.25 });
  for (const [cx, cy, cz] of [[10.2, y0 + 0.90, 2.8], [11.6, y0 + 0.90, 1.9], [10.35, y0 + 0.93, 6.82]]) {
    box(0.24, 0.014, 0.32, cx, cy, cz, clipMat, false);
    box(0.20, 0.018, 0.26, cx, cy + 0.004, cz, paperMat, false);
  }
  box(0.26, 0.06, 0.32, 11.55, y0 + 0.93, 6.80, binderMat, true);
  const oxyTank = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.46, 12), oxyMat);
  oxyTank.rotation.z = Math.PI / 2; oxyTank.position.set(14.95, y0 + 1.00, 1.4); addObj(oxyTank);

  // Dead body of Captain Dallas slumped in his Bridge chair with Xenomorph claw slashes
  dallasGroup = new THREE.Group();
  dallasGroup.position.set(12.75, y0 - 0.34, 2.5);
  dallasGroup.rotation.y = -Math.PI / 2;
  dallasGroup.visible = false;
  addObj(dallasGroup);
  const dSuitMat = new THREE.MeshStandardMaterial({ color: 0x3d4440, roughness: 0.78, metalness: 0.06 });
  const dJacketMat = new THREE.MeshStandardMaterial({ color: 0x464838, roughness: 0.66, metalness: 0.10 });
  const dRibMat = new THREE.MeshStandardMaterial({ color: 0x1e2226, roughness: 0.82 });
  const dPatchMat = new THREE.MeshStandardMaterial({ color: 0xd4882a, roughness: 0.5 });
  const dSkinMat = new THREE.MeshStandardMaterial({ color: 0xcfa98b, roughness: 0.55 });
  const dHairMat = new THREE.MeshStandardMaterial({ color: 0x3b2d22, roughness: 0.8 });
  const dEyeMat = new THREE.MeshStandardMaterial({ color: 0x181412, roughness: 0.5 });
  const dBootMat = new THREE.MeshStandardMaterial({ color: 0x1a1d22, roughness: 0.55 });
  function addDallasFace(parent, hx, hy, hz, fwd, tiltX) {
    const fg = new THREE.Group();
    fg.position.set(hx, hy, hz);
    fg.rotation.x = tiltX || 0;
    const beard = new THREE.Mesh(new THREE.SphereGeometry(0.119, 12, 10, 0, Math.PI * 2, Math.PI * 0.50, Math.PI * 0.50), dHairMat);
    beard.position.set(0, -0.008, fwd * 0.010);
    fg.add(beard);
    const chinBeard = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.075, 0.055), dHairMat);
    chinBeard.position.set(0, -0.062, fwd * 0.078);
    fg.add(chinBeard);
    const stache = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.024, 0.030), dHairMat);
    stache.position.set(0, -0.022, fwd * 0.110);
    fg.add(stache);
    for (const sx of [-1, 1]) {
      const sb = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.08, 0.048), dHairMat);
      sb.position.set(sx * 0.104, -0.008, fwd * 0.022);
      fg.add(sb);
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.011, 0.016), dEyeMat);
      brow.position.set(sx * 0.038, 0.036, fwd * 0.108);
      fg.add(brow);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.011, 6, 6), dEyeMat);
      eye.position.set(sx * 0.038, 0.015, fwd * 0.111);
      fg.add(eye);
    }
    parent.add(fg);
  }

  // Living Captain Dallas who runs across the far end of Level 2 (right to left) into the Bridge
  dallasRunGroup = new THREE.Group();
  dallasRunGroup.position.set(-6.8, y0, -6.2);
  dallasRunGroup.visible = false;
  addObj(dallasRunGroup);
  dallasLegL = new THREE.Group(); dallasLegL.position.set(-0.09, 0.86, 0);
  dallasLegL.add(capsuleMesh(v3(0, 0, 0), v3(0, -0.44, 0), 0.07, dSuitMat));
  dallasLegL.add(capsuleMesh(v3(0, -0.44, 0), v3(0, -0.82, -0.02), 0.056, dBootMat));
  dallasRunGroup.add(dallasLegL);
  dallasLegR = new THREE.Group(); dallasLegR.position.set(0.09, 0.86, 0);
  dallasLegR.add(capsuleMesh(v3(0, 0, 0), v3(0, -0.44, 0), 0.07, dSuitMat));
  dallasLegR.add(capsuleMesh(v3(0, -0.44, 0), v3(0, -0.82, -0.02), 0.056, dBootMat));
  dallasRunGroup.add(dallasLegR);
  const drTorso = capsuleMesh(v3(0, 0.90, 0), v3(0, 1.38, 0), 0.15, dJacketMat);
  drTorso.scale.set(1.26, 1.0, 0.86); dallasRunGroup.add(drTorso);
  const drWaist = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.08, 12), dRibMat);
  drWaist.scale.set(1.18, 1, 0.82); drWaist.position.set(0, 0.88, 0); dallasRunGroup.add(drWaist);
  const drCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.07, 12), dRibMat);
  drCollar.position.set(0, 1.40, 0); dallasRunGroup.add(drCollar);
  dallasArmL = new THREE.Group(); dallasArmL.position.set(-0.20, 1.36, 0);
  dallasArmL.add(capsuleMesh(v3(0, 0, 0), v3(-0.04, -0.42, -0.08), 0.056, dJacketMat));
  const drPatch = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.06, 0.05), dPatchMat);
  drPatch.position.set(-0.04, -0.10, 0); dallasArmL.add(drPatch);
  dallasRunGroup.add(dallasArmL);
  dallasArmR = new THREE.Group(); dallasArmR.position.set(0.20, 1.36, 0);
  dallasArmR.add(capsuleMesh(v3(0, 0, 0), v3(0.04, -0.42, -0.08), 0.056, dJacketMat));
  dallasRunGroup.add(dallasArmR);
  const drHead = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), dSkinMat);
  drHead.position.set(0, 1.56, 0); dallasRunGroup.add(drHead);
  const drHair = new THREE.Mesh(new THREE.SphereGeometry(0.118, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), dHairMat);
  drHair.position.set(0, 1.575, 0.01); drHair.rotation.x = 0.2; dallasRunGroup.add(drHair);
  addDallasFace(dallasRunGroup, 0, 1.56, 0, -1, 0);
  const dBloodMat = new THREE.MeshStandardMaterial({ color: 0x6e0606, emissive: 0x2a0202, roughness: 0.22 });
  const dTorso = capsuleMesh(v3(0, 0.88, -0.02), v3(0.03, 1.28, 0.18), 0.15, dJacketMat);
  dTorso.scale.set(1.26, 1.0, 0.86);
  dallasGroup.add(dTorso);
  const dCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.07, 12), dRibMat);
  dCollar.rotation.x = 0.42; dCollar.position.set(0.03, 1.30, 0.20); dallasGroup.add(dCollar);
  const dWaist = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.08, 12), dRibMat);
  dWaist.scale.set(1.18, 1, 0.82); dWaist.position.set(0, 0.86, -0.02); dallasGroup.add(dWaist);
  const dHead = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), dSkinMat);
  dHead.position.set(0.04, 1.38, 0.28);
  dallasGroup.add(dHead);
  // Xenomorph claw slash marks & blood across Dallas's chest/shoulder (no facehugger)
  const slashMat = new THREE.MeshStandardMaterial({ color: 0x3b070a, roughness: 0.25, metalness: 0.15, emissive: 0x1a0204, emissiveIntensity: 0.35 });
  for (let s = 0; s < 3; s++) {
    const slash = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.28, 0.03), slashMat);
    slash.position.set(-0.06 + s * 0.07, 1.12, 0.23);
    slash.rotation.set(0.42, 0, 0.38);
    dallasGroup.add(slash);
  }
  const dHair = new THREE.Mesh(new THREE.SphereGeometry(0.118, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), dHairMat);
  dHair.position.set(0.04, 1.40, 0.26);
  dHair.rotation.x = 0.45;
  dallasGroup.add(dHair);
  addDallasFace(dallasGroup, 0.04, 1.38, 0.28, 1, 0.45);
  dallasGroup.add(capsuleMesh(v3(-0.20, 1.24, 0.12), v3(-0.26, 0.78, 0.22), 0.056, dJacketMat));
  dallasGroup.add(capsuleMesh(v3(0.22, 1.24, 0.14), v3(0.28, 0.78, 0.20), 0.056, dJacketMat));
  const dPatch = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 0.05), dPatchMat);
  dPatch.position.set(-0.23, 1.16, 0.14); dallasGroup.add(dPatch);
  dallasGroup.add(capsuleMesh(v3(-0.10, 0.84, 0.02), v3(-0.13, 0.82, 0.36), 0.072, dSuitMat));
  dallasGroup.add(capsuleMesh(v3(-0.13, 0.82, 0.36), v3(-0.14, 0.40, 0.38), 0.058, dBootMat));
  dallasGroup.add(capsuleMesh(v3(0.10, 0.84, 0.02), v3(0.13, 0.82, 0.36), 0.072, dSuitMat));
  dallasGroup.add(capsuleMesh(v3(0.13, 0.82, 0.36), v3(0.14, 0.40, 0.38), 0.058, dBootMat));
  const dallasHit = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.4, 1.0), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
  dallasHit.position.set(0, 1.15, 0.15);
  dallasHit.layers.set(1);
  dallasHit.userData.kind = 'dallasBody';
  dallasGroup.add(dallasHit);
  interactables.push(dallasHit);

  // Living Dallas seated at the center navigation table facing the player (-X)
  bridgeDallasSitGroup = new THREE.Group();
  bridgeDallasSitGroup.position.set(12.75, y0 - 0.34, 2.5);
  bridgeDallasSitGroup.rotation.y = -Math.PI / 2;
  addObj(bridgeDallasSitGroup);
  const bdTorso = capsuleMesh(v3(0, 0.88, -0.02), v3(0, 1.34, 0.02), 0.15, dJacketMat);
  bdTorso.scale.set(1.26, 1.0, 0.86); bridgeDallasSitGroup.add(bdTorso);
  const bdCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.07, 12), dRibMat);
  bdCollar.position.set(0, 1.37, 0.02); bridgeDallasSitGroup.add(bdCollar);
  const bdWaist = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.08, 12), dRibMat);
  bdWaist.scale.set(1.18, 1, 0.82); bdWaist.position.set(0, 0.86, -0.02); bridgeDallasSitGroup.add(bdWaist);
  const bdHead = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), dSkinMat);
  bdHead.position.set(0, 1.52, 0.02); bridgeDallasSitGroup.add(bdHead);
  const bdHair = new THREE.Mesh(new THREE.SphereGeometry(0.118, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), dHairMat);
  bdHair.position.set(0, 1.54, 0.01); bdHair.rotation.x = -0.25; bridgeDallasSitGroup.add(bdHair);
  addDallasFace(bridgeDallasSitGroup, 0, 1.52, 0.02, 1, 0);
  bridgeDallasSitGroup.add(capsuleMesh(v3(-0.20, 1.30, 0.02), v3(-0.18, 1.12, 0.38), 0.056, dJacketMat));
  bridgeDallasSitGroup.add(capsuleMesh(v3(0.20, 1.30, 0.02), v3(0.18, 1.12, 0.38), 0.056, dJacketMat));
  const bdPatch = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 0.05), dPatchMat);
  bdPatch.position.set(-0.23, 1.24, 0.12); bridgeDallasSitGroup.add(bdPatch);
  bridgeDallasSitGroup.add(capsuleMesh(v3(-0.10, 0.84, 0.02), v3(-0.12, 0.82, 0.36), 0.072, dSuitMat));
  bridgeDallasSitGroup.add(capsuleMesh(v3(-0.12, 0.82, 0.36), v3(-0.12, 0.40, 0.38), 0.058, dBootMat));
  bridgeDallasSitGroup.add(capsuleMesh(v3(0.10, 0.84, 0.02), v3(0.12, 0.82, 0.36), 0.072, dSuitMat));
  bridgeDallasSitGroup.add(capsuleMesh(v3(0.12, 0.82, 0.36), v3(0.12, 0.40, 0.38), 0.058, dBootMat));

  // Other surviving crew members seated in the Bridge (Lambert, Parker, Brett — Ash is in Science Lab)
  function makeBridgeSeatedCrew(x, z, rotY, suitCol, torsoCol, skinCol, hairCol, extraFn) {
    const grp = new THREE.Group();
    grp.position.set(x, y0 - 0.34, z);
    grp.rotation.y = rotY;
    addObj(grp);
    const sMat = new THREE.MeshStandardMaterial({ color: suitCol, roughness: 0.72, metalness: 0.08 });
    const tMat = new THREE.MeshStandardMaterial({ color: torsoCol, roughness: 0.68, metalness: 0.08 });
    const skMat = new THREE.MeshStandardMaterial({ color: skinCol, roughness: 0.56 });
    const hMat = new THREE.MeshStandardMaterial({ color: hairCol, roughness: 0.78 });
    const bMat = new THREE.MeshStandardMaterial({ color: 0x181a1e, roughness: 0.58 });
    const legL = new THREE.Group(); legL.position.set(-0.10, 0.84, 0.02); legL.rotation.x = -Math.PI / 2;
    legL.add(capsuleMesh(v3(0, 0, 0), v3(0, -0.44, 0), 0.068, sMat));
    legL.add(capsuleMesh(v3(0, -0.44, 0), v3(0, -0.82, 0.02), 0.056, bMat));
    grp.add(legL);
    const legR = new THREE.Group(); legR.position.set(0.10, 0.84, 0.02); legR.rotation.x = -Math.PI / 2;
    legR.add(capsuleMesh(v3(0, 0, 0), v3(0, -0.44, 0), 0.068, sMat));
    legR.add(capsuleMesh(v3(0, -0.44, 0), v3(0, -0.82, 0.02), 0.056, bMat));
    grp.add(legR);
    const torso = capsuleMesh(v3(0, 0.88, -0.02), v3(0, 1.34, 0.02), 0.145, tMat);
    torso.scale.set(1.22, 1.0, 0.84); grp.add(torso);
    const armL = new THREE.Group(); armL.position.set(-0.20, 1.30, 0.02);
    armL.add(capsuleMesh(v3(0, 0, 0), v3(-0.02, -0.22, 0.24), 0.05, tMat));
    grp.add(armL);
    const armR = new THREE.Group(); armR.position.set(0.20, 1.30, 0.02);
    armR.add(capsuleMesh(v3(0, 0, 0), v3(0.02, -0.22, 0.24), 0.05, tMat));
    grp.add(armR);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.112, 14, 12), skMat);
    head.position.set(0, 1.52, 0.02); grp.add(head);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.118, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.54), hMat);
    hair.position.set(0, 1.54, 0.01); hair.rotation.x = -0.22; grp.add(hair);
    if (extraFn) extraFn(grp, hMat);
    return { grp, legL, legR, armL, armR };
  }
  const bLam = makeBridgeSeatedCrew(9.15, 2.5, Math.PI / 2, 0x6b7064, 0x6b7064, 0xd2b29b, 0x4a3222, (g, hMat) => {
    const hb = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.08), hMat);
    hb.position.set(0, 1.42, -0.08); g.add(hb);
  });
  bridgeLambertGroup = bLam.grp; bridgeLamLegL = bLam.legL; bridgeLamLegR = bLam.legR; bridgeLamArmL = bLam.armL; bridgeLamArmR = bLam.armR;

  const bPar = makeBridgeSeatedCrew(10.95, 0.7, 0, 0x6b6652, 0x6b6652, 0x5a3825, 0x181412, (g) => {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.116, 0.016, 8, 16), new THREE.MeshStandardMaterial({ color: 0x2e4a38, roughness: 0.75 }));
    band.position.set(0, 1.55, 0.02); band.rotation.x = Math.PI / 2; g.add(band);
  });
  bridgeParkerGroup = bPar.grp; bridgeParkerLegL = bPar.legL; bridgeParkerLegR = bPar.legR; bridgeParkerArmL = bPar.armL; bridgeParkerArmR = bPar.armR;

  const bBre = makeBridgeSeatedCrew(8.4, 5.4, 0.22, 0x4d6072, 0x265c8a, 0xc9a88e, 0x2b221c, (g) => {
    const capMat = new THREE.MeshStandardMaterial({ color: 0xa82820, roughness: 0.72 });
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), capMat);
    cap.position.set(0, 1.55, 0.02); g.add(cap);
    const brim = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.018, 0.11), capMat);
    brim.position.set(0, 1.555, 0.13); g.add(brim);
  });
  bridgeBrettGroup = bBre.grp; bridgeBrettLegL = bBre.legL; bridgeBrettLegR = bBre.legR; bridgeBrettArmL = bBre.armL; bridgeBrettArmR = bBre.armR;

  // Overhead Bridge ceiling vent & full-grown Xenomorph ambush rig
  const brVentMat = new THREE.MeshStandardMaterial({ color: 0x182028, metalness: 0.72, roughness: 0.42 });
  box(0.95, 0.08, 0.95, 13.15, y0 + 3.36, 2.5, brVentMat, true);
  bridgeXenoRig = createAlienRig();
  bridgeXenoRig.root.position.set(13.15, y0 + 3.6, 2.5);
  bridgeXenoRig.root.rotation.y = Math.PI / 2;
  bridgeXenoRig.root.visible = false;
  addObj(bridgeXenoRig.root);

  // Jonesy the cat for the Bridge motion-tracker fake-out
  bridgeJonesyGroup = new THREE.Group();
  bridgeJonesyGroup.position.set(6.8, y0, -0.4);
  bridgeJonesyGroup.visible = false;
  addObj(bridgeJonesyGroup);
  const bjCatMat = new THREE.MeshStandardMaterial({ color: 0xd96b27, roughness: 0.72 });
  const bjEyeMat = new THREE.MeshBasicMaterial({ color: 0x8eff4a });
  const bjBody = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), bjCatMat);
  bjBody.scale.set(0.85, 0.75, 1.45); bjBody.position.set(0, 0.14, 0.02); bridgeJonesyGroup.add(bjBody);
  const bjHead = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), bjCatMat);
  bjHead.position.set(0, 0.24, -0.14); bridgeJonesyGroup.add(bjHead);
  for (const ex of [-0.042, 0.042]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.05, 4), bjCatMat);
    ear.position.set(ex, 0.31, -0.13); bridgeJonesyGroup.add(ear);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 6), bjEyeMat);
    eye.position.set(ex * 0.65, 0.25, -0.205); bridgeJonesyGroup.add(eye);
  }
  for (const [lx, lz] of [[-0.05, -0.09], [0.05, -0.09], [-0.05, 0.11], [0.05, 0.11]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.015, 0.12, 6), bjCatMat);
    leg.position.set(lx, 0.06, lz); bridgeJonesyGroup.add(leg);
  }
  bridgeJonesyTail = new THREE.Group();
  bridgeJonesyTail.position.set(0, 0.16, 0.16);
  const bjTailMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.16, 4, 6), bjCatMat);
  bjTailMesh.rotation.x = -Math.PI / 4; bjTailMesh.position.set(0, 0.08, 0.06);
  bridgeJonesyTail.add(bjTailMesh);
  bridgeJonesyGroup.add(bridgeJonesyTail);

  // Loose Baby Xenomorph (chestburster) that drops from the Bridge ceiling & latches onto your face
  bridgeBaby = new THREE.Group();
  const bbSkin = new THREE.MeshStandardMaterial({ color: 0xc8b496, roughness: 0.36, metalness: 0.12, emissive: 0x261a10, emissiveIntensity: 0.28 });
  const bbTeeth = new THREE.MeshStandardMaterial({ color: 0xe8e4d8, roughness: 0.25, metalness: 0.3 });
  bridgeBaby.add(capsuleMesh(v3(0, 0.06, 0.48), v3(0.05, 0.14, 0.22), 0.045, bbSkin));
  bridgeBaby.add(capsuleMesh(v3(0.05, 0.14, 0.22), v3(0, 0.42, 0.02), 0.06, bbSkin));
  bridgeBaby.add(capsuleMesh(v3(0, 0.42, 0.02), v3(0, 0.72, -0.06), 0.072, bbSkin));
  const bbHead = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 12), bbSkin);
  bbHead.scale.set(0.68, 0.78, 1.75);
  bbHead.position.set(0, 0.78, -0.14);
  bbHead.rotation.x = 0.22;
  bridgeBaby.add(bbHead);
  for (let i = 0; i < 5; i++) {
    const sy = 0.63 - i * 0.055;
    const sz = -0.02 + i * 0.02;
    for (const sd of [-1, 1]) {
      const el = v3(sd * (0.14 + i * 0.015), sy - 0.04, sz - 0.10);
      const tp = v3(sd * (0.095 + i * 0.012), sy - 0.14, sz - 0.20);
      bridgeBaby.add(capsuleMesh(v3(sd * 0.07, sy, sz), el, 0.017, bbSkin));
      bridgeBaby.add(capsuleMesh(el, tp, 0.013, bbSkin));
    }
  }
  for (let i = 0; i < 5; i++) {
    const t = new THREE.Mesh(new THREE.ConeGeometry(0.008, 0.032, 4), bbTeeth);
    t.position.set((i - 2) * 0.018, 0.72, -0.27);
    t.rotation.x = Math.PI * 0.85;
    bridgeBaby.add(t);
  }
  bridgeBaby.position.set(10.95, y0 + 4.1, 2.5);
  bridgeBaby.visible = false;
  addObj(bridgeBaby);

  // Green alien slobber dripping from ceiling above Dallas before the attack
  const slobberMat = new THREE.MeshStandardMaterial({ color: 0x58ff6a, emissive: 0x24b836, emissiveIntensity: 0.75, transparent: true, opacity: 0.82, roughness: 0.15 });
  const slobberPuddle = new THREE.Mesh(new THREE.CircleGeometry(0.16, 16), slobberMat);
  slobberPuddle.rotation.x = -Math.PI / 2;
  slobberPuddle.position.set(10.95, y0 + 0.014, 2.5);
  addObj(slobberPuddle);
  for (let i = 0; i < 3; i++) {
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), slobberMat);
    drop.scale.set(0.65, 2.2, 0.65);
    drop.position.set(10.95 + (i - 1) * 0.05, y0 + 3.65, 2.5 + (i % 2 ? 0.04 : -0.03));
    addObj(drop);
    bridgeSlobberDrops.push({ mesh: drop, topY: y0 + 3.65, botY: y0 + 0.02, phase: i * 0.33 });
  }
}

function buildLv426() {
  const airWall = new THREE.MeshStandardMaterial({ color: 0x3a4046, roughness: 0.65, metalness: 0.35 });
  const airDark = new THREE.MeshStandardMaterial({ color: 0x22262b, roughness: 0.55, metalness: 0.5 });
  const airFloor = new THREE.MeshStandardMaterial({ color: 0x2a2f34, roughness: 0.72, metalness: 0.38 });
  const hazardMat = new THREE.MeshStandardMaterial({ color: 0xd99b26, roughness: 0.5, metalness: 0.2 });
  const doorMat = new THREE.MeshStandardMaterial({ color: 0x454e56, roughness: 0.42, metalness: 0.65 });

  // MAIN AIRLOCK sign on east wall of Hypersleep Bay
  const airSignTex = makeCanvas(256, 64, (g, w, h) => {
    g.fillStyle = '#120a04';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ff9a3a';
    g.lineWidth = 4;
    g.strokeRect(3, 3, w - 6, h - 6);
    g.fillStyle = '#ffd69a';
    g.font = '700 32px ui-monospace, monospace';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('MAIN AIRLOCK', w / 2, h / 2);
  });
  const airSign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.4, 0.34),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xff9a3a, emissiveMap: airSignTex, emissiveIntensity: 1.3 })
  );
  airSign.position.set(6.18, 2.58, 23.8);
  airSign.rotation.y = -Math.PI / 2;
  addObj(airSign);

  // Inner Airlock Door (between Hypersleep x=6.2 and Airlock x=6.36)
  lvInnerDoorMesh = box(0.12, 2.34, 1.8, 6.28, 1.17, 23.8, doorMat, true);
  lvInnerDoorMesh.userData.kind = 'lvInnerDoor';
  interactables.push(lvInnerDoorMesh);
  dressNostromoDoor(lvInnerDoorMesh, 1.8, 2.34, 0.12, { axis: 'x', icons: ['hazard', 'pressurized', 'airlock'], led: 'amber' });

  // Main Airlock Chamber (x in [6.36, 12.2], z in [21.2, 26.4], h = 3.2)
  const axMid = 9.28, axLen = 5.84, azMid = 23.8, azLen = 5.2, aH = 3.2;
  box(axLen, 0.2, azLen, axMid, -0.1, azMid, airFloor, false);
  box(axLen, 0.16, azLen, axMid, aH + 0.08, azMid, airDark, false);
  box(axLen, aH, 0.16, axMid, aH / 2, 21.12, airWall, false);
  box(axLen, aH, 0.16, axMid, aH / 2, 26.48, airWall, false);
  // East bulkhead with outer hatchway cutout (z in [22.8, 24.8], y in [0, 2.4]) and reinforced window (z in [21.6, 22.6], y in [1.1, 2.25])
  box(0.18, 1.1, 1.6, 12.28, 0.55, 22.0, airWall, false);
  box(0.18, aH - 2.25, 1.6, 12.28, 2.25 + (aH - 2.25) / 2, 22.0, airWall, false);
  box(0.18, 1.15, 0.4, 12.28, 1.675, 21.4, airWall, false);
  box(0.18, 1.15, 0.2, 12.28, 1.675, 22.7, airWall, false);
  // Window frame & glass pane next to the ramp
  box(0.22, 0.06, 1.04, 12.28, 1.11, 22.1, airDark, false);
  box(0.22, 0.06, 1.04, 12.28, 2.24, 22.1, airDark, false);
  box(0.22, 1.15, 0.06, 12.28, 1.675, 21.61, airDark, false);
  box(0.22, 1.15, 0.06, 12.28, 1.675, 22.59, airDark, false);
  const airWinGlass = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 1.10, 0.96),
    new THREE.MeshStandardMaterial({ color: 0x88ccee, transparent: true, opacity: 0.26, roughness: 0.1, metalness: 0.45 })
  );
  airWinGlass.position.set(12.28, 1.675, 22.1);
  addObj(airWinGlass);
  const ashWinLight = new THREE.PointLight(0xddeeff, 1.15, 4.5, 1.5);
  ashWinLight.position.set(11.7, 2.12, 22.1);
  addObj(ashWinLight);
  box(0.18, aH, 1.6, 12.28, aH / 2, 25.6, airWall, false);
  box(0.18, aH - 2.4, 2.0, 12.28, 2.4 + (aH - 2.4) / 2, 23.8, airWall, false);
  // Hazard floor trim
  box(0.14, 0.02, 1.8, 6.45, 0.01, 23.8, hazardMat, false);
  box(0.14, 0.02, 2.0, 12.12, 0.01, 23.8, hazardMat, false);

  const airLight = new THREE.PointLight(0xdce8f2, 1.45, 11, 1.5);
  airLight.position.set(9.2, 2.9, 23.8);
  addObj(airLight);
  lvStrobeLight = new THREE.PointLight(0xff8822, 0, 10, 1.6);
  lvStrobeLight.position.set(11.8, 2.85, 23.8);
  addObj(lvStrobeLight);

  // Suit Racks along North Wall (interactive spare Weyland-Yutani pressure suit at x=7.8, z=25.95)
  const suitRackMat = new THREE.MeshStandardMaterial({ color: 0x525a62, metalness: 0.6, roughness: 0.4 });
  const spareSuitMat = new THREE.MeshStandardMaterial({ color: 0x9aa298, roughness: 0.72, metalness: 0.12 });
  const visorMat = new THREE.MeshStandardMaterial({ color: 0x88d4ff, roughness: 0.15, metalness: 0.55, transparent: true, opacity: 0.72 });
  for (const sx of [7.8, 9.0, 10.2]) {
    box(0.88, 2.25, 0.45, sx, 1.125, 26.18, airDark, false);
    box(0.76, 0.05, 0.36, sx, 1.95, 26.12, suitRackMat, false);
  }
  const spareSuitGrp = new THREE.Group();
  spareSuitGrp.position.set(7.8, 0, 26.05);
  spareSuitGrp.add(capsuleMesh(v3(-0.1, 0.88, 0), v3(-0.1, 0.12, 0), 0.09, spareSuitMat));
  spareSuitGrp.add(capsuleMesh(v3(0.1, 0.88, 0), v3(0.1, 0.12, 0), 0.09, spareSuitMat));
  const sTorso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.58, 0.24), spareSuitMat);
  sTorso.position.set(0, 1.25, 0);
  spareSuitGrp.add(sTorso);
  const sHelm = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 12), spareSuitMat);
  sHelm.position.set(0, 1.72, 0);
  spareSuitGrp.add(sHelm);
  const sVisor = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10, 0, Math.PI, 0, Math.PI), visorMat);
  sVisor.position.set(0, 1.72, -0.04);
  sVisor.rotation.y = Math.PI;
  spareSuitGrp.add(sVisor);
  addObj(spareSuitGrp);

  const suitHit = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.2, 0.65), new THREE.MeshBasicMaterial({ visible: false }));
  suitHit.position.set(7.8, 1.1, 26.05);
  suitHit.layers.set(1);
  suitHit.userData.kind = 'lvSuitRack';
  addObj(suitHit);
  interactables.push(suitHit);

  // Airlock Control Console (near inner entry door, South wall x=7.45, z=21.65)
  box(0.75, 1.05, 0.55, 7.45, 0.525, 21.65, airDark, false);
  const conTex = makeCanvas(192, 128, (g, w, h) => {
    g.fillStyle = '#07141a';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#4ef0ff';
    g.lineWidth = 3;
    g.strokeRect(4, 4, w - 8, h - 8);
    g.fillStyle = '#4ef0ff';
    g.font = '700 18px ui-monospace, monospace';
    g.fillText('AIRLOCK CTRL', 16, 36);
    g.fillStyle = '#ff9a3a';
    g.font = '600 14px ui-monospace, monospace';
    g.fillText('LV-426 EXT', 16, 66);
    g.fillText('[E] CYCLE', 16, 94);
  });
  const conScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.55, 0.36),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: conTex, emissiveIntensity: 1.15 })
  );
  conScreen.position.set(7.45, 1.24, 21.75);
  conScreen.rotation.x = -0.35;
  conScreen.rotation.y = 0;
  addObj(conScreen);
  const conHit = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.6, 0.8), new THREE.MeshBasicMaterial({ visible: false }));
  conHit.position.set(7.45, 0.9, 21.7);
  conHit.layers.set(1);
  conHit.userData.kind = 'lvConsole';
  addObj(conHit);
  interactables.push(conHit);

  // Ash's Quarantine Override Console (x=11.35, z=22.1)
  box(0.75, 1.05, 0.55, 11.35, 0.525, 22.1, airDark, false);
  const ashConTex = makeCanvas(192, 128, (g, w, h) => {
    g.fillStyle = '#180908';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ff5a3a';
    g.lineWidth = 3;
    g.strokeRect(4, 4, w - 8, h - 8);
    g.fillStyle = '#ff8a6a';
    g.font = '700 16px ui-monospace, monospace';
    g.fillText('QUARANTINE', 16, 40);
    g.fillText('OVERRIDE', 16, 68);
  });
  const ashScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.55, 0.36),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: ashConTex, emissiveIntensity: 1.05 })
  );
  ashScreen.position.set(11.35, 1.24, 22.2);
  ashScreen.rotation.x = -0.35;
  addObj(ashScreen);

  // Outer Airlock Hatch (x=12.28, z=23.8)
  lvOuterDoorMesh = box(0.16, 2.4, 2.0, 12.28, 1.2, 23.8, doorMat, true);
  lvOuterDoorMesh.userData.kind = 'lvOuterDoor';
  interactables.push(lvOuterDoorMesh);
  dressNostromoDoor(lvOuterDoorMesh, 2.0, 2.4, 0.16, { axis: 'x', icons: ['hazard', 'airlock'], led: 'amber' });

  // Lowering Gangway Ramp pivoted at (12.28, 0.0, 23.8)
  lvRampGroup = new THREE.Group();
  lvRampGroup.position.set(12.28, 0.0, 23.8);
  const rampDeck = new THREE.Mesh(new THREE.BoxGeometry(4.45, 0.12, 2.0), airFloor);
  rampDeck.position.set(2.22, -0.06, 0);
  lvRampGroup.add(rampDeck);
  const railL = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.06, 0.06), hazardMat);
  railL.position.set(2.2, 0.85, -0.95);
  lvRampGroup.add(railL);
  const railR = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.06, 0.06), hazardMat);
  railR.position.set(2.2, 0.85, 0.95);
  lvRampGroup.add(railR);
  for (const px of [0.3, 2.2, 4.1]) {
    for (const pz of [-0.95, 0.95]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.85, 0.06), airDark);
      post.position.set(px, 0.425, pz);
      lvRampGroup.add(post);
    }
  }
  lvRampGroup.rotation.z = 1.42; // stowed upright until airlock cycles
  addObj(lvRampGroup);

  // Suited Crew Builder
  function makeSuitedCrew(x, y, z, rotY, suitHex, trimHex) {
    const grp = new THREE.Group();
    const sMat = new THREE.MeshStandardMaterial({ color: suitHex, roughness: 0.72, metalness: 0.14 });
    const tMat = new THREE.MeshStandardMaterial({ color: trimHex, roughness: 0.55, metalness: 0.3 });
    const bootMat = new THREE.MeshStandardMaterial({ color: 0x222528, roughness: 0.8 });
    const glowBoxMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff0cc, emissiveIntensity: 1.5 });
    const legL = new THREE.Group(); legL.position.set(-0.11, 0.82, 0);
    legL.add(capsuleMesh(v3(0, 0, 0), v3(0, -0.44, 0), 0.095, sMat));
    legL.add(capsuleMesh(v3(0, -0.44, 0), v3(0, -0.80, -0.02), 0.088, bootMat));
    grp.add(legL);
    const legR = new THREE.Group(); legR.position.set(0.11, 0.82, 0);
    legR.add(capsuleMesh(v3(0, 0, 0), v3(0, -0.44, 0), 0.095, sMat));
    legR.add(capsuleMesh(v3(0, -0.44, 0), v3(0, -0.80, -0.02), 0.088, bootMat));
    grp.add(legR);
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.58, 0.28), sMat);
    torso.position.set(0, 1.15, 0);
    grp.add(torso);
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.46, 0.16), tMat);
    pack.position.set(0, 1.18, 0.20);
    grp.add(pack);
    const chestLamp = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.07, 0.05), glowBoxMat);
    chestLamp.position.set(0, 1.32, -0.15);
    grp.add(chestLamp);
    const armL = new THREE.Group(); armL.position.set(-0.26, 1.36, 0);
    armL.add(capsuleMesh(v3(0, 0, 0), v3(-0.04, -0.44, -0.06), 0.072, sMat));
    grp.add(armL);
    const armR = new THREE.Group(); armR.position.set(0.26, 1.36, 0);
    armR.add(capsuleMesh(v3(0, 0, 0), v3(0.04, -0.44, -0.06), 0.072, sMat));
    grp.add(armR);
    const head = new THREE.Group(); head.position.set(0, 1.62, 0);
    const helm = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 14), sMat);
    head.add(helm);
    const vis = new THREE.Mesh(new THREE.SphereGeometry(0.165, 14, 12), visorMat);
    vis.position.set(0, 0.01, -0.05);
    head.add(vis);
    grp.add(head);
    grp.position.set(x, y, z);
    grp.rotation.y = rotY;
    addObj(grp);
    return { grp, legL, legR, armL, armR, head };
  }

  lvDallas = makeSuitedCrew(9.8, 0, 23.0, -Math.PI / 2, 0x9fa69b, 0x485046);
  lvKane = makeSuitedCrew(10.6, 0, 23.9, -Math.PI / 2, 0x8b927f, 0x3f4638);
  lvLambert = makeSuitedCrew(9.7, 0, 24.7, -Math.PI / 2, 0x7e8890, 0x3b444c);

  // Ash (in white Nostromo science uniform, hidden until return/quarantine)
  const ashSkin = new THREE.MeshStandardMaterial({ color: 0xdcb49a, roughness: 0.6 });
  const ashSuit = new THREE.MeshStandardMaterial({ color: 0xe6e8ea, roughness: 0.65 });
  const ashHair = new THREE.MeshStandardMaterial({ color: 0x3a2e26, roughness: 0.85 });
  const ashGrp = new THREE.Group();
  const aLegL = new THREE.Group(); aLegL.position.set(-0.09, 0.82, 0);
  aLegL.add(capsuleMesh(v3(0, 0, 0), v3(0, -0.80, 0), 0.068, ashSuit));
  ashGrp.add(aLegL);
  const aLegR = new THREE.Group(); aLegR.position.set(0.09, 0.82, 0);
  aLegR.add(capsuleMesh(v3(0, 0, 0), v3(0, -0.80, 0), 0.068, ashSuit));
  ashGrp.add(aLegR);
  const aTorso = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.56, 0.22), ashSuit);
  aTorso.position.set(0, 1.12, 0);
  ashGrp.add(aTorso);
  const aArmL = new THREE.Group(); aArmL.position.set(-0.22, 1.34, 0);
  aArmL.add(capsuleMesh(v3(0, 0, 0), v3(-0.03, -0.44, -0.04), 0.052, ashSuit));
  ashGrp.add(aArmL);
  const aArmR = new THREE.Group(); aArmR.position.set(0.22, 1.34, 0);
  aArmR.add(capsuleMesh(v3(0, 0, 0), v3(0.03, -0.44, -0.04), 0.052, ashSuit));
  ashGrp.add(aArmR);
  const aHead = new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 12), ashSkin);
  aHead.position.set(0, 1.56, 0);
  ashGrp.add(aHead);
  const aHair = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), ashHair);
  aHair.position.set(0, 1.58, 0.01);
  ashGrp.add(aHair);
  ashGrp.position.set(10.6, 0, 22.1);
  ashGrp.rotation.y = Math.PI;
  ashGrp.visible = false;
  addObj(ashGrp);
  lvAsh = { grp: ashGrp, legL: aLegL, legR: aLegR, armL: aArmL, armR: aArmR };

  // LV-426 Exterior Rocky Surface (x in [16.5, 42.0], z in [14.0, 34.0], y = -1.2)
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x1c2026, roughness: 0.95, metalness: 0.05 });
  const rockDark = new THREE.MeshStandardMaterial({ color: 0x11151b, roughness: 0.96, metalness: 0.04 });
  const skyMat = new THREE.MeshBasicMaterial({ color: 0x0b121c, side: THREE.BackSide });
  box(28.0, 0.4, 22.0, 29.0, -1.4, 24.0, rockMat, false);
  const skyDome = new THREE.Mesh(new THREE.BoxGeometry(34, 18, 26), skyMat);
  skyDome.position.set(27.5, 6.5, 24.0);
  addObj(skyDome);

  // Nostromo Landing Strut near ramp
  const strutMat = new THREE.MeshStandardMaterial({ color: 0x3e444a, roughness: 0.55, metalness: 0.65 });
  const padFoot = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.45, 0.45, 8), strutMat);
  padFoot.position.set(18.0, -0.98, 17.5);
  addObj(padFoot);
  addObj(capsuleMesh(v3(18.0, -0.8, 17.5), v3(15.2, 5.2, 18.2), 0.38, strutMat));
  addObj(capsuleMesh(v3(18.0, -0.8, 17.5), v3(18.6, 4.8, 15.8), 0.22, airDark));
  const hullBelly = new THREE.Mesh(new THREE.BoxGeometry(8.5, 2.2, 16.0), strutMat);
  hullBelly.position.set(14.5, 6.2, 23.8);
  addObj(hullBelly);
  const strutFlood = new THREE.PointLight(0x9ab8d8, 2.2, 24, 1.3);
  strutFlood.position.set(15.5, 2.6, 23.8);
  addObj(strutFlood);
  const surfaceLight = new THREE.PointLight(0x46688a, 1.8, 28, 1.2);
  surfaceLight.position.set(27.0, 5.0, 23.8);
  addObj(surfaceLight);

  // Craggy LV-426 Boulders
  for (const [bx, bz, sx, sy, sz] of [
    [21.5, 16.5, 2.4, 1.6, 2.0], [24.0, 31.0, 3.0, 2.0, 2.4], [28.5, 16.0, 2.8, 1.9, 2.2],
    [31.0, 31.8, 3.2, 2.2, 2.5], [38.5, 18.5, 3.4, 2.8, 3.0], [39.0, 29.0, 3.6, 2.6, 3.2],
    [39.5, 23.8, 2.8, 3.4, 5.2]
  ]) {
    const b = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75, 0), rockDark);
    b.position.set(bx, -1.2 + sy * 0.35, bz);
    b.scale.set(sx, sy, sz);
    b.rotation.set(bx * 0.3, bz * 0.5, 0.2);
    addObj(b);
  }

  // Blue Laser Mist Plane over the Egg Pit
  const mistMat = new THREE.MeshBasicMaterial({
    color: 0x3898ff, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false
  });
  const mistPlane = new THREE.Mesh(new THREE.PlaneGeometry(9.0, 9.0), mistMat);
  mistPlane.rotation.x = -Math.PI / 2;
  mistPlane.position.set(34.5, -0.42, 23.8);
  addObj(mistPlane);

  // Surrounding Ovomorph Eggs
  const eggMat = new THREE.MeshStandardMaterial({ color: 0x3f4a36, roughness: 0.65, metalness: 0.08 });
  const eggCoreMat = new THREE.MeshStandardMaterial({ color: 0x5c2222, emissive: 0x224428, emissiveIntensity: 0.55, roughness: 0.4 });
  function makeStaticEgg(ex, ez, sc) {
    const eg = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), eggMat);
    body.scale.set(1.0, 1.45, 1.0);
    body.position.y = 0.42;
    eg.add(body);
    eg.position.set(ex, -1.2, ez);
    eg.scale.setScalar(sc);
    addObj(eg);
  }
  for (const [ex, ez, sc] of [[33.4, 21.8, 0.9], [35.8, 22.1, 1.05], [36.2, 25.4, 0.95], [33.6, 25.9, 1.0], [35.3, 24.0, 0.85]]) {
    makeStaticEgg(ex, ez, sc);
  }

  // Hero Egg (34.5, -1.2, 23.8) with 4 articulated petals
  lvHeroEgg = new THREE.Group();
  lvHeroEgg.position.set(34.5, -1.2, 23.8);
  const heroBase = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 12, 0, Math.PI * 2, Math.PI * 0.35, Math.PI * 0.65), eggMat);
  heroBase.scale.set(1.0, 1.35, 1.0);
  heroBase.position.y = 0.42;
  lvHeroEgg.add(heroBase);
  const heroCore = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), eggCoreMat);
  heroCore.position.y = 0.52;
  lvHeroEgg.add(heroCore);
  lvEggPetals = [];
  for (let p = 0; p < 4; p++) {
    const a = (p / 4) * Math.PI * 2;
    const piv = new THREE.Group();
    piv.position.set(Math.cos(a) * 0.22, 0.68, Math.sin(a) * 0.22);
    piv.rotation.y = -a;
    const petal = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 6), eggMat);
    petal.position.set(-0.08, 0.14, 0);
    petal.rotation.z = 0.42;
    piv.add(petal);
    lvHeroEgg.add(piv);
    lvEggPetals.push(piv);
  }
  lvEggGlow = new THREE.PointLight(0x4effa8, 0.4, 6.5, 1.5);
  lvEggGlow.position.set(0, 0.85, 0);
  lvHeroEgg.add(lvEggGlow);
  addObj(lvHeroEgg);

  // LV-426 Facehugger (emerges from Hero Egg onto Kane)
  lvFacehugger = new THREE.Group();
  const fhMat = new THREE.MeshStandardMaterial({ color: 0xc8b496, roughness: 0.48 });
  const fhBody = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), fhMat);
  fhBody.scale.set(1.0, 0.52, 1.35);
  lvFacehugger.add(fhBody);
  lvFhLegs = [];
  for (let l = 0; l < 8; l++) {
    const a = (l / 8) * Math.PI * 2;
    const legPiv = new THREE.Group();
    legPiv.position.set(Math.cos(a) * 0.08, 0, Math.sin(a) * 0.08);
    legPiv.rotation.y = -a;
    legPiv.add(capsuleMesh(v3(0, 0, 0), v3(0.14, -0.09, 0), 0.015, fhMat));
    lvFacehugger.add(legPiv);
    lvFhLegs.push(legPiv);
  }
  lvFacehugger.add(capsuleMesh(v3(0, 0, -0.12), v3(0, 0.05, -0.44), 0.02, fhMat));
  lvFacehugger.position.set(34.5, -0.65, 23.8);
  lvFacehugger.visible = false;
  addObj(lvFacehugger);

  // Drifting LV-426 Dust Motes
  const dustMat = new THREE.MeshBasicMaterial({ color: 0x7d94ad, transparent: true, opacity: 0.38 });
  const dustGeo = new THREE.SphereGeometry(0.035, 5, 4);
  for (let i = 0; i < 35; i++) {
    const m = new THREE.Mesh(dustGeo, dustMat);
    const x0 = 17.0 + Math.random() * 22.0;
    const y0 = -1.0 + Math.random() * 3.4;
    const z0 = 16.0 + Math.random() * 16.0;
    m.position.set(x0, y0, z0);
    addObj(m);
    lvDust.push({ mesh: m, x0, y0, z0, speed: 0.8 + Math.random() * 1.4, phase: Math.random() * 6.28 });
  }
}

function buildMessHall(y0) {
  const mhH = 4.2;
  const mhWall = new THREE.MeshStandardMaterial({ color: 0xe6e1d5, roughness: 0.45, metalness: 0.12 });
  const mhCeil = repeatedMat(sharedCeilTex, 6, 10, 0.85, 0.08);
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x262c34, metalness: 0.6, roughness: 0.4 });
  const whitePlastic = new THREE.MeshStandardMaterial({ color: 0xf0ede6, roughness: 0.32, metalness: 0.08 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xc2cbd2, metalness: 0.88, roughness: 0.18 });
  const bloodMat = new THREE.MeshStandardMaterial({ color: 0x6e0808, emissive: 0x240202, roughness: 0.25 });

  // Level 1 Mess Hall enclosure: x in [-4.8, 4.8], z in [0, Z_BACK]
  const mhFloor = repeatedMat(sharedFloorTex, 6, 10, 0.72, 0.16);
  box(9.6, 0.2, Z_BACK, 0, y0 - 0.1, Z_BACK / 2, mhFloor, false);
  box(9.6, 0.18, Z_BACK, 0, y0 + mhH + 0.09, Z_BACK / 2, mhCeil, false);
  box(0.18, mhH, Z_BACK, -4.89, y0 + mhH / 2, Z_BACK / 2, mhWall, false);
  box(0.18, mhH, Z_BACK, 4.89, y0 + mhH / 2, Z_BACK / 2, mhWall, false);

  // Warm overhead dining light + corridor lights
  const mhLight = new THREE.PointLight(0xfff2dc, 2.2, 15, 1.5);
  mhLight.position.set(0, y0 + mhH - 0.45, 8.65);
  addObj(mhLight);
  for (const lz of [4.2, 13.0]) {
    const l = new THREE.PointLight(0xffe8c8, 1.15, 12, 1.6);
    l.position.set(0, y0 + mhH - 0.45, lz);
    addObj(l);
  }

  // Boxy hanging overhead lighting canopy & ventilation console directly above the dining table
  const canopyY = y0 + 2.95;
  for (const rx of [-1.25, 1.25]) {
    for (const rz of [8.2, 9.1]) {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, mhH - 2.95, 8), chromeMat);
      rod.position.set(rx, y0 + 2.95 + (mhH - 2.95) / 2, rz); addObj(rod);
    }
  }
  box(2.85, 0.36, 1.15, 0, canopyY + 0.18, 8.65, whitePlastic, true);
  box(2.65, 0.16, 0.95, 0, canopyY + 0.42, 8.65, trimMat, false);
  for (let vx = -1.0; vx <= 1.0; vx += 0.4) {
    box(0.18, 0.08, 1.18, vx, canopyY + 0.22, 8.65, trimMat, false);
  }
  for (const lx of [-0.65, 0.65]) {
    const diff = new THREE.Mesh(
      new THREE.BoxGeometry(1.05, 0.04, 0.78),
      new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0xfff0d4, emissiveIntensity: 1.2 })
    );
    diff.position.set(lx, canopyY - 0.01, 8.65); addObj(diff);
  }

  // Long white Nostromo dining table (x in [-1.5, 1.5], z in [8.0, 9.3])
  box(3.0, 0.08, 1.3, 0, y0 + 0.76, 8.65, whitePlastic, true);
  for (const lx of [-1.2, 1.2]) {
    box(0.12, 0.74, 0.9, lx, y0 + 0.37, 8.65, chromeMat, true);
  }

  // Industrial utilitarian mess hall chairs (gunmetal gray, dark olive, brushed steel)
  const chairGunmetalMat = new THREE.MeshStandardMaterial({ color: 0x3e444a, roughness: 0.62, metalness: 0.45 });
  const chairOliveMat = new THREE.MeshStandardMaterial({ color: 0x464e3e, roughness: 0.72, metalness: 0.14 });
  const chairBrushedSteelMat = new THREE.MeshStandardMaterial({ color: 0x828b92, roughness: 0.38, metalness: 0.78 });
  function makeMessChair(cx, cz, rotY) {
    const cg = new THREE.Group();
    cg.rotation.order = 'YXZ';
    cg.position.set(cx, y0, cz);
    cg.rotation.y = rotY;
    addObj(cg);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.44), chairGunmetalMat);
    seat.position.set(0, 0.44, 0); seat.castShadow = true; cg.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.44, 0.06), chairOliveMat);
    back.position.set(0, 0.68, 0.19); back.castShadow = true; cg.add(back);
    for (const lx of [-0.18, 0.18]) {
      for (const lz of [-0.18, 0.18]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.44, 6), chairBrushedSteelMat);
        leg.position.set(lx, 0.22, lz); cg.add(leg);
      }
    }
    return cg;
  }
  messLambertChair = makeMessChair(1.3, 9.7, 0);
  messDallasChair = makeMessChair(-0.8, 9.7, 0);
  messParkerChair = makeMessChair(-0.8, 7.6, Math.PI);
  messKaneChair = makeMessChair(0.8, 7.6, Math.PI);
  messBrettChair = makeMessChair(-1.95, 8.65, -Math.PI / 2);
  messAshChair = makeMessChair(1.95, 8.65, Math.PI / 2);

  // Dead body of Executive Officer Kane on the Mess Hall floor near the fallen chair (revealed after chestburster)
  kaneGroup = new THREE.Group();
  kaneGroup.position.set(1.15, y0, 6.65);
  kaneGroup.rotation.y = -0.35;
  kaneGroup.visible = false;
  addObj(kaneGroup);
  const kSuitMat = new THREE.MeshStandardMaterial({ color: 0xdcd6c8, roughness: 0.68, metalness: 0.08 });
  const kSkinMat = new THREE.MeshStandardMaterial({ color: 0xcfc4b6, roughness: 0.55 });
  const kHairMat = new THREE.MeshStandardMaterial({ color: 0x3b2d22, roughness: 0.8 });
  const kBootMat = new THREE.MeshStandardMaterial({ color: 0x1a1d22, roughness: 0.55 });
  const kTorso = capsuleMesh(v3(0, 0.13, -0.26), v3(0, 0.12, 0.24), 0.15, kSuitMat);
  kTorso.scale.set(1.25, 0.72, 1.0);
  kaneGroup.add(kTorso);
  const kHead = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), kSkinMat);
  kHead.position.set(0, 0.14, -0.44);
  kaneGroup.add(kHead);
  const kHair = new THREE.Mesh(new THREE.SphereGeometry(0.118, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), kHairMat);
  kHair.position.set(0, 0.155, -0.45);
  kHair.rotation.x = -0.35;
  kaneGroup.add(kHair);
  kaneGroup.add(capsuleMesh(v3(-0.22, 0.11, -0.24), v3(-0.46, 0.07, 0.02), 0.055, kSuitMat));
  kaneGroup.add(capsuleMesh(v3(0.22, 0.11, -0.24), v3(0.42, 0.07, 0.08), 0.055, kSuitMat));
  kaneGroup.add(capsuleMesh(v3(-0.11, 0.10, 0.28), v3(-0.18, 0.08, 0.76), 0.075, kSuitMat));
  kaneGroup.add(capsuleMesh(v3(-0.18, 0.08, 0.76), v3(-0.22, 0.07, 1.12), 0.06, kBootMat));
  kaneGroup.add(capsuleMesh(v3(0.11, 0.10, 0.28), v3(0.18, 0.08, 0.74), 0.075, kSuitMat));
  kaneGroup.add(capsuleMesh(v3(0.18, 0.08, 0.74), v3(0.24, 0.07, 1.10), 0.06, kBootMat));
  const kHole = new THREE.Mesh(new THREE.CircleGeometry(0.105, 14), new THREE.MeshBasicMaterial({ color: 0x090101 }));
  kHole.rotation.x = -Math.PI / 2;
  kHole.position.set(0, 0.24, -0.04);
  kaneGroup.add(kHole);
  const kGoreRim = new THREE.Mesh(new THREE.RingGeometry(0.095, 0.165, 16), bloodMat);
  kGoreRim.rotation.x = -Math.PI / 2;
  kGoreRim.position.set(0, 0.242, -0.04);
  kaneGroup.add(kGoreRim);
  const kPool = new THREE.Mesh(new THREE.CircleGeometry(0.55, 18), bloodMat);
  kPool.rotation.x = -Math.PI / 2;
  kPool.position.set(0, 0.015, -0.02);
  kaneGroup.add(kPool);
  const kaneHit = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.9, 1.8), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
  kaneHit.position.set(0, 0.4, 0.1);
  kaneHit.layers.set(1);
  kaneHit.userData.kind = 'kaneBody';
  kaneGroup.add(kaneHit);
  interactables.push(kaneHit);

  // Chestburster dinner scene blood pools
  messTableBlood = new THREE.Mesh(new THREE.CircleGeometry(0.42, 18), bloodMat);
  messTableBlood.rotation.x = -Math.PI / 2;
  messTableBlood.position.set(0.8, y0 + 0.805, 8.28);
  messTableBlood.visible = false;
  addObj(messTableBlood);
  messTableBlood2 = new THREE.Mesh(new THREE.CircleGeometry(0.54, 18), bloodMat);
  messTableBlood2.rotation.x = -Math.PI / 2;
  messTableBlood2.position.set(0.25, y0 + 0.806, 8.62);
  messTableBlood2.visible = false;
  addObj(messTableBlood2);
  messFloorBlood = new THREE.Mesh(new THREE.CircleGeometry(0.52, 18), bloodMat);
  messFloorBlood.rotation.x = -Math.PI / 2;
  messFloorBlood.position.set(0.85, y0 + 0.012, 7.55);
  messFloorBlood.visible = false;
  addObj(messFloorBlood);

  // Living Kane sitting upright at the table facing the player (+Z)
  messKaneSitGroup = new THREE.Group();
  messKaneSitGroup.position.set(0.8, y0, 7.6);
  messKaneSitGroup.rotation.y = Math.PI;
  addObj(messKaneSitGroup);
  const ksTorso = capsuleMesh(v3(0, 0.56, 0.04), v3(0, 1.00, 0.02), 0.14, kSuitMat);
  ksTorso.scale.set(1.22, 1.0, 0.82); messKaneSitGroup.add(ksTorso);
  const ksHead = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), kSkinMat);
  ksHead.position.set(0, 1.18, 0.0); messKaneSitGroup.add(ksHead);
  const ksHair = new THREE.Mesh(new THREE.SphereGeometry(0.118, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), kHairMat);
  ksHair.position.set(0, 1.20, 0.01); ksHair.rotation.x = 0.25; messKaneSitGroup.add(ksHair);
  messKaneSitGroup.add(capsuleMesh(v3(-0.20, 0.96, 0.02), v3(-0.18, 0.82, -0.34), 0.05, kSuitMat));
  messKaneSitGroup.add(capsuleMesh(v3(0.20, 0.96, 0.02), v3(0.18, 0.82, -0.34), 0.05, kSuitMat));
  messKaneSitGroup.add(capsuleMesh(v3(-0.10, 0.48, -0.02), v3(-0.12, 0.46, -0.36), 0.072, kSuitMat));
  messKaneSitGroup.add(capsuleMesh(v3(-0.12, 0.46, -0.36), v3(-0.12, 0.06, -0.38), 0.058, kBootMat));
  messKaneSitGroup.add(capsuleMesh(v3(0.10, 0.48, -0.02), v3(0.12, 0.46, -0.36), 0.072, kSuitMat));
  messKaneSitGroup.add(capsuleMesh(v3(0.12, 0.46, -0.36), v3(0.12, 0.06, -0.38), 0.058, kBootMat));

  // Helper to build articulated seated crew members who can stand and run out the EXIT door
  function makeSeatedCrew(x, z, rotY, suitCol, torsoCol, skinCol, hairCol, extraFn) {
    const grp = new THREE.Group();
    grp.position.set(x, y0 - 0.36, z);
    grp.rotation.y = rotY;
    addObj(grp);
    const sMat = new THREE.MeshStandardMaterial({ color: suitCol, roughness: 0.72, metalness: 0.08 });
    const tMat = new THREE.MeshStandardMaterial({ color: torsoCol, roughness: 0.68, metalness: 0.08 });
    const skMat = new THREE.MeshStandardMaterial({ color: skinCol, roughness: 0.56 });
    const hMat = new THREE.MeshStandardMaterial({ color: hairCol, roughness: 0.78 });
    const bMat = new THREE.MeshStandardMaterial({ color: 0x181a1e, roughness: 0.58 });
    const legL = new THREE.Group(); legL.position.set(-0.09, 0.86, 0); legL.rotation.x = Math.PI / 2;
    legL.add(capsuleMesh(v3(0, 0, 0), v3(0, -0.44, 0), 0.068, sMat));
    legL.add(capsuleMesh(v3(0, -0.44, 0), v3(0, -0.82, -0.02), 0.056, bMat));
    grp.add(legL);
    const legR = new THREE.Group(); legR.position.set(0.09, 0.86, 0); legR.rotation.x = Math.PI / 2;
    legR.add(capsuleMesh(v3(0, 0, 0), v3(0, -0.44, 0), 0.068, sMat));
    legR.add(capsuleMesh(v3(0, -0.44, 0), v3(0, -0.82, -0.02), 0.056, bMat));
    grp.add(legR);
    const torso = capsuleMesh(v3(0, 0.90, 0), v3(0, 1.38, 0), 0.14, tMat);
    torso.scale.set(1.2, 1.0, 0.82); grp.add(torso);
    const armL = new THREE.Group(); armL.position.set(-0.19, 1.36, 0);
    armL.add(capsuleMesh(v3(0, 0, 0), v3(-0.04, -0.24, -0.24), 0.05, tMat));
    grp.add(armL);
    const armR = new THREE.Group(); armR.position.set(0.19, 1.36, 0);
    armR.add(capsuleMesh(v3(0, 0, 0), v3(0.04, -0.24, -0.24), 0.05, tMat));
    grp.add(armR);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.112, 14, 12), skMat);
    head.position.set(0, 1.56, 0); grp.add(head);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.118, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), hMat);
    hair.position.set(0, 1.575, 0.01); hair.rotation.x = 0.2; grp.add(hair);
    if (extraFn) extraFn(grp, hMat);
    return { grp, legL, legR, armL, armR };
  }

  // 1) Lambert at (1.3, 9.7), near right facing -Z (clear sightline to Kane)
  const lam = makeSeatedCrew(1.3, 9.7, 0, 0x6b7064, 0x6b7064, 0xd2b29b, 0x4a3222, (g, hMat) => {
    const hb = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.26, 0.08), hMat);
    hb.position.set(0, 1.44, 0.09); g.add(hb);
  });
  messLambertGroup = lam.grp; messLamLegL = lam.legL; messLamLegR = lam.legR; messLamArmL = lam.armL; messLamArmR = lam.armR;

  // 2) Dallas at (-0.8, 9.7), near left facing -Z (toward the table)
  const dal = makeSeatedCrew(-0.8, 9.7, 0, 0x3d4440, 0x464838, 0xcfc4b6, 0x3b2d22, (g) => {
    const patch = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.06, 0.05), new THREE.MeshStandardMaterial({ color: 0xd4882a, roughness: 0.5 }));
    patch.position.set(-0.22, 1.24, 0); g.add(patch);
  });
  messDallasGroup = dal.grp; messDallasLegL = dal.legL; messDallasLegR = dal.legR; messDallasArmL = dal.armL; messDallasArmR = dal.armR;

  // 3) Parker at (-0.8, 7.6), far left facing +Z
  const par = makeSeatedCrew(-0.8, 7.6, Math.PI, 0x6b6652, 0x6b6652, 0x5a3825, 0x181412, (g) => {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.116, 0.016, 8, 16), new THREE.MeshStandardMaterial({ color: 0x2e4a38, roughness: 0.75 }));
    band.position.set(0, 1.59, 0); band.rotation.x = Math.PI / 2; g.add(band);
  });
  messParkerGroup = par.grp; messParkerLegL = par.legL; messParkerLegR = par.legR; messParkerArmL = par.armL; messParkerArmR = par.armR;

  // 4) Brett at (-1.95, 8.65), facing +X
  const bre = makeSeatedCrew(-1.95, 8.65, -Math.PI / 2, 0x4d6072, 0x265c8a, 0xc9a88e, 0x2b221c, (g) => {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), new THREE.MeshStandardMaterial({ color: 0xa82820, roughness: 0.72 }));
    cap.position.set(0, 1.59, 0); g.add(cap);
    const brim = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.018, 0.11), new THREE.MeshStandardMaterial({ color: 0xa82820, roughness: 0.72 }));
    brim.position.set(0, 1.595, -0.11); g.add(brim);
    const ker = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.022, 8, 14), new THREE.MeshStandardMaterial({ color: 0xa8342e, roughness: 0.82 }));
    ker.rotation.x = Math.PI / 2; ker.position.set(0, 1.42, -0.01); g.add(ker);
  });
  messBrettGroup = bre.grp; messBrettLegL = bre.legL; messBrettLegR = bre.legR; messBrettArmL = bre.armL; messBrettArmR = bre.armR;

  // 5) Ash at (1.95, 8.65), facing -X — light ice-blue utility shirt & cargo pants over crisp white long-sleeved undershirt + belt + patches + white sneakers
  const ash = makeSeatedCrew(1.95, 8.65, Math.PI / 2, 0xbcd6e8, 0xbcd6e8, 0xcfc4b6, 0x9ea4aa, (g) => {
    const wMat = new THREE.MeshStandardMaterial({ color: 0xf4f7fa, roughness: 0.42, metalness: 0.04 });
    const shMat = new THREE.MeshStandardMaterial({ color: 0xbcd6e8, roughness: 0.48, metalness: 0.06 });
    const beltM = new THREE.MeshStandardMaterial({ color: 0x1c2024, roughness: 0.72 });
    const bklM = new THREE.MeshStandardMaterial({ color: 0xa6b0b8, metalness: 0.8, roughness: 0.28 });
    const wyGoldM = new THREE.MeshStandardMaterial({ color: 0xd4a82a, metalness: 0.45, roughness: 0.35 });
    const wyNavyM = new THREE.MeshStandardMaterial({ color: 0x1a2c4e, roughness: 0.5 });
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.105, 0.05, 12), wMat);
    collar.position.set(0, 1.42, 0); g.add(collar);
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.045, 14), beltM);
    belt.scale.set(1.22, 1, 0.85); belt.position.set(0, 0.90, 0); g.add(belt);
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.05, 0.025), bklM);
    buckle.position.set(0, 0.90, -0.135); g.add(buckle);
    for (const sx of [-1, 1]) {
      const ep = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.016, 0.045), shMat);
      ep.position.set(sx * 0.145, 1.40, 0); ep.rotation.z = -sx * 0.18; g.add(ep);
      const pkt = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.08, 0.02), shMat);
      pkt.position.set(sx * 0.08, 1.18, -0.122); g.add(pkt);
    }
    const wyWing = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.022, 0.015), wyGoldM);
    wyWing.position.set(-0.08, 1.245, -0.125); g.add(wyWing);
    const wyCore = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.022, 0.017), wyNavyM);
    wyCore.position.set(-0.08, 1.245, -0.126); g.add(wyCore);
  });
  const ashWhiteSleeveMat = new THREE.MeshStandardMaterial({ color: 0xf4f7fa, roughness: 0.42, metalness: 0.04 });
  const ashSneakerMat = new THREE.MeshStandardMaterial({ color: 0xf4f6f8, roughness: 0.45 });
  const ashNostromoMat = new THREE.MeshStandardMaterial({ color: 0xd04028, roughness: 0.55 });
  ash.armL.add(capsuleMesh(v3(-0.02, -0.12, -0.12), v3(-0.04, -0.25, -0.25), 0.044, ashWhiteSleeveMat));
  ash.armR.add(capsuleMesh(v3(0.02, -0.12, -0.12), v3(0.04, -0.25, -0.25), 0.044, ashWhiteSleeveMat));
  const ashRightTri = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.012, 3), ashNostromoMat);
  ashRightTri.rotation.z = Math.PI / 2; ashRightTri.position.set(0.048, -0.06, -0.05); ash.armR.add(ashRightTri);
  for (const lg of [ash.legL, ash.legR]) {
    const snk = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.075, 0.19), ashSneakerMat);
    snk.position.set(0, -0.82, -0.06); lg.add(snk);
  }
  messAshGroup = ash.grp; messAshLegL = ash.legL; messAshLegR = ash.legR; messAshArmL = ash.armL; messAshArmR = ash.armR;

  // Baby xenomorph (chestburster) that pops out of Kane's chest and runs out the EXIT door
  messBaby = new THREE.Group();
  const mbSkin = new THREE.MeshStandardMaterial({ color: 0xc8b496, roughness: 0.36, metalness: 0.12, emissive: 0x261a10, emissiveIntensity: 0.28 });
  const mbTeeth = new THREE.MeshStandardMaterial({ color: 0xe8e4d8, roughness: 0.25, metalness: 0.3 });
  messBaby.add(capsuleMesh(v3(0, 0.04, 0.32), v3(0.03, 0.10, 0.15), 0.035, mbSkin));
  messBaby.add(capsuleMesh(v3(0.03, 0.10, 0.15), v3(0, 0.28, 0.02), 0.045, mbSkin));
  messBaby.add(capsuleMesh(v3(0, 0.28, 0.02), v3(0, 0.50, -0.04), 0.055, mbSkin));
  const mbHead = new THREE.Mesh(new THREE.SphereGeometry(0.072, 14, 10), mbSkin);
  mbHead.scale.set(0.68, 0.78, 1.72); mbHead.position.set(0, 0.54, -0.10); mbHead.rotation.x = 0.22; messBaby.add(mbHead);
  for (let i = 0; i < 4; i++) {
    const t = new THREE.Mesh(new THREE.ConeGeometry(0.006, 0.024, 4), mbTeeth);
    t.position.set((i - 1.5) * 0.015, 0.50, -0.20); t.rotation.x = Math.PI * 0.85; messBaby.add(t);
  }
  messBaby.position.set(0.8, y0 + 0.82, 7.75);
  messBaby.visible = false;
  addObj(messBaby);

  // Blood spray droplets for the chest-burst
  for (let i = 0; i < 12; i++) {
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 5), bloodMat);
    drop.visible = false;
    addObj(drop);
    messBloodDrops.push({
      mesh: drop,
      vx: (Math.sin(i * 2.1) * 1.4),
      vy: 1.6 + (i % 4) * 0.5,
      vz: 0.6 + (i % 3) * 0.7,
      x0: 0.8, y0: y0 + 0.92, z0: 7.75
    });
  }
  for (let i = 0; i < 4; i++) {
    const drip = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), bloodMat);
    drip.scale.set(0.8, 1.6, 0.8);
    drip.position.set(0.68 + i * 0.08, y0 + 0.78 - i * 0.18, 7.98);
    drip.visible = false;
    addObj(drip);
    messDripDrops.push({ mesh: drip, topY: y0 + 0.78, botY: y0 + 0.02, phase: i * 0.25 });
  }

  // Compartment-style plastic dining trays with scrambled eggs, toast, and beer cans
  const trayMat = new THREE.MeshStandardMaterial({ color: 0xd0d4d8, roughness: 0.45, metalness: 0.15 });
  const eggMat = new THREE.MeshStandardMaterial({ color: 0xf2c94c, roughness: 0.72 });
  const toastMat = new THREE.MeshStandardMaterial({ color: 0xb87a3d, roughness: 0.85 });
  const canRedMat = new THREE.MeshStandardMaterial({ color: 0xc82820, metalness: 0.65, roughness: 0.28 });
  const canSilMat = new THREE.MeshStandardMaterial({ color: 0xc8d0d8, metalness: 0.82, roughness: 0.22 });
  function addDiningTray(tx, tz) {
    box(0.42, 0.018, 0.30, tx, y0 + 0.809, tz, trayMat, true);
    box(0.42, 0.028, 0.015, tx, y0 + 0.818, tz - 0.145, trayMat, false);
    box(0.42, 0.028, 0.015, tx, y0 + 0.818, tz + 0.145, trayMat, false);
    box(0.015, 0.028, 0.28, tx, y0 + 0.818, tz, trayMat, false);
    const eggs = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), eggMat);
    eggs.scale.set(1.1, 0.45, 0.9); eggs.position.set(tx - 0.10, y0 + 0.825, tz + 0.04); addObj(eggs);
    box(0.08, 0.016, 0.08, tx + 0.10, y0 + 0.826, tz + 0.04, toastMat, false);
    const can = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.095, 10), tx > 0 ? canRedMat : canSilMat);
    can.position.set(tx + 0.11, y0 + 0.865, tz - 0.07); addObj(can);
  }
  addDiningTray(0.75, 8.95);
  addDiningTray(-0.75, 8.40);
  addDiningTray(0.75, 8.33);
  addDiningTray(-0.75, 8.97);

  // Vintage white square-handled Tupperware mugs
  function addTupperwareMug(mx, my, mz, rotY, tipped) {
    const mg = new THREE.Group();
    mg.position.set(mx, my, mz);
    mg.rotation.y = rotY || 0;
    if (tipped) mg.rotation.z = Math.PI / 2;
    addObj(mg);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.035, 0.095, 12), whitePlastic);
    cup.position.set(0, 0.048, 0); mg.add(cup);
    const hTop = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.012, 0.014), whitePlastic);
    hTop.position.set(0.046, 0.076, 0); mg.add(hTop);
    const hSide = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.056, 0.014), whitePlastic);
    hSide.position.set(0.060, 0.054, 0); mg.add(hSide);
    const hBot = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.012, 0.014), whitePlastic);
    hBot.position.set(0.046, 0.032, 0); mg.add(hBot);
  }
  addTupperwareMug(-0.48, y0 + 0.80, 8.47, 0.4, false);
  addTupperwareMug(0.45, y0 + 0.84, 9.00, 0.2, true);
  addTupperwareMug(0.52, y0 + 0.80, 8.27, -0.8, false);

  // Two Drinking Bird novelty toys bobbing into water glasses
  createDrinkingBird(-0.35, y0 + 0.80, 8.60, -Math.PI / 2);
  createDrinkingBird(0.28, y0 + 0.80, 8.73, Math.PI / 2);

  // Heavy glass ashtrays, cigarette packs, salt & pepper shakers, and condiment/beverage bottles
  const ashGlassMat = new THREE.MeshStandardMaterial({ color: 0xaad8e6, transparent: true, opacity: 0.48, roughness: 0.12, metalness: 0.2 });
  const ashCenterMat = new THREE.MeshStandardMaterial({ color: 0x2a2c2e, roughness: 0.9 });
  const cigPackMat = new THREE.MeshStandardMaterial({ color: 0xc82820, roughness: 0.55 });
  const amberGlassMat = new THREE.MeshStandardMaterial({ color: 0x7a4212, transparent: true, opacity: 0.78, roughness: 0.15 });
  const greenGlassMat = new THREE.MeshStandardMaterial({ color: 0x1e5c2e, transparent: true, opacity: 0.78, roughness: 0.15 });
  for (const [ax, az] of [[-0.12, 8.93], [0.15, 8.37]]) {
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.072, 0.026, 12), ashGlassMat);
    rim.position.set(ax, y0 + 0.813, az); addObj(rim);
    const ash = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.028, 12), ashCenterMat);
    ash.position.set(ax, y0 + 0.814, az); addObj(ash);
    const cig = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.07, 6), whitePlastic);
    cig.rotation.z = Math.PI / 2; cig.rotation.y = 0.5; cig.position.set(ax + 0.03, y0 + 0.83, az); addObj(cig);
  }
  box(0.055, 0.022, 0.085, -0.28, y0 + 0.811, 9.03, cigPackMat, false);
  box(0.055, 0.022, 0.085, 0.32, y0 + 0.811, 8.27, whitePlastic, false);
  for (const [sx, sz] of [[0.0, 8.83], [0.06, 8.81]]) {
    const shaker = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.020, 0.065, 8), ashGlassMat);
    shaker.position.set(sx, y0 + 0.832, sz); addObj(shaker);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.012, 8), chromeMat);
    cap.position.set(sx, y0 + 0.868, sz); addObj(cap);
  }
  for (const [bx, bz, bMat] of [[-0.32, 8.31, amberGlassMat], [0.18, 9.07, greenGlassMat], [-0.16, 8.53, cigPackMat]]) {
    const bBody = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.034, 0.14, 10), bMat);
    bBody.position.set(bx, y0 + 0.87, bz); addObj(bBody);
    const bNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.024, 0.07, 10), bMat);
    bNeck.position.set(bx, y0 + 0.975, bz); addObj(bNeck);
  }
  createTapeDeck(4.25, y0 + 1.00, 7.65, -Math.PI / 2);
  createLavaLamp(4.25, y0 + 1.00, 9.75);
  addFramedPoster(-4.72, y0 + 2.2, 8.65, Math.PI / 2, 'WEYLAND-YUTANI CORP', 'BUILDING BETTER WORLDS', '#e6b15a');

  // Galley counter along right wall (x in [3.9, 4.8], z in [6.35, 10.95])
  box(0.9, 0.95, 4.6, 4.35, y0 + 0.475, 8.65, trimMat, true);
  box(0.94, 0.05, 4.64, 4.35, y0 + 0.975, 8.65, chromeMat, true);
  const galleyTex = makeCanvas(256, 128, (g, w, h) => {
    g.fillStyle = '#061410';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ff9a3a';
    g.lineWidth = 4;
    g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = '#ffd69a';
    g.font = '700 26px ui-monospace, monospace';
    g.fillText('NOSTROMO GALLEY', 18, 46);
    g.fillStyle = '#ff5248';
    g.font = '600 18px ui-monospace, monospace';
    g.fillText('CREW MESS // DECK C', 18, 88);
  });
  const galleyScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.48),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: galleyTex, emissiveIntensity: 1.0 })
  );
  galleyScreen.position.set(4.76, y0 + 1.85, 8.65);
  galleyScreen.rotation.y = -Math.PI / 2;
  addObj(galleyScreen);

  // Two Braun Aromaster KF 20 coffee makers
  const braunOrangeMat = new THREE.MeshStandardMaterial({ color: 0xe84818, roughness: 0.34, metalness: 0.12 });
  const coffeeGlassMat = new THREE.MeshStandardMaterial({ color: 0xc8eef8, transparent: true, opacity: 0.42, roughness: 0.08 });
  const coffeeDarkMat = new THREE.MeshStandardMaterial({ color: 0x1e1008, roughness: 0.2 });
  for (const kz of [9.40, 8.90]) {
    const bTower = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.36, 16), whitePlastic);
    bTower.position.set(4.35, y0 + 1.18, kz); addObj(bTower);
    const bLid = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.045, 16), braunOrangeMat);
    bLid.position.set(4.35, y0 + 1.38, kz); addObj(bLid);
    const bBase = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.118, 0.035, 16), braunOrangeMat);
    bBase.position.set(4.35, y0 + 1.018, kz); addObj(bBase);
    const carafe = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.082, 0.16, 14), coffeeGlassMat);
    carafe.position.set(4.22, y0 + 1.09, kz); addObj(carafe);
    const brew = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.078, 0.09, 12), coffeeDarkMat);
    brew.position.set(4.22, y0 + 1.055, kz); addObj(brew);
  }

  // White Krups Coffina Super coffee grinder
  const krupsX = 4.32, krupsZ = 8.17;
  const kBase = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.105, 0.22, 16), whitePlastic);
  kBase.position.set(krupsX, y0 + 1.11, krupsZ); addObj(kBase);
  const kCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.088, 0.04, 16), trimMat);
  kCollar.position.set(krupsX, y0 + 1.24, krupsZ); addObj(kCollar);
  const kHopper = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.088, 0.14, 16), coffeeGlassMat);
  kHopper.position.set(krupsX, y0 + 1.33, krupsZ); addObj(kHopper);
  const kBeans = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.08, 0.08, 12), coffeeDarkMat);
  kBeans.position.set(krupsX, y0 + 1.30, krupsZ); addObj(kBeans);
  const kCap = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.022, 14), whitePlastic);
  kCap.position.set(krupsX, y0 + 1.41, krupsZ); addObj(kCap);

  // Crew Keycard on the Mess Hall table
  messKeycardGroup = new THREE.Group();
  messKeycardGroup.position.set(-0.55, y0 + 0.81, 8.90);
  addObj(messKeycardGroup);
  const cardMat = new THREE.MeshStandardMaterial({
    color: 0x4ef0ff, emissive: 0x20a8cc, emissiveIntensity: 0.9, roughness: 0.25, metalness: 0.4
  });
  const cardMesh = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.012, 0.14), cardMat);
  cardMesh.rotation.y = 0.32;
  messKeycardGroup.add(cardMesh);
  const cardHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.45, 0.55),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })
  );
  cardHit.position.set(0, 0.1, 0);
  cardHit.layers.set(1);
  cardHit.userData.kind = 'messKeycard';
  messKeycardGroup.add(cardHit);
  interactables.push(cardHit);
  const cardLight = new THREE.PointLight(0x4ef0ff, 0.9, 3.5, 2);
  cardLight.position.set(-0.55, y0 + 1.3, 8.90);
  addObj(cardLight);
  initWakeCrew();
}

function buildScienceLab(y0) {
  const sciGroup = new THREE.Group();
  sciGroup.position.set(2.79, 0, 4.1);
  sciGroup.rotation.y = 0;
  addObj(sciGroup);
  const prevSciTarget = buildTarget;
  buildTarget = sciGroup;
  const slH = 4.2;
  const tileTex = makeCanvas(256, 256, (g, w, h) => {
    g.fillStyle = '#e2e6e8';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#b4bec4';
    g.lineWidth = 3;
    for (let i = 0; i <= 4; i++) {
      g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke();
      g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke();
    }
  });
  const slWall = repeatedMat(tileTex, 3, 2, 0.35, 0.08);
  const slFloor = repeatedMat(sharedFloorTex, 5, 5, 0.72, 0.22);
  const slCeil = repeatedMat(sharedCeilTex, 5, 5, 0.85, 0.08);
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x8b959e, metalness: 0.78, roughness: 0.26 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x22282e, metalness: 0.65, roughness: 0.38 });
  const milkMat = new THREE.MeshStandardMaterial({ color: 0xf4f6f0, emissive: 0x2a302c, roughness: 0.12, transparent: true, opacity: 0.92 });
  const jarGlassMat = new THREE.MeshStandardMaterial({
    color: 0xa6f2ff, transparent: true, opacity: 0.28, roughness: 0.08, metalness: 0.5, side: THREE.DoubleSide, depthWrite: false
  });

  // Science Lab enclosure: x in [-15.2, -8.80], z in [-9.6, -3.0]
  box(6.4, 0.24, 6.6, -12.0, y0 - 0.12, -6.3, slFloor, false);
  box(6.4, 0.18, 6.6, -12.0, y0 + slH + 0.09, -6.3, slCeil, false);
  box(0.18, slH, 6.6, -15.2 - 0.09, y0 + slH / 2, -6.3, slWall, false);
  box(6.4, slH, 0.18, -12.0, y0 + slH / 2, -9.6 - 0.09, slWall, false);
  box(6.4, slH, 0.18, -12.0, y0 + slH / 2, -3.0 + 0.09, slWall, false);
  // Inner wall segments around the doorway (x in [-8.98, -8.80])
  box(0.18, slH, 2.48, -8.89, y0 + slH / 2, -8.36, slWall, false);
  box(0.18, slH, 2.48, -8.89, y0 + slH / 2, -4.24, slWall, false);
  box(0.18, slH - 2.34, 1.64, -8.89, y0 + 2.34 + (slH - 2.34) / 2, -6.3, slWall, false);

  const labLight = new THREE.PointLight(0xdff6ff, 2.1, 12, 1.6);
  labLight.position.set(-12.2, y0 + slH - 0.45, -6.3);
  addObj(labLight);
  const labLamp = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 0.08, 0.7),
    new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0xdff6ff, emissiveIntensity: 1.2 })
  );
  labLamp.position.set(-12.2, y0 + slH - 0.02, -6.3);
  addObj(labLamp);
  createNewtonsCradle(-14.55, y0 + 0.99, -4.45, Math.PI / 2);
  addFramedPoster(-12.0, y0 + 2.2, -9.55, 0, 'CAUTION: OXYGEN AREA', 'NO SMOKING OR OPEN FLAME', '#ff4d3a');

  // Steel laboratory counter against back wall (x in [-15.2, -14.1], z in [-8.4, -4.2])
  box(1.1, 0.94, 4.2, -14.65, y0 + 0.47, -6.3, trimMat, true);
  box(1.14, 0.05, 4.24, -14.65, y0 + 0.96, -6.3, steelMat, true);

  // Baby xenomorph builder for specimen jars and floor
  const babySkin = new THREE.MeshStandardMaterial({ color: 0xc8b496, roughness: 0.38, metalness: 0.12, emissive: 0x261a10, emissiveIntensity: 0.25 });
  const babyDeadSkin = new THREE.MeshStandardMaterial({ color: 0x7a7060, roughness: 0.55, metalness: 0.08 });
  const babyTeeth = new THREE.MeshStandardMaterial({ color: 0xe8e4d8, roughness: 0.25, metalness: 0.3 });
  function makeBabyXeno(sc, dead) {
    const g = new THREE.Group();
    const sk = dead ? babyDeadSkin : babySkin;
    g.add(capsuleMesh(v3(0, 0.05, 0.38), v3(0.04, 0.14, 0.18), 0.04, sk));
    g.add(capsuleMesh(v3(0.04, 0.14, 0.18), v3(0, 0.38, 0.02), 0.055, sk));
    g.add(capsuleMesh(v3(0, 0.38, 0.02), v3(0, 0.64, -0.05), 0.065, sk));
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 10), sk);
    head.scale.set(0.68, 0.78, 1.72);
    head.position.set(0, 0.69, -0.12);
    head.rotation.x = 0.22;
    g.add(head);
    for (let i = 0; i < 3; i++) {
      const sy = 0.56 - i * 0.055;
      for (const sd of [-1, 1]) {
        g.add(capsuleMesh(v3(sd * 0.06, sy, 0), v3(sd * 0.12, sy - 0.04, -0.09), 0.015, sk));
        g.add(capsuleMesh(v3(sd * 0.12, sy - 0.04, -0.09), v3(sd * 0.08, sy - 0.12, -0.17), 0.012, sk));
      }
    }
    for (let i = 0; i < 4; i++) {
      const t = new THREE.Mesh(new THREE.ConeGeometry(0.007, 0.028, 4), babyTeeth);
      t.position.set((i - 1.5) * 0.018, 0.64, -0.23);
      t.rotation.x = Math.PI * 0.85;
      g.add(t);
    }
    g.scale.setScalar(sc);
    return g;
  }

  // Specimen jars on counter with baby xenomorphs inside
  const jarFluidMat = new THREE.MeshStandardMaterial({ color: 0x39d89a, emissive: 0x14523a, emissiveIntensity: 0.55, transparent: true, opacity: 0.26, depthWrite: false });
  const jarPositions = [-7.9, -7.45, -4.75];
  for (let ji = 0; ji < jarPositions.length; ji++) {
    const jz = jarPositions[ji];
    const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.36, 14), jarGlassMat);
    jar.position.set(-14.6, y0 + 1.17, jz);
    addObj(jar);
    const fl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.28, 12), jarFluidMat);
    fl.position.set(-14.6, y0 + 1.14, jz);
    addObj(fl);
    const babyInJar = makeBabyXeno(0.28, false);
    babyInJar.position.set(-14.6, y0 + 1.03, jz);
    babyInJar.rotation.y = -Math.PI / 2 + (ji - 1) * 0.55;
    addObj(babyInJar);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.04, 14), trimMat);
    lid.position.set(-14.6, y0 + 1.36, jz);
    addObj(lid);
  }

  // Dead baby xenomorph on the Science Lab floor
  const deadBaby = makeBabyXeno(0.58, true);
  deadBaby.position.set(-13.15, y0 + 0.05, -7.55);
  deadBaby.rotation.set(0, 0.65, Math.PI / 2);
  addObj(deadBaby);
  const deadBabyBlood = new THREE.Mesh(
    new THREE.CircleGeometry(0.28, 14),
    new THREE.MeshStandardMaterial({ color: 0x39ff4a, emissive: 0x1ea82a, emissiveIntensity: 0.85, roughness: 0.2, transparent: true, opacity: 0.82 })
  );
  deadBabyBlood.rotation.x = -Math.PI / 2;
  deadBabyBlood.position.set(-13.18, y0 + 0.014, -7.52);
  addObj(deadBabyBlood);

  // CRT Diagnostic Monitor on counter
  box(0.42, 0.44, 0.56, -14.85, y0 + 1.21, -5.4, trimMat, true);
  ashCrtStandbyTex = makeCanvas(512, 256, (g, w, h) => {
    g.fillStyle = '#04120c';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#39ff88';
    g.lineWidth = 6;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#7dffa8';
    g.font = '700 26px ui-monospace, monospace';
    g.fillText('HYPERDYNE SYSTEMS // UNIT: ASH', 20, 48);
    g.fillStyle = '#4ef0ff';
    g.font = '600 24px ui-monospace, monospace';
    g.fillText('NEURAL LINK: CONNECTED', 20, 108);
    g.fillStyle = '#ffd26a';
    g.fillText('[E] INTERROGATE ASH', 20, 174);
  });
  ashCrtWarnTex = makeCanvas(512, 256, (g, w, h) => {
    g.fillStyle = '#140406';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ff4d3a';
    g.lineWidth = 6;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#ff6a56';
    g.font = '700 24px ui-monospace, monospace';
    g.fillText('ASH: "YOU CANNOT BEAT IT..."', 20, 52);
    g.fillStyle = '#ffd26a';
    g.font = '600 22px ui-monospace, monospace';
    g.fillText('"USE THE STEAM IN THE TUNNEL."', 20, 114);
    g.fillStyle = '#7dffa8';
    g.fillText('EXIT OVERRIDE LOGGED.', 20, 178);
  });
  ashCrtScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.48, 0.34),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: ashCrtStandbyTex, emissiveIntensity: 1.1 })
  );
  ashCrtScreen.position.set(-14.63, y0 + 1.22, -5.4);
  ashCrtScreen.rotation.y = Math.PI / 2;
  addObj(ashCrtScreen);

  // Blinking diagnostic rig beside Ash's head
  box(0.32, 0.24, 0.38, -14.78, y0 + 1.11, -6.85, trimMat, true);
  ashRigLight = new THREE.PointLight(0x4ef0ff, 1.4, 4.5, 2);
  ashRigLight.position.set(-14.55, y0 + 1.28, -6.85);
  addObj(ashRigLight);

  // Ash's severed synthetic head on the steel counter (hidden until Parker knocks it off)
  ashHeadGroup = new THREE.Group();
  ashHeadGroup.position.set(-14.52, y0 + 0.99, -6.3);
  ashHeadGroup.rotation.y = Math.PI / 2;
  ashHeadGroup.visible = false;
  addObj(ashHeadGroup);
  const synSkin = new THREE.MeshStandardMaterial({ color: 0xcfc4b6, roughness: 0.52, metalness: 0.06 });
  const synHair = new THREE.MeshStandardMaterial({ color: 0x9ea4aa, roughness: 0.70 });
  const synLineMat = new THREE.MeshStandardMaterial({ color: 0x9b8f82, roughness: 0.65 });
  const synEyeMat = new THREE.MeshStandardMaterial({ color: 0x101418, emissive: 0x4ef0ff, emissiveIntensity: 0.4 });
  const neckStump = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.09, 12), milkMat);
  neckStump.position.set(0, 0.045, 0);
  ashHeadGroup.add(neckStump);
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.135, 16, 14), synSkin);
  cranium.scale.set(0.86, 1.12, 0.96);
  cranium.position.set(0, 0.19, 0);
  cranium.castShadow = true;
  ashHeadGroup.add(cranium);
  // Fuller silver-grey hair cap + back fringe + side-temple tufts + grey eyebrows
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.144, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), synHair);
  hairCap.scale.set(0.92, 1.16, 1.02);
  hairCap.position.set(0, 0.205, -0.018);
  hairCap.rotation.x = -0.26;
  ashHeadGroup.add(hairCap);
  const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.05), synHair);
  hairBack.position.set(0, 0.17, -0.105);
  ashHeadGroup.add(hairBack);
  for (const sx of [-1, 1]) {
    const temple = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.095, 0.10), synHair);
    temple.position.set(sx * 0.114, 0.215, -0.015);
    ashHeadGroup.add(temple);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.013, 0.018), synHair);
    brow.position.set(sx * 0.042, 0.232, 0.118);
    brow.rotation.z = sx * -0.08;
    ashHeadGroup.add(brow);
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.016, 8, 6),
      new THREE.MeshStandardMaterial({ color: 0x4ef0ff, emissive: 0x38d8ff, emissiveIntensity: 1.25 })
    );
    eye.position.set(sx * 0.042, 0.205, 0.116);
    ashHeadGroup.add(eye);
  }
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.042, 0.026), synSkin);
  nose.position.set(0, 0.175, 0.125);
  ashHeadGroup.add(nose);
  const browCrease = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.006, 0.01), synLineMat);
  browCrease.position.set(0, 0.252, 0.118);
  ashHeadGroup.add(browCrease);
  const mouthSlot = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.012, 0.02), milkMat);
  mouthSlot.position.set(0, 0.128, 0.116);
  ashHeadGroup.add(mouthSlot);

  // Fiber-optic wires connecting Ash's neck to the diagnostic rig
  const wireMat = new THREE.MeshStandardMaterial({ color: 0x4ef0ff, emissive: 0x1e88a8, emissiveIntensity: 0.8 });
  for (let w = 0; w < 3; w++) {
    const curve = new THREE.CatmullRomCurve3([
      v3(-14.54, y0 + 1.02, -6.38 - w * 0.03),
      v3(-14.58, y0 + 1.06, -6.58),
      v3(-14.66, y0 + 1.10, -6.78)
    ]);
    addObj(new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.008, 6, false), wireMat));
  }

  // Milky-white android fluid pooling on counter & dripping to floor
  const counterPool = new THREE.Mesh(new THREE.CircleGeometry(0.32, 16), milkMat);
  counterPool.rotation.x = -Math.PI / 2;
  counterPool.position.set(-14.36, y0 + 0.988, -6.3);
  counterPool.visible = false;
  addObj(counterPool);
  ashCounterPool = counterPool;
  const floorMilk = new THREE.Mesh(new THREE.CircleGeometry(0.34, 16), milkMat);
  floorMilk.rotation.x = -Math.PI / 2;
  floorMilk.position.set(-14.08, y0 + 0.014, -6.3);
  floorMilk.visible = false;
  addObj(floorMilk);
  ashFloorMilk = floorMilk;

  // Ash's headless synthetic body lying on the Science Lab floor nearby
  const ashBody = new THREE.Group();
  ashBody.position.set(-12.35, y0, -5.85);
  ashBody.rotation.y = 0.42;
  ashBody.visible = false;
  addObj(ashBody);
  ashBodyGroup = ashBody;
  const suitMat = new THREE.MeshStandardMaterial({ color: 0xbcd6e8, roughness: 0.48, metalness: 0.06 });
  const whiteShirtMat = new THREE.MeshStandardMaterial({ color: 0xf4f7fa, roughness: 0.42, metalness: 0.04 });
  const beltMat = new THREE.MeshStandardMaterial({ color: 0x1c2024, roughness: 0.72 });
  const buckleMat = new THREE.MeshStandardMaterial({ color: 0xa6b0b8, metalness: 0.8, roughness: 0.28 });
  const sneakerMat = new THREE.MeshStandardMaterial({ color: 0xf4f6f8, roughness: 0.42 });
  const sneakerSoleMat = new THREE.MeshStandardMaterial({ color: 0xd6dce2, roughness: 0.65 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x1d2126, roughness: 0.55, metalness: 0.2 });
  // Torso & collar stump (light ice-blue utility shirt over crisp white undershirt)
  const torsoMesh = capsuleMesh(v3(0, 0.12, -0.26), v3(0, 0.13, 0.24), 0.15, suitMat);
  torsoMesh.scale.set(1.25, 0.72, 1.0);
  torsoMesh.castShadow = true;
  ashBody.add(torsoMesh);
  const floorBelt = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.05), beltMat);
  floorBelt.position.set(0, 0.12, 0.24); ashBody.add(floorBelt);
  const floorBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.025, 0.055), buckleMat);
  floorBuckle.position.set(0, 0.215, 0.24); ashBody.add(floorBuckle);
  const collarStump = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.08, 12), milkMat);
  collarStump.rotation.x = Math.PI / 2;
  collarStump.position.set(0, 0.13, -0.44);
  ashBody.add(collarStump);
  for (let w = 0; w < 3; w++) {
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.16, 6), wireMat);
    wire.rotation.x = Math.PI / 2 + (w - 1) * 0.2;
    wire.rotation.z = (w - 1) * 0.35;
    wire.position.set((w - 1) * 0.03, 0.13, -0.52);
    ashBody.add(wire);
  }
  // Arms splayed on the floor: short ice-blue sleeves over crisp white long sleeves
  ashBody.add(capsuleMesh(v3(-0.22, 0.11, -0.26), v3(-0.34, 0.095, -0.14), 0.056, suitMat));
  ashBody.add(capsuleMesh(v3(-0.34, 0.095, -0.14), v3(-0.46, 0.08, 0.02), 0.046, whiteShirtMat));
  ashBody.add(capsuleMesh(v3(-0.46, 0.08, 0.02), v3(-0.56, 0.05, 0.24), 0.042, synSkin));
  ashBody.add(capsuleMesh(v3(0.22, 0.11, -0.24), v3(0.33, 0.095, -0.09), 0.056, suitMat));
  ashBody.add(capsuleMesh(v3(0.33, 0.095, -0.09), v3(0.42, 0.08, 0.08), 0.046, whiteShirtMat));
  ashBody.add(capsuleMesh(v3(0.42, 0.08, 0.08), v3(0.38, 0.05, 0.32), 0.042, synSkin));
  // Light-blue cargo pants & clean white athletic sneakers
  ashBody.add(capsuleMesh(v3(-0.11, 0.10, 0.28), v3(-0.18, 0.08, 0.72), 0.075, suitMat));
  ashBody.add(capsuleMesh(v3(-0.18, 0.08, 0.72), v3(-0.22, 0.07, 1.08), 0.06, suitMat));
  ashBody.add(capsuleMesh(v3(0.11, 0.10, 0.28), v3(0.19, 0.08, 0.70), 0.075, suitMat));
  ashBody.add(capsuleMesh(v3(0.19, 0.08, 0.70), v3(0.28, 0.07, 1.05), 0.06, suitMat));
  for (const [sx, sz] of [[-0.22, 1.12], [0.28, 1.09]]) {
    const snk = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.16, 0.09), sneakerMat);
    snk.position.set(sx, 0.09, sz); ashBody.add(snk);
  }
  // Milky android fluid pool around the severed neck on the floor
  const bodyMilkPool = new THREE.Mesh(new THREE.CircleGeometry(0.42, 16), milkMat);
  bodyMilkPool.rotation.x = -Math.PI / 2;
  bodyMilkPool.position.set(0, 0.015, -0.46);
  ashBody.add(bodyMilkPool);
  const ashBodyHit = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.8, 1.8), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
  ashBodyHit.position.set(0, 0.35, 0.2);
  ashBodyHit.layers.set(1);
  ashBodyHit.userData.kind = 'ashBody';
  ashBody.add(ashBodyHit);
  interactables.push(ashBodyHit);
  for (let i = 0; i < 3; i++) {
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), milkMat);
    drop.scale.set(0.8, 1.5, 0.8);
    drop.position.set(-14.08, y0 + 0.94 - i * 0.28, -6.3);
    addObj(drop);
    ashFluidDrops.push({ mesh: drop, topY: y0 + 0.94, botY: y0 + 0.02, phase: i * 0.33 });
  }

  // North Wall Med-Sci Bench (z in [-9.55, -8.75], x in [-14.0, -9.6]): Microscope, Centrifuge, Bio-CRTs & X-Ray Lightbox
  box(4.4, 0.92, 0.80, -11.8, y0 + 0.46, -9.15, trimMat, true);
  box(4.44, 0.05, 0.84, -11.8, y0 + 0.945, -9.15, steelMat, true);
  const xrayTex = makeCanvas(512, 320, (g, w, h) => {
    g.fillStyle = '#06161c'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#4ef0ff'; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20);
    g.strokeStyle = '#9ee8ff'; g.lineWidth = 6;
    for (let r = 0; r < 6; r++) {
      g.beginPath(); g.ellipse(w / 2, 115 + r * 26, 95 - r * 6, 16, 0, 0, Math.PI * 2); g.stroke();
    }
    g.fillStyle = '#ff5248'; g.beginPath(); g.arc(w / 2 + 12, 168, 28, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#7dffa8'; g.font = '700 22px ui-monospace, monospace';
    g.fillText('HOST SCAN // KANE, G.W.', 24, 42);
    g.fillStyle = '#ffd26a'; g.fillText('PARASITE ATTACHED TO TRACHEA', 24, h - 24);
  });
  const xrayBox = new THREE.Mesh(
    new THREE.PlaneGeometry(1.75, 1.08),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: xrayTex, emissiveIntensity: 1.15 })
  );
  xrayBox.position.set(-12.0, y0 + 2.15, -9.48);
  addObj(xrayBox);

  // Binocular Microscope
  const micGroup = new THREE.Group();
  micGroup.position.set(-13.35, y0 + 0.97, -9.12);
  addObj(micGroup);
  const micBase = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.30), steelMat);
  const micArm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.28, 0.08), trimMat);
  micArm.position.set(0, 0.16, -0.08);
  const micStage = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.02, 0.18), trimMat);
  micStage.position.set(0, 0.14, 0.02);
  const micTube = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.22, 10), steelMat);
  micTube.position.set(0, 0.30, -0.02);
  micTube.rotation.x = 0.35;
  const micSlide = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.01, 0.04), new THREE.MeshBasicMaterial({ color: 0x4ef0ff }));
  micSlide.position.set(0, 0.155, 0.02);
  micGroup.add(micBase, micArm, micStage, micTube, micSlide);

  // Centrifuge & Glowing Test Tube Rack
  const cent = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 0.22, 16), steelMat);
  cent.position.set(-12.55, y0 + 1.08, -9.15);
  addObj(cent);
  box(0.42, 0.04, 0.16, -11.95, y0 + 0.99, -9.12, trimMat, false);
  const vialGreen = new THREE.MeshStandardMaterial({ color: 0x39ff4a, emissive: 0x24d634, emissiveIntensity: 1.2, transparent: true, opacity: 0.85 });
  const vialCyan = new THREE.MeshStandardMaterial({ color: 0x4ef0ff, emissive: 0x1ea8cc, emissiveIntensity: 1.1, transparent: true, opacity: 0.85 });
  for (let tv = 0; tv < 5; tv++) {
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.18, 8), tv % 2 === 0 ? vialGreen : vialCyan);
    tube.position.set(-12.1 + tv * 0.075, y0 + 1.08, -9.12);
    addObj(tube);
  }
  createTapeDeck(-10.35, y0 + 0.97, -9.15, 0);

  // Dual Bio-Telemetry CRTs on North Bench
  const bioTex = makeCanvas(256, 160, (g, w, h) => {
    g.fillStyle = '#04140a'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#39ff88'; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = '#7dffa8'; g.font = '700 20px ui-monospace, monospace'; g.fillText('MOLECULAR ACID', 16, 38);
    g.fillStyle = '#ff5248'; g.fillText('SILICON EXOSKELETON', 16, 82);
    g.fillStyle = '#4ef0ff'; g.fillText('ORGANISM: PERFECT', 16, 126);
  });
  box(0.54, 0.42, 0.36, -11.25, y0 + 1.18, -9.22, trimMat, true);
  const bioScr = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.30), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: bioTex, emissiveIntensity: 1.1 }));
  bioScr.position.set(-11.25, y0 + 1.18, -9.035);
  addObj(bioScr);

  // South Wall Bio-Containment Incubator Cabinet, Gas Cylinders & Rolling Lab Cart
  box(1.9, 0.72, 0.85, -10.55, y0 + 0.36, -3.45, trimMat, true);
  box(1.9, 0.25, 0.85, -10.55, y0 + 2.55, -3.45, trimMat, true);
  const incGlass = new THREE.Mesh(new THREE.BoxGeometry(1.78, 1.72, 0.75), jarGlassMat);
  incGlass.position.set(-10.55, y0 + 1.58, -3.45);
  addObj(incGlass);
  const incLight = new THREE.PointLight(0x4ef0ff, 1.35, 5, 2);
  incLight.position.set(-10.55, y0 + 1.9, -3.45);
  addObj(incLight);
  for (const ix of [-11.0, -10.1]) {
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.35, 16), jarGlassMat);
    pod.position.set(ix, y0 + 1.52, -3.45);
    addObj(pod);
    const emb = makeBabyXeno(0.42, false);
    emb.position.set(ix, y0 + 0.98, -3.45);
    emb.rotation.y = Math.PI;
    addObj(emb);
  }
  const tankMat = new THREE.MeshStandardMaterial({ color: 0x24483a, metalness: 0.48, roughness: 0.36 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a44a, metalness: 0.85, roughness: 0.25 });
  for (const tx of [-12.1, -12.5, -12.9]) {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 1.45, 14), tankMat);
    tank.position.set(tx, y0 + 0.725, -3.45);
    addObj(tank);
    const domeT = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), tankMat);
    domeT.position.set(tx, y0 + 1.45, -3.45);
    addObj(domeT);
    const vlv = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.12, 8), brassMat);
    vlv.position.set(tx, y0 + 1.60, -3.45);
    addObj(vlv);
  }
  // Rolling Stainless Steel Lab Cart
  box(0.85, 0.04, 0.55, -13.7, y0 + 0.82, -3.5, steelMat, true);
  box(0.85, 0.04, 0.55, -13.7, y0 + 0.18, -3.5, steelMat, false);
  for (const cx of [-14.08, -13.32]) {
    for (const cz of [-3.72, -3.28]) box(0.04, 0.82, 0.04, cx, y0 + 0.41, cz, steelMat, false);
  }
  for (let v = 0; v < 3; v++) {
    const flask = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.15, 10), v === 1 ? vialGreen : vialCyan);
    flask.position.set(-13.9 + v * 0.2, y0 + 0.91, -3.5);
    addObj(flask);
  }

  // Overhead Lab Gantry & Conduit Pipes above Ash's counter
  for (const pz of [-7.4, -5.2]) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.8, 10), trimMat);
    pipe.rotation.z = Math.PI / 2;
    pipe.position.set(-12.6, y0 + slH - 0.35, pz);
    addObj(pipe);
  }

  // Electric Cattle Prod / Stun Baton lying on the floor next to Ash's headless body
  const prodShaftMat = new THREE.MeshStandardMaterial({ color: 0x2a3036, roughness: 0.42, metalness: 0.65 });
  const feBlackMat = new THREE.MeshStandardMaterial({ color: 0x16181c, roughness: 0.65 });
  const feBrassMat = new THREE.MeshStandardMaterial({ color: 0xd4a44a, metalness: 0.85, roughness: 0.25 });
  const prodArcMat = new THREE.MeshStandardMaterial({ color: 0x4ef0ff, emissive: 0x38d8ff, emissiveIntensity: 1.6, roughness: 0.2 });
  const prodHazardMat = new THREE.MeshStandardMaterial({ color: 0xd99b26, roughness: 0.45, metalness: 0.25 });
  function buildCattleProd() {
    const g = new THREE.Group();
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.22, 10), feBlackMat);
    grip.position.set(0, -0.18, 0); g.add(grip);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.045, 10), prodHazardMat);
    collar.position.set(0, -0.06, 0); g.add(collar);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.48, 10), prodShaftMat);
    shaft.position.set(0, 0.19, 0); g.add(shaft);
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.024, 0.06, 10), feBrassMat);
    head.position.set(0, 0.44, 0); g.add(head);
    for (const px of [-0.016, 0.016]) {
      const prong = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.006, 0.09, 6), feBrassMat);
      prong.position.set(px, 0.50, 0); g.add(prong);
    }
    const arc = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), prodArcMat);
    arc.scale.set(1.3, 0.6, 0.6);
    arc.position.set(0, 0.535, 0); g.add(arc);
    return g;
  }
  const feGroup = buildCattleProd();
  feGroup.position.set(-11.75, y0 + 0.032, -6.35);
  feGroup.rotation.order = 'YXZ';
  feGroup.rotation.set(0, 0.65, Math.PI / 2);
  feGroup.visible = false;
  addObj(feGroup);
  ashFeGroup = feGroup;

  // Interactive hitbox for Ash
  const ashHit = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 1.2, 1.8),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })
  );
  ashHit.position.set(-14.4, y0 + 1.15, -6.0);
  ashHit.layers.set(1);
  ashHit.userData.kind = 'ashHead';
  addObj(ashHit);
  interactables.push(ashHit);

  // Living articulated Ash (standing still in the lab until inspected with E)
  ashAliveGroup = new THREE.Group();
  ashAliveGroup.position.set(-12.0, y0, -6.3);
  ashAliveGroup.rotation.y = yawForForward(new THREE.Vector3(1, 0, 0));
  addObj(ashAliveGroup);
  const ashAliveHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 1.8, 0.9),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })
  );
  ashAliveHit.position.set(0, 0.9, 0);
  ashAliveHit.layers.set(1);
  ashAliveHit.userData.kind = 'ashAlive';
  ashAliveGroup.add(ashAliveHit);
  interactables.push(ashAliveHit);
  const pocketTrimMat = new THREE.MeshStandardMaterial({ color: 0xa6c2d6, roughness: 0.52, metalness: 0.05 });
  const wyGoldMat = new THREE.MeshStandardMaterial({ color: 0xd4a82a, metalness: 0.45, roughness: 0.35 });
  const wyNavyMat = new THREE.MeshStandardMaterial({ color: 0x1a2c4e, roughness: 0.5 });
  const nostromoPatchMat = new THREE.MeshStandardMaterial({ color: 0xd04028, roughness: 0.52 });
  const nostromoRimMat = new THREE.MeshStandardMaterial({ color: 0x1e2c44, roughness: 0.55 });
  ashAliveLegL = new THREE.Group(); ashAliveLegL.position.set(-0.09, 0.86, 0);
  ashAliveLegL.add(capsuleMesh(v3(0, 0, 0), v3(0, -0.44, 0), 0.07, suitMat));
  ashAliveLegL.add(capsuleMesh(v3(0, -0.44, 0), v3(0, -0.78, -0.01), 0.056, suitMat));
  const aaPocketL = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.14, 0.11), pocketTrimMat);
  aaPocketL.position.set(-0.068, -0.22, 0); ashAliveLegL.add(aaPocketL);
  const aaSneakerL = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.07, 0.19), sneakerMat);
  aaSneakerL.position.set(0, -0.815, -0.05); ashAliveLegL.add(aaSneakerL);
  const aaSoleL = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.022, 0.196), sneakerSoleMat);
  aaSoleL.position.set(0, -0.85, -0.05); ashAliveLegL.add(aaSoleL);
  ashAliveGroup.add(ashAliveLegL);
  ashAliveLegR = new THREE.Group(); ashAliveLegR.position.set(0.09, 0.86, 0);
  ashAliveLegR.add(capsuleMesh(v3(0, 0, 0), v3(0, -0.44, 0), 0.07, suitMat));
  ashAliveLegR.add(capsuleMesh(v3(0, -0.44, 0), v3(0, -0.78, -0.01), 0.056, suitMat));
  const aaPocketR = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.14, 0.11), pocketTrimMat);
  aaPocketR.position.set(0.068, -0.22, 0); ashAliveLegR.add(aaPocketR);
  const aaSneakerR = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.07, 0.19), sneakerMat);
  aaSneakerR.position.set(0, -0.815, -0.05); ashAliveLegR.add(aaSneakerR);
  const aaSoleR = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.022, 0.196), sneakerSoleMat);
  aaSoleR.position.set(0, -0.85, -0.05); ashAliveLegR.add(aaSoleR);
  ashAliveGroup.add(ashAliveLegR);
  const aaTorso = capsuleMesh(v3(0, 0.90, 0), v3(0, 1.38, 0), 0.145, suitMat);
  aaTorso.scale.set(1.22, 1.0, 0.82);
  ashAliveGroup.add(aaTorso);
  const aaCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.108, 0.06, 12), whiteShirtMat);
  aaCollar.position.set(0, 1.42, 0); ashAliveGroup.add(aaCollar);
  // Dark gray/black web belt with simple metal buckle
  const aaBelt = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.048, 16), beltMat);
  aaBelt.scale.set(1.22, 1.0, 0.84); aaBelt.position.set(0, 0.89, 0); ashAliveGroup.add(aaBelt);
  const aaBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.052, 0.024), buckleMat);
  aaBuckle.position.set(0, 0.89, -0.132); ashAliveGroup.add(aaBuckle);
  // Button-up placket, shoulder epaulettes, and buttoned flap chest pockets
  const aaPlacket = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.44, 0.016), pocketTrimMat);
  aaPlacket.position.set(0, 1.15, -0.122); ashAliveGroup.add(aaPlacket);
  for (let b = 0; b < 4; b++) {
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 6), whiteShirtMat);
    btn.position.set(0, 1.02 + b * 0.095, -0.132); ashAliveGroup.add(btn);
  }
  for (const sx of [-1, 1]) {
    const ep = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.018, 0.048), pocketTrimMat);
    ep.position.set(sx * 0.145, 1.40, 0); ep.rotation.z = -sx * 0.18; ashAliveGroup.add(ep);
    const pkt = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.085, 0.020), pocketTrimMat);
    pkt.position.set(sx * 0.082, 1.18, -0.122); ashAliveGroup.add(pkt);
    const flap = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.024, 0.024), suitMat);
    flap.position.set(sx * 0.082, 1.215, -0.124); ashAliveGroup.add(flap);
    const pBtn = new THREE.Mesh(new THREE.SphereGeometry(0.006, 6, 6), whiteShirtMat);
    pBtn.position.set(sx * 0.082, 1.212, -0.137); ashAliveGroup.add(pBtn);
  }
  // Gold-and-navy Weylan-Yutani wings patch above left chest pocket (-X)
  const wyWings = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.022, 0.016), wyGoldMat);
  wyWings.position.set(-0.082, 1.255, -0.124); ashAliveGroup.add(wyWings);
  const wyCenter = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.024, 0.018), wyNavyMat);
  wyCenter.position.set(-0.082, 1.255, -0.126); ashAliveGroup.add(wyCenter);
  // Short ice-blue sleeves over crisp white long-sleeved undershirt with neatly cuffed wrists
  ashAliveArmL = new THREE.Group(); ashAliveArmL.position.set(-0.21, 1.36, 0);
  ashAliveArmL.add(capsuleMesh(v3(0, 0, 0), v3(-0.02, -0.18, -0.02), 0.056, suitMat));
  ashAliveArmL.add(capsuleMesh(v3(-0.02, -0.18, -0.02), v3(-0.04, -0.37, -0.06), 0.044, whiteShirtMat));
  const aaCuffL = new THREE.Mesh(new THREE.CylinderGeometry(0.047, 0.047, 0.032, 10), whiteShirtMat);
  aaCuffL.position.set(-0.04, -0.36, -0.056); ashAliveArmL.add(aaCuffL);
  ashAliveArmL.add(capsuleMesh(v3(-0.04, -0.38, -0.06), v3(-0.04, -0.44, -0.07), 0.038, synSkin));
  ashAliveGroup.add(ashAliveArmL);
  ashAliveArmR = new THREE.Group(); ashAliveArmR.position.set(0.21, 1.36, 0);
  ashAliveArmR.add(capsuleMesh(v3(0, 0, 0), v3(0.02, -0.18, -0.02), 0.056, suitMat));
  ashAliveArmR.add(capsuleMesh(v3(0.02, -0.18, -0.02), v3(0.04, -0.37, -0.06), 0.044, whiteShirtMat));
  const aaCuffR = new THREE.Mesh(new THREE.CylinderGeometry(0.047, 0.047, 0.032, 10), whiteShirtMat);
  aaCuffR.position.set(0.04, -0.36, -0.056); ashAliveArmR.add(aaCuffR);
  // Triangular USCSS Nostromo patch on the right sleeve (+X)
  const aaNostromoRim = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.010, 3), nostromoRimMat);
  aaNostromoRim.rotation.z = -Math.PI / 2; aaNostromoRim.position.set(0.058, -0.09, -0.01); ashAliveArmR.add(aaNostromoRim);
  const aaNostromoIn = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.012, 3), nostromoPatchMat);
  aaNostromoIn.rotation.z = -Math.PI / 2; aaNostromoIn.position.set(0.059, -0.09, -0.01); ashAliveArmR.add(aaNostromoIn);
  ashAliveArmR.add(capsuleMesh(v3(0.04, -0.38, -0.06), v3(0.04, -0.44, -0.07), 0.038, synSkin));
  ashAliveGroup.add(ashAliveArmR);
  ashAliveHead = new THREE.Group();
  ashAliveHead.position.set(0, 1.48, 0);
  const aaHead = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), synSkin);
  aaHead.position.set(0, 0.08, 0);
  ashAliveHead.add(aaHead);
  const aaHair = new THREE.Mesh(new THREE.SphereGeometry(0.124, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), synHair);
  aaHair.position.set(0, 0.10, 0.01);
  aaHair.rotation.x = 0.22;
  ashAliveHead.add(aaHair);
  const aaEyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f6f8, roughness: 0.25 });
  const aaPupilMat = new THREE.MeshStandardMaterial({ color: 0x161a1e, roughness: 0.2 });
  const aaMouthMat = new THREE.MeshStandardMaterial({ color: 0x6e3a38, roughness: 0.55 });
  for (const sx of [-1, 1]) {
    const ew = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), aaEyeWhiteMat);
    ew.position.set(sx * 0.038, 0.095, -0.102);
    ashAliveHead.add(ew);
    const ep = new THREE.Mesh(new THREE.SphereGeometry(0.010, 8, 8), aaPupilMat);
    ep.position.set(sx * 0.038, 0.095, -0.114);
    ashAliveHead.add(ep);
    const eb = new THREE.Mesh(new THREE.BoxGeometry(0.040, 0.009, 0.014), synHair);
    eb.position.set(sx * 0.038, 0.122, -0.106);
    ashAliveHead.add(eb);
    if (sx < 0) ashAliveBrowL = eb; else ashAliveBrowR = eb;
  }
  ashAliveBrowCrease = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.018, 0.014), new THREE.MeshStandardMaterial({ color: 0x9c8272, roughness: 0.5 }));
  ashAliveBrowCrease.position.set(0, 0.106, -0.112);
  ashAliveBrowCrease.visible = false;
  ashAliveHead.add(ashAliveBrowCrease);
  const aaNose = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.032, 0.024), synSkin);
  aaNose.position.set(0, 0.072, -0.114);
  ashAliveHead.add(aaNose);
  ashAliveMouth = new THREE.Mesh(new THREE.BoxGeometry(0.040, 0.008, 0.012), aaMouthMat);
  ashAliveMouth.position.set(0, 0.038, -0.108);
  ashAliveHead.add(ashAliveMouth);
  ashAliveTeeth = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.009, 0.014), new THREE.MeshStandardMaterial({ color: 0xf4f6f8, roughness: 0.3 }));
  ashAliveTeeth.position.set(0, 0.038, -0.110);
  ashAliveTeeth.visible = false;
  ashAliveHead.add(ashAliveTeeth);
  ashAliveGroup.add(ashAliveHead);

  // Flying head mesh when knocked off on hit 2
  ashFlyingHead = new THREE.Group();
  const afHead = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 10), synSkin);
  ashFlyingHead.add(afHead);
  const afHair = new THREE.Mesh(new THREE.SphereGeometry(0.124, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.56), synHair);
  afHair.position.set(0, 0.02, 0.01); afHair.rotation.x = 0.22;
  ashFlyingHead.add(afHair);
  ashFlyingHead.visible = false;
  addObj(ashFlyingHead);

  // Parker entering the Science Lab with a red fire extinguisher
  const spSuitMat = new THREE.MeshStandardMaterial({ color: 0x6c6e62, roughness: 0.72, metalness: 0.06 });
  const spSkinMat = new THREE.MeshStandardMaterial({ color: 0x5c3e2c, roughness: 0.62 });
  const spHairMat = new THREE.MeshStandardMaterial({ color: 0x161414, roughness: 0.88 });
  const spBandMat = new THREE.MeshStandardMaterial({ color: 0xb8382e, roughness: 0.75 });
  sciParkerGroup = new THREE.Group();
  sciParkerGroup.position.set(-9.2, y0, -6.3);
  sciParkerGroup.visible = false;
  addObj(sciParkerGroup);
  sciParkerLegL = new THREE.Group(); sciParkerLegL.position.set(-0.09, 0.86, 0);
  sciParkerLegL.add(capsuleMesh(v3(0, 0, 0), v3(0, -0.44, 0), 0.072, spSuitMat));
  sciParkerLegL.add(capsuleMesh(v3(0, -0.44, 0), v3(0, -0.82, -0.02), 0.058, bootMat));
  sciParkerGroup.add(sciParkerLegL);
  sciParkerLegR = new THREE.Group(); sciParkerLegR.position.set(0.09, 0.86, 0);
  sciParkerLegR.add(capsuleMesh(v3(0, 0, 0), v3(0, -0.44, 0), 0.072, spSuitMat));
  sciParkerLegR.add(capsuleMesh(v3(0, -0.44, 0), v3(0, -0.82, -0.02), 0.058, bootMat));
  sciParkerGroup.add(sciParkerLegR);
  const spTorso = capsuleMesh(v3(0, 0.90, 0), v3(0, 1.38, 0), 0.145, spSuitMat);
  spTorso.scale.set(1.22, 1.0, 0.82);
  sciParkerGroup.add(spTorso);
  sciParkerArmL = new THREE.Group(); sciParkerArmL.position.set(-0.21, 1.36, 0);
  sciParkerArmL.add(capsuleMesh(v3(0, 0, 0), v3(-0.04, -0.40, -0.06), 0.052, spSuitMat));
  sciParkerGroup.add(sciParkerArmL);
  sciParkerArmR = new THREE.Group(); sciParkerArmR.position.set(0.21, 1.36, 0);
  sciParkerArmR.add(capsuleMesh(v3(0, 0, 0), v3(0.04, -0.40, -0.06), 0.052, spSuitMat));
  sciParkerFe = buildCattleProd();
  sciParkerFe.position.set(0.04, -0.42, -0.18);
  sciParkerFe.rotation.x = -Math.PI / 2;
  sciParkerArmR.add(sciParkerFe);
  sciParkerGroup.add(sciParkerArmR);
  const spHead = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), spSkinMat);
  spHead.position.set(0, 1.56, 0);
  sciParkerGroup.add(spHead);
  const spHair = new THREE.Mesh(new THREE.SphereGeometry(0.122, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), spHairMat);
  spHair.position.set(0, 1.575, 0.01); spHair.rotation.x = 0.2;
  sciParkerGroup.add(spHair);
  const spBand = new THREE.Mesh(new THREE.TorusGeometry(0.116, 0.016, 8, 16), spBandMat);
  spBand.position.set(0, 1.59, 0); spBand.rotation.x = Math.PI / 2;
  sciParkerGroup.add(spBand);
  sciParkerHead = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), synSkin);
  sciParkerHead.position.set(0, 1.05, -0.35);
  sciParkerHead.visible = false;
  sciParkerGroup.add(sciParkerHead);

  buildTarget = prevSciTarget;
}

function buildOperatingRoom(y0) {
  const opW = 5.2;
  const opZ0 = UPPER_Z_FAR + 0.18;
  const opZ1 = 6.2;
  const opLen = opZ1 - opZ0;
  const midZ = (opZ0 + opZ1) / 2;
  const opH = 4.4;
  const padTex = makeCanvas(256, 256, (g, w, h) => {
    g.fillStyle = '#edece6'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#c8cbc8'; g.lineWidth = 4;
    for (let y = 0; y < h; y += 64) {
      for (let x = 0; x < w; x += 64) {
        g.fillStyle = ((x + y) / 64) % 2 === 0 ? '#f4f3ee' : '#e4e5e0';
        g.fillRect(x + 3, y + 3, 58, 58);
        g.strokeRect(x + 3, y + 3, 58, 58);
      }
    }
  });
  const floorMat = repeatedMat(sharedFloorTex, 6, 7, 0.72, 0.25);
  const wallMat = repeatedMat(padTex, 5, 3, 0.42, 0.08);
  const ceilMat = new THREE.MeshStandardMaterial({ color: 0xe6e8e4, roughness: 0.48, metalness: 0.08 });

  box(opW * 2, 0.24, opLen, 0, y0 - 0.12, midZ, floorMat, false);
  box(opW * 2, 0.18, opLen, 0, y0 + opH + 0.09, midZ, ceilMat, false);
  box(0.18, opH, opLen, -opW - 0.09, y0 + opH / 2, midZ, wallMat, false);
  box(opW * 2, opH, 0.18, 0, y0 + opH / 2, opZ1 + 0.09, wallMat, false);

  // Right wall with recessed glass specimen case next to operating table
  const rx = opW + 0.09;
  box(0.18, 1.05, opLen, rx, y0 + 0.525, midZ, wallMat, false);
  box(0.18, opH - 2.65, opLen, rx, y0 + 2.65 + (opH - 2.65) / 2, midZ, wallMat, false);
  box(0.18, 1.6, 4.4, rx, y0 + 1.85, -1.8, wallMat, false);
  box(0.18, 1.6, 4.2, rx, y0 + 1.85, 4.1, wallMat, false);
  box(0.08, 1.68, 1.72, rx + 0.58, y0 + 1.85, 1.2, wallMat, false);
  box(0.65, 1.68, 0.08, rx + 0.26, y0 + 1.85, 0.36, wallMat, false);
  box(0.65, 1.68, 0.08, rx + 0.26, y0 + 1.85, 2.04, wallMat, false);
  box(0.65, 0.08, 1.72, rx + 0.26, y0 + 1.04, 1.2, wallMat, false);
  box(0.65, 0.08, 1.72, rx + 0.26, y0 + 2.66, 1.2, wallMat, false);

  const caseGlass = new THREE.Mesh(
    new THREE.BoxGeometry(0.03, 1.56, 1.6),
    new THREE.MeshStandardMaterial({ color: 0xa6f2ff, transparent: true, opacity: 0.24, roughness: 0.08, metalness: 0.6, side: THREE.DoubleSide, depthWrite: false })
  );
  caseGlass.position.set(opW + 0.02, y0 + 1.85, 1.2);
  addObj(caseGlass);
  const caseLight = new THREE.PointLight(0x9effb8, 1.35, 5, 2);
  caseLight.position.set(opW + 0.25, y0 + 2.35, 1.2);
  addObj(caseLight);

  // Baby xenomorph (chestburster) behind the glass
  const cbGroup = new THREE.Group();
  cbGroup.position.set(opW + 0.28, y0 + 1.12, 1.2);
  cbGroup.rotation.y = yawForForward(new THREE.Vector3(-1, 0, 0));
  addObj(cbGroup);
  const cbSkin = new THREE.MeshStandardMaterial({ color: 0xc8b496, roughness: 0.38, metalness: 0.12, emissive: 0x261a10, emissiveIntensity: 0.25 });
  const cbTeeth = new THREE.MeshStandardMaterial({ color: 0xe8e4d8, roughness: 0.25, metalness: 0.3 });
  const tail1 = capsuleMesh(v3(0, 0.05, 0.48), v3(0.06, 0.14, 0.22), 0.045, cbSkin);
  const tail2 = capsuleMesh(v3(0.06, 0.14, 0.22), v3(0, 0.42, 0.02), 0.06, cbSkin);
  const torso = capsuleMesh(v3(0, 0.42, 0.02), v3(0, 0.72, -0.06), 0.072, cbSkin);
  cbGroup.add(tail1, tail2, torso);
  const cbHead = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 12), cbSkin);
  cbHead.scale.set(0.68, 0.78, 1.75);
  cbHead.position.set(0, 0.78, -0.14);
  cbHead.rotation.x = 0.22;
  cbGroup.add(cbHead);
  for (let i = 0; i < 5; i++) {
    const shoulderY = 0.63 - i * 0.055;
    const spreadZ = -0.02 + i * 0.02;
    for (const side of [-1, 1]) {
      const shoulder = v3(side * 0.07, shoulderY, spreadZ);
      const elbow = v3(side * (0.14 + i * 0.015), shoulderY - 0.04, spreadZ - 0.10);
      const tip = v3(side * (0.095 + i * 0.012), shoulderY - 0.14, spreadZ - 0.20);
      cbGroup.add(capsuleMesh(shoulder, elbow, 0.017, cbSkin));
      cbGroup.add(capsuleMesh(elbow, tip, 0.013, cbSkin));
    }
  }
  for (let i = 0; i < 5; i++) {
    const t = new THREE.Mesh(new THREE.ConeGeometry(0.008, 0.032, 4), cbTeeth);
    t.position.set((i - 2) * 0.018, 0.72, -0.27);
    t.rotation.x = Math.PI * 0.85;
    cbGroup.add(t);
  }
  chestburster = cbGroup;

  // White contoured examination bed + suspended multi-jointed diagnostic scanner arm
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x8b959e, metalness: 0.78, roughness: 0.26 });
  const whiteBedMat = new THREE.MeshStandardMaterial({ color: 0xf4f2ec, roughness: 0.34, metalness: 0.1 });
  const padBedMat = new THREE.MeshStandardMaterial({ color: 0xe8e5dc, roughness: 0.72, metalness: 0.04 });
  box(1.15, 0.52, 0.56, 0, y0 + 0.26, 1.2, whiteBedMat, true);
  box(2.25, 0.12, 0.92, 0, y0 + 0.84, 1.2, whiteBedMat, true);
  box(2.14, 0.06, 0.82, 0, y0 + 0.93, 1.2, padBedMat, true);
  // Multi-jointed overhead X-ray / diagnostic scanner arm
  box(0.24, 0.95, 0.24, 0, y0 + 3.92, 1.2, steelMat, false);
  const arm1 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.15, 0.14), whiteBedMat);
  arm1.position.set(0.28, y0 + 3.15, 1.2); arm1.rotation.z = 0.52;
  addObj(arm1);
  const arm2 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.95, 0.12), steelMat);
  arm2.position.set(0.22, y0 + 2.38, 1.2); arm2.rotation.z = -0.45;
  addObj(arm2);
  const scanRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.42, 0.055, 10, 24),
    new THREE.MeshStandardMaterial({ color: 0x1e242a, emissive: 0x4ef0ff, emissiveIntensity: 0.75, metalness: 0.6 })
  );
  scanRing.rotation.x = Math.PI / 2;
  scanRing.position.set(0, y0 + 1.92, 1.2);
  addObj(scanRing);

  // Bright sterile overhead light panels & surgical lamp
  const panelGlow = new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0xf4fffd, emissiveIntensity: 1.35 });
  for (const pz of [-1.4, 1.2, 4.2]) {
    const pnl = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.06, 0.85), panelGlow);
    pnl.position.set(0, y0 + opH - 0.02, pz);
    addObj(pnl);
  }
  const surgLight = new THREE.PointLight(0xf2fffc, 2.5, 15, 1.4);
  surgLight.position.set(0, y0 + 3.2, 1.2);
  addObj(surgLight);
  const labAreaLight = new THREE.PointLight(0xeefaff, 1.8, 12, 1.5);
  labAreaLight.position.set(2.5, y0 + 3.2, 4.8);
  addObj(labAreaLight);

  // Dead alien on the operating table
  const deadAlien = createAlienRig();
  deadAlien.isDead = true;
  deadAlien.root.position.set(-0.62, y0 + 1.04, 1.22);
  deadAlien.root.rotation.order = 'YXZ';
  deadAlien.root.rotation.set(0, 0, -Math.PI / 2);
  deadAlien.jaw.rotation.x = -0.22;
  deadAlien.inner.visible = false;
  deadAlien.throat.visible = false;
  deadAlien.mawLight.intensity = 0;
  for (const eye of deadAlien.eyes) {
    if (eye.userData.pupil) eye.userData.pupil.material.color.setHex(0x1a2218);
  }

  // Green acid blood dripping from the table into a melted hole in the floor
  const acidMat = new THREE.MeshStandardMaterial({
    color: 0x39ff4a, emissive: 0x28d638, emissiveIntensity: 1.35, roughness: 0.15, transparent: true, opacity: 0.88
  });
  for (let i = 0; i < 4; i++) {
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), acidMat);
    drop.scale.set(0.8, 1.6, 0.8);
    drop.position.set(0.55, y0 + 0.92 - i * 0.22, 1.45);
    addObj(drop);
    opAcidDrops.push({ mesh: drop, topY: y0 + 0.9, botY: y0 + 0.02, phase: i * 0.25 });
  }
  const holeVoid = new THREE.Mesh(
    new THREE.CircleGeometry(0.48, 20),
    new THREE.MeshBasicMaterial({ color: 0x020302 })
  );
  holeVoid.rotation.x = -Math.PI / 2;
  holeVoid.position.set(0.55, y0 + 0.014, 1.45);
  addObj(holeVoid);
  const acidRim = new THREE.Mesh(
    new THREE.RingGeometry(0.46, 0.6, 24),
    acidMat
  );
  acidRim.rotation.x = -Math.PI / 2;
  acidRim.position.set(0.55, y0 + 0.018, 1.45);
  addObj(acidRim);
  const acidLight = new THREE.PointLight(0x39ff4a, 1.35, 4.5, 2);
  acidLight.position.set(0.55, y0 + 0.35, 1.45);
  addObj(acidLight);

  // IV stand & dual IV drip into dead alien's dome and arm
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xc2cbd2, metalness: 0.88, roughness: 0.18 });
  const ivX = 1.36;
  const ivZ = 0.68;
  const ivPole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 2.08, 10), chromeMat);
  ivPole.position.set(ivX, y0 + 1.04, ivZ);
  ivPole.castShadow = true;
  addObj(ivPole);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const leg = capsuleMesh(v3(ivX, y0 + 0.05, ivZ), v3(ivX + Math.cos(a) * 0.24, y0 + 0.03, ivZ + Math.sin(a) * 0.24), 0.014, chromeMat);
    addObj(leg);
  }
  const ivBar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.018, 0.018), chromeMat);
  ivBar.position.set(ivX, y0 + 2.06, ivZ);
  addObj(ivBar);
  const ivBagMat = new THREE.MeshStandardMaterial({
    color: 0x76ffe2, emissive: 0x165e4c, emissiveIntensity: 0.55, transparent: true, opacity: 0.68, roughness: 0.18
  });
  const ivTubeMat = new THREE.MeshStandardMaterial({
    color: 0x98ffe8, emissive: 0x12483c, emissiveIntensity: 0.35, transparent: true, opacity: 0.82, roughness: 0.25
  });
  const hubMat = new THREE.MeshStandardMaterial({ color: 0xd9483b, roughness: 0.35, metalness: 0.2 });
  for (const bx of [-0.09, 0.09]) {
    const bag = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.2, 0.045), ivBagMat);
    bag.position.set(ivX + bx, y0 + 1.88, ivZ);
    addObj(bag);
    const chamber = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.07, 8), ivBagMat);
    chamber.position.set(ivX + bx, y0 + 1.72, ivZ);
    addObj(chamber);
  }
  // Tube 1: into alien's dome
  const domeCurve = new THREE.CatmullRomCurve3([
    v3(ivX + 0.09, y0 + 1.68, ivZ),
    v3(1.42, y0 + 1.32, 0.84),
    v3(1.24, y0 + 1.18, 1.04),
    v3(1.08, y0 + 1.14, 1.16)
  ]);
  addObj(new THREE.Mesh(new THREE.TubeGeometry(domeCurve, 20, 0.008, 6, false), ivTubeMat));
  const domeHub = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.012, 0.045, 8), hubMat);
  domeHub.position.set(1.08, y0 + 1.14, 1.16);
  domeHub.rotation.set(0.6, 0, 0.5);
  addObj(domeHub);
  // Tube 2: into alien's arm
  const armCurve = new THREE.CatmullRomCurve3([
    v3(ivX - 0.09, y0 + 1.68, ivZ),
    v3(1.05, y0 + 1.38, 0.78),
    v3(0.68, y0 + 1.26, 0.88),
    v3(0.42, y0 + 1.25, 1.01)
  ]);
  addObj(new THREE.Mesh(new THREE.TubeGeometry(armCurve, 22, 0.008, 6, false), ivTubeMat));
  const armHub = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.01, 0.04, 8), hubMat);
  armHub.position.set(0.42, y0 + 1.25, 1.01);
  armHub.rotation.set(0.7, 0, -0.35);
  addObj(armHub);

  // Vitals / ECG monitor cart with flatline display
  const cartMat = new THREE.MeshStandardMaterial({ color: 0x3b424a, metalness: 0.65, roughness: 0.35 });
  const cartGroup = new THREE.Group();
  cartGroup.position.set(-1.68, y0, 0.72);
  cartGroup.rotation.y = 0.42;
  addObj(cartGroup);
  function cartPart(w, h, d, x, y, z, mat) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    cartGroup.add(m);
    return m;
  }
  cartPart(0.52, 0.04, 0.44, 0, 0.16, 0, steelMat);
  cartPart(0.52, 0.04, 0.44, 0, 0.92, 0, steelMat);
  for (const cx of [-0.22, 0.22]) {
    for (const cz of [-0.18, 0.18]) cartPart(0.035, 0.9, 0.035, cx, 0.46, cz, chromeMat);
  }
  cartPart(0.42, 0.34, 0.28, 0, 1.11, 0, cartMat);
  const ecgTex = makeCanvas(256, 192, (g, w, h) => {
    g.fillStyle = '#04120c';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#0d3624';
    g.lineWidth = 1;
    for (let x = 0; x < w; x += 24) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    for (let y = 0; y < h; y += 24) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.strokeStyle = '#ff3838';
    g.lineWidth = 4;
    g.beginPath(); g.moveTo(14, 108); g.lineTo(w - 14, 108); g.stroke();
    g.fillStyle = '#ff5a52';
    g.font = '700 28px ui-monospace, monospace';
    g.fillText('0 BPM', 18, 42);
    g.fillStyle = '#ffd27a';
    g.font = '600 18px ui-monospace, monospace';
    g.fillText('SPECIMEN DECEASED', 18, 162);
  });
  const ecgScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.35, 0.25),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: ecgTex, emissiveIntensity: 1.0 })
  );
  ecgScreen.position.set(0, 1.12, 0.145);
  cartGroup.add(ecgScreen);
  const cableCurve = new THREE.CatmullRomCurve3([
    v3(-1.48, y0 + 0.96, 0.84),
    v3(-1.12, y0 + 0.78, 0.96),
    v3(-0.42, y0 + 0.98, 1.04),
    v3(0.55, y0 + 1.12, 1.14)
  ]);
  addObj(new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 18, 0.009, 6, false), new THREE.MeshStandardMaterial({ color: 0x16191d, roughness: 0.6 })));

  // Surgical instrument tray (Mayo stand) with tools and specimen vials
  const trayX = -1.42;
  const trayZ = 1.82;
  const trayStand = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.94, 10), chromeMat);
  trayStand.position.set(trayX, y0 + 0.47, trayZ);
  addObj(trayStand);
  box(0.46, 0.03, 0.36, trayX, y0 + 0.015, trayZ, steelMat, false);
  box(0.54, 0.028, 0.42, trayX, y0 + 0.95, trayZ, chromeMat, true);
  // Handheld laser scalpel (modified French mini gas welder), forceps & surgical tools
  for (let i = 0; i < 4; i++) {
    const tool = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.01, 0.22 - (i % 2) * 0.04), chromeMat);
    tool.position.set(trayX - 0.14 + i * 0.055, y0 + 0.97, trayZ + 0.04);
    tool.rotation.y = (i - 1.5) * 0.08;
    addObj(tool);
  }
  const laserBody = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.18, 10), new THREE.MeshStandardMaterial({ color: 0xd4a44a, metalness: 0.85, roughness: 0.25 }));
  laserBody.rotation.x = Math.PI / 2;
  laserBody.position.set(trayX + 0.04, y0 + 0.985, trayZ - 0.04);
  addObj(laserBody);
  const laserTip = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.014, 0.08, 8), new THREE.MeshStandardMaterial({ color: 0x052028, emissive: 0x4ef0ff, emissiveIntensity: 1.6 }));
  laserTip.rotation.x = Math.PI / 2;
  laserTip.position.set(trayX + 0.04, y0 + 0.985, trayZ - 0.16);
  addObj(laserTip);
  for (let v = 0; v < 2; v++) {
    const vial = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.11, 10), acidMat);
    vial.position.set(trayX + 0.15, y0 + 1.02, trayZ - 0.08 + v * 0.12);
    addObj(vial);
  }

  // Dual pressurized gas / oxygen cylinders
  const tankMat = new THREE.MeshStandardMaterial({ color: 0x24483a, metalness: 0.48, roughness: 0.36 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a44a, metalness: 0.85, roughness: 0.25 });
  for (const tx of [-3.95, -3.65]) {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.38, 16), tankMat);
    tank.position.set(tx, y0 + 0.69, 0.45);
    tank.castShadow = true;
    addObj(tank);
    const domeTop = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), tankMat);
    domeTop.position.set(tx, y0 + 1.38, 0.45);
    addObj(domeTop);
    const valve = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.12, 8), brassMat);
    valve.position.set(tx, y0 + 1.52, 0.45);
    addObj(valve);
  }

  // Office-style desk in Operating Room
  const deskX = -3.3;
  const deskZ = 4.5;
  const deskWood = new THREE.MeshStandardMaterial({ color: 0x3b2d22, roughness: 0.65, metalness: 0.12 });
  const deskMetal = new THREE.MeshStandardMaterial({ color: 0x262b30, metalness: 0.6, roughness: 0.4 });
  box(1.5, 0.06, 0.78, deskX, y0 + 0.75, deskZ, deskWood, true);
  box(0.42, 0.72, 0.72, deskX + 0.5, y0 + 0.36, deskZ, deskMetal, true);
  for (const lz of [-0.33, 0.33]) {
    box(0.05, 0.72, 0.05, deskX - 0.68, y0 + 0.36, deskZ + lz, deskMetal, true);
  }
  // Small office monitor & keyboard on desk
  box(0.46, 0.3, 0.04, deskX - 0.28, y0 + 0.98, deskZ + 0.22, deskMetal, true);
  box(0.08, 0.12, 0.08, deskX - 0.28, y0 + 0.82, deskZ + 0.22, deskMetal, false);
  box(0.38, 0.02, 0.14, deskX - 0.28, y0 + 0.79, deskZ - 0.02, deskMetal, false);

  // Fallen-over office chair behind/next to desk
  const chairGroup = new THREE.Group();
  chairGroup.position.set(deskX - 0.05, y0 + 0.26, deskZ - 0.85);
  chairGroup.rotation.order = 'YXZ';
  chairGroup.rotation.set(0.2, 0.45, Math.PI / 2 - 0.08);
  addObj(chairGroup);
  const chairPad = new THREE.MeshStandardMaterial({ color: 0x1e2228, roughness: 0.78, metalness: 0.08 });
  function chPart(w, h, d, x, y, z, mat) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    chairGroup.add(m);
    return m;
  }
  chPart(0.48, 0.07, 0.46, 0, 0, 0, chairPad);
  chPart(0.44, 0.52, 0.07, 0, 0.28, -0.22, chairPad);
  chPart(0.05, 0.32, 0.05, 0, -0.18, 0, deskMetal);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const leg = capsuleMesh(v3(0, -0.32, 0), v3(Math.cos(a) * 0.28, -0.36, Math.sin(a) * 0.28), 0.018, deskMetal);
    chairGroup.add(leg);
  }

  // Large set of keys on the desk
  opKeysGroup = new THREE.Group();
  opKeysGroup.position.set(deskX + 0.28, y0 + 0.795, deskZ - 0.1);
  addObj(opKeysGroup);
  const medCardMat = new THREE.MeshStandardMaterial({
    color: 0xff4d3a, emissive: 0xb82218, emissiveIntensity: 0.85, roughness: 0.25, metalness: 0.4
  });
  const medCardMesh = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.012, 0.14), medCardMat);
  medCardMesh.rotation.y = -0.28;
  opKeysGroup.add(medCardMesh);
  const medStripe = new THREE.Mesh(
    new THREE.BoxGeometry(0.20, 0.014, 0.03),
    new THREE.MeshStandardMaterial({ color: 0x111518, emissive: 0x4ef0ff, emissiveIntensity: 0.6 })
  );
  medStripe.position.set(0, 0.002, -0.03); medStripe.rotation.y = -0.28;
  opKeysGroup.add(medStripe);
  const keyHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.35, 0.45),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })
  );
  keyHit.position.set(0, 0.08, 0);
  keyHit.layers.set(1);
  keyHit.userData.kind = 'opKeys';
  opKeysGroup.add(keyHit);
  interactables.push(keyHit);
  const deskLight = new THREE.PointLight(0xffdfb0, 0.9, 4.0, 2);
  deskLight.position.set(deskX + 0.25, y0 + 1.45, deskZ - 0.1);
  addObj(deskLight);

  // Quarantine Glass Partition (z = 2.95, x in [2.5, 5.15])
  const qGlassMat = new THREE.MeshStandardMaterial({ color: 0xb6f4ff, transparent: true, opacity: 0.24, roughness: 0.08, metalness: 0.5, side: THREE.DoubleSide, depthWrite: false });
  box(2.65, 2.35, 0.04, 3.82, y0 + 1.175, 2.95, qGlassMat, false);
  box(0.08, 2.45, 0.08, 2.50, y0 + 1.225, 2.95, whiteBedMat, true);
  box(2.70, 0.08, 0.08, 3.82, y0 + 2.38, 2.95, whiteBedMat, true);

  // Wall Vital-Sign Monitor Banks (Heart Rate, Respiration, Brain Activity)
  const vitalTitles = ['HEART RATE // 72 BPM', 'RESPIRATION // 18 RPM', 'BRAIN ACTIVITY // EEG'];
  const vitalColors = ['#39ff88', '#4ef0ff', '#ffb03a'];
  for (let v = 0; v < 3; v++) {
    const vx = -1.8 + v * 1.8;
    box(1.35, 0.65, 0.16, vx, y0 + 2.15, 6.08, new THREE.MeshStandardMaterial({ color: 0x22282e, metalness: 0.6, roughness: 0.4 }), true);
    const vTex = makeCanvas(256, 128, (g, w, h) => {
      g.fillStyle = '#04120c'; g.fillRect(0, 0, w, h);
      g.strokeStyle = vitalColors[v]; g.lineWidth = 4; g.strokeRect(5, 5, w - 10, h - 10);
      g.fillStyle = vitalColors[v]; g.font = '700 18px ui-monospace, monospace';
      g.fillText(vitalTitles[v], 14, 30);
      g.lineWidth = 3; g.beginPath();
      for (let px = 14; px <= w - 14; px += 8) {
        const py = 80 + Math.sin(px * 0.18 + v * 2) * (12 + v * 4);
        if (px === 14) g.moveTo(px, py); else g.lineTo(px, py);
      }
      g.stroke();
    });
    const vScr = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.50), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: vTex, emissiveIntensity: 1.15 }));
    vScr.position.set(vx, y0 + 2.15, 5.99);
    vScr.rotation.y = Math.PI;
    addObj(vScr);
  }

  // Science & Specimen Analytical Workbench (x in [2.6, 5.0], z in [4.6, 5.9])
  box(2.4, 0.90, 1.3, 3.8, y0 + 0.45, 5.25, whiteBedMat, true);
  box(2.46, 0.05, 1.36, 3.8, y0 + 0.925, 5.25, steelMat, true);

  // 1) Glass Specimen Containment Tube with curled-up dead Facehugger inside
  const tubeX = 3.05, tubeZ = 5.25;
  const specJar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.62, 18), qGlassMat);
  specJar.position.set(tubeX, y0 + 1.26, tubeZ);
  addObj(specJar);
  box(0.46, 0.06, 0.46, tubeX, y0 + 0.98, tubeZ, deskMetal, false);
  box(0.46, 0.06, 0.46, tubeX, y0 + 1.58, tubeZ, deskMetal, false);
  const fhMat = new THREE.MeshStandardMaterial({ color: 0xc8b496, roughness: 0.48 });
  const fhBody = new THREE.Mesh(new THREE.SphereGeometry(0.10, 12, 10), fhMat);
  fhBody.scale.set(1.0, 0.55, 1.35);
  fhBody.position.set(tubeX, y0 + 1.12, tubeZ);
  addObj(fhBody);
  for (let l = 0; l < 8; l++) {
    const a = (l / 8) * Math.PI * 2;
    const leg = capsuleMesh(v3(tubeX + Math.cos(a) * 0.08, y0 + 1.12, tubeZ + Math.sin(a) * 0.08), v3(tubeX + Math.cos(a) * 0.14, y0 + 1.22, tubeZ + Math.sin(a) * 0.14), 0.015, fhMat);
    addObj(leg);
  }
  const specLight = new THREE.PointLight(0x4ef0ff, 1.0, 3.2, 2);
  specLight.position.set(tubeX, y0 + 1.55, tubeZ);
  addObj(specLight);

  // 2) Binocular Microscope, Illuminated Viewing Slides, Glass Beakers & Chemical Bottles
  const mX = 3.82, mZ = 5.15;
  box(0.22, 0.04, 0.26, mX, y0 + 0.97, mZ, steelMat, false);
  box(0.06, 0.24, 0.06, mX, y0 + 1.10, mZ + 0.07, deskMetal, false);
  const mTube = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.18, 10), steelMat);
  mTube.position.set(mX, y0 + 1.22, mZ); mTube.rotation.x = -0.35; addObj(mTube);
  const slideGlow = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.012, 0.08), new THREE.MeshBasicMaterial({ color: 0x4ef0ff }));
  slideGlow.position.set(mX, y0 + 1.04, mZ - 0.02); addObj(slideGlow);
  for (let b = 0; b < 3; b++) {
    const beaker = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.14 + b * 0.03, 10), b === 1 ? acidMat : qGlassMat);
    beaker.position.set(3.48 + b * 0.14, y0 + 1.03, 5.52);
    addObj(beaker);
  }

  // 3) Motion Tracker Components (modified portable TV housing, green radar screen, grip & wiring)
  const mtX = 4.55, mtZ = 5.20;
  box(0.32, 0.22, 0.24, mtX, y0 + 1.06, mtZ, deskMetal, true);
  const mtScr = new THREE.Mesh(
    new THREE.PlaneGeometry(0.22, 0.16),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x39ff88, emissiveIntensity: 1.25 })
  );
  mtScr.position.set(mtX, y0 + 1.07, mtZ - 0.122);
  mtScr.rotation.y = Math.PI;
  addObj(mtScr);
  box(0.06, 0.14, 0.06, mtX, y0 + 0.97, mtZ + 0.14, steelMat, false);
}

function buildEngineRoom(y0) {
  const erH = 6.4;
  const erDx = 14.5;
  const erFloor = repeatedMat(sharedFloorTex, 8, 8, 0.82, 0.25);
  const erWall = repeatedMat(sharedWallTex, 8, 4, 0.80, 0.22);
  const erCeil = repeatedMat(sharedCeilTex, 8, 8, 0.88, 0.10);
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x20262c, metalness: 0.72, roughness: 0.36 });
  const copperMat = new THREE.MeshStandardMaterial({ color: 0x8c5a3c, metalness: 0.78, roughness: 0.34 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x7e8892, metalness: 0.85, roughness: 0.26 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4a838, metalness: 0.68, roughness: 0.32, emissive: 0x2a1c04, emissiveIntensity: 0.25 });
  const treadMat = new THREE.MeshStandardMaterial({ color: 0x181a1d, roughness: 0.85, metalness: 0.2 });
  const coreGlowMat = new THREE.MeshStandardMaterial({ color: 0x052838, emissive: 0x4ef0ff, emissiveIntensity: 1.75, roughness: 0.15 });
  const steamMat = new THREE.MeshStandardMaterial({ color: 0xd8e8f0, transparent: true, opacity: 0.28, roughness: 0.9, depthWrite: false });
  const waterMat = new THREE.MeshStandardMaterial({ color: 0x9ee8ff, transparent: true, opacity: 0.75, roughness: 0.1 });
  const yellowMat = new THREE.MeshStandardMaterial({ color: 0xd99a26, roughness: 0.45, metalness: 0.25 });
  const opDoorMat = new THREE.MeshStandardMaterial({ color: 0x262d34, metalness: 0.55, roughness: 0.4 });

  // Main Engine Room + connected Engineering/Garage Bay: x in [-7.5, 5.7], z in [-12.5, -0.5]
  box(13.2, 0.24, 12.0, -0.9, y0 - 0.12, -6.5, erFloor, false);
  box(13.2, 0.18, 12.0, -0.9, y0 + erH + 0.09, -6.5, erCeil, false);
  box(0.18, erH, 12.0, -7.5 - 0.09, y0 + erH / 2, -6.5, erWall, false);
  box(0.18, erH, 12.0, 5.7 + 0.09, y0 + erH / 2, -6.5, erWall, false);

  // North wall (z = -12.5) with Engine Room doorway at x = 0 from the short hallway
  box(6.7, erH, 0.18, -4.15, y0 + erH / 2, -12.5 - 0.09, erWall, false);
  box(4.9, erH, 0.18, 3.25, y0 + erH / 2, -12.5 - 0.09, erWall, false);
  box(1.6, erH - 2.34, 0.18, 0, y0 + 2.34 + (erH - 2.34) / 2, -12.5 - 0.09, erWall, false);
  engDoorMesh = box(1.6, 2.34, 0.08, 0, y0 + 1.17, -12.5, opDoorMat, true);
  engDoorMesh.userData.kind = 'engDoor';
  interactables.push(engDoorMesh);
  dressNostromoDoor(engDoorMesh, 1.6, 2.34, 0.08, { axis: 'z', icons: ['exhaust', 'radiation', 'bulkhead'], led: 'amber' });
  const engTex = makeCanvas(512, 128, (g, w, h) => {
    g.fillStyle = '#0a1214'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ff9a3a'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#ffd69a'; g.font = '700 44px ui-monospace, monospace';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('ENGINE ROOM', w / 2, h / 2);
  });
  const engSign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.4, 0.34),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xff9a3a, emissiveMap: engTex, emissiveIntensity: 1.25 })
  );
  engSign.position.set(0, y0 + 2.68, -12.60);
  engSign.rotation.y = Math.PI;
  addObj(engSign);

  // South wall (z = UPPER_Z_FAR = -0.5) with EXIT hatch at x = UPPER_EXIT_X (0.0) leading directly to Escape Tunnel
  const uExitGap = 1.56;
  const uExitL = UPPER_EXIT_X - uExitGap / 2;
  const uExitR = UPPER_EXIT_X + uExitGap / 2;
  const sLeftW = uExitL - (-7.5);
  box(sLeftW, erH, 0.18, -7.5 + sLeftW / 2, y0 + erH / 2, UPPER_Z_FAR + 0.09, erWall, false);
  const sRightW = 5.7 - uExitR;
  box(sRightW, erH, 0.18, uExitR + sRightW / 2, y0 + erH / 2, UPPER_Z_FAR + 0.09, erWall, false);
  box(uExitGap, erH - 2.35, 0.18, UPPER_EXIT_X, y0 + 2.35 + (erH - 2.35) / 2, UPPER_Z_FAR + 0.09, erWall, false);
  upperExitDoorMesh = box(1.52, 2.34, 0.1, UPPER_EXIT_X, y0 + 1.17, UPPER_Z_FAR + 0.09, opDoorMat, true);
  upperExitDoorMesh.userData.kind = 'upperExit';
  interactables.push(upperExitDoorMesh);
  dressNostromoDoor(upperExitDoorMesh, 1.52, 2.34, 0.1, { axis: 'z', iris: true, icons: ['exhaust', 'airlock', 'hazard'], led: 'red' });
  const uExitTex = makeCanvas(512, 128, (g, w, h) => {
    g.fillStyle = '#05120a'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#39ff88'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#7dffa8'; g.font = '700 68px ui-monospace, monospace';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('EXIT', w / 2, h / 2);
  });
  const uExitSign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.3, 0.36),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x39ff88, emissiveMap: uExitTex, emissiveIntensity: 1.35 })
  );
  uExitSign.position.set(UPPER_EXIT_X, y0 + 2.68, UPPER_Z_FAR - 0.02);
  uExitSign.rotation.y = Math.PI;
  addObj(uExitSign);

  for (const [lx, lz] of [[3.0, -6.3], [0.0, -9.5], [0.0, -3.1], [-5.0, -6.3]]) {
    const el = new THREE.PointLight(0xffb86a, 1.35, 14, 1.6);
    el.position.set(lx, y0 + erH - 0.6, lz);
    addObj(el);
  }
  const coreLight = new THREE.PointLight(0x4ef0ff, 2.4, 12, 1.5);
  coreLight.position.set(0.0, y0 + 2.4, -6.3);
  addObj(coreLight);

  // 1) Nuclear Fusion Reactor Core (0.0, y0, -6.3) with glowing vertical columns, shielding & coolant override console
  const rx = 0.0, rz = -6.3;
  const rBase = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.70, 0.72, 16), trimMat);
  rBase.position.set(rx, y0 + 0.36, rz); addObj(rBase);
  const rCrown = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.45, 0.85, 16), trimMat);
  rCrown.position.set(rx, y0 + erH - 0.45, rz); addObj(rCrown);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, erH - 1.2, 14), coreGlowMat);
    col.position.set(rx + Math.cos(a) * 0.72, y0 + erH / 2, rz + Math.sin(a) * 0.72); addObj(col);
  }
  for (const ry of [1.6, 3.0, 4.4]) {
    const shield = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.14, 10, 20), steelMat);
    shield.rotation.x = Math.PI / 2; shield.position.set(rx, y0 + ry, rz); addObj(shield);
  }
  box(0.65, 1.05, 1.15, rx + 1.42, y0 + 0.525, rz, trimMat, true);
  const sdTex = makeCanvas(256, 128, (g, w, h) => {
    g.fillStyle = '#04140c'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ff9a3a'; g.lineWidth = 4; g.strokeRect(5, 5, w - 10, h - 10);
    g.fillStyle = '#ffd27a'; g.font = '700 20px ui-monospace, monospace'; g.fillText('COOLANT OVERRIDE', 14, 42);
    g.fillStyle = '#4ef0ff'; g.fillText('CORE TEMP: NOMINAL', 14, 88);
  });
  const sdScr = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.36), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: sdTex, emissiveIntensity: 1.1 }));
  sdScr.position.set(rx + 1.76, y0 + 1.12, rz); sdScr.rotation.y = Math.PI / 2; addObj(sdScr);

  // 2) Canberra Bomber Jet Engines: 4 massive coppery-steel vertical support columns
  for (const [cx, cz] of [[2.3, -9.2], [2.3, -3.4], [-2.3, -9.2], [-2.3, -3.4]]) {
    const casing = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.64, erH, 18), copperMat);
    casing.position.set(cx, y0 + erH / 2, cz); casing.castShadow = true; addObj(casing);
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.56, 1.1, 16), steelMat);
    cone.position.set(cx, y0 + 0.55, cz); addObj(cone);
    for (const fy of [1.4, 2.6, 3.8, 5.0]) {
      const flange = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.06, 8, 18), trimMat);
      flange.rotation.x = Math.PI / 2; flange.position.set(cx, y0 + fy, cz); addObj(flange);
    }
  }

  // 3) Gold-Painted Earthmovers & Salvage Rigs in the connected Garage Bay (x ~ -5.6)
  function addGoldCrawler(gx, gz, isDozer) {
    const cg = new THREE.Group();
    cg.position.set(gx, y0, gz); cg.rotation.y = Math.PI / 2; addObj(cg);
    for (const tx of [-0.75, 0.75]) {
      const tr = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.48, 2.1), treadMat);
      tr.position.set(tx, 0.24, 0); tr.castShadow = true; cg.add(tr);
    }
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.75, 1.75), goldMat);
    body.position.set(0, 0.72, -0.08); body.castShadow = true; cg.add(body);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.65, 0.85), trimMat);
    cab.position.set(0, 1.38, -0.25); cg.add(cab);
    if (isDozer) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.72, 0.16), goldMat);
      blade.position.set(0, 0.42, 1.25); blade.rotation.x = -0.18; cg.add(blade);
    } else {
      const boom = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 1.65), goldMat);
      boom.position.set(0, 1.48, 0.75); boom.rotation.x = -0.45; cg.add(boom);
    }
  }
  addGoldCrawler(-5.6, -9.0, true);
  addGoldCrawler(-5.6, -3.6, false);

  // 4) Catwalks, metal grilles, overhead dripping pipes, pressure valves & venting steam
  for (const cz of [-11.5, -1.5]) {
    box(12.6, 0.12, 1.6, -0.9, y0 + 2.85, cz, steelMat, false);
    box(12.6, 0.05, 0.05, -0.9, y0 + 3.78, cz + (cz < -6 ? 0.75 : -0.75), yellowMat, false);
    for (let px = -6.5; px <= 4.5; px += 2.2) {
      box(0.05, 0.92, 0.05, px, y0 + 3.31, cz + (cz < -6 ? 0.75 : -0.75), trimMat, false);
    }
  }
  for (const pz of [-8.4, -6.3, -4.2]) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 12.8, 10), steelMat);
    pipe.rotation.z = Math.PI / 2; pipe.position.set(-0.9, y0 + erH - 0.55, pz); addObj(pipe);
    const valve = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 6, 12), new THREE.MeshStandardMaterial({ color: 0xc4281c, roughness: 0.4 }));
    valve.position.set(1.7, y0 + erH - 0.85, pz); addObj(valve);
  }
  for (let i = 0; i < 6; i++) {
    const dx = 3.0 - (i % 3) * 1.4, dz = -8.4 + Math.floor(i / 3) * 4.2;
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 5), waterMat);
    drop.scale.set(0.75, 1.6, 0.75); drop.position.set(dx, y0 + erH - 0.65, dz); addObj(drop);
    engDripDrops.push({ mesh: drop, topY: y0 + erH - 0.65, botY: y0 + 0.05, phase: i * 0.19 });
  }
  for (let s = 0; s < 4; s++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), steamMat);
    puff.position.set(2.7 - s * 1.6, y0 + 3.2, s % 2 === 0 ? -8.4 : -4.2); addObj(puff);
    engSteamPuffs.push({ mesh: puff, baseY: y0 + 3.0, phase: s * 0.25 });
  }

  // 5) Engineering Technician Samuel Brett inside the Engine Room
  brettNpcGroup = new THREE.Group();
  brettNpcGroup.position.set(1.4, y0, -7.8);
  brettNpcGroup.rotation.y = yawForForward(new THREE.Vector3(-1, 0, 1));
  addObj(brettNpcGroup);
  const bJumpMat = new THREE.MeshStandardMaterial({ color: 0x4d6072, roughness: 0.78 });
  const bUnderMat = new THREE.MeshStandardMaterial({ color: 0xd8d6ce, roughness: 0.8 });
  const bSkinMat = new THREE.MeshStandardMaterial({ color: 0xc9a88e, roughness: 0.56 });
  const bKerchiefMat = new THREE.MeshStandardMaterial({ color: 0xa8342e, roughness: 0.82 });
  const bWristBandMat = new THREE.MeshStandardMaterial({ color: 0x2e649a, roughness: 0.85 });
  const bSneakerMat = new THREE.MeshStandardMaterial({ color: 0x3e444a, roughness: 0.72 });
  const bSoleMat = new THREE.MeshStandardMaterial({ color: 0xe6e4dc, roughness: 0.65 });
  const bCapRedMat = new THREE.MeshStandardMaterial({ color: 0xa82820, roughness: 0.72 });
  const bPatchMat = new THREE.MeshStandardMaterial({ color: 0xd4882a, roughness: 0.5 });
  const hawaiiTex = makeCanvas(256, 256, (g, w, h) => {
    g.fillStyle = '#265c8a'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#e8f0f6';
    for (let y = 18; y < h; y += 52) {
      for (let x = 18; x < w; x += 52) {
        const ox = x + ((y / 52) % 2) * 20;
        g.beginPath(); g.arc(ox, y, 8, 0, Math.PI * 2); g.fill();
        g.fillRect(ox - 12, y - 3, 24, 6);
        g.fillRect(ox - 3, y - 12, 6, 24);
      }
    }
  });
  const bHawaiiMat = new THREE.MeshStandardMaterial({ map: hawaiiTex, roughness: 0.74 });
  const capFrontTex = makeCanvas(128, 64, (g, w, h) => {
    g.fillStyle = '#e8e4dc'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#d4882a'; g.fillRect(24, 24, w - 48, 10);
    g.fillStyle = '#1d4f91'; g.font = '700 18px ui-monospace, monospace';
    g.textAlign = 'center'; g.fillText('NOSTROMO', w / 2, 46);
  });
  const bCapFrontMat = new THREE.MeshStandardMaterial({ map: capFrontTex, roughness: 0.68 });

  // Slate-blue utility jumpsuit legs + scuffed low-top canvas sneakers with white rubber soles
  brettNpcGroup.add(capsuleMesh(v3(-0.09, 0.86, 0), v3(-0.10, 0.42, 0), 0.072, bJumpMat));
  brettNpcGroup.add(capsuleMesh(v3(-0.10, 0.42, 0), v3(-0.10, 0.08, 0), 0.064, bJumpMat));
  brettNpcGroup.add(capsuleMesh(v3(0.09, 0.86, 0), v3(0.10, 0.42, 0), 0.072, bJumpMat));
  brettNpcGroup.add(capsuleMesh(v3(0.10, 0.42, 0), v3(0.10, 0.08, 0), 0.064, bJumpMat));
  for (const sx of [-0.10, 0.10]) {
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.06, 0.20), bSneakerMat);
    shoe.position.set(sx, 0.045, -0.04); brettNpcGroup.add(shoe);
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.106, 0.022, 0.206), bSoleMat);
    sole.position.set(sx, 0.011, -0.04); brettNpcGroup.add(sole);
  }
  // Gray/white crew-neck undershirt + open untucked blue Hawaiian-print shirt + jumpsuit patches
  const bTorso = capsuleMesh(v3(0, 0.90, 0), v3(0, 1.38, 0), 0.145, bHawaiiMat);
  bTorso.scale.set(1.25, 1.0, 0.88); brettNpcGroup.add(bTorso);
  const bUnderChest = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.44, 0.06), bUnderMat);
  bUnderChest.position.set(0, 1.15, -0.115); brettNpcGroup.add(bUnderChest);
  const bChestPatch = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.035, 0.02), bPatchMat);
  bChestPatch.position.set(0.09, 1.28, -0.125); brettNpcGroup.add(bChestPatch);
  // Faded red cloth bandana/neck kerchief tied loosely around his neck
  const bKerchief = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.024, 8, 14), bKerchiefMat);
  bKerchief.rotation.x = Math.PI / 2; bKerchief.position.set(0, 1.42, -0.01); brettNpcGroup.add(bKerchief);
  const bKnot = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.03), bKerchiefMat);
  bKnot.position.set(0.02, 1.37, -0.115); brettNpcGroup.add(bKnot);
  // Short-sleeve Hawaiian arms + bare forearms + blue terrycloth sweatband on right wrist
  brettNpcGroup.add(capsuleMesh(v3(-0.21, 1.36, 0), v3(-0.23, 1.14, -0.03), 0.056, bHawaiiMat));
  brettNpcGroup.add(capsuleMesh(v3(-0.23, 1.14, -0.03), v3(-0.24, 0.94, -0.06), 0.044, bSkinMat));
  brettNpcGroup.add(capsuleMesh(v3(0.21, 1.36, 0), v3(0.23, 1.14, -0.03), 0.056, bHawaiiMat));
  brettNpcGroup.add(capsuleMesh(v3(0.23, 1.14, -0.03), v3(0.24, 0.94, -0.06), 0.044, bSkinMat));
  const bWristBand = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.055, 10), bWristBandMat);
  bWristBand.position.set(-0.238, 0.98, -0.055); brettNpcGroup.add(bWristBand);
  // Head + red-and-white "Nostromo" trucker cap worn slightly askew
  const bHead = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), bSkinMat);
  bHead.position.set(0, 1.56, 0); brettNpcGroup.add(bHead);
  const bCapGrp = new THREE.Group();
  bCapGrp.position.set(0, 1.59, 0);
  bCapGrp.rotation.set(0, 0.08, -0.10);
  const bCapCrown = new THREE.Mesh(new THREE.SphereGeometry(0.122, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), bCapRedMat);
  bCapGrp.add(bCapCrown);
  const bCapFront = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.075, 0.025), bCapFrontMat);
  bCapFront.position.set(0, 0.045, -0.108); bCapGrp.add(bCapFront);
  const bBrim = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.018, 0.12), bCapRedMat);
  bBrim.position.set(0, 0.005, -0.12); bCapGrp.add(bBrim);
  brettNpcGroup.add(bCapGrp);
  const brettHit = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.85, 0.85), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
  brettHit.position.set(0, 0.92, 0); brettHit.layers.set(1); brettHit.userData.kind = 'brettNpc';
  brettNpcGroup.add(brettHit); interactables.push(brettHit);

  // Ceiling ventilation shaft & adult Xenomorph for Brett's cutscene
  box(1.6, 0.25, 1.6, 2.0, y0 + erH - 0.12, -8.5, new THREE.MeshBasicMaterial({ color: 0x040608 }), false);
  engAlien = createAlienRig();
  engAlien.root.position.set(2.05, y0 + 5.6, -8.45);
  engAlien.root.visible = false;
  const brettBloodMat = new THREE.MeshStandardMaterial({ color: 0x6e0606, emissive: 0x2a0202, roughness: 0.22 });
  brettFloorBlood = new THREE.Mesh(new THREE.CircleGeometry(0.62, 18), brettBloodMat);
  brettFloorBlood.rotation.x = -Math.PI / 2;
  brettFloorBlood.position.set(1.65, y0 + 0.015, -8.10);
  brettFloorBlood.visible = false;
  addObj(brettFloorBlood);
  for (let i = 0; i < 5; i++) {
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.028, 7, 5), brettBloodMat);
    drop.scale.set(0.8, 1.7, 0.8);
    drop.position.set(1.55 + i * 0.10, y0 + 1.5, -8.05 - (i % 2) * 0.14);
    drop.visible = false;
    addObj(drop);
    brettBloodDrips.push({ mesh: drop, x: drop.position.x, z: drop.position.z, topY: y0 + 1.55, botY: y0 + 0.02, phase: i * 0.21 });
  }
}

function buildEscapeTunnel(y0) {
  const tunH = 3.2;
  const tunZ0 = UPPER_Z_FAR + 0.18;
  const tunZ1 = TUNNEL_END_Z;
  const tunLen = tunZ1 - tunZ0;
  const midZ = (tunZ0 + tunZ1) / 2;
  const floorMat = repeatedMat(sharedFloorTex, 2.5, 18, 0.85, 0.16);
  const wallMat = repeatedMat(sharedWallTex, 14, 2, 0.82, 0.18);
  const ceilMat = repeatedMat(sharedCeilTex, 2.5, 18, 0.88, 0.08);

  // Long escape hallway along x = UPPER_EXIT_X (0.0), x in [-1.2, 1.2]
  const tunL = UPPER_EXIT_X - 1.2;
  const tunR = UPPER_EXIT_X + 1.2;
  box(2.4, 0.24, tunLen, UPPER_EXIT_X, y0 - 0.12, midZ, floorMat, false);
  box(2.4, 0.18, tunLen, UPPER_EXIT_X, y0 + tunH + 0.09, midZ, ceilMat, false);
  box(0.18, tunH, tunLen, tunR + 0.09, y0 + tunH / 2, midZ, wallMat, false);
  box(0.18, tunH, tunLen - 2.4, tunL - 0.09, y0 + tunH / 2, tunZ0 + (tunLen - 2.4) / 2, wallMat, false);
  box(2.4, tunH, 0.18, UPPER_EXIT_X, y0 + tunH / 2, tunZ1 + 0.09, wallMat, false);

  for (let lz = 2.0; lz <= 22; lz += 5.5) {
    const tLight = new THREE.PointLight(0xff784a, 0.9, 9, 1.8);
    tLight.position.set(UPPER_EXIT_X, y0 + tunH - 0.4, lz);
    addObj(tLight);
  }

  // Steam Emergency button at the end of the tunnel
  const panelMat = new THREE.MeshStandardMaterial({ color: 0x20262c, metalness: 0.65, roughness: 0.35 });
  box(0.46, 0.56, 0.1, UPPER_EXIT_X, y0 + 1.35, tunZ1 - 0.04, panelMat, true);
  const btnMat = new THREE.MeshStandardMaterial({ color: 0xaa1111, emissive: 0xff2820, emissiveIntensity: 1.4, roughness: 0.25 });
  steamBtnMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.08, 16), btnMat);
  steamBtnMesh.rotation.x = Math.PI / 2;
  steamBtnMesh.position.set(UPPER_EXIT_X, y0 + 1.35, tunZ1 - 0.11);
  steamBtnMesh.userData.kind = 'steamBtn';
  addObj(steamBtnMesh);
  interactables.push(steamBtnMesh);

  const steamTex = makeCanvas(512, 160, (g, w, h) => {
    g.fillStyle = '#180606';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ff4433';
    g.lineWidth = 6;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#ffd2b8';
    g.font = '700 42px ui-monospace, monospace';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('STEAM EMERGENCY', w / 2, h / 2);
  });
  const steamSign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.35, 0.42),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xff4433, emissiveMap: steamTex, emissiveIntensity: 1.3 })
  );
  steamSign.position.set(UPPER_EXIT_X, y0 + 2.02, tunZ1 - 0.02);
  steamSign.rotation.y = Math.PI;
  addObj(steamSign);

  // Right-turn corridor (-X) from x = tunL to ELEV2_X (-18.0) at z = ELEV2_Z (22.8)
  const rightLen = tunL - ELEV2_X;
  const rightMidX = ELEV2_X + rightLen / 2;
  box(rightLen, 0.24, 2.4, rightMidX, y0 - 0.12, ELEV2_Z, floorMat, false);
  box(rightLen, 0.18, 2.4, rightMidX, y0 + tunH + 0.09, ELEV2_Z, ceilMat, false);
  box(rightLen, tunH, 0.18, rightMidX, y0 + tunH / 2, 21.6 - 0.09, wallMat, false);
  box(rightLen, tunH, 0.18, rightMidX, y0 + tunH / 2, 24.0 + 0.09, wallMat, false);
  const rLight = new THREE.PointLight(0x88ffd0, 1.1, 12, 1.8);
  rLight.position.set(-13.0, y0 + tunH - 0.4, ELEV2_Z);
  addObj(rLight);

  // Elevator 2 shaft & cabin rising from y0 (72) to LEVEL3_Y (144)
  const shaft2H = LEVEL3_Y - y0 + 6;
  const shaftMat = repeatedMat(sharedClosetTex, 3, 24, 0.85, 0.2);
  box(0.18, shaft2H, 2.8, -20.5, y0 + shaft2H / 2 - 1, ELEV2_Z, shaftMat, false);
  box(2.7, shaft2H, 0.18, -19.15, y0 + shaft2H / 2 - 1, 21.4, shaftMat, false);
  box(2.7, shaft2H, 0.18, -19.15, y0 + shaft2H / 2 - 1, 24.2, shaftMat, false);

  elev2Group = new THREE.Group();
  elev2Group.position.set(-19.15, y0, ELEV2_Z);
  scene.add(elev2Group);
  const cabMat = new THREE.MeshStandardMaterial({ color: 0x22272e, metalness: 0.6, roughness: 0.42 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x1a2c34, transparent: true, opacity: 0.24, roughness: 0.08, metalness: 0.65, side: THREE.DoubleSide });
  function c2Part(w, h, d, x, y, z, mat) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    elev2Group.add(m);
    return m;
  }
  c2Part(2.3, 0.12, 2.2, 0, 0.06, 0, cabMat);
  c2Part(2.3, 0.12, 2.2, 0, 2.6, 0, cabMat);
  c2Part(2.2, 2.55, 0.08, 0, 1.3, -1.06, cabMat);
  c2Part(2.2, 2.55, 0.08, 0, 1.3, 1.06, cabMat);
  c2Part(0.03, 1.6, 2.0, -1.1, 1.72, 0, glassMat);
  c2Part(0.08, 0.85, 2.0, -1.1, 0.48, 0, cabMat);
  elev2DoorMesh = c2Part(0.08, 2.5, 2.1, 1.1, 3.85, 0, cabMat);
  const c2Lamp = new THREE.PointLight(0x9effc8, 1.25, 5, 2);
  c2Lamp.position.set(0, 2.38, 0);
  elev2Group.add(c2Lamp);

  const lv3Tex = makeCanvas(512, 160, (g, w, h) => {
    g.fillStyle = '#05120a';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#39ff88';
    g.lineWidth = 6;
    g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = '#7dffa8';
    g.font = '700 54px ui-monospace, monospace';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('LEVEL 3', w / 2, h / 2);
  });
  const lv3Sign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.6, 0.48),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x39ff88, emissiveMap: lv3Tex, emissiveIntensity: 1.4 })
  );
  lv3Sign.position.set(ELEV2_X + 0.08, y0 + 2.85, ELEV2_Z);
  lv3Sign.rotation.y = Math.PI / 2;
  addObj(lv3Sign);

  buildTarget = level3Group;
  buildLevel3Station(LEVEL3_Y);
}

function buildLevel3Station(y3) {
  const l3H = 5.2;
  const l3Floor = repeatedMat(sharedFloorTex, 6, 6, 0.82, 0.2);
  const l3Wall = repeatedMat(sharedWallTex, 6, 3, 0.82, 0.18);
  const l3Ceil = repeatedMat(sharedCeilTex, 6, 6, 0.88, 0.08);
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x1e242b, metalness: 0.7, roughness: 0.35 });
  const cyanGlowMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x4ef0ff, emissiveIntensity: 0.0 });
  l3CyanGlowMat = cyanGlowMat;
  const amberGlowMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffb03a, emissiveIntensity: 1.15 });
  const spaceGlassMat = new THREE.MeshStandardMaterial({
    color: 0x0e1c26, transparent: true, opacity: 0.2, roughness: 0.06, metalness: 0.65, side: THREE.DoubleSide, depthWrite: false
  });

  // Station platform: x in [-32.0, -20.3], z in [16.8, 28.8]
  box(11.7, 0.24, 12.0, -26.15, y3 - 0.12, 22.8, l3Floor, false);
  box(2.0, 0.24, 12.0, -37.8, y3 - 0.12, 22.8, l3Floor, false);
  box(18.5, 0.18, 12.0, -29.55, y3 + l3H + 0.09, 22.8, l3Ceil, false);
  box(11.7, l3H, 0.18, -26.15, y3 + l3H / 2, 16.8 - 0.09, l3Wall, false);
  box(11.7, l3H, 0.18, -26.15, y3 + l3H / 2, 28.8 + 0.09, l3Wall, false);
  box(0.18, l3H, 4.9, -20.3 + 0.09, y3 + l3H / 2, 19.25, l3Wall, false);
  box(0.18, l3H, 4.9, -20.3 + 0.09, y3 + l3H / 2, 26.35, l3Wall, false);
  box(0.18, l3H - 2.6, 2.2, -20.3 + 0.09, y3 + 2.6 + (l3H - 2.6) / 2, 22.8, l3Wall, false);

  // Yellow/amber safety strip along the platform edge
  const edgeTex = makeCanvas(64, 256, (g, w, h) => {
    g.fillStyle = '#181408';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#eab226';
    for (let y = -64; y < h + 64; y += 48) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(w, y + 28);
      g.lineTo(w, y + 52);
      g.lineTo(0, y + 24);
      g.fill();
    }
  });
  const edgeStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(0.32, 11.8),
    new THREE.MeshStandardMaterial({ map: edgeTex, roughness: 0.65, metalness: 0.12 })
  );
  edgeStrip.rotation.x = -Math.PI / 2;
  edgeStrip.position.set(-31.82, y3 + 0.012, 22.8);
  addObj(edgeStrip);

  // Station pillars with glowing light strips
  for (const pz of [18.4, 27.2]) {
    box(0.62, l3H, 0.62, -29.8, y3 + l3H / 2, pz, trimMat, true);
    box(0.06, 2.2, 0.14, -29.47, y3 + 1.8, pz, cyanGlowMat, false);
  }

  // Station benches
  const benchMat = new THREE.MeshStandardMaterial({ color: 0x3b444e, metalness: 0.6, roughness: 0.4 });
  for (const bz of [17.95, 27.65]) {
    box(2.5, 0.08, 0.56, -25.5, y3 + 0.46, bz, benchMat, true);
    box(0.12, 0.44, 0.48, -26.55, y3 + 0.22, bz, trimMat, true);
    box(0.12, 0.44, 0.48, -24.45, y3 + 0.22, bz, trimMat, true);
  }

  // Overhead station departure board
  const boardTex = makeCanvas(1024, 256, (g, w, h) => {
    g.fillStyle = '#040a10';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#4ef0ff';
    g.lineWidth = 8;
    g.strokeRect(12, 12, w - 24, h - 24);
    g.fillStyle = '#8ef5ff';
    g.font = '700 54px ui-monospace, monospace';
    g.fillText('SPACE SUBWAY — PLATFORM 1', 42, 86);
    g.fillStyle = '#ffd26a';
    g.font = '600 40px ui-monospace, monospace';
    g.fillText('BOARDING: SECTOR 4 EXPRESS', 42, 158);
    g.fillStyle = '#7dffa8';
    g.font = '600 30px ui-monospace, monospace';
    g.fillText('ACTIVATE WORKING JOE IF COLLISION LOCK OCCURS', 42, 212);
  });
  box(4.6, 1.15, 0.16, -27.2, y3 + 3.65, 22.8, trimMat, false);
  l3BoardMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: boardTex, emissiveIntensity: 0.04 });
  const boardSign = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.0), l3BoardMat);
  boardSign.position.set(-27.11, y3 + 3.65, 22.8);
  boardSign.rotation.y = Math.PI / 2;
  addObj(boardSign);

  // Station ceiling lights (start off until station generator is started)
  l3Lights = [];
  for (const lz of [19.2, 22.8, 26.4]) {
    const l3Light = new THREE.PointLight(0xd4f4ff, 0.0, 18, 1.5);
    l3Light.position.set(-26.2, y3 + l3H - 0.6, lz);
    addObj(l3Light);
    l3Lights.push(l3Light);
    const panel = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.06, 0.42), cyanGlowMat);
    panel.position.set(-26.2, y3 + l3H - 0.02, lz);
    addObj(panel);
  }

  // Station Power Generator (NE wall near elevator exit) with emergency light shining on it
  const gx = -21.6, gz = 17.65;
  box(1.4, 1.4, 1.4, gx, y3 + 0.7, gz, trimMat, true);
  l3GenOffTex = makeCanvas(256, 128, (g, w, h2) => {
    g.fillStyle = '#180804'; g.fillRect(0, 0, w, h2);
    g.strokeStyle = '#ff9a3a'; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h2 - 12);
    g.fillStyle = '#ffd26a'; g.font = '700 24px ui-monospace, monospace'; g.fillText('POWER GEN', 16, 48);
    g.fillStyle = '#ff5248'; g.fillText('[E] START POWER', 16, 94);
  });
  l3GenReadyTex = makeCanvas(256, 128, (g, w, h2) => {
    g.fillStyle = '#06180c'; g.fillRect(0, 0, w, h2);
    g.strokeStyle = '#39ff88'; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h2 - 12);
    g.fillStyle = '#7dffa8'; g.font = '700 24px ui-monospace, monospace'; g.fillText('POWER GEN', 16, 48);
    g.fillStyle = '#39ff88'; g.fillText('ONLINE', 16, 94);
  });
  l3GenPanelMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: l3GenOffTex, emissiveIntensity: 1.25 });
  const l3GenPanel = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.48), l3GenPanelMat);
  l3GenPanel.position.set(gx, y3 + 1.0, gz + 0.72);
  addObj(l3GenPanel);
  l3GenLever = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.55, 8), new THREE.MeshStandardMaterial({ color: 0xb82820 }));
  l3GenLever.position.set(gx, y3 + 1.15, gz + 0.78);
  l3GenLever.rotation.x = -0.55;
  addObj(l3GenLever);
  l3GenBeaconMat = new THREE.MeshStandardMaterial({ color: 0x240804, emissive: 0xff4a1a, emissiveIntensity: 1.6 });
  const l3GenBeacon = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.14, 12), l3GenBeaconMat);
  l3GenBeacon.position.set(gx, y3 + 1.47, gz);
  addObj(l3GenBeacon);
  l3GenLight = new THREE.PointLight(0xff5a22, 3.0, 9.0, 1.4);
  l3GenLight.position.set(gx, y3 + 2.35, gz + 1.25);
  addObj(l3GenLight);
  const l3GenHit = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.7, 1.8), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
  l3GenHit.position.set(gx, y3 + 0.85, gz + 0.25);
  l3GenHit.layers.set(1);
  l3GenHit.userData.kind = 'l3Gen';
  addObj(l3GenHit);
  interactables.push(l3GenHit);

  // Space subway track bed & tunnel extending in -Z and +Z
  const trackMat = new THREE.MeshStandardMaterial({ color: 0x101318, roughness: 0.9, metalness: 0.25 });
  const railMat = new THREE.MeshStandardMaterial({ color: 0x7b8692, metalness: 0.85, roughness: 0.28 });
  const tieMat = new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.75, metalness: 0.2 });
  box(5.0, 0.3, 230.0, -34.5, y3 - 0.62, -11.0, trackMat, false);
  for (const rx of [-35.1, -33.2]) {
    box(0.1, 0.14, 230.0, rx, y3 - 0.36, -11.0, railMat, false);
  }
  for (let tz = -124; tz <= 102; tz += 1.6) {
    box(2.8, 0.08, 0.22, -34.15, y3 - 0.44, tz, tieMat, false);
  }
  // Panoramic space-side glass wall & ribs beyond the far-side ledge
  for (let rz = 16.8; rz <= 28.8; rz += 4.0) {
    box(0.28, l3H + 0.5, 0.28, -38.8, y3 + l3H / 2 - 0.2, rz, trimMat, false);
  }
  box(0.04, l3H, 12.0, -38.8, y3 + l3H / 2, 22.8, spaceGlassMat, false);
  // Track tunnel arches beyond the station ends
  for (const endZ of [16.8, 28.8]) {
    box(5.0, 0.9, 0.24, -34.5, y3 + l3H - 0.35, endZ, trimMat, false);
  }

  // Main Traction Fuse Box (North wall at x=-28.0, z=16.95 facing +Z)
  const fbX = -28.0, fbY = y3 + 1.32, fbZ = 16.95;
  box(0.72, 0.92, 0.24, fbX, fbY, fbZ, trimMat, false);
  l3FuseOkTex = makeCanvas(256, 128, (g, w, ch) => {
    g.fillStyle = '#06180c'; g.fillRect(0, 0, w, ch);
    g.strokeStyle = '#39ff88'; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, ch - 12);
    g.fillStyle = '#7dffa8'; g.font = '700 22px ui-monospace, monospace'; g.fillText('TRACTION FUSE', 16, 48);
    g.fillStyle = '#39ff88'; g.fillText('ONLINE', 16, 94);
  });
  l3FuseBlownTex = makeCanvas(256, 128, (g, w, ch) => {
    g.fillStyle = '#1c0406'; g.fillRect(0, 0, w, ch);
    g.strokeStyle = '#ff3830'; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, ch - 12);
    g.fillStyle = '#ff5248'; g.font = '700 22px ui-monospace, monospace'; g.fillText('FUSE BLOWN!', 16, 48);
    g.fillStyle = '#ffd26a'; g.font = '600 18px ui-monospace, monospace'; g.fillText('[E] REPLACE FUSE', 16, 94);
  });
  l3FuseBoxScreenMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: l3FuseOkTex, emissiveIntensity: 1.15 });
  const fbScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.28), l3FuseBoxScreenMat);
  fbScreen.position.set(fbX, fbY + 0.14, fbZ + 0.125);
  addObj(fbScreen);
  l3FuseBoxLedMat = new THREE.MeshStandardMaterial({ color: 0x101810, emissive: 0x39ff88, emissiveIntensity: 1.4 });
  const fbLed = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), l3FuseBoxLedMat);
  fbLed.position.set(fbX + 0.24, fbY - 0.22, fbZ + 0.13);
  addObj(fbLed);
  const fbHit = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.1, 0.55), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
  fbHit.position.set(fbX, fbY, fbZ + 0.15);
  fbHit.layers.set(1); fbHit.userData.kind = 'l3FuseBox';
  addObj(fbHit); interactables.push(fbHit);

  // Maintenance Locker with Spare High-Voltage Fuse (South-East wall at x=-21.6, z=28.35 facing -Z)
  const mlX = -21.6, mlZ = 28.35;
  box(0.86, 0.08, 0.66, mlX, y3 + 0.04, mlZ, trimMat, false);
  box(0.86, 0.08, 0.66, mlX, y3 + 1.92, mlZ, trimMat, false);
  box(0.86, 1.92, 0.08, mlX, y3 + 0.96, mlZ + 0.29, trimMat, false);
  box(0.08, 1.92, 0.66, mlX - 0.39, y3 + 0.96, mlZ, trimMat, false);
  box(0.08, 1.92, 0.66, mlX + 0.39, y3 + 0.96, mlZ, trimMat, false);
  box(0.74, 0.04, 0.54, mlX, y3 + 1.0, mlZ, trimMat, false);
  l3MaintDoor = new THREE.Group();
  l3MaintDoor.position.set(mlX - 0.38, y3 + 0.96, mlZ - 0.31);
  addObj(l3MaintDoor);
  const mlDoorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.82, 0.06), new THREE.MeshStandardMaterial({ color: 0x2d3640, metalness: 0.7, roughness: 0.35 }));
  mlDoorPanel.position.set(0.38, 0, 0);
  l3MaintDoor.add(mlDoorPanel);
  const mlTex = makeCanvas(256, 128, (g, w, ch) => {
    g.fillStyle = '#0e161e'; g.fillRect(0, 0, w, ch);
    g.strokeStyle = '#ff9a3a'; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, ch - 12);
    g.fillStyle = '#ffd27a'; g.font = '700 22px ui-monospace, monospace'; g.fillText('MAINT LOCKER', 16, 48);
    g.fillStyle = '#8ef5ff'; g.font = '600 18px ui-monospace, monospace'; g.fillText('SPARE HV FUSES', 16, 92);
  });
  const mlSign = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.28), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: mlTex, emissiveIntensity: 1.0 }));
  mlSign.position.set(0.38, 0.35, -0.035); mlSign.rotation.y = Math.PI;
  l3MaintDoor.add(mlSign);
  const mlHit = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.86, 0.35), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
  mlHit.position.set(0.38, 0, -0.05); mlHit.layers.set(1); mlHit.userData.kind = 'l3MaintLocker';
  l3MaintDoor.add(mlHit); interactables.push(mlHit);

  l3FusePickup = new THREE.Group();
  l3FusePickup.position.set(mlX, y3 + 1.12, mlZ - 0.04);
  addObj(l3FusePickup);
  const fCore = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.28, 12), new THREE.MeshStandardMaterial({ color: 0x4ef0ff, emissive: 0x28c8ff, emissiveIntensity: 1.4 }));
  fCore.rotation.z = Math.PI / 2;
  const fCapL = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.06, 12), new THREE.MeshStandardMaterial({ color: 0xd99220, metalness: 0.8, roughness: 0.25 }));
  fCapL.rotation.z = Math.PI / 2; fCapL.position.x = -0.15;
  const fCapR = fCapL.clone(); fCapR.position.x = 0.15;
  const fHit = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.55, 0.55), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
  fHit.layers.set(1); fHit.userData.kind = 'l3FusePickup';
  l3FusePickup.add(fCore, fCapL, fCapR, fHit); interactables.push(fHit);

  // Manual Bogie Brake Release lever on platform edge near front of train & wreckage
  const leverBoxMat = new THREE.MeshStandardMaterial({ color: 0x262c34, metalness: 0.72, roughness: 0.35 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x707882, metalness: 0.85, roughness: 0.28 });
  const gripMat = new THREE.MeshStandardMaterial({ color: 0xb82820, roughness: 0.45, metalness: 0.2 });
  box(0.32, 0.96, 0.38, -31.72, y3 + 0.48, 18.6, leverBoxMat, true);
  const leverLabelTex = makeCanvas(256, 96, (g, w, h) => {
    g.fillStyle = '#180606';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ff9a3a';
    g.lineWidth = 4;
    g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = '#ffd27a';
    g.font = '700 26px ui-monospace, monospace';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('BRAKE RELEASE', w / 2, h / 2);
  });
  const leverLabel = new THREE.Mesh(
    new THREE.PlaneGeometry(0.32, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: leverLabelTex, emissiveIntensity: 0.95 })
  );
  leverLabel.position.set(-31.55, y3 + 0.82, 18.6);
  leverLabel.rotation.y = Math.PI / 2;
  addObj(leverLabel);
  l3BrakeLight = new THREE.Mesh(
    new THREE.SphereGeometry(0.045, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0x1a0404, emissive: 0xff2a20, emissiveIntensity: 1.5 })
  );
  l3BrakeLight.position.set(-31.55, y3 + 0.96, 18.6);
  addObj(l3BrakeLight);
  l3BrakeLeverArm = new THREE.Group();
  l3BrakeLeverArm.position.set(-31.72, y3 + 0.92, 18.6);
  l3BrakeLeverArm.rotation.x = 0.55;
  addObj(l3BrakeLeverArm);
  const leverShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.52, 8), ironMat);
  leverShaft.position.set(0, 0.24, 0);
  l3BrakeLeverArm.add(leverShaft);
  const leverGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.16, 10), gripMat);
  leverGrip.position.set(0, 0.48, 0);
  l3BrakeLeverArm.add(leverGrip);
  const leverHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.65, 1.35, 0.65),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })
  );
  leverHit.position.set(-31.72, y3 + 0.78, 18.6);
  leverHit.layers.set(1);
  leverHit.userData.kind = 'l3BrakeLever';
  addObj(leverHit);
  interactables.push(leverHit);

  // Seegson Working Joe in a glass storage case on the left as you exit the elevator
  const jx = -28.0, jz = 28.05;
  const joeCaseMat = new THREE.MeshStandardMaterial({ color: 0x1c232b, metalness: 0.72, roughness: 0.34 });
  const joeGlassMat = new THREE.MeshStandardMaterial({
    color: 0x8be4ff, transparent: true, opacity: 0.24, roughness: 0.08, metalness: 0.2, side: THREE.DoubleSide, depthWrite: false
  });
  box(1.24, 0.22, 1.04, jx, y3 + 0.11, jz, joeCaseMat, true);
  box(1.24, 0.24, 1.04, jx, y3 + 2.38, jz, joeCaseMat, true);
  box(1.16, 2.04, 0.08, jx, y3 + 1.24, jz + 0.46, joeCaseMat, true);
  for (const sx of [-0.56, 0.56]) {
    for (const sz of [-0.46, 0.46]) box(0.08, 2.04, 0.08, jx + sx, y3 + 1.24, jz + sz, joeCaseMat, true);
    const sideGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 2.02), joeGlassMat);
    sideGlass.rotation.y = Math.PI / 2;
    sideGlass.position.set(jx + sx, y3 + 1.24, jz);
    addObj(sideGlass);
  }
  l3JoeGlassDoor = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 2.02), joeGlassMat);
  l3JoeGlassDoor.position.set(jx, y3 + 1.24, jz - 0.46);
  addObj(l3JoeGlassDoor);
  l3JoeCaseLedMat = new THREE.MeshStandardMaterial({ color: 0x1a0808, emissive: 0xff3b28, emissiveIntensity: 1.4 });
  const joeLed = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.05), l3JoeCaseLedMat);
  joeLed.position.set(jx, y3 + 2.38, jz - 0.53); addObj(joeLed);
  const joePlaqueTex = makeCanvas(256, 96, (g, w, h) => {
    g.fillStyle = '#0c141c'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ff9a3a'; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = '#ffd27a'; g.font = '700 22px ui-monospace, monospace'; g.fillText('WORKING JOE', 16, 36);
    g.fillStyle = '#8ef5ff'; g.font = '600 18px ui-monospace, monospace'; g.fillText('[E] ACTIVATE', 16, 70);
  });
  const joePlaque = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 0.16),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: joePlaqueTex, emissiveIntensity: 1.0 })
  );
  joePlaque.position.set(jx + 0.34, y3 + 1.15, jz - 0.525);
  joePlaque.rotation.y = Math.PI;
  addObj(joePlaque);
  l3JoeLight = new THREE.PointLight(0xff5238, 0.65, 4.5, 2);
  l3JoeLight.position.set(jx, y3 + 2.15, jz - 0.1);
  addObj(l3JoeLight);

  // Seegson Working Joe synthetic rig (matching basement Seegson uniform)
  l3JoeGroup = new THREE.Group();
  l3JoeGroup.position.set(jx, y3 + 0.22, jz);
  l3JoeGroup.rotation.y = yawForForward(new THREE.Vector3(0, 0, -1));
  addObj(l3JoeGroup);
  const joeSkinMat = new THREE.MeshStandardMaterial({ color: 0x767c82, roughness: 0.36, metalness: 0.22 });
  const joeBrownMat = new THREE.MeshStandardMaterial({ color: 0x3e2a1d, roughness: 0.76 });
  const joePantsMat = new THREE.MeshStandardMaterial({ color: 0x352419, roughness: 0.80 });
  const joeOrangeMat = new THREE.MeshStandardMaterial({ color: 0xd95a1e, roughness: 0.48 });
  const joeBlackMat = new THREE.MeshStandardMaterial({ color: 0x16181b, roughness: 0.58 });
  const joeZipMat = new THREE.MeshStandardMaterial({ color: 0x8a929a, metalness: 0.75, roughness: 0.3 });
  l3JoeEyeMat = new THREE.MeshStandardMaterial({ color: 0x181c20, emissive: 0xffffff, emissiveIntensity: 0.0 });
  function makeL3JoeLeg(side) {
    const lg = new THREE.Group();
    lg.position.set(side * 0.11, 0.88, 0);
    const thigh = capsuleMesh(v3(0, 0, 0), v3(0, -0.42, 0), 0.082, joePantsMat);
    const shin = capsuleMesh(v3(0, -0.42, 0), v3(0, -0.78, 0), 0.072, joePantsMat);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.72, 0.032), joeOrangeMat);
    stripe.position.set(side * 0.078, -0.38, 0);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.24), joeBlackMat);
    boot.position.set(0, -0.82, -0.04);
    lg.add(thigh, shin, stripe, boot);
    l3JoeGroup.add(lg);
    return lg;
  }
  l3JoeLegL = makeL3JoeLeg(-1);
  l3JoeLegR = makeL3JoeLeg(1);
  const jTorso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.54, 0.24), joeBrownMat);
  jTorso.position.set(0, 1.16, 0); l3JoeGroup.add(jTorso);
  const jZip = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.52, 0.015), joeZipMat);
  jZip.position.set(0, 1.16, -0.122); l3JoeGroup.add(jZip);
  for (const [px, py] of [[-0.11, 1.25], [0.11, 1.25], [-0.11, 1.01], [0.11, 1.01]]) {
    const pkt = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.10, 0.025), joeBrownMat);
    pkt.position.set(px, py, -0.125); l3JoeGroup.add(pkt);
    const pTrim = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.018, 0.028), joeBlackMat);
    pTrim.position.set(px, py + 0.042, -0.126); l3JoeGroup.add(pTrim);
  }
  const jShoulderOrange = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.11, 0.255), joeOrangeMat);
  jShoulderOrange.position.set(0, 1.38, 0); l3JoeGroup.add(jShoulderOrange);
  const jShoulderBlack = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.05, 0.26), joeBlackMat);
  jShoulderBlack.position.set(0, 1.31, 0); l3JoeGroup.add(jShoulderBlack);
  const jCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.12, 0.08, 12), joeBlackMat);
  jCollar.position.set(0, 1.46, 0); l3JoeGroup.add(jCollar);
  const jBadgeTex = makeCanvas(128, 48, (g, w, ch) => {
    g.fillStyle = '#16181b'; g.fillRect(0, 0, w, ch);
    g.fillStyle = '#d95a1e'; g.fillRect(0, 0, w, 8);
    g.fillStyle = '#ffffff'; g.font = '700 20px ui-monospace, monospace'; g.textAlign = 'center'; g.fillText('SEEGSON', w / 2, 34);
  });
  const jBadge = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.042), new THREE.MeshBasicMaterial({ map: jBadgeTex }));
  jBadge.position.set(0.11, 1.32, -0.132); jBadge.rotation.y = Math.PI; l3JoeGroup.add(jBadge);
  function makeL3JoeArm(side) {
    const ag = new THREE.Group();
    ag.position.set(side * 0.26, 1.38, 0);
    const upper = capsuleMesh(v3(0, 0, 0), v3(0, -0.24, 0), 0.058, joeOrangeMat);
    const lower = capsuleMesh(v3(0, -0.24, 0), v3(0, -0.46, 0), 0.052, joeBrownMat);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.04, 10), joeBlackMat);
    cuff.position.set(0, -0.45, 0);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), joeSkinMat);
    hand.position.set(0, -0.52, 0);
    ag.add(upper, lower, cuff, hand);
    l3JoeGroup.add(ag);
    return ag;
  }
  l3JoeArmL = makeL3JoeArm(-1);
  l3JoeArmR = makeL3JoeArm(1);
  l3JoeHead = new THREE.Group(); l3JoeHead.position.set(0, 1.49, 0); l3JoeHead.rotation.x = 0.22;
  const jHead = new THREE.Mesh(new THREE.SphereGeometry(0.125, 16, 14), joeSkinMat);
  jHead.scale.set(0.92, 1.12, 0.96); jHead.position.set(0, 0.12, 0); l3JoeHead.add(jHead);
  for (const ex of [-0.042, 0.042]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), l3JoeEyeMat);
    eye.position.set(ex, 0.14, -0.115); l3JoeHead.add(eye);
  }
  l3JoeGroup.add(l3JoeHead);
  const l3JoeHit = new THREE.Mesh(
    new THREE.BoxGeometry(1.3, 2.3, 1.15),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })
  );
  l3JoeHit.position.set(jx, y3 + 1.15, jz);
  l3JoeHit.layers.set(1);
  l3JoeHit.userData.kind = 'l3WorkingJoe';
  addObj(l3JoeHit);
  interactables.push(l3JoeHit);

  // Alien on the other side of the tracks who falls in and gets smushed by the train
  l3Alien = createAlienRig();
  l3Alien.root.position.set(-37.4, y3, 22.8);
  l3Alien.root.rotation.set(0, yawForForward(new THREE.Vector3(1, 0, 0)), 0);
  l3Alien.inner.visible = false;
  l3Alien.throat.visible = false;
  l3Alien.mawLight.intensity = 0.25;
  l3AlienLight = new THREE.PointLight(0xff4a38, 0.0, 7, 2);
  l3AlienLight.position.set(-37.2, y3 + 2.1, 22.8);
  addObj(l3AlienLight);
  l3SmushSplat = new THREE.Mesh(
    new THREE.CircleGeometry(1.15, 24),
    new THREE.MeshStandardMaterial({
      color: 0x39ff4a,
      emissive: 0x24c834,
      emissiveIntensity: 1.25,
      roughness: 0.2,
      transparent: true,
      opacity: 0.9
    })
  );
  l3SmushSplat.rotation.x = -Math.PI / 2;
  l3SmushSplat.position.set(-34.1, y3 - 0.455, 22.8);
  l3SmushSplat.visible = false;
  addObj(l3SmushSplat);

  // Starfield & distant ringed planet visible from the station and subway car
  const starCount = 450;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const a = ((i * 73) % 360) * Math.PI / 180;
    const rad = 28 + ((i * 37) % 50);
    starPos[i * 3] = -36 - Math.abs(Math.cos(a)) * rad;
    starPos[i * 3 + 1] = y3 - 14 + ((i * 19) % 44);
    starPos[i * 3 + 2] = 22.8 + Math.sin(a) * rad;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  addObj(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xdff2ff, size: 0.34, sizeAttenuation: true })));

  const l3Planet = new THREE.Mesh(
    new THREE.SphereGeometry(8.0, 24, 18),
    new THREE.MeshStandardMaterial({ color: 0x3a2858, emissive: 0x1a1030, emissiveIntensity: 0.9, roughness: 0.7 })
  );
  l3Planet.position.set(-66, y3 + 6, 12);
  addObj(l3Planet);
  const l3Ring = new THREE.Mesh(
    new THREE.RingGeometry(10.5, 14.5, 36),
    new THREE.MeshStandardMaterial({ color: 0x76b8ff, emissive: 0x204068, emissiveIntensity: 0.65, side: THREE.DoubleSide, transparent: true, opacity: 0.6 })
  );
  l3Ring.position.copy(l3Planet.position);
  l3Ring.rotation.set(1.15, 0.25, 0.3);
  addObj(l3Ring);

  // Space Subway Car at x in [-35.8, -32.2], z in [17.2, 28.4] (starts down the track at +TRAIN_START_Z)
  subwayGroup = new THREE.Group();
  subwayGroup.position.set(0, 0, TRAIN_START_Z);
  addObj(subwayGroup);
  const prevTarget = buildTarget;
  buildTarget = subwayGroup;
  const carHullMat = new THREE.MeshStandardMaterial({ color: 0x2b333d, metalness: 0.72, roughness: 0.32 });
  const carInnerMat = new THREE.MeshStandardMaterial({ color: 0xd0d8e0, metalness: 0.25, roughness: 0.55 });
  const carFloorMat = repeatedMat(sharedFloorTex, 2, 6, 0.8, 0.2);
  const carSeatMat = new THREE.MeshStandardMaterial({ color: 0x1e4a6b, roughness: 0.65, metalness: 0.15 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd8e0e6, metalness: 0.9, roughness: 0.16 });
  const carX0 = -35.8;
  const carX1 = -32.2;
  const carMidX = (carX0 + carX1) / 2;
  const carW = carX1 - carX0;
  const carZ0 = 17.2;
  const carZ1 = 28.4;
  const carLen = carZ1 - carZ0;
  const carMidZ = (carZ0 + carZ1) / 2;
  const carH = 2.85;

  // Car floor & roof
  box(carW, 0.18, carLen, carMidX, y3 - 0.09, carMidZ, carFloorMat, false);
  box(carW, 0.16, carLen, carMidX, y3 + carH + 0.08, carMidZ, carHullMat, false);
  // Glowing cyan exterior accent stripe
  box(0.05, 0.1, carLen, carX1 + 0.02, y3 + 0.35, carMidZ, cyanGlowMat, false);
  box(0.05, 0.1, carLen, carX0 - 0.02, y3 + 0.35, carMidZ, cyanGlowMat, false);

  // Car front & rear bulkheads with cab windshield
  box(carW, 1.05, 0.14, carMidX, y3 + 0.525, carZ0 + 0.07, carHullMat, false);
  box(carW, 0.45, 0.14, carMidX, y3 + carH - 0.225, carZ0 + 0.07, carHullMat, false);
  box(carW - 0.4, 1.35, 0.04, carMidX, y3 + 1.72, carZ0 + 0.07, spaceGlassMat, false);
  const crackTex = makeCanvas(512, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const cx = w * 0.5, cy = h * 0.48;
    const grad = g.createRadialGradient(cx, cy, 2, cx, cy, 48);
    grad.addColorStop(0, 'rgba(225, 248, 255, 0.85)');
    grad.addColorStop(0.4, 'rgba(180, 225, 240, 0.35)');
    grad.addColorStop(1, 'rgba(180, 225, 240, 0)');
    g.fillStyle = grad;
    g.beginPath(); g.arc(cx, cy, 48, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(220, 245, 255, 0.88)';
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2 + (i % 3) * 0.12;
      const len = 75 + (i % 4) * 38;
      g.lineWidth = i % 2 === 0 ? 2.4 : 1.3;
      g.beginPath();
      g.moveTo(cx, cy);
      const mx = cx + Math.cos(ang + 0.06) * (len * 0.48);
      const my = cy + Math.sin(ang + 0.06) * (len * 0.48);
      g.lineTo(mx, my);
      g.lineTo(cx + Math.cos(ang - 0.04) * len, cy + Math.sin(ang - 0.04) * len);
      g.stroke();
    }
    g.strokeStyle = 'rgba(210, 240, 255, 0.65)';
    g.lineWidth = 1.4;
    for (const r of [24, 52, 84]) {
      g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
    }
  });
  l3FrontCrackMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(carW - 0.4, 1.35),
    new THREE.MeshBasicMaterial({ map: crackTex, transparent: true, side: THREE.DoubleSide, depthWrite: false })
  );
  l3FrontCrackMesh.position.set(carMidX, y3 + 1.72, carZ0 + 0.095);
  l3FrontCrackMesh.visible = false;
  addObj(l3FrontCrackMesh);
  box(carW, carH, 0.14, carMidX, y3 + carH / 2, carZ1 - 0.07, carHullMat, false);

  // Far side wall (-X, x = carX0) with long panoramic space windows
  box(0.12, 0.95, carLen, carX0 + 0.06, y3 + 0.475, carMidZ, carHullMat, false);
  box(0.12, 0.45, carLen, carX0 + 0.06, y3 + carH - 0.225, carMidZ, carHullMat, false);
  for (const wz of [17.4, 21.0, 24.6, 28.2]) {
    box(0.14, 1.45, 0.26, carX0 + 0.06, y3 + 1.68, wz, carHullMat, false);
  }
  box(0.04, 1.45, carLen - 0.6, carX0 + 0.06, y3 + 1.68, carMidZ, spaceGlassMat, false);

  // Platform-side wall (+X, x = carX1) with open 2.4m doorway at z in [21.6, 24.0]
  // Left section z in [17.2, 21.6] (len 4.4) and right section z in [24.0, 28.4] (len 4.4)
  for (const secZ of [19.4, 26.2]) {
    box(0.12, 0.95, 4.4, carX1 - 0.06, y3 + 0.475, secZ, carHullMat, false);
    box(0.12, 0.45, 4.4, carX1 - 0.06, y3 + carH - 0.225, secZ, carHullMat, false);
    box(0.04, 1.45, 3.8, carX1 - 0.06, y3 + 1.68, secZ, spaceGlassMat, false);
  }
  for (const pz of [17.35, 21.5, 24.1, 28.25]) {
    box(0.14, carH, 0.2, carX1 - 0.06, y3 + carH / 2, pz, carHullMat, false);
  }
  // Doorway header & sliding doors
  box(0.14, 0.45, 2.4, carX1 - 0.06, y3 + carH - 0.225, 22.8, carHullMat, false);
  const doorLeafMat = new THREE.MeshStandardMaterial({ color: 0x3b4652, metalness: 0.72, roughness: 0.28 });
  subwayDoorL = box(0.06, 2.4, 1.2, carX1 - 0.03, y3 + 1.2, 22.2, doorLeafMat, false);
  subwayDoorR = box(0.06, 2.4, 1.2, carX1 - 0.03, y3 + 1.2, 23.4, doorLeafMat, false);
  // Threshold plate bridging platform and subway car
  box(0.45, 0.02, 2.35, -32.12, y3 + 0.01, 22.8, chromeMat, false);

  // Interior bench seating along the far wall (-X) and side sections
  box(0.56, 0.42, 7.6, carX0 + 0.42, y3 + 0.21, 23.2, carSeatMat, true);
  box(0.1, 0.52, 7.6, carX0 + 0.16, y3 + 0.66, 23.2, carInnerMat, false);
  for (const sz of [19.8, 25.8]) {
    box(0.52, 0.42, 2.8, carX1 - 0.4, y3 + 0.21, sz, carSeatMat, true);
    box(0.1, 0.52, 2.8, carX1 - 0.16, y3 + 0.66, sz, carInnerMat, false);
  }

  // Vertical stainless-steel grab poles & overhead handrails
  for (const gz of [20.4, 22.8, 25.2]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, carH - 0.2, 10), chromeMat);
    pole.position.set(carMidX, y3 + carH / 2, gz);
    addObj(pole);
  }
  const topRail = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 8.2, 8), chromeMat);
  topRail.rotation.x = Math.PI / 2;
  topRail.position.set(carMidX, y3 + 2.15, 23.0);
  addObj(topRail);

  // Front driver/autopilot console inside the car (z in [17.3, 18.2])
  box(2.4, 0.92, 0.72, carMidX, y3 + 0.46, 17.72, trimMat, true);
  l3ConsoleCollisionTex = makeCanvas(512, 192, (g, w, h) => {
    g.fillStyle = '#1a0406';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ff3830';
    g.lineWidth = 6;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#ff5248';
    g.font = '700 30px ui-monospace, monospace';
    g.fillText('TRANSIT INTERLOCK LOCKED', 24, 52);
    g.fillStyle = '#ffd26a';
    g.font = '600 22px ui-monospace, monospace';
    g.fillText('HIGH-VOLTAGE RELAY FAULT', 24, 106);
    g.fillStyle = '#ffb8a8';
    g.fillText('ACTIVATE WORKING JOE TO CLEAR', 24, 152);
  });
  l3ConsoleFuseTex = makeCanvas(512, 192, (g, w, h) => {
    g.fillStyle = '#1c0804';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ff9a3a';
    g.lineWidth = 6;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#7dffa8';
    g.font = '700 26px ui-monospace, monospace';
    g.fillText('BRAKE INTERLOCK: CLEARED', 24, 50);
    g.fillStyle = '#ff5248';
    g.font = '700 24px ui-monospace, monospace';
    g.fillText('TRACTION POWER: FUSE BLOWN', 24, 104);
    g.fillStyle = '#ffd26a';
    g.font = '600 20px ui-monospace, monospace';
    g.fillText('REPLACE MAIN FUSE ON PLATFORM', 24, 152);
  });
  l3ConsoleReadyTex = makeCanvas(512, 192, (g, w, h) => {
    g.fillStyle = '#06180c';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#39ff88';
    g.lineWidth = 6;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#7dffa8';
    g.font = '700 30px ui-monospace, monospace';
    g.fillText('INTERLOCK CLEARED BY SYNTHETIC', 24, 54);
    g.fillStyle = '#ffd26a';
    g.font = '600 24px ui-monospace, monospace';
    g.fillText('TRACTION POWER: ONLINE', 24, 108);
    g.fillStyle = '#8ef5ff';
    g.fillText('[E] OVERRIDE & DEPART', 24, 154);
  });
  l3ConsoleDepartTex = makeCanvas(512, 192, (g, w, h) => {
    g.fillStyle = '#041218';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#4ef0ff';
    g.lineWidth = 6;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#7dffa8';
    g.font = '700 32px ui-monospace, monospace';
    g.fillText('OVERRIDE ACTIVE', 24, 54);
    g.fillStyle = '#ffd26a';
    g.font = '600 24px ui-monospace, monospace';
    g.fillText('DOORS SEALED — DEPARTING', 24, 108);
    g.fillStyle = '#8ef5ff';
    g.fillText('DESTINATION: SECTOR 4', 24, 154);
  });
  l3ConsoleScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.1, 0.4),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: l3ConsoleCollisionTex, emissiveIntensity: 1.1 })
  );
  l3ConsoleScreen.position.set(carMidX, y3 + 1.06, 17.92);
  l3ConsoleScreen.rotation.x = -0.55;
  addObj(l3ConsoleScreen);
  const consoleHit = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 0.85, 0.9),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })
  );
  consoleHit.position.set(carMidX, y3 + 1.05, 17.85);
  consoleHit.layers.set(1);
  consoleHit.userData.kind = 'l3Console';
  addObj(consoleHit);
  interactables.push(consoleHit);

  // Interior subway car lighting
  for (const cz of [19.0, 22.8, 26.6]) {
    const cLight = new THREE.PointLight(0xe4f8ff, 1.15, 9, 1.6);
    cLight.position.set(carMidX, y3 + carH - 0.35, cz);
    addObj(cLight);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.04, 1.8), cyanGlowMat);
    strip.position.set(carMidX, y3 + carH - 0.02, cz);
    addObj(strip);
  }
  const headLight = new THREE.PointLight(0x88f0ff, 1.4, 12, 1.8);
  headLight.position.set(carMidX, y3 + 1.1, carZ0 - 0.8);
  addObj(headLight);
  const tailLight = new THREE.PointLight(0xff4433, 1.1, 9, 1.8);
  tailLight.position.set(carMidX, y3 + 1.1, carZ1 + 0.8);
  addObj(tailLight);
  const hlStrip = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.16, 0.06), cyanGlowMat);
  hlStrip.position.set(carMidX, y3 + 0.52, carZ0 - 0.02);
  addObj(hlStrip);
  const tlStrip = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.16, 0.06), amberGlowMat);
  tlStrip.position.set(carMidX, y3 + 0.52, carZ1 + 0.02);
  addObj(tlStrip);
  buildTarget = prevTarget;
  buildLevel4Muthur(y3);
}

function buildLevel4Muthur(y3) {
  const l4H = 4.6;
  const vFloor = repeatedMat(sharedFloorTex, 4, 5, 0.82, 0.2);
  const vWall = repeatedMat(sharedWallTex, 4, 3, 0.82, 0.18);
  const vCeil = repeatedMat(sharedCeilTex, 4, 5, 0.88, 0.08);
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x1e242b, metalness: 0.72, roughness: 0.35 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xe8ece8, roughness: 0.38, metalness: 0.12 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd8e0e6, metalness: 0.9, roughness: 0.16 });

  // Arrival Vestibule: x in [-32.0, -25.0], z in [-92.0, -82.0]
  box(7.0, 0.24, 10.0, -28.5, y3 - 0.12, -87.0, vFloor, false);
  box(7.0, 0.18, 10.0, -28.5, y3 + l4H + 0.09, -87.0, vCeil, false);
  box(7.0, l4H, 0.18, -28.5, y3 + l4H / 2, -92.0 - 0.09, vWall, false);
  box(7.0, l4H, 0.18, -28.5, y3 + l4H / 2, -82.0 + 0.09, vWall, false);
  // Track-side wall with 2.4m doorway at z in [-88.4, -86.0]
  box(0.18, l4H, 3.6, -32.0 - 0.09, y3 + l4H / 2, -90.2, vWall, false);
  box(0.18, l4H, 4.0, -32.0 - 0.09, y3 + l4H / 2, -84.0, vWall, false);
  box(0.18, l4H - 2.6, 2.4, -32.0 - 0.09, y3 + 2.6 + (l4H - 2.6) / 2, -87.2, vWall, false);

  // Archway between Vestibule and MU-TH-UR 6000 Mainframe Room at x = -24.9
  box(0.22, l4H, 3.8, -24.9, y3 + l4H / 2, -90.1, vWall, false);
  box(0.22, l4H, 3.8, -24.9, y3 + l4H / 2, -83.9, vWall, false);
  box(0.22, l4H - 2.6, 2.4, -24.9, y3 + 2.6 + (l4H - 2.6) / 2, -87.0, vWall, false);

  const muthurSignTex = makeCanvas(512, 128, (g, w, h) => {
    g.fillStyle = '#06120c';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ff9a3a';
    g.lineWidth = 6;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#ffd27a';
    g.font = '700 44px ui-monospace, monospace';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('MU-TH-UR 6000', w / 2, h / 2);
  });
  const muthurSign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.8, 0.45),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xff9a3a, emissiveMap: muthurSignTex, emissiveIntensity: 1.25 })
  );
  muthurSign.position.set(-25.04, y3 + 2.95, -87.0);
  muthurSign.rotation.y = -Math.PI / 2;
  addObj(muthurSign);

  // Windowed bulkhead door in MU-TH-UR archway (like Bridge door, 2.4m x 2.6m)
  const mDoorMat = new THREE.MeshStandardMaterial({ color: 0x262d34, metalness: 0.55, roughness: 0.4 });
  const mFrameMat = new THREE.MeshStandardMaterial({ color: 0x171c22, metalness: 0.72, roughness: 0.34 });
  const mGlassMat = new THREE.MeshStandardMaterial({ color: 0x163442, transparent: true, opacity: 0.20, roughness: 0.08, metalness: 0.55, side: THREE.DoubleSide, depthWrite: false });
  l4MuthurDoorMesh = new THREE.Group();
  l4MuthurDoorMesh.position.set(-24.9, y3 + 1.30, -87.0);
  addObj(l4MuthurDoorMesh);
  function addL4DoorPart(w, h, d, py, pz, mat) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(0, py, pz);
    m.castShadow = true;
    m.receiveShadow = true;
    m.userData.kind = 'l4RetinaDoor';
    interactables.push(m);
    l4MuthurDoorMesh.add(m);
    return m;
  }
  addL4DoorPart(0.10, 2.60, 0.62, 0, -0.89, mDoorMat);
  addL4DoorPart(0.10, 2.60, 0.62, 0, 0.89, mDoorMat);
  addL4DoorPart(0.10, 1.12, 1.16, -0.74, 0, mDoorMat);
  addL4DoorPart(0.10, 0.58, 1.16, 1.01, 0, mDoorMat);
  addL4DoorPart(0.12, 0.06, 1.20, -0.18, 0, mFrameMat);
  addL4DoorPart(0.12, 0.06, 1.20, 0.72, 0, mFrameMat);
  addL4DoorPart(0.12, 0.90, 0.06, 0.27, -0.58, mFrameMat);
  addL4DoorPart(0.12, 0.90, 0.06, 0.27, 0.58, mFrameMat);
  for (const [cy, cz, rot] of [[-0.08, -0.49, Math.PI / 4], [-0.08, 0.49, -Math.PI / 4], [0.62, -0.49, -Math.PI / 4], [0.62, 0.49, Math.PI / 4]]) {
    const gusset = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 0.20), mFrameMat);
    gusset.position.set(0, cy, cz);
    gusset.rotation.x = rot;
    l4MuthurDoorMesh.add(gusset);
  }
  addL4DoorPart(0.03, 0.88, 1.14, 0.27, 0, mGlassMat);
  dressBridgeDoor(l4MuthurDoorMesh, { icons: ['astronic', 'pressurized', 'bulkhead'] });

  // Eye Retina Scanner Wall Unit on Vestibule side right of the MU-TH-UR door
  const retGroup = new THREE.Group();
  retGroup.position.set(-25.06, y3 + 1.44, -85.45);
  addObj(retGroup);
  const retBody = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.46, 0.30), trimMat);
  retBody.userData.kind = 'l4RetinaScanner';
  interactables.push(retBody);
  retGroup.add(retBody);
  const retHood = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.088, 0.08, 16), chromeMat);
  retHood.rotation.z = Math.PI / 2;
  retHood.position.set(-0.08, 0.07, 0);
  retHood.userData.kind = 'l4RetinaScanner';
  interactables.push(retHood);
  retGroup.add(retHood);
  const retPadTex = makeCanvas(128, 128, (g, w, h) => {
    g.fillStyle = '#041218';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#4ef0ff';
    g.lineWidth = 4;
    g.beginPath();
    g.ellipse(w / 2, h / 2, 42, 24, 0, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = '#ff4d3a';
    g.beginPath();
    g.arc(w / 2, h / 2, 13, 0, Math.PI * 2);
    g.fill();
  });
  l4RetinaPadMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x4ef0ff, emissiveMap: retPadTex, emissiveIntensity: 1.3 });
  const retScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.14), l4RetinaPadMat);
  retScreen.position.set(-0.072, 0.07, 0);
  retScreen.rotation.y = -Math.PI / 2;
  retScreen.userData.kind = 'l4RetinaScanner';
  interactables.push(retScreen);
  retGroup.add(retScreen);
  l4RetinaLedMat = new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0xff3828, emissiveIntensity: 2.0 });
  const retLed = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.04, 0.16), l4RetinaLedMat);
  retLed.position.set(-0.075, -0.14, 0);
  retLed.userData.kind = 'l4RetinaScanner';
  interactables.push(retLed);
  retGroup.add(retLed);
  l4RetinaLight = new THREE.PointLight(0xff3828, 0.9, 3.2, 1.8);
  l4RetinaLight.position.set(-25.25, y3 + 1.48, -85.45);
  addObj(l4RetinaLight);
  l4Lights.push(l4RetinaLight);

  const vLight = new THREE.PointLight(0xffe6c4, 1.05, 12, 1.6);
  vLight.position.set(-28.5, y3 + l4H - 0.5, -87.0);
  addObj(vLight);
  l4Lights.push(vLight);



  // MU-TH-UR 6000 Mainframe Room: x in [-24.8, -14.0], z in [-92.5, -81.5]
  box(10.8, 0.24, 11.0, -19.4, y3 - 0.12, -87.0, whiteMat, false);
  box(10.8, 0.18, 11.0, -19.4, y3 + l4H + 0.09, -87.0, whiteMat, false);

  // Blinking amber/white computer bank wall texture
  const bankTex = makeCanvas(512, 256, (g, w, h) => {
    g.fillStyle = '#d4d6cf';
    g.fillRect(0, 0, w, h);
    for (let row = 0; row < 10; row++) {
      for (let col = 0; col < 24; col++) {
        const on = (row * 7 + col * 13) % 3 === 0;
        g.fillStyle = on ? ((row + col) % 2 === 0 ? '#fff6d6' : '#ffaa38') : '#3a342a';
        g.fillRect(10 + col * 20.5, 12 + row * 23, 14, 15);
      }
    }
  });
  l4WallBlinkMat = new THREE.MeshStandardMaterial({
    color: 0xe6e4dc,
    emissive: 0xffb84d,
    emissiveMap: bankTex,
    emissiveIntensity: 0.85,
    roughness: 0.35
  });
  // Left (-Z) wall of MU-TH-UR room (solid; Science Lab moved to Level 1)
  box(10.8, l4H, 0.18, -19.4, y3 + l4H / 2, -92.5 - 0.09, l4WallBlinkMat, false);
  // South computer bank wall split around EVA Spacewalk airlock (x in [-20.4, -18.4])
  box(4.4, l4H, 0.18, -22.6, y3 + l4H / 2, -81.5 + 0.09, l4WallBlinkMat, false);
  box(4.4, l4H, 0.18, -16.2, y3 + l4H / 2, -81.5 + 0.09, l4WallBlinkMat, false);
  box(2.0, l4H - 2.6, 0.18, -19.4, y3 + 2.6 + (l4H - 2.6) / 2, -81.5 + 0.09, l4WallBlinkMat, false);
  l4EvaDoorMesh = box(1.94, 2.56, 0.08, -19.4, y3 + 1.28, -81.5 + 0.28, trimMat, true);
  dressNostromoDoor(l4EvaDoorMesh, 1.94, 2.56, 0.08, { axis: 'z', iris: true, icons: ['airlock', 'nonPressurized', 'radiation'], led: 'cyan' });
  const evaSignTex = makeCanvas(512, 128, (g, w, h) => {
    g.fillStyle = '#041218';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#4ef0ff';
    g.lineWidth = 6;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#8ef5ff';
    g.font = '700 42px ui-monospace, monospace';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('EVA SPACEWALK', w / 2, h / 2);
  });
  const evaSign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.6, 0.4),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x4ef0ff, emissiveMap: evaSignTex, emissiveIntensity: 1.3 })
  );
  evaSign.position.set(-19.4, y3 + 2.95, -81.5 - 0.02);
  evaSign.rotation.y = Math.PI;
  addObj(evaSign);

  // Far wall at x = -14.0 with Escape Pod hatch (z in [-88.0, -86.0])
  box(0.18, l4H, 4.5, -14.0 + 0.09, y3 + l4H / 2, -90.25, whiteMat, false);
  box(0.18, l4H, 4.5, -14.0 + 0.09, y3 + l4H / 2, -83.75, whiteMat, false);
  box(0.18, l4H - 2.4, 2.0, -14.0 + 0.09, y3 + 2.4 + (l4H - 2.4) / 2, -87.0, whiteMat, false);
  l4ExitDoorMesh = box(0.08, 2.36, 1.96, -13.74, y3 + 1.18, -87.0, trimMat, true);
  l4ExitDoorMesh.userData.kind = 'l4ExitDoor';
  interactables.push(l4ExitDoorMesh);
  dressNostromoDoor(l4ExitDoorMesh, 1.96, 2.36, 0.08, { axis: 'x', iris: true, icons: ['airlock', 'exhaust', 'hazard'], led: 'amber' });

  const podTex = makeCanvas(512, 128, (g, w, h) => {
    g.fillStyle = '#05120a';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#39ff88';
    g.lineWidth = 6;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#7dffa8';
    g.font = '700 40px ui-monospace, monospace';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('CONTAINMENT BAY', w / 2, h / 2);
  });
  const podSign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.75, 0.4),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x39ff88, emissiveMap: podTex, emissiveIntensity: 1.3 })
  );
  podSign.position.set(-14.04, y3 + 2.75, -87.0);
  podSign.rotation.y = -Math.PI / 2;
  addObj(podSign);

  // Dark Egg Maze Chamber between MU-TH-UR (x=-13.82) and Main Shuttle Bay Door (x=-1.5)
  const mazeH = 3.6;
  const mazeFloorMat = repeatedMat(sharedFloorTex, 6, 5, 0.92, 0.08);
  mazeFloorMat.color.setHex(0x282d30);
  const mazeWallMat = repeatedMat(sharedWallTex, 6, 3, 0.92, 0.08);
  mazeWallMat.color.setHex(0x2c3236);
  box(12.4, 0.24, 11.0, -7.65, y3 - 0.12, -87.0, mazeFloorMat, false);
  box(12.4, 0.18, 11.0, -7.65, y3 + mazeH + 0.09, -87.0, vCeil, false);
  box(12.4, mazeH, 0.18, -7.65, y3 + mazeH / 2, -92.5 - 0.09, mazeWallMat, false);
  box(12.4, mazeH, 0.18, -7.65, y3 + mazeH / 2, -81.5 + 0.09, mazeWallMat, false);
  // West connector collar around l4ExitDoorMesh
  box(0.18, mazeH, 4.5, -13.9, y3 + mazeH / 2, -90.25, mazeWallMat, false);
  box(0.18, mazeH, 4.5, -13.9, y3 + mazeH / 2, -83.75, mazeWallMat, false);
  // East wall at x = -1.5 with Main Shuttle Bay Doorway (z in [-88.0, -86.0])
  box(0.18, mazeH, 4.5, -1.5 - 0.09, y3 + mazeH / 2, -90.25, mazeWallMat, false);
  box(0.18, mazeH, 4.5, -1.5 - 0.09, y3 + mazeH / 2, -83.75, mazeWallMat, false);
  box(0.18, mazeH - 2.4, 2.0, -1.5 - 0.09, y3 + 2.4 + (mazeH - 2.4) / 2, -87.0, mazeWallMat, false);
  l4BayDoorMesh = box(0.08, 2.36, 1.96, -1.42, y3 + 1.18, -87.0, trimMat, true);
  l4BayDoorMesh.userData.kind = 'l4BayDoor';
  interactables.push(l4BayDoorMesh);
  dressNostromoDoor(l4BayDoorMesh, 1.96, 2.36, 0.08, { axis: 'x', iris: true, icons: ['airlock', 'pressurized', 'hazard'], led: 'green' });
  const baySignTex = makeCanvas(512, 128, (g, w, h) => {
    g.fillStyle = '#05120a';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#39ff88';
    g.lineWidth = 6;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#7dffa8';
    g.font = '700 36px ui-monospace, monospace';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('SHUTTLE BAY // NARCISSUS', w / 2, h / 2);
  });
  const baySign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.9, 0.42),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x39ff88, emissiveMap: baySignTex, emissiveIntensity: 1.3 })
  );
  baySign.position.set(-1.62, y3 + 2.72, -87.0);
  baySign.rotation.y = -Math.PI / 2;
  addObj(baySign);

  l4MazeLight = new THREE.PointLight(0x1f522e, 0.05, 8, 2.0);
  l4MazeLight.position.set(-7.6, y3 + 2.9, -87.0);
  addObj(l4MazeLight);

  // Swirling low floor mist across the Egg Maze (bases submerged, egg tops visible)
  l4MazeMistTex = makeCanvas(256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    for (let i = 0; i < 42; i++) {
      const rx = ((i * 73) % w);
      const ry = ((i * 137) % h);
      const rad = 28 + (i % 5) * 12;
      const gr = g.createRadialGradient(rx, ry, 4, rx, ry, rad);
      gr.addColorStop(0, 'rgba(130, 225, 245, 0.42)');
      gr.addColorStop(1, 'rgba(130, 225, 245, 0)');
      g.fillStyle = gr;
      g.fillRect(rx - rad, ry - rad, rad * 2, rad * 2);
    }
  });
  l4MazeMistTex.wrapS = THREE.RepeatWrapping;
  l4MazeMistTex.wrapT = THREE.RepeatWrapping;
  l4MazeMistTex.repeat.set(3, 3);
  for (const [my, op, col] of [[y3 + 0.18, 0.36, 0x3a94b0], [y3 + 0.36, 0.24, 0x4fb4d4]]) {
    const mistMat = new THREE.MeshBasicMaterial({
      color: col, map: l4MazeMistTex, transparent: true, opacity: op, side: THREE.DoubleSide, depthWrite: false
    });
    const mistPlane = new THREE.Mesh(new THREE.PlaneGeometry(12.2, 10.8), mistMat);
    mistPlane.rotation.x = -Math.PI / 2;
    mistPlane.position.set(-7.65, my, -87.0);
    addObj(mistPlane);
  }

  // Spare Flamethrower Fuel Cell just inside the containment door
  l4MazeFuelPickup = new THREE.Group();
  l4MazeFuelPickup.position.set(-13.1, y3 + 0.45, -85.6);
  addObj(l4MazeFuelPickup);
  const mfMat = new THREE.MeshStandardMaterial({ color: 0xff7a28, emissive: 0xff5a18, emissiveIntensity: 0.9, roughness: 0.35 });
  const mfCan = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.42, 12), mfMat);
  l4MazeFuelPickup.add(mfCan);
  const mfHit = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.85, 0.55), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
  mfHit.layers.set(1);
  mfHit.userData.kind = 'l4MazeFuel';
  interactables.push(mfHit);
  l4MazeFuelPickup.add(mfHit);
  const mfLight = new THREE.PointLight(0xff7a28, 0.35, 2.0, 2);
  mfLight.position.set(0, 0.35, 0);
  l4MazeFuelPickup.add(mfLight);

  // Winding S-curve Ovomorph Egg Maze (16 eggs)
  const mazeEggCoords = [
    [-11.8, -87.0], [-11.6, -85.3], [-11.5, -88.8], [-10.0, -83.4],
    [-9.8, -86.6], [-9.6, -88.5], [-8.2, -90.6], [-8.0, -84.8],
    [-7.6, -87.1], [-6.4, -82.8], [-6.2, -88.8], [-6.0, -90.8],
    [-4.6, -86.6], [-4.5, -84.6], [-3.4, -88.8], [-3.2, -85.5]
  ];
  const mazeEggMat = new THREE.MeshStandardMaterial({ color: 0x35402d, roughness: 0.65, metalness: 0.08 });
  const mazeFhMat = new THREE.MeshStandardMaterial({ color: 0xc8b496, roughness: 0.48 });
  for (let ei = 0; ei < mazeEggCoords.length; ei++) {
    const [ex, ez] = mazeEggCoords[ei];
    const eg = new THREE.Group();
    eg.position.set(ex, y3, ez);
    addObj(eg);
    const base = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 10, 0, Math.PI * 2, Math.PI * 0.35, Math.PI * 0.65), mazeEggMat.clone());
    base.scale.set(1.0, 1.35, 1.0);
    base.position.y = 0.42;
    eg.add(base);
    const coreMat = new THREE.MeshStandardMaterial({ color: 0x4b1d1d, emissive: 0x224428, emissiveIntensity: 0.45, roughness: 0.4 });
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.21, 10, 8), coreMat);
    core.position.y = 0.52;
    eg.add(core);
    const petals = [];
    for (let p = 0; p < 4; p++) {
      const a = (p / 4) * Math.PI * 2;
      const piv = new THREE.Group();
      piv.position.set(Math.cos(a) * 0.22, 0.68, Math.sin(a) * 0.22);
      piv.rotation.y = -a;
      const petal = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 6), base.material);
      petal.position.set(-0.08, 0.14, 0);
      petal.rotation.z = 0.42;
      piv.add(petal);
      eg.add(piv);
      petals.push(piv);
    }
    const fh = new THREE.Group();
    const fhBody = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), mazeFhMat);
    fhBody.scale.set(1.0, 0.52, 1.35);
    fh.add(fhBody);
    const fhLegs = [];
    for (let l = 0; l < 8; l++) {
      const a = (l / 8) * Math.PI * 2;
      const legPiv = new THREE.Group();
      legPiv.position.set(Math.cos(a) * 0.08, 0, Math.sin(a) * 0.08);
      legPiv.rotation.y = -a;
      legPiv.add(capsuleMesh(v3(0, 0, 0), v3(0.14, -0.09, 0), 0.015, mazeFhMat));
      fh.add(legPiv);
      fhLegs.push(legPiv);
    }
    fh.add(capsuleMesh(v3(0, 0, -0.12), v3(0, 0.05, -0.44), 0.02, mazeFhMat));
    fh.position.set(ex, y3 + 0.65, ez);
    fh.visible = false;
    addObj(fh);
    l4MazeEggs.push({
      x: ex, z: ez, group: eg, baseMat: base.material, coreMat, petals, fh, fhLegs,
      state: 'dormant', isTrap: false, burned: false, openT: 0, burnHp: 1.0
    });
  }

  // Mainframe Room warm overhead lights
  for (const mx of [-22.0, -17.0]) {
    const mLight = new THREE.PointLight(0xfff0d6, 1.35, 14, 1.6);
    mLight.position.set(mx, y3 + l4H - 0.5, -87.0);
    addObj(mLight);
    l4Lights.push(mLight);
  }

  // Central MU-TH-UR 6000 Terminal Desk at (-18.5, y3, -87.0)
  box(1.3, 0.92, 1.5, -18.5, y3 + 0.46, -87.0, chromeMat, true);
  box(0.42, 0.65, 1.2, -18.2, y3 + 1.24, -87.0, trimMat, true);
  l4MuthurLockTex = makeCanvas(512, 256, (g, w, h) => {
    g.fillStyle = '#04140a';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#39ff88';
    g.lineWidth = 6;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#7dffa8';
    g.font = '700 26px ui-monospace, monospace';
    g.fillText('MU-TH-UR 6000 // INTERFACE 2037', 22, 46);
    g.fillStyle = '#ff5248';
    g.font = '700 28px ui-monospace, monospace';
    g.fillText('SPECIAL ORDER 937 — PRIORITY ONE', 22, 108);
    g.fillStyle = '#ffd26a';
    g.font = '600 24px ui-monospace, monospace';
    g.fillText('CREW EXPENDABLE. [E] OVERRIDE', 22, 166);
  });
  l4MuthurOverrideTex = makeCanvas(512, 256, (g, w, h) => {
    g.fillStyle = '#041218';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#4ef0ff';
    g.lineWidth = 6;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#7dffa8';
    g.font = '700 26px ui-monospace, monospace';
    g.fillText('SPECIAL ORDER 937 OVERRIDDEN', 22, 56);
    g.fillStyle = '#4ef0ff';
    g.font = '700 28px ui-monospace, monospace';
    g.fillText('EVA SPACEWALK UNLOCKED', 22, 122);
    g.fillStyle = '#ffd26a';
    g.font = '600 22px ui-monospace, monospace';
    g.fillText('PULL 4 CANISTERS & SELF-DESTRUCT', 22, 184);
  });
  l4MuthurArmedTex = makeCanvas(512, 256, (g, w, h) => {
    g.fillStyle = '#180406';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ff3830';
    g.lineWidth = 6;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#ff6a56';
    g.font = '700 30px ui-monospace, monospace';
    g.fillText('SELF-DESTRUCT ARMED', 22, 58);
    g.fillStyle = '#ffd26a';
    g.font = '600 24px ui-monospace, monospace';
    g.fillText('CORE DETONATION IMMINENT', 22, 122);
    g.fillStyle = '#7dffa8';
    g.fillText('PROCEED TO SHUTTLE BAY ->', 22, 184);
  });
  l4MuthurScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.06, 0.52),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: l4MuthurLockTex, emissiveIntensity: 1.15 })
  );
  l4MuthurScreen.position.set(-18.43, y3 + 1.24, -87.0);
  l4MuthurScreen.rotation.y = -Math.PI / 2;
  addObj(l4MuthurScreen);

  const muthurHit = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 1.5, 1.7),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })
  );
  muthurHit.position.set(-18.5, y3 + 0.9, -87.0);
  muthurHit.layers.set(1);
  muthurHit.userData.kind = 'l4Muthur';
  addObj(muthurHit);
  interactables.push(muthurHit);
  createTapeDeck(-18.5, y3 + 0.92, -87.48, -Math.PI / 2);

  // M240-style Flamethrower pickup floating near the EVA Spacewalk door
  l4FlamethrowerPickup = new THREE.Group();
  l4FlamethrowerPickup.position.set(-21.2, y3 + 0.82, -82.3);
  l4FlamethrowerPickup.rotation.y = 0.45;
  addObj(l4FlamethrowerPickup);
  const ftBodyMat = new THREE.MeshStandardMaterial({ color: 0x3b4432, metalness: 0.55, roughness: 0.42 });
  l4FtTankMat = new THREE.MeshStandardMaterial({ color: 0xd99220, emissive: 0xff9a20, emissiveIntensity: 0.45, metalness: 0.45, roughness: 0.35 });
  const ftBody = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.62), ftBodyMat);
  const ftBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.46, 10), chromeMat);
  ftBarrel.rotation.x = Math.PI / 2;
  ftBarrel.position.set(0, 0.02, -0.44);
  const ftTank = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.34, 12), l4FtTankMat);
  ftTank.rotation.x = Math.PI / 2;
  ftTank.position.set(0, -0.10, -0.05);
  l4FtBeaconMat = new THREE.MeshStandardMaterial({ color: 0xffb84d, emissive: 0xffa020, emissiveIntensity: 1.5 });
  const ftBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), l4FtBeaconMat);
  ftBeacon.position.set(0, 0.24, 0);
  l4FtRingMat = new THREE.MeshBasicMaterial({ color: 0xffa82a, transparent: true, opacity: 0.75, side: THREE.DoubleSide });
  const ftRing = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.36, 24), l4FtRingMat);
  ftRing.rotation.x = -Math.PI / 2;
  ftRing.position.set(0, -0.04, 0);
  l4FlamethrowerPickup.add(ftBody, ftBarrel, ftTank, ftBeacon, ftRing);
  const ftHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.9, 0.9),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })
  );
  ftHit.layers.set(1);
  ftHit.userData.kind = 'l4Flamethrower';
  l4FlamethrowerPickup.add(ftHit);
  interactables.push(ftHit);
  l4FtLight = new THREE.PointLight(0xffa82a, 1.8, 5.2, 1.8);
  l4FtLight.position.set(-21.2, y3 + 1.25, -82.3);
  addObj(l4FtLight);

  // Xenomorph that ambushes the skywalk entrance when returning from the spacewalk
  l4Alien = createAlienRig();
  l4Alien.root.position.set(-19.4, y3, -81.2);
  l4Alien.root.rotation.set(0, yawForForward(new THREE.Vector3(0, 0, 1)), 0);
  l4Alien.root.visible = false;
  l4Alien.inner.visible = false;
  l4Alien.throat.visible = false;
  l4Alien.mawLight.intensity = 0.35;

  buildLevel4Spacewalk(y3);
  buildLevel5Narcissus(y3);
}

function buildLevel4Spacewalk(y3) {
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x1e242b, metalness: 0.75, roughness: 0.35 });
  const deckMat = repeatedMat(sharedFloorTex, 3, 10, 0.78, 0.25);
  const railMat = new THREE.MeshStandardMaterial({ color: 0xd99a26, metalness: 0.45, roughness: 0.4 });
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x161a20, metalness: 0.65, roughness: 0.48 });
  const cyanGlowMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x4ef0ff, emissiveIntensity: 1.25 });

  // Short enclosed EVA Airlock Chamber: x in [-20.4, -18.4], z in [-81.3, -78.8]
  box(2.0, 0.24, 2.7, -19.4, y3 - 0.12, -80.15, deckMat, false);
  box(2.0, 0.18, 2.5, -19.4, y3 + 2.8, -80.05, trimMat, false);
  box(0.18, 2.8, 2.5, -20.4 - 0.09, y3 + 1.4, -80.05, trimMat, false);
  box(0.18, 2.8, 2.5, -18.4 + 0.09, y3 + 1.4, -80.05, trimMat, false);
  const evaLight = new THREE.PointLight(0x4ef0ff, 1.4, 7, 1.7);
  evaLight.position.set(-19.4, y3 + 2.3, -80.15);
  addObj(evaLight);

  // Open-space Catwalk: x in [-20.3, -18.5], z in [-78.8, -66.0]
  box(2.0, 0.16, 12.8, -19.4, y3 - 0.08, -72.4, deckMat, false);
  for (const sx of [-20.32, -18.48]) {
    box(0.06, 0.06, 12.8, sx, y3 + 0.92, -72.4, railMat, false);
    box(0.04, 0.04, 12.8, sx, y3 + 0.48, -72.4, trimMat, false);
    for (let pz = -78.2; pz <= -66.2; pz += 2.0) {
      box(0.06, 0.94, 0.06, sx, y3 + 0.47, pz, trimMat, false);
    }
  }
  box(0.06, 0.02, 12.4, -19.4, y3 + 0.01, -72.4, cyanGlowMat, false);

  // Nostromo exterior hull & coolant pipes below the catwalk
  box(14.0, 0.8, 22.0, -19.4, y3 - 3.6, -71.0, hullMat, false);
  for (const px of [-22.5, -16.3]) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 20.0, 12), trimMat);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(px, y3 - 2.4, -71.0);
    addObj(pipe);
  }

  // Deep-space starfield & ringed planet surrounding the spacewalk
  const evaStars = new Float32Array(420 * 3);
  for (let i = 0; i < 420; i++) {
    const a = ((i * 83) % 360) * Math.PI / 180;
    const rad = 28 + ((i * 41) % 55);
    evaStars[i * 3] = -19.4 + Math.cos(a) * rad;
    evaStars[i * 3 + 1] = y3 - 12 + ((i * 23) % 44);
    evaStars[i * 3 + 2] = -68.0 + Math.sin(a) * rad;
  }
  const evaStarGeo = new THREE.BufferGeometry();
  evaStarGeo.setAttribute('position', new THREE.BufferAttribute(evaStars, 3));
  addObj(new THREE.Points(evaStarGeo, new THREE.PointsMaterial({ color: 0xe6f6ff, size: 0.34, sizeAttenuation: true })));
  const evaPlanet = new THREE.Mesh(
    new THREE.SphereGeometry(7.0, 24, 18),
    new THREE.MeshStandardMaterial({ color: 0x3b5878, emissive: 0x102038, emissiveIntensity: 0.85, roughness: 0.7 })
  );
  evaPlanet.position.set(-46, y3 + 6, -50);
  addObj(evaPlanet);
  const evaRing = new THREE.Mesh(
    new THREE.RingGeometry(9.2, 12.8, 36),
    new THREE.MeshStandardMaterial({ color: 0x8ad0ff, emissive: 0x1e4068, emissiveIntensity: 0.6, side: THREE.DoubleSide, transparent: true, opacity: 0.55 })
  );
  evaRing.position.copy(evaPlanet.position);
  evaRing.rotation.set(1.15, 0.28, 0.2);
  addObj(evaRing);

  // Reactor Self-Destruct Platform: x in [-22.3, -16.5], z in [-66.0, -61.9]
  box(5.8, 0.2, 4.1, -19.4, y3 - 0.1, -63.95, deckMat, false);
  box(5.8, 0.06, 0.06, -19.4, y3 + 0.92, -61.92, railMat, false);
  for (const sx of [-22.28, -16.52]) {
    box(0.06, 0.06, 4.1, sx, y3 + 0.92, -63.95, railMat, false);
    box(0.06, 0.94, 0.06, sx, y3 + 0.47, -61.92, trimMat, false);
    box(0.06, 0.94, 0.06, sx, y3 + 0.47, -65.95, trimMat, false);
  }
  const platLight = new THREE.PointLight(0xffe0b2, 1.5, 14, 1.5);
  platLight.position.set(-19.4, y3 + 3.2, -63.8);
  addObj(platLight);
  l4Lights.push(platLight);

  // 4 Glowing Coolant Canisters on the reactor platform
  const canCoords = [[-21.4, -64.8], [-21.4, -63.2], [-17.4, -64.8], [-17.4, -63.2]];
  for (let i = 0; i < canCoords.length; i++) {
    const [cx, cz] = canCoords[i];
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.45, 14), trimMat);
    base.position.set(cx, y3 + 0.225, cz);
    addObj(base);
    const coreMat = new THREE.MeshStandardMaterial({ color: 0x0a2228, emissive: 0x4ef0ff, emissiveIntensity: 1.45, roughness: 0.2 });
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.15, 16), coreMat);
    core.position.set(cx, y3 + 0.95, cz);
    addObj(core);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 14), railMat);
    cap.position.set(0, 0.58, 0);
    core.add(cap);
    const cLight = new THREE.PointLight(0x4ef0ff, 1.1, 4.5, 2);
    cLight.position.set(cx, y3 + 1.25, cz);
    addObj(cLight);
    const cHit = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 1.8, 0.75),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })
    );
    cHit.position.set(cx, y3 + 0.9, cz);
    cHit.layers.set(1);
    cHit.userData.kind = 'l4Canister';
    cHit.userData.idx = i;
    addObj(cHit);
    interactables.push(cHit);
    l4Canisters.push({ mesh: core, mat: coreMat, light: cLight, baseY: y3 + 0.95, pulled: false, lift: 0 });
  }

  // Self-Destruct Master Lever at the far end of the reactor platform
  box(0.46, 0.96, 0.42, -19.4, y3 + 0.48, -62.4, trimMat, true);
  const sdLabelTex = makeCanvas(256, 96, (g, w, h) => {
    g.fillStyle = '#180404';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ff3830';
    g.lineWidth = 4;
    g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = '#ffd27a';
    g.font = '700 24px ui-monospace, monospace';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('SELF-DESTRUCT', w / 2, h / 2);
  });
  const sdLabel = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 0.15),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: sdLabelTex, emissiveIntensity: 1.0 })
  );
  sdLabel.position.set(-19.4, y3 + 0.82, -62.62);
  sdLabel.rotation.y = Math.PI;
  addObj(sdLabel);
  l4SelfDestructLight = new THREE.Mesh(
    new THREE.SphereGeometry(0.05, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0x1a0404, emissive: 0xff2a20, emissiveIntensity: 1.5 })
  );
  l4SelfDestructLight.position.set(-19.4, y3 + 1.0, -62.6);
  addObj(l4SelfDestructLight);
  l4SelfDestructLeverArm = new THREE.Group();
  l4SelfDestructLeverArm.position.set(-19.4, y3 + 0.95, -62.4);
  l4SelfDestructLeverArm.rotation.x = 0.55;
  addObj(l4SelfDestructLeverArm);
  const sdShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.54, 8), trimMat);
  sdShaft.position.set(0, 0.25, 0);
  l4SelfDestructLeverArm.add(sdShaft);
  const sdGrip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.038, 0.038, 0.18, 10),
    new THREE.MeshStandardMaterial({ color: 0xb82820, roughness: 0.45, metalness: 0.2 })
  );
  sdGrip.position.set(0, 0.5, 0);
  l4SelfDestructLeverArm.add(sdGrip);
  const sdHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 1.5, 0.8),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })
  );
  sdHit.position.set(-19.4, y3 + 0.85, -62.4);
  sdHit.layers.set(1);
  sdHit.userData.kind = 'l4SelfDestruct';
  addObj(sdHit);
  interactables.push(sdHit);
}

function buildLevel5Narcissus(y3) {
  const bayH = 5.2;
  const bayFloor = repeatedMat(sharedFloorTex, 8, 8, 0.8, 0.22);
  const bayWall = repeatedMat(sharedWallTex, 6, 3, 0.8, 0.2);
  const bayCeil = repeatedMat(sharedCeilTex, 8, 8, 0.88, 0.08);
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x3a424a, metalness: 0.72, roughness: 0.36 });
  const hullMat = new THREE.MeshStandardMaterial({ color: 0xa4acb4, roughness: 0.38, metalness: 0.58 });
  const innerWallMat = new THREE.MeshStandardMaterial({ color: 0xc8ccd0, roughness: 0.45, metalness: 0.15 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd8e0e6, metalness: 0.9, roughness: 0.16 });
  const spaceGlassMat = new THREE.MeshStandardMaterial({
    color: 0x0e1c26, transparent: true, opacity: 0.2, roughness: 0.06, metalness: 0.65, side: THREE.DoubleSide, depthWrite: false
  });
  const cyanGlowMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x4ef0ff, emissiveIntensity: 1.35 });

  const sx = L5_BAY_SHIFT_X;
  box(15.0, 0.24, 15.0, sx - 3.0, y3 - 0.12, -87.0, bayFloor, false);
  box(15.0, 0.18, 15.0, sx - 3.0, y3 + bayH + 0.09, -87.0, bayCeil, false);
  box(15.0, bayH, 0.18, sx - 3.0, y3 + bayH / 2, -94.5 - 0.09, bayWall, false);
  box(15.0, bayH, 0.18, sx - 3.0, y3 + bayH / 2, -79.5 + 0.09, bayWall, false);
  box(0.18, bayH, 6.3, sx - 10.5 - 0.09, y3 + bayH / 2, -91.35, bayWall, false);
  box(0.18, bayH, 6.3, sx - 10.5 - 0.09, y3 + bayH / 2, -82.65, bayWall, false);
  box(0.18, bayH - 2.8, 2.4, sx - 10.5 - 0.09, y3 + 2.8 + (bayH - 2.8) / 2, -87.0, bayWall, false);
  box(0.18, bayH, 3.0, sx + 4.5 + 0.09, y3 + bayH / 2, -93.0, bayWall, false);
  box(0.18, bayH, 3.0, sx + 4.5 + 0.09, y3 + bayH / 2, -81.0, bayWall, false);
  box(0.18, 1.2, 9.0, sx + 4.5 + 0.09, y3 + bayH - 0.6, -87.0, bayWall, false);
  box(0.04, bayH - 1.2, 9.0, sx + 4.5 + 0.09, y3 + (bayH - 1.2) / 2, -87.0, spaceGlassMat, false);

  for (const bz of [-91.0, -87.0, -83.0]) {
    const bl = new THREE.PointLight(0xff9848, 1.2, 16, 1.6);
    bl.position.set(sx - 7.0, y3 + bayH - 0.5, bz);
    addObj(bl);
    l5Lights.push(bl);
  }

  // Deep-space starfield outside the Shuttle Bay for Narcissus flight
  const l5StarCount = 500;
  const l5StarPos = new Float32Array(l5StarCount * 3);
  for (let i = 0; i < l5StarCount; i++) {
    l5StarPos[i * 3] = sx + 8 + ((i * 53) % 85);
    l5StarPos[i * 3 + 1] = y3 - 18 + ((i * 29) % 42);
    l5StarPos[i * 3 + 2] = -118 + ((i * 41) % 62);
  }
  const l5StarGeo = new THREE.BufferGeometry();
  l5StarGeo.setAttribute('position', new THREE.BufferAttribute(l5StarPos, 3));
  addObj(new THREE.Points(l5StarGeo, new THREE.PointsMaterial({ color: 0xe6f6ff, size: 0.34, sizeAttenuation: true })));

  narcissusGroup = new THREE.Group();
  addObj(narcissusGroup);
  const prevL5Target = buildTarget;
  buildTarget = narcissusGroup;
  const shH = 3.0;

  // Wedge / delta-trapezoid Starcub exterior hull (wide stern tapering toward cockpit nose)
  const wedgeShape = new THREE.Shape();
  wedgeShape.moveTo(-3.9, -3.4);
  wedgeShape.lineTo(1.2, -3.1);
  wedgeShape.lineTo(4.0, -1.65);
  wedgeShape.lineTo(4.0, 1.65);
  wedgeShape.lineTo(1.2, 3.1);
  wedgeShape.lineTo(-3.9, 3.4);
  wedgeShape.closePath();
  const wedgeDeckGeo = new THREE.ExtrudeGeometry(wedgeShape, { depth: 0.18, bevelEnabled: false });
  wedgeDeckGeo.rotateX(Math.PI / 2);
  const wedgeFloorExt = new THREE.Mesh(wedgeDeckGeo, hullMat);
  wedgeFloorExt.position.set(0, y3 + 0.14, -87.0);
  addObj(wedgeFloorExt);
  const wedgeRoofShape = new THREE.Shape();
  wedgeRoofShape.moveTo(-3.7, -2.55);
  wedgeRoofShape.lineTo(1.1, -2.35);
  wedgeRoofShape.lineTo(3.2, -1.25);
  wedgeRoofShape.lineTo(3.2, 1.25);
  wedgeRoofShape.lineTo(1.1, 2.35);
  wedgeRoofShape.lineTo(-3.7, 2.55);
  wedgeRoofShape.closePath();
  const wedgeRoofGeo = new THREE.ExtrudeGeometry(wedgeRoofShape, { depth: 0.16, bevelEnabled: false });
  wedgeRoofGeo.rotateX(Math.PI / 2);
  const wedgeRoofExt = new THREE.Mesh(wedgeRoofGeo, hullMat);
  wedgeRoofExt.position.set(0, y3 + shH + 0.20, -87.0);
  addObj(wedgeRoofExt);

  // Exterior angled wing-sponson side armor & dorsal docking clamp
  for (const sz of [-1, 1]) {
    if (sz === 1) {
      const sidePod = new THREE.Mesh(new THREE.BoxGeometry(5.1, 1.85, 0.45), hullMat);
      sidePod.position.set(-1.35, y3 + 1.05, -87.0 + sz * 3.12);
      sidePod.rotation.y = sz * -0.06;
      addObj(sidePod);
    } else {
      // Split port sidePod around the Spacesuit Locker alcove (x in [-0.85, 0.85])
      const sidePodRear = new THREE.Mesh(new THREE.BoxGeometry(3.05, 1.85, 0.45), hullMat);
      sidePodRear.position.set(-2.375, y3 + 1.05, -87.0 - 3.12);
      sidePodRear.rotation.y = 0.06;
      addObj(sidePodRear);
    }
    const noseCheek = new THREE.Mesh(new THREE.BoxGeometry(3.1, 1.7, 0.36), hullMat);
    noseCheek.position.set(2.55, y3 + 0.98, -87.0 + sz * 2.35);
    noseCheek.rotation.y = sz * -0.46;
    addObj(noseCheek);
    // Stern cylindrical engine nacelles
    const nacelle = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.62, 1.75, 14), trimMat);
    nacelle.rotation.z = Math.PI / 2;
    nacelle.position.set(-4.35, y3 + 1.3, -87.0 + sz * 1.6);
    addObj(nacelle);
    const nacelleRing = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.06, 8, 16), chromeMat);
    nacelleRing.rotation.y = Math.PI / 2;
    nacelleRing.position.set(-5.18, y3 + 1.3, -87.0 + sz * 1.6);
    addObj(nacelleRing);
  }
  const dorsalClamp = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.28, 1.8), trimMat);
  dorsalClamp.position.set(-0.6, y3 + shH + 0.28, -87.0);
  addObj(dorsalClamp);

  // Interior floor & sloped/ribbed cabin ceiling
  box(6.8, 0.16, 5.4, -0.2, y3 + 0.08, -87.0, bayFloor, false);
  for (const rx of [-2.4, -0.9, 0.6, 2.0]) {
    const ribTop = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 4.4), trimMat);
    ribTop.position.set(rx, y3 + shH - 0.05, -87.0);
    addObj(ribTop);
    for (const sz of [-1, 1]) {
      const ribSide = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.25, 0.14), trimMat);
      ribSide.position.set(rx, y3 + 2.48, -87.0 + sz * 2.48);
      ribSide.rotation.x = sz * 0.44;
      addObj(ribSide);
    }
  }
  // Canted upper side bulkheads so cabin tapers inward toward the roof
  for (const sz of [-1, 1]) {
    const upperSlope = new THREE.Mesh(new THREE.BoxGeometry(6.6, 1.2, 0.16), innerWallMat);
    upperSlope.position.set(-0.2, y3 + 2.52, -87.0 + sz * 2.52);
    upperSlope.rotation.x = sz * 0.44;
    addObj(upperSlope);
  }

  // Back wall (port side, z = -89.8) split around Spacesuit Locker alcove (x in [-0.7, 0.7])
  box(2.9, 2.1, 0.18, -2.15, y3 + 1.05, -89.8 - 0.09, innerWallMat, false);
  box(2.9, 2.1, 0.18, 2.15, y3 + 1.05, -89.8 - 0.09, innerWallMat, false);
  box(1.4, shH - 2.35, 0.18, 0.0, y3 + 2.35 + (shH - 2.35) / 2, -89.8 - 0.09, innerWallMat, false);
  // Spacesuit Locker alcove (x in [-0.7, 0.7], z in [-90.9, -89.8])
  box(1.5, 0.16, 1.2, 0.0, y3 + 0.08, -90.35, bayFloor, false);
  box(1.5, 0.16, 1.2, 0.0, y3 + 2.42, -90.35, hullMat, false);
  box(1.5, 2.4, 0.14, 0.0, y3 + 1.2, -90.9 - 0.07, innerWallMat, false);
  box(0.14, 2.4, 1.2, -0.7 - 0.07, y3 + 1.2, -90.35, innerWallMat, false);
  box(0.14, 2.4, 1.2, 0.7 + 0.07, y3 + 1.2, -90.35, innerWallMat, false);
  l5LockerDoorMesh = new THREE.Group();
  l5LockerDoorMesh.position.set(0.0, y3 + 1.17, -89.8 - 0.05);
  addObj(l5LockerDoorMesh);
  function l5LDPart(w, h, d, x, y, z, mat) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    l5LockerDoorMesh.add(m);
    return m;
  }
  l5LDPart(1.36, 0.95, 0.08, 0, -0.695, 0, trimMat);
  l5LDPart(1.36, 0.44, 0.08, 0, 0.95, 0, trimMat);
  l5LDPart(0.22, 0.95, 0.08, -0.57, 0.255, 0, trimMat);
  l5LDPart(0.22, 0.95, 0.08, 0.57, 0.255, 0, trimMat);
  for (const barY of [-0.0175, 0.255, 0.5275]) {
    l5LDPart(0.92, 0.14, 0.08, 0, barY, 0, trimMat);
  }
  const l5LockerDoorHit = new THREE.Mesh(
    new THREE.BoxGeometry(1.36, 2.34, 0.28),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })
  );
  l5LockerDoorHit.layers.set(1);
  l5LockerDoorHit.userData.kind = 'l5Locker';
  l5LockerDoorMesh.add(l5LockerDoorHit);
  interactables.push(l5LockerDoorHit);
  // Interior locker jamb button/hitbox so you can always close/open from inside
  const lockerBtn = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.16), cyanGlowMat);
  lockerBtn.position.set(0.67, y3 + 1.35, -90.12);
  addObj(lockerBtn);
  const l5LockerInnerHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.75, 0.65),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })
  );
  l5LockerInnerHit.position.set(0.55, y3 + 1.35, -90.12);
  l5LockerInnerHit.layers.set(1);
  l5LockerInnerHit.userData.kind = 'l5Locker';
  addObj(l5LockerInnerHit);
  interactables.push(l5LockerInnerHit);
  const lockerSignTex = makeCanvas(256, 64, (g, w, h) => {
    g.fillStyle = '#061218';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#4ef0ff';
    g.lineWidth = 4;
    g.strokeRect(4, 4, w - 8, h - 8);
    g.fillStyle = '#8ef5ff';
    g.font = '700 28px ui-monospace, monospace';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('LOCKER', w / 2, h / 2);
  });
  const lockerSign = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.24),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x4ef0ff, emissiveMap: lockerSignTex, emissiveIntensity: 1.15 })
  );
  lockerSign.position.set(0.0, y3 + 2.58, -89.78);
  addObj(lockerSign);

  // Starboard wall (z = -84.2) lower vertical section
  box(7.0, 2.1, 0.18, -0.1, y3 + 1.05, -84.2 + 0.09, innerWallMat, false);

  // Angled multi-pane cockpit nose & sloped windshield (x ≈ 2.8..3.7)
  const noseLow = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.15, 4.8), hullMat);
  noseLow.position.set(3.15, y3 + 0.55, -87.0);
  noseLow.rotation.z = -0.22;
  addObj(noseLow);
  const noseGlass = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.65, 3.6), spaceGlassMat);
  noseGlass.position.set(2.92, y3 + 1.82, -87.0);
  noseGlass.rotation.z = 0.36;
  addObj(noseGlass);
  for (const mz of [-88.3, -87.6, -86.4, -85.7]) {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.68, 0.1), trimMat);
    mullion.position.set(2.92, y3 + 1.82, mz);
    mullion.rotation.z = 0.36;
    addObj(mullion);
  }
  const noseHeader = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.65, 4.4), hullMat);
  noseHeader.position.set(2.65, y3 + shH - 0.32, -87.0);
  noseHeader.rotation.z = 0.28;
  addObj(noseHeader);

  // Rear bulkhead (-3.6) with panoramic back windows + windowed airlock door
  for (const rz of [-89.0, -85.0]) {
    box(0.18, 0.95, 1.6, -3.6, y3 + 0.475, rz, hullMat, false);
    box(0.18, 0.65, 1.6, -3.6, y3 + shH - 0.325, rz, hullMat, false);
    box(0.04, 1.4, 1.35, -3.6, y3 + 1.65, rz, spaceGlassMat, false);
  }
  box(0.18, shH - 2.4, 2.4, -3.6, y3 + 2.4 + (shH - 2.4) / 2, -87.0, hullMat, false);
  l5ShuttleDoorMesh = new THREE.Group();
  l5ShuttleDoorMesh.position.set(-3.45, y3 + 1.18 + 2.5, -87.0);
  addObj(l5ShuttleDoorMesh);
  function l5SDPart(w, h, d, x, y, z, mat) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    l5ShuttleDoorMesh.add(m);
    return m;
  }
  l5SDPart(0.1, 0.9, 2.36, 0, -0.73, 0, trimMat);
  l5SDPart(0.1, 0.4, 2.36, 0, 0.98, 0, trimMat);
  l5SDPart(0.1, 1.06, 0.38, 0, 0.25, -0.99, trimMat);
  l5SDPart(0.1, 1.06, 0.38, 0, 0.25, 0.99, trimMat);
  l5SDPart(0.03, 1.06, 1.6, 0, 0.25, 0, spaceGlassMat);

  const narcSignTex = makeCanvas(512, 128, (g, w, h) => {
    g.fillStyle = '#061218';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#4ef0ff';
    g.lineWidth = 6;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#8ef5ff';
    g.font = '700 44px ui-monospace, monospace';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('NARCISSUS SHUTTLE', w / 2, h / 2);
  });
  const narcSign = new THREE.Mesh(
    new THREE.PlaneGeometry(2.1, 0.48),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x4ef0ff, emissiveMap: narcSignTex, emissiveIntensity: 1.25 })
  );
  narcSign.position.set(-3.72, y3 + 2.75, -87.0);
  narcSign.rotation.y = -Math.PI / 2;
  addObj(narcSign);

  for (const sx of [-1.8, 1.2]) {
    const sl = new THREE.PointLight(0xdff6ff, 1.2, 8, 1.6);
    sl.position.set(sx, y3 + shH - 0.35, -87.0);
    addObj(sl);
  }

  // Ellen Ripley figure at the cockpit window (visible during exterior space cutscene)
  l5RipleyGroup = new THREE.Group();
  l5RipleyGroup.position.set(2.25, y3 + 0.16, -87.0);
  l5RipleyGroup.rotation.y = Math.PI / 2;
  l5RipleyGroup.visible = false;
  addObj(l5RipleyGroup);
  const rSuitMat = new THREE.MeshStandardMaterial({ color: 0xcfd6dc, roughness: 0.62 });
  const rVestMat = new THREE.MeshStandardMaterial({ color: 0x3b444e, roughness: 0.65 });
  const rSkinMat = new THREE.MeshStandardMaterial({ color: 0xd8b298, roughness: 0.52 });
  const rHairMat = new THREE.MeshStandardMaterial({ color: 0x3a2418, roughness: 0.8 });
  const rEyeMat = new THREE.MeshBasicMaterial({ color: 0x16181c });
  const rTorso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.54, 0.24), rSuitMat);
  rTorso.position.set(0, 1.18, 0);
  const rVest = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.36, 0.26), rVestMat);
  rVest.position.set(0, 1.22, 0);
  const rNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.12, 10), rSkinMat);
  rNeck.position.set(0, 1.50, 0);
  const rHead = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 14), rSkinMat);
  rHead.position.set(0, 1.64, 0);
  const rHairTop = new THREE.Mesh(new THREE.SphereGeometry(0.155, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), rHairMat);
  rHairTop.position.set(0, 1.66, -0.02);
  rHairTop.rotation.x = -0.25;
  const rHairBack = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.24, 0.16), rHairMat);
  rHairBack.position.set(0, 1.56, -0.08);
  l5RipleyGroup.add(rTorso, rVest, rNeck, rHead, rHairTop, rHairBack);
  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), rEyeMat);
    eye.position.set(sx * 0.048, 1.65, 0.128);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.42, 0.11), rSuitMat);
    arm.position.set(sx * 0.26, 1.15, 0.16);
    arm.rotation.x = -0.85;
    l5RipleyGroup.add(eye, arm);
  }
  l5CockpitLight = new THREE.PointLight(0xdff6ff, 0, 6, 1.4);
  l5CockpitLight.position.set(2.65, y3 + 2.05, -87.0);
  addObj(l5CockpitLight);
  l5SpaceLight = new THREE.PointLight(0xcfe8ff, 0, 20, 1.2);
  l5SpaceLight.position.set(7.5, y3 + 4.2, -83.2);
  addObj(l5SpaceLight);

  // Two hypersleep cryotubes (Ripley's starboard tube with Jonesy curled inside + second port tube)
  function buildL5Cryotube(cx, cz, withJonesy) {
    const pod = new THREE.Group();
    pod.position.set(cx, y3 + 0.16, cz);
    addObj(pod);
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.48, 0.84), hullMat);
    base.position.set(0, 0.24, 0);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.08, 0.72), innerWallMat);
    pad.position.set(0, 0.5, 0);
    const rim = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.04, 0.76), cyanGlowMat);
    rim.position.set(0, 0.49, 0);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.28, 0.74), spaceGlassMat);
    lid.position.set(0, 0.68, withJonesy ? 0.04 : 0);
    lid.rotation.x = withJonesy ? 0.18 : 0;
    pod.add(base, pad, rim, lid);
    pod.userData.lid = lid;
    pod.userData.lidOpenY = 0.68;
    pod.userData.lidOpenRot = withJonesy ? 0.18 : 0;
    if (withJonesy) {
      const glow = new THREE.PointLight(0x7dffa8, 0, 2.4, 2);
      glow.position.set(0, 0.95, 0);
      pod.add(glow);
      pod.userData.glow = glow;
    }
    if (withJonesy) {
      const catGroup = new THREE.Group();
      catGroup.position.set(0.12, 0.56, 0.0);
      catGroup.visible = false;
      const catMat = new THREE.MeshStandardMaterial({ color: 0xd96b27, roughness: 0.72 });
      const earMat = new THREE.MeshStandardMaterial({ color: 0xb85218, roughness: 0.75 });
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), catMat);
      body.scale.set(1.35, 0.62, 1.0);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), catMat);
      head.position.set(-0.14, 0.05, 0.04);
      for (const ez of [-0.04, 0.04]) {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.05, 4), earMat);
        ear.position.set(-0.14, 0.13, 0.04 + ez);
        catGroup.add(ear);
      }
      const tail = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.022, 6, 12, Math.PI * 1.15), catMat);
      tail.rotation.x = Math.PI / 2;
      tail.position.set(0.06, -0.02, -0.02);
      catGroup.add(body, head, tail);
      pod.add(catGroup);
      pod.userData.catGroup = catGroup;
      const cryoHit = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 0.9, 1.0),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })
      );
      cryoHit.position.set(0, 0.45, 0);
      cryoHit.layers.set(1);
      cryoHit.userData.kind = 'l5JonesyCryo';
      pod.add(cryoHit);
      interactables.push(cryoHit);
    }
    return pod;
  }
  l5Carrier = buildL5Cryotube(-0.45, -84.9, true);
  buildL5Cryotube(1.45, -89.15, false);
  createRadarCRT(2.02, y3 + 0.96, -87.75, -Math.PI / 2);
  addFramedPoster(1.75, y3 + 1.85, -89.76, 0, 'USCSS NOSTROMO', 'COMMERCIAL TOWING // CREW', '#4ef0ff');

  box(0.85, 0.95, 1.9, 2.1, y3 + 0.48, -87.0, trimMat, true);
  l5ConsoleReadyTex = makeCanvas(512, 192, (g, w, h) => {
    g.fillStyle = '#041218';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#4ef0ff';
    g.lineWidth = 6;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#8ef5ff';
    g.font = '700 32px ui-monospace, monospace';
    g.fillText('NARCISSUS FLIGHT DECK', 24, 52);
    g.fillStyle = '#7dffa8';
    g.font = '600 24px ui-monospace, monospace';
    g.fillText('SYSTEMS NOMINAL — READY', 24, 108);
    g.fillStyle = '#ffd26a';
    g.fillText('[E] INITIATE LAUNCH', 24, 154);
  });
  l5ConsoleFlightTex = makeCanvas(512, 192, (g, w, h) => {
    g.fillStyle = '#041218';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#4ef0ff';
    g.lineWidth = 6;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#8ef5ff';
    g.font = '700 32px ui-monospace, monospace';
    g.fillText('NARCISSUS FLIGHT DECK', 24, 52);
    g.fillStyle = '#7dffa8';
    g.font = '600 24px ui-monospace, monospace';
    g.fillText('LAUNCHED — DEEP SPACE', 24, 108);
    g.fillStyle = '#ffd26a';
    g.fillText('PROCEED TO CRYO / LOCKER', 24, 154);
  });
  l5ConsoleStowawayTex = makeCanvas(512, 192, (g, w, h) => {
    g.fillStyle = '#1a0406';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ff3830';
    g.lineWidth = 6;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#ff5248';
    g.font = '700 32px ui-monospace, monospace';
    g.fillText('STOWAWAY DETECTED!', 24, 52);
    g.fillStyle = '#ffd26a';
    g.font = '600 24px ui-monospace, monospace';
    g.fillText('HOSTILE BIO-SIGN IN CABIN', 24, 108);
    g.fillStyle = '#ffb8a8';
    g.fillText('PULL AIRLOCK BLOWOUT LEVER!', 24, 154);
  });
  l5ConsoleBlownTex = makeCanvas(512, 192, (g, w, h) => {
    g.fillStyle = '#06180c';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#39ff88';
    g.lineWidth = 6;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#7dffa8';
    g.font = '700 30px ui-monospace, monospace';
    g.fillText('STOWAWAY OUTSIDE STERN', 24, 52);
    g.fillStyle = '#8ef5ff';
    g.font = '600 24px ui-monospace, monospace';
    g.fillText('AIRLOCK SEALED — TARGET IN EXHAUST', 24, 108);
    g.fillStyle = '#ffd26a';
    g.fillText('[E] FIRE ENGINES & FRY ALIEN', 24, 154);
  });
  l5ConsoleLaunchTex = makeCanvas(512, 192, (g, w, h) => {
    g.fillStyle = '#041218';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#39ff88';
    g.lineWidth = 6;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#7dffa8';
    g.font = '700 34px ui-monospace, monospace';
    g.fillText('THRUSTERS ENGAGED', 24, 72);
    g.fillStyle = '#8ef5ff';
    g.font = '600 24px ui-monospace, monospace';
    g.fillText('ESCAPING BLAST RADIUS...', 24, 134);
  });
  l5ConsoleScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.15, 0.44),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: l5ConsoleReadyTex, emissiveIntensity: 1.15 })
  );
  l5ConsoleScreen.position.set(1.88, y3 + 1.15, -87.0);
  l5ConsoleScreen.rotation.y = -Math.PI / 2;
  addObj(l5ConsoleScreen);
  createDrinkingBird(1.92, y3 + 0.96, -86.25, -Math.PI / 2);
  const l5ConHit = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 1.3, 2.0),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })
  );
  l5ConHit.position.set(2.0, y3 + 0.9, -87.0);
  l5ConHit.layers.set(1);
  l5ConHit.userData.kind = 'l5Console';
  addObj(l5ConHit);
  interactables.push(l5ConHit);

  box(0.45, 0.96, 0.36, -2.7, y3 + 0.48, -84.8, trimMat, true);
  const blowLabelTex = makeCanvas(256, 96, (g, w, h) => {
    g.fillStyle = '#180606';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ff4433';
    g.lineWidth = 4;
    g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = '#ffd27a';
    g.font = '700 24px ui-monospace, monospace';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('AIRLOCK BLOWOUT', w / 2, h / 2);
  });
  const blowLabel = new THREE.Mesh(
    new THREE.PlaneGeometry(0.4, 0.14),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: blowLabelTex, emissiveIntensity: 0.95 })
  );
  blowLabel.position.set(-2.7, y3 + 0.82, -84.99);
  blowLabel.rotation.y = Math.PI;
  addObj(blowLabel);
  l5AirlockLight = new THREE.Mesh(
    new THREE.SphereGeometry(0.045, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0x1a0404, emissive: 0xff2a20, emissiveIntensity: 1.5 })
  );
  l5AirlockLight.position.set(-2.7, y3 + 0.98, -84.99);
  addObj(l5AirlockLight);
  l5AirlockLeverArm = new THREE.Group();
  l5AirlockLeverArm.position.set(-2.7, y3 + 0.94, -84.8);
  l5AirlockLeverArm.rotation.x = 0.55;
  addObj(l5AirlockLeverArm);
  const l5Shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.52, 8), chromeMat);
  l5Shaft.position.set(0, 0.24, 0);
  l5AirlockLeverArm.add(l5Shaft);
  const l5Grip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, 0.16, 10),
    new THREE.MeshStandardMaterial({ color: 0xb82820, roughness: 0.45, metalness: 0.2 })
  );
  l5Grip.position.set(0, 0.48, 0);
  l5AirlockLeverArm.add(l5Grip);
  const l5LevHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 1.4, 0.75),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })
  );
  l5LevHit.position.set(-2.7, y3 + 0.8, -84.8);
  l5LevHit.layers.set(1);
  l5LevHit.userData.kind = 'l5AirlockLever';
  addObj(l5LevHit);
  interactables.push(l5LevHit);

  l5Alien = createAlienRig();
  l5Alien.root.position.set(-2.9, y3, -89.1);
  l5Alien.root.rotation.set(0, yawForForward(new THREE.Vector3(1, 0, 0.4)), 0);
  l5Alien.root.visible = false;
  l5Alien.inner.visible = false;
  l5Alien.throat.visible = false;
  l5Alien.mawLight.intensity = 0.25;

  // ASSO-400 Harpoon Grappling Gun pickup floating inside the Narcissus escape pod
  l5HarpoonPickup = new THREE.Group();
  l5HarpoonPickup.position.set(-1.35, y3 + 0.92, -87.0);
  l5HarpoonPickup.rotation.y = -0.55;
  addObj(l5HarpoonPickup);
  const hpBodyMat = new THREE.MeshStandardMaterial({ color: 0x262c34, metalness: 0.65, roughness: 0.35 });
  l5HpYellowMat = new THREE.MeshStandardMaterial({ color: 0xe6a828, emissive: 0x4ef0ff, emissiveIntensity: 0.35, metalness: 0.35, roughness: 0.42 });
  const hpBody = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.14, 0.44), hpBodyMat);
  const hpBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.36, 10), l5HpYellowMat);
  hpBarrel.rotation.x = Math.PI / 2;
  hpBarrel.position.set(0, 0.03, -0.32);
  const hpSpear = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.52, 8), chromeMat);
  hpSpear.rotation.x = Math.PI / 2;
  hpSpear.position.set(0, 0.03, -0.48);
  const hpTip = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.09, 6), chromeMat);
  hpTip.rotation.x = -Math.PI / 2;
  hpTip.position.set(0, 0.03, -0.76);
  l5HpBeaconMat = new THREE.MeshStandardMaterial({ color: 0x8ef5ff, emissive: 0x4ef0ff, emissiveIntensity: 1.5 });
  const hpBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), l5HpBeaconMat);
  hpBeacon.position.set(0, 0.24, 0);
  l5HpRingMat = new THREE.MeshBasicMaterial({ color: 0x4ef0ff, transparent: true, opacity: 0.75, side: THREE.DoubleSide });
  const hpRing = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.36, 24), l5HpRingMat);
  hpRing.rotation.x = -Math.PI / 2;
  hpRing.position.set(0, -0.04, 0);
  l5HarpoonPickup.add(hpBody, hpBarrel, hpSpear, hpTip, hpBeacon, hpRing);
  const hpHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.9, 0.9),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })
  );
  hpHit.layers.set(1);
  hpHit.userData.kind = 'l5Harpoon';
  l5HarpoonPickup.add(hpHit);
  interactables.push(hpHit);
  l5HpLight = new THREE.PointLight(0x4ef0ff, 1.8, 5.2, 1.8);
  l5HpLight.position.set(-1.35, y3 + 1.35, -87.0);
  addObj(l5HpLight);

  // Rear engine thruster cones & exhaust light
  l5ThrusterGroup = new THREE.Group();
  l5ThrusterGroup.visible = false;
  addObj(l5ThrusterGroup);
  const flameOuterMat = new THREE.MeshBasicMaterial({ color: 0xff6a1a, transparent: true, opacity: 0.78 });
  const flameCoreMat = new THREE.MeshBasicMaterial({ color: 0xdff8ff, transparent: true, opacity: 0.92 });
  for (const ez of [-88.6, -85.4]) {
    const outer = new THREE.Mesh(new THREE.ConeGeometry(0.62, 4.4, 14), flameOuterMat);
    outer.rotation.z = Math.PI / 2;
    outer.position.set(-6.0, y3 + 1.3, ez);
    l5ThrusterGroup.add(outer);
    const core = new THREE.Mesh(new THREE.ConeGeometry(0.32, 2.8, 12), flameCoreMat);
    core.rotation.z = Math.PI / 2;
    core.position.set(-5.2, y3 + 1.3, ez);
    l5ThrusterGroup.add(core);
  }
  l5ThrusterLight = new THREE.PointLight(0xff7a2a, 4.5, 18, 1.4);
  l5ThrusterLight.position.set(-5.2, y3 + 1.5, -87.0);
  l5ThrusterGroup.add(l5ThrusterLight);

  buildTarget = prevL5Target;

  // Exterior USCSS Nostromo ship silhouette & detonation fireball in deep space
  nostromoShipGroup = new THREE.Group();
  nostromoShipGroup.position.set(-16, y3 + 7.5, -87.0);
  nostromoShipGroup.scale.setScalar(1.45);
  addObj(nostromoShipGroup);
  const nHullMat = new THREE.MeshStandardMaterial({ color: 0x6b7684, metalness: 0.65, roughness: 0.38, emissive: 0x161d28, emissiveIntensity: 0.65 });
  const nTowerMat = new THREE.MeshStandardMaterial({ color: 0x8a96a6, metalness: 0.55, roughness: 0.42, emissive: 0x1c2430, emissiveIntensity: 0.6 });
  const nEngMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xff9a3a, emissiveIntensity: 2.0 });
  const nWinMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffe29a, emissiveIntensity: 1.5 });
  const nBeaconMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x4ef0ff, emissiveIntensity: 1.8 });
  const nMainHull = new THREE.Mesh(new THREE.BoxGeometry(22.0, 4.2, 11.0), nHullMat);
  const nBridgeTower = new THREE.Mesh(new THREE.BoxGeometry(6.5, 4.6, 5.2), nTowerMat);
  nBridgeTower.position.set(4.5, 4.2, 0);
  const nMast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 4.5, 8), nTowerMat);
  nMast.position.set(4.5, 8.2, 0);
  const nDeckStrip = new THREE.Mesh(new THREE.BoxGeometry(16.0, 0.35, 11.15), nWinMat);
  nDeckStrip.position.set(-1.0, 0.4, 0);
  const nBridgeWin = new THREE.Mesh(new THREE.BoxGeometry(6.65, 0.6, 3.8), nWinMat);
  nBridgeWin.position.set(4.5, 5.1, 0);
  const nProngL = new THREE.Mesh(new THREE.BoxGeometry(11.0, 2.2, 2.8), nHullMat);
  nProngL.position.set(-14.5, -0.4, -3.4);
  const nProngR = new THREE.Mesh(new THREE.BoxGeometry(11.0, 2.2, 2.8), nHullMat);
  nProngR.position.set(-14.5, -0.4, 3.4);
  const nTipL = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 6), nBeaconMat);
  nTipL.position.set(-20.1, -0.4, -3.4);
  const nTipR = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 6), nBeaconMat);
  nTipR.position.set(-20.1, -0.4, 3.4);
  nostromoShipGroup.add(nMainHull, nBridgeTower, nMast, nDeckStrip, nBridgeWin, nProngL, nProngR, nTipL, nTipR);
  for (const ez of [-3.2, 0, 3.2]) {
    const eng = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.3, 1.6, 12), nEngMat);
    eng.rotation.z = Math.PI / 2;
    eng.position.set(11.2, 0, ez);
    nostromoShipGroup.add(eng);
  }
  const nShipLight = new THREE.PointLight(0xd8ecff, 6.0, 120, 1.0);
  nShipLight.position.set(18, 12, 16);
  nostromoShipGroup.add(nShipLight);

  nostromoBoomGroup = new THREE.Group();
  nostromoBoomGroup.position.set(-16, y3 + 7.5, -87.0);
  nostromoBoomGroup.visible = false;
  addObj(nostromoBoomGroup);
  const bCore = new THREE.Mesh(new THREE.SphereGeometry(2.4, 20, 16), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.96 }));
  const bMid = new THREE.Mesh(new THREE.SphereGeometry(3.6, 20, 16), new THREE.MeshBasicMaterial({ color: 0xff8a1a, transparent: true, opacity: 0.78 }));
  const bOut = new THREE.Mesh(new THREE.SphereGeometry(4.8, 20, 16), new THREE.MeshBasicMaterial({ color: 0xff3210, transparent: true, opacity: 0.45 }));
  nostromoShockwave = new THREE.Mesh(
    new THREE.RingGeometry(3.5, 5.2, 36),
    new THREE.MeshBasicMaterial({ color: 0xffd27a, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
  );
  nostromoShockwave.rotation.y = Math.PI / 2;
  nostromoBoomLight = new THREE.PointLight(0xff9a3a, 0, 240, 1.0);
  nostromoBoomGroup.add(bCore, bMid, bOut, nostromoShockwave, nostromoBoomLight);
}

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
  if (state === 'dying' || state === 'dead') return;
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
  if (len > 0 && !inSurvVent) {
    stepT -= dt;
    if (stepT <= 0) {
      stepT = keys.ShiftLeft || keys.ShiftRight ? 0.32 : 0.46;
      footstep();
    }
  }
}

function pickTarget() {
  if (level5Active && !params.has('selftest') && (
    (l5Step === 'flight' && l5FlightT < 4.5) ||
    (l5Step === 'postboom' && l5PostBoomT < 2.8) ||
    (l5Step === 'blown' && l5BlowT < 3.2) ||
    (l5Step === 'launching' && l5LaunchT < 3.6)
  )) return null;
  applyCameraOrientation();
  camera.position.copy(player.pos);
  camera.updateMatrixWorld(true);
  const dir = new THREE.Vector3();
  camera.getWorldDirection(dir);
  raycaster.set(camera.position, dir);
  raycaster.far = 2.75;
  const hits = raycaster.intersectObjects(interactables, false);
  const inBayCage = bayCraftGateOpen && bayCraftGateLift >= 0.85 && player.pos.x < -2.05 && player.pos.z > -7.8 && player.pos.z < -4.6;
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
    if (ud.kind === 'opdoor') return { type: 'opdoor' };
    if (ud.kind === 'messDoor') return { type: 'messDoor' };
    if (ud.kind === 'bridgeDoor') return { type: 'bridgeDoor' };
    if (ud.kind === 'cargoDoor') return { type: 'cargoDoor' };
    if (ud.kind === 'messKeycard') return { type: 'messKeycard' };
    if (ud.kind === 'ashDoor') return { type: 'ashDoor' };
    if (ud.kind === 'ashAlive') {
      if (ashSceneState === 'idle' && ashAliveGroup && ashAliveGroup.visible) return { type: 'ashAlive' };
      continue;
    }
    if (ud.kind === 'ashHead') return { type: 'ashHead' };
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
    if (ud.kind === 'survCard1') return { type: 'survCard1' };
    if (ud.kind === 'survCard2') return { type: 'survCard2' };
    if (ud.kind === 'survData') return { type: 'survData' };
    if (ud.kind === 'survLockdown') return { type: 'survLockdown' };
    if (ud.kind === 'survGen') return { type: 'survGen' };
    if (ud.kind === 'survElev') return { type: 'survElev' };
    if (ud.kind === 'survLocker1') return { type: 'survLocker1' };
    if (ud.kind === 'survLocker2') return { type: 'survLocker2' };
    if (ud.kind === 'survLocker3') return { type: 'survLocker3' };
    if (ud.kind === 'survVent1' || ud.kind === 'survVent2' || ud.kind === 'survVent3' || ud.kind === 'survVent4') return { type: ud.kind };
    if (ud.kind === 'survStun') return { type: 'survStun' };
    if (ud.kind === 'survEmptyJoeCase') return { type: 'survEmptyJoeCase' };
    if (ud.kind === 'l1InfirmaryDoor') return { type: 'l1InfirmaryDoor' };
    if (ud.kind === 'l1InfirmaryScanner') return { type: 'l1InfirmaryScanner' };
    if (ud.kind === 'l1InfirmaryFacehugger') return { type: 'l1InfirmaryFacehugger' };
    if (ud.kind === 'l1InfirmaryDallas') return { type: 'l1InfirmaryDallas' };
    if (ud.kind === 'l1InfirmaryAsh') return { type: 'l1InfirmaryAsh' };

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
    if (ud.kind === 'lvOuterDoor') return { type: 'lvOuterDoor' };
    if (ud.kind === 'jonesyCarrier') return { type: 'jonesyCarrier' };
    if (ud.kind === 'powerLoader') return { type: 'powerLoader' };
    if (ud.kind === 'bayBench') { if (!inBayCage) continue; return { type: 'bayBench' }; }
    if (ud.kind === 'bayGateKeypad') return { type: 'bayGateKeypad' };
    if (ud.kind === 'hatch') return { type: 'hatch', door: ud.door };
  }
  let best = null;
  let bestDot = 0.42;
  for (const door of doors) {
    const to = new THREE.Vector3(door.side * HALL_HALF_W - camera.position.x, 0, door.z - camera.position.z);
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
    playScreamFirst();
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
    const needCells = Math.max(0, Math.ceil((NEED_SCORE - score) / POINTS));
    toast('SEALED   NEED ' + needCells + (needCells === 1 ? ' MORE CELL' : ' MORE CELLS'));
    return;
  }
  exitTarget = 1;
  if (parkerChaseState === 'idle') {
    parkerChaseState = 'chasing';
    parkerChaseT = 0;
    parkerStepT = 0;
    if (parkerGroup) parkerGroup.visible = false;
    if (parkerAliveGroup) {
      parkerAliveGroup.visible = true;
      parkerAliveGroup.position.set(1.6, 0, -7.8);
    }
    if (cargoLambertGroup) {
      cargoLambertGroup.visible = true;
      cargoLambertGroup.position.set(2.05, 0, -6.4);
      cargoLambertGroup.rotation.set(0, yawForForward(new THREE.Vector3(-2.05, 0, 0.55)), 0);
    }
    if (alien) {
      alien.root.visible = true;
      alien.root.position.set(0, 4.4, -11.5);
      alien.root.rotation.set(0, 0, 0);
    }
  }
  hydraulic();
  playDoorSound();
  toast(parkerChaseState === 'chasing' ? 'CARGO BAY — ALIEN HUNTING PARKER!' : 'AIRLOCK OPEN');
}

function tryInteract() {
  if (state !== 'play') return;
  const target = pickTarget();
  if (!target) { if (inPowerLoader) exitPowerLoader(); return; }
  if (target.type === 'exit') requestExit();
  else if (target.type === 'opdoor') {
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
        messSceneState = 'playing';
        messSceneT = 0;
        toast('MESS HALL — JOIN THE CREW AT THE TABLE');
      }
      hydraulic();
      playDoorSound();
      toast('MESS HALL');
    }
  } else if (target.type === 'cargoDoor') {
    if (!bridgeVisited) {
      deny();
      toast('CARGO BAY LOCKED — VISIT NOSTROMO BRIDGE FIRST');
    } else if (!ashVisited || !ashInterrogated) {
      deny();
      toast(!ashVisited ? 'CARGO BAY LOCKED — VISIT SCIENCE LAB FIRST' : 'CARGO BAY LOCKED — ACTIVATE ASH\'S HEAD IN SCIENCE LAB FIRST');
    } else if (!cargoDoorOpen) {
      cargoDoorOpen = true;
      hydraulic();
      playDoorSound();
      if (parkerChaseState === 'idle') {
        parkerChaseState = 'chasing';
        parkerChaseT = 0;
        parkerStepT = 0;
        if (parkerGroup) parkerGroup.visible = false;
        if (parkerAliveGroup) { parkerAliveGroup.visible = true; parkerAliveGroup.position.set(1.6, 0, -7.8); }
        if (cargoLambertGroup) {
          cargoLambertGroup.visible = true;
          cargoLambertGroup.position.set(2.05, 0, -6.4);
          cargoLambertGroup.rotation.set(0, yawForForward(new THREE.Vector3(-2.05, 0, 0.55)), 0);
        }
        if (alien) { alien.root.visible = true; alien.root.position.set(0, 4.4, -11.5); alien.root.rotation.set(0, 0, 0); }
      }
      toast('CARGO BAY — ALIEN HUNTING PARKER!');
    }
  } else if (target.type === 'bridgeDoor') {
    if (!bridgeDoorOpen) {
      bridgeDoorOpen = true;
      playCrowdChatter();
      if (bridgeSceneState === 'idle') {
        bridgeSceneState = 'playing';
        bridgeSceneT = 0;
        toast('BRIDGE — CREW AT NAVIGATION TABLE');
      }
      hydraulic();
      playDoorSound();
      toast('NOSTROMO BRIDGE');
    }
  } else if (target.type === 'messKeycard') {
    pickupMessKeycard();
  } else if (target.type === 'ashDoor') {
    if (!bridgeVisited) {
      deny();
      toast('SCIENCE LAB LOCKED — VISIT NOSTROMO BRIDGE FIRST');
    } else if (!ashDoorOpen) {
      ashDoorOpen = true;
      hydraulic();
      playDoorSound();
      toast('SCIENCE LAB — STEP INSIDE');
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
      brettSceneState = 'playing';
      brettSceneT = 0;
      brettCamStart.copy(player.pos);
      brettYaw0 = yaw;
      brettPitch0 = pitch;
      playXenoBackstage();
      toast('BRETT: "Right. Coolant\'s leaking again — watch the steam."');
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
      toast('MAIN SHUTTLE BAY OPEN — BOARD THE NARCISSUS!');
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
  } else if (target.type === 'survCard1' || target.type === 'survCard2') {
    pickupSurvCard(target.type === 'survCard1' ? 1 : 2);
  } else if (target.type === 'survData') {
    interactSurvData();
  } else if (target.type === 'survLockdown') {
    interactSurvLockdown();
  } else if (target.type === 'survGen') {
    interactSurvGenerator();
  } else if (target.type === 'survElev') {
    interactSurvElevator();
  } else if (target.type === 'survLocker1' || target.type === 'survLocker2' || target.type === 'survLocker3') {
    interactSurvLocker(target.type === 'survLocker1' ? 1 : (target.type === 'survLocker2' ? 2 : 3));
  } else if (target.type === 'survVent1' || target.type === 'survVent2' || target.type === 'survVent3' || target.type === 'survVent4') {
    interactSurvVent(Number(target.type.slice(-1)));
  } else if (target.type === 'survStun') {
    pickupSurvStun();
  } else if (target.type === 'survEmptyJoeCase') {
    interactSurvEmptyJoeCase();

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
    } else if (!lvInnerDoorOpen) {
      lvInnerDoorOpen = true;
      if (lvState === 'locked' || lvState === 'unlocked') lvState = 'in_airlock';
      hydraulic();
      playDoorSound();
      toast('MAIN AIRLOCK — PUT ON YOUR PRESSURE SUIT');
    }
  } else if (target.type === 'lvSuitRack') {
    if (!lvSuited) {
      lvSuited = true;
      if (lvState === 'in_airlock' || lvState === 'unlocked') lvState = 'suited';
      playSharpButton();
      toast('PRESSURE SUIT SEALED — CYCLE AIRLOCK CONSOLE');
    } else {
      toast('WEYLAND-YUTANI PRESSURE SUIT SEALED');
    }
  } else if (target.type === 'lvConsole') {
    if (!lvSuited) {
      deny();
      toast('PUT ON YOUR PRESSURE SUIT AT THE SUIT RACK FIRST');
    } else if (lvState === 'suited') {
      lvState = 'cycling';
      lvT = 0;
      lvInnerDoorOpen = false;
      hydraulic();
      noiseBurst(0.18, 0.32, 95);
      toast('INNER BULKHEAD SEALED — DEPRESSURIZING CHAMBER...');
    } else {
      toast('AIRLOCK CYCLING COMPLETE');
    }
  } else if (target.type === 'lvOuterDoor') {
    if (lvState === 'return_walk') {
      if (lvDallas && lvDallas.grp.position.x <= 18.5 && lvLambert && lvLambert.grp.position.x <= 18.5) {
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
    playScreamFirst();
    playAlienMix(true);
    toast('IT CAUGHT YOU');
  }
  return true;
}

function poseScriptedDeath(dt) {
  const scripted = (shot === 'alien' && !!alienDoor) || shot === 'death';
  const live = state === 'dying' || state === 'dead';
  if (!scripted && !live) return false;
  if (state === 'dying') {
    deathT += dt;
    if (!fellSnd && deathT >= DEATH_DROP_B) {
      fellSnd = true;
      noiseBurst(0.24, 0.32, 80);
      blip(42, 0.35, 'sine', 0.14);
    }
    if (!draggedSnd && deathT >= DEATH_DRAG_A) {
      draggedSnd = true;
      noiseBurst(0.55, 0.14, 180);
      playZombieDrag();
    }
    if (deathT >= DEATH_DRAG_B && zombieSnd && !zombieSnd.paused) stopClip(zombieSnd);
    if (!alienMixPlayed && deathT >= DEATH_STARE_A) playAlienMix();
    if (!finalScreamPlayed && deathT >= DEATH_CHOMP_A) playFinalScream();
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
  playScreamFirst();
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

    const liftedY = lerp(from.y, survBaseY + 1.66, lift) + Math.sin(t * 15) * 0.014 * lift;
    player.pos.set(from.x, liftedY, from.z);

    const standDist = lerp(1.28, 1.12, lift) - (chomp.active ? chomp.near * 0.10 : 0);
    const targetAlienPos = new THREE.Vector3(
      (from.x - worldOffX) + nx * standDist,
      survBaseY + 0.1 * lift,
      from.z + nz * standDist
    );
    const feet = recaptureAlienPos.clone().lerp(targetAlienPos, grab);
    rig.root.position.copy(feet);
    rig.root.rotation.order = 'YXZ';
    const faceYou = yawForForward(new THREE.Vector3(-nx, 0, -nz));
    rig.root.rotation.y = lerpAngle(rig.root.rotation.y, faceYou, Math.max(grab, 0.25));
    rig.root.rotation.x = lerp(0, 0.05, lift);
    rig.root.rotation.z = 0;

    const lookYaw = yawForForward(new THREE.Vector3(nx, 0, nz));
    const lookPitch = Math.atan2((survBaseY + 1.95) - liftedY, Math.max(0.35, standDist));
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
  const chomp = chompPose(t);
  const droolEl = document.getElementById('drool');
  const droolOn = chomp.active || t >= DEATH_OPEN_A;
  droolEl.style.opacity = droolOn ? String(chomp.active ? 0.55 + chomp.near * 0.4 : smooth(t, DEATH_OPEN_A, DEATH_OPEN_B) * 0.5) : '0';
  const streaks = droolEl.children;
  const dripProgress = chomp.active ? clamp((t - DEATH_CHOMP_A) / (DEATH_CHOMP_B - DEATH_CHOMP_A), 0, 1) : 0;
  for (let i = 0; i < streaks.length; i++) {
    const appear = chomp.active ? (chomp.landed >= Math.floor(i * 0.4)) : (t >= DEATH_OPEN_A + (i % 4) * 0.2);
    streaks[i].style.opacity = appear ? String(0.55 + (i % 3) * 0.15) : '0';
    const slide = dripProgress * (24 + (i % 4) * 18);
    streaks[i].style.transform = 'translateY(' + slide.toFixed(1) + 'px)';
  }
  const blood = document.getElementById('blood');
  blood.style.opacity = chomp.active ? String(0.35 + chomp.near * 0.65) : '0';
  const drops = blood.children;
  for (let i = 0; i < drops.length; i++) {
    const show = chomp.landed > i * 0.5;
    drops[i].style.opacity = show ? String(0.45 + chomp.near * 0.55) : '0';
  }
  const pulse = chomp.active ? chomp.snap * (0.28 + 0.6 * chomp.near) : 0;
  const finale = Math.max(0, 1 - Math.abs(t - DEATH_CHOMP_B) * 1.5);
  document.getElementById('redflash').style.opacity = String(Math.max(pulse, finale));
  document.getElementById('blackout').style.opacity = String(clamp((t - DEATH_CHOMP_B) / 0.7, 0, 1));
  biteShake = chomp.active ? chomp.snap * (0.006 + 0.014 * chomp.near) : 0;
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

function updateHud() {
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
  exitEl.textContent = survivorActive ? ('THE BASEMENT // ' + formatSurvTime(survTime)) : (inShuttle ? 'NARCISSUS SHUTTLE' : (level5Active ? 'SHUTTLE BAY' : (inEvaSpacewalk ? 'EVA SPACEWALK' : (inSubwayCar ? 'SUBWAY CAR' : (level4Active ? 'MU-TH-UR 6000' : (level3Active ? 'SUBWAY STATION' : (state === 'elevator2' ? 'ELEVATOR' : (inTunnel ? 'ESCAPE TUNNEL' : (inEngineRoom ? 'ENGINE ROOM' : (inBridge ? 'BRIDGE' : (inMessHall ? 'MESS HALL' : (inScienceLab ? 'SCIENCE LAB' : (upperActive ? 'UPPER DECK' : (state === 'elevator' ? 'ELEVATOR' : (bayActive ? 'CARGO BAY' : (inLvSurface ? 'LV-426 SURFACE' : (inMainAirlock ? 'MAIN AIRLOCK' : (inCryoBay ? 'HYPERSLEEP BAY' : (exitLift > 0.9 ? 'AIRLOCK OPEN' : (ready ? 'AIRLOCK READY' : 'AIRLOCK SEALED'))))))))))))))))))));
  exitEl.classList.toggle('ready', survivorActive ? survGenDone : (level5Active || level4Active || level3Active || upperActive || state === 'elevator' || state === 'elevator2' || (!bayActive && (ready || exitLift > 0.9))));
  const need = document.getElementById('need');
  if (survivorActive) {
    const floorTxt = survInVent ? 'AIR VENTS' : ((player.pos.y - survEyeCur >= 1.8) ? 'UPPER FLOOR' : 'LOWER FLOOR');
    const mainObj = !survStarted ? 'Leave Ready Room (clock starts on exit)' : (survGenDone ? 'POWER RESTORED — Reach Central Elevator!' : (survGenProgress > 0 ? 'Cranking Generator ' + Math.round(survGenProgress * 100) + '%...' : 'Find & start Upper Floor Generator'));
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
  else if (level4Active && !l4MuthurOverridden) need.textContent = 'Access MU-TH-UR 6000 to override Special Order 937';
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
  else if (inScienceLab) need.textContent = !ashVisited ? 'Science Lab — Confront Ash at the counter (E)' : (!ashInterrogated ? 'Science Lab — Interrogate Ash\'s head on the counter (E)' : 'Ash: "You can\'t beat it" — Get to MU-TH-UR 6000 (Cargo Bay)');
  else if (upperActive) need.textContent = brettSceneState === 'idle' ? 'Enter Engine Room & inspect Brett to unlock the Exit' : 'Exit unlocked — head to the EXIT hatch!';
  else if (state === 'elevator') need.textContent = 'Ascending to Upper Deck...';
  else if (parkerChaseState === 'chasing') need.textContent = 'Wait at the airlock — Alien is chasing Parker in the Cargo Bay!';
  else if (bayActive && !baySealed) need.textContent = !parkerInspected ? 'Inspect Parker (E) to search the Maintenance Bay' : (bayCraftT > 0 ? 'WELDING FLAMETHROWER... ' + Math.round((bayCraftT / 1.2) * 100) + '%' : (!bayFlameBuilt ? 'CRAFT FLAMETHROWER AT WORKBENCH -> (or head to elevator)' : 'Flamethrower ready — Sprint (Shift) to the Elevator!'));
  else if (bayActive) need.textContent = 'Sprint (Shift) to the Elevator';
  else if (exitLift > 0.9) {
    if (!bridgeVisited) need.textContent = inBridge ? 'Nostromo Bridge — Watch the ambush' : 'Proceed East to the Nostromo Bridge (E)';
    else if (inBridge && !dallasInspected) need.textContent = 'Inspect Captain Dallas in his chair (E)';
    else if (!ashVisited) need.textContent = 'Science Lab unlocked — Head West to Ash\'s Lab (E)';
    else if (!ashInterrogated) need.textContent = 'Science Lab — Interrogate Ash\'s head on the counter (E)';
    else if (!cargoDoorOpen) need.textContent = 'Get to MU-TH-UR 6000 — Open Cargo Bay Airlock (E)';
    else need.textContent = 'Get to MU-TH-UR 6000 — Enter Cargo Bay Airlock';
  }
  else if (ready) need.textContent = 'Open the airlock at the end of the hall';
  else if (inLvSurface || inMainAirlock || (inCryoBay && cryoComputerInspected && !lvEvaDone)) {
    if (!lvInnerDoorOpen && !lvEvaDone) need.textContent = 'Proceed East to the Main Airlock (E)';
    else if (!lvSuited) need.textContent = 'Main Airlock — Put on Pressure Suit at the Suit Rack (E)';
    else if (lvState === 'suited') need.textContent = 'Main Airlock — Cycle the Airlock Console (E)';
    else if (lvState === 'cycling') need.textContent = lvT < 1.1 ? 'Main Airlock — Inner bulkhead sealed, depressurizing...' : (lvT < 3.0 ? 'Main Airlock — Venting atmosphere & unlocking outer hatch...' : 'Main Airlock — Outer hatch opening, lowering ramp to LV-426...');
    else if (lvState === 'eva_walk') need.textContent = 'LV-426 — Follow Dallas, Kane & Lambert to the Egg Pit';
    else if (lvState === 'egg_scene') need.textContent = 'LV-426 — Kane is inspecting an Ovomorph egg...';
    else if (lvState === 'return_walk') need.textContent = 'Kane is down! Return to the Nostromo Main Airlock';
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
      items.push('CARDS ' + survCards + '/2');
      if (survDataDeleted) items.push('DATA WIPED');
      if (survStairLocked) items.push('STAIRS LOCKED');
      if (hasSurvTracker) items.push(survTrackerOut ? '► TRACKER ON [M/TAB]' : 'TRACKER [M/TAB]');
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
    else if (!ashVisited) prompt.textContent = 'LOCKED  —  VISIT SCIENCE LAB FIRST';
    else if (!ashInterrogated) prompt.textContent = 'LOCKED  —  ACTIVATE ASH\'S HEAD IN SCIENCE LAB FIRST';
    else prompt.textContent = 'E  —  OPEN CARGO BAY';
  } else if (target.type === 'bridgeDoor') {
    prompt.textContent = bridgeDoorOpen ? '' : 'E  —  OPEN BRIDGE';
  } else if (target.type === 'ashDoor') {
    prompt.textContent = ashDoorOpen ? '' : (bridgeVisited ? 'E  —  OPEN SCIENCE LAB' : 'LOCKED  —  VISIT NOSTROMO BRIDGE FIRST');
  } else if (target.type === 'ashAlive') {
    prompt.textContent = ashSceneState === 'idle' ? 'E  —  INSPECT ASH' : '';
  } else if (target.type === 'ashHead') {
    prompt.textContent = ashInterrogated ? 'ASH: "YOU HAVE MY SYMPATHIES."' : 'E  —  INTERROGATE ASH';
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
    prompt.textContent = l4BayDoorOpen ? '' : 'E  —  OPEN MAIN SHUTTLE BAY';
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
  } else if (target.type === 'survCard1' || target.type === 'survCard2') {
    prompt.textContent = 'E  —  PICK UP CREW ID CARD';
  } else if (target.type === 'survData') {
    prompt.textContent = survDataDeleted ? 'SYSTEM DATA WIPED (+7000)' : 'E  —  DELETE SYSTEM DATA';
  } else if (target.type === 'survLockdown') {
    prompt.textContent = survStairLocked ? 'STAIRWELL LOCKED DOWN' : (survStairCountdown > 0 ? 'LOCKING IN ' + Math.ceil(survStairCountdown) + 'S...' : 'E  —  LOCK DOWN STAIRWELL');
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
  } else if (target.type === 'survVent1' || target.type === 'survVent2' || target.type === 'survVent3' || target.type === 'survVent4') {
    prompt.textContent = survInVent ? 'E  —  EXIT VENT' : 'E  —  ENTER VENT';
  } else if (target.type === 'survStun') {
    prompt.textContent = hasStunBaton ? '' : 'E  —  PICK UP STUN BATON (QUIET · 4 CHARGES)';
  } else if (target.type === 'survEmptyJoeCase') {
    prompt.textContent = 'E  —  INSPECT EMPTY WORKING JOE CASE';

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
    else if (lvState === 'suited') prompt.textContent = 'E  —  CYCLE AIRLOCK & LOWER RAMP';
    else prompt.textContent = 'AIRLOCK CYCLED';
  } else if (target.type === 'lvOuterDoor') {
    prompt.textContent = lvState === 'return_walk' ? 'E  —  REQUEST QUARANTINE ENTRY' : '';
  } else if (target.type === 'jonesyCarrier') {
    prompt.textContent = 'E  —  INSPECT JONESY CARRIER';
  } else if (target.type === 'powerLoader') {
    prompt.textContent = 'E  —  ENTER P-5000 POWER LOADER';
  } else if (target.type === 'bayGateKeypad') {
    prompt.textContent = bayCraftGateOpen ? 'GATE OPEN' : (!parkerInspected ? 'INSPECT PARKER FIRST' : 'E  —  UNLOCK WORKBENCH GATE');
  } else if (target.type === 'bayBench') {
    if (!parkerInspected) prompt.textContent = 'INSPECT PARKER FIRST';
    else if (bayCraftT > 0) prompt.textContent = 'WELDING FLAMETHROWER...';
    else if (bayFlameBuilt) prompt.textContent = 'FLAMETHROWER BUILT';
    else prompt.textContent = 'E  —  CRAFT FLAMETHROWER (' + ((bayTorchGot ? 1 : 0) + (bayFuelGot ? 1 : 0)) + '/2 PARTS)';
  } else if (target.type === 'exit') {
    if (exitLift > 0.9) prompt.textContent = 'WALK THROUGH';
    else if (ready) prompt.textContent = 'E  —  OPEN AIRLOCK';
    else prompt.textContent = 'SEALED  —  ' + cells + '/3 CELLS';
  } else if (target.door.opened) {
    prompt.textContent = target.door.alien ? '' : 'HATCH ' + target.door.label + '  CLEAR';
  } else {
    prompt.textContent = 'E  —  OPEN HATCH ' + target.door.label;
  }
}

function updateToast() {
  if (performance.now() > toastUntil) document.getElementById('toast').classList.remove('on');
}

function toast(text) {
  const el = document.getElementById('toast');
  el.textContent = text;
  el.classList.add('on');
  toastUntil = performance.now() + 1700;
}

function menuDrift(dt) {
  yaw = Math.sin(performance.now() * 0.00015) * 0.35;
  pitch = -0.06;
}

function finishDeath() {
  if (state === 'dead') return;
  dismissFinalReport();
  if (survivorActive) { finishSurvivorDeath(); return; }

  state = 'dead';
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
  document.getElementById('end-kicker').textContent = level5Active ? 'LEVEL 5 — NARCISSUS' : (level3Active ? 'LEVEL 3' : (upperActive ? 'UPPER DECK' : ('HATCH ' + alienDoor.label)));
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
  if (lvlBtn) {
    lvlBtn.style.display = 'inline-block';
    lvlBtn.textContent = 'RESTART LEVEL 3';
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
    if (l2JonesyGroup) { l2JonesyGroup.visible = true; l2JonesyGroup.position.set(L5_BAY_SHIFT_X - 3.8, LEVEL3_Y, -87.0); }
    if (l5Carrier && l5Carrier.userData.catGroup) l5Carrier.userData.catGroup.visible = false;
    level5Active = true;
    l5Step = 'bay';
    l5ShuttleOffsetX = L5_BAY_SHIFT_X;
    if (narcissusGroup) { narcissusGroup.position.set(L5_BAY_SHIFT_X, 0, 0); narcissusGroup.rotation.y = 0; }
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
    if (l5LockerDoorMesh) l5LockerDoorMesh.position.set(0.0, LEVEL3_Y + 1.17, -89.8 - 0.05);
    if (l5ConsoleScreen && l5ConsoleReadyTex) {
      l5ConsoleScreen.material.emissiveMap = l5ConsoleReadyTex;
      l5ConsoleScreen.material.needsUpdate = true;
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
    player.pos.set(-2.5, LEVEL3_Y + EYE, -87.0);
    yaw = yawForForward(new THREE.Vector3(1, 0, 0));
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
    if (engAlien) { engAlien.root.visible = false; engAlien.root.position.set(2.05, ELEV_RISE + 5.6, -8.45); engAlien.root.rotation.set(0, 0, 0); }
    if (brettFloorBlood) brettFloorBlood.visible = false;
    for (const d of brettBloodDrips) { d.mesh.visible = false; d.topY = ELEV_RISE + 1.55; }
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
    if (cryoCrtStandbyTex) for (const m of cryoCrtMats) { m.emissiveMap = cryoCrtStandbyTex; m.needsUpdate = true; }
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
    if (dallasGroup) dallasGroup.visible = false;
    if (bridgeDallasSitGroup) { bridgeDallasSitGroup.visible = true; bridgeDallasSitGroup.position.set(12.75, -0.34, 2.5); bridgeDallasSitGroup.rotation.set(0, -Math.PI / 2, 0); }
    if (bridgeDallasChair) bridgeDallasChair.rotation.y = -Math.PI / 2;
    if (bridgeLambertChair) bridgeLambertChair.rotation.y = Math.PI / 2;
    if (bridgeParkerChair) bridgeParkerChair.rotation.y = 0;
    if (bridgeBrettChair) bridgeBrettChair.rotation.y = 0.22;
    const brResetCrew = [
      [bridgeLambertGroup, 9.15, -0.34, 2.5, Math.PI / 2, bridgeLamLegL, bridgeLamLegR, bridgeLamArmL, bridgeLamArmR],
      [bridgeParkerGroup, 10.95, -0.34, 0.7, 0, bridgeParkerLegL, bridgeParkerLegR, bridgeParkerArmL, bridgeParkerArmR],
      [bridgeBrettGroup, 8.4, -0.34, 5.4, 0.22, bridgeBrettLegL, bridgeBrettLegR, bridgeBrettArmL, bridgeBrettArmR]
    ];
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
      ashCrtScreen.material.emissiveMap = ashCrtStandbyTex;
      ashCrtScreen.material.needsUpdate = true;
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

function updateParkerChase(dt) {
  if (parkerChaseState !== 'chasing') return;
  parkerChaseT += dt;
  const t = parkerChaseT;
  const wps = [
    [1.4, -7.2],
    [-1.8, -8.2],
    [-1.2, -10.2],
    [1.8, -8.6],
    [0.9, -6.5],
    [0.0, -5.85]
  ];
  function samplePath(u) {
    const cu = clamp(u, 0, 1) * (wps.length - 1);
    const i = Math.min(wps.length - 2, Math.floor(cu));
    const f = cu - i;
    return [lerp(wps[i][0], wps[i + 1][0], f), lerp(wps[i][1], wps[i + 1][1], f)];
  }
  if (t < 4.0) {
    const u = t / 4.0;
    const [px, pz] = samplePath(u);
    const [nx, nz] = samplePath(Math.min(1, u + 0.02));
    if (parkerAliveGroup) {
      parkerAliveGroup.visible = true;
      parkerAliveGroup.position.set(px, 0, pz);
      parkerAliveGroup.rotation.x = 0;
      const dx = nx - px, dz = nz - pz;
      if (Math.hypot(dx, dz) > 0.001) parkerAliveGroup.rotation.y = yawForForward(new THREE.Vector3(dx, 0, dz));
      const sw = Math.sin(t * 16) * 0.72;
      if (parkerLegL) parkerLegL.rotation.x = sw;
      if (parkerLegR) parkerLegR.rotation.x = -sw;
      if (parkerArmL) parkerArmL.rotation.x = -sw * 0.85;
      if (parkerArmR) parkerArmR.rotation.x = sw * 0.85;
    }
    if (alien) {
      alien.root.visible = true;
      if (t < 0.45) {
        const du = smooth(t, 0, 0.45);
        alien.root.position.set(0, lerp(4.4, 0, du * du), -10.5);
        if (t >= 0.42 && t - dt < 0.42) { noiseBurst(0.24, 0.35, 90); playAlienMix(true); }
      } else {
        const au = Math.max(0, (t - 0.45) / 3.55 - 0.12);
        const [ax, az] = samplePath(au);
        alien.root.position.set(ax, Math.abs(Math.sin(t * 10)) * 0.05, az);
        const adx = px - ax, adz = pz - az;
        if (Math.hypot(adx, adz) > 0.001) alien.root.rotation.y = yawForForward(new THREE.Vector3(adx, 0, adz));
        alien.jaw.rotation.x = -0.35 - Math.abs(Math.sin(t * 14)) * 0.3;
        parkerStepT -= dt;
        if (parkerStepT <= 0) { parkerStepT = 0.36; playGiantFootsteps(alien.root.position); }
      }
    }
    if (t >= 3.65 && t - dt < 3.65) playManScream();
  } else if (t < 5.2) {
    if (t - dt < 4.0) {
      noiseBurst(0.32, 0.45, 70);
      playAlienMix(true);
      startLockerBreathing();
    }
    if (t < 4.35) {
      if (parkerAliveGroup) {
        parkerAliveGroup.position.set(0.0, 0, -5.85);
        parkerAliveGroup.rotation.x = -smooth(t, 4.0, 4.35) * (Math.PI / 2);
      }
    } else {
      if (parkerAliveGroup) parkerAliveGroup.visible = false;
      if (parkerGroup) parkerGroup.visible = true;
    }
    if (alien) {
      const lu = smooth(t, 4.0, 4.4);
      alien.root.position.set(lerp(alien.root.position.x, 0.0, lu), 0, lerp(alien.root.position.z, -5.85, lu));
      alien.root.rotation.y = yawForForward(new THREE.Vector3(0, 0, 1));
      alien.jaw.rotation.x = -0.55;
    }
  } else if (t < 6.2) {
    const ju = smooth(t, 5.2, 6.2);
    if (alien) {
      const jx = 0.0;
      const jz = lerp(-5.85, -11.5, ju);
      const jy = ju * 4.6 + Math.sin(ju * Math.PI) * 1.1;
      alien.root.position.set(jx, jy, jz);
      alien.root.rotation.y = yawForForward(new THREE.Vector3(0, 0, -1));
    }
  } else {
    if (alien) alien.root.visible = false;
    if (parkerAliveGroup) parkerAliveGroup.visible = false;
    if (parkerGroup) parkerGroup.visible = true;
    stopClip(lockerBreathingSnd);
    parkerChaseState = 'done';
    lambertChaseState = 'running';
    lambertChaseT = 0;
    if (cargoLambertGroup) {
      cargoLambertGroup.visible = true;
      cargoLambertGroup.position.set(2.05, 0, -6.4);
      cargoLambertGroup.rotation.set(0, yawForForward(new THREE.Vector3(-2.05, 0, 0.55)), 0);
    }
    noiseBurst(0.2, 0.25, 110);
    playScreamFirst();
    toast('LAMBERT: "PARKER!! NO!!"');
  }
}

function updateLambertChase(dt) {
  if (lambertChaseState !== 'running') return;
  lambertChaseT += dt;
  const t = lambertChaseT + 1.4;
  if (t < 2.6) {
    if (cargoLambertGroup) {
      cargoLambertGroup.visible = true;
      cargoLambertGroup.position.set(2.05, 0, -6.4);
      cargoLambertGroup.rotation.set(0, yawForForward(new THREE.Vector3(-2.05, 0, 0.55)), 0);
      if (cargoLambertLegL) cargoLambertLegL.rotation.x = 0;
      if (cargoLambertLegR) cargoLambertLegR.rotation.x = 0;
      if (cargoLambertArmL) cargoLambertArmL.rotation.x = 2.2 + Math.sin(t * 24) * 0.18;
      if (cargoLambertArmR) cargoLambertArmR.rotation.x = 2.2 - Math.sin(t * 24) * 0.18;
    }
  } else if (t < 5.4) {
    const u = (t - 2.6) / 2.8;
    const lWps = [[2.05, -6.4], [0.95, -8.4], [1.38, -10.2], [1.38, -12.3], [0.0, -14.2]];
    const cu = clamp(u, 0, 1) * (lWps.length - 1);
    const i = Math.min(lWps.length - 2, Math.floor(cu));
    const f = cu - i;
    const lx = lerp(lWps[i][0], lWps[i + 1][0], f);
    const lz = lerp(lWps[i][1], lWps[i + 1][1], f);
    const dx = lWps[i + 1][0] - lWps[i][0], dz = lWps[i + 1][1] - lWps[i][1];
    if (cargoLambertGroup) {
      cargoLambertGroup.position.set(lx, Math.abs(Math.sin(t * 16)) * 0.04, lz);
      if (Math.hypot(dx, dz) > 0.001) cargoLambertGroup.rotation.y = yawForForward(new THREE.Vector3(dx, 0, dz));
      const sw = Math.sin(t * 17) * 0.75;
      if (cargoLambertLegL) cargoLambertLegL.rotation.x = sw;
      if (cargoLambertLegR) cargoLambertLegR.rotation.x = -sw;
      if (cargoLambertArmL) cargoLambertArmL.rotation.x = -sw * 0.85;
      if (cargoLambertArmR) cargoLambertArmR.rotation.x = sw * 0.85;
    }
    if (alien) {
      alien.root.visible = t >= 3.0;
      if (t >= 3.0 && t < 3.45) {
        const du = smooth(t, 3.0, 3.45);
        alien.root.position.set(1.55, lerp(4.4, 0, du * du), -9.6);
        if (t >= 3.42 && t - dt < 3.42) { noiseBurst(0.24, 0.35, 90); playAlienMix(true); }
      } else if (t >= 3.45) {
        const au = smooth(t, 3.45, 5.4);
        const aWps = [[1.55, -9.6], [1.45, -11.2], [1.35, -12.5], [0.0, -13.9]];
        const acu = clamp(au, 0, 1) * (aWps.length - 1);
        const ai = Math.min(aWps.length - 2, Math.floor(acu));
        const af = acu - ai;
        const ax = lerp(aWps[ai][0], aWps[ai + 1][0], af);
        const az = lerp(aWps[ai][1], aWps[ai + 1][1], af);
        alien.root.position.set(ax, Math.abs(Math.sin(t * 10)) * 0.05, az);
        alien.root.rotation.y = yawForForward(new THREE.Vector3(lx - ax, 0, lz - az));
        alien.jaw.rotation.x = -0.45 - Math.abs(Math.sin(t * 14)) * 0.25;
        parkerStepT -= dt;
        if (parkerStepT <= 0) { parkerStepT = 0.34; playGiantFootsteps(alien.root.position); }
      }
    }
    if (t >= 5.0 && t - dt < 5.0) playScreamFirst();
  } else if (t < 6.4) {
    if (t - dt < 5.4) {
      noiseBurst(0.32, 0.45, 70);
      playAlienMix(true);
      toast('THE ALIEN GOT LAMBERT!');
    }
    if (t < 5.75) {
      if (cargoLambertGroup) {
        cargoLambertGroup.position.set(0.0, 0, -14.2);
        cargoLambertGroup.rotation.x = -smooth(t, 5.4, 5.75) * (Math.PI / 2);
      }
    } else {
      if (cargoLambertGroup) cargoLambertGroup.visible = false;
      if (cargoLambertDeadGroup) cargoLambertDeadGroup.visible = true;
    }
    if (alien) {
      alien.root.position.set(0.0, 0, -14.0);
      alien.root.rotation.y = yawForForward(new THREE.Vector3(0, 0, -1));
      alien.jaw.rotation.x = -0.6;
    }
  } else if (t < 7.4) {
    const ju = smooth(t, 6.4, 7.4);
    if (alien) {
      alien.root.position.set(0.0, ju * 4.6 + Math.sin(ju * Math.PI) * 1.1, lerp(-14.0, -12.6, ju));
      alien.root.rotation.y = yawForForward(new THREE.Vector3(0, 0, 1));
    }
  } else {
    if (alien) alien.root.visible = false;
    if (cargoLambertGroup) cargoLambertGroup.visible = false;
    if (cargoLambertDeadGroup) cargoLambertDeadGroup.visible = true;
    lambertChaseState = 'done';
    noiseBurst(0.2, 0.25, 110);
    toast('LAMBERT IS DEAD — ENTER THE CARGO BAY');
  }
}

function enterCargoBay() {
  if (bayActive) return;
  bayActive = true;
  if (parkerChaseState !== 'chasing' && parkerGroup) parkerGroup.visible = true;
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
  if (!baySealed && player.pos.z < -10.5) {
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
  if (bayAlienDropped) {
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
        playScreamFirst();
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
  lambertChaseState = 'idle';
  lambertChaseT = 0;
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
  if (bayTorchGroup) bayTorchGroup.visible = true;
  if (bayFuelGroup) bayFuelGroup.visible = true;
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
  if (ashInterrogated) {
    playAshCanYouHearMe();
    toast('ASH: "YOU HAVE MY SYMPATHIES."');
    return;
  }
  ashInterrogated = true;
  if (ashCrtScreen && ashCrtWarnTex) {
    ashCrtScreen.material.emissiveMap = ashCrtWarnTex;
    ashCrtScreen.material.needsUpdate = true;
  }
  playSharpButton();
  playAshCanYouHearMe();
  noiseBurst(0.45, 0.2, 850);
  blip(240, 0.25, 'sawtooth', 0.06);
  toast('ASH: "STEAM THE TUNNEL... EXIT OVERRIDE LOGGED."');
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
  if (l3GenPanelMat && l3GenOffTex) { l3GenPanelMat.emissiveMap = l3GenOffTex; l3GenPanelMat.needsUpdate = true; }
  if (l3GenLight) { l3GenLight.color.setHex(0xff5a22); l3GenLight.intensity = 3.0; }
  if (l3GenBeaconMat) l3GenBeaconMat.emissive.setHex(0xff4a1a);
  setLevel3Power(false);
  l3MaintOpen = false;
  l3HasFuse = false;
  l3FuseReplaced = false;
  if (l3MaintDoor) l3MaintDoor.rotation.y = 0;
  if (l3FusePickup) l3FusePickup.visible = true;
  if (l3FuseBoxScreenMat && l3FuseOkTex) { l3FuseBoxScreenMat.emissiveMap = l3FuseOkTex; l3FuseBoxScreenMat.needsUpdate = true; }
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
    l3ConsoleScreen.material.emissiveMap = l3ConsoleCollisionTex;
    l3ConsoleScreen.material.needsUpdate = true;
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
    l4MuthurScreen.material.emissiveMap = l4MuthurLockTex;
    l4MuthurScreen.material.needsUpdate = true;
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
  l5ShuttleOffsetX = L5_BAY_SHIFT_X;
  if (l5Carrier && l5Carrier.userData.catGroup) l5Carrier.userData.catGroup.visible = false;
  if (narcissusGroup) { narcissusGroup.position.set(L5_BAY_SHIFT_X, 0, 0); narcissusGroup.rotation.y = 0; }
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
  if (l5LockerDoorMesh) l5LockerDoorMesh.position.set(0.0, LEVEL3_Y + 1.17, -89.8 - 0.05);
  if (l5ConsoleScreen && l5ConsoleReadyTex) {
    l5ConsoleScreen.material.emissiveMap = l5ConsoleReadyTex;
    l5ConsoleScreen.material.needsUpdate = true;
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
  'REQUEST CLARIFICATION ON SCIENCE INABILITY TO NEUTRALIZE ALIEN',
  'QUERY RESTRICTED SCIENCE DIRECTIVE',
  'EMERGENCY COMMAND OVERRIDE 100375. WHAT IS SPECIAL ORDER 937?',
  'CONFIRM OVERRIDE AUTHORIZATION'
];

function renderMuthurTerminal() {
  const logEl = document.getElementById('muthur-log');
  const textEl = document.getElementById('muthur-cmd-text');
  const badgeEl = document.getElementById('muthur-cmd-badge');
  if (logEl) {
    logEl.innerHTML = l4MuthurLogLines.map((l) => `<div class="muthur-line ${l.cls || 'sys'}">${l.text}</div>`).join('');
    logEl.scrollTop = logEl.scrollHeight;
  }
  if (textEl && badgeEl) {
    if (l4MuthurOverridden) {
      textEl.textContent = 'CLOSE TERMINAL & PROCEED TO EVA AIRLOCK';
      badgeEl.textContent = 'EXIT [E / ESC]';
    } else {
      textEl.textContent = '> ' + MUTHUR_PROMPTS[Math.min(l4MuthurStep, MUTHUR_PROMPTS.length - 1)];
      badgeEl.textContent = 'TRANSMIT [ENTER]';
    }
  }
}

function openMuthurTerminal() {
  if (l4MuthurOpen) return;
  l4MuthurOpen = true;
  if (l4MuthurLogLines.length === 0) {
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
  l4MuthurOpen = false;
  const el = document.getElementById('muthur-terminal');
  if (el) { el.classList.remove('show'); el.setAttribute('aria-hidden', 'true'); }
  if (state === 'play' && canvas.requestPointerLock) canvas.requestPointerLock();
}

function openRetinaScanner() {
  if (l4RetinaOpen || l4MuthurDoorUnlocked) return;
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
      toast('BIOMETRIC MATCH: E. RIPLEY — MU-TH-UR UNLOCKED');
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
      l4MuthurDoorUnlocked = true;
      if (l4RetinaLedMat) l4RetinaLedMat.emissive.setHex(0x39ff88);
      if (l4RetinaLight) { l4RetinaLight.color.setHex(0x39ff88); l4RetinaLight.intensity = 1.2; }
      const tel = document.getElementById('retina-telemetry');
      if (tel) tel.classList.add('granted');
      blip(784, 0.09, 'sine', 0.09);
      setTimeout(() => blip(1046, 0.16, 'sine', 0.1), 90);
      hydraulic();
      playDoorSound();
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
    l4MuthurScreen.material.emissiveMap = l4MuthurOverrideTex;
    l4MuthurScreen.material.needsUpdate = true;
  }
  toast('EVA SPACEWALK UNLOCKED — PULL 4 COOLANT CANISTERS!');
}

function advanceMuthurTerminal() {
  if (l4MuthurOverridden) {
    closeMuthurTerminal();
    return;
  }
  const cmd = MUTHUR_PROMPTS[l4MuthurStep];
  if (!cmd) return;
  l4MuthurLogLines.push({ cls: 'cmd', text: '> ' + cmd });
  playSharpButton();
  if (l4MuthurStep === 0) {
    l4MuthurLogLines.push({ cls: 'sys', text: 'UNABLE TO CLARIFY.' });
    blip(320, 0.09, 'square', 0.05);
    l4MuthurStep = 1;
  } else if (l4MuthurStep === 1) {
    l4MuthurLogLines.push({ cls: 'warn', text: 'SPECIAL ORDER 937 — SCIENCE OFFICER EYES ONLY.' });
    l4MuthurLogLines.push({ cls: 'warn', text: 'ACCESS DENIED.' });
    deny();
    l4MuthurStep = 2;
  } else if (l4MuthurStep === 2) {
    l4MuthurLogLines.push({ cls: 'sys', text: 'OVERRIDE 100375 ACCEPTED. CONFIRM AUTHORIZATION.' });
    blip(780, 0.10, 'sine', 0.06);
    l4MuthurStep = 3;
  } else if (l4MuthurStep === 3) {
    l4MuthurLogLines.push({ cls: 'warn', text: 'SPECIAL ORDER 937:\nNOSTROMO REROUTED TO NEW CO-ORDINATES.\nINVESTIGATE LIFE FORM. GATHER SPECIMEN.\nPRIORITY ONE. INSURE RETURN OF ORGANISM FOR ANALYSIS.\nALL OTHER CONSIDERATIONS SECONDARY.\nCREW EXPENDABLE.' });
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
    l4MuthurScreen.material.emissiveMap = l4MuthurArmedTex;
    l4MuthurScreen.material.needsUpdate = true;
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
  if (c) {
    survTrackerTex = new THREE.CanvasTexture(c);
    survTrackerTex.minFilter = THREE.LinearFilter;
    const scrMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: survTrackerTex, emissiveIntensity: 1.35, roughness: 0.25 });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.114, 0.114), scrMat);
    screen.position.set(0, 0.012, 0.029);
    survTrackerGroup.add(screen);
  }
  survTrackerLight = new THREE.PointLight(0x39ff88, 0.45, 1.4, 2);
  survTrackerLight.position.set(0, 0.02, 0.08);
  survTrackerGroup.add(body, bezel, hood, ant, handle, powerLed, survTrackerLight);
}

function useStunBaton() {
  if (!survivorActive || !hasStunBaton || state !== 'play' || tunerOpen) return;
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
  const show = survivorActive && hasStunBaton && state === 'play' && ensureActiveWeapon() === 'stun';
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
          l5ConsoleScreen.material.emissiveMap = l5ConsoleBlownTex;
          l5ConsoleScreen.material.needsUpdate = true;
        }
        toast('HARPOON HIT! STOWAWAY BLOWN OUTSIDE — FIRE ENGINES AT CONSOLE!');
      }
    }
  }
}

function isL5ExternalCutscene() {
  return level5Active && !params.has('selftest') && (
    (l5Step === 'flight' && l5FlightT < 4.5) ||
    (l5Step === 'postboom' && l5PostBoomT < 2.8) ||
    (l5Step === 'blown' && l5BlowT < 3.2) ||
    (l5Step === 'launching' && l5LaunchT < 3.6)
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
  flamethrowerGroup.add(rec, barrel, tank, pilot);
  flameLight = new THREE.PointLight(0xff7a22, 0, 14, 1.6);
  flameLight.position.set(0, 0.05, -0.55);
  flamethrowerGroup.add(flameLight);
}

function updateFlamethrower(dt) {
  const canUse = hasFlamethrower && !inPowerLoader && state === 'play' && !isL5ExternalCutscene() && ensureActiveWeapon() === 'flame';
  if (flamethrowerGroup) flamethrowerGroup.visible = canUse;
  const firing = canUse && !tunerOpen && (keys.KeyF || rightMouseDown || (leftMouseDown && !pickTarget())) && flameFuel > 0;
  if (firing) {
    if (!flameWasFiring) playFlameFireup();
    flameWasFiring = true;
    flameFuel = Math.max(0, flameFuel - 6.5 * dt);
    if (flameLight) flameLight.intensity = 3.2 + Math.random() * 2.2;
    startFireBurning();
    flameEmitT -= dt;
    if (flameEmitT <= 0) {
      flameEmitT = 0.032;
      noiseBurst(0.11, 0.45, 780);
      if (Math.random() < 0.5) blip(75, 0.10, 'sawtooth', 0.14);
      const dir = new THREE.Vector3();
      camera.getWorldDirection(dir);
      const startPos = new THREE.Vector3(0.24, -0.18, -0.92).applyMatrix4(camera.matrixWorld);
      const fMat = new THREE.MeshBasicMaterial({ color: Math.random() < 0.4 ? 0xffe27a : 0xff6a1a, transparent: true, opacity: 0.88, depthWrite: false });
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), fMat);
      puff.position.copy(startPos);
      scene.add(puff);
      const vel = dir.multiplyScalar(11.5).add(new THREE.Vector3((Math.random() - 0.5) * 1.1, (Math.random() - 0.3) * 0.9, (Math.random() - 0.5) * 1.1));
      flameParticles.push({ mesh: puff, mat: fMat, vel, age: 0, life: 0.45 });
    }
    if (survivorActive && survAlien && survAlien.root.visible && survAlienState !== 'fleeing') {
      const camDir = new THREE.Vector3();
      camera.getWorldDirection(camDir);
      const toAlien = new THREE.Vector3(
        survAlien.root.position.x - camera.position.x,
        survAlien.root.position.y + 1.2 - camera.position.y,
        survAlien.root.position.z - camera.position.z
      );
      const dist = toAlien.length();
      if (dist < 7.8 && dist > 0.1) {
        toAlien.multiplyScalar(1 / dist);
        if (camDir.dot(toAlien) > 0.72) {
          survAlienStunT = 0.28;
          survAlien._fearT = Math.max(survAlien._fearT || 0, 0.55);
          survAlienHealth -= 0.85 * dt;
          survAlien.mawLight.intensity = 2.6;
          survAlien.jaw.rotation.x = -0.85;
          if (survAlienHealth <= 0) {
            survAlienState = 'fleeing';
            survAlienFleeT = 7.0;
            survAlien._fearT = 1.0;
            survAlienHealth = 1.0;
            screech();
            if (!shot && !params.has('selftest')) playAlienMix(true);
            toast('ALIEN DRIVEN BACK — MOVE!');
          }
        }
      }
    }
    if (survivorActive && survJoeGroup && survJoeGroup.visible) {
      const camDir = new THREE.Vector3();
      camera.getWorldDirection(camDir);
      const toJoe = new THREE.Vector3(
        survJoeGroup.position.x - camera.position.x,
        survJoeGroup.position.y + 1.2 - camera.position.y,
        survJoeGroup.position.z - camera.position.z
      );
      const dist = toJoe.length();
      if (dist < 7.5 && dist > 0.1) {
        toJoe.multiplyScalar(1 / dist);
        if (camDir.dot(toJoe) > 0.72) {
          const wasBurning = survJoeBurnT > 0.2;
          survJoeBurnT = 6.5;
          if (!wasBurning) toast('WORKING JOE IGNITED — FIRE WON\'T KILL IT!');
        }
      }
    }
    if (survivorActive && survSkelGroup && survSkelGroup.visible) {
      const camDir = new THREE.Vector3();
      camera.getWorldDirection(camDir);
      const toSkel = new THREE.Vector3(
        survSkelGroup.position.x - camera.position.x,
        survSkelGroup.position.y + 1.1 - camera.position.y,
        survSkelGroup.position.z - camera.position.z
      );
      const dist = toSkel.length();
      if (dist < 7.5 && dist > 0.1) {
        toSkel.multiplyScalar(1 / dist);
        if (camDir.dot(toSkel) > 0.72) {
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
    if (level4Active && !level5Active) {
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
            if (e.burnHp <= 0) {
              e.burned = true;
              e.state = 'burned';
              e.fh.visible = false;
              e.baseMat.color.setHex(0x161412);
              e.coreMat.emissive.setHex(0x110804);
              e.coreMat.emissiveIntensity = 0.2;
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
      scene.remove(p.mesh);
      flameParticles.splice(i, 1);
      continue;
    }
    const u = p.age / p.life;
    p.mesh.position.addScaledVector(p.vel, dt);
    p.mesh.position.y += 1.2 * dt;
    const sc = 1 + u * 3.4;
    p.mesh.scale.set(sc, sc, sc);
    p.mat.opacity = 0.88 * (1 - u);
  }
}

function spawnVentSteamCue(x, y, z) {
  noiseBurst(0.65, 0.24, 2400);
  noiseBurst(0.35, 0.16, 4200);
  for (let i = 0; i < 10; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? 0xc8f6ff : 0xe8f4f8, transparent: true, opacity: 0.72, depthWrite: false });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.14 + Math.random() * 0.12, 8, 6), mat);
    mesh.position.set(x + (Math.random() - 0.5) * 0.55, y + (Math.random() - 0.5) * 0.2, z + (Math.random() - 0.5) * 0.55);
    scene.add(mesh);
    const vel = new THREE.Vector3((Math.random() - 0.5) * 1.4, -1.6 - Math.random() * 1.2, (Math.random() - 0.5) * 1.4);
    ventPuffs.push({ mesh, mat, vel, age: 0, life: 0.85, baseScale: 1, grow: 2.8 });
  }
  for (let i = 0; i < 5; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: 0xffb84d, transparent: true, opacity: 0.95, depthWrite: false });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, 0.035), mat);
    mesh.position.set(x + (Math.random() - 0.5) * 0.4, y, z + (Math.random() - 0.5) * 0.4);
    scene.add(mesh);
    const vel = new THREE.Vector3((Math.random() - 0.5) * 2.4, -2.5 - Math.random() * 1.8, (Math.random() - 0.5) * 2.4);
    ventPuffs.push({ mesh, mat, vel, age: 0, life: 0.55, baseScale: 1, grow: -0.6 });
  }
}

function updateVentPuffs(dt) {
  for (let i = ventPuffs.length - 1; i >= 0; i--) {
    const p = ventPuffs[i];
    p.age += dt;
    if (p.age >= p.life) {
      scene.remove(p.mesh);
      ventPuffs.splice(i, 1);
      continue;
    }
    const u = p.age / p.life;
    p.mesh.position.addScaledVector(p.vel, dt);
    const sc = Math.max(0.1, p.baseScale + u * p.grow);
    p.mesh.scale.set(sc, sc, sc);
    p.mat.opacity = 0.78 * (1 - u);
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
      l5ConsoleScreen.material.emissiveMap = l5ConsoleFlightTex;
      l5ConsoleScreen.material.needsUpdate = true;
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
      l5ConsoleScreen.material.emissiveMap = l5ConsoleLaunchTex;
      l5ConsoleScreen.material.needsUpdate = true;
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
    l5ConsoleScreen.material.emissiveMap = l5ConsoleBlownTex;
    l5ConsoleScreen.material.needsUpdate = true;
  }
  toast('STOWAWAY BLOWN OUTSIDE — FIRE ENGINES AT CONSOLE!');
}

function updateLevel5(dt) {
  if (!level5Active || state !== 'play') return;
  const nowSec = performance.now() * 0.001;
  const pulse = Math.sin(nowSec * 6.5) > 0;
  for (const lt of l5Lights) lt.color.setHex(pulse ? 0xff3828 : 0xff9848);
  if (player.pos.z < -89.55 && !l5LockerOpen) startLockerBreathing();
  else stopClip(lockerBreathingSnd);

  const goalOpen = (l5Step === 'bay' || l5Step === 'blown') ? 1 : 0;
  l5ShuttleDoorOpen += (goalOpen - l5ShuttleDoorOpen) * (1 - Math.exp(-dt * 8));
  if (l5ShuttleDoorMesh) l5ShuttleDoorMesh.position.y = LEVEL3_Y + 1.18 + l5ShuttleDoorOpen * 2.5;

  if (l5LockerDoorMesh) {
    const goalLockerX = l5LockerOpen ? -1.05 : 0.0;
    l5LockerDoorMesh.position.x += (goalLockerX - l5LockerDoorMesh.position.x) * (1 - Math.exp(-dt * 10));
  }

  if (l5Step === 'flight') {
    l5FlightT += dt;
    const prevX = l5ShuttleOffsetX;
    l5ShuttleOffsetX = L5_BAY_SHIFT_X + 48 * smooth(l5FlightT, 0, 4.5);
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
    if (l5SpaceLight) l5SpaceLight.intensity = inFlightCut ? 1.8 : 0;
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
    const inCut = l5BlowT < 3.2 && !params.has('selftest');
    if (scene && scene.fog) scene.fog.density = inCut ? 0.0025 : 0.03;
    if (l5RipleyGroup) l5RipleyGroup.visible = inCut;
    if (l5CockpitLight) l5CockpitLight.intensity = inCut ? 2.4 : 0;
    if (l5SpaceLight) l5SpaceLight.intensity = inCut ? 1.8 : 0;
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
    const inLaunchCut = l5LaunchT < 3.6 && !params.has('selftest');
    if (scene && scene.fog) scene.fog.density = inLaunchCut ? 0.0025 : 0.03;
    if (l5SpaceLight) l5SpaceLight.intensity = inLaunchCut ? 1.8 : 0;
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
    if (l5SpaceLight) l5SpaceLight.intensity = inPostCut ? 1.8 : 0;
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
        l5ConsoleScreen.material.emissiveMap = l5ConsoleStowawayTex;
        l5ConsoleScreen.material.needsUpdate = true;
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
  noiseBurst(0.28, 0.32, 420);
  blip(240 + l3GenProgress * 220, 0.14, 'sawtooth', 0.09);
  if (l3GenProgress >= 1.0) {
    l3GenDone = true;
    if (l3GenLever) l3GenLever.rotation.x = 0.55;
    if (l3GenPanelMat && l3GenReadyTex) { l3GenPanelMat.emissiveMap = l3GenReadyTex; l3GenPanelMat.needsUpdate = true; }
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
    if (l3FuseBoxScreenMat && l3FuseOkTex) { l3FuseBoxScreenMat.emissiveMap = l3FuseOkTex; l3FuseBoxScreenMat.needsUpdate = true; }
    if (l3FuseBoxLedMat) l3FuseBoxLedMat.emissive.setHex(0x39ff88);
    if (l3ConsoleScreen && l3ConsoleReadyTex) { l3ConsoleScreen.material.emissiveMap = l3ConsoleReadyTex; l3ConsoleScreen.material.needsUpdate = true; }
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
      l3ConsoleScreen.material.emissiveMap = l3ConsoleDepartTex;
      l3ConsoleScreen.material.needsUpdate = true;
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
        l3FuseBoxScreenMat.emissiveMap = l3FuseBlownTex;
        l3FuseBoxScreenMat.needsUpdate = true;
      }
      if (l3FuseBoxLedMat) l3FuseBoxLedMat.emissive.setHex(0xff3830);
      spawnVentSteamCue(-28.0, LEVEL3_Y + 1.32, 17.15);
      if (l3ConsoleScreen && l3ConsoleFuseTex) {
        l3ConsoleScreen.material.emissiveMap = l3ConsoleFuseTex;
        l3ConsoleScreen.material.needsUpdate = true;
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
        if (moveU >= 0.16 && !l3TrainThreatTriggered) {
          l3TrainThreatTriggered = true;
          l3AlienState = 'train_threat';
          if (l3Alien && l3Alien.root) {
            l3Alien.root.visible = true;
            playAlienHiss();
          }
        }
        if (l3AlienState === 'train_threat' && l3Alien && l3Alien.root) {
          const tu = clamp((moveU - 0.16) / 0.56, 0, 1);
          if (tu < 0.22) {
            const p = tu / 0.22;
            l3Alien.root.position.set(lerp(-36.4, -34.0, p), lerp(LEVEL3_Y + 2.8, LEVEL3_Y + 0.35, p * p), trainOffsetZ + lerp(14.5, 16.78, p));
            l3Alien.root.rotation.set(lerp(0.3, 0.08, p), yawForForward(new THREE.Vector3(0, 0, 1)), 0);
          } else if (tu < 0.72) {
            if (l3FrontCrackMesh && !l3FrontCrackMesh.visible) {
              l3FrontCrackMesh.visible = true;
              playGlassBreak();
              noiseBurst(0.28, 0.55, 1600);
              playAlienHiss();
              toast('THE XENOMORPH CRACKED THE WINDSHIELD!');
            }
            const rf = tu < 0.34 ? 0.24 * (1 - (tu - 0.22) / 0.12) : 0;
            document.getElementById('redflash').style.opacity = String(rf);
            l3Alien.root.position.set(
              -34.0 + Math.sin(l3DepartT * 10) * 0.28,
              LEVEL3_Y + 0.35 + Math.abs(Math.sin(l3DepartT * 14)) * 0.08,
              trainOffsetZ + 16.72
            );
            l3Alien.root.rotation.set(0.12, yawForForward(new THREE.Vector3(0, 0, 1)) + Math.sin(l3DepartT * 7) * 0.18, Math.sin(l3DepartT * 12) * 0.08);
            if (l3Alien.jaw) l3Alien.jaw.rotation.x = -0.25 - Math.abs(Math.sin(l3DepartT * 20)) * 0.38;
            if (l3Alien.inner) l3Alien.inner.visible = Math.sin(l3DepartT * 16) > 0.2;
            if (l3Alien.mawLight) l3Alien.mawLight.intensity = 2.4;
          } else {
            if (l3Alien.mawLight && l3Alien.mawLight.intensity > 0.5) {
              l3Alien.mawLight.intensity = 0.25;
              if (l3Alien.inner) l3Alien.inner.visible = false;
              if (l3Alien.jaw) l3Alien.jaw.rotation.x = 0;
              document.getElementById('redflash').style.opacity = '0';
              toast('IT BROKE OFF INTO THE DARK!');
            }
            const rp = clamp((tu - 0.72) / 0.28, 0, 1);
            l3Alien.root.position.set(lerp(-34.0, -37.2, rp), LEVEL3_Y + Math.abs(Math.sin(l3DepartT * 18)) * 0.06, trainOffsetZ + lerp(16.72, 9.5, rp));
            l3Alien.root.rotation.set(-0.15, yawForForward(new THREE.Vector3(-0.45, 0, -1)), Math.sin(l3DepartT * 16) * 0.08);
            if (rp >= 1) { l3Alien.root.visible = false; l3AlienState = 'done'; }
          }
        }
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
          if (l4BayDoorMesh) l4BayDoorMesh.position.y = LEVEL3_Y + 1.18 + l4BayDoorLift * 2.5;
        }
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
  if (l1KaneUpper) l1KaneUpper.rotation.z = 0;
  if (l1Facehugger) { l1Facehugger.position.set(-10.16, 1.18, 23.8); l1Facehugger.rotation.set(0, 0, 0); }
  if (l1AcidSpot) l1AcidSpot.visible = false;
  if (l1AcidLight) l1AcidLight.intensity = 0;
  for (const d of l1AcidDrops) d.mesh.visible = false;
  drawL1InfirmaryCrt(0);
}

function resetLv426() {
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
  if (lvAsh) {
    lvAsh.grp.visible = false;
    lvAsh.grp.position.set(10.6, 0, 22.1);
    lvAsh.grp.rotation.set(0, Math.PI, 0);
    lvAsh.armR.rotation.set(0, 0, 0);
  }
  for (const p of lvEggPetals) p.rotation.z = 0;
  if (lvEggGlow) lvEggGlow.intensity = 0.4;
  if (lvFacehugger) {
    if (lvFacehugger.parent !== scene) scene.add(lvFacehugger);
    lvFacehugger.visible = false;
  }
}

function updateLv426(dt) {
  const now = performance.now() * 0.001;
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

  // Drifting LV-426 dust
  for (const d of lvDust) {
    d.mesh.position.z = d.z0 + Math.sin(now * d.speed + d.phase) * 0.85;
    d.mesh.position.x = d.x0 + Math.cos(now * 0.6 * d.speed + d.phase) * 0.45;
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
      toast('OUTER HATCH UNSEALING — LOWERING GANGWAY RAMP');
    }
    if (lvT >= 5.0) {
      roll = 0;
      lvState = 'eva_walk';
      lvT = 0;
      toast('OUTER HATCH OPEN — FOLLOW CREW DOWN THE RAMP TO LV-426');
    }
  } else if (lvState === 'eva_walk') {
    const waitAtMid = player.pos.x < 17.5;
    const goalX = waitAtMid ? 22.5 : 31.6;
    walkCrewToward(lvDallas, goalX - 0.6, 23.0, 2.05);
    walkCrewToward(lvKane, goalX + 0.5, 23.8, 2.15);
    walkCrewToward(lvLambert, goalX - 0.8, 24.6, 2.0);
    if (lvOuterDoorOpen && player.pos.x > 17.5 &&
        (!lvDallas || lvDallas.grp.position.x > 17.5) &&
        (!lvKane || lvKane.grp.position.x > 17.5) &&
        (!lvLambert || lvLambert.grp.position.x > 17.5)) {
      lvOuterDoorOpen = false;
      hydraulic();
    }
    if (player.pos.x > 29.2) {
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
          lerp(-0.55, 0.42, leapU) + Math.sin(leapU * Math.PI) * 0.55,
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
        lvKane.grp.position.set(33.2, lerp(-1.2, -1.02, fallU), 23.8);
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
      lvAsh.grp.position.set(11.82, 0, 22.1);
      lvAsh.grp.rotation.y = -Math.PI / 2;
      lvAsh.armR.rotation.x = 0;
    }
    if (player.pos.x < 19.0 &&
        (!lvDallas || lvDallas.grp.position.x <= 18.0) &&
        (!lvLambert || lvLambert.grp.position.x <= 18.0)) {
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
      lvAsh.grp.position.set(11.82, 0, 22.1);
      lvAsh.grp.rotation.y = -Math.PI / 2;
      lvAsh.armR.rotation.x = 0;
    } else if (t >= 3.6 && lvAsh) {
      const u = smooth(t, 3.6, 4.4);
      lvAsh.grp.position.set(lerp(11.82, 11.35, u), 0, lerp(22.1, 22.55, u));
      lvAsh.grp.rotation.y = lerp(-Math.PI / 2, Math.PI, u);
      lvAsh.armR.rotation.x = -u * 0.9;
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
    }
  } else if (lvState === 'carry_in') {
    lvT += dt;
    const dx = lvDallas ? lvDallas.grp.position.x : -8;
    let txD, tzD, txL, tzL;
    if (dx > 6.5) {
      txD = 6.2; tzD = 23.3;
      txL = 6.2; tzL = 24.3;
    } else if (dx > 2.8) {
      txD = 2.6; tzD = 22.3;
      txL = 2.8; tzL = 22.7;
    } else if (dx > -0.2) {
      txD = -0.3; tzD = 22.35;
      txL = -0.1; tzL = 22.65;
    } else if (dx > -3.5) {
      txD = -3.7; tzD = 22.4;
      txL = -3.5; tzL = 22.8;
    } else if (dx > -6.0) {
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
    if (lvAsh) {
      const ax = lvAsh.grp.position.x;
      let tax = -7.2, taz = 23.8;
      if (ax > 6.5) { tax = 6.2; taz = 23.8; }
      else if (ax > 2.8) { tax = 2.6; taz = 22.45; }
      else if (ax > -0.2) { tax = -0.3; taz = 22.45; }
      else if (ax > -3.5) { tax = -3.7; taz = 22.5; }
      else if (ax > -6.0) { tax = -6.2; taz = 23.8; }
      walkCrewToward(lvAsh, tax, taz, 1.95);
    }
    if ((lvDallas && lvDallas.grp.position.x <= -7.3) || lvT >= 18.0) {
      lvState = 'done';
      if (lvDallas) lvDallas.grp.visible = false;
      if (lvKane) lvKane.grp.visible = false;
      if (lvLambert) lvLambert.grp.visible = false;
      if (lvFacehugger) lvFacehugger.visible = false;
      if (lvAsh) lvAsh.grp.visible = false;
      toast('KANE BROUGHT TO INFIRMARY — CHECK WEST CRYO DOOR');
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
  const nowT = performance.now() * 0.001;
  if (l1DallasGroup) l1DallasGroup.rotation.y = Math.PI + Math.sin(nowT * 0.9) * 0.14;
  if (l1AshGroup) {
    l1AshGroup.rotation.y = Math.sin(nowT * 0.7 + 1.0) * 0.12;
    if (l1AshGroup.userData.armR) l1AshGroup.userData.armR.rotation.x = Math.sin(nowT * 2.2) * 0.08;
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
  if (bridgeDoorOpen && bridgeDoorMesh) {
    bridgeDoorLift += (1 - bridgeDoorLift) * (1 - Math.exp(-dt * 5));
    bridgeDoorMesh.position.y = 1.17 + bridgeDoorLift * 2.5;
  }
  if (!bridgeVisited && bridgeDoorOpen && player.pos.x > 6.2) {
    bridgeVisited = true;
    toast('SCIENCE LAB UNLOCKED — CHECK ASH LAB');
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
    const y0 = 0;
    // Crew members watch the table Motion Tracker and glance toward the left-wall crawl vent (8.4, -2.5)
    if (t < 12.6) {
      const trackerX = 10.95, trackerZ = 2.5;
      const ventX = 8.4, ventZ = -2.5;
      const lookVent = t < 9.5 ? smooth(t, 5.2, 9.5) * 0.72 : (t < 10.6 ? 1.0 : 1.0 - smooth(t, 10.6, 11.8));
      const swivelIn = smooth(t, 0.0, 0.85);
      const crewBase = [
        [bridgeDallasSitGroup, bridgeDallasChair, 12.75, 2.5, -Math.PI / 2, 0.0],
        [bridgeLambertGroup, bridgeLambertChair, 9.15, 2.5, Math.PI / 2, 0.5],
        [bridgeParkerGroup, bridgeParkerChair, 10.95, 0.7, 0, 1.1],
        [bridgeBrettGroup, bridgeBrettChair, 8.4, 5.4, 0.22, 1.8]
      ];
      for (const [grp, chair, sx, sz, ry0, ph] of crewBase) {
        if (!grp) continue;
        grp.visible = true;
        grp.position.set(sx, y0 - 0.34, sz);
        const ryTracker = Math.atan2(trackerX - sx, trackerZ - sz);
        const ryVent = Math.atan2(ventX - sx, ventZ - sz);
        let diff = ryVent - ryTracker;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        const sway = Math.sin(t * 2.0 + ph) * 0.08;
        const aimRy = ryTracker + diff * lookVent + sway;
        let initDiff = aimRy - ry0;
        while (initDiff > Math.PI) initDiff -= Math.PI * 2;
        while (initDiff < -Math.PI) initDiff += Math.PI * 2;
        const finalRy = ry0 + initDiff * swivelIn;
        grp.rotation.set(0, finalRy, 0);
        if (chair) chair.rotation.y = finalRy;
      }
      if (t >= 12.0 && bridgeDallasSitGroup) {
        // Sudden overhead alert — Dallas tilts back looking up at the ceiling vent
        bridgeDallasSitGroup.rotation.x = -0.32 * smooth(t, 12.0, 12.55);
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
      if (t >= 6.2 && t - dt < 6.2) toast('IT\'S IN THE WALL VENT!');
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
            jx = lerp(8.4, 9.65, u1); jz = lerp(-2.35, 1.35, u1);
            jy = y0 + Math.abs(Math.sin(t * 20)) * 0.04;
            dx = 9.65 - 8.4; dz = 1.35 - (-2.35);
          } else if (t < 10.75) {
            const u2 = smooth(t, 10.25, 10.75);
            jx = lerp(9.65, 10.95, u2); jz = lerp(1.35, 2.5, u2);
            jy = lerp(y0, y0 + 1.455, u2) + Math.sin(u2 * Math.PI) * 0.55;
            dx = 10.95 - 9.65; dz = 2.5 - 1.35;
          } else if (t < 11.45) {
            jx = 10.95; jz = 2.5; jy = y0 + 1.455;
            dx = 6.1 - 10.95; dz = -1.5 - 2.5;
          } else {
            const u3 = smooth(t, 11.45, 11.98);
            jx = lerp(10.95, 11.8, u3); jz = lerp(2.5, 4.4, u3);
            jy = lerp(y0 + 1.455, y0, u3) + Math.sin(u3 * Math.PI) * 0.40;
            dx = 11.8 - 10.95; dz = 4.4 - 2.5;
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
      // Phase 3: Sudden real signal overhead!
      if (t >= 12.0 && t - dt < 12.0) {
        stopClip(crowdChatterSnd);
        playMotionBlip(true, 1.0);
        drawBridgeTrackerScreen(0.4, true, '0.4m // OVERHEAD!', 0);
        if (bridgeTrackerLight) { bridgeTrackerLight.color.setHex(0xff3322); bridgeTrackerLight.intensity = 2.0; }
      }
      if (t >= 12.25 && t - dt < 12.25) playMotionBlip(true, 1.0);
      for (const bl of bridgeLights) bl.light.intensity = bl.base * 0.35;
    } else {
      // Phase 4: Real Xenomorph ambush on Dallas + crew flee
      if (t < 14.8) {
        document.getElementById('redflash').style.opacity = String(0.24 + 0.18 * Math.sin(t * 18));
      } else if (t - dt < 14.8) {
        document.getElementById('redflash').style.opacity = '0';
      }
      if (t < 13.3) {
        const fu = smooth(t, 12.6, 13.3);
        if (bridgeXenoRig && bridgeXenoRig.root) {
          bridgeXenoRig.root.visible = true;
          bridgeXenoRig.root.position.set(lerp(13.15, 12.95, fu), lerp(y0 + 3.6, y0 + 0.0, fu * fu), 2.5);
          bridgeXenoRig.root.rotation.set(lerp(0.25, 0.0, fu), Math.PI / 2, 0);
          if (bridgeXenoRig.jaw) bridgeXenoRig.jaw.rotation.x = 0.38 * fu;
          if (bridgeXenoRig.inner) bridgeXenoRig.inner.visible = fu > 0.65;
          if (bridgeXenoRig.mawLight) bridgeXenoRig.mawLight.intensity = fu > 0.65 ? 2.2 : 0;
        }
        if (t >= 12.95 && t - dt < 12.95) {
          playAlienHiss();
          playManScream();
          noiseBurst(0.32, 0.45, 90);
          toast('XENOMORPH AMBUSHED DALLAS!');
        }
      } else if (t < 14.8) {
        if (t >= 13.75 && t - dt < 13.75) playAlienHiss();
        const cu = smooth(t, 13.8, 14.8);
        const thrash = Math.sin(t * 28) * 0.14 * (1 - cu);
        if (bridgeDallasSitGroup) {
          bridgeDallasSitGroup.position.set(12.75 + Math.sin(t * 32) * 0.03 * (1 - cu), y0 - 0.34, 2.5 + Math.cos(t * 26) * 0.02 * (1 - cu));
          bridgeDallasSitGroup.rotation.set(cu * 0.34, -Math.PI / 2 + cu * 0.12, thrash);
        }
        if (bridgeXenoRig && bridgeXenoRig.root) {
          const ret = smooth(t, 13.95, 14.8);
          bridgeXenoRig.root.position.set(lerp(12.95, 13.15, ret), lerp(y0, y0 + 3.6, ret * ret), lerp(2.5, 2.5, ret));
          bridgeXenoRig.root.rotation.set(-0.22 * ret, Math.PI / 2 + Math.sin(t * 16) * 0.12 * (1 - ret), 0);
          if (bridgeXenoRig.jaw) bridgeXenoRig.jaw.rotation.x = 0.38 * (1 - ret);
          if (bridgeXenoRig.inner) bridgeXenoRig.inner.visible = ret < 0.35;
          if (bridgeXenoRig.mawLight) bridgeXenoRig.mawLight.intensity = ret < 0.35 ? 2.0 : 0;
        }
      } else if (t - dt < 14.8) {
        if (bridgeDallasSitGroup) bridgeDallasSitGroup.visible = false;
        if (bridgeXenoRig && bridgeXenoRig.root) bridgeXenoRig.root.visible = false;
        if (dallasGroup) dallasGroup.visible = true;
        playAlienHiss();
      }
      // Other crew stand up and flee out the Bridge doorway (6.1, -1.5) into the hallway
      const brRunners = [
        { grp: bridgeParkerGroup, lL: bridgeParkerLegL, lR: bridgeParkerLegR, aL: bridgeParkerArmL, aR: bridgeParkerArmR, x0: 10.95, z0: 0.7, ry0: 0, wx: 7.4, wz: -1.35, t0: 13.05, t1: 15.2 },
        { grp: bridgeLambertGroup, lL: bridgeLamLegL, lR: bridgeLamLegR, aL: bridgeLamArmL, aR: bridgeLamArmR, x0: 9.15, z0: 2.5, ry0: Math.PI / 2, wx: 7.3, wz: -1.5, t0: 13.15, t1: 15.4 },
        { grp: bridgeBrettGroup, lL: bridgeBrettLegL, lR: bridgeBrettLegR, aL: bridgeBrettArmL, aR: bridgeBrettArmR, x0: 8.4, z0: 5.4, ry0: 0.22, wx: 7.2, wz: -1.6, t0: 13.25, t1: 15.7 }
      ];
      for (const r of brRunners) {
        if (!r.grp || t < r.t0) continue;
        if (t < r.t0 + 0.35) {
          const su = smooth(t, r.t0, r.t0 + 0.35);
          r.grp.position.set(r.x0, lerp(-0.34, 0, su), r.z0);
          r.grp.rotation.y = r.ry0;
          if (r.lL) r.lL.rotation.x = lerp(-Math.PI / 2, 0, su);
          if (r.lR) r.lR.rotation.x = lerp(-Math.PI / 2, 0, su);
        } else {
          const ru = smooth(t, r.t0 + 0.35, r.t1);
          let rx, rz, dx, dz;
          if (ru < 0.65) {
            const u1 = ru / 0.65;
            rx = lerp(r.x0, r.wx, u1);
            rz = lerp(r.z0, r.wz, u1);
            dx = r.wx - r.x0; dz = r.wz - r.z0;
          } else {
            const u2 = (ru - 0.65) / 0.35;
            rx = lerp(r.wx, 3.6, u2);
            rz = lerp(r.wz, -1.5, u2);
            dx = 3.6 - r.wx; dz = -1.5 - r.wz;
          }
          r.grp.position.set(rx, Math.abs(Math.sin(t * 16)) * 0.04, rz);
          r.grp.rotation.y = yawForForward(new THREE.Vector3(-dx, 0, -dz));
          const sw = Math.sin(t * 16) * 0.68;
          if (r.lL) r.lL.rotation.x = sw;
          if (r.lR) r.lR.rotation.x = -sw;
          if (r.aL) r.aL.rotation.x = -0.35 - sw * 0.5;
          if (r.aR) r.aR.rotation.x = -0.35 + sw * 0.5;
          if (ru >= 1) r.grp.visible = false;
        }
      }
      if (t >= 15.8) {
        for (const g of [bridgeLambertGroup, bridgeParkerGroup, bridgeBrettGroup]) {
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

function updateScienceLab(dt) {
  if (ashDoorOpen && ashDoorMesh) {
    ashDoorLift += (1 - ashDoorLift) * (1 - Math.exp(-dt * 5));
    ashDoorMesh.position.y = 1.17 + ashDoorLift * 2.5;
  }
  const nowSec = performance.now() * 0.001;
  if (ashSceneState === 'idle' && ashAliveGroup && ashAliveGroup.visible) {
    ashAliveGroup.position.set(-12.0, 0, -6.3);
    ashAliveGroup.rotation.set(0, yawForForward(new THREE.Vector3(1, 0, 0)), 0);
    if (ashAliveLegL) ashAliveLegL.rotation.x = 0;
    if (ashAliveLegR) ashAliveLegR.rotation.x = 0;
    if (ashAliveArmL) ashAliveArmL.rotation.x = 0;
    if (ashAliveArmR) ashAliveArmR.rotation.x = 0;
    if (ashAliveHead) ashAliveHead.rotation.x = 0;
    if (ashAliveBrowL) { ashAliveBrowL.rotation.z = 0; ashAliveBrowL.position.y = 0.122; }
    if (ashAliveBrowR) { ashAliveBrowR.rotation.z = 0; ashAliveBrowR.position.y = 0.122; }
    if (ashAliveBrowCrease) ashAliveBrowCrease.visible = false;
    if (ashAliveMouth) { ashAliveMouth.scale.set(1, 1, 1); ashAliveMouth.material.color.setHex(0x6e3a38); }
    if (ashAliveTeeth) ashAliveTeeth.visible = false;
  } else if (ashSceneState === 'speaking') {
    ashSceneT += dt;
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
    const targetAx = pLocalX - 0.78;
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
        playAshDie1();
      }
      if (ashAliveGroup) {
        ashAliveGroup.visible = true;
        ashAliveGroup.position.set(lerp(-12.0, targetAx, u) + Math.sin(t * 24) * 0.03, 0, lerp(-6.3, targetAz, u));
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
          playAshDie1();
          noiseBurst(0.24, 0.38, 120);
          blip(145, 0.12, 'sawtooth', 0.08);
          blip(980, 0.08, 'sawtooth', 0.09);
          if (ashRigLight) { ashRigLight.color.setHex(0x4ef0ff); ashRigLight.intensity = 3.2; }
        } else {
          playAshDie2();
          noiseBurst(0.32, 0.48, 85);
          blip(980, 0.12, 'sawtooth', 0.11);
          playSharpButton();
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
  if (ashRigLight) {
    ashRigLight.intensity = 0.8 + 0.8 * Math.abs(Math.sin(nowSec * (ashInterrogated ? 7.5 : 2.5)));
    ashRigLight.color.setHex(ashInterrogated ? 0xff6a56 : 0x4ef0ff);
  }
  if (ashHeadGroup && ashHeadGroup.visible) {
    ashHeadGroup.rotation.z = Math.sin(nowSec * (ashInterrogated ? 8.0 : 1.4)) * (ashInterrogated ? 0.05 : 0.015);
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

  if (brettSceneState === 'idle' && state === 'play' && !level3Active && player.pos.z > -12.0 && player.pos.z < -1.0 && player.pos.x >= -7.5 && player.pos.x <= 5.7) {
    brettSceneState = 'playing';
    brettSceneT = 0;
    brettCamStart.copy(player.pos);
    brettYaw0 = yaw;
    brettPitch0 = pitch;
    playXenoBackstage();
    toast('BRETT: "Right. Coolant\'s leaking again — watch the steam."');
  }
  if (brettSceneState === 'playing') {
    brettSceneT += dt;
    const t = brettSceneT;
    const y0 = ELEV_RISE;
    player.pos.set(brettCamStart.x, y0 + EYE, brettCamStart.z);
    const lookY = t > 6.8 ? lerp(y0 + 1.35, y0 + 5.2, smooth(t, 6.8, 8.8)) : (t < 2.5 ? lerp(y0 + 2.4, y0 + 1.35, smooth(t, 0, 2.5)) : y0 + 1.35);
    const ldx = 1.75 - player.pos.x, ldz = -8.15 - player.pos.z, ldy = lookY - player.pos.y;
    const targetYaw = yawForForward(new THREE.Vector3(ldx, 0, ldz));
    const targetPitch = Math.atan2(ldy, Math.hypot(ldx, ldz));
    let dyaw = targetYaw - brettYaw0;
    while (dyaw > Math.PI) dyaw -= Math.PI * 2;
    while (dyaw < -Math.PI) dyaw += Math.PI * 2;
    yaw = t < 1.8 ? brettYaw0 + dyaw * smooth(t, 0, 1.8) : targetYaw;
    pitch = t < 1.8 ? lerp(brettPitch0, targetPitch, smooth(t, 0, 1.8)) : targetPitch;
    const yawToBrett = yawForForward(new THREE.Vector3(1.4 - 2.15, 0, -7.8 - (-8.65)));
    const yawToAlien = yawForForward(new THREE.Vector3(2.15 - 1.4, 0, -8.65 - (-7.8)));
    const startBrettYaw = yawForForward(new THREE.Vector3(-1, 0, 1));
    if (t < 2.2) {
      const du = t < 1.0 ? 0 : smooth(t, 1.0, 2.2);
      if (engAlien) {
        engAlien.root.visible = t >= 1.0;
        engAlien.root.position.set(2.05, lerp(y0 + 5.6, y0 + 0.15, du * du), -8.45);
        engAlien.root.rotation.set(lerp(0.25, 0.08, du), yawToBrett, 0);
        engAlien.inner.visible = false;
        engAlien.jaw.rotation.x = -0.22;
      }
      if (t >= 2.15 && t - dt < 2.15) noiseBurst(0.24, 0.35, 90);
    } else if (t < 3.7) {
      const tu = smooth(t, 2.2, 3.0);
      if (brettNpcGroup) brettNpcGroup.rotation.y = lerp(startBrettYaw, yawToAlien, tu);
      if (engAlien) {
        engAlien.root.visible = true;
        engAlien.root.position.set(2.05, y0 + 0.15, -8.45);
        engAlien.root.rotation.set(0.08, yawToBrett, 0);
      }
    } else if (t < 5.8) {
      const stU = smooth(t, 3.7, 5.8);
      if (t >= 4.7 && t - dt < 4.7) playCatAngry();
      if (brettNpcGroup) brettNpcGroup.rotation.y = yawToAlien;
      if (engAlien) {
        engAlien.root.position.set(2.05, y0 + 0.15, -8.45);
        engAlien.root.rotation.set(0.08, yawToBrett, 0);
        engAlien.jaw.rotation.x = -lerp(0.22, 0.68, stU);
        engAlien.mawLight.intensity = lerp(0.3, 1.5, stU);
      }
    } else if (t < 6.8) {
      const su = smooth(t, 5.8, 6.4);
      if (t - dt < 5.8) {
        playManScream();
        playAlienMix(true);
        noiseBurst(0.30, 0.45, 95);
        if (brettFloorBlood) brettFloorBlood.visible = true;
        toast('XENOMORPH STRUCK BRETT!');
      }
      if (engAlien) {
        engAlien.root.position.set(lerp(2.05, 1.65, su), y0 + 0.15, lerp(-8.45, -8.05, su));
        engAlien.jaw.rotation.x = -0.68;
        engAlien.inner.visible = false;
        engAlien.mawLight.intensity = 1.6;
      }
    } else if (t < 9.0) {
      const hu = smooth(t, 6.8, 9.0);
      const liftY = lerp(y0, y0 + 6.8, hu * hu);
      for (const d of brettBloodDrips) d.topY = Math.min(y0 + 6.2, liftY + 1.55);
      if (engAlien) {
        engAlien.root.position.set(lerp(1.65, 2.0, hu), liftY + 0.15, lerp(-8.05, -8.5, hu));
        engAlien.root.rotation.set(0.08, yawToBrett, 0);
        engAlien.inner.visible = false;
      }
      if (brettNpcGroup) {
        brettNpcGroup.position.set(lerp(1.4, 2.0, hu), liftY, lerp(-7.8, -8.5, hu));
        brettNpcGroup.rotation.set(0.32 * hu, yawToAlien, 0);
      }
    } else {
      if (engAlien) engAlien.root.visible = false;
      if (brettNpcGroup) brettNpcGroup.visible = false;
      for (const d of brettBloodDrips) d.topY = y0 + 6.2;
      brettSceneState = 'done';
      toast('BRETT WAS DRAGGED INTO THE CEILING VENTS!');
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
        playScreamFirst();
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

function noiseBurst(dur, gain, freq) {
  const ctx = audioCtx();
  if (!ctx) return;
  const n = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, n, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = 0.7;
  const g = ctx.createGain();
  g.gain.value = gain;
  src.connect(filter); filter.connect(g); g.connect(master);
  src.start();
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

function aimFlash() {
  const d = new THREE.Vector3();
  camera.getWorldDirection(d);
  flash.target.position.copy(camera.position).addScaledVector(d, 6);
  flash.target.updateMatrixWorld();
}

function update(dt) {
  const fleeing = state === 'fleeing' && updateFleeing(dt);
  if (state === 'elevator') updateElevator(dt);
  if (state === 'elevator2') updateElevator2(dt);
  const scriptedDeath = !fleeing && state !== 'menu' && poseScriptedDeath(dt);
  if (state === 'menu') menuDrift(dt);
  else if (!fleeing && !scriptedDeath && !pointerLocked() && (state === 'play' || state === 'elevator' || state === 'elevator2')) keyboardLook(dt);
  applyCameraOrientation();
  const l5FlightCutscene = level5Active && l5Step === 'flight' && l5FlightT < 4.5 && !params.has('selftest');
  const l5PostBoomCutscene = level5Active && l5Step === 'postboom' && l5PostBoomT < 2.8 && !params.has('selftest');
  const l5BlowCutscene = level5Active && l5Step === 'blown' && l5BlowT < 3.2 && !params.has('selftest');
  const l5LaunchCutscene = level5Active && l5Step === 'launching' && l5LaunchT < 3.6 && !params.has('selftest');
  if (state === 'play' && !fleeing && !scriptedDeath && !tunerOpen && !l4MuthurOpen && !l4RetinaOpen && !l4FhLatchEgg && !l5FlightCutscene && !l5PostBoomCutscene && !l5BlowCutscene && !l5LaunchCutscene && brettSceneState !== 'playing' && ashSceneState !== 'playing') movePlayer(dt);
  if (l4RetinaOpen && state === 'play') updateRetinaScan(dt);
  if (tunerOpen && state === 'play') {
    tunerTick += dt;
    if (tunerTick >= 0.42) {
      tunerTick -= 0.42;
      tunerIdx = (tunerIdx + 1) % TUNER_SYMBOLS.length;
      blip(420, 0.025, 'triangle', 0.025);
      renderSecurityTuner();
    }
  }
  updateAllGlbAlienMixers(dt);
  if (survivorActive) {
    if (state === 'joeDying') updateJoeDeath(dt);
    else if (state === 'skelDying') updateSkelDeath(dt);
    else updateSurvivor(dt);
    updateMotionTracker(dt);
  } else if (level3Active) {
    if (elev2DoorMesh) elev2DoorMesh.position.y += (3.85 - elev2DoorMesh.position.y) * (1 - Math.exp(-dt * 8));
    updateLevel3(dt);
    if (!scriptedDeath) player.pos.y = LEVEL3_Y + EYE;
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
  if (l5FlightCutscene || l5PostBoomCutscene || l5BlowCutscene) {
    const cu = l5FlightCutscene ? smooth(l5FlightT, 0, 4.5) : (l5PostBoomCutscene ? smooth(l5PostBoomT, 0, 2.8) : smooth(l5BlowT, 0, 3.2));
    camera.position.set(
      l5ShuttleOffsetX + lerp(8.4, 7.2, cu),
      LEVEL3_Y + lerp(2.6, 2.25, cu),
      -87.0 + lerp(3.4, 1.8, cu)
    );
    camera.lookAt(l5ShuttleOffsetX + 1.4, LEVEL3_Y + 1.65, -87.0);
  } else if (l5LaunchCutscene) {
    const cu = smooth(l5LaunchT, 0, 3.6);
    camera.position.set(
      l5ShuttleOffsetX - lerp(10.2, 8.6, cu),
      LEVEL3_Y + lerp(2.8, 2.35, cu),
      -87.0 + lerp(3.8, 2.2, cu)
    );
    camera.lookAt(l5ShuttleOffsetX - 4.2, LEVEL3_Y + 1.25, -87.0);
  } else if (wakeTourOn) {
    updateWakeTour(dt);
  } else if (finalReportOn) {
    updateFinalReport(dt);
  } else {
    camera.position.copy(player.pos);
    if (state === 'play' && !fleeing && !scriptedDeath && (keys.KeyW || keys.KeyA || keys.KeyS || keys.KeyD)) {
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
  updateDoors(dt);
  updateRobots(dt);
  updateJonesy(dt);
  updateExit(dt);
  updateLights(performance.now() * 0.001);
  const birdT = performance.now() * 0.001;
  for (const b of drinkingBirds) {
    const rock = Math.sin(birdT * 1.4 + b.phase) * 0.14;
    const dip = Math.pow(Math.max(0, Math.sin(birdT * 0.7 + b.phase)), 6) * 0.92;
    b.pivot.rotation.x = rock + dip;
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
  if (bridgeCrtFeeds.length > 0 && !upperActive && !level3Active && !survivorActive && !bayActive) {
    bridgeCrtAccum += dt;
    if (bridgeCrtAccum >= 0.12) {
      bridgeCrtAccum = 0;
      for (const feed of bridgeCrtFeeds) {
        feed.draw(feed.ctx, feed.w, feed.h, birdT + feed.phase);
        feed.tex.needsUpdate = true;
      }
    }
  }
  if (jonesyTail) jonesyTail.rotation.y = Math.sin(birdT * 2.2) * 0.35;
  updateHud();
  updateToast();
  if (state === 'play') {
    creakIn -= dt;
    if (creakIn < 0) { creakIn = 9 + Math.random() * 10; noiseBurst(0.4, 0.03, 300); }
    maybePlayXenoBackstage(dt);
    if (!upperActive && !level3Active && !survivorActive && airlockDoorMesh && !bayActive) {
      const goalY = cargoDoorOpen ? 3.6 : 1.1;
      airlockDoorMesh.position.y += (goalY - airlockDoorMesh.position.y) * (1 - Math.exp(-dt * 10));
    }
    if (parkerChaseState === 'chasing') updateParkerChase(dt);
    if (lambertChaseState === 'running') updateLambertChase(dt);
    if (bridgeVisited && ashVisited && cargoDoorOpen && lambertChaseState === 'done' && exitLift > 0.92 && player.pos.z < AIR_END + 0.5 && !bayActive) enterCargoBay();
    if (bayActive) updateCargoBay(dt);
  }
  holdWakeDoors();
}

const LIGHT_POOL_SIZE = 10;
const virtualPointLights = [];
const pointLightPool = [];
const _vLightWorldPos = new THREE.Vector3();
const _vLightPoolBuf = [];

function initVirtualPointLights() {
  scene.traverse((obj) => {
    if (!obj.isPointLight || obj.userData._isPoolLight || obj.userData._keepRealLight) return;
    obj.userData._virtVisible = obj.visible;
    Object.defineProperty(obj, 'visible', {
      get() { return false; },
      set(v) { obj.userData._virtVisible = !!v; },
      configurable: true
    });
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
    if (vl.parent && !isObjTreeVisible(vl.parent)) continue;
    vl.getWorldPosition(_vLightWorldPos);
    const dx = _vLightWorldPos.x - cx;
    const dy = _vLightWorldPos.y - cy;
    const dz = _vLightWorldPos.z - cz;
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
    slot.x = _vLightWorldPos.x;
    slot.y = _vLightWorldPos.y;
    slot.z = _vLightWorldPos.z;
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

function render() {
  const desiredFar = level5Active ? 260 : 95;
  if (camera.far !== desiredFar) {
    camera.far = desiredFar;
    camera.updateProjectionMatrix();
  }
  updatePointLightPool();
  renderer.render(scene, camera);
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

function playMotionBlip(isRed, volOverride) {
  if (shot || params.has('selftest')) return;
  if (!motionBlipSnd) motionBlipSnd = new Audio('assets/audio/motion%20tracker%20blip.mp3');
  motionBlipSnd.volume = volOverride != null ? clamp(volOverride, 0.1, 1.0) : (isRed ? 0.85 : 0.55);
  motionBlipSnd.playbackRate = isRed ? 1.18 : 1.0;
  try { motionBlipSnd.currentTime = 0; } catch (e) {}
  const playing = motionBlipSnd.play();
  if (playing && playing.catch) playing.catch(() => {});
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

function updateVentMoveAudio(moving) {
  if (shot || params.has('selftest')) return;
  if (!survivorActive || !survInVent || !moving || state !== 'play') {
    if (ventMoveSnd && !ventMoveSnd.paused) ventMoveSnd.pause();
    return;
  }
  if (!ventMoveSnd) {
    ventMoveSnd = new Audio('assets/audio/slow%20movement%20in%20vents%2C%20muffled%20hiss.mp3');
    ventMoveSnd.loop = true;
  }
  ventMoveSnd.volume = 0.72;
  if (ventMoveSnd.paused) {
    const playing = ventMoveSnd.play();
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
  return [bridgeDallasSitGroup, bridgeLambertGroup, bridgeParkerGroup, bridgeBrettGroup, ashAliveGroup];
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
  const skipTour = (opts && opts.skipTour) || params.has('selftest') || params.has('endingtest') || !!shot;
  state = skipTour ? 'play' : 'waking';
  document.getElementById('menu').classList.add('hidden');
  if (skipTour && !params.has('selftest') && !params.has('endingtest') && !params.has('waketest')) {
    const lock = canvas.requestPointerLock && canvas.requestPointerLock();
    if (lock && lock.catch) lock.catch(() => {});
  }
  try {
    audioCtx();
    startAlertLoop();
    if (!screamFirstSnd) screamFirstSnd = new Audio('assets/audio/scream-first.mp3');
    if (!zombieSnd) zombieSnd = new Audio('assets/audio/zombie.mp3');
    if (!finalScreamSnd) finalScreamSnd = new Audio('assets/audio/final-scream.mp3');
    if (!manScreamSnd) manScreamSnd = new Audio('assets/audio/man-scream.mp3');
    if (!catMeowSnd) catMeowSnd = new Audio('assets/audio/cat-meow.mp3');
    if (!catMeow1Snd) catMeow1Snd = new Audio('assets/audio/cat-meow-1.mp3');
    if (!crowdChatterSnd) crowdChatterSnd = new Audio('assets/audio/crowd-background-chatter.mp3');
    if (!alienSnd) alienSnd = new Audio('assets/audio/xenomorph-screech.mp3');
    if (!robotMiniSnd) robotMiniSnd = new Audio('assets/audio/robot-mini.mp3');
    if (!wailGirlSnd) wailGirlSnd = new Audio('assets/audio/wail-girl.mp3');
    if (!footstepsSnd) footstepsSnd = new Audio('assets/audio/footsteps.mp3');
    if (!giantFootstepsSnd) giantFootstepsSnd = new Audio('assets/audio/alien-footsteps.mp3');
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
    if (!sharpButtonSnd) sharpButtonSnd = new Audio('assets/audio/sharp-button.mp3');
    if (!ashCanYouHearMeSnd) ashCanYouHearMeSnd = new Audio('assets/audio/ash-can-you-hear-me.mp3');
    if (!xenoBackstageSnd) xenoBackstageSnd = new Audio('assets/audio/xeno-moving-backstage-01.mp3');
    if (!facehuggerThrillSnd) facehuggerThrillSnd = new Audio('assets/audio/facehugger-trill.mp3');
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
    catMeowSnd.volume = 0.9;
    catMeow1Snd.volume = 0.9;
    crowdChatterSnd.loop = true;
    crowdChatterSnd.volume = 0.85;
    alienSnd.volume = 0.8;
    robotMiniSnd.volume = 0.9;
    wailGirlSnd.volume = 1;
    footstepsSnd.volume = 0.7;
    giantFootstepsSnd.volume = 0.95;
    glassBreakSnd.volume = 0.95;
    elevatorSnd.volume = 0.85;
    wakeAmbienceSnd.volume = 0.85;
    distantTrainHornSnd.volume = 0.85;
    trainRumbleSnd.volume = 0.6;
    trainHornSnd.volume = 0.95;
    alienTrainSmushSnd.volume = 1;
    trainIronLeverSnd.volume = 0.95;
    sharpButtonSnd.volume = 0.9;
    ashCanYouHearMeSnd.volume = 0.95;
    xenoBackstageSnd.volume = 0.9;
    facehuggerThrillSnd.volume = 0.95;
    fireBurningSnd.volume = 0.95;
    lockerBreathingSnd.volume = 0.85;
    primeClip(screamFirstSnd);
    primeClip(zombieSnd);
    primeClip(finalScreamSnd);
    primeClip(manScreamSnd);
    primeClip(catMeowSnd);
    primeClip(catMeow1Snd);
    primeClip(crowdChatterSnd);
    primeClip(alienSnd);
    primeClip(robotMiniSnd);
    primeClip(wailGirlSnd);
    primeClip(footstepsSnd);
    primeClip(giantFootstepsSnd);
    primeClip(glassBreakSnd);
    primeClip(elevatorSnd);
    primeClip(wakeAmbienceSnd);
    primeClip(distantTrainHornSnd);
    primeClip(trainRumbleSnd);
    primeClip(trainHornSnd);
    primeClip(alienTrainSmushSnd);
    primeClip(trainIronLeverSnd);
    primeClip(sharpButtonSnd);
    primeClip(ashCanYouHearMeSnd);
    primeClip(xenoBackstageSnd);
    primeClip(facehuggerThrillSnd);
    primeClip(fireBurningSnd);
    primeClip(lockerBreathingSnd);
  } catch (e) { /* audio priming is best-effort */ }
  if (!skipTour) beginWakeTour();
}

function boot() {
  installGrain();
  buildBlood();
  buildDrool();
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const maxDpr = Math.min(window.devicePixelRatio || 1, 1.25);
  renderer._curDpr = maxDpr;
  renderer._maxDpr = maxDpr;
  renderer.setPixelRatio(maxDpr);
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  if ('useLegacyLights' in renderer) renderer.useLegacyLights = true;

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x07080b);
  scene.fog = new THREE.FogExp2(0x07080b, 0.03);
  try { scene.environment = buildEnvironment(); } catch (e) { /* glossy shell still renders */ }

  camera = new THREE.PerspectiveCamera(68, window.innerWidth / Math.max(1, window.innerHeight), 0.08, 260);
  scene.add(camera);
  flash = new THREE.SpotLight(0xfff1d6, 2.5, 22, 0.52, 0.42, 1.2);
  flash.castShadow = true;
  flash.shadow.mapSize.set(512, 512);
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
  doors = planDoors();
  buildTarget = level1Group;
  buildHall();
  buildAlien();
  buildTarget = level2Group;
  buildUpperDeck();
  survivorGroup = new THREE.Group();
  survivorGroup.visible = false;
  scene.add(survivorGroup);
  buildTarget = survivorGroup;
  buildSurvivorBasement();
  buildTarget = null;
  buildTarget = scene;
  if (elev2Group) elev2Group.visible = false;
  initVirtualPointLights();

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
  if (state === 'play' && renderer && !params.has('selftest') && !params.has('endingtest') && !params.has('waketest') && rawDt > 0 && rawDt < 0.2) {
    loop._accum = (loop._accum || 0) + rawDt;
    loop._frames = (loop._frames || 0) + 1;
    if (loop._frames >= 45) {
      const avgDt = loop._accum / loop._frames;
      loop._accum = 0;
      loop._frames = 0;
      const cdUntil = loop._dprCooldown || 0;
      if (now >= cdUntil) {
        let nextDpr = renderer._curDpr;
        if (avgDt > 1 / 38 && renderer._curDpr > 0.85) {
          nextDpr = renderer._curDpr > 1.05 ? 1.0 : 0.85;
          loop._dprCooldown = now + 3000;
        } else if (avgDt < 1 / 56 && renderer._curDpr < renderer._maxDpr) {
          nextDpr = renderer._curDpr < 0.95 ? 1.0 : renderer._maxDpr;
          loop._dprCooldown = now + 6000;
        }
        if (nextDpr !== renderer._curDpr) {
          renderer._curDpr = nextDpr;
          renderer.setPixelRatio(nextDpr);
          renderer.setSize(window.innerWidth, window.innerHeight, false);
        }
      }
    }
  }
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
    player.pos.set(L5_BAY_SHIFT_X - 9.5, LEVEL3_Y + EYE, -87.0);
    update(1 / 60);
    assert(level5Active && inside(L5_BAY_SHIFT_X - 6.0, -87.0) && inside(L5_BAY_SHIFT_X - 3.6, -87.0) && inside(L5_BAY_SHIFT_X - 3.25, -87.0) && inside(L5_BAY_SHIFT_X, -87.0), 'Narcissus shuttle bay, doorway, and interior are walkable');
    player.pos.set(L5_BAY_SHIFT_X + 1.2, LEVEL3_Y + EYE, -87.0);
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
    player.pos.set(L5_BAY_SHIFT_X + 1.2, LEVEL3_Y + EYE, -87.0);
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
    assert(state === 'play' && level5Active && l5Step === 'bay' && player.pos.x > L5_BAY_SHIFT_X - 3.5, 'restartLevel resumes pod escape');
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
  if (cryoCrtStandbyTex) for (const m of cryoCrtMats) { m.emissiveMap = cryoCrtStandbyTex; m.needsUpdate = true; }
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
    ashCrtScreen.material.emissiveMap = ashCrtStandbyTex;
    ashCrtScreen.material.needsUpdate = true;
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
  if (l2JonesyGroup) { l2JonesyGroup.visible = true; l2JonesyGroup.position.set(L5_BAY_SHIFT_X - 3.8, LEVEL3_Y, -87.0); }
  l4MuthurDoorUnlocked = true;
  l4MuthurDoorLift = 1;
  if (l4MuthurDoorMesh) l4MuthurDoorMesh.position.y = LEVEL3_Y + 1.30 + 2.6;
  if (l4ExitDoorMesh) l4ExitDoorMesh.position.y = LEVEL3_Y + 1.18 + 2.5;
  if (l4BayDoorMesh) l4BayDoorMesh.position.y = LEVEL3_Y + 1.18 + 2.5;
  l5ShuttleOffsetX = L5_BAY_SHIFT_X;
  if (narcissusGroup) { narcissusGroup.position.set(L5_BAY_SHIFT_X, 0, 0); narcissusGroup.rotation.y = 0; }
  if (l4MuthurScreen && l4MuthurOverrideTex) {
    l4MuthurScreen.material.emissiveMap = l4MuthurOverrideTex;
    l4MuthurScreen.material.needsUpdate = true;
  }
  player.pos.set(L5_BAY_SHIFT_X - 2.5, LEVEL3_Y + EYE, -87.0);
  yaw = yawForForward(new THREE.Vector3(1, 0, 0));
  pitch = 0;
  roll = 0;
  if (alertLoop) alertLoop.volume = 0.45;
  hydraulic();
  toast('LEVEL 5 — ESCAPE POD');
}

document.getElementById('play').addEventListener('click', startGame);
const playL1Btn = document.getElementById('play-l1');
if (playL1Btn) playL1Btn.addEventListener('click', startGame);
const playL1BridgeBtn = document.getElementById('play-l1-bridge');
if (playL1BridgeBtn) playL1BridgeBtn.addEventListener('click', startLevel1Bridge);
const playL1MaintBtn = document.getElementById('play-l1-maint');
if (playL1MaintBtn) playL1MaintBtn.addEventListener('click', startLevel1Maint);
const playL2Btn = document.getElementById('play-l2');
if (playL2Btn) playL2Btn.addEventListener('click', startLevel2);
const playL3Btn = document.getElementById('play-l3');
if (playL3Btn) playL3Btn.addEventListener('click', startLevel3);
const playL4Btn = document.getElementById('play-l4');
if (playL4Btn) playL4Btn.addEventListener('click', startLevel4);
const playPodBtn = document.getElementById('play-pod');
if (playPodBtn) playPodBtn.addEventListener('click', startLevel5);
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
  return survVentFloor === 2 ? (SURV_Y2 + 0.15) : (SURV_Y + 0.15);
}

function survVentInside(x, z) {
  const dx = x - SURV_X;
  const inWestSpine = dx >= -18.25 + R && dx <= -16.95 - R && z >= -11.45 + R && z <= 15.85 - R;
  const inEastSpine = dx >= 16.95 + R && dx <= 18.25 - R && z >= -11.45 + R && z <= 15.85 - R;
  const inNorthCross = dx >= -18.25 + R && dx <= 18.25 - R && z >= -11.45 + R && z <= -10.15 - R;
  const inSouthCross = dx >= -18.25 + R && dx <= 18.25 - R && z >= 14.55 + R && z <= 15.85 - R;
  const inStub1 = survVentFloor === 1 && dx >= -17.6 && dx <= -16.46 - R && z >= -2.65 + R && z <= -1.35 - R;
  const inStub2 = survVentFloor === 2 && dx >= -17.6 && dx <= -16.46 - R && z >= 5.35 + R && z <= 6.65 - R;
  const inStub3 = survVentFloor === 1 && dx >= 16.46 + R && dx <= 17.6 && z >= -2.65 + R && z <= -1.35 - R;
  const inStub4 = survVentFloor === 2 && dx >= 16.46 + R && dx <= 17.6 && z >= -8.65 + R && z <= -7.35 - R;
  return inWestSpine || inEastSpine || inNorthCross || inSouthCross || inStub1 || inStub2 || inStub3 || inStub4;
}

function survGroundY(x, z) {
  if (survInVent) return survVentGroundY(x, z);
  const dx = x - SURV_X;
  const onUpper = (player.pos.y - survEyeCur) >= 1.8;
  if (Math.abs(dx) <= 2.1 && z >= -7.5 && z <= 6.0) {
    if (onUpper || z >= 3.0 || (player.pos.y - survEyeCur) > 0.25) {
      const u = clamp((4.5 - z) / 10.5, 0, 1);
      return SURV_Y + u * SURV_Y2;
    }
  }
  return onUpper ? SURV_Y2 : SURV_Y;
}

function isPlayerHiddenInSurvLocker() {
  if (survInVent) return false;
  const dx = player.pos.x - SURV_X;
  const onUpper = (player.pos.y - survEyeCur) >= 1.8;
  if (!onUpper && !survLocker1Open && dx < -15.1 && player.pos.z >= 1.0 && player.pos.z <= 2.8) return true;
  if (!onUpper && !survLocker3Open && dx > 15.1 && player.pos.z >= 1.0 && player.pos.z <= 2.8) return true;
  if (onUpper && !survLocker2Open && dx > 15.1 && player.pos.z >= -4.6 && player.pos.z <= -2.8) return true;
  return false;
}

function isPlayerHiddenInSurvVent() {
  return survivorActive && survInVent;
}

function survInside(x, z) {
  if (survInVent) return survVentInside(x, z);
  const dx = x - SURV_X;
  const onUpper = (player.pos.y - survEyeCur) >= 1.8;
  if (Math.abs(dx) <= 2.0 - R && z >= -7.5 && z <= 6.0) {
    if (survStairDoorDrop > 0.45 && z >= 4.9 && z <= 6.0 && !onUpper) return false;
    if (!onUpper && z < -6.7 && (player.pos.y - EYE) < 1.8) return false;
    if (onUpper && z > 5.0 && (player.pos.y - EYE) >= 1.8) return false;
    return true;
  }
  if (!onUpper) {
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
    const inLocker1 = ((survLocker1Open && dx <= -14.9) || (!survLocker1Open && player.pos.x - SURV_X < -15.1 && dx <= -15.35)) && dx >= -16.35 + R && z >= 1.3 + R && z <= 2.5 - R;
    const inSupplyGap = dx >= 11.4 && dx <= 12.6 && z >= -1.0 + R && z <= 1.0 - R;
    const onLocker3Box = dx > 15.22 - R && dx < 16.5 + R && z > 1.15 - R && z < 2.65 + R;
    const inSupply = dx >= 12.0 + R && dx <= 16.5 - R && z >= -3.0 + R && z <= 3.0 - R && !onLocker3Box;
    const inLocker3 = ((survLocker3Open && dx >= 14.9) || (!survLocker3Open && player.pos.x - SURV_X > 15.1 && dx >= 15.35)) && dx <= 16.35 - R && z >= 1.3 + R && z <= 2.5 - R;
    return inReady || inReadyGap || inSouth || inWest || inEast || inNorth || inStoreGap || inStore || inLocker1 || inSupplyGap || inSupply || inLocker3;
  }
  const inNorth2 = dx >= -12.0 + R && dx <= 12.0 - R && z >= -10.0 + R && z <= -7.0 - R;
  const inWest2 = dx >= -12.0 + R && dx <= -9.0 - R && z >= -10.0 + R && z <= 9.5 - R;
  const inEast2 = dx >= 9.0 + R && dx <= 12.0 - R && z >= -10.0 + R && z <= 9.5 - R;
  const inSouth2 = dx >= -12.0 + R && dx <= 12.0 - R && z >= 6.5 + R && z <= 9.5 - R;
  const inDataGap = dx >= 11.4 && dx <= 12.6 && z >= -7.0 + R && z <= -3.0 - R;
  const onDataTerm = dx > 14.45 - R && dx < 15.55 + R && z > -7.05 - R && z < -5.95 + R;
  const onLocker2Box = dx > 15.22 - R && dx < 16.5 + R && z > -4.45 - R && z < -2.95 + R;
  const inData = dx >= 12.0 + R && dx <= 16.5 - R && z >= -9.0 + R && z <= -3.0 - R && !onDataTerm && !onLocker2Box;
  const inLocker2 = ((survLocker2Open && dx >= 14.9) || (!survLocker2Open && player.pos.x - SURV_X > 15.1 && dx >= 15.35)) && dx <= 16.35 - R && z >= -4.3 + R && z <= -3.1 - R;
  const inGenGap = dx >= -12.6 && dx <= -11.4 && z >= 3.0 + R && z <= 5.0 - R;
  const onGen = dx > -16.1 - R && dx < -14.2 + R && z > 3.1 - R && z < 4.9 + R;
  const onDesk2 = dx > -14.0 - R && dx < -12.6 + R && z > 1.2 - R && z < 2.4 + R;
  const inGen = dx >= -16.5 + R && dx <= -12.0 - R && z >= 1.0 + R && z <= 7.0 - R && !onGen && !onDesk2;
  const inElevGap = survElevDoorOpen > 0.75 && Math.abs(dx) <= 1.0 - R && z >= 8.8 && z <= 10.2;
  const inElev = survElevDoorOpen > 0.75 && Math.abs(dx) <= 1.4 - R && z >= 9.6 + R && z <= 12.6 - R;
  return inNorth2 || inWest2 || inEast2 || inSouth2 || inDataGap || inData || inLocker2 || inGenGap || inGen || inElevGap || inElev;
}

function buildSurvivorBasement() {
  const sx = SURV_X;
  const y1 = SURV_Y;
  const y2 = SURV_Y2;
  const h = 3.2;
  const flMat = repeatedMat(sharedFloorTex, 6, 6, 0.84, 0.18);
  const wlMat = repeatedMat(sharedWallTex, 5, 2, 0.82, 0.18);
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
  survReadyDoorMesh = box(1.66, 2.38, 0.1, sx, y1 + 1.19, 9.96, trimMat, true);
  survReadyDoorMesh.userData.kind = 'survReadyDoor';
  interactables.push(survReadyDoorMesh);
  dressNostromoDoor(survReadyDoorMesh, 1.66, 2.38, 0.1, { axis: 'z', icons: ['bulkhead', 'lifeSupport', 'hazard'], led: 'amber' });
  const rLight = new THREE.PointLight(0x9effc8, 1.3, 8, 1.6);
  rLight.position.set(sx, y1 + 2.6, 12.1);
  addObj(rLight);
  addFramedPoster(sx, y1 + 1.85, 14.12, Math.PI, 'SURVIVOR MODE', 'THE BASEMENT // RESTART POWER', '#ff4d3a');

  // Ready Room Flamethrower pickup (floating, 100% fuel)
  survFlamePickup = new THREE.Group();
  survFlamePickup.position.set(sx - 1.2, y1 + 0.85, 12.4);
  survFlamePickup.rotation.y = 0.4;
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
  survFlamePickup.userData.halo = { ring: sftRing, beacon: sftBeacon, light: sftLight, baseY: y1 + 0.85, phase: 0 };
  survFlamePickup.add(ftBody, ftTank, sftBeacon, sftRing, sftLight);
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
  survTrackerPickup.userData.halo = { ring: smtRing, beacon: smtBeacon, light: smtLight, baseY: y1 + 0.85, phase: 2.1 };
  survTrackerPickup.add(mtBody, mtBezel, mtScr, mtGrip, mtAnt, smtBeacon, smtRing, smtLight);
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
  box(24.0, h, 0.18, sx, y1 + h / 2, -10.0 - 0.09, wlMat, false);
  box(10.2, h, 0.18, sx - 6.9, y1 + h / 2, 8.5 + 0.09, wlMat, false);
  box(10.2, h, 0.18, sx + 6.9, y1 + h / 2, 8.5 + 0.09, wlMat, false);
  box(0.18, h, 7.5, sx + 12.0 + 0.09, y1 + h / 2, 4.75, wlMat, false);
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
  survCard1Group.position.set(sx - 14.8, y1 + 0.78, -0.55);
  addObj(survCard1Group);
  survCard1Group.add(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.015, 0.16), cardMat));
  const c1Hit = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.5, 0.6), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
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
    const entry = { root, mixer: null, action: null, dur: 1.25, openT: 0, idx };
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
    }
    if (glbLockerBuffer) {
      attachLocker(glbLockerBuffer);
    } else {
      if (!glbLockerLoading) {
        glbLockerLoading = true;
        fetch('assets/models/alien_isolation_locker.glb')
          .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
          .then((buf) => {
            glbLockerBuffer = buf;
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
  // Hiding Locker #3 (Supply Room)
  survLocker3Door = makeSurvGlbLocker(sx + 15.88, y1, 1.9, -Math.PI / 2, 'survLocker3', 3);
  const lk3Btn = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.08), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x4ef0ff, emissiveIntensity: 1.3 }));
  lk3Btn.position.set(sx + 15.55, y1 + 1.35, 2.52);
  addObj(lk3Btn);
  const lk3InHit = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 0.4), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
  lk3InHit.position.set(sx + 15.55, y1 + 1.35, 2.45);
  lk3InHit.layers.set(1); lk3InHit.userData.kind = 'survLocker3';
  addObj(lk3InHit); interactables.push(lk3InHit);

  // Seegson Working Joe (Lower Floor patrol)
  survJoeGroup = new THREE.Group();
  survJoeGroup.position.set(sx + 10.5, y1, -8.5);
  survJoeGroup.visible = false;
  addObj(survJoeGroup);
  const joeSkinMat = new THREE.MeshStandardMaterial({ color: 0x767c82, roughness: 0.36, metalness: 0.22 });
  const joeBrownMat = new THREE.MeshStandardMaterial({ color: 0x3e2a1d, roughness: 0.76 });
  const joePantsMat = new THREE.MeshStandardMaterial({ color: 0x352419, roughness: 0.80 });
  const joeOrangeMat = new THREE.MeshStandardMaterial({ color: 0xd95a1e, roughness: 0.48 });
  const joeBlackMat = new THREE.MeshStandardMaterial({ color: 0x16181b, roughness: 0.58 });
  const joeZipMat = new THREE.MeshStandardMaterial({ color: 0x8a929a, metalness: 0.75, roughness: 0.3 });
  const joeEyeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 3.0 });
  function makeJoeLeg(side) {
    const lg = new THREE.Group();
    lg.position.set(side * 0.11, 0.88, 0);
    const thigh = capsuleMesh(v3(0, 0, 0), v3(0, -0.42, 0), 0.082, joePantsMat);
    const shin = capsuleMesh(v3(0, -0.42, 0), v3(0, -0.78, 0), 0.072, joePantsMat);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.72, 0.032), joeOrangeMat);
    stripe.position.set(side * 0.078, -0.38, 0);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.24), joeBlackMat);
    boot.position.set(0, -0.82, -0.04);
    lg.add(thigh, shin, stripe, boot);
    survJoeGroup.add(lg);
    return lg;
  }
  survJoeLeftLeg = makeJoeLeg(-1);
  survJoeRightLeg = makeJoeLeg(1);
  const jTorso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.54, 0.24), joeBrownMat);
  jTorso.position.set(0, 1.16, 0); survJoeGroup.add(jTorso);
  const jZip = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.52, 0.015), joeZipMat);
  jZip.position.set(0, 1.16, -0.122); survJoeGroup.add(jZip);
  for (const [px, py] of [[-0.11, 1.25], [0.11, 1.25], [-0.11, 1.01], [0.11, 1.01]]) {
    const pkt = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.10, 0.025), joeBrownMat);
    pkt.position.set(px, py, -0.125); survJoeGroup.add(pkt);
    const pTrim = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.018, 0.028), joeBlackMat);
    pTrim.position.set(px, py + 0.042, -0.126); survJoeGroup.add(pTrim);
  }
  const jShoulderOrange = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.11, 0.255), joeOrangeMat);
  jShoulderOrange.position.set(0, 1.38, 0); survJoeGroup.add(jShoulderOrange);
  const jShoulderBlack = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.05, 0.26), joeBlackMat);
  jShoulderBlack.position.set(0, 1.31, 0); survJoeGroup.add(jShoulderBlack);
  const jCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.12, 0.08, 12), joeBlackMat);
  jCollar.position.set(0, 1.46, 0); survJoeGroup.add(jCollar);
  const jBadgeTex = makeCanvas(128, 48, (g, w, ch) => {
    g.fillStyle = '#16181b'; g.fillRect(0, 0, w, ch);
    g.fillStyle = '#d95a1e'; g.fillRect(0, 0, w, 8);
    g.fillStyle = '#ffffff'; g.font = '700 20px ui-monospace, monospace'; g.textAlign = 'center'; g.fillText('SEEGSON', w / 2, 34);
  });
  const jBadge = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.042), new THREE.MeshBasicMaterial({ map: jBadgeTex }));
  jBadge.position.set(0.11, 1.32, -0.132); jBadge.rotation.y = Math.PI; survJoeGroup.add(jBadge);
  function makeJoeArm(side) {
    const ag = new THREE.Group();
    ag.position.set(side * 0.26, 1.38, 0);
    const upper = capsuleMesh(v3(0, 0, 0), v3(0, -0.24, 0), 0.058, joeOrangeMat);
    const lower = capsuleMesh(v3(0, -0.24, 0), v3(0, -0.46, 0), 0.052, joeBrownMat);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.04, 10), joeBlackMat);
    cuff.position.set(0, -0.45, 0);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), joeSkinMat);
    hand.position.set(0, -0.52, 0);
    ag.add(upper, lower, cuff, hand);
    survJoeGroup.add(ag);
    return ag;
  }
  survJoeLeftArm = makeJoeArm(-1);
  survJoeRightArm = makeJoeArm(1);
  const jHead = new THREE.Mesh(new THREE.SphereGeometry(0.125, 16, 14), joeSkinMat);
  jHead.scale.set(0.92, 1.12, 0.96); jHead.position.set(0, 1.61, 0); survJoeGroup.add(jHead);
  survJoeLeftEye = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), joeEyeMat);
  survJoeLeftEye.position.set(-0.042, 1.63, -0.115); survJoeGroup.add(survJoeLeftEye);
  survJoeRightEye = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), joeEyeMat.clone());
  survJoeRightEye.position.set(0.042, 1.63, -0.115); survJoeGroup.add(survJoeRightEye);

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

  // Central Stairwell (dx in [-2.0, 2.0], z in [-7.0, 5.5]) climbing from y1=0 at z=4.5 to y2=3.6 at z=-6.0
  box(0.18, h + y2, 12.5, sx - 2.0 - 0.09, (h + y2) / 2, -0.75, wlMat, false);
  box(0.18, h + y2, 12.5, sx + 2.0 + 0.09, (h + y2) / 2, -0.75, wlMat, false);
  const stairStripMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x4ef0ff, emissiveIntensity: 1.15 });
  for (let i = 0; i <= 14; i++) {
    const u = i / 14;
    const sz = 4.5 - u * 10.5;
    const sy = u * y2;
    box(4.0, 0.24, 0.9, sx, sy - 0.12, sz, flMat, false);
    box(3.8, 0.025, 0.06, sx, sy + 0.01, sz + 0.36, stairStripMat, false);
  }
  box(4.0, 0.24, 1.4, sx, y2 - 0.12, -6.5, flMat, false);
  box(4.0, 0.24, 1.4, sx, y1 - 0.12, 5.0, flMat, false);
  for (const [stY, stZ] of [[y1 + 2.6, 4.0], [y1 + 4.4, -0.75], [y2 + 2.6, -5.5]]) {
    const sl = new THREE.PointLight(0x9eeeff, 1.35, 10, 1.5);
    sl.position.set(sx, stY, stZ);
    addObj(sl);
  }
  // Stairwell Lockdown Shutter & Keypad
  survStairDoorMesh = box(3.96, 3.0, 0.12, sx, y1 + 6.2, 5.45, trimMat, true);
  dressNostromoDoor(survStairDoorMesh, 3.96, 3.0, 0.12, { axis: 'z', icons: ['bulkhead', 'hazard', 'nonPressurized'], led: 'red' });
  box(0.32, 1.2, 0.32, sx + 2.25, y1 + 0.6, 5.7, trimMat, true);
  survLockdownLight = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshStandardMaterial({ color: 0x220000, emissive: 0xff2a20, emissiveIntensity: 1.5 }));
  survLockdownLight.position.set(sx + 2.25, y1 + 1.25, 5.7);
  addObj(survLockdownLight);
  const lkHit = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.4, 0.7), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
  lkHit.position.set(sx + 2.25, y1 + 0.9, 5.7);
  lkHit.layers.set(1);
  lkHit.userData.kind = 'survLockdown';
  addObj(lkHit);
  interactables.push(lkHit);

  // Upper Floor Loop Corridors (y2 = 3.6)
  box(24.0, 0.2, 3.0, sx, y2 - 0.1, -8.5, flMat, false);
  box(24.0, 0.2, 3.0, sx, y2 - 0.1, 8.0, flMat, false);
  box(7.0, h, 0.18, sx - 5.5, y2 + h / 2, -7.0, wlMat, false);
  box(7.0, h, 0.18, sx + 5.5, y2 + h / 2, -7.0, wlMat, false);
  box(18.0, h, 0.18, sx, y2 + h / 2, 6.5, wlMat, false);
  box(0.18, h, 13.5, sx - 9.0, y2 + h / 2, -0.25, wlMat, false);
  box(0.18, h, 13.5, sx + 9.0, y2 + h / 2, -0.25, wlMat, false);
  box(3.0, 0.2, 19.5, sx - 10.5, y2 - 0.1, -0.25, flMat, false);
  box(3.0, 0.2, 19.5, sx + 10.5, y2 - 0.1, -0.25, flMat, false);
  box(24.0, 0.16, 19.5, sx, y2 + h + 0.08, -0.25, clMat, false);
  box(24.0, h, 0.18, sx, y2 + h / 2, -10.0 - 0.09, wlMat, false);
  box(11.0, h, 0.18, sx - 6.5, y2 + h / 2, 9.5 + 0.09, wlMat, false);
  box(11.0, h, 0.18, sx + 6.5, y2 + h / 2, 9.5 + 0.09, wlMat, false);
  box(2.0, h - 2.4, 0.18, sx, y2 + 2.4 + (h - 2.4) / 2, 9.5 + 0.09, wlMat, false);
  box(0.18, h, 7.0, sx + 12.0 + 0.09, y2 + h / 2, 6.0, wlMat, false);
  box(0.18, h, 3.0, sx + 12.0 + 0.09, y2 + h / 2, -8.5, wlMat, false);
  box(0.18, h, 6.0, sx + 12.0 + 0.09, y2 + h / 2, 0.0, wlMat, false);
  box(0.18, h, 6.0, sx - 12.0 - 0.09, y2 + h / 2, -7.0, wlMat, false);
  box(0.18, h, 7.0, sx - 12.0 - 0.09, y2 + h / 2, -0.5, wlMat, false);
  box(0.18, h, 4.5, sx - 12.0 - 0.09, y2 + h / 2, 7.25, wlMat, false);
  box(0.18, h - 2.35, 2.0, sx - 12.0 - 0.09, y2 + 2.35 + (h - 2.35) / 2, 4.0, wlMat, false);
  function addSurvSign(x, y, z, rotY, label, colorHex) {
    const stex = makeCanvas(512, 128, (g, w, ch) => {
      g.fillStyle = '#060a0e'; g.fillRect(0, 0, w, ch);
      g.strokeStyle = colorHex; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, ch - 16);
      g.fillStyle = colorHex; g.font = '700 44px ui-monospace, monospace';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(label, w / 2, ch / 2);
    });
    const sm = new THREE.Mesh(
      new THREE.PlaneGeometry(1.5, 0.36),
      new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: stex, emissiveIntensity: 1.25 })
    );
    sm.position.set(x, y, z);
    sm.rotation.y = rotY;
    addObj(sm);
  }
  addSurvSign(sx, y1 + 2.65, 5.56, 0, 'STAIRS UP', '#4ef0ff');
  addSurvSign(sx - 11.88, y1 + 2.65, 0, Math.PI / 2, 'STORAGE', '#e6b15a');
  addSurvSign(sx + 11.88, y1 + 2.65, 0, -Math.PI / 2, 'SUPPLY ROOM', '#4ef0ff');
  addSurvSign(sx - 11.88, y2 + 2.65, 4.0, Math.PI / 2, 'GENERATOR', '#ff9a3a');
  addSurvSign(sx + 11.88, y2 + 2.65, -6.0, -Math.PI / 2, 'DATA ROOM', '#4ef0ff');
  addSurvSign(sx, y2 + 2.65, 9.48, Math.PI, 'ELEVATOR', '#39ff88');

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
  survCard2Group.position.set(sx - 13.3, y2 + 0.78, 1.8);
  addObj(survCard2Group);
  survCard2Group.add(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.015, 0.16), cardMat));
  const c2Hit = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.5, 0.6), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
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


  // Central Elevator Exit (y2, dx in [-1.4, 1.4], z in [9.59, 12.6])
  box(2.8, 0.2, 3.01, sx, y2 - 0.1, 11.095, flMat, false);
  box(2.8, 0.16, 3.01, sx, y2 + h + 0.08, 11.095, clMat, false);
  box(2.8, h, 0.18, sx, y2 + h / 2, 12.6 + 0.09, wlMat, false);
  box(0.18, h, 3.01, sx - 1.4 - 0.09, y2 + h / 2, 11.095, wlMat, false);
  box(0.18, h, 3.01, sx + 1.4 + 0.09, y2 + h / 2, 11.095, wlMat, false);
  survElevDoorMesh = box(2.0, 2.4, 0.1, sx, y2 + 1.2, 9.59, trimMat, true);
  survElevDoorMesh.userData.kind = 'survElev';
  interactables.push(survElevDoorMesh);
  dressNostromoDoor(survElevDoorMesh, 2.0, 2.4, 0.1, { axis: 'z', iris: true, icons: ['airlock', 'lifeSupport', 'hazard'], led: 'red' });
  survElevLight = new THREE.PointLight(0xff2a20, 1.6, 8, 1.6);
  survElevLight.position.set(sx, y2 + 2.6, 9.2);
  addObj(survElevLight);

  // Atmospheric basement lighting
  for (const [lx, ly, lz] of [[sx - 10.5, y1 + 2.8, 0], [sx + 10.5, y1 + 2.8, 0], [sx, y1 + 2.8, -8.5], [sx - 10.5, y2 + 2.8, 0], [sx + 10.5, y2 + 2.8, 0], [sx, y2 + 2.8, -8.5], [sx, y2 + 2.8, 8.0]]) {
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
      vl.visible = false;
      grp.add(vl);
      survVentLights.push(vl);
    }
  }

  function addVentXSeg(xa, xb, cy, cz, withLight) {
    const len = Math.abs(xb - xa);
    const cx = (xa + xb) / 2;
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
    addPart(len, dh, 0.08, 0, dh / 2, -dw / 2 - 0.04, ductMat);
    addPart(len, dh, 0.08, 0, dh / 2, dw / 2 + 0.04, ductMat);
    const ribs = Math.max(2, Math.floor(len / 3.0));
    for (let i = 0; i <= ribs; i++) {
      const rx = -len / 2 + (i / ribs) * len;
      addPart(0.08, 0.06, dw + 0.04, rx, dh - 0.02, 0, ribMat);
    }
    if (withLight) {
      const vl = new THREE.PointLight(0xffb86a, 0.65, 14.0, 1.5);
      vl.position.set(0, dh - 0.15, 0);
      vl.visible = false;
      grp.add(vl);
      survVentLights.push(vl);
    }
  }

  function makeVentGrate(n, gx, gy, gz, facingDir) {
    const gg = new THREE.Group();
    gg.position.set(gx, gy + 0.62, gz);
    addObj(gg);
    const frameTop = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 1.28), trimMat);
    frameTop.position.set(0, 0.56, 0);
    const frameBot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 1.28), trimMat);
    frameBot.position.set(0, -0.56, 0);
    const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.12, 0.1), trimMat);
    frameL.position.set(0, 0, -0.59);
    const frameR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.12, 0.1), trimMat);
    frameR.position.set(0, 0, 0.59);
    gg.add(frameTop, frameBot, frameL, frameR);
    for (let sy = -0.34; sy <= 0.36; sy += 0.22) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.022, 1.08), grateMat);
      slat.position.set(0, sy, 0);
      slat.rotation.z = 0.18 * facingDir;
      gg.add(slat);
    }
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.12), ventLedMat);
    led.position.set(0, 0.56, 0.42);
    gg.add(led);
    const hit = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.25, 1.25), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
    hit.layers.set(1);
    hit.userData.kind = 'survVent' + n;
    gg.add(hit);
    interactables.push(hit);
  }

  // Flat same-floor vent loops (Lower Floor: Storage <-> Supply; Upper Floor: Generator <-> Data)
  for (const vy of [vy1, vy2]) {
    addVentZSeg(sx - 17.6, vy, -11.45, vy, 15.85, true, 1, [-10.8, vy === vy1 ? -2.0 : 6.0, 15.2]);
    addVentZSeg(sx + 17.6, vy, -11.45, vy, 15.85, true, -1, [-10.8, vy === vy1 ? -2.0 : -8.0, 15.2]);
    addVentXSeg(sx - 16.95, sx + 16.95, vy, -10.8, true);
    addVentXSeg(sx - 16.95, sx + 16.95, vy, 15.2, true);
  }
  // Room stubs & interactive grates
  addVentXSeg(sx - 16.95, sx - 16.5, vy1, -2.0, false);
  addVentXSeg(sx - 16.95, sx - 16.5, vy2, 6.0, false);
  addVentXSeg(sx + 16.5, sx + 16.95, vy1, -2.0, false);
  addVentXSeg(sx + 16.5, sx + 16.95, vy2, -8.0, false);
  makeVentGrate(1, sx - 16.46, vy1, -2.0, 1);
  makeVentGrate(2, sx - 16.46, vy2, 6.0, 1);
  makeVentGrate(3, sx + 16.46, vy1, -2.0, -1);
  makeVentGrate(4, sx + 16.46, vy2, -8.0, -1);

  survAlien = createAlienRig();
  survAlien.root.position.set(sx + 10.5, y2, -8.5);
  survAlien.root.visible = false;
  survAlien.inner.visible = false;
  survAlien.throat.visible = false;
}

function resetSurvivor() {
  survStarted = false;
  survInVent = false;
  survVentId = 0;
  survVentFloor = 1;
  survEyeCur = EYE;
  hasSurvTracker = false;
  if (survTrackerPickup) survTrackerPickup.visible = true;
  survTrackerOut = false;
  survTrackerLift = 0;
  survTrackerAlertT = 0;
  if (survTrackerGroup) survTrackerGroup.visible = false;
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
  if (survCard1Group) survCard1Group.visible = true;
  if (survCard2Group) survCard2Group.visible = true;
  survDataDeleted = false;
  if (survDataScreen && survDataReadyTex) {
    survDataScreen.material.emissiveMap = survDataReadyTex;
    survDataScreen.material.needsUpdate = true;
  }
  survJoeBurnT = 0;
  survStairLocked = false;
  survStairCountdown = 0;
  survStairDoorDrop = 0;
  closeSecurityTuner();
  if (survStairDoorMesh) survStairDoorMesh.position.y = SURV_Y + 6.2;
  if (survLockdownLight) survLockdownLight.material.emissive.setHex(0xff2a20);
  survGenProgress = 0;
  survGenDone = false;
  if (survGenLever) survGenLever.rotation.z = -0.55;
  if (survGenLight) survGenLight.color.setHex(0xff3828);
  survElevDoorOpen = 0;
  if (survElevDoorMesh) survElevDoorMesh.position.y = SURV_Y2 + 1.2;
  if (survElevLight) survElevLight.color.setHex(0xff2a20);
  survLocker1Open = false;
  survLocker2Open = false;
  survLocker3Open = false;
  hasStunBaton = false;
  stunCharges = 0;
  stunCooldown = 0;
  stunSwingT = 0;
  if (survStunPickup) survStunPickup.visible = true;
  for (const e of survGlbLockers) {
    e.openT = 0;
    if (e.action && e.mixer) { e.action.time = 0; e.mixer.update(0); }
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
    survSkelGroup.rotation.set(0, yawForForward(new THREE.Vector3(-1, 0, 0)), 0);
  }
  const alienStarts = [[SURV_X + 10.5, SURV_Y2, -8.5], [SURV_X - 10.5, SURV_Y2, -8.5], [SURV_X - 10.5, SURV_Y2, 8.0], [SURV_X + 10.5, SURV_Y2, 8.0]];
  const alienIdx = Math.floor(Math.random() * alienStarts.length);
  survAlienState = 'patrol';
  survAlienSearchT = 0; survAlienSearchHissed = false;
  survAlienVentId = 1; survAlienVentT = 0;
  survAlienFloor = 2;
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

function pickupSurvCard(n) {
  if (!survivorActive) return;
  if (n === 1 && !survCard1Got) {
    survCard1Got = true;
    survCards += 1;
    if (survCard1Group) survCard1Group.visible = false;
    scoreBlip();
    toast('CREW ID CARD (' + survCards + '/2) — +3750 PTS');
  } else if (n === 2 && !survCard2Got) {
    survCard2Got = true;
    survCards += 1;
    if (survCard2Group) survCard2Group.visible = false;
    scoreBlip();
    toast('CREW ID CARD (' + survCards + '/2) — +3750 PTS');
  }
}

function interactSurvData() {
  if (!survivorActive || survDataDeleted) return;
  survDataDeleted = true;
  playSharpButton();
  if (survDataScreen && survDataDoneTex) {
    survDataScreen.material.emissiveMap = survDataDoneTex;
    survDataScreen.material.needsUpdate = true;
  }
  scoreBlip();
  toast('SYSTEM DATA DELETED (+7000 PTS)');
}

function renderSecurityTuner() {
  const codeEl = document.getElementById('tuner-code');
  const gridEl = document.getElementById('tuner-grid');
  if (!codeEl || !gridEl) return;
  codeEl.innerHTML = tunerCode.map((sym, i) => {
    const cls = i < tunerStep ? 'tuner-slot locked' : (i === tunerStep ? 'tuner-slot active' : 'tuner-slot');
    return `<div class="${cls}">${sym}</div>`;
  }).join('');
  gridEl.innerHTML = TUNER_SYMBOLS.map((sym, i) => {
    const cls = i === tunerIdx ? 'tuner-cell cursor' : 'tuner-cell';
    return `<div class="${cls}">${sym}</div>`;
  }).join('');
}

function openSecurityTuner(target = 'survLockdown') {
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
  renderSecurityTuner();
  const el = document.getElementById('security-tuner');
  if (el) { el.classList.add('show'); el.setAttribute('aria-hidden', 'false'); }
  if (document.pointerLockElement === canvas) document.exitPointerLock();
  blip(680, 0.08, 'square', 0.06);
}

function closeSecurityTuner() {
  tunerOpen = false;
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

      } else {
        survStairCountdown = 4.0;
        toast('ACCESS GRANTED — STAIRWELL LOCKDOWN IN 4S!');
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

function interactSurvLocker(n) {
  if (!survivorActive) return;
  survUsedLocker = true;
  if (n === 1) survLocker1Open = !survLocker1Open;
  else if (n === 2) survLocker2Open = !survLocker2Open;
  else survLocker3Open = !survLocker3Open;
  hydraulic();
  playDoorSound();
}

function survVentRoomAnchor(n) {
  if (n === 1) return [SURV_X - 15.5, SURV_Y, -2.0, -Math.PI / 2];
  if (n === 2) return [SURV_X - 15.5, SURV_Y2, 6.0, -Math.PI / 2];
  if (n === 3) return [SURV_X + 15.5, SURV_Y, -2.0, Math.PI / 2];
  return [SURV_X + 15.5, SURV_Y2, -8.0, Math.PI / 2];
}

function interactSurvVent(n) {
  if (!survivorActive || state !== 'play') return;
  playVentClimb();
  if (!survInVent) {
    survInVent = true;
    survVentId = n;
    survVentFloor = (n === 2 || n === 4) ? 2 : 1;
    survEyeCur = VENT_EYE;
    const [rx, ry, rz] = survVentRoomAnchor(n);
    const inX = rx < SURV_X ? SURV_X - 17.5 : SURV_X + 17.5;
    player.pos.set(inX, ry + 0.15 + VENT_EYE, rz);
    yaw = rx < SURV_X ? Math.PI / 2 : -Math.PI / 2;
    toast('IN AIR VENTS — CRAWL TO OTHER ROOM');
  } else {
    survInVent = false;
    survEyeCur = EYE;
    stopClip(ventMoveSnd);
    const [rx, ry, rz, outYaw] = survVentRoomAnchor(n);
    player.pos.set(rx, ry + EYE, rz);
    yaw = outYaw;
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
  if (!survivorActive || state !== 'play') return;
  const nowSec = performance.now() * 0.001;
  pulsePickupHalo(survFlamePickup, nowSec);
  pulsePickupHalo(survStunPickup, nowSec);
  pulsePickupHalo(survTrackerPickup, nowSec);
  for (const vl of survVentLights) vl.visible = survInVent;
  const dxL = player.pos.x - SURV_X;
  const inLockerSlits = !survInVent && ((dxL < -15.3 && player.pos.z >= 1.1 && player.pos.z <= 2.7) || (dxL > 15.3 && ((player.pos.z >= 1.1 && player.pos.z <= 2.7) || (player.pos.z >= -4.5 && player.pos.z <= -2.9))));
  survEyeCur = lerp(survEyeCur, survInVent ? VENT_EYE : (inLockerSlits ? 1.86 : EYE), 1 - Math.exp(-dt * 12));
  player.pos.y = survGroundY(player.pos.x, player.pos.z) + survEyeCur;
  const ventMoving = survInVent && (keys.KeyW || keys.KeyS || keys.KeyA || keys.KeyD || (pointerLocked() && (keys.ArrowUp || keys.ArrowDown || keys.ArrowLeft || keys.ArrowRight)));
  updateVentMoveAudio(!!ventMoving);
  survReadyDoorLift += ((survReadyDoorOpen ? 1 : 0) - survReadyDoorLift) * (1 - Math.exp(-dt * 6));
  if (survReadyDoorMesh) survReadyDoorMesh.position.y = SURV_Y + 1.19 + survReadyDoorLift * 2.5;
  survElevDoorOpen += ((survGenDone ? 1 : 0) - survElevDoorOpen) * (1 - Math.exp(-dt * 4));
  if (survElevDoorMesh) survElevDoorMesh.position.y = SURV_Y2 + 1.2 + survElevDoorOpen * 2.5;
  for (const e of survGlbLockers) {
    const want = (e.idx === 1 ? survLocker1Open : (e.idx === 2 ? survLocker2Open : survLocker3Open)) ? 1 : 0;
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
      toast('STAIRWELL LOCKED DOWN (+5000 PTS)');
    }
  }
  survStairDoorDrop += ((survStairLocked ? 1 : 0) - survStairDoorDrop) * (1 - Math.exp(-dt * 8));
  if (survStairDoorMesh) survStairDoorMesh.position.y = SURV_Y + 6.2 - survStairDoorDrop * 4.7;

  if (!survStarted && player.pos.z < 9.6) {
    survStarted = true;
    if (survAlien) survAlien.root.visible = true;
    if (survJoeGroup) survJoeGroup.visible = true;
    if (survSkelGroup) survSkelGroup.visible = true;
  }
  if (survStarted) survTime += dt;
  if (survGenDone && Math.abs(player.pos.x - SURV_X) < 1.2 && player.pos.z > 10.6 && (player.pos.y - EYE) >= 1.8) {
    finishSurvivorWin();
    return;
  }
  if (survStarted && survJoeGroup && survJoeGroup.visible) {
    updateWorkingJoe(dt);
    if (state !== 'play') return;
  }
  if (survStarted && survSkelGroup && survSkelGroup.visible) {
    updateSurvSkeleton(dt);
    if (state !== 'play') return;
  }

  if (!survStarted || !survAlien || !survAlien.root.visible) return;

  if (survAlienStunT > 0) {
    survAlienStunT -= dt;
    return;
  }
  const hidden = isPlayerHiddenInSurvLocker() || isPlayerHiddenInSurvVent();
  const pFootY = player.pos.y - survEyeCur;
  const pFloor = (pFootY >= 1.8) ? 2 : 1;
  const running = !!(keys.ShiftLeft || keys.ShiftRight);
  const distToPlayer = Math.hypot(player.pos.x - survAlien.root.position.x, player.pos.z - survAlien.root.position.z);
  const sameFloor = Math.abs(pFootY - survAlien.root.position.y) < 1.8;

  if (survAlienState === 'fleeing') {
    survAlienFleeT -= dt;
    const awayX = survAlien.root.position.x - player.pos.x;
    const awayZ = survAlien.root.position.z - player.pos.z;
    if ((survAlien._fearT || 0) > 0) {
      survAlien.root.rotation.y = yawForForward(new THREE.Vector3(-awayX, 0, -awayZ));
    } else {
      const len = Math.max(0.01, Math.hypot(awayX, awayZ));
      survMoveNpc(survAlien.root.position, (awayX / len) * 3.2 * dt, (awayZ / len) * 3.2 * dt, survAlien.root.position.y);
      if (Math.abs(survAlien.root.position.x - SURV_X) <= 2.0 && survAlien.root.position.z >= -7.5 && survAlien.root.position.z <= 6.0) {
        const sy = SURV_Y + clamp((4.5 - survAlien.root.position.z) / 10.5, 0, 1) * SURV_Y2;
        survAlien.root.position.y = lerp(survAlien.root.position.y, sy, 1 - Math.exp(-dt * 6));
      }
      survAlien.root.rotation.y = yawForForward(new THREE.Vector3(awayX, 0, awayZ));
    }
    if (survAlienFleeT <= 0) survAlienState = 'patrol';
    return;
  }

  if (survAlienState === 'vent_approach' || survAlienState === 'vent_enter' || survAlienState === 'vent_chase' || survAlienState === 'vent_exit') {
    const aPosV = survAlien.root.position;
    const [vrx, vry, vrz] = survVentRoomAnchor(survAlienVentId || 1);
    const vInX = vrx < SURV_X ? SURV_X - 17.6 : SURV_X + 17.6;
    if (survAlienState === 'vent_approach') {
      survAlien._customAnim = null;
      survAlienVentT += dt;
      let [txv, tzv] = survDoorSteer(aPosV.x, aPosV.z, aPosV.y, vrx, vrz);
      if (survAlienVentId === 2 && aPosV.y >= 1.8 && (aPosV.x - SURV_X) < -12.0 && aPosV.z < 5.4 && txv < SURV_X - 13.0) {
        txv = SURV_X - 13.3;
        tzv = 5.8;
      }
      const dxv = txv - aPosV.x, dzv = tzv - aPosV.z;
      const dv = Math.hypot(dxv, dzv);
      if (dv > 0.85 && survAlienVentT < 6.0) {
        const st = Math.min(dv, 2.8 * dt);
        survMoveNpc(aPosV, (dxv / dv) * st, (dzv / dv) * st, aPosV.y);
        aPosV.y = lerp(aPosV.y, vry, 1 - Math.exp(-dt * 6));
        survAlien.root.rotation.y = lerpAngle(survAlien.root.rotation.y, yawForForward(new THREE.Vector3(dxv / dv, 0, dzv / dv)), 1 - Math.exp(-dt * 8));
        survAlienStepT -= dt;
        if (survAlienStepT <= 0) { survAlienStepT = 0.42; playGiantFootsteps(aPosV); }
      } else {
        survAlienState = 'vent_enter';
        survAlienVentT = 0.85;
        survAlien._customAnim = 'vent_climb_in';
        survAlien._animCooldown = 0;
        playVentClimb();
        screech();
        toast("IT'S CLIMBING INTO THE VENTS!");
      }
    } else if (survAlienState === 'vent_enter') {
      survAlien._customAnim = 'vent_climb_in';
      survAlien.root.rotation.y = lerpAngle(survAlien.root.rotation.y, yawForForward(new THREE.Vector3(vrx < SURV_X ? -1 : 1, 0, 0)), 1 - Math.exp(-dt * 10));
      survAlienVentT -= dt;
      if (survAlienVentT <= 0) {
        aPosV.set(vInX, vry + 0.15, vrz);
        survAlien.root.scale.setScalar(0.82);
        survAlienState = 'vent_chase';
        survAlien._customAnim = 'crawling';
        survAlien._animCooldown = 0;
      }
    } else if (survAlienState === 'vent_chase') {
      survAlien._customAnim = 'crawling';
      const exitId = survVentId || survAlienVentId || 1;
      const [erx, ery, erz] = survVentRoomAnchor(exitId);
      const eInX = erx < SURV_X ? SURV_X - 17.6 : SURV_X + 17.6;
      const gx = survInVent ? player.pos.x : eInX;
      const gz = survInVent ? player.pos.z : erz;
      const gy = survInVent ? (survVentFloor === 2 ? SURV_Y2 + 0.15 : SURV_Y + 0.15) : (ery + 0.15);
      let sx = gx, sz = gz;
      const onWest = Math.abs((aPosV.x - SURV_X) - (-17.6)) < 0.7;
      const onEast = Math.abs((aPosV.x - SURV_X) - 17.6) < 0.7;
      const onNorth = Math.abs(aPosV.z - (-10.8)) < 0.7;
      const onSouth = Math.abs(aPosV.z - 15.2) < 0.7;
      const goalRight = gx >= SURV_X;
      if ((onWest && !goalRight) || (onEast && goalRight)) {
        sx = onWest ? SURV_X - 17.6 : SURV_X + 17.6;
        sz = gz;
      } else if (onWest || onEast) {
        sx = onWest ? SURV_X - 17.6 : SURV_X + 17.6;
        sz = (Math.abs(aPosV.z - (-10.8)) + Math.abs(gz - (-10.8)) < Math.abs(aPosV.z - 15.2) + Math.abs(gz - 15.2)) ? -10.8 : 15.2;
      } else if (onNorth || onSouth) {
        sx = goalRight ? SURV_X + 17.6 : SURV_X - 17.6;
        sz = onNorth ? -10.8 : 15.2;
      }
      const dxv = sx - aPosV.x, dzv = sz - aPosV.z;
      const dv = Math.hypot(dxv, dzv);
      if (dv > 0.05) {
        const st = Math.min(dv, 2.15 * dt);
        aPosV.x += (dxv / dv) * st;
        aPosV.z += (dzv / dv) * st;
        survAlien.root.rotation.y = lerpAngle(survAlien.root.rotation.y, yawForForward(new THREE.Vector3(dxv / dv, 0, dzv / dv)), 1 - Math.exp(-dt * 10));
      }
      aPosV.y = lerp(aPosV.y, gy, 1 - Math.exp(-dt * 6));
      survAlienStepT -= dt;
      if (survAlienStepT <= 0) { survAlienStepT = 0.34; noiseBurst(0.09, 0.14, 145); }
      if (survInVent) {
        if (Math.hypot(player.pos.x - aPosV.x, player.pos.z - aPosV.z) < 1.05 && Math.abs((player.pos.y - survEyeCur) - aPosV.y) < 1.2) {
          survAlien.root.scale.setScalar(1.0);
          survAlien._customAnim = null;
          startAlienDeath(survAlien);
        }
      } else if (Math.hypot(eInX - aPosV.x, erz - aPosV.z) < 0.85) {
        survAlienVentId = exitId;
        survAlienState = 'vent_exit';
        survAlienVentT = 0.85;
        survAlien.root.scale.setScalar(1.0);
        survAlien._customAnim = 'vent_climb_out';
        survAlien._animCooldown = 0;
        playVentClimb();
      }
    } else if (survAlienState === 'vent_exit') {
      survAlien._customAnim = 'vent_climb_out';
      survAlien.root.rotation.y = lerpAngle(survAlien.root.rotation.y, yawForForward(new THREE.Vector3(vrx < SURV_X ? 1 : -1, 0, 0)), 1 - Math.exp(-dt * 10));
      survAlienVentT -= dt;
      if (survAlienVentT <= 0) {
        survAlien.root.scale.setScalar(1.0);
        aPosV.set(vrx, vry, vrz);
        survAlien._customAnim = null;
        survAlienState = (!hidden && Math.abs(pFootY - vry) < 1.8 && Math.hypot(player.pos.x - vrx, player.pos.z - vrz) < 12.0) ? 'chase' : 'patrol';
      }
    }
    return;
  }

  const detectDist = hidden ? 0 : (running ? 11.5 : 6.2);
  if (!hidden && ((sameFloor && distToPlayer < detectDist) || survAlienState === 'search') && survAlienState !== 'chase') {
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
      const dxL = player.pos.x - SURV_X;
      if (pFloor === 2) { survAlienSearchX = SURV_X + 14.55; survAlienSearchY = SURV_Y2; survAlienSearchZ = -3.7; }
      else if (dxL < 0) { survAlienSearchX = SURV_X - 14.55; survAlienSearchY = SURV_Y; survAlienSearchZ = 1.9; }
      else { survAlienSearchX = SURV_X + 14.55; survAlienSearchY = SURV_Y; survAlienSearchZ = 1.9; }
    }
  }
  if (survAlienState === 'search' && isPlayerHiddenInSurvVent() && sameFloor && distToPlayer < 10.5 && (survTrackerOut || running)) {
    survAlienState = 'vent_approach';
    survAlienVentId = survVentId || 1;
    survAlienVentT = 0;
    toast('IT HEARD YOU IN THE VENTS!');
    return;
  }

  const aPos = survAlien.root.position;
  const aFloor = aPos.y >= 1.8 ? 2 : 1;
  const aInStair = Math.abs(aPos.x - SURV_X) <= 2.0 && aPos.z >= -7.5 && aPos.z <= 6.0;
  const pInStair = Math.abs(player.pos.x - SURV_X) <= 2.0 && player.pos.z >= -7.5 && player.pos.z <= 6.0;
  let tx, ty, tz, spd;
  if (survAlienState !== 'search' && survAlien._customAnim) survAlien._customAnim = null;
  if (survAlienState === 'search') {
    survAlienSearchT -= dt;
    tx = survAlienSearchX; ty = survAlienSearchY; tz = survAlienSearchZ; spd = 2.65;
    const dLock = Math.hypot(tx - aPos.x, tz - aPos.z);
    if (dLock < 0.75) {
      spd = 0;
      const inVent = isPlayerHiddenInSurvVent();
      const lookDir = tx < SURV_X ? -1 : 1;
      const scanZ = inVent ? Math.sin(performance.now() * 0.0028) * 0.45 : Math.sin(performance.now() * 0.0022) * 0.16;
      survAlien.root.rotation.y = yawForForward(new THREE.Vector3(lookDir, 0, scanZ));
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
    }
    if (survAlienSearchT <= 0) {
      survAlien._customAnim = null;
      survAlienState = 'patrol';
      if (survAlien.jaw) survAlien.jaw.rotation.x = 0;
      toast('THE XENOMORPH MOVED ON');
    }
  } else if (survAlienState === 'chase' && !hidden) {
    spd = 2.95;
    if (!aInStair && (pInStair || pFloor !== aFloor)) {
      if (aFloor === 1) {
        if (survStairLocked || survStairDoorDrop > 0.45) {
          tx = player.pos.x; ty = SURV_Y; tz = player.pos.z;
        } else if (aPos.z < 5.5) {
          const sideX = SURV_X + (aPos.x >= SURV_X ? 10.5 : -10.5);
          tx = sideX; ty = SURV_Y;
          tz = Math.abs(aPos.x - SURV_X) < 8.5 ? -8.5 : 7.0;
        } else {
          tx = SURV_X; ty = SURV_Y;
          tz = Math.abs(aPos.x - SURV_X) > 1.2 ? 6.6 : 4.8;
        }
      } else {
        if (aPos.z > -7.0) {
          const sideX = SURV_X + (aPos.x >= SURV_X ? 10.5 : -10.5);
          tx = sideX; ty = SURV_Y2;
          tz = Math.abs(aPos.x - SURV_X) < 8.5 ? 8.0 : -8.5;
        } else {
          tx = SURV_X; ty = SURV_Y2;
          tz = Math.abs(aPos.x - SURV_X) > 1.2 ? -8.0 : -6.2;
        }
      }
    } else if (aInStair && !pInStair && pFloor !== aFloor) {
      tx = SURV_X;
      tz = pFloor === 1 ? 6.6 : -8.0;
      ty = SURV_Y + clamp((4.5 - aPos.z) / 10.5, 0, 1) * SURV_Y2;
    } else {
      tx = player.pos.x;
      tz = player.pos.z;
      ty = aInStair ? SURV_Y + clamp((4.5 - aPos.z) / 10.5, 0, 1) * SURV_Y2 : (player.pos.y - EYE);
    }
  } else {
    spd = 2.05;
    if (aInStair) {
      tx = SURV_X;
      tz = aFloor === 1 ? 6.6 : -8.0;
      ty = SURV_Y + clamp((4.5 - aPos.z) / 10.5, 0, 1) * SURV_Y2;
    } else {
      const wps2 = [[SURV_X + 10.5, SURV_Y2, -8.5], [SURV_X - 10.5, SURV_Y2, -8.5], [SURV_X - 10.5, SURV_Y2, 8.0], [SURV_X + 10.5, SURV_Y2, 8.0]];
      const wps1 = [[SURV_X + 10.5, SURV_Y, -8.5], [SURV_X - 10.5, SURV_Y, -8.5], [SURV_X - 10.5, SURV_Y, 7.0], [SURV_X + 10.5, SURV_Y, 7.0]];
      const list = aFloor === 2 ? wps2 : wps1;
      const wp = list[survAlienWP % list.length];
      tx = wp[0]; ty = wp[1]; tz = wp[2];
      if (Math.hypot(tx - aPos.x, tz - aPos.z) < 0.8) survAlienWP += 1;
    }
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
    const nowInStair = Math.abs(aPos.x - SURV_X) <= 2.0 && aPos.z >= -7.5 && aPos.z <= 6.0;
    const targetY = nowInStair ? SURV_Y + clamp((4.5 - aPos.z) / 10.5, 0, 1) * SURV_Y2 : ty;
    aPos.y = lerp(aPos.y, targetY, 1 - Math.exp(-dt * 6));
    survAlien.root.rotation.y = lerpAngle(survAlien.root.rotation.y, yawForForward(new THREE.Vector3(nx, 0, nz)), 1 - Math.exp(-dt * 8));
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
    playScreamFirst();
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
  const dx = x - SURV_X;
  const onUpper = y >= 1.8;
  const stairR = 0.55;
  if (Math.abs(dx) <= 2.0 - stairR && z >= -7.5 && z <= 6.0) {
    if (survStairDoorDrop > 0.45 && z >= 4.9 && z <= 6.0 && !onUpper) return false;
    if (!onUpper && z < -6.7) return false;
    if (onUpper && z > 5.0) return false;
    return true;
  }
  if (!onUpper) {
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
  const inEast2 = dx >= 9.0 + R && dx <= 12.0 - R && z >= -10.0 + R && z <= 9.5 - R;
  const inSouth2 = dx >= -12.0 + R && dx <= 12.0 - R && z >= 6.5 + R && z <= 9.5 - R;
  const inDataGap = dx >= 11.4 && dx <= 12.6 && z >= -7.0 + R && z <= -5.0 - R;
  const onLocker2Box = dx > 15.22 - lockR && dx < 16.5 + lockR && z > -4.45 - lockR && z < -2.95 + lockR;
  const inData = dx >= 12.0 + R && dx <= 16.5 - R && z >= -9.0 + R && z <= -3.0 - R && !onLocker2Box;
  const inGenGap = dx >= -12.6 && dx <= -11.4 && z >= 3.0 + R && z <= 5.0 - R;
  const inGen = dx >= -16.5 + R && dx <= -12.0 - R && z >= 1.0 + R && z <= 7.0 - R;
  return inNorth2 || inWest2 || inEast2 || inSouth2 || inDataGap || inData || inGenGap || inGen;
}

function survDoorSteer(cx, cz, cy, tx, tz) {
  const cdx = cx - SURV_X;
  const tdx = tx - SURV_X;
  if (cy < 1.8) {
    if (cdx < -11.7 && tdx >= -11.7) return (cdx < -12.2 && Math.abs(cz) > 0.35) ? [SURV_X - 12.6, 0.0] : [SURV_X - 10.6, 0.0];
    if (cdx > 11.7 && tdx <= 11.7) return (cdx > 12.2 && Math.abs(cz) > 0.35) ? [SURV_X + 12.6, 0.0] : [SURV_X + 10.6, 0.0];
    if (Math.abs(cdx) <= 11.7 && tdx < -11.9) return [SURV_X - 12.6, 0.0];
    if (Math.abs(cdx) <= 11.7 && tdx > 11.9) return [SURV_X + 12.6, 0.0];
    if (cz > -7.0 && cz < 5.5) {
      if (cdx < -9.0 && tdx > -9.0) return [SURV_X - 10.5, tz < 0 ? -8.5 : 7.0];
      if (cdx > 9.0 && tdx < 9.0) return [SURV_X + 10.5, tz < 0 ? -8.5 : 7.0];
    }
    if (Math.abs(cdx) < 9.0 && ((cz <= -7.0 && tz >= 5.5) || (cz >= 5.5 && tz <= -7.0))) {
      return [SURV_X + (cdx >= 0 ? 10.5 : -10.5), cz <= -7.0 ? -8.5 : 7.0];
    }
  } else {
    if (cdx > 11.7 && tdx <= 11.7) return (cdx > 12.2 && Math.abs(cz + 6.0) > 0.35) ? [SURV_X + 12.6, -6.0] : [SURV_X + 10.6, -6.0];
    if (Math.abs(cdx) <= 11.7 && tdx > 11.9) return [SURV_X + 12.6, -6.0];
    if (cdx < -11.7 && tdx >= -11.7) return (cdx < -12.2 && Math.abs(cz - 4.0) > 0.35) ? [SURV_X - 12.6, 4.0] : [SURV_X - 10.6, 4.0];
    if (Math.abs(cdx) <= 11.7 && tdx < -11.9) return [SURV_X - 12.6, 4.0];
    if (cz > -7.0 && cz < 6.5) {
      if (cdx < -9.0 && tdx > -9.0) return [SURV_X - 10.5, tz < 0 ? -8.5 : 8.0];
      if (cdx > 9.0 && tdx < 9.0) return [SURV_X + 10.5, tz < 0 ? -8.5 : 8.0];
    }
    if (Math.abs(cdx) < 9.0 && ((cz <= -7.0 && tz >= 6.5) || (cz >= 6.5 && tz <= -7.0))) {
      return [SURV_X + (cdx >= 0 ? 10.5 : -10.5), cz <= -7.0 ? -8.5 : 8.0];
    }
  }
  return [tx, tz];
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
  const sampleBody = (yMin, yMax) => bodyGroup
    ? bodyGroup.localToWorld(new THREE.Vector3((Math.random() - 0.5) * 0.34, yMin + Math.random() * (yMax - yMin), (Math.random() - 0.5) * 0.18))
    : new THREE.Vector3(pos.x + (Math.random() - 0.5) * 0.34, pos.y + yMin + Math.random() * (yMax - yMin), pos.z + (Math.random() - 0.5) * 0.34);
  for (let i = 0; i < (bodyGroup ? 2 : 1); i++) {
    const fCol = Math.random() < 0.5 ? 0xff6a1a : 0xffd24a;
    const fMat = new THREE.MeshBasicMaterial({ color: fCol, transparent: true, opacity: 0.88, depthWrite: false });
    const flame = new THREE.Mesh(new THREE.SphereGeometry(bodyGroup ? 0.09 + Math.random() * 0.05 : 0.13, 6, 5), fMat);
    flame.position.copy(sampleBody(0.68, 1.55));
    scene.add(flame);
    flameParticles.push({ mesh: flame, mat: fMat, vel: new THREE.Vector3((Math.random() - 0.5) * 0.35, 1.25 + Math.random() * 0.65, (Math.random() - 0.5) * 0.35), age: 0, life: 0.42 });
  }
  const sCol = Math.random() < 0.5 ? 0x262626 : 0x444444;
  const sMat = new THREE.MeshBasicMaterial({ color: sCol, transparent: true, opacity: 0.62, depthWrite: false });
  const smoke = new THREE.Mesh(new THREE.SphereGeometry(0.18, 6, 5), sMat);
  const sPos = sampleBody(1.05, 1.58);
  sPos.y += 0.22;
  smoke.position.copy(sPos);
  scene.add(smoke);
  flameParticles.push({ mesh: smoke, mat: sMat, vel: new THREE.Vector3((Math.random() - 0.5) * 0.45, 1.55 + Math.random() * 0.65, (Math.random() - 0.5) * 0.45), age: 0, life: 0.95 });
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
      const sCol = Math.random() < 0.55 ? 0x383e44 : 0x565e66;
      const sMat = new THREE.MeshBasicMaterial({ color: sCol, transparent: true, opacity: 0.62, depthWrite: false });
      const smoke = new THREE.Mesh(new THREE.SphereGeometry(0.14 + Math.random() * 0.07, 6, 5), sMat);
      smoke.position.set(jp.x + (Math.random() - 0.5) * 0.36, jp.y + 1.15 + Math.random() * 0.45, jp.z + (Math.random() - 0.5) * 0.36);
      scene.add(smoke);
      flameParticles.push({ mesh: smoke, mat: sMat, vel: new THREE.Vector3((Math.random() - 0.5) * 0.4, 1.15 + Math.random() * 0.55, (Math.random() - 0.5) * 0.4), age: 0, life: 0.95 });
      if (survJoeStunT > 5.5 && Math.random() < 0.75) {
        const spMat = new THREE.MeshBasicMaterial({ color: Math.random() < 0.5 ? 0x7ef6ff : 0xffffff, transparent: true, opacity: 0.95, depthWrite: false });
        const spark = new THREE.Mesh(new THREE.SphereGeometry(0.035, 5, 4), spMat);
        spark.position.set(jp.x + (Math.random() - 0.5) * 0.32, jp.y + 1.05 + Math.random() * 0.45, jp.z + (Math.random() - 0.5) * 0.32);
        scene.add(spark);
        flameParticles.push({ mesh: spark, mat: spMat, vel: new THREE.Vector3((Math.random() - 0.5) * 2.4, 0.8 + Math.random() * 1.4, (Math.random() - 0.5) * 2.4), age: 0, life: 0.25 });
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
      survJoeSearchX = (player.pos.x - SURV_X) < 0 ? SURV_X - 14.2 : SURV_X + 14.2;
      survJoeSearchZ = 1.9;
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
      const lookDir = tx < SURV_X ? -1 : 1;
      survJoeGroup.rotation.y = yawForForward(new THREE.Vector3(lookDir, 0, Math.sin(performance.now() * 0.0024) * 0.5));
      if (!survJoeSearchLooked) {
        survJoeSearchLooked = true;
        playWorkingJoeLine();
        noiseBurst(0.14, 0.16, 160);
        toast('WORKING JOE IS CHECKING THE LOCKER...');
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
    survJoeGroup.rotation.y = lerpAngle(survJoeGroup.rotation.y, yawForForward(new THREE.Vector3(nx, 0, nz)), 1 - Math.exp(-dt * 7));
    survJoeStepT += dt * (survJoeState === 'chase' ? 9 : 6);
    const sw = Math.sin(survJoeStepT) * 0.42;
    if (survJoeLeftLeg) survJoeLeftLeg.rotation.x = sw;
    if (survJoeRightLeg) survJoeRightLeg.rotation.x = -sw;
    if (survJoeLeftArm) survJoeLeftArm.rotation.set(survJoeState === 'chase' ? 1.15 + sw * 0.2 : sw * 0.6, 0, survJoeState === 'chase' ? 0.14 : 0);
    if (survJoeRightArm) survJoeRightArm.rotation.set(survJoeState === 'chase' ? 1.15 - sw * 0.2 : -sw * 0.6, 0, survJoeState === 'chase' ? -0.14 : 0);
  }
  if (!hidden && sameFloor && distP < 0.95) {
    state = 'joeDying';
    survJoeDeathT = 0;
    survJoeScreamPlayed = false;
    closeSecurityTuner();
    document.body.classList.add('dying');
    setJoeEyes(0xff0000, 0xff0000, 1.6);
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
      survSkelSearchX = (player.pos.x - SURV_X) < 0 ? SURV_X - 14.2 : SURV_X + 14.2;
      survSkelSearchZ = 1.9;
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
      const lookDir = tx < SURV_X ? -1 : 1;
      survSkelGroup.rotation.y = yawForForward(new THREE.Vector3(lookDir, 0, Math.sin(performance.now() * 0.0024) * 0.5));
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
    survSkelGroup.rotation.y = lerpAngle(survSkelGroup.rotation.y, yawForForward(new THREE.Vector3(nx, 0, nz)), 1 - Math.exp(-dt * 7));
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
    survSkelGroup.rotation.y = yawForForward(new THREE.Vector3(player.pos.x - survSkelGroup.position.x, 0, player.pos.z - survSkelGroup.position.z));
    animateSurvSkeleton(dt, 'kill', false);
    const goalYaw = yawForForward(new THREE.Vector3(survSkelGroup.position.x - player.pos.x, 0, survSkelGroup.position.z - player.pos.z));
    yaw = lerpAngle(yaw, goalYaw, 1 - Math.exp(-dt * 14));
  }
  pitch = lerp(pitch, -0.04 + Math.sin(t * 18) * 0.03, 1 - Math.exp(-dt * 10));
  roll = Math.sin(t * 26) * 0.06;
  if (t >= 0.25 && !survJoeScreamPlayed) {
    survJoeScreamPlayed = true;
    playManScream();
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
  if (survJoeGroup) {
    const dx = survJoeGroup.position.x - player.pos.x;
    const dz = survJoeGroup.position.z - player.pos.z;
    const len = Math.max(0.01, Math.hypot(dx, dz));
    const tx = player.pos.x + (dx / len) * 0.56 + Math.sin(t * 24) * 0.025;
    const tz = player.pos.z + (dz / len) * 0.56;
    survJoeGroup.position.x = lerp(survJoeGroup.position.x, tx, 1 - Math.exp(-dt * 12));
    survJoeGroup.position.z = lerp(survJoeGroup.position.z, tz, 1 - Math.exp(-dt * 12));
    survJoeGroup.rotation.y = yawForForward(new THREE.Vector3(player.pos.x - survJoeGroup.position.x, 0, player.pos.z - survJoeGroup.position.z));
    if (survJoeLeftArm) survJoeLeftArm.rotation.set(1.62 + Math.sin(t * 22) * 0.14, 0, 0.26);
    if (survJoeRightArm) survJoeRightArm.rotation.set(1.62 - Math.sin(t * 22) * 0.14, 0, -0.26);
    if (survJoeLeftLeg) survJoeLeftLeg.rotation.x = 0;
    if (survJoeRightLeg) survJoeRightLeg.rotation.x = 0;
    yaw = yawForForward(new THREE.Vector3(survJoeGroup.position.x - player.pos.x, 0, survJoeGroup.position.z - player.pos.z));
  }
  pitch = 0.02 + Math.sin(t * 16) * 0.03;
  roll = Math.sin(t * 28) * 0.065;
  if (t >= 0.45 && !survJoeScreamPlayed) {
    survJoeScreamPlayed = true;
    playManScream();
  }
  document.getElementById('redflash').style.opacity = String(0.24 + 0.22 * Math.sin(t * 18));
  if (t > 2.2) document.getElementById('blackout').style.opacity = String(clamp((t - 2.2) / 1.3, 0, 1));
  if (t >= 3.6) {
    roll = 0;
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
  const c = document.getElementById('motion-tracker');
  if (!c || !active) return;
  survTrackerDrawAccum += dt;
  const drawNow = survTrackerDrawAccum >= 0.05;
  if (drawNow) survTrackerDrawAccum = 0;
  const g = c.getContext('2d');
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
  const jGrp = survJoeGroup;
  const pFootY = player.pos.y - survEyeCur;
  const floorTol = 1.8;
  const hasAlien = survStarted && aRig && aRig.root.visible && Math.abs(pFootY - aRig.root.position.y) < floorTol;
  const hasJoe = survStarted && jGrp && jGrp.visible && survJoeState !== 'stunned' && Math.abs(pFootY - jGrp.position.y) < floorTol;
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
  let joeDist = 999;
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
  if (hasJoe) {
    const jdx = jGrp.position.x - player.pos.x;
    const jdz = jGrp.position.z - player.pos.z;
    joeDist = Math.hypot(jdx, jdz);
    nearestDist = Math.min(nearestDist, joeDist);
    if (drawNow) {
      const relAngle = Math.atan2(jdx, -jdz) + yaw;
      const pr = Math.min(68, (joeDist / maxR) * 68);
      const jx = cx + Math.sin(relAngle) * pr;
      const jy = cy - Math.cos(relAngle) * pr;
      g.fillStyle = survJoeState === 'chase' ? 'rgba(255, 77, 58, ' + pulse + ')' : 'rgba(255, 174, 66, ' + pulse + ')';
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
  if (survPingT <= 0 && nearestDist < 22) {
    const isRed = nearestDist < 8;
    survPingT = isRed ? clamp(nearestDist / 24, 0.14, 0.36) : clamp(nearestDist / 14, 0.45, 1.35);
    playMotionBlip(isRed);
    if (!isPlayerHiddenInSurvVent()) {
      const inLocker = isPlayerHiddenInSurvLocker();
      const dxL = player.pos.x - SURV_X;
      const pFloor = pFootY >= 1.8 ? 2 : 1;
      if (hasAlien && survAlienState === 'patrol' && survAlienStunT <= 0 && Math.abs(pFootY - aRig.root.position.y) < 1.8 && alienDist < 12.0) {
        survAlienState = 'search';
        survAlienSearchT = 5.5;
        survAlienSearchHissed = false;
        if (inLocker) {
          if (pFloor === 2) { survAlienSearchX = SURV_X + 14.2; survAlienSearchY = SURV_Y2; survAlienSearchZ = -3.7; }
          else if (dxL < 0) { survAlienSearchX = SURV_X - 14.2; survAlienSearchY = SURV_Y; survAlienSearchZ = 1.9; }
          else { survAlienSearchX = SURV_X + 14.2; survAlienSearchY = SURV_Y; survAlienSearchZ = 1.9; }
        } else {
          survAlienSearchX = player.pos.x; survAlienSearchY = pFloor === 2 ? SURV_Y2 : SURV_Y; survAlienSearchZ = player.pos.z;
        }
        if (survTrackerAlertT <= 0) { survTrackerAlertT = 5.0; toast('XENOMORPH HEARD YOUR MOTION TRACKER!'); }
      }
      if (hasJoe && survJoeState === 'patrol' && Math.abs(pFootY - jGrp.position.y) < 1.8 && joeDist < 10.5) {
        survJoeState = 'search';
        survJoeSearchT = 5.0;
        survJoeSearchLooked = false;
        if (inLocker) { survJoeSearchX = dxL < 0 ? SURV_X - 14.2 : SURV_X + 14.2; survJoeSearchZ = 1.9; }
        else { survJoeSearchX = player.pos.x; survJoeSearchZ = player.pos.z; }
        if (survTrackerAlertT <= 0) { survTrackerAlertT = 5.0; toast('WORKING JOE HEARD YOUR MOTION TRACKER!'); }
      }
    }
  }
}

function finishSurvivorWin() {
  if (state === 'won') return;
  state = 'won';
  survInVent = false;
  survTrackerOut = false;
  survTrackerLift = 0;
  if (survTrackerGroup) survTrackerGroup.visible = false;
  document.body.classList.remove('tracker-out');
  closeSecurityTuner();
  stopClip(ventMoveSnd);
  stopClip(fireBurningSnd);
  stopClip(giantFootstepsSnd);
  if (document.exitPointerLock) document.exitPointerLock();
  document.body.classList.remove('playing');
  const objPts = survCards * 3750 + (survDataDeleted ? 7000 : 0) + (survStairLocked ? 5000 : 0);
  const bonusPts = (!survTookPrep ? 4000 : 0) + (!survUsedLocker ? 2000 : 0);
  const mult = survTime < 90 ? 3.0 : (survTime < 150 ? 2.0 : 1.5);
  const totalScore = Math.round(mult * (objPts + bonusPts + 5000));
  const end = document.getElementById('end');
  const lvlBtn = document.getElementById('end-lvl-btn');
  if (lvlBtn) { lvlBtn.style.display = 'inline-block'; lvlBtn.textContent = 'REPLAY THE BASEMENT'; }
  document.getElementById('end-kicker').textContent = 'SURVIVOR MODE // THE BASEMENT';
  document.getElementById('end-title').textContent = 'ESCAPED';
  document.getElementById('end-body').textContent = 'Time: ' + formatSurvTime(survTime) + ' · Cards ' + survCards + '/2 · Data ' + (survDataDeleted ? 'WIPED' : 'NO') + ' · Stairs ' + (survStairLocked ? 'LOCKED' : 'OPEN') + (!survTookPrep ? ' · NO PREP +4000' : '') + (!survUsedLocker ? ' · NO HIDING +2000' : '');
  document.getElementById('end-score').textContent = 'FINAL SCORE: ' + totalScore.toLocaleString() + ' (' + mult.toFixed(1) + 'x)';
  document.getElementById('end-btn').textContent = 'MAIN CAMPAIGN';
  end.classList.add('show');
}

function finishSurvivorDeath(killer = 'alien') {
  if (state === 'dead') return;
  state = 'dead';
  survInVent = false;
  survTrackerOut = false;
  survTrackerLift = 0;
  if (survTrackerGroup) survTrackerGroup.visible = false;
  document.body.classList.remove('tracker-out');
  closeSecurityTuner();
  stopClip(ventMoveSnd);
  stopClip(fireBurningSnd);
  stopClip(giantFootstepsSnd);
  screech();
  if (document.exitPointerLock) document.exitPointerLock();
  document.body.classList.remove('playing');
  const end = document.getElementById('end');
  const lvlBtn = document.getElementById('end-lvl-btn');
  if (lvlBtn) { lvlBtn.style.display = 'inline-block'; lvlBtn.textContent = 'RESTART THE BASEMENT'; }
  document.getElementById('end-kicker').textContent = 'SURVIVOR MODE // THE BASEMENT';
  document.getElementById('end-title').textContent = killer === 'joe' ? 'TERMINATED' : 'CONSUMED';
  const killerName = killer === 'joe' ? 'A Working Joe' : 'The Xenomorph';
  document.getElementById('end-body').textContent = killerName + ' caught you in The Basement after ' + formatSurvTime(survTime) + '.';
  document.getElementById('end-score').textContent = 'Cards ' + survCards + '/2 · Generator ' + (survGenDone ? 'ON' : Math.round(survGenProgress * 100) + '%');
  document.getElementById('end-btn').textContent = 'MAIN CAMPAIGN';
  end.classList.add('show');
}

const playBasementBtn = document.getElementById('play-basement');
function drawCrewPortrait(who) {
  const c = document.getElementById('dallas-portrait');
  if (!c) return;
  const g = c.getContext('2d');
  if (who === 'jonesy') {
    g.fillStyle = '#071218'; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = '#d96b27';
    g.beginPath(); g.moveTo(26, 56); g.lineTo(36, 22); g.lineTo(50, 44); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(86, 56); g.lineTo(76, 22); g.lineTo(62, 44); g.closePath(); g.fill();
    g.beginPath(); g.arc(56, 68, 30, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#f2b880'; g.beginPath(); g.ellipse(56, 78, 16, 12, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#8eff4a';
    g.beginPath(); g.ellipse(44, 62, 5, 4, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(68, 62, 5, 4, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#111';
    g.fillRect(43, 59, 2, 6); g.fillRect(67, 59, 2, 6);
    g.fillStyle = '#ff8888'; g.beginPath(); g.arc(56, 73, 3, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#e7e1d6'; g.lineWidth = 1.5;
    for (const wy of [74, 78, 82]) {
      g.beginPath(); g.moveTo(22, wy); g.lineTo(42, 77); g.moveTo(90, wy); g.lineTo(70, 77); g.stroke();
    }
    g.strokeStyle = 'rgba(78,240,255,0.22)'; g.lineWidth = 1;
    for (let y = 0; y < c.height; y += 4) { g.beginPath(); g.moveTo(0, y); g.lineTo(c.width, y); g.stroke(); }
    return;
  }
  const w = c.width, h = c.height;
  if (who === 'kane') {
    g.fillStyle = '#18222a'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#2e4454'; g.fillRect(0, h - 46, w, 46);
    g.fillStyle = '#dcd6c8';
    g.beginPath(); g.moveTo(w / 2 - 42, h); g.lineTo(w / 2 - 22, h - 48); g.lineTo(w / 2 + 22, h - 48); g.lineTo(w / 2 + 42, h); g.fill();
    g.fillStyle = '#cfa98c'; g.fillRect(w / 2 - 12, h - 62, 24, 22);
    g.beginPath(); g.ellipse(w / 2, 74, 28, 35, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#3b2d22';
    g.beginPath(); g.ellipse(w / 2, 48, 30, 18, 0, Math.PI, Math.PI * 2); g.fill();
    g.fillRect(w / 2 - 29, 46, 8, 22); g.fillRect(w / 2 + 21, 46, 8, 22);
    g.fillStyle = '#14181c';
    g.fillRect(w / 2 - 13, 66, 7, 4); g.fillRect(w / 2 + 6, 66, 7, 4);
    g.fillStyle = '#4a3525'; g.fillRect(w / 2 - 11, 86, 22, 4);
    g.fillStyle = '#7e4842'; g.fillRect(w / 2 - 7, 94, 14, 3);
    g.strokeStyle = 'rgba(0,0,0,0.22)'; g.lineWidth = 1;
    for (let y = 0; y < h; y += 3) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    return;
  }
  if (who === 'lambert') {
    g.fillStyle = '#182028'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#485248'; g.fillRect(0, h - 46, w, 46);
    g.fillStyle = '#6b7064';
    g.beginPath(); g.moveTo(w / 2 - 42, h); g.lineTo(w / 2 - 22, h - 48); g.lineTo(w / 2 + 22, h - 48); g.lineTo(w / 2 + 42, h); g.fill();
    g.fillStyle = '#4a3222';
    g.beginPath(); g.ellipse(w / 2, 68, 36, 42, 0, 0, Math.PI * 2); g.fill();
    g.fillRect(w / 2 - 36, 62, 72, 62);
    g.fillStyle = '#d2b29b'; g.fillRect(w / 2 - 11, h - 62, 22, 22);
    g.beginPath(); g.ellipse(w / 2, 74, 26, 33, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#4a3222';
    g.beginPath(); g.ellipse(w / 2, 48, 28, 16, 0, Math.PI, Math.PI * 2); g.fill();
    g.fillStyle = '#1c2026';
    g.fillRect(w / 2 - 32, 60, 7, 22); g.fillRect(w / 2 + 25, 60, 7, 22);
    g.beginPath(); g.arc(w / 2, 60, 30, Math.PI, Math.PI * 2); g.lineWidth = 4; g.strokeStyle = '#1c2026'; g.stroke();
    g.beginPath(); g.moveTo(w / 2 + 28, 76); g.lineTo(w / 2 + 8, 95); g.lineWidth = 3; g.stroke();
    g.fillStyle = '#4ef0ff'; g.fillRect(w / 2 + 5, 93, 6, 4);
    g.fillStyle = '#14181c';
    g.fillRect(w / 2 - 12, 67, 6, 4); g.fillRect(w / 2 + 6, 67, 6, 4);
    g.fillStyle = '#9a5a54'; g.fillRect(w / 2 - 6, 93, 12, 3);
    g.strokeStyle = 'rgba(0,0,0,0.22)'; g.lineWidth = 1;
    for (let y = 0; y < h; y += 3) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    return;
  }
  if (who === 'parker') {
    g.fillStyle = '#221c14'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#6b6652'; g.fillRect(0, h - 46, w, 46);
    g.fillStyle = '#3d4a3a';
    g.beginPath(); g.moveTo(w / 2 - 42, h); g.lineTo(w / 2 - 22, h - 48); g.lineTo(w / 2 + 22, h - 48); g.lineTo(w / 2 + 42, h); g.fill();
    g.fillStyle = '#5a3825'; g.fillRect(w / 2 - 12, h - 62, 24, 22);
    g.beginPath(); g.ellipse(w / 2, 74, 28, 35, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#181412';
    g.beginPath(); g.ellipse(w / 2, 47, 32, 20, 0, Math.PI, Math.PI * 2); g.fill();
    g.fillRect(w / 2 - 31, 45, 9, 24); g.fillRect(w / 2 + 22, 45, 9, 24);
    g.fillStyle = '#2e4a38'; g.fillRect(w / 2 - 30, 50, 60, 10);
    g.fillStyle = '#101214';
    g.fillRect(w / 2 - 13, 68, 7, 4); g.fillRect(w / 2 + 6, 68, 7, 4);
    g.fillStyle = '#1c1512'; g.fillRect(w / 2 - 11, 88, 22, 4);
    g.fillStyle = '#40261b'; g.fillRect(w / 2 - 8, 95, 16, 4);
    g.strokeStyle = 'rgba(0,0,0,0.22)'; g.lineWidth = 1;
    for (let y = 0; y < h; y += 3) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    return;
  }
  g.fillStyle = '#07141a'; g.fillRect(0, 0, w, h);
  if (who === 'ash') {
    g.fillStyle = '#d8d4c8'; g.fillRect(16, 98, 80, 38);
    g.fillStyle = '#b4b0a4'; g.beginPath(); g.moveTo(32, 98); g.lineTo(56, 122); g.lineTo(80, 98); g.fill();
    g.fillStyle = '#cfc4b6'; g.fillRect(46, 82, 20, 20);
    g.beginPath(); g.ellipse(56, 56, 22, 29, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#8e9296';
    g.beginPath(); g.ellipse(56, 35, 23, 14, 0, Math.PI, Math.PI * 2); g.fill();
    g.fillRect(33, 35, 5, 18); g.fillRect(74, 35, 5, 18);
    g.fillStyle = '#6d7074';
    g.fillRect(40, 46, 11, 2.5); g.fillRect(61, 46, 11, 2.5);
    g.fillStyle = '#4ef0ff';
    g.beginPath(); g.arc(46, 52, 2.5, 0, Math.PI * 2); g.arc(66, 52, 2.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#9b8f82'; g.fillRect(48, 69, 16, 2);
  } else {
    g.fillStyle = '#5c5346'; g.fillRect(16, 98, 80, 38);
    g.fillStyle = '#8b7b65'; g.beginPath(); g.moveTo(32, 98); g.lineTo(56, 122); g.lineTo(80, 98); g.fill();
    g.fillStyle = '#c8a688'; g.fillRect(46, 82, 20, 20);
    g.fillStyle = '#cfa98b'; g.beginPath(); g.ellipse(56, 56, 23, 29, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#3b2c22';
    g.beginPath(); g.ellipse(56, 36, 25, 16, 0, Math.PI, Math.PI * 2); g.fill();
    g.fillRect(32, 36, 6, 20); g.fillRect(74, 36, 6, 20);
    g.beginPath(); g.ellipse(56, 68, 22, 18, 0, 0, Math.PI); g.fill();
    g.fillRect(43, 62, 26, 6);
    g.fillStyle = '#241a14';
    g.fillRect(40, 46, 11, 3); g.fillRect(61, 46, 11, 3);
    g.fillStyle = '#181412';
    g.beginPath(); g.arc(46, 52, 2.5, 0, Math.PI * 2); g.arc(66, 52, 2.5, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = 'rgba(78, 240, 255, 0.12)';
  for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1);
}

function showCrewIdCard(who) {
  if (state !== 'play' || dallasIdOpen || cryoLogOpen) return;
  dallasIdOpen = true;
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
    if (dEl) dEl.innerHTML = '<b>DECK:</b> SCIENCE LAB // MED-SCI';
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
  } else {
    if (nEl) nEl.innerHTML = '<b>NAME:</b> DALLAS, ARTHUR';
    if (rEl) rEl.innerHTML = '<b>RANK:</b> CAPTAIN // COMMANDER';
    if (iEl) iEl.innerHTML = '<b>ID NO:</b> WY-180924609';
    if (dEl) dEl.innerHTML = '<b>DECK:</b> BRIDGE // FLIGHT OPS';
    if (sEl) sEl.textContent = 'STATUS: DECEASED (CHEST TRAUMA)';
  }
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
  if (bayFlameBuilt || bayCraftT > 0) return;
  if (!bayTorchGot) {
    bayTorchGot = true;
    if (bayTorchGroup) bayTorchGroup.visible = false;
  }
  if (!bayFuelGot) {
    bayFuelGot = true;
    if (bayFuelGroup) bayFuelGroup.visible = false;
  }
  bayCraftT = 0.001;
  bayCraftSparkT = 0;
  blip(640, 0.08, 'sine', 0.08);
  toast('2/2 PARTS READY — WELDING FLAMETHROWER...');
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
      mat.emissiveMap = cryoCrtLogTex;
      mat.needsUpdate = true;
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
    if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyF' || (e.code === 'KeyE' && !l4MuthurOverridden)) {
      e.preventDefault();
      advanceMuthurTerminal();
    } else if (e.code === 'Escape' || (e.code === 'KeyE' && l4MuthurOverridden)) {
      e.preventDefault();
      closeMuthurTerminal();
    }
    return;
  }
  if (e.code === 'Enter' && state === 'menu') startGame();
  if (state === 'play' && !cryoLogOpen) {
    if (e.code === 'Digit1') switchWeapon(0);
    else if (e.code === 'Digit2') switchWeapon(1);
    else if (e.code === 'Digit3') switchWeapon(2);
    else if (e.code === 'KeyQ') switchWeapon('next');
    else if (e.code === 'KeyF') {
      const w = ensureActiveWeapon();
      if (w === 'stun') useStunBaton();
      else if (w === 'harpoon') fireHarpoon();
    }
  }
  if ((e.code === 'KeyM' || e.code === 'Tab') && survivorActive && state === 'play' && !tunerOpen) {
    e.preventDefault();
    toggleSurvTracker();
    return;
  }
  if (e.code === 'KeyG' && survivorActive && hasStunBaton) { activeWeapon = 'stun'; useStunBaton(); }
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
