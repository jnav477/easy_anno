import { BaseModelEntity, Console, CSPlayerController, CustomHudLayout, Entities, Instance } from "cs_script/point_script";
import { EasyAnnoColorEnum, EasyAnnoColorType } from "./EasyAnnoColor";
import { HelpMenu } from "./HelpMenu";
import { LineupCache } from "./LineupCache";
import { PlayerPawnManager } from "./PlayerPawnManager";

type CustomHudClickEvent = {
  player: CSPlayerController,
  layout: CustomHudLayout,
  buttonId: string;
};

export type UIViewModel = {
  debug_mode: boolean,
  notification_message: string,
  error_message: string,
  detailed_error_message: string,
  spawner_count: number;
};

export class UIManager {
  helpMenu: HelpMenu;
  lineupCache: LineupCache;
  playerPawnManager: PlayerPawnManager;
  uiViewModel: UIViewModel;

  ui_layout: CustomHudLayout | null = null;
  welcome_message = "Welcome to easy_anno, a tool that makes annotating lineups easier.\n" +
    `- To load an existing annotation file: Press ESC > Click "No Map Guide" > Select an annotation file\n` +
    "- Create annotations with /autoadd (/a), /addnextthrow (/ant), or /addlastthrow (/alt)\n" +
    "- Save annotations with /saveas <filename>\n" +
    "- Switch maps with /map <mapname> (e.g. /map de_nuke)\n" +
    "- Use /help to display this help menu\n" +
    "- Use /demo for a link to the demonstration video on YouTube.\n";

  constructor(
    uiViewModel: UIViewModel,
    helpMenu: HelpMenu,
    lineupCache: LineupCache,
    playerPawnManager: PlayerPawnManager,
  ) {
    this.uiViewModel = uiViewModel;
    this.helpMenu = helpMenu;
    this.lineupCache = lineupCache;
    this.playerPawnManager = playerPawnManager;
  }

  toggleRadar() {
    Console.ServerCommand("toggle sv_disable_radar 1 0");
    this.uiViewModel.notification_message = "Toggled radar visibility.";
  }

  toggleDebugMode() {
    this.uiViewModel.debug_mode = !this.uiViewModel.debug_mode;
    this.uiViewModel.notification_message = this.uiViewModel.debug_mode ? "" : "Debug values hidden";
  }

  showWelcomeMessage() {
    this.uiViewModel.notification_message = this.welcome_message;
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

    if (this.uiViewModel.debug_mode)
      this.drawDebugMessages();
  }

  drawStandardMessages() {
    const watermark = "easy_anno v2.0 by jnavexe";

    // Hidden since can't track annotation file loads from pause menu
    this.drawOnRow(watermark, 1, EasyAnnoColorEnum.GOLD);
    this.drawOnRow(this.uiViewModel.notification_message, 9, EasyAnnoColorEnum.WHITE);
    this.drawOnRow(this.uiViewModel.error_message, 22, EasyAnnoColorEnum.RED);
  }

  drawOnRow(message: string, row: number, color: EasyAnnoColorType) {
    const X = 10;
    const DURATION = 0.01;
    const y = row * 10;

    Instance.DebugScreenText({
      text: message,
      x: X,
      y,
      duration: DURATION,
      color
    });
  }

  drawDebugMessages() {
    this.showLastThrownGrenade();
    this.showLastThrowPosition();
    this.showIsCrouching();
    this.showPlayerZeroIsMovingHorizontally();
    this.showDetailedErrorMessage();
    this.showSpawnerLocation();
    this.showSpawnerCount(this.uiViewModel.spawner_count);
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
      const spawner_button = Entities.FindByName("spawner_button_ct_1")[0];
      var { x, y, z } = spawner_button.GetAbsOrigin();
      this.drawOnRow(`spawner_button_ct_1: ${x.toFixed(2)} ${y.toFixed(2)} ${z.toFixed(2)}, IsValid(): ${spawner_button.IsValid()}`, 13, EasyAnnoColorEnum.WHITE);

      const spawner_model = Entities.FindByName("spawner_model_ct_1")[0] as BaseModelEntity;
      var { x, y, z } = spawner_model.GetAbsOrigin();
      this.drawOnRow(`spawner_model_ct_1: ${x.toFixed(2)} ${y.toFixed(2)} ${z.toFixed(2)}, IsValid(): ${spawner_model.IsValid()}, IsGlowing(): ${spawner_model.IsGlowing()}`, 14, EasyAnnoColorEnum.WHITE);

    } catch {
      this.drawOnRow(`spawner_button_t_1/spawner_model_t_1 not found`, 13, EasyAnnoColorEnum.WHITE);
    }
  }

  showSpawnerCount(spawnerCount: number) {
    this.drawOnRow(`spawner count: ${spawnerCount}`, 15, EasyAnnoColorEnum.WHITE);
  }

  showDetailedErrorMessage() {
    if (this.uiViewModel.detailed_error_message) {
      const message = `Detailed error message: ${this.uiViewModel.detailed_error_message}`;
      this.drawOnRow(message, 20, EasyAnnoColorEnum.RED);
    }
  }
}
