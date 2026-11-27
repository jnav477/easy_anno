// TODO: may not need to be a class
// TODO: remove print...() methods
export class HelpMenu {
  help_table_2d_array = [
    [
      "Command",
      "Example usage",
      "Description"
    ],
    [
      "/help",
      "/help",
      `Displays this help menu.`
    ],
    [
      "/demo",
      "/demo",
      `Prints a link to the easy_anno demonstration YouTube video.`
    ],
    [
      "/map <mapname>",
      "/map de_nuke",
      `Changes the map.`
    ],
    [
      "/saveas <filename>",
      "/saveas new_nuke_nades",
      `Saves all currently loaded annotations to a new file. Useful if you hit the maximum annotation limit on the default\n` +
      `Important: Filename cannot contain spaces.\n` +
      `\n` +
      `WARNING: If a file with the given filename already exists, its contents will be overwritten.`
    ],
    [
      `/autoadd <label (Optional)>\n` +
      `/a <label (Optional)>`,
      `/autoadd Monster smoke\n` +
      `/a Monster smoke`,
      `Auto-annotates your last-thrown grenade, teleporting you back to the position you originally threw it from.\n` +
      `\n` +
      `Note: Can be used for standing, crouching, and jumping throws, but NOT for moving throws. To annotate moving throws, use /addnextthrow or /addlastthrow instead.`
    ],
    [
      `/addlastthrow <label (Optional)>\n` +
      `/alt <label (Optional)>`,
      `/addlastthrow Window smoke\n` +
      `/alt <label (Optional)>`,
      `Annotates your last-thrown grenade using your current position. Use this for moving throws instead of /autoadd.\n` +
      `\n` +
      `To use:\n` +
      `1. Throw a grenade\n` +
      `2. Go back to the original lineup position\n` +
      `3. Stand still and use the /alt command\n` +
      `4. The annotation will be created where your crosshair is aiming`
    ],
    [
      `/addnextthrow <label (Optional)>\n` +
      `/ant <label (Optional)>`,
      `/addnextthrow Window smoke\n` +
      `/ant <label (Optional)>`,
      `Annotates the next grenade you throw using your current position. Use this for moving throws instead of /autoadd.\n` +
      `\n` +
      `To use:\n` +
      `1. Stand in the lineup position\n` +
      `2. Use the /ant command (you'll be notified that the command is "primed")\n` +
      `3. Throw the grenade\n` +
      `4. The annotation will be created where you were positioned when you executed the command`
    ],
    [
      `/addnextshot <label (Optional)>\n` +
      `/ans <label (Optional)>`,
      `/addnextshot Connector smoke\n` +
      `/ans Connector smoke`,
      `DEPRECATED: Use /crouch and /addnextthrow to annotate crouch-moving throws.\n` +
      `\n` +
      `Annotates your last grenade using the next position you fire a weapon from. Useful for lineups where are unable to type /add in chat (e.g. crouching AND moving).\n` +
      `\n` +
      `To use:\n` +
      `1. Throw a grenade\n` +
      `2. Use the /addshot or /as command (you'll be notified that the command has been "primed")\n` +
      `3. Return to the original lineup position and fire any weapon\n` +
      `4. The annotation will be created where your crosshair was aiming aiming when you executed the /ans command`
    ],
    [
      `/addspot\n` +
      `/spot`,
      `/addspot\n` +
      `/spot`,
      `Creates a floating spot where your crosshair is currently aiming.\n` +
      `\n` +
      `Note: Unlike with add and addm this does not save your standing position, or where the grenade lands.`
    ],
    [
      `/addtext [<title (Optional)>] [<description (Optional)>]\n` +
      `\n` +
      `/text [<title (Optional)>] [<description (Optional)>]`,
      `/addtext [This text will be large] [This text will be small]\n` +
      `\n` +
      `/text [This text will be large] [This text will be small]`,
      `Creates a floating text annotation that faces the player.\n` +
      `\n` +
      `Important: Whenever passing more than one parameter, remember to wrap them in square brackets [] as per the example usage.\n` +
      `\n` +
      `Note:\n` +
      `- You may omit title OR description, but not both.`
    ],
    [
      `/cleanup\n` +
      `/cu`,
      `/cleanup\n` +
      `/cu`,
      `Clears live grenades (e.g. bloomed smokes and burning mollies).`
    ],
    [
      `/rethrow\n` +
      `/rt`,
      `/rethrow\n` +
      `/rt`,
      "Re-throws the last grenade you threw."
    ],
    [
      `/crouch\n` +
      `/c`,
      `/crouch\n` +
      `/c`,
      `Toggles crouching state. Useful for annotation crouching AND moving throws (can't use /autoadd, but also can't type in chat without releasing CTRL).`
    ],
    [
      "/undo",
      "/undo",
      `Deletes the last annotation created.`
    ],
    [
      "/clearall",
      "/clearall",
      `Clears all currently loaded annotations. (Does not automatically override save file).\n` +
      `\n` +
      `WARNING: Cleared annotations cannot be restored.`
    ],
    // [
    //   "/save",
    //   "/save",
    //   `Saves all changes to the currently loaded file.`
    // ],
    // [
    //   "/load <filename>",
    //   "/load new_nuke_nades",
    //   `Loads annotations from the specified file. 
    //   Note:
    //   - Annotation file must be in the default save location (You can use /files to get the path to this folder).
    //   - See /demo for instructions for loading annotations downloaded from the Steam Workshop.
    //   - If specified file does not exist, it will be created when you use /save.`
    // ],
    // [
    //   "/loaddefault",
    //   "/loaddefault",
    //   "Loads annotations from the default save location (easy_anno_<mapname>.txt)."
    // ],
    // [
    //   "/preset",
    //   "/preset",
    //   "Appends a set of pre-loaded annotations for utility used by easy_anno's creator."
    // ],
    // [
    //   "/reload",
    //   "/reload",
    //   "Re-loads currently loaded annotations. Can fix bug where certain annotation elements are not showing properly."
    // ],
    // [
    //   "/append <filename>",
    //   "/append other_ancient_nades",
    //   `Adds all annotations from the specified annotation file without deleting existing ones.
    //   Note: Remember to save after appending. Appended annotations are not automatically saved.`
    // ],
    // [
    //   "/discard",
    //   "/discard",
    //   `Reloads currently loaded annotation file, discarding all unsaved annotations.
    //   WARNING: Any annotations that have not been saved will be permanently lost.`
    // ],
    [
      "/files",
      "/files",
      `Prints the path to the Windows folder where annotation files are saved by default.\n` +
      `\n` +
      `Note: May be inaccurate if Counter-Strike 2 is not installed in the default location.`
    ],
    [
      "/spawns",
      "/spawns",
      "Toggles visibility of spawnpoint teleporters."
    ],
    [
      "/radar",
      "/radar",
      `Toggles visibility of radar.`
    ],
    [
      "/restart",
      "/restart",
      `Restarts match. May be useful for fixing certain bugs that occur.\n` +
      `\n` +
      `WARNING: Any unsaved changes will be lost.`,
    ],
    [
      "/debug",
      "/debug",
      "Toggle hide/show debug message display"
    ],
  ];

  // printHeader() {
  //   Console.Log("");
  //   Console.Log("=== easy_anno v2.0 ===");
  //   Console.Log("");
  // }

  // printAnnotationFolderPath() {
  //   const message = this.getAnnotationFolderPath();

  //   // Print in console and in-game chat
  //   Console.Log(message);
  //   this.chatManager.sendChatMessage(message, true);

  //   this.uiManager.setNotificationMessage(
  //     "Check console or in-game chat for default annotation folder location"
  //   );
  // }

  getAnnotationFolderPath(): string {
    const FOLDER_PATH = "C:/Program Files (x86)/Steam/steamapps/common/Counter-Strike Global Offensive/game/csgo/annotations/local";
    const message = `Default Windows save location for annotation files: ${FOLDER_PATH}`;
    return message;
  }

  // printDemoLink() {
  //   this.printHeader();

  //   const message = this.getDemoLink();

  //   // Print in console and in-game chat
  //   Console.Log(message);
  //   this.chatManager.sendChatMessage(message, true);

  //   this.uiManager.setNotificationMessage(
  //     "Check console or in-game chat for link to easy_anno demo video."
  //   );
  // }

  getDemoLink() {
    const VIDEO_LINK = "https://youtu.be/DPoonBCAjiw";
    const message = `Watch the easy_anno demo video: ${VIDEO_LINK}`;
    return message;
  }
}
