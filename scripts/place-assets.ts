import { cpSync } from 'fs';
import fsx from 'fs-extra';
import { CONTENT_FOLDER_PATH, GAME_FOLDER_PATH } from '@/config/easy_anno_config';
import { create_help_xml } from './create-help-xml';

// TODO: Pull to external config
const SUPPORTED_MAPS = [
  "cs_italy",
  "cs_office",
  "de_ancient",
  "de_anubis",
  "de_cache",
  "de_cbble",
  "de_dust2",
  "de_inferno",
  "de_mirage",
  "de_nuke",
  "de_overpass",
  "de_train",
  "de_vertigo",
];

function place_cfg_files() {
  fsx.copySync('./assets/cfg/server_setup.cfg', `${GAME_FOLDER_PATH}/cfg/maps/server_setup.cfg`);
  
  for (const map of SUPPORTED_MAPS)
    fsx.copySync('./assets/cfg/base_config.cfg', `${GAME_FOLDER_PATH}/cfg/maps/${map}.cfg`);
}

function place_loading_screen_messages() {
  for (const map of SUPPORTED_MAPS) {
    fsx.copySync('./assets/base_loading_screen_message.txt', `${GAME_FOLDER_PATH}/maps/${map}.txt`);
  }
}

function place_panorama_files() {
  const XML_ASSETS_PATH = "./assets/panorama/layout/custom_game";
  fsx.copySync(`${XML_ASSETS_PATH}/notifications.xml`, `${CONTENT_FOLDER_PATH}/panorama/layout/custom_game/notifications.xml`);
  create_help_xml(`${XML_ASSETS_PATH}/help_partial.xml`, `${CONTENT_FOLDER_PATH}/panorama/layout/custom_game/help.xml`);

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
  place_cfg_files();
  place_loading_screen_messages();
  place_panorama_files();
  place_addoninfo();
}

main();
