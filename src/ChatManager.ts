import { Console } from "cs_script/point_script";
import { CustomError } from "./CustomError";

export class ChatManager {
  // Chat messages with this prefix will be ignored by command parser
  prefix = "[easy_anno]";

  constructor(context) {
    this.context = context;
  }

  // Intended for messages that the player needs to copy and paste. Otherwise, use UIManager#setNotificationMessage
  sendChatMessage(message, include_copy_tip) {
    const copy_tip = "(Tip) To copy text from chat: Right-click > Select 'Copy highlighted text'.";

    if (include_copy_tip) {
      this.context.scheduler.addTask(16,
        () => Console.ServerCommand(`say "${this.prefix} ${copy_tip}"`)
      );
    }

    this.context.scheduler.addTask(48,
      () => Console.ServerCommand(`say "${this.prefix} ${message}"`)
    );
  }

  showReloadTip() {
    // Commented out because reload command doesn't work
    // const message = "Tip: Use /reload if annotation elements aren't rendering properly (common after respawning).";
    // this.sendChatMessage(message, false);
  }

  handlePlayerChat({ text }) {
    if (text.trim().startsWith("/")) {
      const { cmd, args } = this.parseCommand(text);
      this.handleChatCommand(cmd, args, text);
    }
  }

  // TODO: Overcomplicated
  handleChatCommand(cmd, args, text) {
    try {
      switch (cmd) {
        case "help":
          return this.context.uiManager.showHelp(0);

        case "demo":
          return this.context.helpMenu.printDemoLink();

        case "map":
          this.validateParameterCount(cmd, 1, args);
          return this.context.serverManager.setMap(args[0]);

        case "autoadd":
        case "a":
          return this.context.easyAnno.createAnnotationFromCachedThrowPosition(args[0]);

        case "addlastthrow":
        case "alt":
          return this.context.easyAnno.createAnnotationUsingCurrentPosition(args[0]);

        case "addnextthrow":
        case "ant":
          return this.context.easyAnno.primeAddNextThrow(args[0]);

        case "addnextshot":
        case "ans":
          return this.context.easyAnno.primeAddNextShot(args[0]);

        case "addspot":
        case "spot":
          return this.context.easyAnno.addSpot();

        case "cleanup":
        case "cu":
          return this.context.easyAnno.cleanup();

        case "rethrow":
        case "rt":
          return this.context.easyAnno.rethrow();

        case "crouch":
        case "c":
          return this.context.playerPawnManager.toggleCrouch();

        case "addtext":
        case "text":
          this.validateParameterCount(cmd, 1, args);
          return this.context.easyAnno.addText(args[0], args[1]);

        case "undo":
          return this.context.easyAnno.undoLastAnnotation();

        case "clearall":
          return this.context.easyAnno.clearAllAnnotations();

        case "save":
          throw new CustomError("Due to a bug in the base game, easy_anno can no longer track the currently loaded annotation file.\nUse the /saveas <filename> command to save annotations instead.");
        // Note: Reject if the typed command contained any more than "/save" (in case user meant to use /saveas)
        // TODO: This one check makes this method require text even though none of the other commands need it
        // Maybe rework so this check is reusable for other destructive commands
        // if (text.replace(/\s/g, "") !== "/save") {
        //   const message = "Command /save does not take any parameters. Did you mean to use /saveas?";
        //   throw new CustomError(message);
        // }
        // return this.context.storageManager.saveCurrentlyLoadedFile();
        case "saveas":
          this.validateParameterCount(cmd, 1, args);
          return this.context.storageManager.saveAnnotations(args[0]);

        case "load":
          throw new CustomError("Due to a bug in the base game, easy_anno can't directly load annotation files.\nUse the dropdown in the pause menu to load them instead (press ESC).");
        // this.validateParameterCount(cmd, 1, args);
        // return this.context.storageManager.loadAnnotationFile(args[0]);
        case "loaddefault":
          throw new CustomError("Due to a bug in the base game, easy_anno can't directly load annotation files.\nUse the dropdown in the pause menu to load them instead (press ESC).");
        // return this.context.storageManager.loadDefaultAnnotationFile();
        case "preset":
          throw new CustomError("Due to a bug in the base game, easy_anno can't directly load annotation files.\nUse the dropdown in the pause menu to load them instead (press ESC).");
        // return this.context.storageManager.appendPresetAnnotations();
        case "reload":
          throw new CustomError("Due to a bug in the base game, easy_anno can't directly load annotation files.\nUse the dropdown in the pause menu to load them instead (press ESC).");
        // return this.context.storageManager.reloadCurrentAnnotations();
        case "append":
          throw new CustomError("Due to a bug in the base game, easy_anno can't directly load annotation files.\nUse the dropdown in the pause menu to load them instead (press ESC).");
        // this.validateParameterCount(cmd, 1, args);
        // return this.context.storageManager.appendAnnotations(args[0]);
        case "discard":
          throw new CustomError("Due to a bug in the base game, easy_anno can't directly load annotation files.\nUse the dropdown in the pause menu to load them instead (press ESC).");
        // return this.context.storageManager.discardUnsavedChanges();
        case "files":
          return this.context.helpMenu.printAnnotationFolderPath();

        case "spawns":
          return this.context.spawnerManager.toggleSpawnerVisibility();

        case "radar":
          return this.context.uiManager.toggleRadar();

        case "restart":
          return this.context.serverManager.restart();

        case "debug":
          return this.context.uiManager.toggleDebugMode();

        default:
          this.context.uiManager.setErrorMessage(`Command /${cmd} not recognized. Type /help in chat for a detailed list of commands.`);
      }

    } catch (error) {
      if (error instanceof CustomError)
        this.displayChatCommandError(cmd, error.message);

      else {
        Console.Log(error.message);
        this.context.uiManager.setDetailedErrorMessage(error.message);
      }
    }
  }

  parseCommand(text) {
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

  displayChatCommandError(command, error_details) {
    const message = `Failed to execute command /${command}. Type /help in chat for command usage details.\n${error_details}`;
    this.context.uiManager.setErrorMessage(message);
  }

  validateParameterCount(cmd, min_args, args) {
    if (args.length < min_args)
      throw new CustomError(`Command /${cmd} requires ${min_args} parameter(s). You may have forgotten to include square brackets [] around parameters.`);
  }
}
