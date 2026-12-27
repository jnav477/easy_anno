import { Instance, Console } from "cs_script/point_script";

import * as scheduler from "./lib/Scheduler";
import { uiViewModel } from "./ui/UIViewModel";
import { LineupCache } from "./LineupCache";
import { PlayerPawnManager } from "./PlayerPawnManager";
import { UIManager } from "./ui/UIManager";
import { HelpMenu } from "./HelpMenu";
import { ChatManager } from "./ChatManager";
import { StorageManager } from "./StorageManager";
import { ServerManager } from "./ServerManager";
import { SpawnerManager } from "./SpawnerManager";
import { AnnotationManager } from "./AnnotationManager";

// TODO: decide on snake case or camel
const helpMenu = new HelpMenu();

const serverManager = new ServerManager();
const storageManager = new StorageManager();
const playerPawnManager = new PlayerPawnManager();
const lineupCache = new LineupCache(playerPawnManager);
const spawnerManager = new SpawnerManager(playerPawnManager);

const uiManager = new UIManager(helpMenu, lineupCache, playerPawnManager);

// TODO: Merge
const annotationManager = new AnnotationManager(
  lineupCache,
  storageManager,
  playerPawnManager);

const chatManager = new ChatManager(
  annotationManager,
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

Instance.OnPlayerChat(
  (e) => chatManager.handlePlayerChat(e)
);

Instance.OnScriptInput("spawner_triggered",
  (e) => spawnerManager.handleSpawnerTriggered(e)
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

// let first_round_start = true;
Instance.OnRoundStart(() => {
  // Note: Putting this here instead of OnActivate prevents bug where spawners don't
  // move to positions (probably because entities don't exist yet at time of OnActivate)
  Console.Log("DEBUG:First round start, moving spawners to spawns");
  spawnerManager.moveEnoughSpawnersToSpawns();
  uiViewModel.notification_message = "Type /help in chat for detailed instructions for all commands.";
});

// Main loop
Instance.SetThink(() => {
  scheduler.tick();
  uiManager.draw();

  Instance.SetNextThink(Instance.GetGameTime());
});

Instance.SetNextThink(Instance.GetGameTime());