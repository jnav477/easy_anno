import { BaseModelEntity, Console, Entities, Instance } from "cs_script/point_script";
import { debugUIViewModel } from "./DebugUIViewModel";
import { panoramaUI } from "@/src/ui/PanoramaUI";
import { lineupCache } from "@/src/annotation/LineupCache";
import { playerManager } from "@/src/player/PlayerManager";
import { EasyAnnoColorEnum, EasyAnnoColorType } from "@/src/EasyAnnoColor";

class DebugUI {
  toggleRadar() {
    Console.ServerCommand("toggle sv_disable_radar 1 0");
    panoramaUI.setNotificationMessage("Toggled radar visibility.");
  }

  toggleDebugMode() {
    debugUIViewModel.debug_mode = !debugUIViewModel.debug_mode;
    panoramaUI.setNotificationMessage(debugUIViewModel.debug_mode ? "" : "Debug values hidden");
  }

  draw() {
    this.drawStandardMessages();

    if (debugUIViewModel.debug_mode)
      this.drawDebugMessages();
  }

  private drawStandardMessages() {
    const watermark = "easy_anno v2.0 by jnavexe";

    // Hidden since can't track annotation file loads from pause menu
    this.drawOnRow(watermark, 1, EasyAnnoColorEnum.GOLD);
    this.drawOnRow(debugUIViewModel.notification_message, 9, EasyAnnoColorEnum.WHITE);
    this.drawOnRow(debugUIViewModel.error_message, 22, EasyAnnoColorEnum.RED);
  }

  private drawOnRow(message: string, row: number, color: EasyAnnoColorType) {
    const X = 10;
    const DURATION = 0.01;
    const y = row * 10;

    Instance.DebugScreenText({
      text: message,
      x: X,
      y,
      duration: DURATION,
      color
    });
  }

  private drawDebugMessages() {
    this.showLastThrownGrenade();
    this.showLastThrowPosition();
    this.showIsCrouching();
    this.showPlayerZeroIsMovingHorizontally();
    this.showDetailedErrorMessage();
    this.showSpawnerLocation();
    this.showSpawnerCount(debugUIViewModel.spawner_count);
  }

  private showLastThrownGrenade() {
    const message = `lineupCache.grenade_type: ${lineupCache.grenade_type ?? "null"}`;
    this.drawOnRow(message, 7, EasyAnnoColorEnum.WHITE);
  }

  // TODO: Simplify
  private showLastThrowPosition() {
    const { location, angles } = lineupCache.position;

    let positionMessage;

    if (!location)
      positionMessage = `lineupCache.position.location: null`;

    else {
      const { x, y, z } = location;
      positionMessage = `lineupCache.position.location: { x:${x}, y:${y}, z:${z} }`;
    }

    let anglesMessage;

    if (!angles)
      anglesMessage = `lineupCache.position.angles: null`;
    else {
      const { pitch, yaw, roll } = angles;
      anglesMessage = `lineupCache.position.angles: { pitch:${pitch} yaw:${yaw} roll:${roll} }`;
    }

    this.drawOnRow(positionMessage, 8, EasyAnnoColorEnum.WHITE);
    this.drawOnRow(anglesMessage, 9, EasyAnnoColorEnum.WHITE);
    this.drawOnRow(`lineupCache.was_moving: ${lineupCache.was_moving}`, 10, EasyAnnoColorEnum.WHITE);
  }

  private showIsCrouching() {
    const player_pawn = playerManager.getPlayerZeroPawn();
    const message = `IsCrouching: ${player_pawn.IsCrouching()}, IsCrouched: ${player_pawn.IsCrouched()}`;
    this.drawOnRow(message, 11, EasyAnnoColorEnum.WHITE);
  }

  private showPlayerZeroIsMovingHorizontally() {
    const is_moving_horizontally = playerManager.playerZeroIsMovingHorizontally();
    this.drawOnRow(`playerZeroIsMovingHorizontally(): ${is_moving_horizontally}`, 12, EasyAnnoColorEnum.WHITE);
  }

  private showSpawnerLocation() {
    try {
      const spawner_button = Entities.FindByName("spawner_button_ct_1")[0];
      var { x, y, z } = spawner_button.GetAbsOrigin();
      this.drawOnRow(`spawner_button_ct_1: ${x.toFixed(2)} ${y.toFixed(2)} ${z.toFixed(2)}, IsValid(): ${spawner_button.IsValid()}`, 13, EasyAnnoColorEnum.WHITE);

      const spawner_model = Entities.FindByName("spawner_model_ct_1")[0] as BaseModelEntity;
      var { x, y, z } = spawner_model.GetAbsOrigin();
      this.drawOnRow(`spawner_model_ct_1: ${x.toFixed(2)} ${y.toFixed(2)} ${z.toFixed(2)}, IsValid(): ${spawner_model.IsValid()}, IsGlowing(): ${spawner_model.IsGlowing()}`, 14, EasyAnnoColorEnum.WHITE);

    } catch {
      this.drawOnRow(`spawner_button_t_1/spawner_model_t_1 not found`, 13, EasyAnnoColorEnum.WHITE);
    }
  }

  private showSpawnerCount(spawnerCount: number) {
    this.drawOnRow(`spawner count: ${spawnerCount}`, 15, EasyAnnoColorEnum.WHITE);
  }

  private showDetailedErrorMessage() {
    if (debugUIViewModel.detailed_error_message) {
      const message = `Detailed error message: ${debugUIViewModel.detailed_error_message}`;
      this.drawOnRow(message, 20, EasyAnnoColorEnum.RED);
    }
  }
}

export const debugUI = new DebugUI();
