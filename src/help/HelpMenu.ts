// TODO: may not need to be a class
class HelpMenu {
  getAnnotationFolderPath(): string {
    const FOLDER_PATH = "C:/Program Files (x86)/Steam/steamapps/common/Counter-Strike Global Offensive/game/csgo/annotations/local";
    const message = `Default Windows save location for annotation files: ${FOLDER_PATH}`;
    return message;
  }

  getDemoLink(): string {
    const VIDEO_LINK = "https://youtu.be/DPoonBCAjiw";
    const message = `Watch the easy_anno demo video: ${VIDEO_LINK}`;
    return message;
  }
}

export const helpMenu = new HelpMenu();
