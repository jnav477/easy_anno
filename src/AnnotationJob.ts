import { Console } from "cs_script/point_script";
import { SoundEffect, SoundEffectPlayer } from "./SoundEffectPlayer";
import { UIViewModel } from "./UIManager";
import { GrenadeType } from "./GrenadeType";

type AnnotationJobProps = {
  uiViewModel: UIViewModel,
  soundEffectPlayer: SoundEffectPlayer;
  grenade_type: GrenadeType,
  label: string,
  message: string;
};

export class AnnotationJob {
  uiViewModel: UIViewModel;
  soundEffectPlayer: SoundEffectPlayer;
  grenade_type: string; // TODO: define union type
  label: string;
  message: string;

  constructor(props: AnnotationJobProps) {
    this.uiViewModel = props.uiViewModel;
    this.soundEffectPlayer = props.soundEffectPlayer;
    this.grenade_type = props.grenade_type;
    this.label = props.label ?? "";
    this.message = props.message ?? "";
  }

  run() {
    const annotation_command = this.getAnnotationCommand();
    Console.Log(`annotation_command: ${annotation_command}`);
    Console.ServerCommand(annotation_command);

    this.uiViewModel.notification_message = this.message;
    this.soundEffectPlayer.play(SoundEffect.CREATE_ANNOTATION);
  }

  getAnnotationCommand() {
    return `annotation_create grenade ${this.grenade_type} "${this.label}"`;
  }
}
