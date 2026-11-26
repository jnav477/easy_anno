import { Console } from "cs_script/point_script";
import { CustomError } from "./CustomError";
import { SoundEffect } from "./SoundEffectPlayer";
import { AnnotationJob } from "./AnnotationJob";

export class EasyAnno {
  constructor(context) {
    this.context = context;
  }

  validateGrenadeHasBeenCached() {
    if (this.context.lineupCache.isEmpty())
      throw new CustomError("You haven't thrown any grenades yet.\nThrow a grenade first, then use /autoadd, /addlastthrow, or /addnextthrow to annotate it.");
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
    this.context.uiManager.setNotificationMessage("Cleaned up live grenades.");
  }

  rethrow() {
    this.validateGrenadeHasBeenCached();
    Console.ServerCommand("sv_rethrow_last_grenade");
    this.context.uiManager.setNotificationMessage("Re-throwing last grenade you threw");
  }

  undoLastAnnotation() {
    Console.ServerCommand("annotation_delete_previous_node_set");
    this.context.storageManager.has_unsaved_changes = true;
    this.context.uiManager.setNotificationMessage("Removed last annotation");
    this.context.soundEffectPlayer.play(SoundEffect.REMOVE_ANNOTATION);
  }

  addSpot() {
    Console.ServerCommand("annotation_create spot");
    this.context.storageManager.has_unsaved_changes = true;
  }

  addText(title, description) {
    if (!title && !description)
      throw new CustomError("You may omit title OR description, but not both.");

    if (!title)
      title = "";

    if (!description)
      description = "";

    Console.ServerCommand(`annotation_create text "${title}" "${description}" float true`);

    this.context.storageManager.has_unsaved_changes = true;
  }

  // Teleport to lineupcache.position and create annotation
  createAnnotationFromCachedThrowPosition(label) {
    this.validateGrenadeHasBeenCached();

    if (this.context.lineupCache.was_moving)
      throw new CustomError("You may have been moving while throwing the previous grenade.\n/autoadd doesn't work properly for moving throws.\nTry /addnextthrow (/ant) or /addlastthrow (/alt) instead.");

    this.context.uiManager.setNotificationMessage("Auto-annotating last thrown grenade...");

    // Teleport to last throw position and freeze player
    const TICKS_TO_FREEZE = 72;

    const playerPawnManager = this.context.playerPawnManager;
    const position = this.context.lineupCache.position;
    const grenade_type = this.context.lineupCache.grenade_type;

    playerPawnManager.setPosition(position);
    playerPawnManager.freezeMouseMovementForTicks(TICKS_TO_FREEZE, position.angles);
    playerPawnManager.freezeAllPawnsForTicks(TICKS_TO_FREEZE);

    if (position.isCrouched)
      playerPawnManager.crouchForTicks(TICKS_TO_FREEZE);

    // Schedule creation of annotation
    const ANNOTATE_DELAY = 64;

    const annotation_job = new AnnotationJob({
      context: this.context,
      grenade_type: grenade_type,
      label: label,
      message: "Auto-annotated last-thrown grenade",
    });

    this.context.scheduler.addTask(ANNOTATE_DELAY, () => annotation_job.run());

    this.context.storageManager.has_unsaved_changes = true;
  }

  // Create annotation using player's CURRENT position (without teleporting), but LAST-THROWN grenade's DESTINATION
  createAnnotationUsingCurrentPosition(label, message = null) {
    this.validateGrenadeHasBeenCached();

    // Allow #handleGunfire to override message (created using /addnextshot), otherwise use default message (regular /add command)
    if (!message)
      message = "Annotated last-thrown grenade using current position";

    // Create annotation without teleporting to last throw position
    const annotation_job = new AnnotationJob({
      context: this.context,
      grenade_type: this.context.lineupCache.grenade_type,
      label: label,
      message: message,
    });

    annotation_job.run();

    this.context.storageManager.has_unsaved_changes = true;
  }

  primeAddNextThrow(label) {
    this.context.lineupCache.setPosition();
    this.context.lineupCache.saved_label = label;
    this.context.lineupCache.waiting_for_throw = true;

    const message = "/addnextthrow has been primed. Throw the grenade and it will be automatically annotated.";
    this.context.uiManager.setNotificationMessage(message);
  }

  handleGrenadeThrow({ projectile }) {
    const lineupCache = this.context.lineupCache;

    // /addnextthrow has been primed
    if (lineupCache.waiting_for_throw) {
      lineupCache.waiting_for_throw = false;
      lineupCache.setFromGrenadeProjectile(projectile);

      this.context.uiManager.setNotificationMessage("Grenade thrown, creating annotation...");
      this.context.scheduler.addTask(64,
        () => this.createAnnotationFromCachedThrowPosition(lineupCache.saved_label)
      );

    } else {
      lineupCache.setFromGrenadeProjectile(projectile);
      lineupCache.setPosition();
    }
  }

  primeAddNextShot(label) {
    this.validateGrenadeHasBeenCached();

    this.context.lineupCache.saved_label = label;
    this.context.lineupCache.waiting_for_gunshot = true;

    const message = "/addnextshot has been primed.\nReturn the the original lineup position, then fire any weapon to create an annotation.";
    this.context.uiManager.setNotificationMessage(message);
  }

  handleGunfire() {
    // /addnextshot has been primed
    if (this.context.lineupCache.waiting_for_gunshot) {
      this.createAnnotationUsingCurrentPosition(
        this.context.lineupCache.saved_label,
        "Annotated last-thrown grenade using gunshot direction"
      );

      this.context.lineupCache.waiting_for_gunshot = false;
    }
  }

  clearAllAnnotations() {
    Console.ServerCommand("annotation_clear");
    this.context.uiManager.setNotificationMessage("Cleared all annotations.");
    this.context.storageManager.has_unsaved_changes = true;
    this.context.soundEffectPlayer.play(SoundEffect.REMOVE_ANNOTATION);
  }
}
