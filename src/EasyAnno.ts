import { UIManager } from './UIManager';
import { CSGrenadeProjectileBase } from "cs_script/point_script";
import { Console } from "cs_script/point_script";
import { CommandError } from "./CommandError";
import { SoundEffect, SoundEffectPlayer } from "./SoundEffectPlayer";
import { AnnotationJob } from "./AnnotationJob";
import { LineupCache } from './LineupCache';
import { StorageManager } from './StorageManager';
import { PlayerPawnManager } from './PlayerPawnManager';
import { Scheduler } from './Scheduler';
import { GrenadeType } from './GrenadeType';

export class EasyAnno {
  uiManager: UIManager;
  lineupCache: LineupCache;
  storageManager: StorageManager;
  playerPawnManager: PlayerPawnManager;
  soundEffectPlayer: SoundEffectPlayer;
  scheduler: Scheduler;

  constructor(
    uiManager: UIManager,
    lineupCache: LineupCache,
    storageManager: StorageManager,
    playerPawnManager: PlayerPawnManager,
    soundEffectPlayer: SoundEffectPlayer,
    scheduler: Scheduler
  ) {
    this.uiManager = uiManager;
    this.lineupCache = lineupCache;
    this.storageManager = storageManager;
    this.playerPawnManager = playerPawnManager;
    this.soundEffectPlayer = soundEffectPlayer;
    this.scheduler = scheduler;
  }

  validateGrenadeHasBeenCached() {
    // Ensures lineupCache properties are all not null. Use ! to supress TypeScript warnings (e.g. this.lineupCache.grenade_type!)
    if (!this.lineupCache.hasGrenadeBeenCached())
      throw new CommandError("You haven't thrown any grenades yet.\nThrow a grenade first, then use /autoadd, /addlastthrow, or /addnextthrow to annotate it.");
  }

  cleanup() {
    const cleanup_command = `
      ent_fire smokegrenade_projectile kill;
      ent_fire molotov_projectile kill;
      ent_fire inferno kill;
      ent_fire flashbang_projectile kill;
      ent_fire hegrenade_projectile kill;
      ent_fire decoy_projectile kill;
      stopsound
      `;

    Console.ServerCommand(cleanup_command);
    this.uiManager.setNotificationMessage("Cleaned up live grenades.");
  }

  rethrow() {
    this.validateGrenadeHasBeenCached();
    Console.ServerCommand("sv_rethrow_last_grenade");
    this.uiManager.setNotificationMessage("Re-throwing last grenade you threw");
  }

  undoLastAnnotation() {
    Console.ServerCommand("annotation_delete_previous_node_set");
    this.storageManager.has_unsaved_changes = true;
    this.uiManager.setNotificationMessage("Removed last annotation");
    this.soundEffectPlayer.play(SoundEffect.REMOVE_ANNOTATION);
  }

  addSpot() {
    Console.ServerCommand("annotation_create spot");
    this.storageManager.has_unsaved_changes = true;
  }

  addText(title: string, description: string) {
    if (!title && !description)
      throw new CommandError("You may omit title OR description, but not both.");

    if (!title)
      title = "";

    if (!description)
      description = "";

    Console.ServerCommand(`annotation_create text "${title}" "${description}" float true`);

    this.storageManager.has_unsaved_changes = true;
  }

  // Called immediately by /autoadd (/a)
  // Teleport to lineupcache.position and create annotation
  createAnnotationFromCachedThrowPosition(label: string) {
    this.validateGrenadeHasBeenCached();

    if (this.lineupCache.was_moving)
      throw new CommandError("You may have been moving while throwing the previous grenade.\n/autoadd doesn't work properly for moving throws.\nTry /addnextthrow (/ant) or /addlastthrow (/alt) instead.");

    this.uiManager.setNotificationMessage("Auto-annotating last thrown grenade...");

    // Teleport to last throw position and freeze player
    const TICKS_TO_FREEZE = 72;

    const playerPawnManager = this.playerPawnManager;
    const position = this.lineupCache.position;

    playerPawnManager.setPosition(position);
    playerPawnManager.freezeMouseMovementForTicks(TICKS_TO_FREEZE, position.angles!);
    playerPawnManager.freezeAllPawnsForTicks(TICKS_TO_FREEZE);

    if (position.is_crouched)
      playerPawnManager.crouchForTicks(TICKS_TO_FREEZE);

    // Schedule creation of annotation
    const ANNOTATE_DELAY = 64;

    const annotation_job = new AnnotationJob({
      uiManager: this.uiManager,
      soundEffectPlayer: this.soundEffectPlayer,
      grenade_type: this.lineupCache.grenade_type!,
      label: label,
      message: "Auto-annotated last-thrown grenade",
    });

    this.scheduler.addTask(ANNOTATE_DELAY, () => annotation_job.run());

    this.storageManager.has_unsaved_changes = true;
  }

  // Called immediately by /addlastthrow (/alt)
  // Create annotation using player's CURRENT position (without teleporting), but LAST-THROWN grenade's DESTINATION
  createAnnotationUsingCurrentPosition(label: string, message: string = "") {
    this.validateGrenadeHasBeenCached();

    // Allow #handleGunfire to override message (created using /addnextshot), otherwise use default message (regular /add command)
    if (!message)
      message = "Annotated last-thrown grenade using current position";

    // Create annotation without teleporting to last throw position
    const annotation_job = new AnnotationJob({
      uiManager: this.uiManager,
      soundEffectPlayer: this.soundEffectPlayer,
      grenade_type: this.lineupCache.grenade_type!,
      label: label,
      message: message,
    });

    annotation_job.run();

    this.storageManager.has_unsaved_changes = true;
  }

  primeAddNextThrow(label: string) {
    this.lineupCache.setPosition();
    this.lineupCache.saved_label = label;
    this.lineupCache.waiting_for_throw = true;

    const message = "/addnextthrow has been primed. Throw the grenade and it will be automatically annotated.";
    this.uiManager.setNotificationMessage(message);
  }

  handleGrenadeThrow({ projectile }: { projectile: CSGrenadeProjectileBase; }) {
    const lineupCache = this.lineupCache;

    // /addnextthrow has been primed
    if (lineupCache.waiting_for_throw) {
      lineupCache.waiting_for_throw = false;
      lineupCache.setFromGrenadeProjectile(projectile);

      this.uiManager.setNotificationMessage("Grenade thrown, creating annotation...");
      this.scheduler.addTask(64,
        () => this.createAnnotationFromCachedThrowPosition(lineupCache.saved_label)
      );

    } else {
      lineupCache.setFromGrenadeProjectile(projectile);
      lineupCache.setPosition();
    }
  }

  primeAddNextShot(label: string) {
    this.validateGrenadeHasBeenCached();

    this.lineupCache.saved_label = label;
    this.lineupCache.waiting_for_gunshot = true;

    const message = "/addnextshot has been primed.\nReturn the the original lineup position, then fire any weapon to create an annotation.";
    this.uiManager.setNotificationMessage(message);
  }

  // TODO: delete
  handleGunfire() {
    // /addnextshot has been primed
    if (this.lineupCache.waiting_for_gunshot) {
      this.createAnnotationUsingCurrentPosition(
        this.lineupCache.saved_label,
        "Annotated last-thrown grenade using gunshot direction"
      );

      this.lineupCache.waiting_for_gunshot = false;
    }
  }

  clearAllAnnotations() {
    Console.ServerCommand("annotation_clear");
    this.uiManager.setNotificationMessage("Cleared all annotations.");
    this.storageManager.has_unsaved_changes = true;
    this.soundEffectPlayer.play(SoundEffect.REMOVE_ANNOTATION);
  }
}
