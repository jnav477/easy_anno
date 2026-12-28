import { Console, CSPlayerController, CustomHudLayout, Entities } from "cs_script/point_script";
import { helpMenu } from "../HelpMenu";

type CustomHudClickEvent = {
  player: CSPlayerController,
  layout: CustomHudLayout,
  buttonId: string;
};

class PanoramaUI {
  help_layout: CustomHudLayout | null = null;
  welcome_message = "Welcome to easy_anno, a tool that makes annotating lineups easier.\n" +
    `- To load an existing annotation file: Press ESC > Click "No Map Guide" > Select an annotation file\n` +
    "- Create annotations with /autoadd (/a), /addnextthrow (/ant), or /addlastthrow (/alt)\n" +
    "- Save annotations with /saveas <filename>\n" +
    "- Switch maps with /map <mapname> (e.g. /map de_nuke)\n" +
    "- Use /help to display this help menu\n" +
    "- Use /demo for a link to the demonstration video on YouTube.\n";

  handleCustomHudClicked(event: CustomHudClickEvent) {
    Console.Log("DEBUG:Custom HUD clicked");

    if (event.layout === this.findLayout("help_layout") && event.buttonId === "dismiss-button") {
      Console.Log("DEBUG:Clicked help_layout dismiss-button");
      this.hideHelp(event.player.GetPlayerSlot());
    }
  }

  fillWelcome() {
    this.findLayout("help_layout").SetDialogVariableString("welcome__label", "text", this.welcome_message);
  }

  fillHelpMenu() {
    Console.Log("DEBUG:Filling help menu");
    const help_table_2d_array = helpMenu.help_table_2d_array;
    Console.Log(`DEBUG:help_table_2d_array.length=${help_table_2d_array.length}`);

    const help_layout = this.findLayout("help_layout");
    for (const [row, row_data] of help_table_2d_array.entries()) {

      for (const [col, cell_data] of row_data.entries()) {
        // Console.Log(`DEBUG:Fill table cell (${row},${col})`);
        const cell_id = `table-row${row}-col${col}`;
        help_layout.SetDialogVariableString(cell_id, "text", cell_data);
      }
    }
  }

  showHelp(player_slot: number) {
    Console.Log(`DEBUG:Show help for player ${player_slot}`);
    const layout = this.findLayout("help_layout");
    layout.SetHasClassForPlayer(player_slot, "main", "hidden", false);
    layout.SetInputCaptureEnabled(player_slot, true);
  }

  hideHelp(player_slot: number) {
    Console.Log(`DEBUG:Hide help for player ${player_slot}`);
    const layout = this.findLayout("help_layout");
    layout.SetHasClassForPlayer(player_slot, "main", "hidden", true);
    layout.SetInputCaptureEnabled(player_slot, false);
  }

  findLayout(layout_name: string): CustomHudLayout {
    if (!(this.help_layout instanceof CustomHudLayout) || !this.help_layout.IsValid()) {
      this.help_layout = Entities.FindByName(layout_name)[0] as CustomHudLayout;
      Console.Log(`DEBUG:Finding ${layout_name}, this.ui_layout instanceof CustomHudLayout=${this.help_layout instanceof CustomHudLayout}`);
    }
    Console.Log(`DEBUG:Returning cached this.ui_layout`);
    return this.help_layout;
  }
}

export const panoramaUI = new PanoramaUI();
