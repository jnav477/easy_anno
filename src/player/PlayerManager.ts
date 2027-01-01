import { Instance, Console, Vector, CSPlayerController, CSPlayerPawn, QAngle } from "cs_script/point_script";
import { Position } from './PlayerPosition';
import { SoundEffect, playSoundEffect } from "@/src/SoundEffect";
import { CommandError } from "@/src/CommandError";
import { scheduler } from "@/src/lib/Scheduler";
import { panoramaUI } from "@/src/ui/PanoramaUI";


const DEFAULT_MAX_MOVEMENT_SPEED = 320;
const DEFAULT_GRAVITY = 800;

// TODO: Support multiple players
class PlayerManager {
  getPlayerZeroPawn() {
    const player_controller = Instance.GetPlayerController(0);
    if (!(player_controller instanceof CSPlayerController))
      throw new CommandError("ERROR: No player zero controller found");

    const player_pawn = player_controller.GetPlayerPawn();
    if (!(player_pawn instanceof CSPlayerPawn))
      throw new CommandError("ERROR: No player zero pawn found");

    return player_pawn;
  }

  getPlayerZeroPosition() {
    const player_zero_pawn = this.getPlayerZeroPawn();
    return this.getPawnPosition(player_zero_pawn);
  }

  playerZeroIsMovingHorizontally() {
    const player_zero_pawn = this.getPlayerZeroPawn();

    const { x, y, z } = player_zero_pawn.GetAbsVelocity();

    // Ignore movement along the vertical z-axis (jumping)
    return (x !== 0) || (y !== 0);
  }

  getPawnPosition(pawn: CSPlayerPawn) {
    return {
      location: pawn.GetAbsOrigin(),
      angles: pawn.GetEyeAngles(),
      velocity: { x: 0, y: 0, z: 0 },
      is_crouched: pawn.IsDucked(),
    };
  };

  setPosition(position: Position) { // TODO: Add guard instead of !
    this.setLocation(position.location!);
    this.setLookAngle(position.angles!);
  }

  setLocation({ x, y, z }: Vector) {
    this.removeMomentum();
    Console.ServerCommand("noclip 0");

    const setpos_command = `setpos ${x} ${y} ${z}`;
    Console.ServerCommand(setpos_command);

    playSoundEffect(SoundEffect.TELEPORT);
  }

  private removeMomentum() {
    const player_pawn = this.getPlayerZeroPawn();
    player_pawn.Teleport({ velocity: { x: 0, y: 0, z: 0 } });
  }

  private setLookAngle({ pitch, yaw, roll }: QAngle) {
    const setang_command = `setang ${pitch} ${yaw} ${roll}`;
    Console.ServerCommand(setang_command);
  }

  crouchForTicks(ticks_to_crouch: number) {
    this.crouch();
    scheduler.addTask(ticks_to_crouch, () => this.uncrouch());
  }

  toggleCrouch() {
    if (this.getPlayerZeroPawn().IsDucked()) {
      this.uncrouch();
      panoramaUI.setNotificationMessage("Uncrouched");

    } else {
      this.crouch();
      panoramaUI.setNotificationMessage("Crouched. Repeat /crouch (/c) to stand back up again");
    }
  }

  private crouch() {
    Console.ServerCommand("+duck");
  }

  private uncrouch() {
    Console.ServerCommand("-duck");
  }

  freezeAllPawnsForTicks(ticks_to_freeze: number) {
    this.freezeAllPawns();
    scheduler.addTask(ticks_to_freeze, () => this.unfreezeAllPawns());
  }

  private freezeAllPawns() {
    Console.ServerCommand("sv_maxspeed 0");
    Console.ServerCommand("sv_gravity 99999");
  }

  private unfreezeAllPawns() {
    Console.ServerCommand(`sv_maxspeed ${DEFAULT_MAX_MOVEMENT_SPEED}`);
    Console.ServerCommand(`sv_gravity ${DEFAULT_GRAVITY}`);

  }

  freezeMouseMovementForTicks(ticks_to_freeze: number, angles: QAngle) {
    // I chose to repeatedly set look angle instead of dropping `m_yaw` and `m_pitch` to 0 just in case any players have these set to a non-default value.
    // Also if the script crashes before unfreezing I don't want the player to be confused why they can't look around in their next game.
    // You can jitter your crosshair around if you try but the annotation will still go to the correct position.
    scheduler.addContinuousTask(0, ticks_to_freeze,
      () => this.setLookAngle(angles)
    );
  }
}

export const playerManager = new PlayerManager();
