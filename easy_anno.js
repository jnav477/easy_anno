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

// TODO: Rework notification_message display

// TODO: Kind of hard to understand, maybe slot should be a class
const lineupCache = {
  auto_slot: null, // For stationary 'add' command, auto-updated OnGrenadeThrow
  manual_slot: null, // For moving 'addm' command, manually set when command is called
  create_annotation_on_next_grenade_throw: false, // Set to true when addm command is primed

  autoCache(grenade_projectile, pawn) {
    this.auto_slot = {
      grenade_type: this.getGrenadeType(grenade_projectile),
      position: this.getPawnPosition(pawn),
    };
  },

  manuallyCacheGrenadeType(grenade_projectile) {
    if (!this.manual_slot)
      this.manual_slot = {};

    this.manual_slot.grenade_type = this.getGrenadeType(grenade_projectile);
  },

  manuallyCachePosition(pawn) {
    if (!this.manual_slot)
      this.manual_slot = {};

    this.manual_slot.position = this.getPawnPosition(pawn);
    this.create_annotation_on_next_grenade_throw = true;
  },

  clearCacheSlot(cache_slot) {
    this[cache_slot] = null;
  },

  getPawnPosition(pawn) {
    const ZERO_VELOCITY_VECTOR = { x: 0, y: 0, z: 0 };

    return {
      position: pawn.GetAbsOrigin(),
      angles: pawn.GetEyeAngles(),
      velocity: ZERO_VELOCITY_VECTOR,
    };
  },

  // Extracts grenade type flag value needed for annotations from projectile entity
  getGrenadeType(grenade_projectile) {
    const projectile_classname = grenade_projectile.GetClassName();

    const grenadeType = projectile_classname
      .replace("_projectile", "")
      .replace("grenade", "")
      .replace("bang", "");

    return grenadeType;
  }
};

// Task scheduler object
// TODO: Separate to class, instantiate in OnActivate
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
  constructor({ grenade_type, position, label, mode }) {
    this.grenade_type = grenade_type;
    this.position = position;
    this.label = label;
    this.mode = mode;
  }

  run() {
    Instance.Msg(`Creating ${this.mode} annotation for ${this.grenade_type}`);

    const annotation_command = this.getAnnotationCommand();
    Instance.Msg(`annotation_command = ${annotation_command}`);
    Instance.ServerCommand(annotation_command);

    notification_message = `Created ${this.mode} annotation `;
  }

  getAnnotationCommand() {
    return `annotation_create grenade ${this.grenade_type} "${this.label}"`;
  }
}

function scheduleAnnotation(mode) {
  let cache_slot, teleport_delay, annotate_delay;
  if (mode === "stationary") {
    cache_slot = "auto_slot";
    teleport_delay = 0;
    annotate_delay = 64;

  } else if (mode === "moving") {
    cache_slot = "manual_slot";
    teleport_delay = 64;
    annotate_delay = 128;

  } else {
    throw new Error(`Invalid 'mode' value, must be either "stationary" or "moving"`);
  }

  const annotation_job = new AnnotationJob({
    grenade_type: lineupCache.auto_slot.grenade_type,
    label: "Test label",
    mode: mode,
  });

  scheduler.addTask(teleport_delay, () => teleportToPosition(lineupCache[cache_slot].position));
  scheduler.addTask(annotate_delay, () => annotation_job.run());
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
  const message = `Last thrown grenade: ${lineupCache.auto_slot?.grenade_type ?? 'None'}`;
  Instance.DebugScreenText(message, 240, 10, 0.01, { r: 255, g: 255, b: 255 });
}

function showLastThrowPosition() {
  if (!lineupCache.auto_slot?.position)
    return;

  // Need better variable name than position.position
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

  lineupCache.autoCache(projectile, thrower_pawn);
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
  scheduleAnnotation("stationary");
  notification_message = "Auto-annotating last thrown grenade...";
}

function primeMovingAnnotation() {
  var player_controller = Instance.GetPlayerController(0);
  var player_pawn = player_controller.GetPlayerPawn();

  lineupCache.manuallyCachePosition(player_pawn);

  notification_message = "addm is primed, throw a grenade to create an annotation...";
}

function createMovingAnnotation(projectile) {
  lineupCache.manuallyCacheGrenadeType(projectile);

  scheduleAnnotation("moving");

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
