import { Instance, CSPlayerPawn } from "cs_script/point_script";

// TODO: freeze 
// TODO: Server setup commands

// TODO: Add checks for if the cache value is empty
class LineupCache {
  auto_slot = null; // For stationary 'add' command, auto-updated OnGrenadeThrow
  manual_slot = null; // For moving 'addm' command, manually set when command is called

  create_annotation_on_next_grenade_throw = false; // Set to true when addm command is primed
  label_for_next_grenade_throw = null; // Set when addm is primed\

  // TODO: Waiting for grenade to land flag

  constructor(context) {
    this.context = context;
  }

  autoCache(grenade_projectile, position) {
    this.auto_slot = {
      grenade_type: this.getGrenadeType(grenade_projectile),
      position: position,
    };
  };

  manuallyCacheGrenadeType(grenade_projectile) {
    if (!this.manual_slot)
      this.manual_slot = {};

    this.manual_slot.grenade_type = this.getGrenadeType(grenade_projectile);
  };

  manuallyCachePosition(position) {
    if (!this.manual_slot)
      this.manual_slot = {};

    this.manual_slot.position = position;
    this.create_annotation_on_next_grenade_throw = true;
  };

  // Extracts grenade type flag value needed for annotations from projectile entity
  getGrenadeType(grenade_projectile) {
    const projectile_classname = grenade_projectile.GetClassName();

    const grenadeType = projectile_classname
      .replace("_projectile", "")
      .replace("grenade", "")
      .replace("bang", "");

    return grenadeType;
  };
};

class PlayerPawnManager {
  DEFAULT_MAX_MOVEMENT_SPEED = 320;

  constructor(context) {
    this.context = context;
  }

  getPosition(pawn) {
    const ZERO_VELOCITY_VECTOR = { x: 0, y: 0, z: 0 };

    return {
      position: pawn.GetAbsOrigin(),
      angles: pawn.GetEyeAngles(),
      velocity: ZERO_VELOCITY_VECTOR,
    };
  };

  teleport(position) {
    // TODO: Better variable name than position.position
    this.setLocation(position.position);
    this.setLookAngle(position.angles);

  }

  setLocation({ x, y, z }) {
    const setpos_command = `setpos_exact ${x} ${y} ${z}`;
    Instance.Msg(`setpos command: ${setpos_command}`);
    Instance.ServerCommand(setpos_command);
  }

  setLookAngle({ pitch, yaw, roll }) {
    const setang_command = `setang ${pitch} ${yaw} ${roll}`;
    Instance.Msg(`setpos command: ${setang_command}`);
    Instance.ServerCommand(setang_command);
  }

  freezeAllPawns() {
    Instance.ServerCommand("sv_maxspeed 0");
  }

  unfreezeAllPawns() {
    Instance.ServerCommand(`sv_maxspeed ${this.DEFAULT_MAX_MOVEMENT_SPEED}`);
  }
}

class Scheduler {
  tasks = [];

  constructor(context) {
    this.context = context;
  }

  // fn will be executed after specified amount of game ticks
  addTask(ticksToWait, fn) {
    this.tasks.push({ ticksToWait, fn, continuous: false });
  };

  addContinuousTask(ticksToWait, ticksToContinue, fn) {
    // Run fn every tick for the next `stopAfterTicks` amount of ticks
  }

  tick() {
    for (let i = 0; i < this.tasks.length; i++) {

      const task = this.tasks[i];

      if (task.ticksToWait <= 0) {
        task.fn();

        // Remove task from tasks
        this.tasks.splice(i, 1);
      }

      task.ticksToWait--;
    }
  };
};

class AnnotationJob {
  constructor({ context, grenade_type, label, mode }) {
    this.context = context;
    this.grenade_type = grenade_type;
    this.label = label ?? "";
    this.mode = mode;
  }

  run() {
    Instance.Msg(`Creating ${this.mode} annotation for ${this.grenade_type}`);

    const annotation_command = this.getAnnotationCommand();
    Instance.Msg(`annotation_command = ${annotation_command}`);
    Instance.ServerCommand(annotation_command);

    this.context.debugUIManager.setNotificationMessage(`Created ${this.mode} annotation `);
  }

  getAnnotationCommand() {
    return `annotation_create grenade ${this.grenade_type} "${this.label}"`;
  }
}

// TODO: Option to hide or show the cached position, (debug mode)
class DebugUIManager {
  notification_message = "DebugUIManager notification message";

  // TODO: COLOR enum

  constructor(context) {
    this.context = context;
  }

  setNotificationMessage(message) {
    this.notification_message = message;
  }

  drawDebugMessages() {
    Instance.DebugScreenText("easy_anno by jnav477", 10, 10, 0.01, { r: 0, g: 255, b: 0 });
    Instance.DebugScreenText(this.notification_message, 10, 320, 0.01, { r: 255, g: 255, b: 255 });
    this.showLastThrownGrenade();
    this.showLastThrowPosition();
  }

  showLastThrownGrenade() {
    const message = `Last thrown grenade: ${this.context.lineupCache.auto_slot?.grenade_type ?? 'None'}`;
    Instance.DebugScreenText(message, 240, 10, 0.01, { r: 255, g: 255, b: 255 });
  }

  showLastThrowPosition() {
    if (!this.context.lineupCache.auto_slot?.position)
      return;

    // TODO: Need better variable name than position.position
    const { x, y, z } = this.context.lineupCache.auto_slot.position.position;
    const positionMessage = `Last throw position: ${x} ${y} ${z}`;

    const { pitch, yaw, roll } = this.context.lineupCache.auto_slot.position.angles;
    const anglesMessage = `Last throw angles: ${pitch} ${yaw} ${roll}`;

    Instance.DebugScreenText(positionMessage, 240, 20, 0.01, { r: 255, g: 255, b: 255 });
    Instance.DebugScreenText(anglesMessage, 240, 30, 0.01, { r: 255, g: 255, b: 255 });
  }
}

class ChatCommandManager {
  constructor(context) {
    this.context = context;
  }

  handlePlayerChat({ text }) {
    const { cmd, args } = this.parseCommand(text);

    this.context.debugUIManager.setNotificationMessage(`${cmd} ${args[0]}`);

    switch (cmd) {
      case "add":
        return this.context.easyAnno.createStationaryAnnotation(args[0]);

      case "addm":
        return this.context.easyAnno.primeMovingAnnotation(args[0]);

      case "save":
        return this.context.easyAnno.saveAnnotations();

      case "load":
        return this.context.easyAnno.loadAnnotations();

      case "undo":
        return this.context.easyAnno.undoLastAnnotation();

      case "restart":
        return this.context.easyAnno.restart();
    }
  }

  // TODO: Add error printing for not enough parameters
  // First word is command name, then parameters are wrapped in square brackets
  // Example: text = "commandName [Parameter value 1] [Parameter value 2]"
  parseCommand(text) {
    const cmd = text.trim().split(/\s+/)[0];

    // Double-quotes ("") are auto-removed by the game :(
    const argsRegex = /\[([^\]]*)\]/g; // Match strings in square brackets: [Parameter 1]

    const args = [...text.matchAll(argsRegex)].map(m => m[1]);

    return { cmd, args };
  }
}

class EasyAnno {
  constructor(context) {
    this.context = context;
  }

  handleGrenadeThrow({ projectile }) {
    // If 'addm' has been primed, trigger the moving annotation creation process
    if (this.context.lineupCache.create_annotation_on_next_grenade_throw)
      this.createMovingAnnotation(projectile);

    // Otherwise, just cache the position and wait for user to manually call 'add' command
    else
      this.autoCacheLineup(projectile);
  }

  autoCacheLineup(projectile) {
    const thrower_pawn = projectile.GetOwner();

    if (!(thrower_pawn instanceof CSPlayerPawn))
      throw new Error('Projectile not thrown by CSPlayerPawn.');

    const position = this.context.playerPawnManager.getPosition(thrower_pawn);
    this.context.lineupCache.autoCache(projectile, position);
  }

  scheduleAnnotation(mode, label) {
    let cache_slot;

    if (mode === "stationary")
      cache_slot = "auto_slot";

    else if (mode === "moving")
      cache_slot = "manual_slot";

    else
      throw new Error(`Invalid 'mode' value, must be either "stationary" or "moving"`);

    const annotation_job = new AnnotationJob({
      context: this.context,
      grenade_type: this.context.lineupCache[cache_slot].grenade_type,
      label: label,
      mode: mode,
    });

    const scheduler = this.context.scheduler;
    const playerPawnManager = this.context.playerPawnManager;
    const lineupCache = this.context.lineupCache;

    const ANNOTATE_DELAY = 64;
    const UNFREEZE_DELAY = 72;

    playerPawnManager.teleport(lineupCache[cache_slot].position);
    playerPawnManager.freezeAllPawns();
    scheduler.addTask(ANNOTATE_DELAY, () => annotation_job.run());
    scheduler.addTask(UNFREEZE_DELAY, () => playerPawnManager.unfreezeAllPawns());
  }

  primeMovingAnnotation(label) {
    const player_controller = Instance.GetPlayerController(0);
    const player_pawn = player_controller.GetPlayerPawn();
    const position = this.context.playerPawnManager.getPosition(player_pawn);

    this.context.lineupCache.manuallyCachePosition(position);
    this.context.lineupCache.label_for_next_grenade_throw = label;

    this.context.debugUIManager.setNotificationMessage(`addm is primed, throw a grenade to create an annotation... ${this.context.lineupCache.manual_slot.position.position.x}`);
  }

  createMovingAnnotation(projectile) {
    this.context.lineupCache.manuallyCacheGrenadeType(projectile);

    // Wait a moment before scheduling annotation
    this.context.scheduler.addTask(64, () => {
      this.scheduleAnnotation("moving", this.context.lineupCache.label_for_next_grenade_throw);
    });

    this.context.lineupCache.create_annotation_on_next_grenade_throw = false;

    this.context.debugUIManager.setNotificationMessage("Creating annotation for moving lineup...");
  }

  createStationaryAnnotation(label) {
    this.scheduleAnnotation("stationary", label);
    this.context.debugUIManager.setNotificationMessage("Auto-annotating last thrown grenade...");
  }

  // TODO: Map files will probably need to be prefixed eventually
  saveAnnotations() {
    const map_name = Instance.GetMapName();
    Instance.ServerCommand(`annotation_save ${map_name}`);
    this.context.debugUIManager.setNotificationMessage(`Saved annotations: ${map_name}`);
  }

  loadAnnotations() {
    const map_name = Instance.GetMapName();
    Instance.ServerCommand(`annotation_load ${map_name}`);
    this.context.debugUIManager.setNotificationMessage(`Loaded annotations: ${map_name}`);
  }

  undoLastAnnotation() {
    Instance.ServerCommand("annotation_delete_previous_node_set");
    this.context.debugUIManager.setNotificationMessage("Removed last annotation");
  }

  restart() {
    Instance.ServerCommand("exec server_setup.cfg");
  }
}

class EasyAnnoContext {
  lineupCache;
  playerPawnManager;
  scheduler;
  debugUIManager;
  chatCommandManager;
  easyAnno;
}

const context = new EasyAnnoContext();

context.lineupCache = new LineupCache(context);
context.playerPawnManager = new PlayerPawnManager(context);
context.scheduler = new Scheduler(context);
context.debugUIManager = new DebugUIManager(context);
context.chatCommandManager = new ChatCommandManager(context);
context.easyAnno = new EasyAnno(context);

Instance.OnActivate(() => {
  context.easyAnno.loadAnnotations();
  context.easyAnno.saveAnnotations();
});

Instance.OnGrenadeThrow(
  (e) => context.easyAnno.handleGrenadeThrow(e)
);

Instance.OnPlayerChat(
  (e) => context.chatCommandManager.handlePlayerChat(e)
);

// Main loop
Instance.SetThink(() => {
  context.scheduler.tick();
  context.debugUIManager.drawDebugMessages();

  Instance.SetNextThink(Instance.GetGameTime());
});

Instance.SetNextThink(Instance.GetGameTime());