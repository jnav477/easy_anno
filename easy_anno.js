import { Instance, CSPlayerPawn } from "cs_script/point_script";

// TODO: freeze 
// TODO: Server setup commands

// TODO: Add checks for if the cache value is empty
class LineupCache {
  auto_slot = null; // For stationary 'add' command, auto-updated OnGrenadeThrow
  manual_slot = null; // For moving 'addm' command, manually set when command is called

  create_annotation_on_next_grenade_throw = false; // Set to true when addm command is primed
  label_for_next_grenade_throw = null; // Set when addm is primed

  autoCache(grenade_projectile, pawn) {
    this.auto_slot = {
      grenade_type: this.getGrenadeType(grenade_projectile),
      position: this.getPawnPosition(pawn),
    };
  };

  manuallyCacheGrenadeType(grenade_projectile) {
    if (!this.manual_slot)
      this.manual_slot = {};

    this.manual_slot.grenade_type = this.getGrenadeType(grenade_projectile);
  };

  manuallyCachePosition(pawn) {
    if (!this.manual_slot)
      this.manual_slot = {};

    this.manual_slot.position = this.getPawnPosition(pawn);
    this.create_annotation_on_next_grenade_throw = true;
  };

  getPawnPosition(pawn) {
    const ZERO_VELOCITY_VECTOR = { x: 0, y: 0, z: 0 };

    return {
      position: pawn.GetAbsOrigin(),
      angles: pawn.GetEyeAngles(),
      velocity: ZERO_VELOCITY_VECTOR,
    };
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

class Scheduler {
  tasks = [];

  // fn will be executed after specified amount of game ticks
  addTask(ticksToWait, fn) {
    this.tasks.push({ ticksToWait, fn });
  };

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
  };
};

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

    debugUIManager.setNotificationMessage(`Created ${this.mode} annotation `);
  }

  getAnnotationCommand() {
    return `annotation_create grenade ${this.grenade_type} "${this.label}"`;
  }
}

// TODO: Option to hide or show the cached position, (debug mode)
class DebugUIManager {
  notification_message = "DebugUIManager notification message";

  setNotificationMessage(message) {
    this.notification_message = message;
  }

  drawDebugMessages() {
    Instance.DebugScreenText("easy_anno", 10, 10, 0.01, { r: 0, g: 255, b: 0 });
    Instance.DebugScreenText(debugUIManager.notification_message, 10, 320, 0.01, { r: 255, g: 255, b: 255 });
    this.showLastThrownGrenade();
    this.showLastThrowPosition();
  }

  showLastThrownGrenade() {
    const message = `Last thrown grenade: ${lineupCache.auto_slot?.grenade_type ?? 'None'}`;
    Instance.DebugScreenText(message, 240, 10, 0.01, { r: 255, g: 255, b: 255 });
  }

  showLastThrowPosition() {
    if (!lineupCache.auto_slot?.position)
      return;

    // TODO: Need better variable name than position.position
    const { x, y, z } = lineupCache.auto_slot.position.position;
    const positionMessage = `Last throw position: ${x} ${y} ${z}`;

    const { pitch, yaw, roll } = lineupCache.auto_slot.position.angles;
    const anglesMessage = `Last throw angles: ${pitch} ${yaw} ${roll}`;

    Instance.DebugScreenText(positionMessage, 240, 20, 0.01, { r: 255, g: 255, b: 255 });
    Instance.DebugScreenText(anglesMessage, 240, 30, 0.01, { r: 255, g: 255, b: 255 });
  }
}

class ChatCommandManager {
  handlePlayerChat({ text }) {
    const { cmd, args } = this.parseCommand(text);

    debugUIManager.setNotificationMessage(`${cmd} ${args[0]}`);

    switch (cmd) {
      case "add":
        return easyAnno.createStationaryAnnotation(args[0]);

      case "addm":
        return easyAnno.primeMovingAnnotation(args[0]);

      case "save":
        return easyAnno.saveAnnotations();

      case "load":
        return easyAnno.loadAnnotations();

      case "undo":
        return easyAnno.undoLastAnnotation();

      case "restart":
        return easyAnno.restart();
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
  constructor(lineupCache, scheduler) {
    this.lineupCache = lineupCache;
    this.scheduler = scheduler;
  }

  handleGrenadeThrow({ projectile }) {
    // If 'addm' has been primed, trigger the moving annotation creation process
    if (this.lineupCache.create_annotation_on_next_grenade_throw)
      this.createMovingAnnotation(projectile);

    // Otherwise, just cache the position and wait for user to manually call 'add' command
    else
      this.autoCacheLineup(projectile);
  }

  autoCacheLineup(projectile) {
    const thrower_pawn = projectile.GetOwner();

    if (!(thrower_pawn instanceof CSPlayerPawn))
      throw new Error('Projectile not thrown by CSPlayerPawn.');

    lineupCache.autoCache(projectile, thrower_pawn);
  }

  teleportToPosition(position) {
    // TODO: Stop player from moving after teleport

    // TODO: Better variable name than position.position
    const { x, y, z } = position.position;
    const { pitch, yaw, roll } = position.angles;
    const setpos_command = `setpos_exact ${x} ${y} ${z};setang ${pitch} ${yaw} ${roll}`;

    Instance.Msg(`TP command: ${setpos_command}`);
    Instance.ServerCommand(setpos_command);
  }

  scheduleAnnotation(mode, label) {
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
      grenade_type: lineupCache[cache_slot].grenade_type,
      label: label,
      mode: mode,
    });

    this.scheduler.addTask(teleport_delay, () => this.teleportToPosition(lineupCache[cache_slot].position));
    this.scheduler.addTask(annotate_delay, () => annotation_job.run());
  }

  primeMovingAnnotation(label) {
    var player_controller = Instance.GetPlayerController(0);
    var player_pawn = player_controller.GetPlayerPawn();

    lineupCache.manuallyCachePosition(player_pawn);
    lineupCache.label_for_next_grenade_throw = label;

    debugUIManager.setNotificationMessage("addm is primed, throw a grenade to create an annotation...");
  }

  createMovingAnnotation(projectile) {
    lineupCache.manuallyCacheGrenadeType(projectile);

    this.scheduleAnnotation("moving", lineupCache.label_for_next_grenade_throw);

    lineupCache.create_annotation_on_next_grenade_throw = false;

    debugUIManager.setNotificationMessage("Creating annotation for moving lineup...");
  }

  createStationaryAnnotation(label) {
    this.scheduleAnnotation("stationary", label);
    debugUIManager.setNotificationMessage("Auto-annotating last thrown grenade...");
  }

  // TODO: Map files will probably need to be prefixed eventually
  saveAnnotations() {
    const map_name = Instance.GetMapName();
    Instance.ServerCommand(`annotation_save ${map_name}`);
    debugUIManager.setNotificationMessage(`Saved annotations: ${map_name}`);
  }

  loadAnnotations() {
    const map_name = Instance.GetMapName();
    Instance.ServerCommand(`annotation_load ${map_name}`);
    debugUIManager.setNotificationMessage(`Loaded annotations: ${map_name}`);
  }

  undoLastAnnotation() {
    Instance.ServerCommand("annotation_delete_previous_node_set");
    debugUIManager.setNotificationMessage("Removed last annotation");
  }

  restart() {
    Instance.ServerCommand("exec server_setup.cfg");
  }
}

const lineupCache = new LineupCache();
const scheduler = new Scheduler();
const debugUIManager = new DebugUIManager();
const chatCommandManager = new ChatCommandManager();
const easyAnno = new EasyAnno(lineupCache, scheduler);

Instance.OnActivate(() => {
  easyAnno.loadAnnotations();
  easyAnno.saveAnnotations();
});

Instance.OnGrenadeThrow(
  (e) => easyAnno.handleGrenadeThrow(e)
);

Instance.OnPlayerChat(
  (e) => chatCommandManager.handlePlayerChat(e)
);

// Main loop
Instance.SetThink(() => {
  scheduler.tick();
  debugUIManager.drawDebugMessages();

  Instance.SetNextThink(Instance.GetGameTime());
});

Instance.SetNextThink(Instance.GetGameTime());