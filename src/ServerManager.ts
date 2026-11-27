import { Console } from "cs_script/point_script";
import { WORKSHOP_ID } from "./WORKSHOP_ID";
import { CommandError } from "./CommandError";
import { UIViewModel } from "./UIManager";

export class ServerManager {
  uiViewModel: UIViewModel;

  constructor(uiViewModel: UIViewModel) {
    this.uiViewModel = uiViewModel;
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
    this.uiViewModel.notification_message = "Restarting match...";
  }
}