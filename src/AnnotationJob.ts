import { Console } from "cs_script/point_script";
import { SoundEffect, SoundEffectPlayer } from "./SoundEffectPlayer";
import { UIManager } from "./UIManager";
import { GrenadeType } from "./GrenadeType";

type AnnotationJobProps = {
  uiManager: UIManager,
  soundEffectPlayer: SoundEffectPlayer;
  grenade_type: GrenadeType,
  label: string,
  message: string;
};

export class AnnotationJob {
  uiManager: UIManager;
  soundEffectPlayer: SoundEffectPlayer;
  grenade_type: string; // TODO: define union type
  label: string;
  message: string;

  constructor(props: AnnotationJobProps) {
    this.uiManager = props.uiManager;
    this.soundEffectPlayer = props.soundEffectPlayer;
    this.grenade_type = props.grenade_type;
    this.label = props.label ?? "";
    this.message = props.message ?? "";
  }

  run() {
    const annotation_command = this.getAnnotationCommand();
    Console.Log(`annotation_command: ${annotation_command}`);
    Console.ServerCommand(annotation_command);

    this.uiManager.setNotificationMessage(this.message);
    this.soundEffectPlayer.play(SoundEffect.CREATE_ANNOTATION);
  }

  getAnnotationCommand() {
    return `annotation_create grenade ${this.grenade_type} "${this.label}"`;
  }
}
