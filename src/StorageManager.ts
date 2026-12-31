import { Console } from "cs_script/point_script";
import { CommandError } from "@/src/CommandError";
import { SoundEffect, playSoundEffect } from "@/src/SoundEffect";
import { panoramaUI } from "@/src/ui/PanoramaUI";


class StorageManager {
  saveAnnotations(filename: string) {
    this.validateFilename(filename);
    Console.ServerCommand(`annotation_save ${filename}`);

    panoramaUI.setNotificationMessage(`Saved annotations to ${filename}.txt`);
    playSoundEffect(SoundEffect.SAVE);
  }

  private validateFilename(filename: string) {
    if (filename.includes(" "))
      throw new CommandError("Filename cannot contain spaces.");

    if (filename.includes("."))
      throw new CommandError("Filename should not contain extensions (e.g. '.txt').\nThe extension .txt will be added automatically.");
  }
}

export const storageManager = new StorageManager();
