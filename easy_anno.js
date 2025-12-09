import { Instance, CSPlayerPawn } from "cs_script/point_script";

// For stationary 'add' command, auto-updated
var last_grenade_thrown;
var last_throw_position;

// For moving 'addm' command, manually set
var create_annotation_on_next_grenade_throw = false;
var manually_cached_grenade;
var manually_cached_throw_position;

// TODO: Merge handlers for moving and stationary annotations
// TODO: freeze_countdown!!!!!!!!!!!

// TODO: Server setup commands

// TODO: Consistent casing snake_case probably

// TODO: Fix this
// Instance.OnActivate(() => {
//   loadAnnotations();
//   saveAnnotations();
// });

// TODO: Make this better
var notification_message = "Notification message";

// Task scheduler object
// TODO: Separate to class
const scheduler = {
  tasks: [],

  // fn will be executed after delay amount of ticks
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

// Main loop
Instance.SetThink(() => {
  Instance.DebugScreenText("easy_anno", 10, 10, 0.01, { r: 0, g: 255, b: 0 });

  scheduler.tick();

  Instance.DebugScreenText(notification_message, 10, 320, 0.01, { r: 255, g: 255, b: 255 });

  showLastThrownGrenade();
  showLastThrowPosition();

  Instance.SetNextThink(Instance.GetGameTime());
});

Instance.SetNextThink(Instance.GetGameTime());

function showLastThrownGrenade() {
  const message = `Last thrown grenade: ${last_grenade_thrown ?? 'None'}`;
  Instance.DebugScreenText(message, 240, 10, 0.01, { r: 255, g: 255, b: 255 });
}

function showLastThrowPosition() {
  if (!last_throw_position)
    return;

  const { x, y, z } = last_throw_position.position;
  const positionMessage = `Last throw position: ${x} ${y} ${z}`;

  const { pitch, yaw, roll } = last_throw_position.angles;
  const anglesMessage = `Last throw angles: ${pitch} ${yaw} ${roll}`;

  Instance.DebugScreenText(positionMessage, 240, 20, 0.01, { r: 255, g: 255, b: 255 });
  Instance.DebugScreenText(anglesMessage, 240, 30, 0.01, { r: 255, g: 255, b: 255 });
}

// TODO: Map files will probably need to be prefixed eventually
function loadAnnotations() {
  const map_name = Instance.GetMapName();
  Instance.ServerCommand(`annotation_load ${map_name}`);
  notification_message = `Loaded annotations: ${map_name}`;
}

function saveAnnotations() {
  const map_name = Instance.GetMapName();
  Instance.ServerCommand(`annotation_save ${map_name}`);
  notification_message = `Saved annotations: ${map_name}`;
}

Instance.OnGrenadeThrow(({ weapon, projectile }) => {
  // If 'addm' has been primed, trigger the moving annotation creation process
  if (create_annotation_on_next_grenade_throw) {
    triggerMovingAnnotation(projectile);
  }

  // Otherwise, just cache the position and wait for user to manually call 'add' command
  else
    autoCacheLineup(projectile);
});

function autoCacheLineup(projectile) {
  last_grenade_thrown = projectile.GetClassName();

  const thrower_pawn = projectile.GetOwner();

  if (!(thrower_pawn instanceof CSPlayerPawn))
    throw new Error('Projectile not thrown by CSPlayerPawn.');

  last_throw_position = getPawnPosition(thrower_pawn);
}

function getPawnPosition(pawn) {
  var position = pawn.GetAbsOrigin();
  var angles = pawn.GetEyeAngles();

  const ZERO_VELOCITY_VECTOR = { x: 0, y: 0, z: 0 };

  return { position, angles, velocity: ZERO_VELOCITY_VECTOR };
}

Instance.OnPlayerChat(({ player, text }) => {
  const args = getChatCommandArguments(text);

  if (args[0] === "add") {
    primeStationaryAnnotation();
  }

  if (args[0] === "addm")
    primeMovingAnnotation();

  if (args[0] === "save")
    saveAnnotations();

  if (args[0] === "load")
    loadAnnotations();

  if (args[0] === "undo") {
    Instance.ServerCommand("annotation_delete_previous_node_set");
    notification_message = `Removed last created annotation`;
  }
});

function getChatCommandArguments(text) {
  return text.split(" ");
}

function primeStationaryAnnotation() {
  teleportToPosition(last_throw_position);

  scheduler.addTask(64, createStationaryAnnotation);

  notification_message = "Auto-annotating last thrown grenade...";
}

// TODO: Let user set name
// TODO: Parameterize to merge with moving version
function createStationaryAnnotation() {
  const grenade_type = getGrenadeType(last_grenade_thrown);
  const annotation_command = `annotation_create grenade ${grenade_type} "test label"`;

  // TODO: Might be useful for users to know what annotation command executed
  Instance.Msg(`annotation_command = ${annotation_command}`);
  Instance.ServerCommand(annotation_command);

  notification_message = "Stationary annotation created";
}

function primeMovingAnnotation() {
  manuallyCacheLineup();
  create_annotation_on_next_grenade_throw = true;

  notification_message = "addm is primed, throw a grenade to create an annotation...";
}

// Refactor: Possible duplication
function manuallyCacheLineup() {
  var player_controller = Instance.GetPlayerController(0);
  var player_pawn = player_controller.GetPlayerPawn();
  manually_cached_throw_position = getPawnPosition(player_pawn);
}

function triggerMovingAnnotation(projectile) {
  // TODO: Find better name/structure for this confusing function
  // Sets countdowns for teleporting and annotating
  manually_cached_grenade = projectile.GetClassName();;

  // TODO: Global manually_cached_throw_position not needed?
  scheduler.addTask(64, () => { teleportToPosition(manually_cached_throw_position); });
  scheduler.addTask(128, createMovingAnnotation);

  // TODO: Grenade type goes to countdown handler callback
  create_annotation_on_next_grenade_throw = false;
  notification_message = "Creating annotation for moving lineup...";
}

// TODO: Parameterize with stationary one
function createMovingAnnotation() {
  const grenade_type = getGrenadeType(manually_cached_grenade);
  const annotation_command = `annotation_create grenade ${grenade_type} "test label"`;

  // TODO: Might be useful for users to know what annotation command executed
  Instance.Msg(`annotation_command = ${annotation_command}`);
  Instance.ServerCommand(annotation_command);

  notification_message = "Moving annotation created";
}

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
