import { Console } from "cs_script/point_script";
import { WORKSHOP_ID } from "./WORKSHOP_ID";
import { CommandError } from "./CommandError";
import { UIManager } from "./UIManager";

export class ServerManager {
  uiManager: UIManager;

  constructor(uiManager: UIManager) {
    this.uiManager = uiManager;
  }

  setMap(map_name: string) {
    // TODO: Maybe keep a list of supported maps?
    if (!(map_name.startsWith("de_") || map_name.startsWith("cs_")))
      throw new CommandError(`map_name should be prefixed by 'de_' or 'cs_'. Did you mean de_${map_name} or cs_${map_name}?`);

    Console.ServerCommand(`map_workshop ${WORKSHOP_ID} ${map_name}`);
  }

  // TODO: Move to cfg file
  setupServer() {
    Console.ServerCommand("exec maps/easy_anno_setup");
  }

  restart() {
    this.setupServer();
    this.uiManager.setNotificationMessage("Restarting match...");
  }
}