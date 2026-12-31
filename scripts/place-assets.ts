import { cpSync } from 'fs';
import fsx from 'fs-extra';
import { CONTENT_FOLDER_PATH, GAME_FOLDER_PATH } from '@/config/easy_anno_config';
import { create_help_xml } from './create-help-xml';

function place_cfg_folder() {
  cpSync(`./assets/cfg/maps`, `${GAME_FOLDER_PATH}/cfg/maps`, { 
    recursive: true, 
    force: true 
  });
}

function place_panorama_files() {
  const XML_ASSETS_PATH = "./assets/panorama/layout/custom_game";
  fsx.copySync(`${XML_ASSETS_PATH}/notifications.xml`, `${CONTENT_FOLDER_PATH}/panorama/layout/custom_game/notifications.xml`);
  create_help_xml(`${XML_ASSETS_PATH}/help_partial.xml`,`${CONTENT_FOLDER_PATH}/panorama/layout/custom_game/help.xml`);

  const CSS_ASSETS_PATH = "./assets/panorama/styles/custom_game";
  cpSync(CSS_ASSETS_PATH, `${CONTENT_FOLDER_PATH}/panorama/styles/custom_game`, { 
    recursive: true, 
    force: true 
  });
}

function place_addoninfo() {
  fsx.copySync('./assets/addoninfo.txt', `${GAME_FOLDER_PATH}/addoninfo.txt`);
}

function main() {
  // place_cfg_folder();
  // place_panorama_files();
  // place_addoninfo();
}

main();
