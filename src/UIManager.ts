import { Console, CSPlayerController, CustomHudLayout, Entities, Instance } from "cs_script/point_script";
import { EasyAnnoColorEnum, EasyAnnoColorType } from "./EasyAnnoColor";
import { SoundEffect, SoundEffectPlayer } from "./SoundEffectPlayer";
import { HelpMenu } from "./HelpMenu";
import { StorageManager } from "./StorageManager";
import { LineupCache } from "./LineupCache";
import { PlayerPawnManager } from "./PlayerPawnManager";
import { SpawnerManager } from "./SpawnerManager";

type CustomHudClickEvent = {
  player: CSPlayerController,
  layout: CustomHudLayout,
  buttonId: string;
};

export class UIManager {
  soundEffectPlayer: SoundEffectPlayer;
  helpMenu: HelpMenu;
  storageManager: StorageManager;
  lineupCache: LineupCache;
  playerPawnManager: PlayerPawnManager;
  spawnerManager: SpawnerManager;
  debug_mode = false;
  notification_message = "";
  error_message = "";
  detailed_error_message = "";
  ui_layout: CustomHudLayout | null = null;
  welcome_message = "Welcome to easy_anno, a tool that makes annotating lineups easier.\n" +
    `- To load an existing annotation file: Press ESC > Click "No Map Guide" > Select an annotation file\n` +
    "- Create annotations with /autoadd (/a), /addnextthrow (/ant), or /addlastthrow (/alt)\n" +
    "- Save annotations with /saveas <filename>\n" +
    "- Switch maps with /map <mapname> (e.g. /map de_nuke)\n" +
    "- Use /help to display this help menu\n" +
    "- Use /demo for a link to the demonstration video on YouTube.\n";

  constructor(
    soundEffectPlayer: SoundEffectPlayer,
    helpMenu: HelpMenu,
    storageManager: StorageManager,
    lineupCache: LineupCache,
    playerPawnManager: PlayerPawnManager,
    spawnerManager: SpawnerManager
  ) {
    this.soundEffectPlayer = soundEffectPlayer;
    this.helpMenu = helpMenu;
    this.storageManager = storageManager;
    this.lineupCache = lineupCache;
    this.playerPawnManager = playerPawnManager;
    this.spawnerManager = spawnerManager;
  }

  setNotificationMessage(message: string) {
    this.notification_message = message;
    this.error_message = "";
  }

  setErrorMessage(message: string) {
    this.error_message = message;
    this.soundEffectPlayer.play(SoundEffect.ERROR);
  }

  setDetailedErrorMessage(message: string) {
    this.detailed_error_message = message;
  }

  toggleRadar() {
    Console.ServerCommand("toggle sv_disable_radar 1 0");
    this.setNotificationMessage("Toggled radar visibility.");
  }

  toggleDebugMode() {
    this.debug_mode = !this.debug_mode;
    this.setNotificationMessage(`Debug values ${this.debug_mode ? "displayed" : "hidden"}`);
  }

  showWelcomeMessage() {
    this.setNotificationMessage(this.welcome_message);
  }

  handleCustomHudClicked(event: CustomHudClickEvent) {
    Console.Log("DEBUG:Custom HUD clicked");

    if (event.layout === this.findLayout() && event.buttonId === "dismiss-button") {
      Console.Log("DEBUG:Clicked easy_anno_ui_layout dismiss-button");
      this.hideHelp(event.player.GetPlayerSlot());
    }
  }

  fillWelcome() {
    this.findLayout().SetDialogVariableString("welcome__label", "text", this.welcome_message);
  }

  fillHelpMenu() {
    Console.Log("DEBUG:Filling help menu");
    const help_table_2d_array = this.helpMenu.help_table_2d_array;
    Console.Log(`DEBUG:help_table_2d_array.length=${help_table_2d_array.length}`);

    const ui_layout = this.findLayout();
    for (const [row, row_data] of help_table_2d_array.entries()) {

      for (const [col, cell_data] of row_data.entries()) {
        // Console.Log(`DEBUG:Fill table cell (${row},${col})`);
        const cell_id = `table-row${row}-col${col}`;
        ui_layout.SetDialogVariableString(cell_id, "text", cell_data);
      }
    }
  }

  showHelp(player_slot: number) {
    Console.Log(`DEBUG:Show help for player ${player_slot}`);
    const layout = this.findLayout();
    layout.SetHasClassForPlayer(player_slot, "main", "hidden", false);
    layout.SetInputCaptureEnabled(player_slot, true);
  }

  hideHelp(player_slot: number) {
    Console.Log(`DEBUG:Hide help for player ${player_slot}`);
    const layout = this.findLayout();
    layout.SetHasClassForPlayer(player_slot, "main", "hidden", true);
    layout.SetInputCaptureEnabled(player_slot, false);
  }

  findLayout(): CustomHudLayout {
    if (!(this.ui_layout instanceof CustomHudLayout) || !this.ui_layout.IsValid()) {
      this.ui_layout = Entities.FindByName("easy_anno_ui_layout")[0] as CustomHudLayout;
      Console.Log(`DEBUG:Finding easy_anno_ui_layout, this.ui_layout instanceof CustomHudLayout=${this.ui_layout instanceof CustomHudLayout}`);
    }
    Console.Log(`DEBUG:Returning cached this.ui_layout`);
    return this.ui_layout;
  }

  draw() {
    this.drawStandardMessages();

    if (this.debug_mode)
      this.drawDebugMessages();
  }

  drawStandardMessages() {
    const watermark = "easy_anno v2.0 by jnavexe";

    // Hidden since can't track annotation file loads from pause menu
    // this.showUnsavedChangesNotice();
    // this.showCurrentlyLoadedFileNotice(); 
    this.drawOnRow(watermark, 1, EasyAnnoColorEnum.GOLD);
    this.drawOnRow(this.notification_message, 9, EasyAnnoColorEnum.WHITE);
    this.drawOnRow(this.error_message, 22, EasyAnnoColorEnum.RED);
  }

  drawOnRow(message: string, row: number, color: EasyAnnoColorType) {
    const X = 10;
    const DURATION = 0.01;
    const y = row * 10;

    Instance.DebugScreenText(message, X, y, DURATION, color);
  }

  showCurrentlyLoadedFileNotice() {
    const storageManager = this.storageManager;

    const currently_loaded_file = storageManager.currently_loaded_file;
    const formatted = storageManager.getFormattedFilename(currently_loaded_file);
    const message = `Currently loaded annotation file: ${formatted}`;

    this.drawOnRow(message, 3, EasyAnnoColorEnum.WHITE);
  }

  showUnsavedChangesNotice() {
    let message, color;

    if (this.storageManager.has_unsaved_changes) {
      message = "You have unsaved changes. Use /saveas before exiting map or they will be lost.";
      color = EasyAnnoColorEnum.RED;

    } else {
      message = "All annotations saved. You may quit the map safely.";
      color = EasyAnnoColorEnum.GREEN;
    }

    this.drawOnRow(message, 5, color);
  }

  drawDebugMessages() {
    this.showLastThrownGrenade();
    this.showLastThrowPosition();
    this.showIsCrouching();
    this.showPlayerZeroIsMovingHorizontally();
    this.showDetailedErrorMessage();
    this.showSpawnerLocation();
    this.showSpawnerCount();
  }

  showLastThrownGrenade() {
    const message = `lineupCache.grenade_type: ${this.lineupCache.grenade_type ?? "null"}`;
    this.drawOnRow(message, 7, EasyAnnoColorEnum.WHITE);
  }

  // TODO: Simplify
  showLastThrowPosition() {
    const { location, angles } = this.lineupCache.position;

    let positionMessage;

    if (!location)
      positionMessage = `lineupCache.position.location: null`;

    else {
      const { x, y, z } = location;
      positionMessage = `lineupCache.position.location: { x:${x}, y:${y}, z:${z} }`;
    }

    let anglesMessage;

    if (!angles)
      anglesMessage = `lineupCache.position.angles: null`;
    else {
      const { pitch, yaw, roll } = angles;
      anglesMessage = `lineupCache.position.angles: { pitch:${pitch} yaw:${yaw} roll:${roll} }`;
    }

    this.drawOnRow(positionMessage, 8, EasyAnnoColorEnum.WHITE);
    this.drawOnRow(anglesMessage, 9, EasyAnnoColorEnum.WHITE);
    this.drawOnRow(`lineupCache.was_moving: ${this.lineupCache.was_moving}`, 10, EasyAnnoColorEnum.WHITE);
  }

  showIsCrouching() {
    const player_pawn = this.playerPawnManager.getPlayerZeroPawn();
    const message = `IsCrouching: ${player_pawn.IsCrouching()}, IsCrouched: ${player_pawn.IsCrouched()}`;
    this.drawOnRow(message, 11, EasyAnnoColorEnum.WHITE);
  }

  showPlayerZeroIsMovingHorizontally() {
    const is_moving_horizontally = this.playerPawnManager.playerZeroIsMovingHorizontally();
    this.drawOnRow(`playerZeroIsMovingHorizontally(): ${is_moving_horizontally}`, 12, EasyAnnoColorEnum.WHITE);
  }

  showSpawnerLocation() {
    try {
      var { x, y, z } = Entities.FindByName("spawner_button_t_1")[0].GetAbsOrigin();
      this.drawOnRow(`spawner_button_t_1: ${x} ${y} ${z}`, 13, EasyAnnoColorEnum.WHITE);

      var { x, y, z } = Entities.FindByName("spawner_model_t_1")[0].GetAbsOrigin();
      this.drawOnRow(`spawner_model_t_1: ${x} ${y} ${z}`, 14, EasyAnnoColorEnum.WHITE);

    } catch {
      this.drawOnRow(`spawner_button_t_1/spawner_model_t_1 not found`, 13, EasyAnnoColorEnum.WHITE);
    }
  }

  showSpawnerCount() {
    const spawners = this.spawnerManager.spawners;
    const count = Object.keys(spawners ?? {}).length;
    this.drawOnRow(`spawner count: ${count}`, 14, EasyAnnoColorEnum.WHITE);
  }

  showDetailedErrorMessage() {
    if (this.detailed_error_message) {
      const message = `Detailed error message:${this.detailed_error_message}`;
      this.drawOnRow(message, 20, EasyAnnoColorEnum.RED);
    }
  }
}
