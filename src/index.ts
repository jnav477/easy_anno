import { Instance, Console } from "cs_script/point_script";

import { LineupCache } from "./LineupCache";
import { PlayerPawnManager } from "./PlayerPawnManager";
import { Scheduler } from "./Scheduler";
import { UIManager } from "./UIManager";
import { HelpMenu } from "./HelpMenu";
import { ChatManager } from "./ChatManager";
import { StorageManager } from "./StorageManager";
import { ServerManager } from "./ServerManager";
import { SpawnerManager } from "./SpawnerManager";
import { AnnotationManager } from "./AnnotationManager";
import { SoundEffectPlayer } from "./SoundEffectPlayer";

// TODO: decide on snake case or camel
const scheduler = new Scheduler();
const soundEffectPlayer = new SoundEffectPlayer();
const helpMenu = new HelpMenu();
const uiViewModel = {
  debug_mode: false,
  notification_message: "",
  error_message: "",
  detailed_error_message: "",
  spawner_count: 0
};

const serverManager = new ServerManager(uiViewModel);
const storageManager = new StorageManager(uiViewModel, soundEffectPlayer);
const playerPawnManager = new PlayerPawnManager(scheduler, uiViewModel, soundEffectPlayer);
const lineupCache = new LineupCache(playerPawnManager);
const spawnerManager = new SpawnerManager(uiViewModel, playerPawnManager);

const uiManager = new UIManager(uiViewModel, helpMenu, lineupCache, playerPawnManager);

// TODO: Merge
const annotationManager = new AnnotationManager(
  uiViewModel,
  lineupCache,
  storageManager,
  playerPawnManager,
  soundEffectPlayer,
  scheduler);

const chatManager = new ChatManager(
  annotationManager,
  uiViewModel,
  soundEffectPlayer,
  scheduler,
  uiManager,
  serverManager,
  helpMenu,
  spawnerManager,
  storageManager,
  playerPawnManager
);

Instance.OnGrenadeThrow(
  (e) => annotationManager.handleGrenadeThrow(e)
);

Instance.OnGunFire(
  (_) => annotationManager.handleGunfire()
);

Instance.OnPlayerChat(
  (e) => chatManager.handlePlayerChat(e)
);

Instance.OnScriptInput("spawner_triggered",
  (e) => spawnerManager.handleSpawnerTriggered(e)
);

Instance.OnPlayerKill(
  (_) => chatManager.showReloadTip()
);

Instance.OnCustomHudClicked(
  (e) => uiManager.handleCustomHudClicked(e)
);

// Initial setup
Instance.OnActivate(() => {
  serverManager.setupServer();
});

Instance.OnPlayerActivate(({ player }) => {
  Console.Log(`DEBUG:Player ${player.GetPlayerSlot()} activated`);
  uiManager.fillWelcome();
  uiManager.fillHelpMenu();
  uiManager.showHelp(player.GetPlayerSlot());
});

let first_round_start = true;
Instance.OnRoundStart(() => {
  // Note: Putting this here instead of OnActivate prevents bug where spawners don't
  // move to positions (probably because entities don't exist yet at time of OnActivate)
  if (first_round_start) {
    first_round_start = false;
    Console.Log("DEBUG:First round start, moving spawners to spawns");
    spawnerManager.moveEnoughSpawnersToSpawns();
    uiViewModel.notification_message = "Type /help in chat for detailed instructions for all commands.";
  }
});

// Main loop
Instance.SetThink(() => {
  scheduler.tick();
  uiManager.draw();

  Instance.SetNextThink(Instance.GetGameTime());
});

Instance.SetNextThink(Instance.GetGameTime());