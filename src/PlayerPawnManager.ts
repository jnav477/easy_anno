import { Instance, Console, Vector, CSPlayerController, CSPlayerPawn, QAngle } from "cs_script/point_script";
import { SoundEffect, SoundEffectPlayer } from "./SoundEffectPlayer";
import { ZERO_VELOCITY_VECTOR } from "./ZERO_VELOCITY_VECTOR";
import { CommandError } from "./CommandError";
import { Position } from "./LineupCache";
import { Scheduler } from "./lib/Scheduler";
import { UIViewModel } from "./UIManager";

export class PlayerPawnManager {
  scheduler: Scheduler;
  uiViewModel: UIViewModel;
  soundEffectPlayer: SoundEffectPlayer;
  DEFAULT_MAX_MOVEMENT_SPEED = 320;

  constructor(
    scheduler: Scheduler,
    uiViewModel: UIViewModel,
    soundEffectPlayer: SoundEffectPlayer
  ) {
    this.scheduler = scheduler;
    this.soundEffectPlayer = soundEffectPlayer;
    this.uiViewModel = uiViewModel;
  }

  // TODO: Support multiple players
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
      velocity: ZERO_VELOCITY_VECTOR,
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

    this.soundEffectPlayer.play(SoundEffect.TELEPORT);
  }

  removeMomentum() {
    const player_pawn = this.getPlayerZeroPawn();
    player_pawn.Teleport({ velocity: ZERO_VELOCITY_VECTOR });
  }

  setLookAngle({ pitch, yaw, roll }: QAngle) {
    const setang_command = `setang ${pitch} ${yaw} ${roll}`;
    Console.ServerCommand(setang_command);
  }

  crouch() {
    Console.ServerCommand("+duck");
  }

  uncrouch() {
    Console.ServerCommand("-duck");
  }

  crouchForTicks(ticks_to_crouch: number) {
    this.crouch();
    this.scheduler.addTask(ticks_to_crouch, () => this.uncrouch());
  }

  toggleCrouch() {
    if (this.getPlayerZeroPawn().IsDucked()) {
      this.uncrouch();
      this.uiViewModel.notification_message = "Uncrouched";

    } else {
      this.crouch();
      this.uiViewModel.notification_message = "Crouched. Repeat /crouch (/c) to stand back up again";
    }
  }

  freezeAllPawns() {
    Console.ServerCommand("sv_maxspeed 0");
  }

  unfreezeAllPawns() {
    Console.ServerCommand(`sv_maxspeed ${this.DEFAULT_MAX_MOVEMENT_SPEED}`);
  }

  freezeAllPawnsForTicks(ticks_to_freeze: number) {
    this.freezeAllPawns();
    this.scheduler.addTask(ticks_to_freeze, () => this.unfreezeAllPawns());
  }

  freezeMouseMovementForTicks(ticks_to_freeze: number, angles: QAngle) {
    // I chose to repeatedly set look angle instead of dropping `m_yaw` and `m_pitch` to 0 just in case any players have these set to a non-default value.
    // Also if the script crashes before unfreezing I don't want the player to be confused why they can't look around in their next game.
    // You can jitter your crosshair around if you try but the annotation will still go to the correct position.
    this.scheduler.addContinuousTask(0, ticks_to_freeze,
      () => this.setLookAngle(angles)
    );
  }
}
