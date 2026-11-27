import { SpawnerManager } from './SpawnerManager';
import { HelpMenu } from './HelpMenu';
import { Console } from "cs_script/point_script";
import { CommandError } from "./CommandError";
import { Scheduler } from "./Scheduler";
import { UIManager, UIViewModel } from "./UIManager";
import { AnnotationManager } from './AnnotationManager';
import { ServerManager } from './ServerManager';
import { StorageManager } from './StorageManager';
import { PlayerPawnManager } from './PlayerPawnManager';
import { SoundEffect, SoundEffectPlayer } from './SoundEffectPlayer';

// define CommandNotRecognizedError
// define RecognizedCommandError

export class ChatManager {
  annotationManager: AnnotationManager;
  uiViewModel: UIViewModel;
  soundEffectPlayer: SoundEffectPlayer;
  scheduler: Scheduler;
  uiManager: UIManager;
  serverManager: ServerManager;
  helpMenu: HelpMenu;
  spawnerManager: SpawnerManager;
  storageManager: StorageManager;
  playerPawnManager: PlayerPawnManager;
  // Chat messages with this prefix will be ignored by command parser
  prefix = "[easy_anno]"; // TODO: const

  constructor(
    annotationManager: AnnotationManager,
    uiViewModel: UIViewModel,
    soundEffectPlayer: SoundEffectPlayer,
    scheduler: Scheduler,
    uiManager: UIManager,
    serverManager: ServerManager,
    helpMenu: HelpMenu,
    spawnerManager: SpawnerManager,
    storageManager: StorageManager,
    playerPawnManager: PlayerPawnManager
  ) {
    this.annotationManager = annotationManager;
    this.uiViewModel = uiViewModel;
    this.soundEffectPlayer = soundEffectPlayer;
    this.scheduler = scheduler;
    this.uiManager = uiManager;
    this.serverManager = serverManager;
    this.helpMenu = helpMenu;
    this.spawnerManager = spawnerManager;
    this.storageManager = storageManager;
    this.playerPawnManager = playerPawnManager;
  }

  // Intended for messages that the player needs to copy and paste. Otherwise, use UIManager#setNotificationMessage
  sendChatMessage(message: string, include_copy_tip: boolean) {
    const copy_tip = "(Tip) To copy text from chat: Right-click > Select 'Copy highlighted text'.";

    if (include_copy_tip) {
      this.scheduler.addTask(16,
        () => Console.ServerCommand(`say "${this.prefix} ${copy_tip}"`)
      );
    }

    this.scheduler.addTask(48,
      () => Console.ServerCommand(`say "${this.prefix} ${message}"`)
    );
  }

  showReloadTip() {
    // Commented out because reload command doesn't work
    // const message = "Tip: Use /reload if annotation elements aren't rendering properly (common after respawning).";
    // this.sendChatMessage(message, false);
  }

  handlePlayerChat({ text }: { text: string; }) {
    if (text.trim().startsWith("/")) {
      const { cmd, args } = this.parseCommand(text);
      this.handleChatCommand(cmd, args, text);
    }
  }

  // TODO: Overcomplicated
  handleChatCommand(cmd: string, args: string[], text: string) {
    try {
      switch (cmd) {
        case "help":
          return this.uiManager.showHelp(0);

        case "demo":
          Console.Log(this.helpMenu.getDemoLink());
          this.sendChatMessage(this.helpMenu.getDemoLink(), true);
          return;

        case "map":
          this.validateParameterCount(cmd, 1, args);
          return this.serverManager.setMap(args[0]);

        case "autoadd":
        case "a":
          return this.annotationManager.createAnnotationFromCachedThrowPosition(args[0]);

        case "addlastthrow":
        case "alt":
          return this.annotationManager.createAnnotationUsingCurrentPosition(args[0]);

        case "addnextthrow":
        case "ant":
          return this.annotationManager.primeAddNextThrow(args[0]);

        case "addnextshot":
        case "ans":
          return this.annotationManager.primeAddNextShot(args[0]);

        case "addspot":
        case "spot":
          return this.annotationManager.addSpot();

        case "cleanup":
        case "cu":
          return this.annotationManager.cleanup();

        case "rethrow":
        case "rt":
          return this.annotationManager.rethrow();

        case "crouch":
        case "c":
          return this.playerPawnManager.toggleCrouch();

        case "addtext":
        case "text":
          this.validateParameterCount(cmd, 1, args);
          return this.annotationManager.addText(args[0], args[1]);

        case "undo":
          return this.annotationManager.undoLastAnnotation();

        case "clearall":
          return this.annotationManager.clearAllAnnotations();

        case "save":
          throw new CommandError("Due to a bug in the base game, easy_anno can no longer track the currently loaded annotation file.\nUse the /saveas <filename> command to save annotations instead.");
        // Note: Reject if the typed command contained any more than "/save" (in case user meant to use /saveas)
        // TODO: This one check makes this method require text even though none of the other commands need it
        // Maybe rework so this check is reusable for other destructive commands
        // if (text.replace(/\s/g, "") !== "/save") {
        //   const message = "Command /save does not take any parameters. Did you mean to use /saveas?";
        //   throw new CommandError(message);
        // }
        // return this.storageManager.saveCurrentlyLoadedFile();
        case "saveas":
          this.validateParameterCount(cmd, 1, args);
          return this.storageManager.saveAnnotations(args[0]);

        case "load":
          throw new CommandError("Due to a bug in the base game, easy_anno can't directly load annotation files.\nUse the dropdown in the pause menu to load them instead (press ESC).");
        // this.validateParameterCount(cmd, 1, args);
        // return this.storageManager.loadAnnotationFile(args[0]);
        case "loaddefault":
          throw new CommandError("Due to a bug in the base game, easy_anno can't directly load annotation files.\nUse the dropdown in the pause menu to load them instead (press ESC).");
        // return this.storageManager.loadDefaultAnnotationFile();
        case "preset":
          throw new CommandError("Due to a bug in the base game, easy_anno can't directly load annotation files.\nUse the dropdown in the pause menu to load them instead (press ESC).");
        // return this.storageManager.appendPresetAnnotations();
        case "reload":
          throw new CommandError("Due to a bug in the base game, easy_anno can't directly load annotation files.\nUse the dropdown in the pause menu to load them instead (press ESC).");
        // return this.storageManager.reloadCurrentAnnotations();
        case "append":
          throw new CommandError("Due to a bug in the base game, easy_anno can't directly load annotation files.\nUse the dropdown in the pause menu to load them instead (press ESC).");
        // this.validateParameterCount(cmd, 1, args);
        // return this.storageManager.appendAnnotations(args[0]);
        case "discard":
          throw new CommandError("Due to a bug in the base game, easy_anno can't directly load annotation files.\nUse the dropdown in the pause menu to load them instead (press ESC).");
        // return this.storageManager.discardUnsavedChanges();
        case "files":
          Console.Log(this.helpMenu.getAnnotationFolderPath());
          this.sendChatMessage(this.helpMenu.getAnnotationFolderPath(), true);
          return;

        case "spawns":
          return this.spawnerManager.toggleSpawnerVisibility();

        case "radar":
          return this.uiManager.toggleRadar();

        case "restart":
          return this.serverManager.restart();

        case "debug":
          return this.uiManager.toggleDebugMode();

        default:
          this.soundEffectPlayer.play(SoundEffect.ERROR);
          this.uiViewModel.error_message = `Command /${cmd} not recognized. Type /help in chat for a detailed list of commands.`;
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
        this.soundEffectPlayer.play(SoundEffect.ERROR);
        this.uiViewModel.detailed_error_message = error.message;
      }
    }
  }

  parseCommand(text: string) {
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

  displayCommandError(command: string, error_details: string) {
    this.uiViewModel.error_message = `Failed to execute command /${command}. Type /help in chat for command usage details.\n${error_details}`;
  }

  validateParameterCount(cmd: string, min_args: number, args: string[]) {
    if (args.length < min_args)
      throw new CommandError(`Command /${cmd} requires ${min_args} parameter(s). You may have forgotten to include square brackets [] around parameters.`);
  }
}
