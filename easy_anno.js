import { Instance, CSPlayerPawn } from "cs_script/point_script";

// 
// var last_grenade_thrown;
// var last_throw_position;

// For moving 'addm' command, manually set
// var create_annotation_on_next_grenade_throw = false;
// var manually_cached_grenade;
// var manually_cached_throw_position;

// TODO: Make this better
var notification_message = "Notification message";

// TODO: freeze_countdown!!!!!!!!!!!

// TODO: Server setup commands

// TODO: Fix this
// Instance.OnActivate(() => {
//   loadAnnotations();
//   saveAnnotations();
// });

// TODO: Kind of hard to understand, maybe slot should be a class
const lineupCache = {
  auto_slot: null, // For stationary 'add' command, auto-updated OnGrenadeThrow
  manual_slot: null, // For moving 'addm' command, manually set when command is called
  create_annotation_on_next_grenade_throw: false, // Set to true when addm command is primed

  autoCache(grenade_classname, pawn) {
    this.auto_slot = {
      grenade_classname,
      position: getPawnPosition(pawn),
    };
  },

  manuallyCacheGrenadeClassname(grenade_classname) {
    if (!this.manual_slot)
      this.manual_slot = {};

    this.manual_slot.grenade_classname = grenade_classname;
  },

  manuallyCachePosition(pawn) {
    if (!this.manual_slot)
      this.manual_slot = {};

    this.manual_slot.position = getPawnPosition(pawn);
    this.create_annotation_on_next_grenade_throw = true;
  },

  clearCacheSlot(cache_slot) {
    this[cache_slot] = null;
  }

  // TODO: move getPawnPosition here
};


// Task scheduler object
// TODO: Separate to class, put construction in OnActivate
const scheduler = {
  tasks: [],

  // fn will be executed after specified amount of game ticks
  addTask(ticksToWait, fn) {
    this.tasks.push({ ticksToWait, fn });
  },

  tick() {
    for (let i = 0; i < this.tasks.length; i++) {
      const task = this.tasks[i];
      task.ticksToWait--;

      if (task.ticksToWait <= 0) {
        task.fn();

        // Remove task from tasks
        this.tasks.splice(i, 1);
      }
    }
  }
};

// TODO: Maybe put the teleport inside the annotation job and select corresponding cache slot
class AnnotationJob {
  constructor({ grenade_classname, position, label, mode }) {
    this.grenade_classname = grenade_classname;
    this.position = position;
    this.label = label;
    this.mode = mode;
  }

  run() {
    Instance.Msg(`Creating ${this.mode} annotation for ${this.grenade_classname}`);

    const annotation_command = this.getAnnotationCommand();
    Instance.Msg(`annotation_command = ${annotation_command}`);
    Instance.ServerCommand(annotation_command);

    notification_message = `Created ${this.mode} annotation `;
  }

  getAnnotationCommand() {
    const grenade_type = getGrenadeType(this.grenade_classname);
    return `annotation_create grenade ${grenade_type} "${this.label}"`;
  }
}

// Main loop
Instance.SetThink(() => {
  scheduler.tick();
  drawDebugMessages();

  Instance.SetNextThink(Instance.GetGameTime());
});

Instance.SetNextThink(Instance.GetGameTime());

function drawDebugMessages() {
  Instance.DebugScreenText("easy_anno", 10, 10, 0.01, { r: 0, g: 255, b: 0 });
  Instance.DebugScreenText(notification_message, 10, 320, 0.01, { r: 255, g: 255, b: 255 });
  showLastThrownGrenade();
  showLastThrowPosition();
}

function showLastThrownGrenade() {
  const message = `Last thrown grenade: ${lineupCache.auto_slot?.grenade_classname ?? 'None'}`;
  Instance.DebugScreenText(message, 240, 10, 0.01, { r: 255, g: 255, b: 255 });
}

function showLastThrowPosition() {
  if (!lineupCache.auto_slot?.position)
    return;

  const { x, y, z } = lineupCache.auto_slot.position.position;
  const positionMessage = `Last throw position: ${x} ${y} ${z}`;

  const { pitch, yaw, roll } = lineupCache.auto_slot.position.angles;
  const anglesMessage = `Last throw angles: ${pitch} ${yaw} ${roll}`;

  Instance.DebugScreenText(positionMessage, 240, 20, 0.01, { r: 255, g: 255, b: 255 });
  Instance.DebugScreenText(anglesMessage, 240, 30, 0.01, { r: 255, g: 255, b: 255 });
}

Instance.OnGrenadeThrow(({ weapon, projectile }) => {
  // If 'addm' has been primed, trigger the moving annotation creation process
  if (lineupCache.create_annotation_on_next_grenade_throw)
    createMovingAnnotation(projectile);

  // Otherwise, just cache the position and wait for user to manually call 'add' command
  else
    autoCacheLineup(projectile);
});

function autoCacheLineup(projectile) {
  const thrower_pawn = projectile.GetOwner();

  if (!(thrower_pawn instanceof CSPlayerPawn))
    throw new Error('Projectile not thrown by CSPlayerPawn.');

  lineupCache.autoCache(projectile.GetClassName(), thrower_pawn);
}

function getPawnPosition(pawn) {
  const ZERO_VELOCITY_VECTOR = { x: 0, y: 0, z: 0 };

  return {
    position: pawn.GetAbsOrigin(),
    angles: pawn.GetEyeAngles(),
    velocity: ZERO_VELOCITY_VECTOR,
  };
}

Instance.OnPlayerChat(({ text }) => {
  const { cmd, args } = parseCommand(text);

  switch (cmd) {
    case "add":
      return createStationaryAnnotation();

    case "addm":
      return primeMovingAnnotation();

    case "save":
      return saveAnnotations();

    case "load":
      return loadAnnotations();

    case "undo":
      return undoLastAnnotation();
  }
});

// TODO: Parse args by quotes ""
function parseCommand(text) {
  const [cmd, ...args] = text.trim().split(/\s+/);
  return { cmd, args };
}

// TODO: Let user set name
function createStationaryAnnotation() {
  teleportToPosition(lineupCache.auto_slot.position);

  const job = new AnnotationJob({
    grenade_classname: lineupCache.auto_slot.grenade_classname,
    position: lineupCache.auto_slot.position,
    label: "Test label",
    mode: "stationary"
  });

  scheduler.addTask(64, () => job.run());

  notification_message = "Auto-annotating last thrown grenade..."; // TODO: Rework this
}

function primeMovingAnnotation() {
  var player_controller = Instance.GetPlayerController(0);
  var player_pawn = player_controller.GetPlayerPawn();

  lineupCache.manuallyCachePosition(player_pawn);

  notification_message = "addm is primed, throw a grenade to create an annotation...";
}

function createMovingAnnotation(projectile) {
  lineupCache.manuallyCacheGrenadeClassname(projectile.GetClassName());

  const job = new AnnotationJob({
    grenade_classname: lineupCache.manual_slot.grenade_classname,
    position: lineupCache.manual_slot.position,
    label: "Test label", // TODO: Change this
    mode: "moving",
  });

  scheduler.addTask(64, () => teleportToPosition(lineupCache.manual_slot.position));
  scheduler.addTask(128, () => job.run());

  lineupCache.create_annotation_on_next_grenade_throw = false;

  notification_message = "Creating annotation for moving lineup...";
}

// TODO: Map files will probably need to be prefixed eventually
function saveAnnotations() {
  const map_name = Instance.GetMapName();
  Instance.ServerCommand(`annotation_save ${map_name}`);
  notification_message = `Saved annotations: ${map_name}`;
}

function loadAnnotations() {
  const map_name = Instance.GetMapName();
  Instance.ServerCommand(`annotation_load ${map_name}`);
  notification_message = `Loaded annotations: ${map_name}`;
}

function undoLastAnnotation() {
  Instance.ServerCommand("annotation_delete_previous_node_set");
  notification_message = "Removed last annotation";
}

// TODO: Teleport job?
function teleportToPosition(position) {
  // TODO: Stop player from moving after teleport

  // TODO: Better variable name than position.position
  const { x, y, z } = position.position;
  const { pitch, yaw, roll } = position.angles;
  const setpos_command = `setpos_exact ${x} ${y} ${z};setang ${pitch} ${yaw} ${roll}`;

  Instance.Msg(`TP command: ${setpos_command}`);
  Instance.ServerCommand(setpos_command);
}

// Converts projectile class name to corresponding grenade type flag value for annotations
function getGrenadeType(projectile_classname) {
  const grenadeType = projectile_classname
    .replace("_projectile", "")
    .replace("grenade", "")
    .replace("bang", "");

  return grenadeType;
}
