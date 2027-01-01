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
  for (const map of SUPPORTED_MAPS)
    fsx.copySync('./assets/base_loading_screen_message.txt', `${GAME_FOLDER_PATH}/maps/${map}.txt`);
}

function place_panorama_files() {
  const PANORAMA_ASSETS_PATH = "./assets/panorama";

  fsx.copySync(`${PANORAMA_ASSETS_PATH}/xml/notifications.xml`, `${CONTENT_FOLDER_PATH}/panorama/layout/custom_game/notifications.xml`);
  fsx.copySync(`${PANORAMA_ASSETS_PATH}/xml/map-selector_partial.xml`, `${CONTENT_FOLDER_PATH}/panorama/layout/custom_game/map-selector.xml`);
  create_help_xml(`${PANORAMA_ASSETS_PATH}/xml/help_partial.xml`, `${CONTENT_FOLDER_PATH}/panorama/layout/custom_game/help.xml`);

  cpSync(`${PANORAMA_ASSETS_PATH}/css`, `${CONTENT_FOLDER_PATH}/panorama/styles/custom_game`, {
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
