import { Instance, Console, Vector, CSPlayerController, CSPlayerPawn, QAngle } from "cs_script/point_script";
import { SoundEffect, playSoundEffect } from "../SoundEffect";
import { CommandError } from "../CommandError";
import { Position } from './Position';
import * as scheduler from "../lib/Scheduler";
import { uiViewModel } from "../ui/UIViewModel";


const DEFAULT_MAX_MOVEMENT_SPEED = 320;

// TODO: Support multiple players
export function getPlayerZeroPawn() {
  const player_controller = Instance.GetPlayerController(0);
  if (!(player_controller instanceof CSPlayerController))
    throw new CommandError("ERROR: No player zero controller found");

  const player_pawn = player_controller.GetPlayerPawn();
  if (!(player_pawn instanceof CSPlayerPawn))
    throw new CommandError("ERROR: No player zero pawn found");

  return player_pawn;
}

export function getPlayerZeroPosition() {
  const player_zero_pawn = getPlayerZeroPawn();
  return getPawnPosition(player_zero_pawn);
}

export function playerZeroIsMovingHorizontally() {
  const player_zero_pawn = getPlayerZeroPawn();

  const { x, y, z } = player_zero_pawn.GetAbsVelocity();

  // Ignore movement along the vertical z-axis (jumping)
  return (x !== 0) || (y !== 0);
}

export function getPawnPosition(pawn: CSPlayerPawn) {
  return {
    location: pawn.GetAbsOrigin(),
    angles: pawn.GetEyeAngles(),
    velocity: { x: 0, y: 0, z: 0 },
    is_crouched: pawn.IsDucked(),
  };
};

export function setPosition(position: Position) { // TODO: Add guard instead of !
  setLocation(position.location!);
  setLookAngle(position.angles!);
}

export function setLocation({ x, y, z }: Vector) {
  removeMomentum();
  Console.ServerCommand("noclip 0");

  const setpos_command = `setpos ${x} ${y} ${z}`;
  Console.ServerCommand(setpos_command);

  playSoundEffect(SoundEffect.TELEPORT);
}

function removeMomentum() {
  const player_pawn = getPlayerZeroPawn();
  player_pawn.Teleport({ velocity: { x: 0, y: 0, z: 0 } });
}

function setLookAngle({ pitch, yaw, roll }: QAngle) {
  const setang_command = `setang ${pitch} ${yaw} ${roll}`;
  Console.ServerCommand(setang_command);
}

export function crouchForTicks(ticks_to_crouch: number) {
  crouch();
  scheduler.addTask(ticks_to_crouch, () => uncrouch());
}

export function toggleCrouch() {
  if (getPlayerZeroPawn().IsDucked()) {
    uncrouch();
    uiViewModel.notification_message = "Uncrouched";

  } else {
    crouch();
    uiViewModel.notification_message = "Crouched. Repeat /crouch (/c) to stand back up again";
  }
}

function crouch() {
  Console.ServerCommand("+duck");
}

function uncrouch() {
  Console.ServerCommand("-duck");
}

export function freezeAllPawnsForTicks(ticks_to_freeze: number) {
  freezeAllPawns();
  scheduler.addTask(ticks_to_freeze, () => unfreezeAllPawns());
}

function freezeAllPawns() {
  Console.ServerCommand("sv_maxspeed 0");
}

function unfreezeAllPawns() {
  Console.ServerCommand(`sv_maxspeed ${DEFAULT_MAX_MOVEMENT_SPEED}`);
}

export function freezeMouseMovementForTicks(ticks_to_freeze: number, angles: QAngle) {
  // I chose to repeatedly set look angle instead of dropping `m_yaw` and `m_pitch` to 0 just in case any players have these set to a non-default value.
  // Also if the script crashes before unfreezing I don't want the player to be confused why they can't look around in their next game.
  // You can jitter your crosshair around if you try but the annotation will still go to the correct position.
  scheduler.addContinuousTask(0, ticks_to_freeze,
    () => setLookAngle(angles)
  );
}
