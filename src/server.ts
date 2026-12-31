import { Console } from "cs_script/point_script";
import { CommandError } from "@/src/CommandError";
import { panoramaUI } from "@/src/ui/PanoramaUI";

const WORKSHOP_ID = "3630736653";

export function setMap(map_name: string) {
  // TODO: Maybe keep a list of supported maps?
  if (!(map_name.startsWith("de_") || map_name.startsWith("cs_")))
    throw new CommandError(`map_name should be prefixed by 'de_' or 'cs_'. Did you mean de_${map_name} or cs_${map_name}?`);

  Console.ServerCommand(`map_workshop ${WORKSHOP_ID} ${map_name}`);
}

export function setupServer() {
  Console.ServerCommand("exec maps/easy_anno_setup");
}

export function restartServer() {
  setupServer();
  panoramaUI.setNotificationMessage("Restarting match...");
}