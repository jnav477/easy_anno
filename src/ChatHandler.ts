import { Console } from "cs_script/point_script";
import { spawnerManager } from '@/src/spawns/SpawnerManager';
import { helpMenu } from '@/src/help/HelpMenu';
import { CommandError } from "@/src/CommandError";
import { scheduler } from '@/src/lib/Scheduler';
import { panoramaUI } from "@/src/ui/PanoramaUI";
import { debugUI } from '@/src/ui/DebugUI';
import { debugUIViewModel } from './ui/DebugUIViewModel';
import { annotationManager } from '@/src/annotation/AnnotationManager';
import { storageManager } from '@/src/StorageManager';
import { playerManager } from '@/src/player/PlayerManager';
import { SoundEffect, playSoundEffect } from '@/src/SoundEffect';
import * as server from '@/src/server';

// TODO: define CommandNotRecognizedError and RecognizedCommandError
// TODO: simplify
class ChatHandler {
  // Chat messages with this prefix will be ignored by command parser
  prefix = "[easy_anno]"; // TODO: const
  copy_tip = "(Tip) To copy text from chat: Right-click > Select 'Copy highlighted text'.";

  handlePlayerChat({ text }: { text: string; }) {
    if (text.trim().startsWith("/")) {
      const { cmd, args } = this.parseCommand(text);
      this.handleChatCommand(cmd, args, text);
    }
  }

  // TODO: Overcomplicated
  private handleChatCommand(cmd: string, args: string[], text: string) {
    try {
      switch (cmd) {
        case "help":
          return panoramaUI.showLayout("help_layout", 0);

        case "demo":
          Console.Log(helpMenu.getDemoLink());
          this.sendChatMessage(helpMenu.getDemoLink(), true);
          return;

        case "map":
          return panoramaUI.showLayout("map_selector_layout", 0);

        case "autoadd":
        case "a":
          return annotationManager.createAnnotationFromLineupCache(args[0]);

        case "addlastthrow":
        case "alt":
          return annotationManager.createAnnotationUsingCurrentPosition(args[0]);

        case "addnextthrow":
        case "ant":
          return annotationManager.primeAddNextThrow(args[0]);

        case "addspot":
        case "spot":
          return annotationManager.addSpot();

        case "cleanup":
        case "cu":
          panoramaUI.setNotificationMessage("Cleaned up live grenades.");
          return server.cleanup();

        case "rethrow":
        case "rt":
          return annotationManager.rethrow();

        case "crouch":
        case "c":
          return playerManager.toggleCrouch();

        case "addtext":
        case "text":
          this.validateParameterCount(cmd, 1, args);
          return annotationManager.addText(args[0], args[1]);

        case "undo":
          return annotationManager.undoLastAnnotation();

        case "clearall":
          return annotationManager.clearAllAnnotations();

        case "saveas":
          this.validateParameterCount(cmd, 1, args);
          return storageManager.saveAnnotations(args[0]);

        // Deprecated
        case "save":
          throw new CommandError("Due to a bug in the base game, easy_anno can no longer track the currently loaded annotation file.\nUse the /saveas <filename> command to save annotations instead.");
        case "load":
        case "loaddefault":
        case "preset":
        case "reload":
        case "append":
        case "discard":
          throw new CommandError("Due to a bug in the base game, easy_anno can't directly load annotation files.\nUse the dropdown in the pause menu to load them instead (press ESC).");

        case "files":
          Console.Log(helpMenu.getAnnotationFolderPath());
          this.sendChatMessage(helpMenu.getAnnotationFolderPath(), true);
          return;

        case "spawns":
          return spawnerManager.toggleSpawnerVisibility();

        case "radar":
          return debugUI.toggleRadar();

        case "restart":
          panoramaUI.setNotificationMessage("Restarting match...");
          return server.restartServer();

        case "debug":
          return debugUI.toggleDebugMode();

        default:
          playSoundEffect(SoundEffect.ERROR);
          debugUIViewModel.error_message = `Command /${cmd} not recognized. Type /help in chat for a detailed list of commands.`;
      }

    } catch (error) {
      if (!(error instanceof Error)) {
        Console.Log(`ERROR:Unexpected non-Error value: ${String(error)}`);
        return;
      }

      if (error instanceof CommandError)
        this.displayCommandError(cmd, error.message);
      else {
        Console.Log(error.message);
        playSoundEffect(SoundEffect.ERROR);
        debugUIViewModel.detailed_error_message = error.message;
      }
    }
  }

  private parseCommand(text: string): { cmd: string, args: string[]; } {
    text = text.trim();

    // Remove leading slash
    if (text.startsWith("/"))
      text = text.slice(1);

    text = text.trim(); // Handles errant space after slash (e.g. / add)


    // cmd = First word
    const cmd = text.split(/\s+/)[0];
    let rest_of_text = text.slice(cmd.length).trim();

    // Would've preferred double-quotes ("") but they're auto-removed by the game :(
    const in_square_brackets = /\[([^\]]*)\]/g; // Match strings in square brackets e.g. [Parameter 1]
    const matches_iterator = rest_of_text.matchAll(in_square_brackets);
    const matches_array = [...matches_iterator]; // Shorthand for converting iterator to array
    let args = matches_array.map(m => m[1]); // Each match is an array where [1] is the matched string itself

    if (args.length === 0) { // No bracketed params
      if (rest_of_text.length > 0) // One unbracketed param
        args = [rest_of_text];
    }

    return { cmd, args };
  }

  private displayCommandError(command: string, error_details: string) {
    debugUIViewModel.error_message = `Failed to execute command /${command}. Type /help in chat for command usage details.\n${error_details}`;
  }

  // TODO: make this better
  private validateParameterCount(cmd: string, min_args: number, args: string[]) {
    if (args.length < min_args)
      throw new CommandError(`Command /${cmd} requires ${min_args} parameter(s). You may have forgotten to include square brackets [] around parameters.`);
  }

  // Intended for messages that the player needs to copy and paste. Otherwise, use PanoramaUI.setNotificationMessage()
  sendChatMessage(message: string, include_copy_tip: boolean) {
    if (include_copy_tip) {
      scheduler.addTask(16,
        () => Console.ServerCommand(`say "${this.prefix} ${this.copy_tip}"`)
      );
    }

    scheduler.addTask(48,
      () => Console.ServerCommand(`say "${this.prefix} ${message}"`)
    );
  }
}

export const chatHandler = new ChatHandler();
