export const help_menu_items = [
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
    "/map",
    "/map",
    `Opens a map selector menu. Click on a map to switch to it.`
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