import { Instance, Console } from "cs_script/point_script";
import { CommandError } from "./CommandError";
import { SoundEffect, SoundEffectPlayer } from "./SoundEffectPlayer";
import { UIManager } from "./UIManager";

export class StorageManager {
  uiManager: UIManager;
  soundEffectPlayer: SoundEffectPlayer;
  storageManager: StorageManager;
  has_unsaved_changes = false;
  currently_loaded_file = this.getDefaultAnnotationFilename();

  constructor(uiManager: UIManager, soundEffectPlayer: SoundEffectPlayer, storageManager: StorageManager) {
    this.uiManager = uiManager;
    this.soundEffectPlayer = soundEffectPlayer;
    this.storageManager = storageManager;
  }

  getDefaultAnnotationFilename() {
    const map_name = Instance.GetMapName();
    let default_annotation_filename = map_name.replace("de_", "easy_anno_");

    if (default_annotation_filename === map_name)
      default_annotation_filename = `easy_anno_${default_annotation_filename}`;

    return default_annotation_filename;
  }

  getPresetAnnotationsFilename() {
    const HAS_PRESET = [
      "de_dust2",
      "de_ancient",
      "de_inferno",
      "de_mirage",
      "de_anubis",
      "de_nuke",
      "de_overpass",
    ];

    const map_name = Instance.GetMapName();

    if (!HAS_PRESET.includes(map_name))
      throw new CommandError(`No preset annotations. Map creator doesn't know any grenades on ${map_name} yet (xD)`);

    return map_name.replace("de_", "easy_anno_preset_");
  }

  getFormattedFilename(filename: string) {
    // Adds .txt and "(Default file)" if appropriate
    let formatted = `${filename}.txt`;

    if (filename === this.getDefaultAnnotationFilename())
      formatted = `${formatted} (Default file)`;

    return formatted;
  }

  validateFilename(filename: string, attempting_to_save: boolean) {
    if (filename.includes(" "))
      throw new CommandError("Filename cannot contain spaces.");

    if (filename.includes("."))
      throw new CommandError("Filename should not contain extensions (e.g. '.txt').\nThe extension .txt will be added automatically.");

    // Allow LOADING from preset file, but NOT saving (overwriting) it
    if (attempting_to_save && filename.startsWith("easy_anno_preset_"))
      throw new CommandError("This is the file that the preset example annotations are saved to.\nPlease choose a different filename.");
  }

  validateNoUnsavedChanges() {
    const UNSAVED_CHANGES_WARNING = "You currently have unsaved changes.\n" +
      "Use /saveas to if you don't want to lose them.\n" +
      "Use /append to load annotations without clearing currently existing ones.\n" +
      "Use /discard to permanently remove them.";

    if (this.has_unsaved_changes)
      throw new CommandError(UNSAVED_CHANGES_WARNING);
  }

  saveCurrentlyLoadedFile() {
    this.saveAnnotations(this.currently_loaded_file);
  }

  saveAnnotations(filename: string) {
    this.validateFilename(filename, true);

    Console.ServerCommand(`annotation_save ${filename}`);
    this.has_unsaved_changes = false;
    this.currently_loaded_file = filename;

    const formatted = this.getFormattedFilename(filename);
    let message = `Saved annotations to ${formatted}`;

    this.uiManager.setNotificationMessage(message);
    this.soundEffectPlayer.play(SoundEffect.SAVE);
  }

  loadDefaultAnnotationFile() {
    const filename = this.getDefaultAnnotationFilename();
    this.loadAnnotationFile(filename);
  }

  loadAnnotationFile(filename: string) {
    Console.Log(`Loading annotation file ${filename}`);
    this.validateFilename(filename, false);
    this.validateNoUnsavedChanges();

    Console.ServerCommand(`annotation_load ${filename}`);

    this.currently_loaded_file = filename;
    this.has_unsaved_changes = false;

    const formatted = this.getFormattedFilename(filename);
    let message = `Loaded annotations from ${formatted}`;

    this.uiManager.setNotificationMessage(message);
    this.soundEffectPlayer.play(SoundEffect.LOAD);
  }

  reloadCurrentAnnotations() {
    this.validateNoUnsavedChanges();
    this.loadAnnotationFile(this.currently_loaded_file);
  }

  appendAnnotations(filename: string) {
    this.validateFilename(filename, false);

    // Note: Use of /append is prevented if there are unsaved changes because undoing append requires doing /undo for every annotation appended
    // If in future `annotation_append` was made reversible with one command this check could be removed.
    this.validateNoUnsavedChanges();

    Console.ServerCommand(`annotation_append ${filename}`);
    this.storageManager.has_unsaved_changes = true;

    this.uiManager.setNotificationMessage(`Appended annotations from ${filename}.txt`);
  }

  appendPresetAnnotations() {
    const preset_annotations_filename = this.getPresetAnnotationsFilename();
    this.appendAnnotations(preset_annotations_filename);
    this.uiManager.setNotificationMessage(`Appended premade annotation set for ${Instance.GetMapName()}`);
  }

  discardUnsavedChanges() {
    this.has_unsaved_changes = false;
    this.loadAnnotationFile(this.currently_loaded_file);

    const formatted = this.getFormattedFilename(this.currently_loaded_file);

    this.uiManager.setNotificationMessage(`Discarded all changes to ${formatted}`);
    this.soundEffectPlayer.play(SoundEffect.REMOVE_ANNOTATION);
  }
}
