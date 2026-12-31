import { Console } from "cs_script/point_script";
import { SoundEffect, playSoundEffect } from "@/src/SoundEffect";
import { GrenadeType } from "@/src/GrenadeType";
import { panoramaUI } from "@/src/ui/PanoramaUI";

type AnnotationJobProps = {
  grenade_type: GrenadeType,
  label: string,
  message: string;
};

export class AnnotationJob {
  grenade_type: GrenadeType;
  label: string;
  message: string;

  constructor(props: AnnotationJobProps) {
    this.grenade_type = props.grenade_type;
    this.label = props.label ?? "";
    this.message = props.message ?? "";
  }

  run() {
    const annotation_command = this.getAnnotationCommand();
    Console.Log(`DEBUG:annotation_command: ${annotation_command}`);
    Console.ServerCommand(annotation_command);

    panoramaUI.setNotificationMessage(this.message);
    playSoundEffect(SoundEffect.CREATE_ANNOTATION);
  }

  private getAnnotationCommand() {
    return `annotation_create grenade ${this.grenade_type} "${this.label}"`;
  }
}
