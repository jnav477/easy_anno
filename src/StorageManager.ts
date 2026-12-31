import { Instance, Console } from "cs_script/point_script";
import { CommandError } from "@/src/CommandError";
import { SoundEffect, playSoundEffect } from "@/src/SoundEffect";
import { panoramaUI } from "@/src/ui/PanoramaUI";


class StorageManager {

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

  saveAnnotations(filename: string) {
    this.validateFilename(filename, true);

    Console.ServerCommand(`annotation_save ${filename}`);
    this.has_unsaved_changes = false;
    this.currently_loaded_file = filename;

    const formatted = this.getFormattedFilename(filename);
    let message = `Saved annotations to ${formatted}`;
    panoramaUI.setNotificationMessage(message);
    playSoundEffect(SoundEffect.SAVE);
  }
}

export const storageManager = new StorageManager();
