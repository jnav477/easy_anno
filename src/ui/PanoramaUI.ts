import { Console, CSPlayerController, CustomHudLayout, Entities } from "cs_script/point_script";
import { help_menu_items } from "@/src/help/help_menu_items";
import { setMap } from "@/src/server";

type CustomHudClickEvent = {
  player: CSPlayerController,
  layout: CustomHudLayout,
  buttonId: string;
};

type LayoutName = `${string}_layout`;

class PanoramaUI {
  layouts_cache: Record<LayoutName, CustomHudLayout | null> = {
    "help_layout": null,
    "notifications_layout": null,
    "map_selector_layout": null,
  }

  welcome_message = "Welcome to easy_anno, a tool that makes annotating lineups easier.\n" +
    `- To load an existing annotation file: Press ESC > Click "No Map Guide" > Select an annotation file\n` +
    "- Create annotations with /autoadd (/a), /addnextthrow (/ant), or /addlastthrow (/alt)\n" +
    "- Save annotations with /saveas <filename>\n" +
    "- Switch maps with /map\n" +
    "- Use /help to display this help menu\n" +
    "- Use /demo for a link to the demonstration video on YouTube.\n";
    
  setNotificationMessage(text: string, isError: boolean = false) {
    this.findLayout("notifications_layout").SetDialogVariableString("notification-label", "text", text);
    this.findLayout("notifications_layout").SetHasClassForPlayer(0, "notification-label", "is-error", isError);
  }

  handleCustomHudClicked(event: CustomHudClickEvent) {
    Console.Log(`DEBUG:Clicked ${event.layout} #${event.buttonId}`);

    if (event.buttonId === "close-button")
      this.hideLayout(event.layout.GetEntityName() as LayoutName, event.player.GetPlayerSlot());
    
    else if (event.buttonId.includes("map-selector")) {
      const map = event.buttonId.split("--")[1];
      Console.Log(`DEBUG:Switching to map ${map}`);
      setMap(map);
    }
  }

  fillWelcome() {
    this.findLayout("help_layout").SetDialogVariableString("welcome__label", "text", this.welcome_message);
  }

  fillHelpMenu() {
    Console.Log("DEBUG:Filling help menu");
    Console.Log(`DEBUG:help_menu_items.length=${help_menu_items.length}`);

    const help_layout = this.findLayout("help_layout");
    for (const [row, row_data] of help_menu_items.entries()) {
      for (const [col, cell_data] of row_data.entries()) {
        // Console.Log(`DEBUG:Fill table cell (${row},${col})`);
        const cell_id = `table-row${row}-col${col}`;
        help_layout.SetDialogVariableString(cell_id, "text", cell_data);
      }
    }
  }

  showLayout(layout_name: LayoutName, player_slot: number) {
    Console.Log(`DEBUG:Show ${layout_name} for player ${player_slot}`);
    const layout = this.findLayout(layout_name);
    layout.SetHasClassForPlayer(player_slot, "main", "hidden", false);
    layout.SetInputCaptureEnabled(player_slot, true);
  }

  hideLayout(layout_name: LayoutName, player_slot: number) {
    Console.Log(`DEBUG:Hide ${layout_name} for player ${player_slot}`);
    const layout = this.findLayout(layout_name);
    layout.SetHasClassForPlayer(player_slot, "main", "hidden", true);
    layout.SetInputCaptureEnabled(player_slot, false);
  }

  // TODO: Simplify
  private findLayout(layout_name: LayoutName): CustomHudLayout {
    if (!(this.layouts_cache[layout_name] instanceof CustomHudLayout) || !this.layouts_cache[layout_name].IsValid()) {
      this.layouts_cache[layout_name] = Entities.FindByName(layout_name)[0] as CustomHudLayout;
      Console.Log(`DEBUG:Searched level for ${layout_name} entity, this.layouts_cache[${layout_name}] instanceof CustomHudLayout=${this.layouts_cache[layout_name] instanceof CustomHudLayout}`);
    }
    Console.Log(`DEBUG:Returning cached this.layouts_cache[${layout_name}]`);
    return this.layouts_cache[layout_name];
  }
}

export const panoramaUI = new PanoramaUI();
