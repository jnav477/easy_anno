import fsx from 'fs-extra';
import { cpSync } from 'fs';
import { create_help_xml } from './create-help-xml';
import { create_map_selector_xml } from './create-map-selector-xml';
import { CONTENT_FOLDER_PATH, GAME_FOLDER_PATH, SUPPORTED_MAPS } from '@/config/easy_anno_config';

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
  const INPUT_PANORAMA_PATH = "./assets/panorama";
  const OUTPUT_XML_PATH = `${CONTENT_FOLDER_PATH}/panorama/layout/custom_game`;
  const OUTPUT_CSS_PATH = `${CONTENT_FOLDER_PATH}/panorama/styles/custom_game`;
  // const OUTPUT_SVG_PATH = `${CONTENT_FOLDER_PATH}/panorama/images`;

  // Place XML assets
  fsx.copySync(`${INPUT_PANORAMA_PATH}/xml/notifications.xml`, `${OUTPUT_XML_PATH}/notifications.xml`);
  create_help_xml(`${INPUT_PANORAMA_PATH}/xml/help_partial.xml`, `${OUTPUT_XML_PATH}/help.xml`);
  create_map_selector_xml(`${INPUT_PANORAMA_PATH}/xml/map-selector_partial.xml`, SUPPORTED_MAPS, `${OUTPUT_XML_PATH}/map-selector.xml`)

  // Place CSS assets
  cpSync(`${INPUT_PANORAMA_PATH}/css`, `${OUTPUT_CSS_PATH}`, {
    recursive: true,
    force: true
  });

  // // Place SVG assets (map icons)
  // cpSync(`${INPUT_PANORAMA_PATH}/map_icons`, `${OUTPUT_SVG_PATH}/map_icons`, {
  //   recursive: true,
  //   force: true
  // });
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
