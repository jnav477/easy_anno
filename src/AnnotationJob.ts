import { Console } from "cs_script/point_script";
import { SoundEffect } from "./SoundEffectPlayer";

export class AnnotationJob {
  constructor({ context, grenade_type, label, message }) {
    this.context = context;
    this.grenade_type = grenade_type;
    this.label = label ?? "";
    this.message = message;
  }

  run() {
    const annotation_command = this.getAnnotationCommand();
    Console.Log(`annotation_command: ${annotation_command}`);
    Console.ServerCommand(annotation_command);

    this.context.uiManager.setNotificationMessage(this.message);
    this.context.soundEffectPlayer.play(SoundEffect.CREATE_ANNOTATION);
  }

  getAnnotationCommand() {
    return `annotation_create grenade ${this.grenade_type} "${this.label}"`;
  }
}
