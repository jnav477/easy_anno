import { Console } from "cs_script/point_script";

export enum SoundEffect {
  TELEPORT = "\\sounds\\ui\\eom_cardreveal_01",
  CREATE_ANNOTATION = "\\sounds\\ui\\beepclear",
  LOAD = "\\sounds\\ui\\armsrace_level_up_e",
  SAVE = "\\sounds\\buttons\\blip1",
  REMOVE_ANNOTATION = "\\sounds\\ui\\armsrace_level_down",
  ERROR = "\\sounds\\ui\\weapon_cant_buy"
};
export class SoundEffectPlayer {
  play(sound_effect: SoundEffect) {
    Console.ServerCommand(`play ${sound_effect}`);
  }
}
