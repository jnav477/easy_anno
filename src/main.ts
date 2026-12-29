import { Instance, Console } from "cs_script/point_script";

import { scheduler } from './lib/Scheduler';
import { panoramaUI } from "./ui/PanoramaUI";
import { debugUI } from './ui/DebugUI';
import { uiViewModel } from "./ui/UIViewModel";
import { chatManager } from "./ChatManager";
import * as server from "./server";
import { spawnerManager } from "./SpawnerManager";
import { annotationManager } from "./annotation/AnnotationManager";

// TODO: decide on snake case or camel
// TODO: Merge annotation manager and chat manager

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
  (e) => panoramaUI.handleCustomHudClicked(e)
);

// Initial setup
Instance.OnActivate(() => {
  server.setupServer();
});

Instance.OnPlayerActivate(({ player }) => {
  Console.Log(`DEBUG:Player ${player.GetPlayerSlot()} activated`);
  panoramaUI.fillWelcome();
  panoramaUI.fillHelpMenu();
  panoramaUI.showHelp(player.GetPlayerSlot());
});

// let first_round_start = true;
Instance.OnRoundStart(() => {
  // Note: Putting this here instead of OnActivate prevents bug where spawners don't
  // move to positions (probably because entities don't exist yet at time of OnActivate)
  Console.Log("DEBUG:First round start, moving spawners to spawns");
  spawnerManager.moveEnoughSpawnersToSpawns();
  panoramaUI.setNotificationMessage("Type /help in chat for detailed instructions for all commands.");
});

// Main loop
Instance.SetThink(() => {
  scheduler.tick();
  debugUI.draw();

  Instance.SetNextThink(Instance.GetGameTime());
});

Instance.SetNextThink(Instance.GetGameTime());