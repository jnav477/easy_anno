import { Instance, Console } from "cs_script/point_script";
import { scheduler } from '@/src/lib/Scheduler';
import { panoramaUI } from "@/src/ui/PanoramaUI";
import { debugUI } from '@/src/ui/DebugUI';
import { chatHandler } from "@/src/ChatHandler";
import { spawnerManager } from "@/src/spawns/SpawnerManager";
import { annotationManager } from "@/src/annotation/AnnotationManager";
import * as server from "@/src/server";

// TODO: decide on snake case or camel
Instance.OnGrenadeThrow(
  (e) => annotationManager.handleGrenadeThrow(e)
);

Instance.OnPlayerChat(
  (e) => chatHandler.handlePlayerChat(e)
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
  panoramaUI.fillWelcome(); // TODO: Combine in `panoramaUI.fillContent() method` 
  panoramaUI.fillHelpMenu();
  panoramaUI.showLayout("help_layout", player.GetPlayerSlot());
  panoramaUI.hideLayout("map_selector_layout", player.GetPlayerSlot());
});

// let first_round_start = true;
Instance.OnRoundStart(() => {
  // Note: Putting this here instead of OnActivate prevents bug where spawners don't
  // move to positions (probably because entities don't exist yet at time of OnActivate)
  Console.Log("DEBUG:First round start, moving spawners to spawns");
  spawnerManager.moveEnoughSpawnersToSpawns();
  const launch_option_tip = "IMPORTANT: You MUST add -disable_workshop_command_filtering to CS2's launch options for annotation commands to work.";
  panoramaUI.setNotificationMessage(`Type /help in chat for detailed instructions for all commands.\n${launch_option_tip}`);
  chatHandler.sendChatMessage(launch_option_tip, false);
});

// Main loop
Instance.SetThink(() => {
  scheduler.tick();
  debugUI.draw();

  Instance.SetNextThink(Instance.GetGameTime());
});

Instance.SetNextThink(Instance.GetGameTime());