import {
  Instance,
  CSPlayerPawn,
  Console,
  Entity
} from "cs_script/point_script";

import { LineupCache } from "./LineupCache";
import { PlayerPawnManager } from "./PlayerPawnManager";
import { Scheduler } from "./Scheduler";
import { UIManager } from "./UIManager";
import { HelpMenu } from "./HelpMenu";
import { ChatManager } from "./ChatManager";
import { StorageManager } from "./StorageManager";
import { ServerManager } from "./ServerManager";
import { SpawnerManager } from "./SpawnerManager";
import { EasyAnno } from "./EasyAnno";
import { EasyAnnoContext } from "./EasyAnnoContext";
import { SoundEffectPlayer } from "./SoundEffectPlayer";

// TODO: decide on snake case or camel

const context = new EasyAnnoContext();

context.lineupCache = new LineupCache(context);
context.playerPawnManager = new PlayerPawnManager(context);
context.scheduler = new Scheduler(context);
context.uiManager = new UIManager(context);
context.soundEffectPlayer = new SoundEffectPlayer();
context.helpMenu = new HelpMenu(context);
context.chatManager = new ChatManager(context);
context.storageManager = new StorageManager(context);
context.serverManager = new ServerManager(context);
context.spawnerManager = new SpawnerManager(context);
context.easyAnno = new EasyAnno(context);

Instance.OnGrenadeThrow(
  (e) => context.easyAnno.handleGrenadeThrow(e)
);

Instance.OnGunFire(
  (e) => context.easyAnno.handleGunfire()
);

Instance.OnPlayerChat(
  (e) => context.chatManager.handlePlayerChat(e)
);

Instance.OnScriptInput("spawner_triggered",
  (e) => context.spawnerManager.handleSpawnerTriggered(e)
);

Instance.OnPlayerKill(
  (e) => context.chatManager.showReloadTip()
);

Instance.OnCustomHudClicked(
  (e) => context.uiManager.handleCustomHudClicked(e)
);

// Initial setup
Instance.OnActivate(() => {
  context.serverManager.setupServer();
});

Instance.OnPlayerActivate(({ player }) => {
  Console.Log(`DEBUG:Player ${player.GetPlayerSlot()} activated`);
  context.uiManager.fillWelcome();
  context.uiManager.fillHelpMenu();
  context.uiManager.showHelp(player.GetPlayerSlot());
});

let first_round_start = true;
Instance.OnRoundStart(() => {
  // Note: Putting this here instead of OnActivate prevents bug where spawners don't
  // move to positions (probably because entities don't exist yet at time of OnActivate)
  if (first_round_start) {
    first_round_start = false;
    Console.Log("DEBUG:First round start, moving spawners to spawns");
    context.spawnerManager.moveEnoughSpawnersToSpawns();
    context.uiManager.setNotificationMessage("Type /help in chat for detailed instructions for all commands.");
  }
});

// Main loop
Instance.SetThink(() => {
  context.scheduler.tick();
  context.uiManager.draw();

  Instance.SetNextThink(Instance.GetGameTime());
});

Instance.SetNextThink(Instance.GetGameTime());