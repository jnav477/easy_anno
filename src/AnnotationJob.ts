import { Console } from "cs_script/point_script";
import { SoundEffect, playSoundEffect } from "./SoundEffect";
import { UIViewModel } from "./UIManager";
import { GrenadeType } from "./GrenadeType";

type AnnotationJobProps = {
  uiViewModel: UIViewModel,
  grenade_type: GrenadeType,
  label: string,
  message: string;
};

export class AnnotationJob {
  uiViewModel: UIViewModel;
  grenade_type: GrenadeType;
  label: string;
  message: string;

  constructor(props: AnnotationJobProps) {
    this.uiViewModel = props.uiViewModel;
    this.grenade_type = props.grenade_type;
    this.label = props.label ?? "";
    this.message = props.message ?? "";
  }

  run() {
    const annotation_command = this.getAnnotationCommand();
    Console.Log(`annotation_command: ${annotation_command}`);
    Console.ServerCommand(annotation_command);

    this.uiViewModel.notification_message = this.message;
    playSoundEffect(SoundEffect.CREATE_ANNOTATION);
  }

  getAnnotationCommand() {
    return `annotation_create grenade ${this.grenade_type} "${this.label}"`;
  }
}
